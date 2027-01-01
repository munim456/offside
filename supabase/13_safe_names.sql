-- Keeps rude shirt names off the leaderboard: a word check, and a Report button for players. Run after 12_leaderboard.sql.
-- A name that fails the check, or that three players reported, shows as "Player" to everyone else. The player keeps their place.
-- Whoever reports a name stops seeing it at once.
--
-- To look at reports: Table Editor, reported_names. To settle one, set its decision to hide or show.
-- To block another word: add it to game.rude below and run that function again.
alter table public.game_best add column tag uuid not null default gen_random_uuid(); -- names a row in the app without giving away the account
create unique index game_best_tag_idx on public.game_best(tag);

create table public.reported_names (
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  reports int not null default 0,
  decision text check (decision in ('hide', 'show')),
  last_report timestamptz not null default now(),
  primary key (user_id, name)
);
alter table public.reported_names enable row level security;
revoke all on public.reported_names from public, anon, authenticated;
comment on table public.reported_names is 'Shirt names that players reported. Set decision to hide or show. Without a decision, three reports hide the name.';
create table game.reporters (
  reporter uuid not null references auth.users(id) on delete cascade,
  user_id uuid not null,
  name text not null,
  made_at timestamptz not null default now(),
  primary key (reporter, user_id, name),
  foreign key (user_id, name) references public.reported_names(user_id, name) on delete cascade
);
create index reporters_name_idx on game.reporters(user_id, name);

-- True for swear words, slurs and sexual words in English, Bangla and Bangla in English letters.
-- It reads through spaces, dots, accents and number tricks. Names that only contain a short word, like Ishita or Nazir, pass.
create function game.rude(word text) returns boolean language plpgsql immutable set search_path = '' as $$
declare
  low text := regexp_replace(normalize(lower(normalize(coalesce(word, ''), nfkc)), nfkd), '[\u0300-\u036f\u200b-\u200f\u2060\ufeff]', '', 'g');
  gap text := '[][:space:]0-9০-৯!-/:-@[\\^_`{|}~।–—‘’“”•·-]+';
  inside text := normalize('f+u+c+k|f+c+k+|m+o+t+h+e+r+f+|n+i+g{2,}(e+r|a|u)|f+a+g{2,}o+t|b+i+t+c+h|a+s{2,}h+o+l+e|a+r+s+e+h+o+l+e|wh+o+r+e|pu+s{2,}y|bullshit|shithead|dickhead|cocksuck|wanker|bastard|blowjob|porn(hub|star)|hitler|chutiy|bhosd|ma+d+a*r+c+h+o+d|(b+a+[iy]?n|b[he]+n|bo+ka|bahin|behen)+c+h+o+d|khanki|haramja+d|চোদ|চুদ|চুত|খানকি|খানকী|ভোদা|হারামজাদ|বেশ্যা|রেন্ডি|মাদারচ', nfkd);
  whole text := '^(' || normalize('shit+(s|ty|y)?|cunts?|dicks|cocks?|penis|vagina|dildos?|sluts?|sex+y?|rapes?|rapists?|porno?|anal|anus|cum|tits|boobs?|ass|arse|fags?|nazis?|kkk|paed?o|pedo(phile)?|retard(ed)?|paki|kike|spic|chink|gooks?|tranny|puta|puto|choda|chodna|chudi|chudir|chudna|magir?|gandu|harami|kutta|kuttar|shuor|shuorer|voda|bhoda|মাগি|মাগী|মাগির|মাগীর|বাল|বালের|গুদ|ধোন|নুনু|হারামি|হারামী|কুত্তা|কুত্তার|শুয়োরের|শুয়োর|শুয়োর|গান্ডু|পাছা', nfkd) || ')$';
  form text; flat text; words text[];
begin
  low := translate(low, 'аеорсухіїјѕԁɡοαερυι', 'aeopcyxiijsdgoaepui'); -- Cyrillic and Greek letters that look like ours
  foreach form in array array[low, translate(low, '013457@$!', 'oieastasi')] loop
    words := regexp_split_to_array(form, gap);
    flat := array_to_string(words, '');
    if flat ~ whole or exists (select 1 from unnest(words) w where w ~ inside or w ~ whole) then return true; end if;
    -- letters set apart, like f u c k
    if flat ~ inside and not exists (select 1 from unnest(words) w where length(w) > 3) then return true; end if;
  end loop;
  return false;
end $$;

-- The app asks this before it saves a shirt.
create function public.name_ok(name text) returns boolean language sql immutable security definer set search_path = '' as $$
  select not game.rude(left($1, 40));
$$;
create function game.shirt_name(data jsonb) returns text language sql immutable set search_path = '' as $$
  select nullif(left(btrim(data->>'name'), 14), '');
$$;
create function game.hidden(owner uuid, shirt text) returns boolean language sql stable set search_path = '' as $$
  select game.rude(shirt) or exists (select 1 from public.reported_names r where r.user_id = owner and r.name = shirt
    and (r.decision = 'hide' or r.decision is null and r.reports >= 3));
$$;

create or replace function public.board_get() returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := game.registered();
begin
  if me is null then raise insufficient_privilege using message = 'Log in to see the leaderboard'; end if;
  return (
    with b as (select g.user_id, g.strength, g.made_at, g.tag, rank() over (order by g.strength desc) as place from public.game_best g),
    named as (
      select b.*, game.shirt_name(u.raw_user_meta_data) as name, substring(u.raw_user_meta_data->>'number' from '^[1-9][0-9]?$') as number
      from (select * from b order by place, made_at limit 50) b join auth.users u on u.id = b.user_id),
    shown as (
      select n.*, n.name is not null and (game.hidden(n.user_id, n.name)
        or exists (select 1 from game.reporters r where r.reporter = me and r.user_id = n.user_id and r.name = n.name)) as hidden
      from named n)
    select jsonb_build_object(
      'players', (select count(*) from b),
      'me', (select jsonb_build_object('place', b.place, 'strength', b.strength, 'hidden', coalesce(game.hidden(me, game.shirt_name(u.raw_user_meta_data)), false))
        from b join auth.users u on u.id = b.user_id where b.user_id = me),
      'top', coalesce((select jsonb_agg(jsonb_build_object('place', place, 'name', case when not hidden or user_id = me then name end,
        'number', number, 'strength', strength, 'me', user_id = me, 'tag', tag) order by place, made_at) from shown), '[]')));
end $$;

-- Reports the name now shown on a row. Each player counts once for a name, and can report 20 names a day.
create function public.board_report(tag uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare me uuid := game.registered(); who uuid; shirt text;
begin
  if me is null then raise insufficient_privilege using message = 'Log in to report a name'; end if;
  select g.user_id, game.shirt_name(u.raw_user_meta_data) into who, shirt
    from public.game_best g join auth.users u on u.id = g.user_id where g.tag = $1;
  if shirt is null or who = me then return public.board_get(); end if;
  perform pg_advisory_xact_lock(hashtext('report ' || me::text));
  if (select count(*) from game.reporters r where r.reporter = me and r.made_at > now() - interval '1 day') >= 20 then
    raise check_violation using message = 'Too many reports today'; end if;
  insert into public.reported_names(user_id, name) values (who, shirt) on conflict do nothing;
  insert into game.reporters(reporter, user_id, name) values (me, who, shirt) on conflict do nothing;
  if found then update public.reported_names r set reports = r.reports + 1, last_report = now() where r.user_id = who and r.name = shirt; end if;
  return public.board_get();
end $$;

revoke all on game.reporters from public, anon, authenticated;
revoke execute on all functions in schema game from public, anon, authenticated;
revoke execute on function public.name_ok(text), public.board_report(uuid) from public, anon, authenticated;
grant execute on function public.name_ok(text) to anon, authenticated;
grant execute on function public.board_report(uuid) to authenticated;
