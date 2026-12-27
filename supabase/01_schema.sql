-- Football rules app: tables, permissions and security rules.
-- App content: everyone can read it, only the project owner can change it.
create table public.law_groups (
  id smallint primary key,
  title_en text not null, title_bn text not null,
  sort_order smallint not null
);
create table public.laws (
  slug text primary key,
  law_number smallint unique check (law_number between 1 and 17), -- null for the VAR protocol
  group_id smallint not null references public.law_groups(id),
  title_en text not null, title_bn text not null,
  keywords text not null default '',
  official_slug text not null,
  season text not null default '2026/27',
  sort_order smallint not null
);
create index laws_group_id_idx on public.laws(group_id);
create table public.law_facts (
  id bigint generated always as identity primary key,
  law_slug text not null references public.laws(slug) on update cascade on delete cascade,
  text_en text not null, text_bn text not null,
  sort_order smallint not null,
  unique (law_slug, sort_order)
);
create table public.match_moments ( -- "What just happened?"
  slug text primary key,
  title_en text not null, title_bn text not null,
  keywords text not null default '',
  sort_order smallint not null
);
create table public.match_moment_reasons (
  id bigint generated always as identity primary key,
  moment_slug text not null references public.match_moments(slug) on update cascade on delete cascade,
  text_en text not null, text_bn text not null,
  sort_order smallint not null,
  unique (moment_slug, sort_order)
);
create table public.match_moment_laws (
  moment_slug text not null references public.match_moments(slug) on update cascade on delete cascade,
  law_slug text not null references public.laws(slug) on update cascade on delete cascade,
  sort_order smallint not null,
  primary key (moment_slug, law_slug)
);
create index match_moment_laws_law_slug_idx on public.match_moment_laws(law_slug);
create table public.season_changes (
  id bigint generated always as identity primary key,
  season text not null default '2026/27',
  figure smallint not null,
  unit_en text not null, unit_bn text not null,
  text_en text not null, text_bn text not null,
  sort_order smallint not null,
  unique (season, sort_order)
);
create table public.offside_examples (
  id bigint generated always as identity primary key,
  is_offence boolean not null,
  title_en text not null, title_bn text not null,
  text_en text not null, text_bn text not null,
  scene jsonb not null check (scene ?& array['us','them','path']), -- player and ball positions
  sort_order smallint not null,
  unique (is_offence, sort_order)
);
create table public.offside_faqs (
  id bigint generated always as identity primary key,
  question_en text not null, question_bn text not null,
  answer_en text not null, answer_bn text not null,
  sort_order smallint not null unique
);
create table public.quiz_questions (
  slug text primary key,
  is_offside boolean not null,
  question_en text not null, question_bn text not null,
  explanation_en text not null, explanation_bn text not null,
  scene jsonb not null check (scene ?& array['us','them','path']),
  show_line boolean not null default true,
  sort_order smallint not null
);

-- Visitor data: each visitor can only see and save their own.
create table public.visitor_settings (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  language text not null check (language in ('en','bn')),
  updated_at timestamptz not null default now()
);
create table public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index quiz_attempts_user_id_idx on public.quiz_attempts(user_id, created_at desc);
create table public.quiz_answers (
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_slug text not null references public.quiz_questions(slug) on update cascade on delete cascade,
  called_offside boolean not null,
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_slug)
);
create index quiz_answers_question_slug_idx on public.quiz_answers(question_slug);

-- The database marks each answer, so the app cannot send a false score.
create function public.mark_quiz_answer() returns trigger
language plpgsql set search_path = '' as $$
begin
  select q.is_offside = new.called_offside into new.is_correct
  from public.quiz_questions q where q.slug = new.question_slug;
  new.answered_at := now();
  return new;
end $$;
create trigger mark_quiz_answer before insert on public.quiz_answers
  for each row execute function public.mark_quiz_answer();
create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
create trigger touch_visitor_settings before insert or update on public.visitor_settings
  for each row execute function public.touch_updated_at();
revoke execute on function public.mark_quiz_answer(), public.touch_updated_at() from public, anon, authenticated;

create view public.quiz_scores with (security_invoker = true) as
  select a.id as attempt_id, a.user_id, a.created_at,
         count(s.question_slug) as answered,
         count(*) filter (where s.is_correct) as correct
  from public.quiz_attempts a left join public.quiz_answers s on s.attempt_id = a.id
  group by a.id;

-- Permissions: start from nothing on these tables, then allow only what the app needs.
do $$ declare t text; begin
  foreach t in array array['law_groups','laws','law_facts','match_moments','match_moment_reasons',
    'match_moment_laws','season_changes','offside_examples','offside_faqs','quiz_questions'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy "Everyone can read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
  foreach t in array array['visitor_settings','quiz_attempts','quiz_answers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
revoke all on public.quiz_scores from anon, authenticated;
grant select on public.quiz_scores to authenticated, service_role;
grant select on public.visitor_settings, public.quiz_attempts, public.quiz_answers to authenticated;
grant insert (user_id, language), update (user_id, language) on public.visitor_settings to authenticated;
grant insert (id) on public.quiz_attempts to authenticated;
grant insert (attempt_id, question_slug, called_offside) on public.quiz_answers to authenticated;

create policy "Read own settings" on public.visitor_settings for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Save own settings" on public.visitor_settings for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Change own settings" on public.visitor_settings for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Read own attempts" on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()));
create policy "Start own attempts" on public.quiz_attempts for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "Read own answers" on public.quiz_answers for select to authenticated
  using (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));
create policy "Save own answers" on public.quiz_answers for insert to authenticated
  with check (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));
