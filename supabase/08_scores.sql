-- Match scores and league tables.
-- Once a minute the database asks football-data.org for news and keeps a small copy in public.score_board.
-- The app only reads that copy, so the number of requests stays the same however many people use it.
--
-- Before running this file:
--   1. Turn on pg_cron and pg_net: create extension if not exists pg_cron; create extension if not exists pg_net;
--   2. Save the football-data.org key in the Vault under the name football_data_key.
--      Never put the key in this file, in the app or in this repository.
-- To see how it is going:  select key, ok_at, tried_at, note from scores.jobs;
-- To stop it:              select cron.unschedule('offside-scores');
-- If the football-data.org account is ever closed, its terms say the data must go too: delete from public.score_board;

-- What the app reads.
--   matches: every match from three days ago to six days ahead
--   table-*: one league table each
--   about:   {"live": false} makes the app say that scores are delayed. Change it to true only on a paid live plan.
create table public.score_board (
  key text primary key,
  data jsonb not null,
  checked_at timestamptz not null default now()
);
alter table public.score_board enable row level security;
revoke all on public.score_board from public, anon, authenticated;
grant select on public.score_board to anon, authenticated;
grant all on public.score_board to service_role;
create policy "Everyone can read" on public.score_board for select to anon, authenticated using (true);
insert into public.score_board(key, data) values ('about', '{"live": false}');

-- The collector. Apps cannot reach this schema.
create schema scores;
revoke all on schema scores from public, anon, authenticated;
create table scores.jobs (
  key text primary key,
  path text not null,
  request_id bigint,       -- the request we are waiting for
  tried_at timestamptz not null default '-infinity',
  ok_at timestamptz,
  note text                -- what went wrong last time, empty when all is well
);
insert into scores.jobs(key, path) values
  ('matches', 'matches'),
  ('table-PL', 'competitions/PL/standings'), ('table-PD', 'competitions/PD/standings'),
  ('table-SA', 'competitions/SA/standings'), ('table-BL1', 'competitions/BL1/standings'),
  ('table-FL1', 'competitions/FL1/standings'), ('table-CL', 'competitions/CL/standings');

-- Keeps only what the app shows. The service adds shoot-out goals to its full-time score, so they are taken off here.
create function scores.trim_matches(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
    'id', m->'id', 'c', m->'competition'->'code', 'at', m->'utcDate', 's', m->'status', 'min', m->'minute',
    'h', coalesce(m->'homeTeam'->>'shortName', m->'homeTeam'->>'name'),
    'a', coalesce(m->'awayTeam'->>'shortName', m->'awayTeam'->>'name'),
    'hg', (s->'fullTime'->>'home')::int - coalesce((s->'penalties'->>'home')::int, 0),
    'ag', (s->'fullTime'->>'away')::int - coalesce((s->'penalties'->>'away')::int, 0),
    'hp', s->'penalties'->'home', 'ap', s->'penalties'->'away')) order by m->>'utcDate', m->>'id'), '[]')
  from jsonb_array_elements(body->'matches') m cross join lateral (select m->'score') x(s);
$$;

create function scores.trim_table(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_agg(jsonb_build_object(
    'n', r->'position', 't', coalesce(r->'team'->>'shortName', r->'team'->>'name'), 'p', r->'playedGames',
    'w', r->'won', 'd', r->'draw', 'l', r->'lost', 'gd', r->'goalDifference', 'pts', r->'points') order by (r->>'position')::int)
  from jsonb_array_elements(body->'standings') g, jsonb_array_elements(g->'table') r
  where g->>'type' = 'TOTAL';
$$;

create function scores.ask(job text, url text) returns void
language plpgsql set search_path = '' as $$
declare token text := (select decrypted_secret from vault.decrypted_secrets where name = 'football_data_key');
begin
  if token is null then
    update scores.jobs set note = 'Save the key in the Vault as football_data_key' where key = job;
    return;
  end if;
  update scores.jobs set tried_at = now(), request_id = net.http_get(
    url := 'https://api.football-data.org/v4/' || url,
    headers := jsonb_build_object('X-Auth-Token', token), timeout_milliseconds := 15000) where key = job;
end $$;

-- Runs once a minute. The free plan allows 10 requests a minute; this sends two at most.
create function scores.tick() returns void
language plpgsql set search_path = '' as $$
declare j record; body jsonb; playing boolean; today date := (now() at time zone 'utc')::date;
begin
  -- 1. Save the answers that have arrived. A bad answer leaves the last good copy alone.
  for j in select k.key, r.status_code, r.content, r.error_msg, r.created from scores.jobs k join net._http_response r on r.id = k.request_id loop
    begin
      if j.status_code is distinct from 200 then
        raise exception 'Answer %: %', coalesce(j.status_code::text, 'none'), left(coalesce(j.error_msg, j.content), 200);
      end if;
      body := case when j.key = 'matches' then scores.trim_matches(j.content::jsonb) else scores.trim_table(j.content::jsonb) end;
      if body is null then raise exception 'The answer had no data in it'; end if;
      insert into public.score_board(key, data, checked_at) values (j.key, body, j.created)
        on conflict (key) do update set data = excluded.data, checked_at = excluded.checked_at;
      update scores.jobs set request_id = null, ok_at = j.created, note = null where key = j.key;
    exception when others then
      update scores.jobs set request_id = null, note = sqlerrm where key = j.key;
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

  -- 3. One league table at a time, each about every 30 minutes.
  select key, path into j from scores.jobs
    where key <> 'matches' and tried_at < now() - interval '29 minutes 50 seconds' order by tried_at, key limit 1;
  if found then perform scores.ask(j.key, j.path); end if;
end $$;
revoke execute on all functions in schema scores from public, anon, authenticated;

select cron.schedule('offside-scores', '* * * * *', 'select scores.tick()');
select cron.schedule('offside-scores-tidy', '17 3 * * *',
  $$delete from cron.job_run_details where end_time < now() - interval '2 days'
    and jobid in (select jobid from cron.job where jobname like 'offside-scores%')$$);
