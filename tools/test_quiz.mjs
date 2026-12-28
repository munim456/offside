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
console.log('Quiz: 7, 10 and 15 questions, every picture agrees with its answer');
