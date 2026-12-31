/* Every tactic in films: both languages, nobody faster than a sprint, and every pass by Yellow is onside. */
import fs from'node:fs';import vm from'node:vm';import path from'node:path';
const src=fs.readFileSync(path.join(import.meta.dirname,'../tactics.js'),'utf8'),m={exports:{}};vm.runInNewContext(src,{module:m});
const{TACTICS,TACTIC_GROUPS}=m.exports,bad=[];let n=0;
const at=(k,u)=>{let i=0;while(i<k.length-1&&k[i+1][0]<=u)i++;const a=k[i],b=k[i+1];if(!b)return a.slice(1,3);const q=Math.max(0,(u-a[0])/(b[0]-a[0]));return[a[1]+(b[1]-a[1])*q,a[2]+(b[2]-a[2])*q]};
const two=(o,w)=>{if(Array.isArray(o)&&o.length===2&&o.every(x=>typeof x==='string')){if(!/[ঀ-৿]/.test(o[1]))bad.push(w+': no Bangla for '+o[0])}else if(o&&typeof o==='object')for(const k in o)two(o[k],w)};
const check=(s,w)=>{n++;
 for(const[kit,k]of s.a)for(let i=1;i<k.length;i++){const v=Math.hypot(k[i][1]-k[i-1][1],k[i][2]-k[i-1][2])/(k[i][0]-k[i-1][0]);if(v>9.5)bad.push(`${w}: ${kit} runs ${v.toFixed(1)} m/s`)}
 for(const[kit,,o]of s.a)for(const p of o?.p||[])if(kit==='us'&&/_kick/.test(p[1])){
  const b=s.b.find(b=>b[0]>=p[0]-.05),y=at(s.b,b[0])[1],opp=s.a.filter(a=>a[0]!=='us').map(a=>at(a[1],b[0])[1]).sort((x,y)=>x-y)[1],line=Math.min(y,opp??99,52.5);
  for(const a of s.a)if(a[0]==='us'&&a[2]!==o&&at(a[1],b[0])[1]<line-.01)bad.push(`${w}: a runner is offside at ${b[0]} s`)}};
for(const[k,x]of Object.entries(TACTICS)){two(x,k);x.film.forEach((s,i)=>check(s,`${k} step ${i+1}`));check(x.play.ask,k+' question');x.play.go.forEach((g,i)=>check(g.s,`${k} answer ${i+1}`));
 if(x.play.go.filter(g=>g.good).length!==1)bad.push(k+': needs one right answer');
 const end=x.play.ask.a.map(a=>a[1].at(-1).slice(1).join());x.play.go.forEach((g,i)=>{if(g.s.a.map(a=>a[1][0].slice(1).join()).join(';')!==end.join(';'))bad.push(`${k} answer ${i+1} does not start where the question ends`)})}
two(TACTIC_GROUPS,'list');
if(bad.length){console.error(bad.join('\n'));process.exit(1)}console.log(`${n} plays are fine`);
