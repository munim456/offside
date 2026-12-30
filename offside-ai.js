/* The offside video check, the part without a screen: finding people, teams, pitch lines, and the offside sums.
   Everything runs on the visitor's device. The finder is YOLOX-Nano (Apache 2.0) through ONNX Runtime Web (MIT), both in vendor/ai/.
   A person's box gives the feet; two pitch lines that run side to side give the camera, because such lines meet in one point on the horizon. */
const OffsideAI=(()=>{
const SIZE=416,TALL=1.8; // the model's picture size, and the height in metres used for the scale
const median=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2:NaN};
/* ---------- finding people and the ball ---------- */
let model=null;
function load(base='vendor/ai/'){
 return model||=(async()=>{
  if(!globalThis.ort)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'ort.wasm.min.js';s.onload=ok;s.onerror=()=>{s.remove();no(Error('load'))};document.head.append(s)});
  ort.env.wasm.numThreads=1;ort.env.wasm.wasmPaths=new URL(base,document.baseURI).href;
  const r=await fetch(base+'yolox_nano.onnx');if(!r.ok)throw Error('load');
  return ort.InferenceSession.create(await r.arrayBuffer(),{executionProviders:['wasm']})
 })().catch(e=>{model=null;throw e})}
/* the whole picture, then overlapping parts of it, because players far from the camera are small */
function tiles(W,H){
 const [nx,ny]=W>=H?[6,3]:[3,6],w=Math.round(W*(nx===6?.24:.42)),h=Math.round(H*(ny===6?.24:.42)),out=[[0,0,W,H]];
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)out.push([Math.round((W-w)*i/(nx-1)),Math.round((H-h)*j/(ny-1)),w,h]);
 return out}
/* RGBA of a SIZE x SIZE picture to the model's blue-green-red numbers */
function input(d){const n=SIZE*SIZE,f=new Float32Array(3*n);for(let i=0;i<n;i++){f[i]=d[i*4+2];f[n+i]=d[i*4+1];f[2*n+i]=d[i*4]}return f}
function decode(o,[x0,y0,w,h],k,W,H){
 const out=[],q=85;let i=0;
 for(const s of[8,16,32])for(let y=0;y<SIZE/s;y++)for(let x=0;x<SIZE/s;x++,i+=q){
  const ob=o[i+4];if(ob<.04)continue;
  const man=ob*o[i+5],ball=ob*o[i+37];if(man<.3&&ball<.04)continue;
  const cx=(o[i]+x)*s,cy=(o[i+1]+y)*s,bw=Math.exp(o[i+2])*s,bh=Math.exp(o[i+3])*s;
  const b={ball:ball>man,s:Math.max(man,ball),x0:(cx-bw/2)/k+x0,y0:(cy-bh/2)/k+y0,x1:(cx+bw/2)/k+x0,y1:(cy+bh/2)/k+y0};
  if(!b.ball&&man<.3||b.ball&&ball<.04)continue;
  /* someone cut in half by the edge of a part is whole in the next part */
  const e=3;if(x0>0&&b.x0<x0+e||y0>0&&b.y0<y0+e||x0+w<W&&b.x1>x0+w-e||y0+h<H&&b.y1>y0+h-e)continue;
  out.push(b)}
 return out}
function unique(l){
 const keep=[];
 for(const a of l.sort((x,y)=>y.s-x.s)){
  const A=(a.x1-a.x0)*(a.y1-a.y0);
  if(!keep.some(b=>{if(a.ball!==b.ball)return false;const w=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),h=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(w<=0||h<=0)return false;
   const i=w*h,B=(b.x1-b.x0)*(b.y1-b.y0);return i/(A+B-i)>.5||i/Math.min(A,B)>.72}))keep.push(a)}
 return keep}
/* part(x,y,w,h) gives the RGBA of that part, fitted into the top left of a SIZE x SIZE grey picture */
async function find(W,H,part,step=()=>{}){
 const s=await load(),all=tiles(W,H),found=[];
 for(const[i,b]of all.entries()){
  step(i/all.length);
  const k=Math.min(SIZE/b[2],SIZE/b[3]),r=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',input(part(...b)),[1,3,SIZE,SIZE])});
  found.push(...decode(r[s.outputNames[0]].data,b,k,W,H));await new Promise(f=>setTimeout(f))}
 step(1);return unique(found)}
/* ---------- the pitch, the shirts and the lines ---------- */
const green=(d,i)=>d[i+1]>d[i]*1.04&&d[i+1]>d[i+2]*1.12&&d[i+1]>34;
const lab=(r,g,b)=>{const f=v=>{v/=255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92},c=v=>v>.008856?Math.cbrt(v):7.787*v+16/116;r=f(r);g=f(g);b=f(b);
 const x=c((.4124*r+.3576*g+.1805*b)/.9505),y=c(.2126*r+.7152*g+.0722*b),z=c((.0193*r+.1192*g+.9505*b)/1.089);return[116*y-16,500*(x-y),200*(y-z)]};
/* people whose feet are on grass. The crowd, the bench and the photographers are not */
function onPitch(im,p){
 const{data:d,width:W,height:H}=im,w=p.x1-p.x0,h=p.y1-p.y0;let n=0,g=0;
 for(let y=p.y1-h*.08;y<p.y1+h*.12;y+=Math.max(1,h/40))for(let x=p.x0-w*.35;x<p.x1+w*.35;x+=Math.max(1,w/16)){
  const X=x|0,Y=y|0;if(X<0||Y<0||X>=W||Y>=H)continue;n++;if(green(d,(Y*W+X)*4))g++}
 return n>0&&g/n>.45&&h>w*.8}
function shirt(im,p){
 const{data:d,width:W,height:H}=im,w=p.x1-p.x0,h=p.y1-p.y0,all=[[],[],[]];
 for(let y=p.y0+h*.18;y<p.y0+h*.48;y+=Math.max(1,h/40))for(let x=p.x0+w*.28;x<p.x1-w*.28;x+=Math.max(1,w/20)){
  const X=x|0,Y=y|0;if(X<0||Y<0||X>=W||Y>=H)continue;const i=(Y*W+X)*4;
  if(green(d,i)&&d[i+1]<d[i]*1.9&&d[i+1]<150&&d[i+1]>d[i]*1.15)continue; // grass between the arms
  lab(d[i],d[i+1],d[i+2]).forEach((v,k)=>all[k].push(v))}
 return all[0].length>5?all.map(median):null}
const apart=(a,b)=>Math.hypot((a[0]-b[0])*.55,a[1]-b[1],a[2]-b[2]);
/* two shirt colours that explain the most people. Anyone in neither is a referee or a goalkeeper */
function teams(colours,weight){
 const c=colours.map((v,i)=>[v,i,weight?weight[i]:1]).filter(([v])=>v),far=26,team=colours.map(()=>-1);let best=1/0,pair=null;
 for(let a=0;a<c.length;a++)for(let b=a+1;b<c.length;b++){
  if(apart(c[a][0],c[b][0])<14)continue;
  const cost=c.reduce((s,[v,,w])=>s+w*Math.min(far,apart(v,c[a][0]),apart(v,c[b][0])),0);if(cost<best){best=cost;pair=[c[a][0],c[b][0]]}}
 if(!pair)return{team,pair:null,near:()=>-1};
 const near=v=>{const x=apart(v,pair[0]),y=apart(v,pair[1]);return Math.min(x,y)>far?-1:x<=y?0:1};
 for(let n=0;n<4;n++)pair=pair.map((m,k)=>{const l=c.filter(([v])=>near(v)===k).map(([v])=>v);return l.length?[0,1,2].map(j=>median(l.map(v=>v[j]))):m});
 c.forEach(([v,i])=>team[i]=near(v));return{team,pair,near}}
/* the horizon, from how people get smaller with distance */
function horizon(people){
 const s=[];
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){const a=people[i],b=people[j],dy=a.y1-b.y1;if(Math.abs(dy)>(a.y1-a.y0)*.7)s.push((a.y1-a.y0-b.y1+b.y0)/dy)}
 const m=median(s);if(!(s.length>5&&m>.004))return null;
 return median(people.map(p=>p.y1-(p.y1-p.y0)/m))}
function lines(im,people){
 const k=Math.max(1,im.width/960),W=im.width/k|0,H=im.height/k|0,L=new Float32Array(W*H),G=new Uint8Array(W*H),d=im.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=((y*k|0)*im.width+(x*k|0))*4;L[y*W+x]=(d[i]+d[i+1]+d[i+2])/3;G[y*W+x]=green(d,i)?1:0}
 for(const p of people)for(let y=Math.max(0,p.y0/k-3|0);y<Math.min(H,p.y1/k+3);y++)for(let x=Math.max(0,p.x0/k-3|0);x<Math.min(W,p.x1/k+3);x++)G[y*W+x]=2;
 /* how much brighter a spot is than the grass on both sides of it. Rough grass has bright spots too, so at most 1.5% of it may count */
 const tall=new Uint32Array(256),spots=[];let grass=0,least=255;
 for(let y=8;y<H-8;y++)for(let x=8;x<W-8;x++){const i=y*W+x;if(G[i]===2)continue;if(G[i])grass++;let b=0;
  for(const s of[3,6])for(const o of[s,s*W])if(G[i-o]===1&&G[i+o]===1)b=Math.max(b,Math.min(L[i]-L[i-o],L[i]-L[i+o]));
  if(b>11){spots.push([x,y,b]);tall[b|0]++}}
 for(let n=0;least>11&&n+tall[least]<grass*.015;)n+=tall[least--];
 let P=spots.filter(p=>p[2]>=least);
 const N=180,D=Math.ceil(Math.hypot(W,H)),cos=[],sin=[],out=[];for(let a=0;a<N;a++){cos.push(Math.cos(a*Math.PI/N));sin.push(Math.sin(a*Math.PI/N))}
 for(let round=0;round<9&&P.length>70;round++){
  const acc=new Uint16Array(N*(D+2));let top=0,at=0;
  for(const[x,y]of P)for(let a=0;a<N;a++){const c=a*(D+2)+((x*cos[a]+y*sin[a]+D)/2|0);if(++acc[c]>top){top=acc[c];at=c}}
  if(top<55)break;
  let a=(at/(D+2)|0)*Math.PI/N,r=(at%(D+2))*2-D+1,l=null;
  for(let n=0,w=3.5;n<4;n++,w=2.2){
   const on=P.filter(([x,y])=>Math.abs(x*Math.cos(a)+y*Math.sin(a)-r)<w);if(on.length<40)break;
   const mx=on.reduce((s,p)=>s+p[0],0)/on.length,my=on.reduce((s,p)=>s+p[1],0)/on.length;let xx=0,xy=0,yy=0;for(const[x,y]of on){xx+=(x-mx)**2;xy+=(x-mx)*(y-my);yy+=(y-my)**2}
   const t=.5*Math.atan2(2*xy,xx-yy);a=t+Math.PI/2;r=mx*Math.cos(a)+my*Math.sin(a);const u=on.map(([x,y])=>(x-mx)*Math.cos(t)+(y-my)*Math.sin(t)).sort((p,q)=>p-q),f=u[u.length*.02|0],g=u[u.length*.98|0];
   /* a real line has few holes. A row of unrelated dots does not */
   const cells=new Set(u.map(v=>v/6|0)).size/((g-f)/6+1);
   l={p:[[mx+f*Math.cos(t),my+f*Math.sin(t)],[mx+g*Math.cos(t),my+g*Math.sin(t)]].map(v=>v.map(z=>z*k)),n:on.length,len:(g-f)*k,fill:cells}}
  P=P.filter(([x,y])=>Math.abs(x*Math.cos(a)+y*Math.sin(a)-r)>5);
  if(l&&l.len>im.width*.09&&l.fill>.5)out.push(l)}
 return out}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const through=([p,q])=>cross([...p,1],[...q,1]);
const steep=([p,q])=>{const a=Math.abs(Math.atan2(q[1]-p[1],q[0]-p[0]));return Math.min(a,Math.PI-a)};
/* where two lines meet, as a picture point. null when they (almost) never meet */
function meet(a,b){const v=cross(through(a),through(b)),n=Math.hypot(...v);return Math.abs(v[2])<n*1e-7||!n?null:[v[0]/v[2],v[1]/v[2]]}
/* picks two lines that run side to side across the pitch. From the stand, those are the steeper ones in the picture */
function guide(list,people,W,H){
 const hz=horizon(people),feet=people.map(p=>p.y1),top=Math.min(...feet),tall=median(people.map(p=>p.y1-p.y0));let best=null;
 const ok=v=>v&&v[1]<top-tall*.4&&v[1]>-6*H;
 for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
  const a=list[i],b=list[j],v=meet(a.p,b.p),s=Math.min(steep(a.p),steep(b.p));if(!ok(v)||s<.2)continue;
  if(hz!==null&&Math.abs(v[1]-hz)>H*.45)continue;
  /* the camera looks across the pitch, so the right lines meet not too far to one side. Other lines through the same point are votes for it */
  const aside=(v[0]-W/2)/W;let votes=0;for(const c of list)if(c!==a&&c!==b&&steep(c.p)>.15){const[p,q]=c.p,m=[(p[0]+q[0])/2,(p[1]+q[1])/2],w=Math.abs(Math.sin(Math.atan2(q[1]-p[1],q[0]-p[0])-Math.atan2(v[1]-m[1],v[0]-m[0])));if(w<.012)votes+=c.len}
  const score=(Math.min(a.len,b.len)+.3*Math.max(a.len,b.len)+.5*votes)*s/(1+aside*aside*.6);
  if(!best||score>best.score)best={score,g:[a.p,b.p],n:2}}
 /* one line is enough when the players' sizes show where the horizon is */
 const one=list.filter(l=>steep(l.p)>.3).sort((a,b)=>b.len*steep(b.p)-a.len*steep(a.p))[0];
 if(!one||hz===null||hz>top-tall*.4||best&&best.score>one.len*steep(one.p)*.24)return best;
 const[p,q]=one.p,x=p[0]+(q[0]-p[0])*(hz-p[1])/(q[1]-p[1]),mid=[(p[0]+q[0])/2,(p[1]+q[1])/2],side=mid[0]<W/2?1:-1,m=[mid[0]+side*W*.25,mid[1]],e=[m[0]+(x-m[0])*.25,m[1]+(hz-m[1])*.25];
 return{g:[one.p,[m,e]],n:1}}
/* ---------- the camera and the sums ---------- */
function camera(g,people,W,H){
 const v=meet(...g);if(!v)return null;
 const h=people.filter(p=>p.y1>v[1]+1).map(p=>TALL*(p.y1-v[1])/(p.y1-p.y0)),up=median(h);
 if(!(h.length>=Math.max(2,people.length*.8)&&up>.8&&up<90))return null;
 return{v,up,turn:Math.cos(Math.atan((v[0]-W/2)/(2*Math.max(W,H))))}}
/* metres from a to b towards the goal. dir is 1 when the goal is on the right of the picture and -1 on the left */
function ahead(cam,a,b,dir){
 const{v,up,turn}=cam,x=v[0]+(b[0]-v[0])*(a[1]-v[1])/(b[1]-v[1]);
 return(x-a[0])*up/(a[1]-v[1])*turn*dir}
/* the foot nearest the goal, a little inside the box because arms do not count */
const foot=(p,dir)=>p.at||[dir>0?p.x1-(p.x1-p.x0)*.18:p.x0+(p.x1-p.x0)*.18,p.y1];
/* s: people with role 'att' | 'def' | 'gk' | 'out', who (index), ball [x,y] | null, dir, cam, lines (how many the AI saw or the person placed) */
function judge(s){
 const A=s.people[s.who],a=foot(A,s.dir),def=s.people.filter(p=>p.role==='def'||p.role==='gk').map(p=>({p,f:foot(p,s.dir)})).filter(e=>e.f[1]>s.cam.v[1]+1).sort((x,y)=>ahead(s.cam,x.f,y.f,s.dir));
 const seen=s.keeper!==false,need=seen?1:0,second=def[need];
 if(!second)return{need:'defenders'};
 const m=ahead(s.cam,second.f,a,s.dir),b=s.ball?ahead(s.cam,s.ball,a,s.dir):null,px=s.cam.up/(a[1]-s.cam.v[1]);
 const tol=Math.max(.3,px*4)+(s.lines===1?1.2:0);
 const by=b!==null&&b<m?'ball':'def',margin=by==='ball'?b:m;
 /* somebody the AI could not place in a team, standing where they would change the answer */
 const odd=s.people.some(p=>p.role==='out'&&!p.fixed&&p.y1>s.cam.v[1]+1&&ahead(s.cam,second.f,foot(p,s.dir),s.dir)>0&&ahead(s.cam,foot(def[0].p,s.dir),foot(p,s.dir),s.dir)<(seen?0:1/0));
 return{margin,by,m,b,tol,odd,second:second.p,last:def[0].p,at:a,line:by==='ball'?s.ball:second.f,call:Math.abs(margin)<tol?'close':margin>0?'off':'on'}}
/* which way they attack: the goal is on the side with fewer people beyond the player */
function towards(cam,people,who){
 const a=foot(people[who],1);let r=0,l=0;people.forEach((p,i)=>{if(i===who||p.role==='out')return;ahead(cam,a,foot(p,1),1)>0?r++:l++});return r<=l?1:-1}
/* the ball is at somebody's foot when it is kicked. A white spot far from everyone is usually the penalty mark */
function ballNear(balls,people){
 let best=null;
 for(const b of balls){const x=(b.x0+b.x1)/2,y=b.y1;
  for(const p of people){const h=p.y1-p.y0,d=Math.hypot(x-(p.x0+p.x1)/2,y-p.y1)/h,size=(b.y1-b.y0)/h;if(d>1.1||size>.35||y<p.y1-h*.7)continue;const s=b.s*(1.3-d);if(!best||s>best.score)best={score:s,at:[x,y],by:p}}}
 return best}
return{SIZE,apart,ballNear,load,tiles,find,onPitch,shirt,teams,horizon,lines,guide,camera,ahead,foot,judge,towards,meet,median,green}
})();
