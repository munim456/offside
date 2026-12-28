/* The footballers of the 3D rules: natural bodies that move the way real players were recorded.
   art/men-data.js holds three bodies (points, bone weights) and short recorded movements for 19 bones.
   A pose is one of: {clip:'run',t:seconds}, {mix:[pose,pose,0..1]}, or limb angles in degrees {z,lean,twist,L,R,AL,AR}. */
const Men=(()=>{
const PI=Math.PI,rad=d=>d*PI/180,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t;
/* ---------- small quaternion helpers on plain arrays: x, y, z, w ---------- */
const mul=(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]];
const inv=a=>[-a[0],-a[1],-a[2],a[3]],spin=(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)]};
const turn=(q,v)=>{const [x,y,z,w]=q,a=2*(y*v[2]-z*v[1]),b=2*(z*v[0]-x*v[2]),c=2*(x*v[1]-y*v[0]);return[v[0]+w*a+y*c-z*b,v[1]+w*b+z*a-x*c,v[2]+w*c+x*b-y*a]};
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
const align=(a,b)=>{a=unit(a);b=unit(b);const d=a[0]*b[0]+a[1]*b[1]+a[2]*b[2];if(d<-.9999)return[1,0,0,0];const q=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0],1+d],l=Math.hypot(...q);return q.map(v=>v/l)};
const lerpQ=(a,b,k)=>{const s=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3]<0?-1:1,q=[0,1,2,3].map(i=>a[i]*(1-k)+b[i]*k*s),l=Math.hypot(...q);return q.map(v=>v/l)};
let D,I,N,P,J,raw;const LOOK=['a','c','b'];
function read(){D=MEN;const s=atob(D.raw);raw=new Uint8Array(s.length);for(let i=0;i<s.length;i++)raw[i]=s.charCodeAt(i);D.raw='';N=D.names;P=D.parent;I=Object.fromEntries(N.map((n,i)=>[n,i]));J=D.looks.c.joints;
 for(const m of Object.values(D.moves)){m.q=new Int16Array(raw.buffer,D.cut+m.at,m.n*76);m.h=new Int16Array(raw.buffer,D.cut+m.at+m.n*152,m.n*3)}}
/* ---------- poses ---------- */
function clip(name,t){
 const m=D.moves[name];let f=t*30;if(m.step!==undefined&&!m.hit){f=(f%m.n+m.n)%m.n}else f=clamp(f,0,m.n-1.001);
 const i=Math.floor(f),j=m.hit?Math.min(i+1,m.n-1):(i+1)%m.n,k=f-i,q=[];for(let b=0;b<19;b++){const a=i*76+b*4,c=j*76+b*4;q.push(lerpQ([m.q[a]/32767,m.q[a+1]/32767,m.q[a+2]/32767,m.q[a+3]/32767],[m.q[c]/32767,m.q[c+1]/32767,m.q[c+2]/32767,m.q[c+3]/32767],k))}
 if(name==='idle'||name==='wait')for(const [b,a,z] of[['L',.055,.1],['R',-.055,-.1]]){q[I['thigh'+b]]=mul(spin(0,1,0,a),q[I['thigh'+b]]);q[I['foot'+b]]=mul(spin(0,0,1,z),mul(spin(0,1,0,-a),q[I['foot'+b]]))}
 return{q,h:[0,1,2].map(a=>mix(m.h[i*3+a],m.h[j*3+a],k)/8192)}}
/* where every joint is, and how it is turned, for one set of local turns */
function chain(q,joints=J){const w=[],p=[];for(let i=0;i<19;i++){const a=P[i];if(a<0){w.push(q[i]);p.push([0,0,0])}else{w.push(mul(w[a],q[i]));p.push(add(p[a],turn(w[a],sub(joints[i],joints[a]))))}}return{w,p}}
const ONE=[0,0,0,1];let DOWN;
function angles(o,time){
 /* limb angles as in the older drawings: swing forward, bend of the next joint, and how far out to the side */
 DOWN??=Object.fromEntries(['L','R'].flatMap(s=>[['arm','fore'],['fore','hand'],['thigh','shin'],['shin','foot']].map(([a,b])=>[a+s,align(sub(J[I[b+s]],J[I[a+s]]),[0,0,-1])])));
 const base=clip('idle',time),W=Array(19).fill(ONE),le=rad(o.lean||0),tw=spin(0,0,1,rad(o.twist||0)),swing=(p,q)=>mul(spin(1,0,0,rad(p)),spin(0,1,0,-rad(q))),b=chain(base.q).w;
 W[I.hips]=mul(spin(1,0,0,-le*.55),tw);for(const n of['spine','chest'])W[I[n]]=mul(mul(spin(1,0,0,-le*(n==='chest'?1.05:.8)),tw),lerpQ(ONE,b[I[n]],.6));W[I.neck]=mul(spin(1,0,0,-le*.7),lerpQ(ONE,b[I.neck],.7));W[I.head]=mul(spin(1,0,0,-le*.3),lerpQ(ONE,b[I.head],.7));
 for(const [s,k] of[['L',-1],['R',1]]){
  const [th,kn,ou]=o[s],[a,e,ao,eo]=o['A'+s],high=clamp((Math.abs(a)-60)/90+(Math.abs(ao)-60)/60,0,1);
  W[I['thigh'+s]]=mul(swing(th,k*ou),DOWN['thigh'+s]);W[I['shin'+s]]=mul(swing(th-kn,k*ou*.4),DOWN['shin'+s]);W[I['foot'+s]]=mul(spin(0,0,1,-k*.16),spin(1,0,0,rad(o.flat?0:(th-kn)*.75)));
  W[I['clav'+s]]=mul(W[I.chest],spin(0,1,0,-k*.6*high));{const A=swing(a,k*ao),F=swing(a+e,k*eo),ra=sub(J[I['fore'+s]],J[I['arm'+s]]),rf=sub(J[I['hand'+s]],J[I['fore'+s]]),wa=lerpQ(mul(A,DOWN['arm'+s]),align(ra,turn(A,[0,0,-1])),high);
   W[I['arm'+s]]=wa;W[I['fore'+s]]=lerpQ(mul(F,DOWN['fore'+s]),mul(align(turn(wa,rf),turn(F,[0,0,-1])),wa),high)}W[I['hand'+s]]=W[I['fore'+s]]}
 const q=W.map((w,i)=>P[i]<0?w:mul(inv(W[P[i]]),w));return{q,h:[0,0,lowest(q)+(o.z>.01?o.z:0)]}}
/* how high the hips are when the lowest part of the body just touches the grass */
function lowest(q){const {w,p}=chain(q);let z=9;const at=(n,v,r=0)=>{z=Math.min(z,add(p[I[n]],turn(w[I[n]],v))[2]-r)};for(const s of['L','R']){const f=J[I['foot'+s]][2];at('foot'+s,[0,.14,-f]);at('foot'+s,[0,-.06,-f]);at('shin'+s,[0,0,0],.06);at('hand'+s,[0,0,0],.05);at('arm'+s,[0,0,0],.07)}at('hips',[0,-.04,0],.13);at('head',[0,.02,.1],.12);return-z}
function pose(o,time){if(o.clip)return clip(o.clip,o.t);if(o.mix){const [a,b,k]=o.mix;if(k<=0)return pose(a,time);if(k>=1)return pose(b,time);return blend(pose(a,time),pose(b,time),k)}return angles(o,time)}
const blend=(a,b,k)=>({q:a.q.map((q,i)=>lerpQ(q,b.q[i],k)),h:a.h.map((v,i)=>mix(v,b.h[i],k))});
/* turns the head and a little of the neck and chest towards something, without breaking anybody's neck */
function lookAt(p,yaw,pitch=0){if(!yaw&&!pitch)return p;yaw=clamp(yaw,-1.15,1.15);const q=p.q.slice(),part=(n,k)=>{q[I[n]]=mul(spin(0,0,1,yaw*k),q[I[n]])};part('chest',.18);part('neck',.32);part('head',.42);q[I.head]=mul(q[I.head],spin(1,0,0,pitch));return{q,h:p.h}}
/* ---------- drawing: one shape per look, drawn once for everybody who has it ---------- */
const MAX=30,WIDE=19*3+7;
function make(T,S,env){
 if(!D)read();
 const load=(u,srgb)=>{const t=new T.TextureLoader().load(u,()=>env.wake?.());t.flipY=false;t.anisotropy=4;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};
 const cloth=load('art/cloth.webp',false);
 /* shirt numbers 1 to 32 */
 const nc=document.createElement('canvas');nc.width=1024;nc.height=512;{const x=nc.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,1024,512);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.font='700 118px "Arial Narrow","Roboto Condensed",Arial,sans-serif';for(let i=0;i<32;i++){x.save();x.translate(i%8*128+64,(i>>3)*128+68);x.scale(i>8?.82:1,1);x.fillText(i+1,0,0);x.restore()}}
 const num=new T.CanvasTexture(nc);num.flipY=false;num.anisotropy=4;
 const HEAD=`precision highp float;precision highp sampler2D;uniform sampler2D bones;attribute vec4 bi;attribute vec4 bw;attribute float zone;varying float vZone;varying vec3 vTint;varying vec3 vTrim;varying vec3 vRest;varying float vNum;varying vec3 vInk;mat4 skinM;
  vec4 tx(int i){return texelFetch(bones,ivec2(i,gl_InstanceID),0);}
  void readBones(){skinM=mat4(0.);for(int k=0;k<4;k++){int b=int(bi[k]+.5)*3;vec4 a=tx(b),c=tx(b+1),d=tx(b+2);skinM+=bw[k]*mat4(vec4(a.x,c.x,d.x,0.),vec4(a.y,c.y,d.y,0.),vec4(a.z,c.z,d.z,0.),vec4(a.w,c.w,d.w,1.));}}`;
 const vert=(s,full)=>{s.uniforms.bones={value:s._b};
  s.vertexShader=HEAD+'\n'+s.vertexShader.replace('#include <begin_vertex>',`${full?'':'readBones();'}vec3 transformed=(skinM*vec4(position,1.)).xyz;`);
  if(full)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',`readBones();vec3 objectNormal=normalize(mat3(skinM)*normal);
   vZone=zone;vRest=position;int z=int(zone+.5);vec4 own=tx(63);vNum=own.x;vTrim=tx(60).rgb;vInk=tx(61).rgb;
   vTint=z==4?tx(57).rgb:z==5?tx(58).rgb:z==6?tx(59).rgb:z==7?tx(62).rgb:z==8||z==10?vec3(own.y):vec3(own.z);if(z==1&&own.w>.5){vTint=tx(57).rgb*.9;vZone=6.;}if(z==2&&own.w>.5){vTint=vec3(.9);vZone=6.;}`);
  return s};
 const kinds=LOOK.map(k=>{
  const L=D.looks[k],n=L.n,g=new T.InstancedBufferGeometry,b=raw.buffer;let at=L.at;const ps=new Int16Array(b,at,n*3);at+=n*6;at+=-at&3;const nz=new Int8Array(b,at,n*4);at+=n*4;const uv=new Uint16Array(b,at,n*2);at+=n*4;const wi=new Uint8Array(b,at,n*4);at+=n*4;const ww=new Uint8Array(b,at,n*4);at+=n*4;const ix=new Uint16Array(b,at,L.t);
  const pf=Float32Array.from(ps,v=>v/8192),nf=new Float32Array(n*3),zf=new Float32Array(n);for(let i=0;i<n;i++){for(let j=0;j<3;j++)nf[i*3+j]=nz[i*4+j]/127;zf[i]=nz[i*4+3]}
  g.setAttribute('position',new T.BufferAttribute(pf,3));g.setAttribute('normal',new T.BufferAttribute(nf,3));g.setAttribute('uv',new T.BufferAttribute(uv,2,true));g.setAttribute('bi',new T.BufferAttribute(wi,4));g.setAttribute('bw',new T.BufferAttribute(ww,4,true));g.setAttribute('zone',new T.BufferAttribute(zf,1));g.setIndex(new T.BufferAttribute(ix,1));g.instanceCount=0;
  const data=new Float32Array(WIDE*MAX*4),bones=new T.DataTexture(data,WIDE,MAX,T.RGBAFormat,T.FloatType);bones.minFilter=bones.magFilter=T.NearestFilter;bones.needsUpdate=true;
  const m=new T.MeshStandardMaterial({map:load(`art/man-${k}.webp`,true),roughness:.7,alphaTest:.42,side:T.DoubleSide,envMapIntensity:env.power??1});
  m.onBeforeCompile=s=>{s._b=bones;vert(s,true);s.uniforms.cloth={value:cloth};s.uniforms.nums={value:num};
   s.fragmentShader='uniform sampler2D cloth;uniform sampler2D nums;varying float vZone;varying vec3 vTint;varying vec3 vTrim;varying vec3 vRest;varying float vNum;varying vec3 vInk;vec3 clothT;int zz;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`zz=int(vZone+.5);vec4 tex=texture2D(map,vMapUv);clothT=texture2D(cloth,vMapUv).rgb;
     if(zz<8&&zz!=0)tex.a=1.;if(zz==0||zz==9)tex.a=1.;diffuseColor.a*=tex.a;
     if(zz>=4&&zz<=7){float tr=smoothstep(.35,.65,clothT.b);if(zz==6)tr=step(.372,vRest.z)*step(vRest.z,.394)+step(.408,vRest.z)*step(vRest.z,.43);vec3 c=mix(vTint,vTrim,tr);
      if(zz==4&&vNum>.5){vec2 q=vRest.y<0.?vec2(vRest.x/.25+.5,(1.36-vRest.z)/.27):vec2(9.);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float k=vNum-1.;vec2 c0=vec2(mod(k,8.),floor(k/8.));float a=texture2D(nums,(c0+q)/vec2(8.,4.)).r;c=mix(c,vInk,smoothstep(.35,.65,a));}}
      diffuseColor.rgb*=c*tex.rgb;}else diffuseColor.rgb*=tex.rgb*vTint;`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=zz==7?.32:zz==9?.12:zz==8||zz==10?.62:zz<4?.52:.86;')
   .replace('#include <normal_fragment_maps>',`if(zz>=4&&zz<=5){vec3 nt=vec3((clothT.rg*2.-1.)*1.5,1.);vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 q1p=cross(q1,normal),q0p=cross(normal,q0);vec3 Tn=q1p*s0.x+q0p*s1.x,Bn=q1p*s0.y+q0p*s1.y;float dt=max(dot(Tn,Tn),dot(Bn,Bn)),sc=dt==0.?0.:inversesqrt(dt);normal=normalize(Tn*(nt.x*sc)-Bn*(nt.y*sc)+normal*nt.z);}`)
   /* light goes a little way into skin, so its shadows stay warm */
   .replace('#include <emissivemap_fragment>','if(zz<4)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.085,.03,.02);')};
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});dm.onBeforeCompile=s=>{s._b=bones;vert(s,false)};mesh.customDepthMaterial=dm;S.add(mesh);
  return{L,g,data,bones,mesh,n:0}});
 const lin={},tc=new T.Color,col=c=>lin[c]??=(tc.set(c),[tc.r,tc.g,tc.b]);
 return{
  start(){for(const k of kinds)k.n=0},
  /* puts one person in the world. Returns where the head and hands are. root is a three.js matrix */
  put(look,p,root,kit,o={}){
   const K=kinds[look%kinds.length],js=K.L.joints,{w,p:pl}=chain(p.q,js),e=root.elements,size=1.79/K.L.tall,tall=js[13][2]/J[13][2],hip=[p.h[0],p.h[1],p.h[2]*tall],out={size};
   const world=v=>{const [x,y,z]=v.map(a=>a*size);return[e[0]*x+e[4]*y+e[8]*z+e[12],e[1]*x+e[5]*y+e[9]*z+e[13],e[2]*x+e[6]*y+e[10]*z+e[14]]};
   const at=(n,v)=>world(add(hip,add(pl[I[n]],turn(w[I[n]],v))));
   out.head=at('head',[0,.02,.09]);if(o.parts)out.neck=at('head',[0,-.01,-.1]);for(const s of['L','R']){const d=unit(sub(js[I['hand'+s]],js[I['fore'+s]]));out[s]=at('hand'+s,d.map(v=>v*.09));if(o.parts)out['shin'+s]=[at('shin'+s,[0,0,0]),at('foot'+s,[0,0,0])]}
   if(o.hide||K.n>=MAX)return out;const r=K.n++*WIDE*4,F=K.data;
   for(let i=0;i<19;i++){const [x,y,z,s]=w[i],m=[1-2*(y*y+z*z),2*(x*y-z*s),2*(x*z+y*s),2*(x*y+z*s),1-2*(x*x+z*z),2*(y*z-x*s),2*(x*z-y*s),2*(y*z+x*s),1-2*(x*x+y*y)],t=sub(add(hip,pl[i]),[0,1,2].map(a=>m[a*3]*js[i][0]+m[a*3+1]*js[i][1]+m[a*3+2]*js[i][2]));
    for(let a=0;a<3;a++){const q=r+i*12+a*4;for(let c=0;c<3;c++)F[q+c]=(e[a]*m[c]+e[a+4]*m[3+c]+e[a+8]*m[6+c])*size;F[q+3]=(e[a]*t[0]+e[a+4]*t[1]+e[a+8]*t[2])*size+e[a+12]}}
   const put=(i,c,x=0)=>F.set([...c,x],r+i*4);put(57,col(kit.shirt));put(58,col(kit.shorts));put(59,col(kit.socks));put(60,col(kit.trim));put(61,col(kit.ink));put(62,col(kit.boots));F.set([o.num||0,o.hair??1,o.tone??1,kit.sleeves?1:0],r+63*4);
   return out},
  finish(){for(const k of kinds){k.g.instanceCount=k.n;k.mesh.visible=k.n>0;k.bones.needsUpdate=true}}}}
return{make,pose,blend,lookAt,moves:()=>D.moves,ready:()=>!!D}})();
