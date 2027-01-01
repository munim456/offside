/* Writes the quiz questions in quiz-bank.js as SQL for Supabase. Run: node tools/quiz_sql.mjs */
import {readFileSync,writeFileSync} from 'node:fs';
const file=n=>new URL('../'+n,import.meta.url),Q=new Function(readFileSync(file('quiz-bank.js'),'utf8')+';return QuizBank')();
const cols='level, kind, law_slug, question_en, question_bn, options, answer, explanation_en, explanation_bn, sort_order';
const rows=Q.map((q,i)=>JSON.stringify({slug:q.id,level:['easy','medium','hard'][q.lv],kind:q.k,law_slug:q.law,question_en:q.t[0],question_bn:q.t[1],options:q.o,answer:q.ok,explanation_en:q.a[0],explanation_bn:q.a[1],sort_order:i+1}));
writeFileSync(file('supabase/15_quiz_bank_questions.sql'),`-- Made by tools/quiz_sql.mjs from quiz-bank.js. Safe to run again.
insert into public.quiz_bank (slug, ${cols})
select slug, ${cols} from jsonb_to_recordset($json$[
${rows.join(',\n')}
]$json$::jsonb) as r(slug text, level text, kind text, law_slug text, question_en text, question_bn text, options jsonb, answer smallint, explanation_en text, explanation_bn text, sort_order smallint)
on conflict (slug) do update set ${cols.split(', ').map(c=>`${c} = excluded.${c}`).join(', ')};
`);console.log(Q.length,'questions written');
