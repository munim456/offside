/* The rules in 3D: a small stadium that plays the steps in films.js and can be watched from six places.
   Everything is built here from simple shapes, so there is nothing extra to download but three.js itself.
   World axes: X across the pitch (0 is the middle), Y towards the far goal, Z up. A pitch place (x, y) is X = x - 34, Y = -y. */
const Sim=(()=>{
const {clamp,mix,ease,out,calm}=Art,PI=Math.PI,rad=d=>d*PI/180;
const SIZE=1.1,BALL=.16,LIFT=.4;
const ANGLES=[['tv',['TV view','টিভি ভিউ']],['top',['From above','ওপর থেকে']],['ref',['Referee','রেফারি']],['line',['On the line','লাইন বরাবর']],['goal',['Behind the goal','গোলের পেছন']],['eyes',['Player’s eyes','খেলোয়াড়ের চোখে']]];
/* ---------- loading three.js once ---------- */
let lib=null;
const load=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='vendor/three-0.188.0.js';s.onload=()=>ok();s.onerror=()=>{lib=null;no(Error('three'))};document.head.append(s)});
const able=()=>{try{const c=document.createElement('canvas');return!!c.getContext('webgl2')}catch{return false}};
/* ---------- body positions: thigh, shin and arm angles in degrees ---------- */
const STAND={z:-.015,lean:4,twist:0,L:[6,10,9],R:[-2,8,9],AL:[6,28,22,10],AR:[2,26,22,10]};
const P={stand:STAND,
ready:{z:-.1,lean:16,L:[34,46,17],R:[26,44,17],AL:[16,48,40,30],AR:[16,48,40,30]},
back:{z:-.13,lean:-14,twist:14,L:[8,14,6],R:[-52,62,8],AL:[40,20,62,50],AR:[-46,20,40,30]},
kick:{z:-.03,lean:-8,twist:-16,L:[-8,10,6],R:[62,8,4],AL:[38,24,58,44],AR:[-52,20,42,30]},
throw:{z:0,lean:-6,L:[12,14,8],R:[-22,16,8],AL:[196,-38,14,2],AR:[196,-38,14,2]},
thrown:{z:0,lean:12,L:[12,14,8],R:[-26,18,8],AL:[112,-10,10,2],AR:[112,-10,10,2]},
lift:{z:0,lean:10,L:[10,14,8],R:[-46,60,8],AL:[112,-10,10,2],AR:[112,-10,10,2]},
dive:{z:-.05,lean:6,L:[20,60,10],R:[-10,20,26],AL:[160,10,34,30],AR:[160,10,14,12]},
cheer:{z:.02,lean:-4,L:[8,12,10],R:[-6,10,10],AL:[168,14,34,20],AR:[168,14,34,20]},
wall:{z:0,lean:6,L:[3,5,4],R:[-2,5,4],AL:[26,52,2,-40],AR:[26,52,2,-40]},
hold:{z:-.02,lean:2,L:[6,8,10],R:[-4,8,10],AL:[46,62,10,-34],AR:[46,62,10,-34]},
slide:{z:-.5,lean:-48,L:[84,4,4],R:[48,70,18],AL:[-30,20,40,20],AR:[-50,20,40,20]},
fall:{z:-.22,lean:58,L:[-30,50,10],R:[20,70,12],AL:[120,20,30,20],AR:[130,10,34,20]},
down:{z:-.52,lean:-22,L:[82,10,8],R:[96,70,12],AL:[-38,10,24,10],AR:[60,40,20,-20]},
hand:{z:0,lean:2,L:[8,12,10],R:[-6,10,10],AL:[4,20,20,8],AR:[20,8,96,96]},
head:{z:.3,lean:20,L:[-24,40,8],R:[-10,60,8],AL:[30,50,60,40],AR:[-20,50,60,40]},
card:{z:0,lean:0,L:[4,6,7],R:[-3,6,7],AL:[4,20,16,6],AR:[168,8,10,4]},
adv:{z:0,lean:6,L:[14,16,8],R:[-14,16,8],AL:[78,8,20,10],AR:[78,8,20,10]},
side:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[6,2,92,90]},
whistle:{z:0,lean:2,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[74,96,34,-34]},
ear:{z:0,lean:2,L:[4,6,8],R:[-3,6,8],AL:[60,6,40,30],AR:[82,128,62,-20]},
tv:{z:0,lean:2,L:[4,6,8],R:[-3,6,8],AL:[76,10,18,6],AR:[76,10,18,6]},
board:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[166,10,14,-4],AR:[166,10,14,-4]},
up:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[172,4,8,2]},
flagside:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[88,4,8,2]}};
const KIND=n=>{n=n.replace('!','');const k=n.split('_')[1].replace(/\d+$/,'');return n.startsWith('as_')?{down:'stand',up:'up',side:'flagside'}[k]:{point:'side',yellow:'card',red:'card',none:'fall'}[k]||k};
function stride(t){const a=2*PI*t,leg=p=>{const s=Math.sin(p),sw=Math.max(0,Math.cos(p));return[12+46*s,18+88*sw**1.3+(s<0?12:0),3]},s=Math.sin(a);
 return{z:.03+.055*Math.abs(Math.cos(a)),lean:13,twist:-9*s,L:leg(a),R:leg(a+PI),AL:[-6-48*s,78,16,-12],AR:[-6+48*s,78,16,-12]}}
const KEYS=['L','R','AL','AR'];
function between(a,b,k){if(k>=1)return b;k=ease(k);const o={z:mix(a.z,b.z,k),lean:mix(a.lean,b.lean,k),twist:mix(a.twist||0,b.twist||0,k)};for(const n of KEYS)o[n]=a[n].map((v,i)=>mix(v,b[n][i],k));return o}
const KIT={us:['#fcc62b','#8f1230','#f8c01f','#fff5ef'],them:['#2145c4','#f4f1ee','#2145c4','#ff5a3c'],gk:['#f2549b','#3a1030','#f2549b','#fff5ef'],ref:['#23232b','#23232b','#23232b','#fff5ef']};
const SKIN=['#8a5233','#c98d67','#a86a45','#5f3a25','#e0ab85'],HAIR=['#1a0f0b','#3a1f12','#22140d'];
/* ---------- the stadium ---------- */
function build(cv){
 const T=THREE,R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const S=new T.Scene,cam=new T.PerspectiveCamera(40,1.4,.15,700);cam.up.set(0,0,1);S.fog=new T.Fog('#4d0a20',90,260);
 const hemi=new T.HemisphereLight('#ffe4da','#1d5a2c',1.25);hemi.position.set(0,0,1);S.add(hemi);
 const sun=new T.DirectionalLight('#fff3df',2.7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;S.add(sun,sun.target);
 const rim=new T.DirectionalLight('#ff9fb0',.7);rim.position.set(-40,60,30);S.add(rim);
 /* sky */
 const sky=new T.Mesh(new T.SphereGeometry(300,24,12),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){float k=clamp(p.z/220.,0.,1.);gl_FragColor=vec4(mix(vec3(.46,.07,.19),vec3(.09,.012,.04),sqrt(k)),1.);}'}));S.add(sky);
 /* grass: mown stripes with a little noise */
 const gc=document.createElement('canvas');gc.width=gc.height=512;const g=gc.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,512,512);
 for(let i=0;i<26000;i++){const v=205+Math.random()*50|0;g.fillStyle=`rgba(${v},${v},${v},.55)`;g.fillRect(Math.random()*512,Math.random()*512,1.2,2+Math.random()*5)}
 const gt=new T.CanvasTexture(gc);gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.colorSpace=T.SRGBColorSpace;gt.anisotropy=8;
 const flat=(pts,z,c)=>{const v=[],k=[];for(let i=0;i<pts.length;i+=4){const q=pts.slice(i,i+4);for(const j of[0,1,2,0,2,3])v.push(q[j][0],q[j][1],z)}const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(v,3));const n=v.length/3;b.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:n},()=>[0,0,1]).flat(),3));b.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:n},(_,i)=>[v[i*3]/7,v[i*3+1]/7]).flat(),2));return b};
 const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
 const A=[],B=[];for(let i=0;i<20;i++)(i%2?A:B).push(...rect(-34,-i*5.25-5.25,34,-i*5.25));
 A.push(...rect(-44,-117,44,-105),...rect(-44,0,44,12),...rect(-44,-105,-34,0),...rect(34,-105,44,0));
 for(const [q,c] of[[A,'#1f8a3e'],[B,'#167233']]){const m=new T.Mesh(flat(q,0),new T.MeshStandardMaterial({color:c,map:gt,roughness:.95}));m.receiveShadow=true;S.add(m)}
 /* the white lines, 12 cm wide */
 const L=[],w=.06,box=(x0,y0,x1,y1)=>{L.push(...rect(x0-w,y0-w,x1+w,y0+w),...rect(x0-w,y1-w,x1+w,y1+w),...rect(x0-w,y0,x0+w,y1),...rect(x1-w,y0,x1+w,y1))};
 const bow=(cx,cy,r,a,b,n=48)=>{for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n,f=(t,s)=>[cx+(r+s)*Math.cos(t),cy+(r+s)*Math.sin(t)];L.push(f(p,-w),f(p,w),f(q,w),f(q,-w))}};
 box(-34,-105,34,0);L.push(...rect(-34,-52.5-w,34,-52.5+w));bow(0,-52.5,9.15,0,2*PI,80);bow(0,-52.5,.11,0,2*PI,10);
 for(const s of[1,-1]){const y=d=>s>0?-d:-105+d,lo=(a,b)=>[Math.min(a,b),Math.max(a,b)],h=Math.asin(5.5/9.15);box(-20.16,...[lo(y(0),y(16.5))[0]],20.16,lo(y(0),y(16.5))[1]);box(-9.16,lo(y(0),y(5.5))[0],9.16,lo(y(0),y(5.5))[1]);bow(0,y(11),.11,0,2*PI,10);
  s>0?bow(0,-11,9.15,-PI+h,-h):bow(0,-94,9.15,h,PI-h);for(const x of[-34,34]){const a=x<0?(s>0?-PI/2:0):(s>0?PI:PI/2);bow(x,y(0),1,a,a+PI/2,12)}}
 const white=new T.Mesh(flat(L,.012),new T.MeshStandardMaterial({color:'#fff',roughness:.8,emissive:'#fff',emissiveIntensity:.18,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));white.receiveShadow=true;S.add(white);
 /* goals, nets and corner flags */
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...o}),post=M('#fff',{roughness:.25,emissive:'#fff',emissiveIntensity:.12}),netm=new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.42});
 const rod=(a,b,r,m)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),14),m);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;S.add(o);return o};
 for(const s of[1,-1]){const Y=d=>s>0?d:-105-d,x=3.72,h=2.5,D=2,E=1.1,N=[],l=(a,b)=>N.push(a[0],Y(a[1]),a[2],b[0],Y(b[1]),b[2]);
  rod([-x,Y(0),0],[-x,Y(0),h],.06,post);rod([x,Y(0),0],[x,Y(0),h],.06,post);rod([-x-.06,Y(0),h],[x+.06,Y(0),h],.06,post);for(const k of[-x,x]){rod([k,Y(E),h],[k,Y(D),0],.025,post);rod([k,Y(0),h],[k,Y(E),h],.025,post)}rod([-x,Y(D),0],[x,Y(D),0],.025,post);
  for(let i=0;i<=36;i++){const u=-x+2*x*i/36;l([u,D,0],[u,E,h]);l([u,E,h],[u,0,h])}
  for(let i=1;i<=12;i++){const z=h*i/12,d=D+(E-D)*i/12;l([-x,d,z],[x,d,z]);for(const k of[-x,x])l([k,0,z],[k,d,z])}
  for(let i=1;i<6;i++){const d=E*i/6;l([-x,d,h],[x,d,h]);for(const k of[-x,x])l([k,d,0],[k,d,h])}
  const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(N,3));S.add(new T.LineSegments(b,netm));
  for(const k of[-34,34]){rod([k,Y(0),0],[k,Y(0),1.5],.025,post);const f=new T.BufferGeometry;f.setAttribute('position',new T.Float32BufferAttribute([k,Y(0),1.5,k,Y(0),1.12,k+(k<0?.5:-.5),Y(0),1.31],3));f.computeVertexNormals();S.add(new T.Mesh(f,M('#f9c83a',{side:T.DoubleSide,emissive:'#f9c83a',emissiveIntensity:.35})))}}
 /* advertising boards, stands and the crowd */
 const word=(bg,ink)=>{const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,64);x.fillStyle=ink;x.font='800 46px "Anek Bangla",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('OFFSIDE',256,35);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map:t,color:'#d8d8d8'})};
 const red=word('#8a0f2b','#fff5ef'),gold=word('#f9c83a','#4a0a1b'),bg=new T.PlaneGeometry(7.6,.95);
 const board=(x,y,r,i)=>{const o=new T.Mesh(bg,i%4===2?gold:red);o.rotation.set(PI/2,r,0,'YXZ');o.rotation.set(PI/2,0,0);const h=new T.Group;h.add(o);h.rotation.z=r;h.position.set(x,y,.5);S.add(h)};
 for(let i=0;i<10;i++){board(-34.6+i*7.7,6.4,0,i);board(-34.6+i*7.7,-111.4,PI,i)}
 for(let i=0;i<14;i++){board(-39.5,-2-i*7.7,PI/2,i);board(39.5,-2-i*7.7,-PI/2,i)}
 const step=M('#3a0a18',{roughness:.95}),seats=[],rows=16;
 const terrace=(x,y,len,r)=>{const G=new T.Group;G.position.set(x,y,0);G.rotation.z=r;for(let i=0;i<rows;i++){const o=new T.Mesh(new T.BoxGeometry(len,1.05,1.1+i*.62),step);o.position.set(0,1+i*1.05,(1.1+i*.62)/2);G.add(o)}S.add(G);G.updateMatrixWorld();
  for(let i=0;i<rows;i++)for(let u=-len/2+.6;u<len/2-.4;u+=.98){if(Math.abs((u+len/2)%13-.6)<.7||Math.random()>.93)continue;seats.push([new T.Vector3(u+(Math.random()-.5)*.15,1+i*1.05,1.1+i*.62).applyMatrix4(G.matrixWorld),Math.random()])}};
 terrace(0,8,92,0);terrace(0,-113,92,PI);terrace(-41.5,-52.5,116,PI/2);terrace(41.5,-52.5,116,-PI/2);
 const body=new T.InstancedMesh(new T.IcosahedronGeometry(.3,1).scale(1,.85,1.5),new T.MeshLambertMaterial,seats.length),heads=new T.InstancedMesh(new T.IcosahedronGeometry(.17,1),new T.MeshLambertMaterial,seats.length);
 const m4=new T.Matrix4,col=new T.Color,shirts=['#7a1230','#a51b40','#f9c83a','#fff0e6','#5a0c22','#c9365a','#a51b40','#7a1230'];
 seats.forEach(([p,r],i)=>{m4.makeTranslation(p.x,p.y,p.z+.42);body.setMatrixAt(i,m4);body.setColorAt(i,col.set(shirts[r*97%8|0]));m4.makeTranslation(p.x,p.y,p.z+1.02);heads.setMatrixAt(i,m4);heads.setColorAt(i,col.set(SKIN[r*61%5|0]))});S.add(body,heads);
 const glow=document.createElement('canvas');glow.width=glow.height=128;{const x=glow.getContext('2d'),q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.18,'#fff3dccc');q.addColorStop(.5,'#ffd9b033');q.addColorStop(1,'#ffd9b000');x.fillStyle=q;x.fillRect(0,0,128,128)}
 const gm=new T.SpriteMaterial({map:new T.CanvasTexture(glow),blending:T.AdditiveBlending,depthWrite:false,transparent:true,fog:false}),lamp=new T.MeshBasicMaterial({color:'#fff8ea',fog:false}),pole=M('#2a0811');
 for(const [x,y] of[[-62,26],[62,26],[-62,-131],[62,-131]]){rod([x,y,0],[x,y,27],.5,pole).castShadow=false;const o=new T.Mesh(new T.BoxGeometry(7,1,4),lamp);o.position.set(x,y,28);o.lookAt(0,-52,8);S.add(o);const s=new T.Sprite(gm);s.scale.set(34,34,1);s.position.set(x*.97,y*.97,28);S.add(s)}
 /* ---------- people: every body part is one shape drawn many times ---------- */
 const join=list=>{const v=[],n=[];for(const g0 of list){const q=g0.index?g0.toNonIndexed():g0;v.push(...q.attributes.position.array);n.push(...q.attributes.normal.array)}const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setAttribute('normal',new T.Float32BufferAttribute(n,3));return b};
 const pill=(r1,r2,len,seg=14)=>{const p=[];for(let i=0;i<=5;i++){const t=i/5*PI/2;p.push(new T.Vector2(Math.max(1e-4,r1*Math.sin(t)),-r1*Math.cos(t)))}for(let i=0;i<=5;i++){const t=i/5*PI/2;p.push(new T.Vector2(Math.max(1e-4,r2*Math.cos(t)),len+r2*Math.sin(t)))}return new T.LatheGeometry(p,seg).rotateX(PI/2)};
 const egg=(a,b,c,x=0,y=0,z=0,s=20)=>new T.SphereGeometry(1,s,Math.round(s*.7)).scale(a,b,c).translate(x,y,z);
 const across=(r,l,z)=>pill(r,r,l,16).rotateY(PI/2).translate(-l/2,0,z);
 const hair=new T.SphereGeometry(1,26,18);{const p=hair.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const lim=.2+(y>0?.5:.95)*y;if(z<lim){const k=.86;x*=k;y*=k;z=Math.max(z,lim-.12)*k}p.setXYZ(i,x*.187,y*.194-.014,z*.2+.026)}hair.computeVertexNormals()}
 const part=(geo,o={})=>{const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.62,...o}),56);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.setColorAt(0,col.set('#fff'));m.castShadow=true;m.frustumCulled=false;S.add(m);return m};
 const G={
  torso:[part(join([egg(.235,.17,.24,0,0,.4),pill(.185,.215,.28).translate(0,0,.06),across(.115,.3,.47)])),1],hips:[part(join([egg(.205,.172,.15,0,0,-.02),egg(.19,.165,.12,0,0,.06)])),1],
  neck:[part(pill(.075,.078,.2)),1],head:[part(join([egg(.17,.178,.195,0,0,0,24),egg(.03,.04,.05,-.17,-.01,-.01,10),egg(.03,.04,.05,.17,-.01,-.01,10)]),{roughness:.5}),1],hair:[part(hair,{roughness:.75}),1],eyes:[part(join([egg(.02,.012,.029,-.062,.168,0,10),egg(.02,.012,.029,.062,.168,0,10)]),{roughness:.2}),1],
  leg:[part(pill(.124,.126,.21)),2],knee:[part(pill(.088,.076,.33)),2],shin:[part(pill(.077,.07,.31)),2],sock:[part(pill(.084,.068,.21)),2],boot:[part(pill(.074,.06,.165),{roughness:.3}),2],
  sleeve:[part(pill(.092,.097,.17)),2],arm:[part(pill(.062,.056,.235)),2],fore:[part(pill(.056,.047,.21)),2],hand:[part(egg(.056,.056,.064)),2]};
 const parts=Object.keys(G);
 const Zp=new T.Vector3(0,0,1),va=new T.Vector3,vd=new T.Vector3,qq=new T.Quaternion,one=new T.Vector3(1,1,1),mm=new T.Matrix4,root=new T.Matrix4;
 let used={};
 const set=(k,mat,c)=>{const m=G[k][0],i=used[k]=(used[k]??-1)+1;m.setMatrixAt(i,mm.multiplyMatrices(root,mat));m.setColorAt(i,col.set(c))};
 const seg=(k,a,b,c,s=1)=>{vd.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();qq.setFromUnitVectors(Zp,vd);set(k,new T.Matrix4().compose(va.set(...a),qq,one),c)};
 const limb=(o,l,p,q)=>{p=rad(p);q=rad(q);return[o[0]+l*Math.sin(q),o[1]+l*Math.cos(q)*Math.sin(p),o[2]-l*Math.cos(q)*Math.cos(p)]},lerp3=(a,b,k)=>a.map((v,i)=>mix(v,b[i],k)),add=(a,b,k)=>a.map((v,i)=>v+b[i]*k);
 /* puts one person in the world and returns where the head and hands are */
 function person(kit,pose,x,y,z,turn,roll,who,hide,grow=1){
  root.makeRotationZ(turn);if(roll)root.multiply(new T.Matrix4().makeRotationY(roll));{const k=SIZE*grow;root.scale(va.set(k,k,k))};root.setPosition(x,y,z);
  const C=KIT[kit==='as'?'ref':kit],skin=SKIN[who%5],hip=[0,0,.74+pose.z],le=rad(pose.lean),tw=rad(pose.twist||0),up=[0,Math.sin(le),Math.cos(le)],sx=[Math.cos(tw),Math.sin(tw),0],neck=add(hip,up,.56),head=[neck[0],neck[1]+Math.sin(le)*.12+.015,neck[2]+.24],out={};
  const world=p=>new T.Vector3(...p).applyMatrix4(root);
  if(!hide){
   const t=new T.Matrix4().makeRotationX(-le).multiply(new T.Matrix4().makeRotationZ(tw)).setPosition(...hip);set('torso',t,C[0]);set('hips',t,C[1]);
   seg('neck',add(neck,up,-.03),head,skin);const h=new T.Matrix4().makeRotationX(-le*.35).setPosition(...head);set('head',h,skin);set('hair',h,HAIR[who%3]);set('eyes',h,'#140a08')}
  for(const [s,k] of[[-1,'L'],[1,'R']]){
   const [th,sh,o]=pose[k],h=[hip[0]+s*.105,hip[1],hip[2]-.05],kn=limb(h,.33,th,s*o),an=limb(kn,.31,th-sh,s*o*.4);
   seg('leg',h,kn,C[1]);seg('knee',h,kn,skin);seg('shin',kn,an,skin);seg('sock',lerp3(kn,an,.32),an,C[2]);
   const fa=rad(th-sh)*.75,f=[s*.12,Math.cos(fa),Math.sin(fa)],b=add([an[0],an[1],an[2]-.047],f,-.03);seg('boot',b,add(b,f,.2),C[3]);
   const a=pose['A'+k],sj=add(add(hip,up,.47),sx,s*.2),el=limb(sj,.235,a[0],s*a[2]),wr=limb(el,.21,a[0]+a[1],s*a[3]);
   if(!hide){seg('sleeve',sj,el,C[0]);seg('arm',sj,el,skin);seg('fore',el,wr,skin);const d=lerp3(el,wr,1.16);set('hand',new T.Matrix4().makeTranslation(...d),kit==='gk'?'#fff5ef':skin)}
   out[k]=world(lerp3(el,wr,1.2))}
  out.head=world(head);out.up=pose;out.turn=turn;return out}
 /* ---------- ball ---------- */
 const ico=new T.IcosahedronGeometry(1,0).attributes.position,cs=[];for(let i=0;i<ico.count;i++){const v=new T.Vector3().fromBufferAttribute(ico,i).normalize();if(!cs.some(c=>c.distanceTo(v)<.1))cs.push(v)}
 const bgm=new T.IcosahedronGeometry(BALL,12),bp=bgm.attributes.position,bc=[],tv=new T.Vector3;for(let i=0;i<bp.count;i+=3){tv.set(0,0,0);for(let j=0;j<3;j++)tv.add(new T.Vector3().fromBufferAttribute(bp,i+j));tv.normalize();const d=Math.max(...cs.map(c=>c.dot(tv)))>.935;for(let j=0;j<3;j++)bc.push(...(d?[.24,.01,.04]:[1,.97,.94]))}bgm.setAttribute('color',new T.Float32BufferAttribute(bc,3));
 const ball=new T.Mesh(bgm,new T.MeshStandardMaterial({vertexColors:true,roughness:.3}));ball.castShadow=true;S.add(ball);
 /* ---------- things people hold, and the screen ---------- */
 const prop=(geo,m)=>{const o=new T.Mesh(geo,m);o.visible=false;o.castShadow=true;S.add(o);return o};
 const card=prop(new T.BoxGeometry(.2,.02,.28),M('#ffd21f',{emissive:'#ffd21f',emissiveIntensity:.35})),sign=prop(new T.BoxGeometry(.95,.08,.55),M('#17040a',{roughness:.3})),coin=prop(new T.CylinderGeometry(.16,.16,.03,28),M('#f9c83a',{metalness:.7,roughness:.25})),tele=prop(new T.BoxGeometry(1.7,.1,1),M('#17040a',{roughness:.3})),teleS=new T.Mesh(new T.PlaneGeometry(1.5,.84),new T.MeshBasicMaterial({color:'#3fb56b'}));teleS.rotation.set(PI/2,0,0);teleS.position.y=-.06;tele.add(teleS);const leg=new T.Mesh(new T.BoxGeometry(.08,.08,1.2),tele.material);leg.position.z=-1;tele.add(leg);
 const flags=[0,1,2].map(()=>{const f=new T.Group,s=new T.Mesh(new T.CylinderGeometry(.018,.018,.66,8).rotateX(PI/2).translate(0,0,.28),post),q=(z0,z1,c)=>{const p=new T.PlaneGeometry(.42,.18).rotateX(PI/2).translate(.21,0,(z0+z1)/2);return new T.Mesh(p,M(c,{side:T.DoubleSide,emissive:c,emissiveIntensity:.35}))};f.add(s,q(.4,.58,'#ffc928'),q(.22,.4,'#e31b38'));f.visible=false;S.add(f);return f});
 /* ---------- marks: all lines and coloured areas are one shape, filled again for every frame ---------- */
 const LIM=9000,mp=new Float32Array(LIM*3),mc=new Float32Array(LIM*4),mg=new T.BufferGeometry;mg.setAttribute('position',new T.BufferAttribute(mp,3).setUsage(T.DynamicDrawUsage));mg.setAttribute('color',new T.BufferAttribute(mc,4).setUsage(T.DynamicDrawUsage));
 const marks=new T.Mesh(mg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));marks.frustumCulled=false;marks.renderOrder=3;S.add(marks);
 let mn=0;const rgba={};const tint=c=>rgba[c]??=(col.set(c.slice(0,7)),[col.r,col.g,col.b,c.length>7?parseInt(c.slice(7),16)/255:1]);
 const quad=(a,b,c,d,color,al=1)=>{if(mn+6>LIM)return;const k=tint(color);for(const p of[a,b,c,a,c,d]){mp.set(p,mn*3);mc.set([k[0],k[1],k[2],k[3]*al],mn*4);mn++}};
 const G2=(x,y,z=.02)=>[x-34,-y,z];
 const D={quad,
  strip(p,q,width,color,al=1){const d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1;let n=[-(q[1]-p[1])/d*width/2,(q[0]-p[0])/d*width/2,0];if(Math.abs(q[2]-p[2])>d*.9)n=[width/2,0,0];quad([p[0]-n[0],p[1]-n[1],p[2]],[p[0]+n[0],p[1]+n[1],p[2]],[q[0]+n[0],q[1]+n[1],q[2]],[q[0]-n[0],q[1]-n[1],q[2]],color,al)},
  area(x0,y0,x1,y1,color,al){quad(G2(x0,y0),G2(x1,y0),G2(x1,y1),G2(x0,y1),color,al)},
  ring(x,y,r,wd,color,al=1,n=48,part=1){for(let i=0;i<n;i++){const a=i/n*2*PI*part,b=(i+1)/n*2*PI*part,f=(t,s)=>[x-34+(r+s)*Math.cos(t),-y+(r+s)*Math.sin(t),.022];quad(f(a,0),f(a,wd),f(b,wd),f(b,0),color,al)}},
  disc(x,y,r,color,al=1,n=40){for(let i=0;i<n;i+=1){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad([x-34,-y,.018],[x-34+r*Math.cos(a),-y+r*Math.sin(a),.018],[x-34+r*Math.cos(b),-y+r*Math.sin(b),.018],[x-34,-y,.018],color,al)}}};
 let sizeW=0,sizeH=0,sharp=1,pace=16,seen=0,counted=0;
 return{T,S,cam,R,ball,card,sign,coin,tele,flags,D,person,start(){used={};mn=0;card.visible=sign.visible=coin.visible=tele.visible=false;for(const f of flags)f.visible=false},
  crowd(t,joy){for(let i=0;i<heads.count;i++){if((i+(t*60|0))%3)continue;const [p,r]=seats[i],u=Math.max(0,Math.sin(t*(5+r*4)+r*40))*(.04+.32*joy*(.3+r));m4.makeTranslation(p.x,p.y,p.z+.42+u);body.setMatrixAt(i,m4);m4.makeTranslation(p.x,p.y,p.z+1.02+u);heads.setMatrixAt(i,m4)}body.instanceMatrix.needsUpdate=heads.instanceMatrix.needsUpdate=true},
  /* a phone that cannot keep up gets a slightly softer picture, not a slower one */
  draw(focus,w,h){
   for(const k of parts){const m=G[k][0],n=(used[k]??-1)+1;m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
   mg.setDrawRange(0,mn);mg.attributes.position.needsUpdate=mg.attributes.color.needsUpdate=true;
   const s=focus[2];sun.position.set(focus[0]-22,focus[1]-16,46);sun.target.position.set(focus[0],focus[1],0);const c=sun.shadow.camera;if(c.right!==s){c.left=c.bottom=-s;c.right=c.top=s;c.near=5;c.far=110;c.updateProjectionMatrix()}
   const now=performance.now(),gap=now-seen;seen=now;if(gap<250){pace=pace*.94+gap*.06;if(++counted>50&&pace>27&&sharp>.5){sharp*=.8;counted=0;pace=16;sizeW=0}}
   const d=Math.min(2,devicePixelRatio||1)*sharp;if(sizeW!==w||sizeH!==h){sizeW=w;sizeH=h;R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
   R.render(S,cam)}}}
/* ---------- playing a step ---------- */
const W=(x,y,z=0)=>[x-34,-y,z];
const ballKeys=s=>s.b3||s.b;
function ballAt(s,u){const k=ballKeys(s);if(!k)return null;const b=Film.where(k,u);return{...b,z:b.z*LIFT}}
/* People in the films stand a little away from the ball so that the drawings do not cover each other.
   In 3D they have to reach it, so everyone who plays the ball is moved next to it for the whole step. */
const PLAY=/back|kick|head|hand/;
function reach(s){
 return s._reach??=(s.a||[]).map(([kit,keys,o={}])=>{
  if(!ballKeys(s)||kit==='ref'||kit==='as'||o.stay)return[0,0];
  const play=(o.p||[]).find(q=>PLAY.test(q[1])),thrower=(o.p||[]).some(q=>/throw|lift|hold/.test(q[1]));if(thrower||kit==='gk'&&!play)return[0,0];
  let t=null,best=99;const len=s.d||6;
  if(play){const from=play[0];for(let u=Math.max(0,from-.7);u<from+.7;u+=.05){const b=ballAt(s,u),p=Film.where(keys,u),d=Math.hypot(b.x-p.x,b.y-p.y);const go=ballAt(s,u+.05);if(/hand|head/.test(play[1])?d<best:Math.hypot(go.x-b.x,go.y-b.y)>.05){t=u;best=d;if(!/hand|head/.test(play[1]))break}}if(t===null)t=from}
  else for(let u=0;u<len;u+=.05){const b=ballAt(s,u),p=Film.where(keys,u),d=Math.hypot(b.x-p.x,b.y-p.y);if(d<best-.01){best=d;t=u}}
  const b=ballAt(s,t),p=Film.where(keys,t),d=Math.hypot(b.x-p.x,b.y-p.y);if(d>(play?5:3.3))return[0,0];
  let vx=0,vy=0;const n=ballAt(s,t+.12);vx=n.x-b.x;vy=n.y-b.y;const v=Math.hypot(vx,vy);
  let x,y;if(play&&/hand/.test(play[1])){x=b.x+.8;y=b.y}else if(play&&/head/.test(play[1])){x=b.x-.25;y=b.y+.1}else if(play&&v>.03){vx/=v;vy/=v;const side=(p.x-b.x)*-vy+(p.y-b.y)*vx>0?1:-1;x=b.x-vx*.42-vy*.13*side;y=b.y-vy*.42+vx*.13*side}
  else{const q=d||1,far=Film.where(keys,0).go||best<1?.62:.8;x=b.x+(p.x-b.x)/q*far;y=b.y+(p.y-b.y)/q*far}
  return[x-p.x,y-p.y]})}
function cast(s,u){
 const move=reach(s),B=ballAt(s,u),len=s.d||6;
 const list=[...(s.a||[]).map((a,i)=>({kit:a[0],keys:a[1],o:a[2]||{},mv:move[i],i}))];
 return list.map(({kit,keys,o,mv,i})=>{
  const shown=(o.from===undefined||u>=o.from)&&(o.to===undefined||u<=o.to);
  const w=Film.where(keys,u);let p=null,prev=null;for(const q of o.p||[])if(q[0]<=u){prev=p;p=q}
  let x=w.x+mv[0],y=w.y+mv[1],z=0,roll=0;const forced=p?.[1].startsWith('!');
  const idle=kit==='gk'?P.ready:P.stand,kind=n=>n?(P[KIND(n)]||(/ready/.test(n)?P.ready:STAND)):idle;
  let pose=kind(p?.[1]);const run=w.go&&(!forced)&&!(kit==='gk'&&p);
  if(run)pose=stride(w.far/2.5);
  else{const since=u-Math.max(p?.[0]??-9,w.start??-9),old=(w.start??-9)>(p?.[0]??-9)?stride(w.far/2.5):kind(prev?.[1]);if(since<.2&&since>=0)pose=between({twist:0,...old},{twist:0,...pose},since/.2)}
  if(pose.twist===undefined)pose={...pose,twist:0};
  /* look where you run, where you kick, or at the ball */
  let dx=0,dy=-1;const face=B||{x:34,y:kit==='gk'?30:12};
  if(run||forced&&w.go)[dx,dy]=[w.dx,w.dy];
  else if(p&&/kick|back/.test(p[1])&&B){const t=p[0]+(/back/.test(p[1])?.4:.12),b=ballAt(s,t+.25),a=ballAt(s,t);dx=b.x-a.x;dy=b.y-a.y;if(Math.hypot(dx,dy)<.1)[dx,dy]=[face.x-x,face.y-y]}
  else if(p&&/throw|lift|as_side|as_up/.test(p[1]))[dx,dy]=[1,0];
  else if(p&&/slide/.test(p[1])){const a=Film.where(keys,p[0]+.05);[dx,dy]=a.go?[a.dx,a.dy]:[face.x-x,face.y-y]}
  else if(kit==='as')[dx,dy]=[1,0];
  else if(o.look)[dx,dy]=[o.look[0]-x,o.look[1]-y];
  else if(p&&/wall/.test(p[1])&&B){const b=ballAt(s,0);dx=b.x-x;dy=b.y-y}
  else[dx,dy]=[face.x-x,face.y-y];
  if(Math.hypot(dx,dy)<.05)[dx,dy]=kit==='us'?[0,-1]:[0,1];
  if(o.hop&&u>o.hop)z=Math.sin(PI*clamp((u-o.hop)/.6))*.42;
  if(p&&/head/.test(p[1])&&!run)z=Math.sin(PI*clamp((u-p[0]+.1)/.55))*.35;
  if(p&&/cheer/.test(p[1])&&!run)z=Math.max(0,Math.sin((u-p[0])*6))*.28*(u-p[0]<2.4);
  if(p&&/dive/.test(p[1])){const t=clamp((u-p[0])/.62),b=ballAt(s,Math.min(len,p[0]+1.1)),far=clamp(Math.abs(b.x-x)-.7,.3,2.7)*Math.sign(b.x-x||1);x+=far*ease(t);roll=-Math.sign(far)*1.25*ease(clamp(t*1.5));z=Math.sin(PI*t)*.75+.16*t;[dx,dy]=[0,1]}
  return{kit,i,x,y,z,pose,turn:Math.atan2(-dx,-dy),roll,shown,name:p?.[1].replace('!','')||'',o,run}})}
/* the part of the pitch a step uses, so that the TV and top views always hold everybody */
function room(s){
 if(s._room)return s._room;const len=s.d||6,X=[],Y=[],Q=s._pts=[];
 for(let u=0;u<=len;u+=len/12){for(const p of cast(s,u))if(p.shown){if(p.kit!=='as'||p.o.p)Q.push([p.x,p.y,u]);if((p.kit!=='gk'||p.y<9)&&p.kit!=='as'&&!(p.kit==='ref'&&p.x<-1)){X.push(p.x);Y.push(p.y)}}const b=ballAt(s,u);if(b){X.push(b.x);Y.push(Math.max(b.y,-2));Q.push([b.x,Math.max(b.y,-2),u])}}
 for(const m of s.m||[]){if(m[0]==='area'){X.push(m[1],m[3]);Y.push(m[2],m[4])}if(m[0]==='circle'){X.push(m[1]-m[3],m[1]+m[3]);Y.push(m[2]-m[3],m[2]+m[3])}if(m[0]==='screen'){X.push(m[1]);Y.push(m[2])}}
 if(s.m)for(const m of s.m){if(m[0]==='area')Q.push([m[1],m[2]],[m[3],m[4]],[m[1],m[4]],[m[3],m[2]]);if(m[0]==='circle')for(const k of[-1,1])Q.push([m[1]+k*m[3],m[2]],[m[1],m[2]+k*m[3]]);if(m[0]==='screen')Q.push([m[1],m[2]]);if(m[0]==='dist')Q.push(m[1],m[2])}
 if(s.v==='wide'&&!s.z){Q.length=0;Q.push([0,0],[68,0],[4,92],[64,92]);return s._room=[34,52.5,46,46]}
 const f=s.z||[34,18];if(!X.length){X.push(f[0]);Y.push(f[1])}const a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y);
 return s._room=[(a+b)/2,(c+d)/2,Math.max(3.2,(b-a)/2),Math.max(3.2,(d-c)/2)]}
/* ---------- where the camera stands ---------- */
function view(name,s,u,people,B,shape){
 const [cx,cy,rx,ry]=room(s),fat=clamp(1.42/shape,1,1.5);
 const wide=s.v==='wide',f=s.z||(wide?[34,52.5,1]:[34,18,1]);
 const tele=(s.m||[]).find(m=>m[0]==='screen'),near=B||(tele?{x:tele[1],y:tele[2],z:1}:{x:f[0],y:f[1],z:0}),aim=[mix(cx,near.x,.12),mix(cy,near.y,.12)],line=(s.m||[]).find(m=>m[0]==='line');
 const ref=people.find(p=>p.kit==='ref'&&p.shown),eye=people.find(p=>p.kit==='us'&&p.o.ring)||people.find(p=>p.kit==='us')||people.find(p=>p.kit!=='ref'&&p.kit!=='as');
 if(s.close)switch(name){case'top':return{at:W(cx,cy+1.2,9),to:W(cx,cy,.6),fov:40};case'ref':return{at:W(cx+3.4,cy+4,1.95),to:W(cx,cy,1),fov:40};case'line':return{at:W(cx-5.4,cy,1.3),to:W(cx,cy,1),fov:32};case'goal':return{at:W(cx,cy-5.6,1.5),to:W(cx,cy,1),fov:32};case'eyes':return{at:W(cx+.7,cy+2.7,1.7),to:W(cx,cy,.95),fov:44}}
 if(name==='top'){const h=Math.max(ry+2.2,(rx+2.4)*fat/1.42)*2.72+2;return{at:W(aim[0],aim[1]+.02,h),to:W(aim[0],aim[1],0),fov:40}}
 if(s.o2)switch(name){case'ref':return{at:W(56,70,2.3),to:W(30,47,.6),fov:50};case'line':return{at:W(-4.6,52.5,3.2),to:W(34,52.5,.4),fov:40};case'goal':return{at:W(34,-6,5),to:W(34,40,0),fov:40};case'eyes':return{at:W(24,72,1.8),to:W(36,40,.9),fov:54}}
 if(!people.length)switch(name){case'ref':return{at:W(cx+rx*.5+3,cy+ry+9,1.95),to:W(cx,cy-ry*.3,.6),fov:46};case'eyes':return{at:W(cx-1,cy+ry+3,1.75),to:W(cx,Math.min(cy,2),.8),fov:54}}
 if(name==='ref'){const at=ref?[ref.x,ref.y]:[aim[0]+(aim[0]>34?-11:11),aim[1]+9];return frameUp(W(...at,1.95),people,ref,near,shape,B,24)}
 if(name==='line'&&s.along)return s.along==='touch'?{at:W(-.02,near.y+7.5,1.5),to:W(-.02,near.y,.2),fov:34}:{at:W(30.7,-.02,1.35),to:W(34,Math.min(-.02,near.y*.6),.15),fov:44};
 if(name==='line'){const y=line?line[1]:near.y,shut=people.some(p=>p.shown&&p.x<5&&Math.abs(p.y-y)<1.6),at=W(-4.6,y+.01,shut?3.5:1.85);return line?{at,to:W(34,y,.5),fov:22}:frameUp(at,people,null,near,shape,B,14)}
 if(name==='goal')return wide?{at:W(34,-7,6),to:W(aim[0],aim[1],0),fov:clamp(1500/(aim[1]+20),18,40)}:frameUp(W(mix(34,aim[0],.25),-5.6,4.3),people,null,near,shape,B,24);
 if(name==='eyes'&&eye){const d=Math.hypot(near.x-eye.x,near.y-eye.y),g=eye.kit==='gk'?[eye.x,eye.y+14]:d<1.2||eye.run?[mix(eye.x,34,.6),Math.min(eye.y-7,2)]:[near.x,near.y],q=Math.hypot(g[0]-eye.x,g[1]-eye.y)||1,ux=(g[0]-eye.x)/q,uy=(g[1]-eye.y)/q,close=people.some(p=>p!==eye&&p.shown&&Math.hypot(p.x-eye.x,p.y-eye.y)<2.2);
  /* with somebody right in front, the camera looks over the shoulder instead */
  const b=close?-2.6:.22,far=clamp(q,4,30);return{at:W(eye.x+ux*b,eye.y+uy*b,(close?2.5:1.75)+Math.min(eye.z,.4)),to:W(eye.x+ux*far,eye.y+uy*far,close?.5:clamp((B?.z||0)+.4,.5,2.4)),fov:58,hide:close?undefined:eye.i}}
 const [at,to]=follow(s,shape,(cx<14?.3:-.3)*(wide?0:1),u),lean=s.close?0:.05,k=[(near.x-cx)*lean,(near.y-cy)*lean];return{at:[at[0]+k[0],at[1]-k[1],at[2]],to:[to[0]+k[0],to[1]-k[1],to[2]],fov:36}}
/* a camera that stands at ground level turns and zooms until the people near the ball fill the picture */
function frameUp(at,people,skip,near,shape,B,least){
 const all=people.filter(p=>p.shown&&p!==skip).map(p=>[p.x-34,-p.y,Math.hypot(p.x-near.x,p.y-near.y),1]).sort((a,b)=>a[2]-b[2]),pts=all.filter((p,i)=>i<2||p[2]<12);if(B)pts.push([B.x-34,-B.y,0,0]);
 /* nearest first, and stop before the picture would have to be too wide */
 pts.sort((a,b)=>a[2]-b[2]);const P2=[];let mn=0,mx=0,a0=null;for(const p of pts){const x=p[0]-at[0],y=p[1]-at[1];if(Math.hypot(x,y)<1.5)continue;const t=Math.atan2(y,x);if(a0===null){a0=t;P2.push(p);continue}const e=Math.atan2(Math.sin(t-a0),Math.cos(t-a0));if(Math.max(mx,e)-Math.min(mn,e)>1.25)continue;mn=Math.min(mn,e);mx=Math.max(mx,e);P2.push(p)}
 if(!P2.length)return{at,to:W(near.x,near.y,.9),fov:46,hide:skip?.i};
 let sx=0,sy=0;for(const p of P2){const l=Math.hypot(p[0]-at[0],p[1]-at[1]);sx+=(p[0]-at[0])/l;sy+=(p[1]-at[1])/l}const mid=Math.atan2(sy,sx);let l=9,r=-9,d0=99,sum=0;
 for(const p of P2){const x=p[0]-at[0],y=p[1]-at[1],d=Math.hypot(x,y);let a=Math.atan2(y,x)-mid;a=Math.atan2(Math.sin(a),Math.cos(a));const m=.9/d;l=Math.min(l,a-m);r=Math.max(r,a+m);if(p[3])d0=Math.min(d0,d);sum+=d}
 const a=mid+(l+r)/2,d=sum/P2.length,wideA=clamp((r-l)*1.12,.1,1.75),fov=clamp(Math.max(2*Math.atan(Math.tan(wideA/2)/shape),3/d0)*180/PI,least,56);
 return{at,to:[at[0]+Math.cos(a)*d,at[1]+Math.sin(a)*d,Math.min(1.15+(B?.z||0)*.3,2)],fov,hide:skip?.i}}
/* the TV camera stands as close as it can while everybody in the step stays in the picture */
function follow(s,shape,side,u){const t=(s.d||6)/12,k=clamp(u/t,0,11.99),i=Math.floor(k),a=fit(s,shape,side,i),b=fit(s,shape,side,i+1);return a.map((p,n)=>p.map((v,j)=>mix(v,b[n][j],k-i)))}
function fit(s,shape,side,step){
 const gap=(s.d||6)/12,from=(step-1.5)*gap,till=(step+3.5)*gap,key=Math.round(shape*20)*100+step;s._fit??={};if(s._fit[key])return s._fit[key];
 const n=a=>{const l=Math.hypot(...a);return a.map(v=>v/l)},x3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
 const back=n([side,-.84,s.close?.22:.5]),right=n(x3([0,0,1],back)),up=x3(back,right),tall=s.close?1.95:s.v==='wide'&&!s.z?4:2.7,P3=(s._pts.length?s._pts.filter(p=>p[2]===undefined||p[2]>=from&&p[2]<=till):[[s.z?.[0]??34,s.z?.[1]??18]]).flatMap(p=>[W(p[0]-.7,p[1],0),W(p[0]+.7,p[1],0),W(p[0]-.7,p[1],tall),W(p[0]+.7,p[1],tall)]);
 const tv=Math.tan(18*PI/180),th=tv*shape,least=s.close?6:12;let to=[0,1,2].map(i=>P3.reduce((a,p)=>a+p[i],0)/P3.length),d=60;
 for(let i=0;i<30;i++){let l=9,r=-9,b=9,t=-9;for(const p of P3){const q=p.map((v,i)=>v-to[i]),z=Math.max(1,d-dot(q,back)),X=dot(q,right)/z/th,Y=dot(q,up)/z/tv;l=Math.min(l,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)}
  const mx=(l+r)/2*th*d,my=((b+t)/2-(s.close?0:-.06))*tv*d;to=to.map((v,i)=>v+(right[i]*mx+up[i]*my)*.8);d=Math.max(least,d*mix(1,Math.max((r-l)/1.82,(t-b)/1.6),.7))}
 return s._fit[key]=[to.map((v,i)=>v+back[i]*d),to]}
/* ---------- one stadium for the whole app: it moves to whichever page needs it ---------- */
let made=null;
async function get(){await load();return made??=open(Object.assign(document.createElement('canvas'),{className:'gl'}))}
function open(cv){
 const E=build(cv),{T,D}=E;let now=null,last=null,grow=1,angle='tv',lastT=0;const look={yaw:0,pitch:0};
 const v=new T.Vector3,put=p=>{v.set(...p).project(E.cam);return v.z>1||v.z<-1?null:[(v.x+1)/2,(1-v.y)/2]};
 const joyful=s=>s._joy??=((s.m||[]).find(m=>m[0]==='tag'&&/^(Goal|Winner)/.test(m[1][0]))||[])[5];
 function frame(note,s,u,dt,w,h,Tx,N){
  E.start();const B=ballAt(s,u),people=cast(s,u),V=view(angle,s,u,people,B,w/h);
  /* the camera glides to its new place */
  const c=calm()||!now||dt===0&&!last?1:1-Math.exp(-dt*(last&&last.angle!==angle||last?.s!==s?5.5:7));last={angle,s};
  if(!now||c===1)now={at:[...V.at],to:[...V.to],fov:V.fov};else{now.at=now.at.map((a,i)=>mix(a,V.at[i],c));now.to=now.to.map((a,i)=>mix(a,V.to[i],c));now.fov=mix(now.fov,V.fov,c)}
  const cam=E.cam,inside=Math.hypot(now.at[0]-V.at[0],now.at[1]-V.at[1],now.at[2]-V.at[2])<1.2;
  /* dragging looks around */
  let at=now.at,to=now.to;if(look.yaw||look.pitch){const own=/ref|eyes|line/.test(angle),o=own?at:to,q=own?to:at,r=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],L=Math.hypot(...r),yaw=Math.atan2(r[1],r[0])+look.yaw,pit=clamp(Math.asin(r[2]/L)+look.pitch*(own?-1:1),own?-1.2:.04,1.5),n=[o[0]+Math.cos(yaw)*Math.cos(pit)*L,o[1]+Math.sin(yaw)*Math.cos(pit)*L,o[2]+Math.sin(pit)*L];if(own)to=n;else at=n}
  cam.position.set(...at);cam.up.set(0,angle==='top'?1:0,angle==='top'?0:1);cam.lookAt(...to);const fv=now.fov;if(Math.abs(cam.fov-fv)>.01){cam.fov=fv;cam.updateProjectionMatrix()}
  /* people and ball are drawn larger when the camera is far away, so they stay easy to see */
  grow=mix(grow,s.close?1:/tv|top/.test(angle)?clamp(Math.hypot(V.at[0]-V.to[0],V.at[1]-V.to[1],V.at[2]-V.to[2])/(angle==='top'?17:20),1.2,2.7):1,c);const big=grow;
  const heads=[];let hold=null,fl=0;
  if(s.o2)Film.squad(s.o2,u).forEach((p,i)=>{const face=[34-p.x,52.5-p.y];if(p.a>0)E.person(p.kit,p.go?stride(u*1.5+i*.37):{...STAND},p.x-34,-p.y,0,p.go?Math.atan2(-p.go[0],-p.go[1]):Math.atan2(-face[0],-face[1]),0,i+(p.kit==='them'?3:0),false,big)});
  for(const p of people){
   if(!p.shown)continue;const hide=V.hide===p.i&&inside;
   if(p.o.ring&&!hide){const t=calm()?0:u*.9%1;D.ring(p.x,p.y,.62,.09,'#ffffff');if(!calm())D.ring(p.x,p.y,.62+t*.5,.06,'#ffffff',1-t)}
   const q=E.person(p.kit,p.pose,p.x-34,-p.y,p.z,p.turn,p.roll,p.i*3+(p.kit==='them'?1:0),hide,big);p.head=q.head;heads.push(p);
   const n=p.name;
   if(!hide&&/yellow|red$/.test(n)){E.card.visible=true;E.card.position.copy(q.R).add(v.set(0,0,.17));E.card.rotation.set(0,0,p.turn);const c1=/yellow/.test(n)?'#ffd21f':'#e8142c';E.card.material.color.set(c1);E.card.material.emissive.set(c1)}
   if(!hide&&/board/.test(n)){E.sign.visible=true;E.sign.position.copy(q.L).add(q.R).multiplyScalar(.5);E.sign.position.z+=.26;E.sign.rotation.set(0,0,p.turn)}
   if(p.kit==='as'&&!p.run){const f=E.flags[fl++%3];f.visible=true;f.position.copy(p.pose===STAND?q.R:q.R);const up=/up/.test(n),side=/side/.test(n);f.rotation.set(up?0:side?0:0,up?0:side?PI/2:PI*.82,0)}
   if(/throw90|lift|hold/.test(n)&&!p.run)hold=[(q.L.x+q.R.x)/2,(q.L.y+q.R.y)/2,(q.L.z+q.R.z)/2,/hold/.test(n)?p.turn:null]}
  /* the ball, in someone's hands or on the grass */
  if(B||hold){let bx,by,bz;if(hold&&(!B||B.z>2.3)){[bx,by,bz]=hold;if(hold[3]!==null){bx-=Math.sin(hold[3])*.1;by+=Math.cos(hold[3])*.1}}else{bx=B.x-34;by=-B.y;bz=B.z+BALL*big}
   E.ball.scale.setScalar(big);
   E.ball.visible=true;E.ball.position.set(bx,by,bz);if(B){const a=Math.atan2(-(B.dy||-1),B.dx||0);E.ball.rotation.set(0,0,0);v.set(-Math.sin(a),Math.cos(a),0);E.ball.quaternion.setFromAxisAngle(v,(B.far||0)/(BALL*2.2))}
   /* a trail shows where the ball has been */
   if(B&&B.go&&!calm())for(let i=0;i<14;i++){const a=ballAt(s,u-i*.028),b=ballAt(s,u-(i+1)*.028);if(u-(i+1)*.028<0||Math.hypot(a.x-b.x,a.y-b.y)>3)break;D.strip(W(a.x,a.y,a.z+BALL),W(b.x,b.y,b.z+BALL),.17*(1-i/14),'#ffffff',.5*(1-i/14))}
  }else E.ball.visible=false;
  const thick=angle==='top'||s.v==='wide'&&angle==='tv'?2.2:1;
  for(const m of s.m||[]){const [k,...a]=m;
   if(k==='area'){const q=clamp((u-a[5])/.5);if(q)D.area(a[0],a[1],a[2],a[3],a[4],q)}
   if(k==='zone'){const q=clamp((u-a[1])/.4);if(q)D.area(0,0,68,a[0],'#b3082f8c',q)}
   if(k==='line'){const q=out(clamp((u-a[1])/.6)),y=a[0];if(q){D.strip(W(34-34*q,y,.03),W(34+34*q,y,.03),.13*thick,'#ff2d1e');D.quad(W(34-34*q,y,0),W(34+34*q,y,0),W(34+34*q,y,2.3),W(34-34*q,y,2.3),'#ff3a2b',.2)}}
   if(k==='path'){const q=clamp((u-a[1])/a[2]);if(!q)continue;const Q=a[0],L=Q.slice(1).map((p,i)=>Math.hypot(p[0]-Q[i][0],p[1]-Q[i][1]));let left=L.reduce((x,n)=>x+n,0)*q;for(let i=0;i<L.length&&left>0;i++){const t=Math.min(1,left/L[i]);D.strip(W(...Q[i],.03),W(mix(Q[i][0],Q[i+1][0],t),mix(Q[i][1],Q[i+1][1],t),.03),.16*thick,'#f9c83a');left-=L[i]}}
   if(k==='circle'){const q=out(clamp((u-a[3])/.7));if(q){D.ring(a[0],a[1],a[2],.12*thick,'#f9c83a',1,64,q);if(q===1)D.disc(a[0],a[1],a[2],'#f9c83a',.2)}}
   if(k==='dist'){const q=out(clamp((u-a[3])/.6)),p=[...a[0]],r=[...a[1]];if(p[2]!==undefined||r[2]!==undefined){p[2]=(p[2]||0)*.46;r[2]=(r[2]||0)*.46}if(q)D.strip(W(p[0],p[1],(p[2]||0)+.04),W(mix(p[0],r[0],q),mix(p[1],r[1],q),mix(p[2]||0,r[2]||0,q)+.04),.1*thick,'#ffffff')}
   if(k==='screen'){E.tele.visible=true;E.tele.position.set(a[0]-34,-a[1],1.7);E.tele.rotation.set(0,0,PI/2)}
   if(k==='coin'&&u>a[2]){const q=clamp((u-a[2])/1.8);E.coin.visible=true;E.coin.scale.setScalar(big*1.6);E.coin.position.set(a[0]-34,-a[1]-.55,1.15+7*q*(1-q));E.coin.rotation.set(PI/2+(q<1?q*40:0),0,0)}}
  const j=joyful(s),joy=j===undefined?0:clamp((u-j)/.5);if(!calm()&&(joy||(lastT+=1)%2===0))E.crowd(u,joy);
  const wideShadow=s.v==='wide'?(s.z?26:46):24;E.draw([now.to[0],now.to[1],wideShadow],w,h);
  /* names over heads, distances and counters go on the flat canvas on top */
  const g=note.getContext('2d'),dp=Math.min(3,devicePixelRatio||1);if(note.width!==Math.round(w*dp)||note.height!==Math.round(h*dp)){note.width=Math.round(w*dp);note.height=Math.round(h*dp)}g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);
  const boxes=[],at2=(p,up=0)=>{const q=put(p);return q&&[q[0]*w,q[1]*h-up]};
  for(const m of s.m||[]){const [k,...a]=m;
   if(k==='tag'&&u>=a[4]&&!(a[5]<u)){
    const near=heads.filter(p=>!(V.hide===p.i&&inside)).map(p=>[Math.min(Math.hypot(p.x-a[1],(p.y-9-a[2])*.8),Math.hypot(p.x-a[1],p.y-a[2]))-(p.o.ring?3:0),p]).sort((x,y)=>x[0]-y[0])[0];let p;
    if(m[6]==='ball'&&B)p=at2(W(B.x,B.y,B.z+.5),20);else if(near&&near[0]<9)p=at2([near[1].head.x,near[1].head.y,near[1].head.z+.35],24);else p=at2(W(a[1],a[2],.3),0);
    p??=[w/2,h*.16];boxes.push([Tx(a[0]),p[0],p[1],a[3],clamp((u-a[4])/.3)])}
   if(k==='dist'&&u>a[3]+.3){const z=((a[0][2]||0)+(a[1][2]||0))/2*.46,p=at2(W((a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,z+.05),0);if(p)boxes.push([N(a[2]).replace(/ m$/,Tx([' m',' মি.'])),p[0],p[1],'plain',clamp((u-a[3]-.3)/.3)])}
   if(k==='part'&&u>a[4]){const q=clamp((u-a[4])/.35),A=at2(W(a[1],a[2],a[3]*big*1.1));if(A){const side=a[5]||1,B2=[clamp(A[0]+side*w*.24,w*.16,w*.84),A[1]-h*.02];const b=[Tx(a[0]),...B2,'plain',q];b.pin=A;boxes.push(b)}}
   if(k==='mins'){const q=clamp((u-a[2])/(a[3]-a[2]));Film.dial(g,w-clamp(w/10,40,64),clamp(w/10,40,64),clamp(w/12,30,52),mix(a[0],a[1],q)/a[4],N(Math.floor(mix(a[0],a[1],q)))+(q===1&&a[5]?Tx(a[5]):''),'#f9c83a')}
   if(k==='pips')Film.pips(g,w,h,a[0],u,N);
   if(k==='count'||k==='clock'){const cnt=k==='count',[t0,t1]=cnt?[a[1],a[2]]:[a[2],a[3]];if(u>=t0)Film.dial(g,w-clamp(w/12,34,56),clamp(w/12,34,56),clamp(w/16,24,44),clamp((u-t0)/(t1-t0)),cnt?N(Math.min(a[0],Math.floor(clamp((u-t0)/(t1-t0))*a[0])+1)):N(u>=t1?'1:00':'0:'+String(Math.floor((u-t0)/(t1-t0)*60)).padStart(2,'0')),cnt&&u>=t1?'#e0241c':'#f9c83a')}
   if(k==='puff'){const q=(u-a[2])/.5;if(q>0&&q<1){const p=at2(W(a[0],a[1],(a[3]||1)*LIFT));if(p){g.save();g.globalAlpha=1-q;g.strokeStyle='#fff';g.lineWidth=3;for(let i=0;i<9;i++){const t=i*.698,r=w*.02+q*w*.05;g.beginPath();g.moveTo(p[0]+Math.cos(t)*r*.55,p[1]+Math.sin(t)*r*.55);g.lineTo(p[0]+Math.cos(t)*r,p[1]+Math.sin(t)*r);g.stroke()}g.restore()}}}}
  /* keep labels from covering one another */
  const half=b=>b[0].length*3.6+14,dialed=(s.m||[]).some(m=>/^(count|clock|mins)$/.test(m[0]));for(const b of boxes){b[1]=clamp(b[1],half(b)+8,w-half(b)-8);if(dialed&&b[1]+half(b)>w-112&&b[2]<132)b[2]=136}
  boxes.sort((a,b)=>a[2]-b[2]);for(let i=1;i<boxes.length;i++)for(let n=0;n<i;n++)if(Math.abs(boxes[i][1]-boxes[n][1])<half(boxes[i])+half(boxes[n])&&Math.abs(boxes[i][2]-boxes[n][2])<34)boxes[i][2]=boxes[n][2]+36;
  for(const b of boxes)if(b.pin){g.save();g.globalAlpha=b[4];g.strokeStyle=g.fillStyle='#f9c83a';g.lineWidth=2.4;g.beginPath();g.moveTo(...b.pin);g.lineTo(b[1],b[2]);g.stroke();g.beginPath();g.arc(...b.pin,4.5,0,7);g.fill();g.restore()}
  for(const b of boxes)Film.label(g,w,h,...b)}
 return{cv,frame,look,get angle(){return angle},set angle(a){angle=a;look.yaw=look.pitch=0},jump(){now=null}}}
return{ANGLES,able,get}})();
