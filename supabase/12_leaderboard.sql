-- Leaderboard of the team-building game: each registered player's strongest eleven, by total team strength.
-- The app sends which players were picked, never a score. The database adds up their ratings itself.
-- Other players see only the shirt name, shirt number and strength. Emails and ids are never returned.
-- Needs pg_net and pg_cron (see 08_scores.sql).
--
-- The ratings come from the live squads.json. They are refreshed every night. To do it at once after a change:
--   select game.fetch_squads();   then, about ten seconds later:   select game.store_squads();
-- To take someone off the board: delete their row from game_best in the Table Editor.
create schema game;
revoke all on schema game from public;
create table game.squads (
  squad int primary key,
  players jsonb not null -- [[person, positions, rating], ...] in the order of squads.json
);
create table game.fetches (request_id bigint primary key, sent_at timestamptz not null default now());

create function game.fetch_squads() returns void language sql set search_path = '' as $$
  insert into game.fetches(request_id) values (net.http_get('https://munim456.github.io/offside/squads.json', timeout_milliseconds => 20000));
$$;
create function game.store_squads() returns int language plpgsql set search_path = '' as $$
declare body jsonb; n int;
begin
  select r.content::jsonb->'squads' into body from game.fetches f join net._http_response r on r.id = f.request_id
    where r.status_code = 200 order by f.request_id desc limit 1;
  if body is null or jsonb_array_length(body) < 400 then return 0; end if; -- keep the ratings we have
  insert into game.squads(squad, players)
    select s.n - 1, (select jsonb_agg(jsonb_build_array(p.v->0, p.v->4, p.v->5) order by p.n) from jsonb_array_elements(s.v->2) with ordinality p(v, n))
    from jsonb_array_elements(body) with ordinality s(v, n)
    on conflict (squad) do update set players = excluded.players;
  get diagnostics n = row_count;
  delete from game.fetches;
  return n;
end $$;

create table public.game_best (
  user_id uuid primary key references auth.users(id) on delete cascade,
  strength int not null,
  team jsonb not null,
  made_at timestamptz not null default now()
);
create index game_best_strength_idx on public.game_best(strength desc);
alter table public.game_best enable row level security;
revoke all on public.game_best from public, anon, authenticated;

-- Adds up a team, or returns null if the game could not have made it.
create function game.strength(team jsonb) returns int language plpgsql stable set search_path = '' as $$
declare
  slots text := '{"4-3-3":"GLCCRMMMlSr","4-4-2":"GLCCRlMMrSS","4-2-3-1":"GLCCRMMlMrS","4-2-4":"GLCCRMMlSSr","3-5-2":"GCCCbMMMdSS","5-3-2":"GbCCCdMMMSS","4-5-1":"GLCCRlMMMrS","3-4-3":"GCCCbMMdlSr"}'::jsonb->>(team->>'f');
  fit jsonb := '{"G":"G","L":"LD","C":"CD","R":"RD","b":"LlDM","d":"RrDM","M":"caM","l":"lwMF","r":"rxMF","S":"sF"}';
  p jsonb; total int := 0; seen int[] := '{}';
begin
  if slots is null or jsonb_typeof(team->'xi') is distinct from 'array' or jsonb_array_length(team->'xi') <> 11 then return null; end if;
  for i in 0..10 loop
    select s.players->((team->'xi'->i->>1)::int) into p from game.squads s
      where s.squad = (team->'xi'->i->>0)::int and (team->'xi'->i->>1)::int >= 0;
    if p is null or (p->>0)::int = any(seen)
      or translate(p->>1, fit->>substr(slots, i + 1, 1), '') = p->>1 then return null; end if;
    seen := seen || (p->>0)::int;
    total := total + (p->>2)::int;
  end loop;
  return total;
exception when invalid_text_representation or numeric_value_out_of_range then return null;
end $$;

create function game.registered() returns uuid language sql stable security definer set search_path = '' as $$
  select id from auth.users where id = (select auth.uid()) and not is_anonymous;
$$;

create function public.board_get() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := game.registered();
begin
  if me is null then raise insufficient_privilege using message = 'Log in to see the leaderboard'; end if;
  return (
    with b as (select g.user_id, g.strength, g.made_at, rank() over (order by g.strength desc) as place from public.game_best g),
    shown as (
      select b.*, nullif(left(btrim(u.raw_user_meta_data->>'name'), 14), '') as name,
        substring(u.raw_user_meta_data->>'number' from '^[1-9][0-9]?$') as number
      from (select * from b order by place, made_at limit 50) b join auth.users u on u.id = b.user_id)
    select jsonb_build_object(
      'players', (select count(*) from b),
      'me', (select jsonb_build_object('place', place, 'strength', strength) from b where user_id = me),
      'top', coalesce((select jsonb_agg(jsonb_build_object('place', place, 'name', name, 'number', number, 'strength', strength, 'me', user_id = me)
        order by place, made_at) from shown), '[]')));
end $$;

create function public.board_send(team jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := game.registered(); total int;
begin
  if me is null then raise insufficient_privilege using message = 'Log in to join the leaderboard'; end if;
  if length(team::text) > 500 then raise check_violation using message = 'That is not a team'; end if;
  total := game.strength(team);
  if total is null then raise check_violation using message = 'That is not a team'; end if;
  insert into public.game_best as g (user_id, strength, team) values (me, total, jsonb_build_object('f', team->'f', 'xi', team->'xi'))
    on conflict (user_id) do update set strength = excluded.strength, team = excluded.team, made_at = now()
    where excluded.strength > g.strength;
  return public.board_get();
end $$;

revoke execute on all functions in schema game from public, anon, authenticated;
revoke execute on function public.board_get(), public.board_send(jsonb) from public, anon, authenticated;
grant execute on function public.board_get(), public.board_send(jsonb) to authenticated;
select cron.schedule('offside-game-fetch', '20 21 * * *', 'select game.fetch_squads()');
select cron.schedule('offside-game-store', '25 21 * * *', 'select game.store_squads()');
