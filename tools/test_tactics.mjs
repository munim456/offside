/* Every tactic in films: both languages, nobody faster than a sprint, and every pass by Yellow is onside. */
import fs from'node:fs';import vm from'node:vm';import path from'node:path';
/* one place, so that both files are read the way a browser reads them */
const dir=path.join(import.meta.dirname,'..'),m={exports:{}},read=f=>fs.readFileSync(path.join(dir,f),'utf8');vm.runInNewContext(read('tactics-systems.js').replace(/if\(typeof module.*$/m,'')+read('tactics.js'),{module:m,console});
const{TACTICS,TACTIC_GROUPS,TACTIC_WORDS}=m.exports,bad=[];let n=0;
const at=(k,u)=>{let i=0;while(i<k.length-1&&k[i+1][0]<=u)i++;const a=k[i],b=k[i+1];if(!b)return a.slice(1,3);const q=Math.max(0,(u-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]};
const two=(o,w)=>{if(Array.isArray(o)&&o.length===2&&o.every(x=>typeof x==='string')){if(!/[ঀ-৿]/.test(o[1])&&!/^[WM]$/.test(o[0]))bad.push(w+': no Bangla for '+o[0])}else if(o&&typeof o==='object')for(const k in o)if(k!=='src')two(o[k],w)};
const check=(s,w)=>{n++;
 for(const[kit,k]of s.a)for(let i=1;i<k.length;i++){const v=Math.hypot(k[i][1]-k[i-1][1],k[i][2]-k[i-1][2])/(k[i][0]-k[i-1][0]);if(v>9.5)bad.push(`${w}: ${kit} runs ${v.toFixed(1)} m/s`)}
 for(let i=1;i<(s.b||[]).length;i++){const a=s.b[i-1],b=s.b[i],v=Math.hypot(b[1]-a[1],b[2]-a[2])/(b[0]-a[0]);if(!(b[0]>a[0])||v>32)bad.push(`${w}: the ball goes ${v.toFixed(0)} m/s at ${a[0]} s`)}
 /* both ways: Yellow attack towards 0 and Blue towards 105. A team that is shown without its goalkeeper still has one */
 if(!s.m.some(m=>m[0]==='tag'&&m[1][0]==='Offside'))for(const[me,you,up]of[['us','them',y=>y],['them','us',y=>105-y]])for(const[kit,,o]of s.a)for(const p of o?.p||[])if(kit===me&&/_kick/.test(p[1])){
  const b=s.b.find(b=>b[0]>=p[0]-.05),y=up(at(s.b,b[0])[1]),opp=[0,...s.a.filter(a=>a[0]===you).map(a=>up(at(a[1],b[0])[1]))].sort((x,y)=>x-y)[1],line=Math.min(y,opp??99,52.5);
  for(const a of s.a)if(a[0]===me&&a[2]!==o&&up(at(a[1],b[0])[1])<line-.01)bad.push(`${w}: ${me} ${at(a[1],b[0]).map(Math.round)} is offside at ${b[0]} s`)}};
for(const[k,x]of Object.entries(TACTICS)){two(x,k);x.film.forEach((s,i)=>check(s,`${k} step ${i+1}`));
 if(!x.play){if(x.film.length!==4||x.q[1].length!==3||!x.q[1][x.q[3]||0]||!x.src.length)bad.push(k+': something is missing');continue}
 check(x.play.ask,k+' question');x.play.go.forEach((g,i)=>check(g.s,`${k} answer ${i+1}`));
 if(x.play.go.filter(g=>g.good).length!==1)bad.push(k+': needs one right answer');
 const end=x.play.ask.a.map(a=>a[1].at(-1).slice(1).join());x.play.go.forEach((g,i)=>{if(g.s.a.map(a=>a[1][0].slice(1).join()).join(';')!==end.join(';'))bad.push(`${k} answer ${i+1} does not start where the question ends`)})}
if(TACTIC_GROUPS.flatMap(g=>g[1]).sort().join()!==Object.keys(TACTICS).sort().join())bad.push('The list and the topics are not the same');
two(TACTIC_WORDS,'words');
two(TACTIC_GROUPS,'list');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}console.log(`${n} plays are fine`);
