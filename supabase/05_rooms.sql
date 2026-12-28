-- Two-player game rooms: one person opens a room, a friend joins with the code, and each sends a team.
-- Nobody can read or change the table directly. The functions below are the only way in, and they only
-- show a room to the two people in it. A room is deleted after a day, or when either person deletes their data.
create table public.game_rooms (
  code text primary key check (code ~ '^[0-9]{6}$'),
  host uuid not null unique references auth.users(id) on delete cascade, -- one open room each
  guest uuid references auth.users(id) on delete cascade check (guest <> host),
  host_team jsonb,
  guest_team jsonb,
  seeds integer[] not null default '{}', -- one per match; both phones work out the same match from it
  made_at timestamptz not null default now()
);
create index game_rooms_guest_idx on public.game_rooms(guest);
create index game_rooms_made_at_idx on public.game_rooms(made_at);
alter table public.game_rooms enable row level security;
revoke all on public.game_rooms from public, anon, authenticated;

-- What one of the two people may see. The friend's team stays hidden until both are in.
create function public.room_view(r public.game_rooms, me uuid) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object(
    'code', r.code, 'host', r.host = me, 'joined', r.guest is not null, 'seeds', to_jsonb(r.seeds),
    'mine', case when r.host = me then r.host_team else r.guest_team end,
    'ready', (case when r.host = me then r.guest_team else r.host_team end) is not null,
    'theirs', case when cardinality(r.seeds) > 0 then case when r.host = me then r.guest_team else r.host_team end end);
$$;

create function public.room_open() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r public.game_rooms; tries int := 0;
begin
  if me is null then raise insufficient_privilege; end if;
  delete from public.game_rooms where host = me or made_at < now() - interval '1 day';
  loop
    insert into public.game_rooms(code, host) values (lpad(floor(random() * 1000000)::int::text, 6, '0'), me)
      on conflict (code) do nothing returning * into r;
    exit when found;
    tries := tries + 1;
    if tries > 20 then raise exception 'No free room code'; end if;
  end loop;
  return public.room_view(r, me);
end $$;

create function public.room_join(room text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r public.game_rooms;
begin
  if me is null then raise insufficient_privilege; end if;
  select * into r from public.game_rooms where code = room and made_at > now() - interval '1 day' for update;
  if not found then return '{"error":"none"}'; end if;
  if r.host <> me and r.guest is distinct from me then
    if r.guest is not null then return '{"error":"full"}'; end if;
    update public.game_rooms set guest = me where code = room returning * into r;
  end if;
  return public.room_view(r, me);
end $$;

create function public.room_get(room text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r public.game_rooms;
begin
  select * into r from public.game_rooms where code = room and me in (host, guest) and made_at > now() - interval '1 day';
  if not found then return '{"error":"none"}'; end if;
  return public.room_view(r, me);
end $$;

-- A team is locked once it is sent. The first match is drawn by the server when both teams are in.
create function public.room_team(room text, team jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r public.game_rooms;
begin
  if jsonb_typeof(team) is distinct from 'object' or jsonb_typeof(team->'xi') is distinct from 'array'
     or length(team::text) > 500 then
    raise check_violation using message = 'That is not a team';
  end if;
  select * into r from public.game_rooms where code = room and me in (host, guest) and made_at > now() - interval '1 day' for update;
  if not found then return '{"error":"none"}'; end if;
  if r.host = me then r.host_team := coalesce(r.host_team, team); else r.guest_team := coalesce(r.guest_team, team); end if;
  if cardinality(r.seeds) = 0 and r.host_team is not null and r.guest_team is not null then
    r.seeds := array[floor(random() * 2147483647)::int];
  end if;
  update public.game_rooms set host_team = r.host_team, guest_team = r.guest_team, seeds = r.seeds where code = room;
  return public.room_view(r, me);
end $$;

-- Another match with the same teams. "played" is how many the caller has seen, so two taps at once start only one.
create function public.room_again(room text, played int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid()); r public.game_rooms;
begin
  select * into r from public.game_rooms where code = room and me in (host, guest) and made_at > now() - interval '1 day' for update;
  if not found then return '{"error":"none"}'; end if;
  if cardinality(r.seeds) = played and played between 1 and 98 then
    r.seeds := r.seeds || floor(random() * 2147483647)::int;
    update public.game_rooms set seeds = r.seeds where code = room;
  end if;
  return public.room_view(r, me);
end $$;

-- Leaving before the first match frees the place for someone else. After that, or if the host leaves, the room closes.
create function public.room_leave(room text) returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := (select auth.uid());
begin
  delete from public.game_rooms where code = room and (host = me or (guest = me and cardinality(seeds) > 0));
  update public.game_rooms set guest = null, guest_team = null where code = room and guest = me;
end $$;

revoke execute on function public.room_view(public.game_rooms, uuid), public.room_open(), public.room_join(text),
  public.room_get(text), public.room_team(text, jsonb), public.room_again(text, int), public.room_leave(text)
  from public, anon, authenticated;
grant execute on function public.room_open(), public.room_join(text), public.room_get(text),
  public.room_team(text, jsonb), public.room_again(text, int), public.room_leave(text) to authenticated;
