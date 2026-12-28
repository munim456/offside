/* Checks the Seven Wins rules and its difficulty. Run: node tools/test_game.mjs */
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const at=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const E=vm.runInNewContext(at('game.js')+';SevenEngine',{Math,Set,WeakMap});
const {squads}=JSON.parse(at('squads.json'));
let seed=7;const rnd=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

for(const [team,year,players] of squads){
 assert(players.length>=11&&players.some(p=>p[4]==='G'),`${team} ${year} can field a team`);
 for(const p of players){assert(p[5]>=58&&p[5]<=99);assert(!/[<>&"]/.test(p[1]+p[2]));assert('GCLRblrwxMcaDFsM'.includes(p[4][0]))}}
for(const [f,s] of Object.entries(E.FORM)){assert.equal(s.length,11,f);for(const [,x,y] of s)assert(x>=9&&x<=91&&y>0&&y<95,f+x)}

assert.equal(squads.filter(s=>s[1]===2026).length,48);assert.equal(squads.at(0)[1],1970);
for(const [team,year,players] of squads)assert.equal(new Set(players.map(p=>p[0])).size,players.length,`${team} ${year} has nobody twice`);

/* rolls: how many times a squad may be swapped for each pick. A careful player rolls again until someone rated 88 or more turns up. */
function draft(f,choose,rolls=0){
 const slots=E.FORM[f].map(s=>s[0]),xi=slots.map(()=>null),seen=[];
 while(xi.includes(null)){
  const open=slots.filter((_,i)=>!xi[i]),ids=xi.filter(Boolean).map(p=>p[0]),i=E.draw(squads,open,ids,seen,undefined,rnd);
  assert(i>=0);assert(!seen.includes(i));seen.push(i);
  const list=i=>squads[i][2].filter(p=>!ids.includes(p[0])&&open.some(k=>E.fits(k,p)));
  let can=list(i),p=choose(can),now=i;
  for(let r=0;r<rolls&&p[5]<88;r++){
   const s=squads[now],same=r%2?x=>x[0]===s[0]:x=>x[1]===s[1],j=E.draw(squads,open,ids,seen,same,rnd);
   if(j<0)continue;seen.push(j);now=j;can=list(j);p=choose(can)}
  const k=slots.findIndex((k,j)=>!xi[j]&&E.fits(k,p));xi[k]=p}
 return slots.map((k,i)=>[k,xi[i]])}
const top=c=>c.reduce((a,b)=>b[5]>a[5]?b:a),any=c=>c[Math.floor(rnd()*c.length)];
const N=+process.argv[2]||2500;
function play(name,f,style,choose,rolls){
 const won=Array(8).fill(0);let goals=0,games=0,rating=0,out=0;
 for(let n=0;n<N;n++){
  const xi=draft(f,choose,rolls),run=E.tournament(squads,xi,style,rnd),c=E.tally(run);
  run.forEach((m,r)=>{assert.equal(m.goals.length,m.us+m.them);if(r>=3)assert.notEqual(m.res,'d');if(m.pens){assert.equal(m.us,m.them);assert.notEqual(m.pens[0],m.pens[1])}});
  if(run.length===3&&E.points(run)<4)out++;
  if(run.length<7&&run.length>3)assert.equal(run.at(-1).res,'l');
  won[c.w]++;goals+=c.f+c.a;games+=run.length;rating+=E.overall(xi)}
 const pc=x=>(100*x/N).toFixed(1)+'%';
 console.log(name.padEnd(26),'rating',(rating/N).toFixed(1),' 7 wins',pc(won[7]),' out in group',pc(out),' wins',won.map(pc).join(' '),' goals a match',(goals/games).toFixed(2));
 return won[7]/N}
const good=play('best player, 4-3-3','4-3-3','bal',top),random=play('any player, 4-3-3','4-3-3','bal',any),rolled=play('best player, 3 rolls a pick','4-3-3','bal',top,3);
for(const f of Object.keys(E.FORM).slice(1))play('best player, '+f,f,'bal',top);
play('best player, attacking','4-3-3','att',top);play('best player, defensive','4-3-3','def',top);
assert(good>.03&&good<.2,'seven wins should be rare but possible');assert(good>random*4,'choosing well should matter');
/* two people's teams: the same match from both sides, and equal teams win equally often */
let first=0;const M=2000;
for(let n=0;n<M;n++){
 const a={style:'att',xi:draft('4-3-3',top)},b={style:'def',xi:draft('3-5-2',top)},x=E.duel(a,b,n*7919),y=E.duel(a,b,n*7919,true),z=E.duel(a,b,n*7919);
 assert.deepEqual(x,z);assert.equal(x.us,y.them);assert.equal(x.them,y.us);assert.notEqual(x.res,y.res);assert.notEqual(x.res,'d');
 assert.equal(x.goals.filter(g=>g[1]===0).length,x.us);assert.equal(y.goals.filter(g=>g[1]===0).length,y.us);if(x.res==='w')first++}
console.log('two players: first team wins',(100*first/M).toFixed(1)+'%');assert(first>M*.4&&first<M*.6);
console.log('All checks passed');
