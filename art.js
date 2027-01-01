/* Moving pictures. The pitch photos, players and balls in art/ are our own 3D renders.
   A stage is a transparent canvas laid over one of the pitch pictures. Places are metres on the pitch:
   x runs 0 to 68 across, y runs 0 at the far goal line to 105 at the near one, z is height. */
const Art=(()=>{
/* the camera each picture was rendered with: pitch metres to a share of the picture's width and height */
const VIEW={
full:{ar:.75,k:4.4,m:[.0105575,-.0007052,-.0012215,.1410439,0,.0061521,-.0051805,.1639912,0,-.0014104,-.0024429,1]},
wide:{ar:1.4851485,k:4.4,m:[.0008493,.0072674,-.0013591,.1184612,-.0083039,0,-.0070786,.8112061,.0016986,0,-.0027183,1]},
arena:{ar:.6766917,k:3.4,m:[.0087842,-.0011306,-.0017409,.2013373,0,.0038547,-.0049784,.2632018,0,-.0022611,-.0034818,1]},
arenaw:{ar:1.4851485,k:3.4,m:[.0019261,.0068115,-.0022955,.1423953,-.0058233,0,-.008798,.7789782,.0038523,0,-.004591,1]},
attack:{ar:.9,k:5.4,m:[.0121524,-.0012358,-.0015818,.0868187,0,.0073827,-.0083154,.2328236,0,-.0024717,-.0031636,1]},
scene:{ar:1.4210526,k:5.8,m:[.0101803,-.0018378,-.0020411,.1538715,0,.008913,-.0117212,.3064853,0,-.0036756,-.0040822,1]}};
const at=(view,x,y,z=0)=>{const m=VIEW[view].m,w=m[8]*x+m[9]*y+m[10]*z+m[11];return[(m[0]*x+m[1]*y+m[2]*z+m[3])/w,(m[4]*x+m[5]*y+m[6]*z+m[7])/w]};
/* the point on the grass under a spot in the picture */
function ground(view,u,v){
 const m=VIEW[view].m,a=m[0]-u*m[8],b=m[1]-u*m[9],c=u*m[11]-m[3],d=m[4]-v*m[8],e=m[5]-v*m[9],f=v*m[11]-m[7],q=a*e-b*d;
 return[(c*e-b*f)/q,(a*f-c*d)/q]}
/* ---------- pictures of players and balls ---------- */
const range=(n,k)=>Array.from({length:k},(_,i)=>`${n}_${i}`);
const NAMES=[...range('us_run0',8),...range('us_run45',8),...range('us_run90',8),...range('us_run135',8),...range('us_run180',8),'us_stand0','us_stand180','us_back0','us_kick0','us_back45','us_kick45','us_back90','us_kick90','us_throw90','us_cheer','us_thrown90','them_stand180','them_ready','them_wall',...range('them_run0',8),'them_back180','them_kick180','gk_ready','gk_stand','gk_dive','gk_kick0','gk_back0','gk_hold','ref_card','ref_point',...range('them_run45',8),...range('them_run90',8),...range('them_run135',8),...range('them_run180',8),...range('ref_run90',8),'them_stand0','them_back0','them_kick0','them_kick90','them_slide90','us_fall90','us_down90','us_hand180','them_hand180','us_head90','us_lift90','us_walk90','ref_stand','ref_yellow','ref_red','ref_adv','ref_side','ref_whistle','ref_ear','ref_tv','ref_watch','ref_board','as_down','as_up','as_side','gk_kick90','gk_back90','gk_down'];
const CW=210,CH=246;/* one drawing in men.webp */
const CELL=Object.fromEntries(NAMES.map((n,i)=>[n,[i%12*CW,Math.floor(i/12)*CH]]));
const pic=src=>{const i=new Image;i.src='art/'+src;return i};
const men=pic('men.webp'),balls=pic('balls.webp');
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,k)=>a+(b-a)*k;
const ease=k=>k<.5?2*k*k:1-2*(1-k)**2,out=k=>1-(1-k)**3,pop=k=>k<=0?0:k>=1?1:1+2.7*(k-1)**3+1.7*(k-1)**2;
/* ---------- one frame ---------- */
function frame(c,view,w,h){
 const list=[],V=VIEW[view],px=(x,y,z)=>{const p=at(view,x,y,z);return[p[0]*w,p[1]*h]};
 const unit=(x,y)=>{const a=px(x,y),b=px(x+1,y);return Math.hypot(b[0]-a[0],b[1]-a[1])};
 const F={px,unit,w,h,c,
  shape(pts,fill){c.beginPath();pts.forEach((p,i)=>{const q=px(...p);i?c.lineTo(...q):c.moveTo(...q)});c.closePath();c.fillStyle=fill;c.fill()},
  stroke(pts,color,width,dash){c.beginPath();pts.forEach((p,i)=>{const q=px(...p);i?c.lineTo(...q):c.moveTo(...q)});c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.setLineDash(dash||[]);c.stroke();c.setLineDash([])},
  /* the offside line, drawn from the middle outwards; k is how much of it shows */
  line(y,k=1){
   if(k<=0)return;const d=34*k,a=[34-d,y],b=[34+d,y],s=w/360;
   F.stroke([a,b],'#ff2d1e55',7*s);F.stroke([a,b],'#ff3a2b',3*s);F.stroke([a,b],'#fff',1.1*s,[4*s,4*s])},
  ring(x,y,t){
   const [u,v]=px(x,y),r=unit(x,y)*2.9,q=t===undefined?0:(t*.9)%1;
   for(const [k,al] of[[1,.95],...(t===undefined?[]:[[1+q*.7,.6*(1-q)]])]){c.beginPath();c.ellipse(u,v,r*k,r*k*.62,0,0,7);c.strokeStyle=`rgba(255,255,255,${al})`;c.lineWidth=Math.max(1.4,r*.13);c.stroke()}
   c.beginPath();c.ellipse(u,v,r,r*.62,0,0,7);c.fillStyle='#ffffff2e';c.fill()},
  man(name,x,y,o={}){
   list.push([y,()=>{
    const cell=CELL[name],[u,v]=px(x,y,o.z),s=unit(x,y)*V.k*2.25/176*(o.s||1),g=px(x,y),r=unit(x,y)*V.k*.3;
    c.globalAlpha=(o.a??1)*.34;c.fillStyle='#04210f';c.beginPath();c.ellipse(g[0]+r*.35,g[1]+r*.04,r*1.25,r*.55,0,0,7);c.fill();c.globalAlpha=o.a??1;
    if(cell&&men.complete&&men.naturalWidth){c.save();c.translate(u,v);if(o.flip)c.scale(-1,1);c.drawImage(men,...cell,CW,CH,-75*s,-128*s,150*s,176*s);c.restore()}
    c.globalAlpha=1}])},
  /* someone moving: picks the drawing for the direction they run in */
  run(kit,x,y,dx,dy,far,o={}){
   const i=((Math.floor(far/.82)%8)+8)%8;
   const a=Math.round(Math.atan2(Math.abs(dx),-dy)*180/Math.PI/45)*45;F.man(`${kit}_run${a}_${i}`,x,y,{...o,flip:dx<0&&a>0&&a<180})},
  ball(x,y,z=0,roll=0,dx=0,dy=-1){
   list.push([y+.4,()=>{
    const g=px(x,y),r=unit(x,y)*1.12,p=px(x,y,z),hi=clamp(z/14);
    c.globalAlpha=.42*(1-hi*.6);c.fillStyle='#04210f';c.beginPath();c.ellipse(g[0]+r*.3+z*.5,g[1],r*(1+hi),r*.5*(1+hi),0,0,7);c.fill();c.globalAlpha=1;
    if(!balls.complete||!balls.naturalWidth)return;
    const i=((Math.floor(roll/(2*Math.PI*1.12)*16)%16)+16)%16,s=r*(1+hi*.35)*1.05;
    c.save();c.translate(p[0],p[1]-r*.85);c.rotate(Math.atan2(dx,-dy));c.drawImage(balls,i*108,0,108,108,-s,-s,2*s,2*s);c.restore()}])},
  tag(text,x,y,color,ink,k){
   if(k<=0)return;list.push([999,()=>{
    const fs=Math.max(13,w/25);c.font=`800 ${fs}px "Anek Bangla",sans-serif`;const tw=c.measureText(text).width+fs*1.3,th=fs*1.75,[u,v]=px(x,y);
    c.save();c.translate(clamp(u,tw/2+6,w-tw/2-6),clamp(v,th+4,h-6));c.scale(pop(k),pop(k));c.beginPath();c.roundRect(-tw/2,-th,tw,th,th/2.6);c.fillStyle=color;c.shadowColor='#0008';c.shadowBlur=10;c.shadowOffsetY=3;c.fill();c.shadowColor='transparent';c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.fillText(text,0,-th/2+fs*.08);c.restore()}])},
  end(){list.sort((a,b)=>a[0]-b[0]);for(const x of list.splice(0))x[1]()}};
 return F}
/* ---------- running stages ---------- */
/* paint(F,t) draws second t and returns false when nothing more will move. */
const stages=new Set;let raf=0;
const seen=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(es=>{for(const e of es){const s=e.target._stage;if(s){s.on=e.intersectionRatio>=.35||e.intersectionRect.height>innerHeight*.4;if(s.on)wake()}}},{threshold:[0,.35,.7]});
function stage(cv,view,paint,always){
 const s={cv,view,paint,t:0,on:!seen||!!always,live:true,dirty:true,last:0,
  kick(){s.live=true;s.dirty=true;wake()},restart(){s.t=0;s.kick()}};
 cv._stage=s;stages.add(s);if(!always)seen?.observe(cv);wake();return s}
function draw(s){
 const w=s.cv.clientWidth,h=s.cv.clientHeight;if(!w)return true;
 const d=Math.min(3,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);
 if(s.cv.width!==W||s.cv.height!==H){s.cv.width=W;s.cv.height=H}
 const c=s.cv.getContext('2d');c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
 const F=frame(c,s.view,w,h),more=s.paint(F,s.t);F.end();return more}
function tick(now){
 raf=0;let more=false;
 for(const s of stages){
  if(!s.cv.isConnected){stages.delete(s);seen?.unobserve(s.cv);continue}
  if(!s.on||!(s.live||s.dirty)){s.last=0;continue}
  if(s.last)s.t+=Math.min(.05,(now-s.last)/1000);s.last=now;s.dirty=false;
  s.live=draw(s)!==false;if(s.live)more=true;else s.last=0}
 if(more)wake()}
function wake(){raf||=requestAnimationFrame(tick)}
const again=()=>{for(const s of stages)s.dirty=true;wake()};
men.addEventListener('load',again);balls.addEventListener('load',again);addEventListener('resize',again);
/* ---------- a short passage of play ----------
   s.us and s.them are where players stand, the first of us is the attacker to watch, the first of them is the goalkeeper.
   s.path is where the ball goes. Extra keys shape set pieces: see DEMO in app.js. */
const LEAD=.9,HOLD=2.3;
function plan(s){
 const legs=s.path.slice(1).map((p,i)=>{const a=s.path[i],d=Math.hypot(p[0]-a[0],p[1]-a[1]);return{a,b:p,d,t:s.pace?d/s.pace:clamp(d/25,.42,1.25),h:s.loft??(p[1]<=1.6?1.2:d>13?d*.17:0)}});
 const near=[...s.us.map((p,i)=>['us',i,p]),...s.them.map((p,i)=>['them',i,p])].map(x=>[...x,Math.hypot(x[2][0]-s.path[0][0],x[2][1]-s.path[0][1])]).sort((a,b)=>a[3]-b[3])[0];
 const end=s.path.at(-1),shot=end[1]<=1.6,fly=legs.reduce((n,l)=>n+l.t,0);
 return{legs,fly,end,shot,even:!!s.pace,z0:s.throw?6.6:0,by:near[3]<4.5?near:null,total:LEAD+fly+HOLD}}
/* where the ball is, u seconds after it was played */
function flight(p,u){
 const lift=p.z0*clamp(1-u/p.fly);let far=0;for(const l of p.legs){if(u<=l.t||l===p.legs.at(-1)){const k=clamp(u/l.t),e=l.h||p.even?k:out(k)*.6+k*.4;return{x:mix(l.a[0],l.b[0],e),y:mix(l.a[1],l.b[1],e),z:4*l.h*k*(1-k)+lift,far:far+l.d*e,dx:l.b[0]-l.a[0],dy:l.b[1]-l.a[1]}}u-=l.t;far+=l.d}}
/* t: seconds into the play. o: {line, tag:[text,colour,ink], still} */
function play(F,s,p,t,o){
 const u=t-LEAD,going=u>0,b=going?flight(p,u):{x:s.path[0][0],y:s.path[0][1],z:s.throw?6.6:0,far:0,dx:0,dy:-1},done=u>=p.fly;
 const line=o.line?s.them.map(q=>q[1]-1.3).sort((a,b)=>a-b)[1]:null;
 if(o.line){F.shape([[0,0],[68,0],[68,line],[0,line]],`rgba(214,24,60,${.26*clamp((u+.05)/.3)})`);F.line(line,out(clamp((u+.05)/.4)))}
 if(going){const n=24,pts=[];for(let i=0;i<=n;i++){const q=flight(p,Math.min(u,p.fly)*i/n);pts.push([q.x,q.y,q.z+1])}F.stroke(pts,'#ffffffb0',Math.max(1.5,F.w/230),[2,6])}
 if(o.still){const pts=[];for(let i=0;i<=24;i++){const q=flight(p,p.fly*i/24);pts.push([q.x,q.y,q.z+1])}F.stroke(pts,'#fff',2,[2,6])}
 const kicking=(kit,i)=>p.by&&p.by[0]===kit&&p.by[1]===i;
 s.us.forEach((q,i)=>{
  const ring=!i&&!s.plain;
  if(kicking('us',i)){
   const dx=p.legs[0].b[0]-p.legs[0].a[0],dy=p.legs[0].b[1]-p.legs[0].a[1];
   if(!s.throw){const w=dx<0?-1:1;q=[p.legs[0].a[0]-w*2.1,p.legs[0].a[1]+1.1]}
   if(s.throw)return F.man(u<0?'us_throw90':u<.7?'us_thrown90':'us_stand0',q[0],q[1]);
   const a=clamp(Math.round(Math.atan2(Math.abs(dx),-dy)*180/Math.PI/45)*45,0,90),k=clamp((u+.55)/.4);
   if(u<-.15&&u>-.55&&!s.stand)return F.run('us',q[0],mix(q[1]+1.6,q[1],k),dx||.01,dy,k*4);
   return F.man(u>=-.15&&u<.5?(u<-.02?'us_back':'us_kick')+a:'us_stand0',q[0],q[1]+(u<=-.55?1.6:0),{flip:dx<0&&a>0})}
  /* the watched attacker, or anyone given a run, goes to meet the ball */
  const to=s.runs?.[i]||(!i&&!p.shot&&!s.plain?[p.end[0]-(p.end[0]>q[0]?.9:-.9),p.end[1]+1.5]:null);
  if(!to){if(ring)F.ring(q[0],q[1],t);return F.man(done&&s.joy?'us_cheer':'us_stand0',q[0],q[1],{flip:i%2})}
  const d=Math.hypot(to[0]-q[0],to[1]-q[1]),meet=s.runs?p.legs[0].t:p.fly,T=Math.min(meet,Math.max(.35,d/11)),k=clamp((u-(meet-T))/T),x=mix(q[0],to[0],k),y=mix(q[1],to[1],k);
  if(ring)F.ring(x,y,t);
  if(k>0&&k<1&&d>1)F.run('us',x,y,to[0]-q[0],to[1]-q[1],d*k);else F.man(k>=1&&u<meet+.35?'us_kick0':done&&s.joy?'us_cheer':'us_stand0',x,y)});
 s.them.forEach((q,i)=>{
  if(!i&&!s.nokeeper){
   if(s.dive&&u>p.fly-.5){const k=out(clamp((u-p.fly+.5)/.6));return F.man('gk_dive',q[0]+s.dive*3.4*k,q[1],{flip:s.dive>0,z:Math.sin(Math.PI*clamp(k))*1.6})}
   const w=s.dive||!going?0:clamp((b.x-q[0])*.14,-1.4,1.4);return F.man('gk_ready',q[0]+w+(o.still?0:Math.sin(t*3)*.16),q[1])}
  if(kicking('them',i))return F.man(u>-.35&&u<.45?(u<-.02?'them_back180':'them_kick180'):'them_stand180',p.legs[0].a[0]-2,p.legs[0].a[1]-1);
  if(s.wall){const k=clamp(u/.5);return F.man('them_wall',q[0],q[1],{z:Math.sin(Math.PI*k)*2.4})}
  const far=s.chase===0?0:3.2*ease(clamp((u-.12)/Math.max(.6,p.fly)));
  if(far>0&&far<3.2)return F.run('them',q[0],q[1]-far,0,-1,far+i);
  F.man(i%2&&far===0?'them_ready':'them_stand180',q[0],q[1]-far,{flip:i%2})});
 F.ball(b.x,b.y,b.z,b.far,b.dx,b.dy);
 for(const g of o.tags||[]){const when=u-(g.at??p.fly)-.12;if(when>0&&(g.till===undefined||u<g.till))F.tag(g.text,g.x??p.end[0],(g.y??p.end[1])-(g.up??9),g.bg,g.ink,clamp(when/.28))}}
/* puts a passage of play on a canvas. It runs twice when it comes into view, then waits for the replay button. */
function scene(cv,s,o={}){
 const p=plan(s),turns=o.turns||2;
 const st=stage(cv,o.view||'scene',(F,t)=>{
  if(calm()){play(F,s,p,LEAD-.01,{...o,still:1,tags:[]});return false}
  const n=Math.floor(t/p.total);
  if(n>=turns){play(F,s,p,p.total-.01,o);return false}
  play(F,s,p,t-n*p.total,o)});
 return st}
/* ---------- confetti ---------- */
function confetti(){
 if(calm())return;const cv=document.createElement('canvas');cv.className='confetti';cv.width=innerWidth;cv.height=innerHeight;document.body.append(cv);
 const c=cv.getContext('2d'),col=['#fff','#fff5ef','#c9365a','#e07a90','#f3d5dc'],P=Array.from({length:130},(_,i)=>({x:innerWidth*(i%2?1.02:-.02),y:innerHeight*.55,vx:(i%2?-1:1)*(180+Math.random()*560),vy:-420-Math.random()*620,r:Math.random()*7,w:6+Math.random()*6,s:4+Math.random()*9,c:col[i%5]}));
 let a=performance.now(),b=a;const go=n=>{
  const d=Math.min(.04,(n-b)/1000);b=n;const age=(n-a)/1000;c.clearRect(0,0,cv.width,cv.height);if(age>3.6)return cv.remove();
  for(const p of P){p.vy+=900*d;p.vx*=1-1.4*d;p.vy*=1-.9*d;p.x+=p.vx*d;p.y+=p.vy*d;p.r+=p.s*d;c.save();c.translate(p.x,p.y);c.rotate(p.r*.6);c.scale(1,Math.cos(p.r));c.globalAlpha=clamp((3.6-age)/.7);c.fillStyle=p.c;c.fillRect(-p.w/2,-p.w/3,p.w,p.w*.66);c.restore()}
  requestAnimationFrame(go)};requestAnimationFrame(go)}
const pct=(view,x,y)=>at(view,x,y).map(n=>+(n*100).toFixed(2));
return{VIEW,frame,at,pct,ground,stage,scene,plan,play,flight,confetti,calm,clamp,mix,ease,out,again}})();
