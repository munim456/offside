/* The result of the video check from three more angles. The clip is one flat picture, but the app knows how high the camera was and how the
   pitch lines run, so it can work out where everyone stood. sim.js then draws that moment in 3D. It is a drawing, not real footage. */
const OffsideAngles=(()=>{
const AI=OffsideAI,med=AI.median;
const ANGLES=[['line',['On the line','লাইন বরাবর']],['top',['From above','ওপর থেকে']],['goal',['Behind the goal','গোলের পেছন']]];
/* the report's people and lines as one step for sim.js. S is the report, r its result */
function step(S,r){
 const c=r.cam,dir=S.dir,W=S.W,ok=S.people.filter(p=>p.role!=='out'&&p.y1>c.v[1]+1),mid=p=>[(p.x0+p.x1)/2,p.y1],up=y=>c.up/(y-c.v[1]);
 /* towards the goal, from the offside line: the same sums as the decision */
 const ahead=q=>AI.ahead(c,r.line,q,dir);
 /* away from the camera. How far the camera zooms is not known. A TV camera stands about 75 m from the play and the players are spread over
    about 48 m of the width: together these two are close (within 14% in the middle case on 73 pictures with measured places) */
 const u=ok.map(p=>up(p.y1)),m=med(u),wide=Math.max(...u)-Math.min(...u),far=Math.min(75,10+3.2*c.up),F=ok.length>7&&wide>0?Math.sqrt(far/m*48/wide):far/m;
 const deep=y=>up(y)*F,D=u.map(v=>v*F),lo=Math.min(...D),hi=Math.max(...D),k=Math.min(1,64/Math.max(1,hi-lo)),gk=ok.find(p=>p.role==='gk'),at=gk?deep(gk.y1):(lo+hi)/2;
 const base=Math.min(66-(hi-at)*k,Math.max(2+(at-lo)*k,34)),across=y=>{const v=Math.min(67.5,Math.max(.5,base+(deep(y)-at)*k));return dir>0?68-v:v};
 /* how far the goal is: from the goalkeeper when there is one. Without one it is a guess */
 const A=ok.map(p=>ahead(mid(p))),most=Math.max(...A),line=Math.min(60,Math.max(gk?ahead(mid(gk))+3:24,most+1.5)),put=q=>[across(q[1]),Math.min(104,line-ahead(q))];
 const w=S.people[S.who],who=put(mid(w)),last=put(mid(r.second)),ball=S.ball&&S.ball[1]>c.v[1]+1?put(S.ball):null,edge=line-ahead(r.at),off=r.v==='off'||r.v==='left';
 const pts=[who,last,...(ball&&Math.hypot(ball[0]-who[0],ball[1]-who[1])<26?[ball]:[])],X=pts.map(p=>p[0]),Y=[...pts.map(p=>p[1]),line],a=Math.min(...X),b=Math.max(...X),y0=Math.min(...Y),y1=Math.max(...Y);
 return{real:1,night:1,right:dir>0,d:1,c:['',''],focus:who,_room:[(a+b)/2,(y0+y1)/2-1,Math.max(9,(b-a)/2+2),Math.max(6.5,(y1-y0)/2+3)],_pts:pts.map(p=>[...p,0]),
  a:ok.map(p=>[p.role==='att'?'us':p.role==='gk'?'gk':'them',[[0,...put(mid(p))]],{stay:1,calm:1,...(p===w?{ring:1}:{})}]),b:ball?[[0,...ball]]:undefined,
  m:[['line',line,-1],['path',[[0,edge],[68,edge]],-1,.5],['tag',off?['Offside','অফসাইড']:['Attacker','আক্রমণকারী'],...who,off?'bad':'gold',-1]]}}
/* the goalkeeper wears the pink of the report */
function shot(sim,note,s,look,w,h,t,num){
 const g=Sim.KIT.gk,old={...g};Object.assign(g,{shirt:'#f2549b',socks:'#f2549b',shorts:'#8c1d52',trim:'#8c1d52'});
 try{sim.angle=look.angle;Object.assign(sim.look,{yaw:look.yaw,pitch:look.pitch,zoom:look.zoom});sim.jump();sim.frame(note,s,.5,0,w,h,t,num)}finally{Object.assign(g,old);Object.assign(sim.look,{yaw:0,pitch:0,zoom:1})}}
/* puts the 3D picture into box. look: {angle,yaw,pitch,zoom} is changed by dragging and pinching */
function open(box,s,look,t,num,moved){
 const note=box.querySelector('.note');let sim=null,ask=0,tries=0;
 const draw=()=>{ask||=requestAnimationFrame(()=>{ask=0;if(!sim||sim.lost||sim.owner!==box||!box.isConnected)return;const w=box.clientWidth,h=box.clientHeight;if(w&&h){shot(sim,note,s,look,w,h,t,num);box.style.touchAction=look.zoom>1.05?'none':'pan-y'}})};
 const enter=()=>{tries++;return Sim.get().then(x=>{if(!box.isConnected)return;sim=x;sim.owner=box;sim.onlost=()=>{if(box.isConnected&&tries<4)setTimeout(enter,700)};note.before(sim.cv);draw();/* shirts and crowd arrive a moment after the stadium */[120,350,800,1600,3000,6000].forEach((ms,i)=>setTimeout(()=>{draw();if(i===1)box.classList.add('ready')},ms))}).catch(e=>{console.warn('No 3D picture:',e.message);box.classList.add('none')})};
 const on=new Map,gap=()=>{const[a,b]=[...on.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};let was=0;
 const zoom=k=>{look.zoom=Math.min(6,Math.max(.6,look.zoom*k));draw();moved?.()};
 box.onpointerdown=e=>{on.set(e.pointerId,[e.clientX,e.clientY]);if(on.size===2)was=gap();try{box.setPointerCapture(e.pointerId)}catch{}};
 box.onpointermove=e=>{const p=on.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];on.set(e.pointerId,[e.clientX,e.clientY]);
  if(on.size===2){const g=gap();if(was>0&&g>0)zoom(g/was);was=g}else if(on.size===1){const w=box.clientWidth*look.zoom;look.yaw-=dx/w*2.4;look.pitch=Math.min(1.2,Math.max(-1.2,look.pitch+dy/w*1.6));draw()}};
 box.onpointerup=box.onpointercancel=e=>{on.delete(e.pointerId);was=0};
 box.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
 box.addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();zoom(Math.exp(-e.deltaY*.01))},{passive:false});
 enter();return{draw,zoom}}
/* still pictures of all three, for the shared report */
async function stills(s,w,h,t,num){
 const sim=await Sim.get(),out=[];shot(sim,document.createElement('canvas'),s,{angle:'line',yaw:0,pitch:0,zoom:1},w,h,t,num);await new Promise(f=>setTimeout(f,900));for(const[angle]of ANGLES){const c=document.createElement('canvas'),n=document.createElement('canvas');c.width=w;c.height=h;for(let i=0;i<2;i++)shot(sim,n,s,{angle,yaw:0,pitch:0,zoom:1},w,h,t,num);const x=c.getContext('2d');x.drawImage(sim.cv,0,0,w,h);x.drawImage(n,0,0,w,h);out.push(c)}return out}
return{ANGLES,able:()=>Sim.able(),step,open,stills}})();
