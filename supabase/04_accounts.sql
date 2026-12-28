-- Accounts: lets a person permanently delete their own data, with or without a login.
-- Their settings, quiz attempts and answers go with it (on delete cascade).
-- Replaces the version in 03_delete_my_data.sql, which only worked without a login.
create or replace function public.delete_my_data() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
