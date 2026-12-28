// writes the movement of everybody in the Home film, 24 frames a second, for hero.py
import fs from'fs';import vm from'vm';const O='/root/w/offside/';let m=fs.readFileSync(O+'men.js','utf8').replace('return{make,pose','return{read,chain,mul,spin,I:()=>I,J:l=>D.looks[l].joints,tall:l=>D.looks[l].tall,make,pose');
const {Men}=vm.runInNewContext(fs.readFileSync(O+'art/men-data.js','utf8')+m+';({Men})',{atob,Math,Uint8Array,Int16Array,Object,document:{}});Men.read();const mv=Men.moves(),PI=Math.PI,{spin,mul}=Men,I=Men.I();
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>(t=cl(t),t*t*(3-2*t)),mix=(a,b,t)=>a+(b-a)*t;
const KT=1.42,IN=2.2,FPS=24,N=108,SIZE=1.04,clipN='kick',K=mv[clipN],lead=K.hit/30,phi=-.2,ball=[0,-13.2];
const R=(a,[x,y])=>[Math.cos(a)*x-Math.sin(a)*y,Math.sin(a)*x+Math.cos(a)*y];
const off=R(phi,[K.ball[0]*SIZE,(K.ball[1]+.13)*SIZE]),A=[ball[0]-off[0],ball[1]-off[1]];
const kick=q=>Men.pose({clip:clipN,t:q+lead}),k0=kick(-lead),k1=kick(-lead+.1),v0=[(k1.h[0]-k0.h[0])/.1,(k1.h[1]-k0.h[1])/.1];console.log('ball',K.ball,'start',k0.h,'speed',v0);
const dist=(a,b)=>a.q.reduce((s,q,i)=>s+(i>10||i<1?1-Math.abs(q[0]*b.q[i][0]+q[1]*b.q[i][1]+q[2]*b.q[i][2]+q[3]*b.q[i][3]):0),0);
const near=(clip,to)=>{let e=9,b=0;const n=mv[clip].n/30;for(let t=0;t<n;t+=.01){const d=dist(Men.pose({clip,t}),to);if(d<e){e=d;b=t}}return b};
const jog=near('jog',k0),back=Math.atan2(-v0[0],v0[1]);
const cheer={z:0,lean:-4,twist:0,L:[8,12,10],R:[-6,10,10],AL:[150,24,40,8],AR:[150,24,40,8]},ready={z:-.1,lean:18,twist:0,L:[38,52,17],R:[30,50,17],AL:[22,52,40,24],AR:[22,52,40,24]},dive={z:0,lean:4,twist:0,L:[26,60,10],R:[-8,16,20],AL:[168,4,30,16],AR:[168,4,10,4]},sad={z:0,lean:12,twist:0,L:[8,14,8],R:[-6,10,8],AL:[128,96,40,-36],AR:[128,96,40,-36]};
const arms=(p,q,k)=>{const o=Men.blend(p,q,k);for(const n of['hips','thighL','shinL','footL','thighR','shinR','footR'])o.q[I[n]]=p.q[I[n]];o.h=p.h;return o};
function striker(t){
 const s=KT-lead,q=t-KT;
 if(t<s+.25){const d=t-s,go=Men.pose({clip:'jog',t:jog+d*1.0}),h=[k0.h[0]+v0[0]*Math.min(d,0),k0.h[1]+v0[1]*Math.min(d,0)];const w=sm(d/.25);const p=Men.blend(go,kick(q),w);const c=d<0?h:kick(q).h;p.h=[c[0],c[1],mix(go.h[2],kick(q).h[2],w)];return{p:Men.lookAt(p,0,.35*(1-w)),at:A,turn:phi}}
 const e=.78;if(q<e)return{p:kick(q),at:A,turn:phi};
 /* then away to celebrate */
 const u=q-e,end=kick(e).h,run=near('run',kick(e)),g=Men.pose({clip:'run',t:run+Math.min(u,.75)*.86+Math.max(0,u-.75)*.62}),p=arms(Men.blend(kick(e+Math.min(u,.2)),g,sm(u/.26)),Men.pose(cheer,1),sm((u-.12)/.4)),turnBy=phi-2.98*sm(u/.95);
 let x=A[0]+R(phi,end)[0]*SIZE,y=A[1]+R(phi,end)[1]*SIZE;for(let a=0;a<u;a+=.01){const h=phi-2.98*sm(a/.95),v=2+.7*sm(a/.5)-1.7*sm((a-.75)/.5);x+=-Math.sin(h)*v*.01;y+=Math.cos(h)*v*.01}
 p.h=[0,0,p.h[2]];return{p:Men.lookAt(p,-.55*sm(u/.5),.34*sm(u/.6)),at:[x,y],turn:turnBy}}
function keeper(t){const a=t-KT-.06;let p=Men.pose(ready,1+t);if(a<0){p=Men.lookAt(p,0,-.05);return{p,at:[.1*Math.sin(t*4),-.5],turn:PI,z:.03*Math.abs(Math.sin(t*6))}}const u=sm(a/.62);p=Men.blend(p,Men.pose(dive,1),sm(a/.28));return{p,at:[1.05*u,-.5],turn:PI,roll:-1.3*sm(a/.44),z:Math.max(0,.95*Math.sin(Math.min(1,a/.85)*PI))+.14*sm((a-.5)/.3)}}
function defender(t){const stop=1.9,v=3.6,T0=Math.min(t,stop),far=v*T0+(t>stop?.9*(1-Math.exp(-(t-stop)*2.2)):0),g=Men.pose({clip:'jog',t:far/2.9*mv.jog.n/30+.2}),w=sm((t-stop)/.45);let p=Men.blend(g,Men.pose(sad,1+t),w);p.h=[0,0,p.h[2]];return{p,at:[-4.9+.12*far,-15.9+far*.62],turn:-.35-.25*w}}
const F=[];for(let f=0;f<N;f++){const t=f/FPS;F.push([['striker','c',striker(t)],['keeper','b',keeper(t)],['defender','a',defender(t)]].map(([n,l,s])=>{const js=Men.J(l),{w,p}=Men.chain(s.p.q,js),hip=[s.p.h[0],s.p.h[1],s.p.h[2]*js[13][2]/Men.J('c')[13][2]];return{n,l,w,p:p.map(v=>v.map((c,i)=>c+hip[i])),at:s.at,turn:s.turn,roll:s.roll||0,z:s.z||0,size:SIZE*1.79/Men.tall(l)}}))}
fs.writeFileSync('act.json',JSON.stringify(F,(k,v)=>typeof v==='number'?+v.toFixed(5):v));console.log(F.length)
