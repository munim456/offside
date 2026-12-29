// node act.mjs OUT.json : who stands where in the night film, frame by frame (24 a second), for film.py
import fs from'fs';import vm from'vm';import{fileURLToPath}from'url';const O=fileURLToPath(new URL('../../../',import.meta.url));
const src=fs.readFileSync(O+'men.js','utf8').replace('return{make,pose','return{read,chain,mul,spin,I:()=>I,J:l=>D.looks[l].joints,tall:l=>D.looks[l].tall,make,pose');
const{Men}=vm.runInNewContext(fs.readFileSync(O+'art/men-data.js','utf8')+src+';({Men})',{atob,Math,Uint8Array,Int16Array,Object,document:{}});Men.read();
const mv=Men.moves(),PI=Math.PI,I=Men.I(),FPS=24,SIZE=1.04;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>(t=cl(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t,R=(a,[x,y])=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y];
/* ---------- the strike, in match seconds: the ball is hit at KT ---------- */
export const KT=1.42;const K=mv.kick,lead=K.hit/30,phi=-.2,ball=[0,-13.2],off=R(phi,[K.ball[0]*SIZE,(K.ball[1]+.13)*SIZE]),A=[ball[0]-off[0],ball[1]-off[1]];
const kick=q=>Men.pose({clip:'kick',t:q+lead}),k0=kick(-lead),k1=kick(-lead+.1),v0=[(k1.h[0]-k0.h[0])/.1,(k1.h[1]-k0.h[1])/.1];
const dist=(a,b)=>a.q.reduce((s,q,i)=>s+(i>10||i<1?1-Math.abs(q.reduce((n,v,j)=>n+v*b.q[i][j],0)):0),0);
const near=(clip,to)=>{let e=9,b=0;for(let t=0;t<mv[clip].n/30;t+=.01){const d=dist(Men.pose({clip,t}),to);if(d<e){e=d;b=t}}return b},jog=near('jog',k0);
const LEGS=['hips','thighL','shinL','footL','thighR','shinR','footR'],arms=(p,q,k)=>{const o=Men.blend(p,q,k);for(const n of LEGS)o.q[I[n]]=p.q[I[n]];o.h=p.h;return o};
const up={z:0,lean:-4,twist:0,L:[8,12,10],R:[-6,10,10],AL:[150,24,40,8],AR:[150,24,40,8]},wide={z:0,lean:-6,twist:0,L:[8,12,10],R:[-6,10,10],AL:[14,14,84,92],AR:[14,14,84,92]},fist={z:0,lean:4,twist:0,L:[8,12,10],R:[-6,10,10],AL:[20,80,20,6],AR:[164,14,18,6]},
 ready={z:-.1,lean:18,twist:0,L:[38,52,17],R:[30,50,17],AL:[22,52,40,24],AR:[22,52,40,24]},dive={z:0,lean:4,twist:0,L:[26,60,10],R:[-8,16,20],AL:[168,4,30,16],AR:[168,4,10,4]},sad={z:0,lean:12,twist:0,L:[8,14,8],R:[-6,10,8],AL:[128,96,40,-36],AR:[128,96,40,-36]};
function striker(t){
 const s=KT-lead,q=t-KT;
 if(t<s+.25){const d=t-s,go=Men.pose({clip:'jog',t:jog+d}),h=[k0.h[0]+v0[0]*Math.min(d,0),k0.h[1]+v0[1]*Math.min(d,0)],w=sm(d/.25),k=kick(q),p=Men.blend(go,k,w),c=d<0?h:k.h;p.h=[c[0],c[1],mix(go.h[2],k.h[2],w)];return{p:Men.lookAt(p,0,-.25),at:A,turn:phi}}
 return{p:Men.lookAt(kick(Math.min(q,.78)),0,-.25*(1-sm(q/.3))),at:A,turn:phi}}
function keeper(t){const a=t-KT-.10;let p=Men.pose(ready,1+t);if(a<0)return{p:Men.lookAt(p,0,-.05),at:[.1*Math.sin(t*4),-.5],turn:PI,z:.03*Math.abs(Math.sin(t*6))};const u=sm(a/.62);p=Men.blend(p,Men.pose(dive,1),sm(a/.28));return{p,at:[1.15*u,-.5],turn:PI,roll:-1.3*sm(a/.44),z:Math.max(0,.95*Math.sin(Math.min(1,a/.85)*PI))+.14*sm((a-.5)/.3)}}
/* somebody running in a straight line; pose moves the arms and chest, never the legs */
const runner=(clip,x,y,turn,speed,t,phase=0,over,k=1,look=0)=>{const m=mv[clip],v=m.step/(m.n/30)*SIZE;let p=Men.pose({clip,t:phase+t*speed/v});if(over){p=arms(p,Men.pose(over,1+t),k);for(const n of['neck','head'])p.q[I[n]]=[0,0,0,1]}p.h=[0,0,p.h[2]];const d=speed*t;return{p:look?Men.lookAt(p,look,0):p,at:[x-Math.sin(turn)*d,y+Math.cos(turn)*d],turn}};
const stand=(o,x,y,turn,t,look=0)=>{const p=Men.pose(o,t);p.h=[0,0,p.h[2]];return{p:look?Men.lookAt(p,look,0):p,at:[x,y],turn}};
const markers=t=>[['defender','a',runner('jog',-3.4,-15.9,-.2,3.1,t,.2,null,1,-.4)],['defender2','b',runner('jog',4.6,-11.6,.5,1.6,t,.5,null,1,.5)],['mate','a',runner('run',-7.2,-17,-.12,4.2,t,.1,null,1,-.5)]];
/* the scorer runs with a fist up. Team-mates start behind him, run faster and end at his side; film.py then puts their arms round him */
const V=3.9,scorer=t=>runner('run',.5,-9.4,PI-.06,V,t,.1,fist,1);
const joins=(t,clip,from,to,when,phase,over)=>{const s=scorer(t),k=sm(t/when),dx=mix(from[0],to[0],k),dy=mix(from[1],to[1],k),d=V*t+from[1]-dy,m=mv[clip],v=m.step/(m.n/30)*SIZE;let p=Men.pose({clip,t:phase+d/v});if(over)p=arms(p,Men.pose(over,1+t),1);p.h=[0,0,p.h[2]];return{p,at:[s.at[0]+dx,s.at[1]+dy],turn:PI-Math.sign(from[0])*.22*(1-k)}};
/* ---------- the four shots: match time at each frame, and the people ---------- */
const S={
 run:{n:46,t:i=>-.62+i/FPS*.98,who:t=>[['striker','c',striker(t)],['keeper','b',keeper(t)],...markers(t)]},
 hit:{n:50,t:i=>KT-.115+i/FPS*.17,who:t=>[['striker','c',striker(t)],['keeper','b',keeper(t)],...markers(t)]},
 net:{n:46,t:i=>KT+.34+i/FPS*.42,who:t=>[['keeper','b',keeper(t)],['striker','c',striker(t)],...markers(t)]},
 joy:{n:62,t:i=>i/FPS*.8,who:t=>[['striker','c',scorer(t)],['mate','a',joins(t,'sprint',[-1.35,2.3],[-.56,.10],1.05,.3,null)],['mate2','b',joins(t,'run',[1.9,2.9],[.56,.16],1.35,.55,up)],['mate3','a',joins(t,'run',[-.3,4.6],[-.14,1.05],1.7,.8,up)],['keeper2','b',stand(sad,1.6,-1.2,PI-.5,t)],['defender','a',stand(sad,-5.2,-6.8,-2.4,t)]]}};
const num=(k,v)=>typeof v==='number'?+v.toFixed(5):v,out={};
for(const[k,s]of Object.entries(S)){out[k]={t:[],f:[]};for(let i=-1;i<=s.n;i++){const t=s.t(i);out[k].t.push(t);out[k].f.push(s.who(t).map(([n,l,q])=>{const j=Men.J(l),{w,p}=Men.chain(q.p.q,j),hip=[q.p.h[0],q.p.h[1],q.p.h[2]*j[13][2]/Men.J('c')[13][2]];return{n,l,w,p:p.map(v=>v.map((c,a)=>c+hip[a])),at:q.at,turn:q.turn,roll:q.roll||0,z:q.z||0,size:SIZE*1.79/Men.tall(l)}}))}}
/* ---------- people in the stands: calm and cheering, two moments each ---------- */
const fan=o=>({z:0,L:[2,2,6],R:[2,2,6],lean:0,twist:0,...o}),calm=[fan({AL:[30,95,6,-50],AR:[30,95,6,-50]}),fan({AL:[10,15,14,6],AR:[60,95,20,-10],twist:-8}),fan({AL:[52,80,10,-30],AR:[10,20,12,4],lean:6}),fan({AL:[60,70,20,-20],AR:[60,70,20,-20]})],
 joy=[[fan({AL:[168,14,34,20],AR:[168,14,34,20]}),fan({AL:[140,50,44,10],AR:[140,50,44,10],lean:5})],[fan({AL:[20,60,20,10],AR:[172,6,16,8],twist:8}),fan({AL:[20,70,20,10],AR:[120,60,20,0]})],[fan({AL:[150,40,30,-10],AR:[150,40,30,-10]}),fan({AL:[120,40,50,20],AR:[120,40,50,20],lean:-4})],[fan({AL:[90,50,20,-30],AR:[90,50,20,-30]}),fan({AL:[90,40,50,10],AR:[90,40,50,10]})]];
const pose=(l,o,t)=>{const p=Men.pose(o,t),{w,p:q}=Men.chain(p.q,Men.J(l));return{l,w,p:q.map(v=>[v[0],v[1],v[2]+p.h[2]])}};
out.fans={calm:calm.map((o,i)=>pose('abcb'[i],o,i)),joy:joy.map((o,i)=>o.map((q,j)=>pose('cbab'[i],q,i+j*.3)))};out.KT=KT;
fs.writeFileSync(process.argv[2],JSON.stringify(out,num));for(const k in S)console.log(k,out[k].t.length-2,'frames');
