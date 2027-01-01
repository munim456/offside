/* Checks the quiz levels and that every picture agrees with its answer. Run: node tools/test_quiz.mjs */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const s=readFileSync(new URL('../app.js',import.meta.url),'utf8'),a=s.indexOf('"QUIZ":[')+7,Q=JSON.parse(s.slice(a,s.indexOf('],\n"DET":[',a)+1));
assert.deepEqual([0,1,2].map(l=>Q.filter(q=>q.lv===l).length),[7,10,15]);
assert.equal(new Set(Q.map(q=>q.id)).size,32);assert.equal(new Set(Q.map(q=>q.t[0])).size,32);
/* the attacker is in an offside position here, but there is no offence */
const FREE=['straight-from-throw-in','straight-from-goal-kick','leaves-it-to-teammate','away-from-the-shot','standing-in-the-net','defender-bad-pass'];
for(const q of Q){
 for(const w of[q.t,q.a])assert(w.length===2&&w.every(x=>x.length>9&&!/[<>&"]/.test(x))&&/[\u0980-\u09ff]/.test(w[1])&&!/[a-z]/i.test(w[1]),q.id);
 /* the flick is the pass that counts after a throw-in */
 const ball=q.id==='flick-after-throw-in'?q.path[1]:q.path[0],y=q.us[0][1],second=q.them.map(p=>Math.max(1.3,p[1])).sort((a,b)=>a-b)[1];
 const position=y<second-.05&&y-1.3<ball[1]-.9-.3&&y-1.3<52.5;
 assert.equal(position,!!q.off||FREE.includes(q.id),`${q.id}: the picture shows ${position?'an offside position':'onside'}`)}
for(const l of[0,1,2]){const c=Q.filter(q=>q.lv===l),n=c.filter(q=>q.off).length;assert(n>=c.length*.35&&n<=c.length*.65,`level ${l} is balanced`)}
/* the written questions */
const B=new Function(readFileSync(new URL('../quiz-bank.js',import.meta.url),'utf8')+';return QuizBank')();
const laws=[...s.slice(s.indexOf('"LAW":{'),s.indexOf('"GROUPS":[')).matchAll(/^"(\w+)":\{"n"/gm)].map(m=>m[1]);
const ids=[...Q,...B].map(q=>q.id);assert.equal(new Set(ids).size,ids.length);assert.equal(new Set(B.map(q=>q.t[0])).size,B.length);
for(const q of B){
 for(const w of[q.t,q.a,...q.o])assert(w.length===2&&w.every(x=>x&&!/[<>&"]/.test(x))&&/[\u0980-\u09ff]/.test(w[1])&&!/[a-z]/i.test(w[1].replace(/VAR/g,'')),q.id);
 assert(laws.includes(q.law),q.id);assert(q.ok>=0&&q.ok<q.o.length,q.id);assert.equal(new Set(q.o.map(o=>o[0])).size,q.o.length,q.id)}
for(const k of 'TG')for(const l of[0,1,2]){const c=B.filter(q=>q.k===k&&q.lv===l),n=c.filter(q=>q.ok===0).length;assert(n>0&&n<c.length,`${k} ${l}: both answers are used`)}
const sql=readFileSync(new URL('../supabase/15_quiz_bank_questions.sql',import.meta.url),'utf8');for(const q of B)assert(sql.includes(JSON.stringify(q.id))&&sql.includes(JSON.stringify(q.a[1])),`${q.id}: run tools/quiz_sql.mjs`);
/* the rounds: run the app's own chooser for one person, and no question may come back before all the others have been asked */
const from=s.indexOf('const LEVELS=['),code=s.slice(from,s.indexOf('/* choices in a new order each time',from));
const store={},Had=new Function('QUIZ','BANK','Account','DB','localStorage',code+';return Had')(Q,B,{id:()=>'me'},null,{getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v,removeItem:k=>delete store[k]});
for(const l of[0,1,2]){
 const all=[...Q,...B].filter(q=>q.lv===l),size=[7,10,15][l],seen=new Set;let prev=new Set;
 for(let r=0;r<Math.floor(all.length/size);r++){
  const round=Had.round(l);assert.equal(round.length,size);assert(new Set(round.map(q=>q.k||'play')).size>=4,`level ${l} round ${r} is mixed`);
  for(const q of round){assert(!seen.has(q.id),`${q.id} came back too early`);seen.add(q.id);Had.add(q)}prev=new Set(round.map(q=>q.id))}
 for(let r=0;r<20;r++){const round=Had.round(l);assert.equal(new Set(round.map(q=>q.id)).size,size);for(const q of round){assert(!prev.has(q.id),`${q.id} came twice in a row`);seen.add(q.id);Had.add(q)}prev=new Set(round.map(q=>q.id))}
 assert.equal(seen.size,all.length,`level ${l}: every question gets its turn`)}
console.log(`Quiz: ${Q.length} plays and ${B.length} written questions. Pictures agree with answers, and nothing repeats early`);
