-- Lineups, goals, cards, substitutions and match statistics, from Highlightly (highlightly.net).
-- Run after 09_match_details.sql.
--
-- Before running it, save the Highlightly key in the Vault under the name highlightly_key.
-- Never put the key in this file, in the app or in this repository.
--
-- The free plan allows 100 requests a day, and every answer says how many are left. This always leaves 8 unused.
-- Every match needs two: one for the lineups before kick-off, and one for the final numbers after full time.
-- Whatever is left is shared out as updates during the matches, never more often than every 5 minutes.
--
-- To see how it is going:  select * from scores.games order by at;  select * from scores.sent order by at desc;
-- To stop it:              select cron.unschedule('offside-scores-lineups');

-- Rows this adds to public.score_extras:
--   line-*: the two lineups of one match, by football-data.org match number
--   info-*: what happened in the match, and its statistics
-- It also keeps the row 'clock' in public.score_board: the match minute, by match number. football-data.org gives no minute on the free plan.
--   n: the minute, d: the part of the match, at: when that was true. The app counts on from there.

-- Highlightly's number for each league and team. A team that is missing is learned from its first match against a known one.
create table scores.leagues (c text primary key, hl bigint not null);
insert into scores.leagues values ('PL', 33973), ('PD', 119924), ('SA', 115669), ('BL1', 67162), ('FL1', 52695), ('CL', 2486);
create table scores.teams (name text primary key, hl bigint not null);
insert into scores.teams values
  ('Arsenal', 36526), ('Aston Villa', 56950), ('Bournemouth', 30569), ('Brentford', 47589), ('Brighton Hove', 44185), ('Chelsea', 42483),
  ('Coventry City', 1146230), ('Crystal Palace', 45036), ('Everton', 39079), ('Fulham', 31420), ('Hull City', 55248), ('Ipswich Town', 49291),
  ('Leeds United', 54397), ('Liverpool', 34824), ('Man City', 43334), ('Man United', 28867), ('Newcastle', 29718), ('Nottingham', 56099),
  ('Sunderland', 635630), ('Tottenham', 40781),
  ('Alavés', 462026), ('Athletic', 452665), ('Atleti', 451814), ('Barça', 450963), ('Celta', 458622), ('Deportivo', 463728), ('Elche', 679031),
  ('Espanyol', 460324), ('Getafe', 465430), ('Levante', 459473), ('Málaga', 456069), ('Osasuna', 619461), ('Rayo Vallecano', 620312),
  ('Real Betis', 462877), ('Real Madrid', 461175), ('Real Sociedad', 467132), ('Santander', 3970699), ('Sevilla FC', 456920), ('Valencia', 453516),
  ('Villarreal', 454367),
  ('Atalanta', 425433), ('Bologna', 426284), ('Cagliari', 417774), ('Como 1907', 762429), ('Fiorentina', 427986), ('Frosinone', 436496),
  ('Genoa', 422029), ('Inter', 430539), ('Juventus', 422880), ('Lazio', 415221), ('Lecce', 738601), ('Milan', 416923), ('Monza', 1344513),
  ('Napoli', 419476), ('Parma', 445857), ('Roma', 423731), ('Sassuolo', 416072), ('Torino', 428837), ('Udinese', 421178), ('Venezia FC', 440751),
  ('1. FC Köln', 164176), ('Augsburg', 145454), ('Bayern', 134391), ('Bremen', 138646), ('Dortmund', 141199), ('Elversberg', 1413444),
  ('Frankfurt', 144603), ('Freiburg', 136944), ('Hoffenheim', 142901), ('HSV', 149709), ('Leverkusen', 143752), ('M''gladbach', 139497),
  ('Mainz', 140348), ('RB Leipzig', 148007), ('SC Paderborn', 158219), ('Schalke', 148858), ('Stuttgart', 147156), ('Union Berlin', 155666),
  ('Angers SCO', 66311), ('Auxerre', 92692), ('Brest', 90990), ('Le Havre', 95245), ('Le Mans', 1105382), ('Lille', 68013), ('Lorient', 83331),
  ('Marseille', 69715), ('Monaco', 78225), ('Nice', 72268), ('Olympique Lyon', 68864), ('Paris FC', 97798), ('PSG', 73119), ('RC Lens', 99500),
  ('Stade Rennais', 80778), ('Strasbourg', 81629), ('Toulouse', 82480), ('Troyes', 94394),
  ('Bodø/Glimt', 279061), ('Club Brugge', 485003), ('Fenerbahçe', 520745), ('Feyenoord', 178643), ('Galatasaray', 549679), ('LASK', 873910),
  ('PAE AEK', 490109), ('Porto', 181196), ('PSV', 168431), ('Sabah FK', 11894360), ('Shaktar', 468834), ('Sl. Bratislava', 559040),
  ('Slavia Praha', 477344), ('Sporting CP', 194812), ('Viking', 646693);

-- One row for each match on the page.
create table scores.games (
  id bigint primary key,          -- football-data.org match number
  c text not null, at timestamptz not null, h text, a text, s text not null,
  hl bigint,                      -- Highlightly match number
  line_at timestamptz,            -- lineups saved
  info_at timestamptz,            -- last events and statistics saved
  done boolean not null default false, -- the final numbers are in
  tries int not null default 0,   -- lineup answers without a lineup
  fails int not null default 0,   -- answers after full time without the final numbers
  wait_until timestamptz not null default '-infinity',
  clock jsonb                     -- {n, d, at}, see above
);
-- One row for each request, kept for two days. left_after is how many the plan still allowed.
create table scores.sent (
  request_id bigint primary key, kind text not null, id bigint, c text, day date, at timestamptz not null default now(), note text, open boolean not null default true, left_after int
);
create table scores.days (c text, day date, asked_at timestamptz not null, primary key (c, day));

create function scores.plain(v text) returns text
language sql immutable set search_path = '' as $$
  select nullif(btrim(regexp_replace(replace(replace(replace(replace(replace(replace(v, '&apos;', ''''), '&#39;', ''''), '&quot;', '"'), '&lt;', '<'), '&gt;', '>'), '&amp;', '&'), '\s+', ' ', 'g')), '');
$$;

-- {h, a}: formation, rows of players from the goalkeeper forward, and the bench. Null until both teams are named.
create function scores.trim_line(body jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  with side as (
    select k, jsonb_strip_nulls(jsonb_build_object(
      'f', case when t->>'formation' ~ '^\d(-\d)+$' then t->'formation' end,
      'x', (select jsonb_agg((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', p->'id', 'n', p->'number', 'p', scores.plain(p->>'name'))) order by pn)
              from jsonb_array_elements(r) with ordinality q(p, pn)) order by rn) from jsonb_array_elements(t->'initialLineup') with ordinality l(r, rn)),
      'b', (select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('i', p->'id', 'n', p->'number', 'p', scores.plain(p->>'name'))) order by pn)
              from jsonb_array_elements(t->'substitutes') with ordinality q(p, pn)))) j
    from (values ('h', body->'homeTeam'), ('a', body->'awayTeam')) v(k, t))
  select case when count(*) filter (where jsonb_path_query_array(j, '$.x[*][*]') ->> 10 is not null) = 2 then jsonb_object_agg(k, j) end from side;
$$;

-- Events ({m: minute, k: kind, s: side, p, i: player, o, oi: the other player}) and statistics ({name: [home, away]}).
-- In a substitution p goes off and o comes on. An own goal is listed on the side that gets the goal.
create function scores.trim_info(answer jsonb) returns jsonb
language sql immutable set search_path = '' as $$
  with g as (select case jsonb_typeof(answer) when 'array' then answer->0 else answer end m),
  ev as (
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('m', e->>'time', 'k', e->>'type',
      's', case e->'team'->>'id' when m->'homeTeam'->>'id' then 'h' when m->'awayTeam'->>'id' then 'a' end,
      'p', scores.plain(e->>'player'), 'i', e->'playerId', 'o', scores.plain(coalesce(e->>'substituted', e->>'assist')), 'oi', e->'assistingPlayerId')) order by n) j
    from g, jsonb_array_elements(case jsonb_typeof(m->'events') when 'array' then m->'events' else '[]' end) with ordinality x(e, n)),
  st as (
    select jsonb_object_agg(name, jsonb_build_array(h, a)) j from (
      select v->>'displayName' name, max((v->>'value')::numeric) filter (where t->'team'->>'id' = m->'homeTeam'->>'id') h,
        max((v->>'value')::numeric) filter (where t->'team'->>'id' = m->'awayTeam'->>'id') a
      from g, jsonb_array_elements(case jsonb_typeof(m->'statistics') when 'array' then m->'statistics' else '[]' end) t, jsonb_array_elements(t->'statistics') v
      where v->>'displayName' in ('Possession', 'Expected Goals', 'Shots on target', 'Shots off target', 'Blocked shots', 'Corners', 'Offsides',
        'Fouls', 'Yellow cards', 'Red cards', 'Goalkeeper saves', 'Total passes', 'Successful passes', 'Tackles')
        and jsonb_typeof(v->'value') = 'number'
      group by 1) q where h is not null and a is not null)
  select case when m ? 'homeTeam' then jsonb_strip_nulls(jsonb_build_object(
    'over', m->'state'->>'description' like 'Finished%', 'now', m->'state'->'clock', 'ev', coalesce(ev.j, '[]'), 'st', st.j,
    'v', scores.plain(m->'venue'->>'name'), 'vc', scores.plain(m->'venue'->>'city'))) end
  from g, ev, st;
$$;

create function scores.ask_more(what text, url text, game bigint default null, league text default null, on_day date default null) returns void
language plpgsql set search_path = '' as $$
declare token text := (select btrim(decrypted_secret) from vault.decrypted_secrets where name = 'highlightly_key');
begin
  if token is null then raise exception 'Save the key in the Vault as highlightly_key'; end if;
  insert into scores.sent(request_id, kind, id, c, day) values (net.http_get(
    url := 'https://soccer.highlightly.net/' || url,
    headers := jsonb_build_object('x-rapidapi-key', token), timeout_milliseconds := 15000), what, game, league, on_day);
end $$;

-- Runs once a minute.
create or replace function scores.tick_more() returns void
language plpgsql set search_path = '' as $$
declare
  j record; body jsonb; raw jsonb; need int; spare int; minutes numeric; pace interval; sent_now int := 0;
  playing constant text[] := array['IN_PLAY', 'PAUSED', 'EXTRA_TIME', 'PENALTY_SHOOTOUT'];
  over constant text[] := array['FINISHED', 'AWARDED'];
  off constant text[] := array['POSTPONED', 'CANCELLED', 'SUSPENDED'];
begin
  -- 1. Save the answers that have arrived.
  for j in select q.*, r.status_code, r.content, r.error_msg, r.created, r.headers from scores.sent q join net._http_response r on r.id = q.request_id where q.open loop
    update scores.sent set left_after = case when j.headers->>'x-ratelimit-requests-remaining' ~ '^\d+$' then (j.headers->>'x-ratelimit-requests-remaining')::int end where request_id = j.request_id;
    begin
      if j.status_code is distinct from 200 then
        raise exception 'Answer %: %', coalesce(j.status_code::text, 'none'), left(coalesce(j.error_msg, j.content), 200);
      end if;
      raw := j.content::jsonb; body := raw;
      if j.kind = 'list' then
        -- a team plays once a day in a league, so one known team is enough to find the match
        with found as (
          select g.id, g.h, g.a, (m->>'id')::bigint hl, (m->'homeTeam'->>'id')::bigint hh, (m->'awayTeam'->>'id')::bigint ha
          from scores.games g join jsonb_array_elements(body->'data') m on true
          left join scores.teams th on th.name = g.h left join scores.teams ta on ta.name = g.a
          where g.c = j.c and (g.at at time zone 'utc')::date = j.day
            and (th.hl = (m->'homeTeam'->>'id')::bigint or ta.hl = (m->'awayTeam'->>'id')::bigint)
            and coalesce(th.hl, (m->'homeTeam'->>'id')::bigint) = (m->'homeTeam'->>'id')::bigint
            and coalesce(ta.hl, (m->'awayTeam'->>'id')::bigint) = (m->'awayTeam'->>'id')::bigint),
        learned as (insert into scores.teams select h, hh from found where h is not null union select a, ha from found where a is not null on conflict do nothing)
        update scores.games g set hl = f.hl from found f where f.id = g.id;
        update scores.games g set clock = jsonb_build_object('n', m->'state'->'clock', 'd', m->'state'->'description', 'at', j.created)
          from jsonb_array_elements(raw->'data') m where (m->>'id')::bigint = g.hl and jsonb_typeof(m->'state'->'clock') = 'number';
      elsif j.kind = 'line' then
        body := scores.trim_line(body);
        if body is null then
          update scores.games set tries = tries + 1, wait_until = now() + interval '15 minutes' where id = j.id;
        else
          insert into public.score_extras(key, data, checked_at) select 'line-' || j.id, body, j.created where exists (select 1 from scores.games where id = j.id)
            on conflict (key) do update set data = excluded.data, checked_at = excluded.checked_at;
          update scores.games set line_at = j.created, wait_until = '-infinity' where id = j.id;
        end if;
      else
        body := scores.trim_info(body);
        if body is null then raise exception 'The answer had no match in it'; end if;
        insert into public.score_extras(key, data, checked_at) select 'info-' || j.id, body, j.created where exists (select 1 from scores.games where id = j.id)
          on conflict (key) do update set data = excluded.data, checked_at = excluded.checked_at;
        raw := case jsonb_typeof(raw) when 'array' then raw->0 else raw end;
        update scores.games set clock = jsonb_build_object('n', raw->'state'->'clock', 'd', raw->'state'->'description', 'at', j.created)
          where id = j.id and jsonb_typeof(raw->'state'->'clock') = 'number';
        update scores.games set info_at = j.created, done = (body->>'over')::boolean is true and s = any(over),
          fails = fails + case when s = any(over) and (body->>'over')::boolean is not true then 1 else 0 end,
          wait_until = case when s = any(over) and (body->>'over')::boolean is not true then now() + interval '10 minutes' else '-infinity' end where id = j.id;
      end if;
      update scores.sent set open = false where request_id = j.request_id;
    exception when others then
      update scores.sent set open = false, note = sqlerrm where request_id = j.request_id;
      update scores.games set tries = tries + (j.kind = 'line')::int, fails = fails + (j.kind = 'info' and s = any(over))::int,
        wait_until = now() + interval '15 minutes' where id = j.id;
    end;
  end loop;
  update scores.sent set open = false, note = 'No answer' where open and at < now() - interval '10 minutes';
  delete from scores.sent where at < now() - interval '2 days';

  -- 2. Follow the matches on the page.
  select data into body from public.score_board where key = 'matches';
  if body is null then return; end if;
  insert into scores.games(id, c, at, h, a, s)
    select (m->>'id')::bigint, m->>'c', (m->>'at')::timestamptz, m->>'h', m->>'a', m->>'s' from jsonb_array_elements(body) m join scores.leagues l on l.c = m->>'c'
    on conflict (id) do update set at = excluded.at, h = excluded.h, a = excluded.a, s = excluded.s,
      hl = case when (scores.games.at at time zone 'utc')::date = (excluded.at at time zone 'utc')::date then scores.games.hl end;
  delete from scores.games g where not exists (select 1 from jsonb_array_elements(body) m where (m->>'id')::bigint = g.id);
  delete from public.score_extras e where (e.key like 'line-%' or e.key like 'info-%') and not exists (select 1 from scores.games g where g.id::text = substr(e.key, 6));
  insert into public.score_board(key, data)
    select 'clock', coalesce(jsonb_object_agg(id, clock) filter (where clock is not null and s = any(playing)), '{}') from scores.games
    on conflict (key) do update set data = excluded.data, checked_at = now() where public.score_board.data is distinct from excluded.data;
  delete from scores.days where day < current_date - 10;

  -- 3. What is left today, after keeping enough for every match in the next 24 hours.
  -- The hour of the daily reset is not published, so after an empty count one request an hour looks if it is full again.
  select left_after, at into j from scores.sent where left_after is not null order by left_after is null, at desc, left_after limit 1;
  spare := coalesce(j.left_after, 100) - 8 - (select count(*) from scores.sent where open);
  if spare <= 0 then
    if exists (select 1 from scores.sent where at > now() - interval '1 hour') then return; end if;
    spare := 1;
  end if;
  select count(*) filter (where line_at is null and tries < 4) + count(*) filter (where not done and fails < 4)
      + count(distinct (c, (at at time zone 'utc')::date)) filter (where hl is null),
    coalesce(sum(greatest(0, extract(epoch from at + interval '115 minutes' - greatest(now(), at)) / 60)), 0)
    into need, minutes from scores.games where s <> all(off) and at between now() - interval '5 hours' and now() + interval '24 hours';
  pace := greatest(interval '5 minutes', make_interval(mins => ceil(minutes / greatest(spare - need, 0.5))::int));

  -- 4. Two requests a minute at most: find the match, then lineups, final numbers, updates, and last of all older matches.
  for j in
    select * from (
      (select distinct on (g.c, (g.at at time zone 'utc')::date) 1 as first, 'list' as kind, null::bigint as id, null::bigint as hl, g.c, (g.at at time zone 'utc')::date as day, g.at as due
        from scores.games g left join scores.days d on d.c = g.c and d.day = (g.at at time zone 'utc')::date
        where g.hl is null and g.s <> all(off) and g.at < now() + interval '1 hour'
          and (g.at > now() - interval '5 hours' or spare > need + 10) and (d.asked_at is null or d.asked_at < now() - interval '3 hours')
        order by g.c, (g.at at time zone 'utc')::date, g.at)
      union all
      select case when at > now() - interval '5 hours' then 2 else 5 end, 'line', id, hl, c, null, at from scores.games
        where hl is not null and line_at is null and tries < 4 and wait_until < now() and s <> all(off) and at < now() + interval '35 minutes'
      union all
      select case when at > now() - interval '5 hours' then 3 else 5 end, 'info', id, hl, c, null, at from scores.games
        where hl is not null and not done and fails < 4 and wait_until < now() and s = any(over)
      union all
      select 4, 'info', id, hl, c, null, coalesce(info_at, at) from scores.games
        where hl is not null and wait_until < now() and s = any(playing) and spare > need and coalesce(info_at, at) < now() - pace + interval '10 seconds'
      union all
      -- one answer has the minute of every match in the league: ask once the second half has begun
      select distinct on (g.c) 4, 'list', null, null, g.c, (g.at at time zone 'utc')::date, '-infinity'::timestamptz from scores.games g
        where g.hl is not null and g.s = any(playing) and spare > need and g.at between now() - interval '100 minutes' and now() - interval '63 minutes'
          and (g.clock is null or g.clock->>'d' is distinct from 'Second half')
          and not exists (select 1 from scores.sent q where q.kind = 'list' and q.c = g.c and q.at > now() - interval '6 minutes')
    ) w
    where (w.first < 5 or spare > need + 10)
      and not exists (select 1 from scores.sent q where q.open and q.kind = w.kind and q.id is not distinct from w.id and q.c = w.c)
    order by w.first, w.due limit least(2, spare)
  loop
    if j.kind = 'list' then
      insert into scores.days values (j.c, j.day, now()) on conflict (c, day) do update set asked_at = now();
      perform scores.ask_more('list', format('matches?leagueId=%s&date=%s&limit=100', (select hl from scores.leagues where c = j.c), j.day), null, j.c, j.day);
    elsif j.kind = 'line' then perform scores.ask_more('line', 'lineups/' || j.hl, j.id, j.c);
    else perform scores.ask_more('info', 'matches/' || j.hl, j.id, j.c);
    end if;
  end loop;
end $$;
revoke execute on all functions in schema scores from public, anon, authenticated;
revoke all on all tables in schema scores from public, anon, authenticated;

select cron.schedule('offside-scores-lineups', '* * * * *', 'select scores.tick_more()');
