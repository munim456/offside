-- Written quiz questions about every law, next to the plays in quiz_questions. Run 15_quiz_bank_questions.sql after it.
-- Older apps read only quiz_questions, so nothing changes for them.
--
-- To add a question: Table Editor, quiz_bank. kind: T true or false, C which card, G goal or not, R what comes next, N a number, P pick one.
-- options is a list of [English, Bangla] pairs; answer is the place of the right one, counted from 0.
-- To stop using a question, set active to false. Do not change the order of its options: saved answers point to them.
begin;
create table public.quiz_bank (
  slug text primary key,
  level text not null check (level in ('easy','medium','hard')),
  kind text not null check (kind in ('T','C','G','R','N','P')),
  law_slug text not null references public.laws(slug) on update cascade,
  question_en text not null, question_bn text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 4),
  answer smallint not null,
  explanation_en text not null, explanation_bn text not null,
  active boolean not null default true,
  sort_order smallint not null,
  check (answer >= 0 and answer < jsonb_array_length(options))
);
create index quiz_bank_law_idx on public.quiz_bank(law_slug);
create table public.quiz_bank_answers (
  attempt_id uuid not null references public.quiz_attempts(id) on delete cascade,
  question_slug text not null references public.quiz_bank(slug) on update cascade on delete cascade,
  picked smallint not null,
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_slug)
);
create index quiz_bank_answers_question_slug_idx on public.quiz_bank_answers(question_slug);

-- The database marks each answer. A question it does not know is refused with a check error, which the app drops.
create function public.mark_quiz_bank_answer() returns trigger
language plpgsql set search_path = '' as $$
begin
  select q.answer = new.picked into new.is_correct from public.quiz_bank q
    where q.slug = new.question_slug and new.picked >= 0 and new.picked < jsonb_array_length(q.options);
  if new.is_correct is null then raise check_violation using message = 'No such question or choice'; end if;
  new.answered_at := now();
  return new;
end $$;
revoke execute on function public.mark_quiz_bank_answer() from public, anon, authenticated;
create trigger mark_quiz_bank_answer before insert on public.quiz_bank_answers
  for each row execute function public.mark_quiz_bank_answer();

alter table public.quiz_bank enable row level security;
alter table public.quiz_bank_answers enable row level security;
revoke all on public.quiz_bank, public.quiz_bank_answers from anon, authenticated;
grant all on public.quiz_bank, public.quiz_bank_answers to service_role;
grant select on public.quiz_bank to anon, authenticated;
grant select on public.quiz_bank_answers to authenticated;
grant insert (attempt_id, question_slug, picked) on public.quiz_bank_answers to authenticated;
create policy "Everyone can read" on public.quiz_bank for select to anon, authenticated using (active);
create policy "Read own answers" on public.quiz_bank_answers for select to authenticated
  using (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));
create policy "Save own answers" on public.quiz_bank_answers for insert to authenticated
  with check (exists (select 1 from public.quiz_attempts a where a.id = attempt_id and a.user_id = (select auth.uid())));

-- Scores count both kinds of answer. Same columns as before.
create or replace view public.quiz_scores with (security_invoker = true) as
  select a.id as attempt_id, a.user_id, a.created_at,
         count(s.question_slug) as answered,
         count(*) filter (where s.is_correct) as correct
  from public.quiz_attempts a left join (
    select attempt_id, question_slug, is_correct from public.quiz_answers
    union all select attempt_id, question_slug, is_correct from public.quiz_bank_answers) s on s.attempt_id = a.id
  group by a.id;
commit;
