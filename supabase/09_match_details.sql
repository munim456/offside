-- More about each match: half-time score, referee, last five league games, past meetings and top scorers.
-- Run after 08_scores.sql. It uses the same key and the same once-a-minute job.
-- The free plan of football-data.org has no lineups, goal times, cards or match statistics.

-- What the match page reads, one row at a time, so the scores page stays light.
--   form-*:  the last five finished games of every team in one league, by team number
--   goals-*: the top scorers of one league
--   meet-*:  the last meetings of the two teams in one match, by match number
create table public.score_extras (
  key text primary key,
  data jsonb not null,
  checked_at timestamptz not null default now()
);
alter table public.score_extras enable row level security;
revoke all on public.score_extras from public, anon, authenticated;
grant select on public.score_extras to anon, authenticated;
grant all on public.score_extras to service_role;
create policy "Everyone can read" on public.score_extras for select to anon, authenticated using (true);

alter table scores.jobs add column every interval not null default '30 minutes';
insert into scores.jobs(key, path, every)
  select 'form-' || c, 'competitions/' || c || '/matches?status=FINISHED', interval '3 hours' from unnest(array['PL','PD','SA','BL1','FL1','CL']) c
  union all
  select 'goals-' || c, 'competitions/' || c || '/scorers?limit=100', interval '6 hours' from unnest(array['PL','PD','SA','BL1','FL1','CL']) c;

-- One game, small. Shoot-out goals are taken off the full-time score.
create function scores.trim_game(m jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_strip_nulls(jsonb_build_object(
    'id', m->'id', 'c', m->'competition'->'code', 'at', m->'utcDate',
    'h', coalesce(m->'homeTeam'->>'shortName', m->'homeTeam'->>'name'), 'hi', m->'homeTeam'->'id',
    'a', coalesce(m->'awayTeam'->>'shortName', m->'awayTeam'->>'name'), 'ai', m->'awayTeam'->'id',
    'hg', (m->'score'->'fullTime'->>'home')::int - coalesce((m->'score'->'penalties'->>'home')::int, 0),
    'ag', (m->'score'->'fullTime'->>'away')::int - coalesce((m->'score'->'penalties'->>'away')::int, 0),
    'hp', m->'score'->'penalties'->'home', 'ap', m->'score'->'penalties'->'away'));
$$;

create or replace function scores.trim_matches(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(scores.trim_game(m) || jsonb_strip_nulls(jsonb_build_object(
    's', m->'status', 'min', m->'minute', 'hh', m->'score'->'halfTime'->'home', 'ha', m->'score'->'halfTime'->'away',
    'md', m->'matchday', 'st', m->'stage',
    'ref', (select r->'name' from jsonb_array_elements(case jsonb_typeof(m->'referees') when 'array' then m->'referees' else '[]' end) r where r->>'type' = 'REFEREE' limit 1)))
    order by m->>'utcDate', m->>'id'), '[]')
  from jsonb_array_elements(body->'matches') m;
$$;

create or replace function scores.trim_table(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_agg(jsonb_build_object(
    'n', r->'position', 'i', r->'team'->'id', 't', coalesce(r->'team'->>'shortName', r->'team'->>'name'), 'p', r->'playedGames',
    'w', r->'won', 'd', r->'draw', 'l', r->'lost', 'gf', r->'goalsFor', 'ga', r->'goalsAgainst',
    'gd', r->'goalDifference', 'pts', r->'points') order by (r->>'position')::int)
  from jsonb_array_elements(body->'standings') g, jsonb_array_elements(g->'table') r
  where g->>'type' = 'TOTAL';
$$;

create function scores.trim_form(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  with side as (
    select m->x->>'id' team, m, row_number() over (partition by m->x->>'id' order by m->>'utcDate' desc) n
    from jsonb_array_elements(body->'matches') m, unnest(array['homeTeam', 'awayTeam']) x
    where m->>'status' = 'FINISHED' and m->x->>'id' is not null),
  team as (select team, jsonb_agg(scores.trim_game(m) order by n) games from side where n <= 5 group by team)
  select coalesce(jsonb_object_agg(team, games), '{}') from team;
$$;

create function scores.trim_goals(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', s->'team'->'id', 'p', s->'player'->'name', 'g', s->'goals', 'as', s->'assists'))
    order by (s->>'goals')::int desc), '[]')
  from jsonb_array_elements(body->'scorers') s;
$$;

create function scores.trim_meet(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(scores.trim_game(m) || jsonb_build_object('cn', m->'competition'->'name') order by m->>'utcDate' desc), '[]')
  from jsonb_array_elements(body->'matches') m where m->>'status' = 'FINISHED';
$$;

-- Runs once a minute. The free plan allows 10 requests a minute; this sends three at most.
create or replace function scores.tick() returns void
language plpgsql set search_path = '' as $$
declare j record; body jsonb; playing boolean; today date := (now() at time zone 'utc')::date;
begin
  -- 1. Save the answers that have arrived. A bad answer leaves the last good copy alone and is asked for again in 15 minutes.
  for j in select k.key, r.status_code, r.content, r.error_msg, r.created from scores.jobs k join net._http_response r on r.id = k.request_id loop
    begin
      if j.status_code is distinct from 200 then
        raise exception 'Answer %: %', coalesce(j.status_code::text, 'none'), left(coalesce(j.error_msg, j.content), 200);
      end if;
      body := j.content::jsonb;
      body := case split_part(j.key, '-', 1) when 'matches' then scores.trim_matches(body) when 'table' then scores.trim_table(body)
        when 'form' then scores.trim_form(body) when 'goals' then scores.trim_goals(body) when 'meet' then scores.trim_meet(body) end;
      if body is null then raise exception 'The answer had no data in it'; end if;
      if j.key = 'matches' or j.key like 'table-%' then
        insert into public.score_board(key, data, checked_at) values (j.key, body, j.created)
          on conflict (key) do update set data = excluded.data, checked_at = excluded.checked_at;
      else
        insert into public.score_extras(key, data, checked_at) values (j.key, body, j.created)
          on conflict (key) do update set data = excluded.data, checked_at = excluded.checked_at;
      end if;
      update scores.jobs set request_id = null, ok_at = j.created, note = null where key = j.key;
      if j.key = 'matches' then
        -- past meetings are asked for once for each match, and dropped when the match leaves the page
        insert into scores.jobs(key, path, every)
          select 'meet-' || (m->>'id'), 'matches/' || (m->>'id') || '/head2head?limit=5', interval '30 days'
          from jsonb_array_elements(body) m where m ? 'hi' and m ? 'ai' on conflict (key) do nothing;
        delete from scores.jobs where key like 'meet-%' and not exists (select 1 from jsonb_array_elements(body) m where 'meet-' || (m->>'id') = scores.jobs.key);
        delete from public.score_extras e where e.key like 'meet-%' and not exists (select 1 from scores.jobs k where k.key = e.key);
      end if;
    exception when others then
      update scores.jobs set request_id = null, note = sqlerrm,
        tried_at = case when key = 'matches' then tried_at else now() - every + interval '15 minutes' end where key = j.key;
    end;
  end loop;

  -- 2. Matches: every minute while one should be on, otherwise every 15 minutes.
  select exists (
    select 1 from public.score_board b, jsonb_array_elements(b.data) m where b.key = 'matches'
      and m->>'s' in ('SCHEDULED', 'TIMED', 'IN_PLAY', 'PAUSED', 'EXTRA_TIME', 'PENALTY_SHOOTOUT', 'SUSPENDED')
      and (m->>'at')::timestamptz between now() - interval '4 hours' and now() + interval '2 minutes') into playing;
  if (select tried_at < now() - case when playing then interval '50 seconds' else interval '14 minutes 50 seconds' end
      from scores.jobs where key = 'matches') then
    perform scores.ask('matches', format('matches?competitions=PL,PD,SA,BL1,FL1,CL&dateFrom=%s&dateTo=%s', today - 3, today + 6));
  end if;

  -- 3. Two other things at a time, whatever is due. League tables go first and past meetings last.
  for j in select key, path from scores.jobs
    where key <> 'matches' and tried_at < now() - every + interval '10 seconds'
    order by key like 'table-%' desc, key like 'meet-%', tried_at, key limit 2 loop
    perform scores.ask(j.key, j.path);
  end loop;
end $$;
revoke execute on all functions in schema scores from public, anon, authenticated;
