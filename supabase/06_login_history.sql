-- Login history: a note of every sign up and login, for the project owner only.
-- Read it in the Supabase dashboard: Table Editor, login_history. The app and its users cannot read it.
-- A person's rows are deleted with their account (on delete cascade). Visitors without an account are not noted.
create table public.login_history (
  id bigint generated always as identity primary key,
  bangladesh_time timestamp(0) not null default (now() at time zone 'Asia/Dhaka'),
  event text not null check (event in ('Joined','Logged in')),
  name text,
  email text not null,
  user_id uuid not null references auth.users(id) on delete cascade
);
create index login_history_user_id_idx on public.login_history(user_id);
alter table public.login_history enable row level security;
revoke all on public.login_history from public, anon, authenticated;
comment on table public.login_history is 'Every sign up and login. Only the project owner can read it, in the Supabase dashboard.';

-- Runs whenever Supabase saves a user. It never stops a login: if the note fails, the login still goes through.
create function public.note_login() returns trigger
language plpgsql security definer set search_path = '' as $$
declare what text;
begin
  if new.is_anonymous or coalesce(new.email, '') = '' then return null; end if;
  if not exists (select 1 from public.login_history h where h.user_id = new.id) then what := 'Joined';
  elsif tg_op = 'UPDATE' and new.last_sign_in_at is distinct from old.last_sign_in_at
    and not exists (select 1 from public.login_history h where h.user_id = new.id and h.event = 'Joined'
      and h.bangladesh_time > (now() at time zone 'Asia/Dhaka') - interval '10 seconds') then what := 'Logged in';
  else return null; end if;
  insert into public.login_history(event, name, email, user_id)
    values (what, left(new.raw_user_meta_data->>'name', 40), new.email, new.id);
  return null;
exception when others then
  raise warning 'Login not noted: %', sqlerrm;
  return null;
end $$;
revoke execute on function public.note_login() from public, anon, authenticated;
create trigger note_login after insert or update on auth.users
  for each row execute function public.note_login();
