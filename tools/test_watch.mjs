/* Checks that the video check finds the pass in made-up scenes: people are boxes, the ball is a point. Run: node tools/test_watch.mjs */
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const read=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
globalThis.OffsideAI=vm.runInThisContext(read('offside-ai.js')+';OffsideAI');
const W=vm.runInThisContext(read('offside-watch.js')+';OffsideWatch');
const RED=[45,60,40],BLUE=[35,15,-60];
/* men: [x at the start, y, speed, shirt]. ball(t) gives a point or null. The camera stands still */
function scene(men,ball,len=3){
 const shots=[];for(let i=0;i<len*12.5;i++){const t=i/12.5,b=ball(t);
  shots.push({t,m:i?same:null,people:men.map(([x,y,v,col])=>({x0:x+v*t-12,x1:x+v*t+12,y0:y-60,y1:y,s:.7,kind:2,col})),balls:b?[{x:b[0],y:b[1],s:.7}]:[]})}
 return shots}
const same=[1,0,0,0];assert.deepEqual([...W.go(same,[7,9])],[7,9]);
const run=(men,ball,len)=>{const shots=scene(men,ball,len),people=W.follow(shots);W.sides(people);const p=W.path(shots,60);return{...W.passes(shots,people,p,t=>t.team),shots}};
const at=(tr,x)=>{const p=tr.at.get(tr.first);return Math.abs((p.x0+p.x1)/2-x)<2};
const men=[[200,400,0,RED],[700,410,0,RED],[500,300,0,BLUE],[620,520,0,BLUE],[350,560,0,BLUE],[820,300,0,RED]];
/* kicked at one second, reaches the team-mate at two */
const fly=t=>t<1?[212,398]:t<2?[212+(t-1)*478,398+(t-1)*10]:[690,408];
let r=run(men,fly);assert.equal(r.passes.length,1);let p=r.passes[0];assert(at(p.from.tr,200)&&at(p.to.tr,700)&&p.same===true);assert(Math.abs(r.shots[p.j].t-1)<.17,'kick at '+r.shots[p.j].t);
/* the ball is hidden for a while on its way */
r=run(men,t=>t>1.3&&t<1.8?null:fly(t));assert.equal(r.passes.length,1);assert(at(r.passes[0].to.tr,700));
/* the ball goes to an opponent: not a pass to check */
const lost=men.map(m=>m[0]===700?[700,410,0,BLUE]:m);r=run(lost,fly);assert(r.passes.every(p=>p.same!==true));
/* a high ball goes over an opponent's head on its way and keeps its line. He did not touch it */
const high=men.map(m=>m[0]===500?[460,404,0,BLUE]:m),arc=t=>t<1?[212,398]:t<1.45?[212+(t-1)*560,398+(t-1)*10]:t<2.15?[464+(t-1.45)*330,402+(t-1.45)*8]:[695,408];r=run(high,arc);assert.equal(r.passes.length,1);assert(at(r.passes[0].to.tr,700)&&r.passes[0].same===true);
/* but an opponent who stops the ball there did */
r=run(high,t=>t<1?[212,398]:t<1.5?[212+(t-1)*478,402]:[451,402]);assert(r.passes.every(p=>p.same!==true));
/* nobody passes */
r=run(men,()=>[212,398]);assert.equal(r.passes.length,0);
/* no ball at all */
r=run(men,()=>null);assert.equal(r.passes.length,0);
console.log('Watching: 7 scenes, the pass is found when there is one and only then');
