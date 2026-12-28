-- Lets a visitor permanently delete their own anonymous account.
-- Their settings, quiz attempts and answers go with it (on delete cascade).
create or replace function public.delete_my_data() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid()) and is_anonymous;
$$;
revoke execute on function public.delete_my_data() from public, anon;
grant execute on function public.delete_my_data() to authenticated;
