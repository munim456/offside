/* Checks the offside sums of the video check on made-up cameras where the true distances are known. Run: node tools/test_check.mjs */
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const AI=vm.runInThisContext(readFileSync(new URL('../offside-ai.js',import.meta.url),'utf8')+';OffsideAI');
const W=1920,H=1080,f=2*W;
/* a camera `up` metres high, turned by `pan` and pointing down by `tilt`. A pitch point is [metres along the pitch, metres away, height] */
const shoot=(up,pan,tilt)=>([x,z,h=0])=>{const X=x*Math.cos(pan)-z*Math.sin(pan),Z=x*Math.sin(pan)+z*Math.cos(pan),Y=up-h,d=Z*Math.cos(tilt)+Y*Math.sin(tilt);return[W/2+f*X/d,H/2+f*(Y*Math.cos(tilt)-Z*Math.sin(tilt))/d]};
const man=(cam,x,z,role)=>{const a=cam([x,z]),b=cam([x,z,1.8]);return{x0:a[0]-9,x1:a[0]+9,y0:b[1],y1:a[1],at:a,role}};
let n=0;
for(const up of[12,18,25])for(const pan of[-.5,-.2,0,.25,.5])for(const dir of[1,-1]){
 const cam=shoot(up,pan,.22),at=(x,z)=>[Math.tan(pan)*70+x,z];
 const g=[[at(-9,50),at(-9,85)],[at(9,50),at(9,85)]].map(l=>l.map(p=>cam(p)));
 for(const gap of[-3,-1,-.1,0,.1,1,3]){
  const P=(x,z,r)=>man(cam,...at(x*dir,z),r),people=[P(gap,58,'att'),P(0,74,'def'),P(-4,66,'def'),P(9,70,'gk'),P(-6,60,'att')];
  const c=AI.camera(g,people,W,H);assert(c,`camera ${up} ${pan}`);
  const j=AI.judge({people,who:0,ball:cam(at(-6*dir,59)),dir,cam:c,lines:2,keeper:true});
  assert.equal(j.second,people[1]);assert(Math.abs(j.m-gap)<Math.max(.12,Math.abs(gap)*.12),`${up} m, turned ${pan}: ${gap} m came out as ${j.m.toFixed(2)}`);
  assert.equal(j.call,Math.abs(gap)<.3?'close':gap>0?'off':'on');
  /* level with or behind the ball is never offside */
  const back=AI.judge({people,who:0,ball:cam(at((gap+2)*dir,59)),dir,cam:c,lines:2,keeper:true});assert.equal(back.call,'on');
  /* without a goalkeeper in the picture, the last defender counts as the second-last opponent */
  assert.equal(AI.judge({people:people.filter(p=>p.role!=='gk'),who:0,ball:null,dir,cam:c,lines:2,keeper:false}).second,people[1]);n++}}
/* shirts: two teams, a referee and a goalkeeper */
const t=AI.teams([[80,-15,60],[78,-14,55],[30,15,-20],[33,18,-22],[82,-16,58],[31,14,-18],[60,60,40],[50,-50,30]]).team;
assert.equal(t[0],t[1]);assert.equal(t[0],t[4]);assert.equal(t[2],t[3]);assert.notEqual(t[0],t[2]);assert.equal(t[6],-1);assert.equal(t[7],-1);
/* the penalty mark is not the ball */
const p=[{x0:100,x1:130,y0:100,y1:180}],b=(x,y)=>({x0:x-5,x1:x+5,y0:y-10,y1:y,s:.3});
assert.equal(AI.ballNear([b(400,180)],p),null);assert.deepEqual(AI.ballNear([b(400,180),b(140,182)],p).at,[140,182]);
console.log(`Video check: ${n} set-ups, every call is right`);
