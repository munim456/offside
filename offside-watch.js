/* Watching a clip, the part without a screen: how the camera moves, where the ball flies, and which flights are passes. Runs on the visitor's device. */
const OffsideWatch=(()=>{
const AI=OffsideAI,med=AI.median,FLAT=2.4; // FLAT: from the stand, a metre towards the camera looks this much shorter than a metre sideways
/* ---------- how the camera moved between two pictures ---------- */
/* im is a picture about 480 points wide. full is the width of the real picture */
const small=(im,full=im.width)=>{const w=im.width,h=im.height,g=new Float32Array(w*h),d=im.data;for(let i=0;i<g.length;i++)g[i]=(d[i*4]+2*d[i*4+1]+d[i*4+2])/4;return{g,w,h,k:full/w}};
const half=a=>{const w=a.w>>1,h=a.h>>1,g=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=2*y*a.w+2*x;g[y*w+x]=(a.g[i]+a.g[i+1]+a.g[i+a.w]+a.g[i+a.w+1])/4}return{g,w,h}};
function sad(a,b,x,y,u,v,n,cap){let s=0;for(let j=0;j<n;j++){let p=(y+j)*a.w+x,q=(v+j)*b.w+u;for(let i=0;i<n;i++)s+=Math.abs(a.g[p++]-b.g[q++]);if(s>cap)return s}return s}
/* [a,b,tx,ty]: a point (x,y) of the first picture is at (a*x-b*y+tx, b*x+a*y+ty) in the second. null when the picture cut to another camera */
function moved(A,B,guess=[1,0,0,0]){
 A.half||=half(A);B.half||=half(B);const N=16,pts=[],cells=[];
 for(let y=4;y<A.h-N-4;y+=18)for(let x=4;x<A.w-N-4;x+=20){let m=0,s=0,gx=0,gy=0;for(let j=0;j<N;j+=2)for(let i=0;i<N;i+=2){const p=(y+j)*A.w+x+i,v=A.g[p];m+=v;s+=v*v;gx+=Math.abs(v-A.g[p+2]);gy+=Math.abs(v-A.g[p+2*A.w])}
  const q=Math.min(gx,gy)+.15*Math.max(gx,gy);cells.push([q,x,y])}
 cells.sort((p,q)=>q[0]-p[0]);const use=[],per={};for(const c of cells){const k=(c[1]/120|0)+','+(c[2]/90|0);if((per[k]=(per[k]||0)+1)<=6)use.push(c);if(use.length>=60)break}
 const R=14,n=N/2;
 for(const[,x,y]of use){
  const gx=guess[0]*x-guess[1]*y+guess[2]/A.k-x,gy=guess[1]*x+guess[0]*y+guess[3]/A.k-y,a=A.half,b=B.half,x0=x>>1,y0=y>>1,cx=Math.round(gx/2),cy=Math.round(gy/2);let best=1/0,bu=0,bv=0;
  for(let v=-R;v<=R;v++)for(let u=-R;u<=R;u++){const X=x0+cx+u,Y=y0+cy+v;if(X<0||Y<0||X+n>b.w||Y+n>b.h)continue;const s=sad(a,b,x0,y0,X,Y,n,best);if(s<best){best=s;bu=cx+u;bv=cy+v}}
  if(best===1/0)continue;let b2=1/0,fu=0,fv=0;const at=(u,v)=>{const X=x+u,Y=y+v;return X<0||Y<0||X+N>B.w||Y+N>B.h?1/0:sad(A,B,x,y,X,Y,N,1/0)};
  for(let v=2*bv-2;v<=2*bv+2;v++)for(let u=2*bu-2;u<=2*bu+2;u++){const s=at(u,v);if(s<b2){b2=s;fu=u;fv=v}}
  if(b2===1/0)continue;const l=at(fu-1,fv),r=at(fu+1,fv),t=at(fu,fv-1),d=at(fu,fv+1),sub=(p,q)=>Number.isFinite(p+q)&&p+q-2*b2>1e-6?Math.max(-.5,Math.min(.5,(p-q)/(2*(p+q-2*b2)))):0;
  pts.push({x:x+N/2,y:y+N/2,u:x+N/2+fu+sub(l,r),v:y+N/2+fv+sub(t,d),e:b2/N/N})}
 if(pts.length<8)return null;
 /* the change that most of the picture agrees on. Players move on their own and are left out */
 let win=[],seed=7;const rnd=n=>(seed=(seed*16807)%2147483647)%n;
 const fit=l=>{let mx=0,my=0,mu=0,mv=0;for(const p of l){mx+=p.x;my+=p.y;mu+=p.u;mv+=p.v}const n=l.length;mx/=n;my/=n;mu/=n;mv/=n;let c=0,s=0,q=0;for(const p of l){const x=p.x-mx,y=p.y-my,u=p.u-mu,v=p.v-mv;c+=x*u+y*v;s+=x*v-y*u;q+=x*x+y*y}if(q<1)return null;const a=c/q,b=s/q;return[a,b,mu-a*mx+b*my,mv-b*mx-a*my]};
 const off=(m,p)=>Math.hypot(m[0]*p.x-m[1]*p.y+m[2]-p.u,m[1]*p.x+m[0]*p.y+m[3]-p.v);
 for(let i=0;i<120;i++){const a=pts[rnd(pts.length)],b=pts[rnd(pts.length)];if(Math.hypot(a.x-b.x,a.y-b.y)<60)continue;const m=fit([a,b]);if(!m||Math.abs(m[0]-1)>.12||Math.abs(m[1])>.08)continue;const l=pts.filter(p=>off(m,p)<.7);if(l.length>win.length)win=l}
 if(win.length<Math.max(8,pts.length*.3))return null;
 const m=fit(win);return[m[0],m[1],m[2]*A.k,m[3]*A.k]}
const go=(m,p)=>[m[0]*p[0]-m[1]*p[1]+m[2],m[1]*p[0]+m[0]*p[1]+m[3]];
const back=(m,p)=>{const x=p[0]-m[2],y=p[1]-m[3],q=m[0]*m[0]+m[1]*m[1];return[(m[0]*x+m[1]*y)/q,(m[0]*y-m[1]*x)/q]};
/* ---------- the ball and people in one picture of the clip ---------- */
/* pitch.onnx is a small finder made for this app. It reads a whole picture at once, shrunk so that people are about TALL points tall */
const TALL=50,OVER=32;let net=null;
function load(base='vendor/ai/'){return net||=(async()=>{await AI.load(base);const r=await fetch(base+'pitch.onnx');if(!r.ok)throw Error('load');return ort.InferenceSession.create(await r.arrayBuffer(),{executionProviders:['wasm']})})().catch(e=>{net=null;throw e})}
/* the size the picture is read at */
const fit=(W,H,tall)=>{const s=Math.min(1.6,TALL/tall,2000/Math.max(W,H)),r=v=>Math.max(OVER*4,Math.round(v*s/OVER)*OVER);return[r(W),r(H)]};
/* d: RGBA of the picture at size w x h. Gives balls and people in the points of the full picture (W x H) */
async function see(d,w,h,W,H){
 const s=await load(),n=w*h,f=new Float32Array(3*n);for(let i=0;i<n;i++){f[i]=d[i*4]/255;f[n+i]=d[i*4+1]/255;f[2*n+i]=d[i*4+2]/255}
 const o=(await s.run({[s.inputNames[0]]:new ort.Tensor('float32',f,[1,3,h,w])}))[s.outputNames[0]].data,gw=w/4,gh=h/4,g=gw*gh,kx=W/w,ky=H/h,sig=v=>1/(1+Math.exp(-v)),balls=[],people=[];
 for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){const i=y*gw+x;
  const top=(c,r)=>{const v=o[c*g+i];for(let b=Math.max(0,y-r);b<=Math.min(gh-1,y+r);b++)for(let a=Math.max(0,x-r);a<=Math.min(gw-1,x+r);a++)if(o[c*g+b*gw+a]>v)return false;return true};
  if(o[i]>-2.4&&top(0,2))balls.push({x:(x+.5+o[4*g+i])*4*kx,y:(y+.5+o[5*g+i])*4*ky,s:sig(o[i])});
  for(let c=1;c<4;c++)if(o[c*g+i]>-.85&&top(c,1)){const L=k=>o[(6+k)*g+i]*32;people.push({x0:((x+.5)*4-L(0))*kx,y0:((y+.5)*4-L(1))*ky,x1:((x+.5)*4+L(2))*kx,y1:((y+.5)*4+L(3))*ky,s:sig(o[c*g+i]),kind:c})}}
 const keep=[];for(const a of people.sort((p,q)=>q.s-p.s)){if(!(a.x1>a.x0&&a.y1>a.y0))continue;const A=(a.x1-a.x0)*(a.y1-a.y0);if(!keep.some(b=>{const u=Math.min(a.x1,b.x1)-Math.max(a.x0,b.x0),v=Math.min(a.y1,b.y1)-Math.max(a.y0,b.y0);if(u<=0||v<=0)return false;const i=u*v,B=(b.x1-b.x0)*(b.y1-b.y0);return i/(A+B-i)>.5||i/Math.min(A,B)>.75}))keep.push(a)}
 return{balls:balls.sort((a,b)=>b.s-a.s).slice(0,8),people:keep}}
/* ---------- following people and the ball ---------- */
/* shots: [{t,m,balls,people}]. m takes a point of the picture before to this one, and is null after a cut */
const mid=p=>[(p.x0+p.x1)/2,p.y1],tallOf=p=>p.y1-p.y0;
const carry=(shots,i,j,p)=>{for(let k=i+1;k<=j;k++){if(!shots[k].m)return null;p=go(shots[k].m,p)}for(let k=i;k>j;k--){if(!shots[k].m)return null;p=back(shots[k].m,p)}return p};
function follow(shots){
 let all=[];let live=[];
 shots.forEach((s,j)=>{
  if(j&&!s.m)live=[];
  live=live.filter(tr=>s.t-shots[tr.last].t<.9);const pairs=[];
  for(const tr of live){const p=tr.at.get(tr.last),c=carry(shots,tr.last,j,mid(p));if(!c)continue;const dt=s.t-shots[tr.last].t,h=tallOf(p);tr.go=[c[0]+tr.v[0]*dt,c[1]+tr.v[1]*dt];
   s.people.forEach((q,i)=>{const m=mid(q),d=Math.hypot(m[0]-tr.go[0],m[1]-tr.go[1])/h,z=tallOf(q)/h;if(d<.22+dt*1.5&&z>.62&&z<1.6)pairs.push([d+Math.abs(Math.log(z))*.3+(q.col&&tr.col?Math.min(.35,AI.apart(q.col,tr.col)/90):.1),tr,q,i,c,dt])})}
  const used=new Set,done=new Set;pairs.sort((a,b)=>a[0]-b[0]);
  for(const[,tr,q,i,c,dt]of pairs){if(used.has(i)||done.has(tr))continue;used.add(i);done.add(tr);const m=mid(q),k=Math.min(.5,dt*3);tr.v=[tr.v[0]*(1-k)+(m[0]-c[0])/dt*k,tr.v[1]*(1-k)+(m[1]-c[1])/dt*k];if(q.col)tr.col=tr.col?tr.col.map((v,n)=>v*.8+q.col[n]*.2):q.col;tr.at.set(j,q);tr.last=j}
  s.people.forEach((q,i)=>{if(used.has(i))return;const tr={at:new Map([[j,q]]),last:j,first:j,v:[0,0],col:q.col};live.push(tr);all.push(tr)})});
 /* somebody who was hidden for a moment comes back as a new person. Join the two parts */
 all.sort((a,b)=>a.first-b.first);
 for(let n=0;n<all.length;n++){const b=all[n];if(b.at.size<3)continue;const q=b.at.get(b.first),m=mid(q);let best=null;
  for(const a of all){if(a===b||a.gone||a.first>=b.first||a.at.size<3||a.last-b.first>3)continue;const gap=shots[b.first].t-shots[a.last].t;if(gap>1.3)continue;
   let e=a.last;while(e>=b.first)e--;while(e>=a.first&&!a.at.has(e))e--;if(e<a.first)continue;const p=a.at.get(e),c=carry(shots,e,b.first,mid(p));if(!c)continue;const h=tallOf(p),dt=shots[b.first].t-shots[e].t,d=Math.min(Math.hypot(c[0]-m[0],c[1]-m[1]),Math.hypot(c[0]+a.v[0]*dt-m[0],c[1]+a.v[1]*dt-m[1]))/h,z=tallOf(q)/h,k=a.col&&b.col?AI.apart(a.col,b.col):12;
   if(d<.35+dt*1.6&&z>.6&&z<1.65&&k<22&&(!best||d+k/40<best.s))best={s:d+k/40,a}}
  if(best){const a=best.a;for(const[j,p]of b.at)if(!a.at.has(j)||j>=b.first)a.at.set(j,p);a.last=b.last;a.v=b.v;b.gone=true;b.into=a}}
 const out=all.filter(tr=>!tr.gone);out.forEach((tr,i)=>tr.id=i);return out}
/* where a person is in picture j, also when the finder missed them there for a moment */
function place(shots,tr,j,far=6){
 if(tr.at.has(j))return tr.at.get(j);let a=null,b=null;for(let d=1;d<=far;d++){if(a===null&&tr.at.has(j-d))a=j-d;if(b===null&&tr.at.has(j+d))b=j+d}
 const put=i=>{const p=tr.at.get(i),q=carry(shots,i,j,[p.x0,p.y0]),r=carry(shots,i,j,[p.x1,p.y1]);return q&&r&&{x0:q[0],y0:q[1],x1:r[0],y1:r[1],s:p.s,kind:p.kind}},p=a!==null&&put(a),q=b!==null&&put(b);
 if(p&&q){const k=(j-a)/(b-a),o={...p};for(const f of['x0','y0','x1','y1'])o[f]=p[f]+(q[f]-p[f])*k;return o}
 return p||q||null}
/* the most believable path of the ball through all the pictures. The ball may be out of sight for a while */
function path(shots,tall){
 const N=[];shots.forEach((s,j)=>s.balls.forEach(b=>N.push({j,b,s:Math.log(b.s/(1-Math.min(.98,b.s)))+1.9})));
 /* a spot that keeps still for half a second with nobody near it is a spare ball or the penalty mark */
 for(const a of N){const h=tall;let same=0,from=a.j,to=a.j;for(const d of[-1,1])for(let j=a.j+d,p=[a.b.x,a.b.y],miss=0;j>=0&&j<shots.length&&miss<4&&Math.abs(shots[j].t-shots[a.j].t)<1.6;j+=d){p=carry(shots,j-d,j,p);if(!p)break;if(shots[j].balls.some(b=>Math.hypot(b.x-p[0],b.y-p[1])<h*.1)){same++;miss=0;from=Math.min(from,j);to=Math.max(to,j)}else miss++}
  if(shots[to].t-shots[from].t>.5&&!shots[a.j].people.some(p=>Math.hypot((p.x0+p.x1)/2-a.b.x,p.y1-a.b.y)<tallOf(p)*1.1))a.s-=5;else if(shots[to].t-shots[from].t>.8)a.s-=.7}
 let end=null;const step=shots.length>1?(shots.at(-1).t-shots[0].t)/(shots.length-1):.08;
 for(let i=0;i<N.length;i++){const a=N[i];a.best=a.s-a.j*.12;a.from=null;
  for(let k=i-1;k>=0;k--){const c=N[k],gap=a.j-c.j;if(!gap)continue;if(gap*step>1.3)break;
   c.go??={};const p=c.go[a.j]??=carry(shots,c.j,a.j,[c.b.x,c.b.y])||0;if(!p)continue;
   const d=Math.hypot(a.b.x-p[0],(a.b.y-p[1])*1.4)/tall*1.8,v=d/(gap*step);if(v>38)continue;
   const w=c.best+a.s-(gap-1)*.42-d*.1-(v>25?(v-25)*.1:0);if(w>a.best){a.best=w;a.from=c}}
  if(!end||a.best-(shots.length-a.j)*.12>end.best-(shots.length-end.j)*.12)end=a}
 const out=[];for(let a=end;a;a=a.from)out.unshift({j:a.j,x:a.b.x,y:a.b.y,s:a.b.s});return out}
/* ---------- who touched the ball, and which touches make a pass ---------- */
function touches(shots,people,ball){
 if(ball.length<3)return[];const at=new Map(ball.map(b=>[b.j,b])),J=[],n=ball.length;
 /* a position for every picture between the first and the last time the ball was seen */
 for(let i=0;i<n-1;i++){const a=ball[i],b=ball[i+1];for(let j=a.j;j<b.j;j++){const p=carry(shots,a.j,j,[a.x,a.y]),q=carry(shots,b.j,j,[b.x,b.y]),k=(j-a.j)/(b.j-a.j);if(!p||!q)continue;J.push({j,p:[p[0]+(q[0]-p[0])*k,p[1]+(q[1]-p[1])*k],seen:j===a.j,gap:b.j-a.j})}}
 J.push({j:ball[n-1].j,p:[ball[n-1].x,ball[n-1].y],seen:true,gap:1});
 for(const e of J){e.near=[];for(const tr of people){const p=place(shots,tr,e.j);if(!p)continue;const h=tallOf(p),dx=Math.max(0,p.x0-e.p[0],e.p[0]-p.x1)+Math.abs(e.p[0]-(p.x0+p.x1)/2)*.25,dy=e.p[1]>p.y1?(e.p[1]-p.y1)*1.3:Math.max(0,p.y1-h*.35-e.p[1])*.8,d=Math.hypot(dx,dy)/h;if(d<.55)e.near.push({tr,d,p})}e.near.sort((a,b)=>a.d-b.d)}
 /* metres a second, sideways and away, between two moments */
 const speed=(a,b)=>{const p=carry(shots,a.j,b.j,a.p),dt=shots[b.j].t-shots[a.j].t;if(!p||!dt)return null;const h=(b.near[0]||a.near[0])?.p,k=1.8/(h?tallOf(h):med(shots[b.j].people.map(tallOf))||50);return[(b.p[0]-p[0])*k/dt,(b.p[1]-p[1])*k*FLAT*.7/dt]};
 const step=J.length>1?(shots[J.at(-1).j].t-shots[J[0].j].t)/(J.length-1):.08,w=Math.max(2,Math.round(.2/step)),runs=[];
 for(let i=0;i<J.length;i++)for(const{tr,d}of J[i].near){let r=runs.find(r=>r.tr===tr&&i-r.b<=2);if(!r)runs.push(r={tr,a:i,b:i,d:1,sum:0,n:0});r.b=i;r.n++;r.sum+=d;if(d<r.d){r.d=d;r.k=i}}
 const out=[];
 for(const r of runs){const a0=Math.max(0,r.a-w),b1=Math.min(J.length-1,r.b+w),vin=r.a>a0?speed(J[a0],J[r.a]):null,vout=b1>r.b?speed(J[r.b],J[b1]):null,long=(r.b-r.a)*step;
  const turn=vin&&vout?Math.hypot(vin[0]-vout[0],vin[1]-vout[1]):null,big=Math.max(3,vin?Math.hypot(...vin):0,vout?Math.hypot(...vout):0);
  r.s=(turn===null?(r.b-r.a<3&&r.a?.2:.55):Math.min(1,turn/big))+Math.min(.5,long*.8)-r.d*.8;if(r.s>.35)out.push({...r,vin,vout,j0:J[r.a].j,j1:J[r.b].j,at:J[r.k]})}
 /* two people at the ball at the same time: the closer one has it */
 out.sort((p,q)=>q.s-p.s);const keep=[];for(const r of out)if(!keep.some(q=>Math.min(q.b,r.b)-Math.max(q.a,r.a)>=Math.min(q.b-q.a,r.b-r.a)*.5))keep.push(r);
 keep.sort((p,q)=>p.a-q.a);
 /* a ball that has just been kicked flies past somebody standing next to the passer. That is not a touch unless it changes the way */
 for(let i=1;i<keep.length;i++){const p=keep[i-1],r=keep[i];if(r.b-r.a>2||p.b-p.a<3||r.a-p.b>w+1||p.tr===r.tr)continue;
  const m=r.a-p.b>1?speed(J[p.b],J[r.a]):null,o=r.vout,other=m=>Math.hypot(m[0]-o[0],m[1]-o[1])>.6*Math.max(4,Math.hypot(...m));
  /* it may have been still for a part of that time, so the last bit of its way counts too. Then it was kicked just before it set off */
  if(m&&o&&other(m)){const l=speed(J[r.a-1],J[r.a]);if(!l||Math.hypot(...l)<6||other(l))continue;let k=r.a-1;while(k>p.b){const v=speed(J[k-1],J[k]);if(v&&Math.hypot(...v)<.4*Math.hypot(...l))break;k--}p.b=k;p.j1=J[k].j}
  keep.splice(i--,1)}
 /* a high ball goes over people, or past behind them: near them for a moment, on the same way and never much slower. Nobody touched it */
 const past=r=>{if(!r.vin||!r.vout||(r.b-r.a)*step>.36)return false;const a=Math.hypot(...r.vin),b=Math.hypot(...r.vout);return a>6&&b>a*.45&&b<a*1.3&&(r.vin[0]*r.vout[0]+r.vin[1]*r.vout[1])/a/b>.97};
 for(let i=1;i<keep.length;i++)if(past(keep[i]))keep.splice(i--,1);
 keep.J=J;return keep}
/* passes: somebody plays the ball, and the next to touch it is someone else, some way off. team(tr) is 0, 1 or -1 */
function passes(shots,people,ball,team){
 const T=touches(shots,people,ball),J=T.J||[],out=[],metres=(i,j,y)=>{const p=carry(shots,J[i].j,J[j].j,J[i].p);return p?Math.hypot(J[j].p[0]-p[0],(J[j].p[1]-p[1])*FLAT)*1.8/y:0};
 for(let i=0;i<T.length;i++){const a=T[i],b=T[i+1];
  if(b&&b.tr!==a.tr){const far=metres(a.b,b.a,tallOf(a.tr.at.get(a.tr.first)));if(far<3)continue;const p=team(a.tr),q=team(b.tr),pass={from:a,to:b,j:a.j1,end:b.j0,far,same:p>=0&&q>=0?p===q:null};
   /* an opponent got there first, or stands in front. A team-mate of the passer right next to the ball was after it too */
   if(!pass.same){let best=null;for(let k=Math.max(a.b+1,b.a-3);k<=Math.min(J.length-1,b.b+4);k++)for(const tr of people){if(tr===a.tr||tr===b.tr||p<0||team(tr)!==p)continue;const e=J[k],m=place(shots,tr,e.j);if(!m)continue;const h=tallOf(m),d=Math.hypot(e.p[0]-mid(m)[0],(e.p[1]-m.y1)*1.3)/h;if(d<.95&&(!best||d<best.d))best={d,tr}}
    if(best){pass.to={tr:best.tr,a:b.a,b:b.b,shared:true};pass.same=true}}
   out.push(pass)}
  /* the ball was played and is lost from sight before anyone gets it. It flies on, so who of the same team meets it? */
  else if(!b&&J.length-1-a.b>2){const n=J.length-1,e=J[n],o=J[Math.max(a.b,n-4)],far=metres(a.b,n,tallOf(a.tr.at.get(a.tr.first))),p0=carry(shots,o.j,e.j,o.p),dt=shots[e.j].t-shots[o.j].t;if(far<2.5||!p0||!dt)continue;let best=null;const v=[(e.p[0]-p0[0])/dt,(e.p[1]-p0[1])/dt];
   for(let k=e.j,p=e.p;k<shots.length&&shots[k].t-shots[e.j].t<1.3;k++){if(k>e.j){if(!shots[k].m)break;p=go(shots[k].m,p);const h=shots[k].t-shots[k-1].t;p=[p[0]+v[0]*h,p[1]+v[1]*h]}
    for(const tr of people){if(tr===a.tr||team(tr)!==team(a.tr))continue;const q=place(shots,tr,k,3);if(!q)continue;const d=Math.hypot(p[0]-mid(q)[0],(p[1]-q.y1)*FLAT*.7)*1.8/tallOf(q)+(shots[k].t-shots[e.j].t)*.8;if(d<3.5&&(!best||d<best.d))best={d,tr,k}}}
   if(best)out.push({from:a,to:{tr:best.tr,guess:true},j:a.j1,end:best.k,far,same:true})}}
 return{touches:T,passes:out}}
/* ---------- the whole decision ---------- */
const major=(tr,k)=>{let n=0;for(const p of tr.at.values())if(p.kind===k)n+=1;return n/tr.at.size};
/* shirt colours of everyone the clip shows, so one blurred picture does not matter */
function sides(people){
 const long=people.filter(tr=>{tr.col=[0,1,2].map(k=>med([...tr.at.values()].filter(p=>p.col).map(p=>p.col[k])));if(tr.col.some(Number.isNaN))tr.col=null;tr.ref=major(tr,3)>.5;tr.gk=major(tr,1)>.4;tr.team=-1;return tr.col&&tr.at.size>=4&&!tr.gk}),top=Math.max(0,...long.map(tr=>tr.at.size));
 /* a match has few referees in one picture. More than two means a team that plays in black */
 if(long.filter(tr=>tr.ref&&tr.at.size>top*.4).length>2)long.forEach(tr=>tr.ref=false);
 long.splice(0,long.length,...long.filter(tr=>!tr.ref));
 const T=AI.teams(long.map(tr=>tr.col),long.map(tr=>tr.at.size));long.forEach((tr,i)=>tr.team=T.team[i]);
 for(const tr of people)if(tr.team<0&&tr.col&&T.pair&&!tr.ref&&!tr.gk)tr.team=T.near(tr.col);
 return T}
/* key(j) gives {im,found} for picture j in full: its RGBA and what the big finder saw. */
async function moment(shots,people,T,pass,key){
 const{im,found}=await key(pass.j),W=im.width,H=im.height,all=[];
 for(const p of found)if(!p.ball&&AI.onPitch(im,p))all.push({...p,tr:null});
 const near=(p,q)=>Math.hypot((p.x0+p.x1-q.x0-q.x1)/2,p.y1-q.y1)/tallOf(q),links=[];
 for(const tr of people){const p=place(shots,tr,pass.j,3);if(p){all.forEach((q,i)=>{const d=near(q,p);if(d<.35)links.push([d,tr,i,p])});tr.here=p;tr.hit=false}else tr.here=null}
 for(const[,tr,i]of links.sort((a,b)=>a[0]-b[0]))if(!tr.hit&&!all[i].tr){all[i].tr=tr;tr.hit=true}
 for(const tr of people){const p=tr.here;if(!p||tr.hit)continue;const wanted=tr===pass.to.tr||tr===pass.from.tr;if(wanted||tr.at.has(pass.j)&&p.s>.45&&AI.onPitch(im,p)&&!all.some(q=>near(q,p)<.2))all.push({x0:p.x0,y0:p.y0,x1:p.x1,y1:p.y1,s:p.s,tr})}
 for(const p of all){const tr=p.tr;p.team=tr?tr.team:-1;p.ref=!!tr?.ref;p.gk=!!tr?.gk;if(!tr){const c=AI.shirt(im,p);p.team=c&&T.pair?T.near(c):-1}}
 let who=all.findIndex(p=>p.tr===pass.to.tr);const mine=pass.from.tr.team>=0?pass.from.tr.team:who>=0?all[who].team:-1;if(mine<0)return null;let lost=false;
 /* the receiver was not seen at the moment of the pass: the team-mate who could have reached that place in time */
 if(who<0){lost=true;const e=place(shots,pass.to.tr,pass.end)||pass.to.tr.at.get(pass.to.tr.first),q=e&&carry(shots,pass.end,pass.j,mid(e)),dt=shots[pass.end].t-shots[pass.j].t;if(!q)return null;let best=2+dt*6;
  all.forEach((p,i)=>{if(p.tr===pass.from.tr||p.ref||p.team!==mine)return;const d=Math.hypot(q[0]-mid(p)[0],(q[1]-p.y1)*FLAT*.7)*1.8/tallOf(p);if(d<best){best=d;who=i}});if(who<0)return null}
 all[who].team=mine;
 const g=AI.guide(AI.lines(im,all),all,W,H),cam=g&&AI.camera(g.g,all,W,H),out={j:pass.j,W,H,people:all,who,g:g?.g||null,lines:g?.n||0,cam,pass,lost,from:all.findIndex(p=>p.tr===pass.from.tr)};
 if(!cam)return out;
 /* which way they attack: their opponents stand nearer the goal than they do, and a goalkeeper in the picture is at that goal */
 const ok=all.filter(p=>p.y1>cam.v[1]+1),X=p=>AI.ahead(cam,AI.foot(all[who],1),AI.foot(p,1),1),avg=l=>l.length?(l.reduce((s,p)=>s+X(p),0)/l.length+med(l.map(X)))/2:0,a=ok.filter(p=>p.team===mine),d=ok.filter(p=>p.team===1-mine&&!p.ref);
 out.order=a.length&&d.length?avg(d)-avg(a):0;
 const xs=ok.filter(p=>p.team>=0).map(X).sort((p,q)=>p-q),keeper=ok.filter(p=>p.gk);out.side=0;
 for(const k of keeper){const x=X(k);if(x>xs[xs.length-2])out.side=1;else if(x<xs[1])out.side=-1}
 if(!out.side){const odd=ok.filter(p=>p.team<0&&!p.ref).map(X);if(odd.some(x=>x>xs.at(-1)+4))out.side=.4;if(odd.some(x=>x<xs[0]-4))out.side-=.4}
 /* a pass worth checking goes forward, which settles it when the rest does not say much */
 const go1=pass.ball&&pass.ball[1]>cam.v[1]+1?AI.ahead(cam,pass.ball,AI.foot(all[who],1),1):0;
 /* a goalkeeper who is only in the picture earlier or later still shows where the goal is */
 if(Math.abs(out.side)<1&&xs.length>3){let g=0;for(const tr of people){if(tr.here||tr.at.size<4||tr.team>=0||tr.ref&&!tr.gk)continue;let k=null;for(const j of tr.at.keys())if(k===null||Math.abs(j-pass.j)<Math.abs(k-pass.j))k=j;const p=tr.at.get(k),q=carry(shots,k,pass.j,[(p.x0+p.x1)/2,p.y1]);if(!q||q[1]<cam.v[1]+1||Math.abs(shots[k].t-shots[pass.j].t)>4)continue;const x=AI.ahead(cam,AI.foot(all[who],1),q,1),v=(tr.gk?1:.4)*Math.min(1,tr.at.size/8);if(x>xs.at(-1)+2)g+=v;else if(x<xs[0]-2)g-=v}out.side=Math.max(-1,Math.min(1,out.side+g))}
 out.lean=out.order/4+out.side*1.6+Math.max(-.4,Math.min(.4,go1/12));out.mine=mine;out.ok=ok;out.b=pass.ball;return turn(out,out.lean)}
/* the roles and the sums, once it is known which way they attack */
function turn(out,lean){
 const{people:all,who,cam,mine,ok,b}=out;out.lean=lean;out.dir=lean>=0?1:-1;
 for(const p of all)p.role=p.ref?'out':p.team===mine?'att':p.team===1-mine?'def':p.gk?'gk':'out';
 const far=ok.filter(p=>p.role!=='att'&&!p.ref).sort((p,q)=>AI.ahead(cam,AI.foot(p,out.dir),AI.foot(q,out.dir),out.dir))[0];
 for(const p of all)if(p.role==='gk'&&p!==far)p.role='out';if(far&&far.team<0)far.role='gk';
 out.keeper=all.some(p=>p.role==='gk');
 out.ball=b?[b[0],b[1]]:null;
 out.call=AI.judge({people:all,who,ball:out.ball,dir:out.dir,cam,lines:out.lines,keeper:out.keeper});
 /* too little to go on */
 const xs=ok.filter(p=>p.role!=='out').map(p=>AI.ahead(cam,[0,out.H],[(p.x0+p.x1)/2,p.y1],1));
 /* no camera shows people spread over three quarters of the pitch: then the lines were read wrongly */
 out.why=out.call.need?'teams':Math.max(...xs)-Math.min(...xs)>74?'lines':Math.abs(out.lean)<.35?'way':ok.filter(p=>p.team>=0).length<5?'people':null;return out}
/* goalposts, flags and corners of lines can look a bit like a person. They never move and the finder is never sure of them */
function alive(shots,tr){
 if(tr.at.size<8)return true;const J=[...tr.at.keys()],b=J[J.length>>1],P=J.map(j=>{const p=tr.at.get(j);return carry(shots,j,b,[(p.x0+p.x1)/2,p.y1])}).filter(Boolean),h=tallOf(tr.at.get(b)),s=med([...tr.at.values()].map(p=>p.s)),wide=k=>{const l=P.map(p=>p[k]).sort((x,y)=>x-y);return(l[l.length*.9|0]-l[l.length*.1|0])/h},m=Math.max(wide(0),wide(1));
 return!(s<.42&&m<.5||s<.5&&m<.2&&J.length>15)}
/* watches everything and picks the pass that matters: the first one to an offside player, or else the one that came closest */
async function decide(shots,key,step=()=>{}){
 const people=follow(shots).filter(tr=>alive(shots,tr)),T=sides(people),tall=med(shots.flatMap(s=>s.people.map(tallOf)))||50,ball=path(shots,tall),P=passes(shots,people,ball,tr=>tr.team),J=P.touches.J||[];
 const good=P.passes.filter(p=>p.same!==false&&!p.to.tr.ref&&!p.from.tr.ref);
 for(const p of good){const e=J.find(e=>e.j===p.j);p.ball=e?.p}
 const out={people,T,ball,...P,looked:[]};good.sort((a,b)=>b.far-a.far);
 for(const[i,p]of good.slice(0,5).entries()){step(i/Math.min(5,good.length));const m=await moment(shots,people,T,p,key);if(m)out.looked.push(m)}
 /* both teams keep to their own goal for the whole clip, so all the passes together say it best */
 const w=out.looked.filter(m=>m.cam),all=w.reduce((s,m)=>s+(m.mine?-1:1)*Math.max(-3,Math.min(3,m.lean)),0);if(w.length>1)for(const m of w)turn(m,(m.mine?-1:1)*all);
 const l=out.looked.filter(m=>m.call&&!m.why).sort((a,b)=>a.j-b.j);
 out.best=l.find(m=>m.call.call==='off')||l.find(m=>m.call.call==='close')||l.sort((a,b)=>b.call.margin-a.call.margin)[0]||null;
 /* why there is no answer, and the picture that came closest to one */
 if(!out.best){const m=out.looked[0];out.near=m||null;out.why=people.filter(tr=>tr.at.size>4).length<6?'people':!T.pair?'teams':!good.length?'pass':!m?'teams':m.why||'lines'}
 return out}
/* adds one picture of the clip. tiny: 480 wide, pic: the size fit() asks for, both RGBA */
async function add(shots,t,tiny,pic,W,H){
 const g=small(tiny,W),last=shots.at(-1),s={t,g,m:last?moved(last.g,g,last.m||undefined):null,...await see(pic.data,pic.width,pic.height,W,H)},kx=pic.width/W,ky=pic.height/H;if(last)last.g=null;
 for(const p of s.people){const q={x0:p.x0*kx,x1:p.x1*kx,y0:p.y0*ky,y1:p.y1*ky};p.col=AI.shirt(pic,q)}
 s.people=s.people.filter(p=>AI.onPitch(pic,{x0:p.x0*kx,x1:p.x1*kx,y0:p.y0*ky,y1:p.y1*ky}));shots.push(s);return s}
return{small,add,moved,go,back,carry,load,fit,see,follow,place,path,touches,passes,sides,moment,decide,TALL}
})();
