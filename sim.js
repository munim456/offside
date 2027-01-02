/* The rules in 3D: a small stadium that plays the steps in films.js and can be watched from six places.
   The stadium is built here; the people come from men.js.
   World axes: X across the pitch (0 is the middle), Y towards the far goal, Z up. A pitch place (x, y) is X = x - 34, Y = -y. */
const Sim=(()=>{
const {clamp,mix,ease,out,calm}=Art,PI=Math.PI,rad=d=>d*PI/180;
const SIZE=1.04,BALL=.13,LIFT=.4;
/* the first three are the ones every moving picture has */
const ANGLES=[['top',['From above','ওপর থেকে']],['line',['On the line','লাইন বরাবর']],['ref',['Referee','রেফারি']],['tv',['TV view','টিভি ভিউ']],['goal',['Behind the goal','গোলের পেছন']],['eyes',['Player’s eyes','খেলোয়াড়ের চোখে']]];
/* the seventh: a camera that is led like in a film, with depth, glowing light and slow motion. Only the offside page has it */
const FILM=['film',['Film','ফিল্ম']];
/* ---------- loading three.js once ---------- */
let lib=null;
const add=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=()=>ok();s.onerror=()=>no(Error(src));document.head.append(s)});
const load=()=>lib??=Promise.all([add('vendor/three-0.188.0.js'),add('art/men-data.js')]).catch(e=>{lib=null;throw e});
/* asked once: phones allow only a few 3D pictures at a time, and every question would use one up */
let can;const able=()=>can??=(()=>{try{const g=document.createElement('canvas').getContext('webgl2');g?.getExtension('WEBGL_lose_context')?.loseContext();return!!g}catch{return false}})();
/* ---------- body positions: thigh, shin and arm angles in degrees ---------- */
const STAND={clip:'idle',t:0};
const P={stand:STAND,
ready:{z:-.1,lean:16,L:[34,46,17],R:[26,44,17],AL:[16,48,40,30],AR:[16,48,40,30]},
back:{z:-.13,lean:-14,twist:14,L:[8,14,6],R:[-52,62,8],AL:[40,20,62,50],AR:[-46,20,40,30]},
kick:{z:-.03,lean:-8,twist:-16,L:[-8,10,6],R:[62,8,4],AL:[38,24,58,44],AR:[-52,20,42,30]},
throw:{z:0,lean:-6,L:[12,14,8],R:[-22,16,8],AL:[212,-36,41,-37],AR:[212,-36,41,-37]},
thrown:{z:0,lean:12,L:[12,14,8],R:[-26,18,8],AL:[120,1,-2,-5],AR:[120,1,-2,-5]},
lift:{z:0,lean:10,L:[10,14,8],R:[-46,60,8],AL:[120,1,-2,-5],AR:[120,1,-2,-5]},
dive:{z:-.05,lean:6,L:[20,60,10],R:[-10,20,26],AL:[160,10,34,30],AR:[160,10,14,12]},
cheer:{z:.02,lean:-4,L:[8,12,10],R:[-6,10,10],AL:[168,14,34,20],AR:[168,14,34,20]},
wall:{z:0,lean:6,L:[3,5,4],R:[-2,5,4],AL:[26,52,2,-40],AR:[26,52,2,-40]},
hold:{z:-.02,lean:2,L:[6,8,10],R:[-4,8,10],AL:[5,109,16,-22],AR:[5,109,16,-22]},
slide:{z:-.5,lean:-48,L:[84,4,4],R:[48,70,18],AL:[-30,20,40,20],AR:[-50,20,40,20]},
fall:{z:-.22,lean:58,L:[-30,50,10],R:[20,70,12],AL:[120,20,30,20],AR:[130,10,34,20]},
down:{z:-.52,lean:-22,L:[82,10,8],R:[96,70,12],AL:[-38,10,24,10],AR:[60,40,20,-20]},
hand:{z:0,lean:2,L:[8,12,10],R:[-6,10,10],AL:[4,20,20,8],AR:[20,8,96,96]},
head:{z:.3,lean:20,L:[-24,40,8],R:[-10,60,8],AL:[30,50,60,40],AR:[-20,50,60,40]},
card:{z:0,lean:0,L:[4,6,7],R:[-3,6,7],AL:[4,20,16,6],AR:[168,8,10,4]},
adv:{z:0,lean:6,L:[14,16,8],R:[-14,16,8],AL:[107,0,4,9],AR:[107,0,4,9]},
side:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[6,2,92,90]},
whistle:{z:0,lean:2,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[103,77,38,-61]},
ear:{z:0,lean:2,L:[4,6,8],R:[-3,6,8],AL:[60,6,40,30],AR:[112,65,83,-56]},
tv:{z:0,lean:2,L:[4,6,8],R:[-3,6,8],AL:[76,10,18,6],AR:[76,10,18,6]},
board:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[166,10,14,-4],AR:[166,10,14,-4]},
up:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[172,4,8,2]},
flagside:{z:0,lean:0,L:[4,6,8],R:[-3,6,8],AL:[4,20,16,6],AR:[88,4,8,2]}};
const KIND=n=>{n=n.replace('!','');const k=n.split('_')[1].replace(/\d+$/,'');return n.startsWith('as_')?{down:'stand',up:'up',side:'flagside'}[k]:{point:'side',yellow:'card',red:'card',none:'fall'}[k]||k};
/* running: the recorded movement that fits the speed, moved on by how far the person has come */
const GAITS=[['walk',2.3,1.43],['jog',4.4,2.31],['run',99,2.64]];
function gait(far,v,big=1){const [clip,,step]=GAITS.find(g=>v<g[1]),m=Men.moves()[clip];return{clip,t:far/(step*Math.max(1,(v/(clip==='walk'?1.7:clip==='jog'?3.6:4.4))**.6)*big)*m.n/30}}
const KIT={us:{shirt:'#f2f2f4',shorts:'#6d0d26',socks:'#f2f2f4',trim:'#6d0d26',ink:'#6d0d26',boots:'#e9e9e4'},them:{shirt:'#1c3fa8',shorts:'#eceff2',socks:'#1c3fa8',trim:'#eceff2',ink:'#f4f6f8',boots:'#1b1b1f'},gk:{shirt:'#0f9d6c',shorts:'#0b5f43',socks:'#0f9d6c',trim:'#0a3f2e',ink:'#f4f6f8',boots:'#e2571c',sleeves:true},ref:{shirt:'#15161a',shorts:'#15161a',socks:'#15161a',trim:'#e8e8e8',ink:'#e8e8e8',boots:'#0c0c0e'}};
/* ---------- the stadium ---------- */
function build(cv){
 const T=THREE,R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
 R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.82;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
 const S=new T.Scene,cam=new T.PerspectiveCamera(40,1.4,.15,900);cam.up.set(0,0,1);S.fog=new T.Fog('#b9c9d6',120,620);
 const SUN=new T.Vector3(-.62,-.42,.66).normalize(),noise='float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+17.;a*=.5;}return s;}';
 const sun=new T.DirectionalLight('#fff0d8',4.1);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;sun.shadow.radius=2;S.add(sun,sun.target);
 /* the night match: 0 is day, 1 is night. Two more floodlights shine from behind without shadows of their own */
 let sharp=1;const nightU={value:0},zoneU={value:[0,0]},NIGHT=new T.Vector3(-.5,.42,.76).normalize(),floods=[[.72,.5,.5,1.5],[.35,-.85,.55,1.1]].map(([x,y,z,p])=>{const l=new T.DirectionalLight('#dfe9ff',p);l.position.set(x,y,z).multiplyScalar(60);l.visible=false;S.add(l,l.target);return l}),only=[];
 /* sky: late afternoon, with clouds */
 const sky=new T.Mesh(new T.SphereGeometry(700,32,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:SUN},night:nightU},vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform vec3 sun;uniform float night;${noise}
  void main(){vec3 d=normalize(p);float h=max(d.z,0.);vec3 c=mix(vec3(.62,.74,.86),vec3(.12,.27,.56),pow(h,.55));float s=max(dot(d,sun),0.);c+=vec3(1.,.72,.42)*(pow(s,6.)*.22+pow(s,60.)*.35);
  vec2 q=d.xy/(h+.16)*1.25;float f=fbm(q),k=smoothstep(.47,.78,f)*smoothstep(.0,.12,h);float li=clamp((f-fbm(q+sun.xy*.18))*2.6+.55,0.,1.);c=mix(c,mix(vec3(.55,.6,.68),vec3(1.,.96,.9),li),k*.9);if(d.z<0.)c=vec3(.16,.2,.1);
  if(night>.5){float haze=pow(1.-h,5.);c=mix(vec3(.006,.012,.04),vec3(.035,.06,.15),haze)+vec3(.02,.03,.06)*smoothstep(.5,.85,f)*(1.-h);vec2 sq=d.xy/(d.z+.3)*130.;float st=h2(floor(sq));c+=step(.9982,st)*smoothstep(.22,.0,length(fract(sq)-.5))*(st-.997)*400.*vec3(.5,.55,.7)*step(.15,d.z);if(d.z<0.)c=vec3(.02,.03,.02);}
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));S.add(sky);
 /* the same sky lights everything softly from all sides */
 const envs={};
 {const pm=new T.PMREMGenerator(R),s=new T.Scene,k=sky.clone();s.add(k);const tm=R.toneMapping;R.toneMapping=T.NoToneMapping??0;const bake=()=>{const m=R.toneMapping;R.toneMapping=T.NoToneMapping??0;const e=pm.fromScene(s,.02,1,1000).texture;R.toneMapping=m;return e};S.environment=envs.day=bake();R.toneMapping=tm;S.environmentIntensity=.95;
  /* at night the reflections are rows of floodlights over a green pitch */
  envs.make=()=>{const add=(w,h,x,y,z,c,k)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);s.add(o)};for(const a of[-1,1]){add(150,9,0,a*95,62,'#e8f0ff',16);add(150,9,a*95,0,62,'#e8f0ff',16);add(260,34,0,a*130,14,'#3a1720',.7);add(260,34,a*130,0,14,'#3a1720',.7)}add(500,500,0,0,-40,'#1d4a12',.55);nightU.value=1;envs.night=bake()}}
 /* grass: thousands of drawn blades, repeated, with mown stripes, patches and a worn goal mouth added while drawing */
 const gc=document.createElement('canvas');gc.width=gc.height=512;const g=gc.getContext('2d');g.fillStyle='#2f4a17';g.fillRect(0,0,512,512);g.lineCap='round';
 for(let i=0;i<15000;i++){const x=Math.random()*512,y=Math.random()*512,l=7+Math.random()*13,a=-PI/2+(Math.random()-.5)*1.5,v=i/15000,q=Math.random();g.strokeStyle=`hsl(${84+q*22|0} ${46+Math.random()*16|0}% ${15+v*17+Math.random()*7|0}%)`;g.lineWidth=1+Math.random()*1.3;for(const ox of[0,-512])for(const oy of[0,512]){const X=x+ox+(x<20&&ox===0?0:0),Y=y+oy-(oy?512:0);if(ox&&x<490||false)continue;g.beginPath();g.moveTo(X,Y);g.lineTo(X+Math.cos(a)*l,Y+Math.sin(a)*l);g.stroke();if(Y-l<0){g.beginPath();g.moveTo(X,Y+512);g.lineTo(X+Math.cos(a)*l,Y+512+Math.sin(a)*l);g.stroke()}break}}
 const gt=new T.CanvasTexture(gc);gt.wrapS=gt.wrapT=T.RepeatWrapping;gt.colorSpace=T.SRGBColorSpace;gt.anisotropy=8;
 const GRASS=`uniform sampler2D gt;uniform float night;uniform vec2 zone;
  /* 1 on a white line, worked out from the measures of the pitch */
  float edge(float d){return 1.-smoothstep(.05,.075,abs(d));}float frame4(vec2 q,vec2 b){vec2 d=vec2(q.x-b.x,q.y-b.y);return max(edge(d.x)*step(-.06,q.y)*step(q.y,b.y+.06),edge(d.y)*step(q.x,b.x+.06));}
  float lineAt(vec2 p){vec2 q=vec2(abs(p.x),52.5-abs(p.y+52.5));float a=max(edge(q.x-34.)*step(-.06,q.y),edge(q.y)*step(q.x,34.06));a=max(a,edge(p.y+52.5)*step(q.x,34.));a=max(a,max(frame4(q,vec2(20.16,16.5)),frame4(q,vec2(9.16,5.5))));a=max(a,edge(length(p-vec2(0.,-52.5))-9.15));a=max(a,edge(length(q-vec2(0.,11.))-9.15)*step(16.5,q.y));return max(a,step(length(q-vec2(0.,11.)),.12));}
  vec3 zoned(vec3 c,vec2 p){if(zone.y<=0.||p.y<-zone.x||p.y>0.||abs(p.x)>34.)return c;float d=(p.y+zone.x),near=exp(-d*.55),bar=smoothstep(.0,.08,abs(fract((p.x+p.y)*.36)-.5)-.21);float g=dot(c,vec3(.3,.6,.1));vec3 w=g*mix(vec3(1.75,.16,.34),vec3(2.5,.2,.44),bar);return mix(c,w,zone.y*(.74+.2*near))+zone.y*vec3(.16,.004,.012)*exp(-d*1.1);}
  `;
 const turfs=[],turf=(m,line)=>{turfs.push(m);m.onBeforeCompile=s=>{s.uniforms.gt={value:gt};s.uniforms.night=nightU;s.uniforms.zone=zoneU;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec3 vW;\n'+GRASS+noise+'\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 t1=texture2D(gt,vW.xy/1.9).rgb,t2=texture2D(gt,vW.yx/5.3+.31).rgb;vec3 G=t1*.72+t2*.5;float big=fbm(vW.xy*.09),mid=n2(vW.xy*.7);
   float inside=step(abs(vW.x),34.6)*step(-105.6,vW.y)*step(vW.y,.6);float st=sin(vW.y*3.14159265/5.25);st=smoothstep(-.06,.06,st)*2.-1.;vec2 away=normalize(vW.xy-cameraPosition.xy);G*=1.+inside*st*(.07+.085*away.y);G*=.86+.3*big;G*=.94+.12*mid;G=mix(G,G*vec3(1.13,1.03,.72),smoothstep(.52,.8,big)*.5);
   float gm=min(length((vW.xy-vec2(0.,-1.6))*vec2(.26,.75)),length((vW.xy-vec2(0.,-103.4))*vec2(.26,.75)));float worn=smoothstep(1.,.2,gm+mid*.5)*.55;G=mix(G,vec3(.155,.115,.06)*(.7+.9*t1.g*4.),worn);
   ${line?'float bl=dot(t1,vec3(.4,.8,.2));diffuseColor.rgb=mix(vec3(.82,.84,.8),G*2.,.16)*(.72+bl*2.1);diffuseColor.a*=.93-.25*worn;':`diffuseColor.rgb=mix(vec3(dot(G,vec3(.3,.6,.1))),G,.86)*vec3(1.27,1.16,1.2);if(night>.5){float g0=dot(t1*.55+t2*.45,vec3(.3,.6,.1));vec3 N1=mix(vec3(.008,.03,.005),vec3(.05,.135,.014),smoothstep(.02,.16,g0));N1*=1.+inside*st*(.17+.12*away.y);N1*=.8+.4*big;N1*=.9+.2*mid;N1=mix(N1,vec3(.09,.07,.04)*(.5+g0*5.),worn);
    /* the boards shine on the grass in front of them */
    float gl=exp(-max(0.,6.2-vW.y)*.3)+exp(-max(0.,vW.y+111.2)*.3)+exp(-max(0.,39.3-abs(vW.x))*.35);N1+=vec3(.03,.007,.01)*gl;diffuseColor.rgb=zoned(N1,vW.xy);}`}`)};return m};
 const flat=(pts,z,c)=>{const v=[],k=[];for(let i=0;i<pts.length;i+=4){const q=pts.slice(i,i+4);for(const j of[0,1,2,0,2,3])v.push(q[j][0],q[j][1],z)}const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(v,3));const n=v.length/3;b.setAttribute('normal',new T.Float32BufferAttribute(Array.from({length:n},()=>[0,0,1]).flat(),3));b.setAttribute('uv',new T.Float32BufferAttribute(Array.from({length:n},(_,i)=>[v[i*3]/7,v[i*3+1]/7]).flat(),2));return b};
 const rect=(x0,y0,x1,y1)=>[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];
 {const m=new T.Mesh(flat(rect(-46,-118,46,13),0),turf(new T.MeshStandardMaterial({roughness:1,envMapIntensity:.6})));m.receiveShadow=true;S.add(m)}
 /* the white lines, 12 cm wide */
 const L=[],w=.06,box=(x0,y0,x1,y1)=>{L.push(...rect(x0-w,y0-w,x1+w,y0+w),...rect(x0-w,y1-w,x1+w,y1+w),...rect(x0-w,y0,x0+w,y1),...rect(x1-w,y0,x1+w,y1))};
 const bow=(cx,cy,r,a,b,n=48)=>{for(let i=0;i<n;i++){const p=a+(b-a)*i/n,q=a+(b-a)*(i+1)/n,f=(t,s)=>[cx+(r+s)*Math.cos(t),cy+(r+s)*Math.sin(t)];L.push(f(p,-w),f(p,w),f(q,w),f(q,-w))}};
 box(-34,-105,34,0);L.push(...rect(-34,-52.5-w,34,-52.5+w));bow(0,-52.5,9.15,0,2*PI,80);bow(0,-52.5,.11,0,2*PI,10);
 for(const s of[1,-1]){const y=d=>s>0?-d:-105+d,lo=(a,b)=>[Math.min(a,b),Math.max(a,b)],h=Math.asin(5.5/9.15);box(-20.16,...[lo(y(0),y(16.5))[0]],20.16,lo(y(0),y(16.5))[1]);box(-9.16,lo(y(0),y(5.5))[0],9.16,lo(y(0),y(5.5))[1]);bow(0,y(11),.11,0,2*PI,10);
  s>0?bow(0,-11,9.15,-PI+h,-h):bow(0,-94,9.15,h,PI-h);for(const x of[-34,34]){const a=x<0?(s>0?-PI/2:0):(s>0?PI:PI/2);bow(x,y(0),1,a,a+PI/2,12)}}
 const white=new T.Mesh(flat(L,.012),turf(new T.MeshStandardMaterial({roughness:.95,transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),true));white.receiveShadow=true;S.add(white);
 /* at night, real blades of grass stand in front of a low camera. The patch moves with the camera; the graphics chip places every blade */
 const blades=(()=>{const small=Math.min(innerWidth,innerHeight)<700,N=small?9000:20000,PER=6,v=[],ix=[],b=new T.InstancedBufferGeometry;
  for(let i=0;i<PER;i++){const k=v.length/3;for(const [s,h] of[[-1,0],[1,0],[-.75,.55],[.75,.55],[0,1]])v.push(s,i,h);ix.push(k,k+1,k+2,k+1,k+3,k+2,k+2,k+3,k+4)}
  b.setAttribute('position',new T.Float32BufferAttribute(v,3));b.setAttribute('normal',new T.Float32BufferAttribute(v.map((_,i)=>i%3===2?1:0),3));b.setIndex(ix);const r=new Float32Array(N*4);for(let i=0;i<r.length;i++)r[i]=Math.random();b.setAttribute('rnd',new T.InstancedBufferAttribute(r,4));b.instanceCount=N;
  const patchU={value:[0,0,14,1]},m=new T.MeshStandardMaterial({roughness:1,envMapIntensity:.12,side:T.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{gt:{value:gt},night:nightU,zone:zoneU,patch_:patchU});
   s.vertexShader=`attribute vec4 rnd;uniform vec4 patch_;varying vec3 vW;varying float vH;varying float vR;varying vec2 vRoot;float hh(float n){return fract(sin(n)*43758.5453);}\n`+s.vertexShader.replace('#include <begin_vertex>',`float id=position.y,s0=rnd.x*91.7+id*17.3;vec2 c=patch_.xy,b0=rnd.xy*patch_.z,p0=c+mod(b0-c+patch_.z*.5,patch_.z)-patch_.z*.5;p0+=(vec2(hh(s0),hh(s0+3.1))-.5)*patch_.z*.011;
    float far=max(abs(p0.x-c.x),abs(p0.y-c.y))/(patch_.z*.5),tall=(.028+.026*hh(s0+5.7))*(1.-smoothstep(.7,1.,far))*patch_.w,an=hh(s0+7.9)*6.2832,le=(.25+.7*hh(s0+9.2))*tall;vec2 dir=vec2(cos(an),sin(an)),sd=vec2(-dir.y,dir.x)*(.0028+.0026*rnd.z)*patch_.w;
    float hv=position.z;vec3 transformed=vec3(p0+sd*position.x+dir*le*hv*hv,hv*tall+.002);if(abs(p0.x)>45.5||p0.y>12.5)transformed.z=-1.;vW=transformed;vH=hv;vR=hh(s0+1.3);vRoot=p0;`);
   s.fragmentShader='varying vec3 vW;varying float vH;varying float vR;varying vec2 vRoot;\n'+GRASS+noise+'\n'+s.fragmentShader.replace('#include <map_fragment>',`float inside=step(abs(vW.x),34.6)*step(-105.6,vW.y)*step(vW.y,.6);float st=sin(vW.y*3.14159265/5.25);st=smoothstep(-.06,.06,st)*2.-1.;vec2 away=normalize(vW.xy-cameraPosition.xy);
     vec3 g=mix(vec3(.006,.026,.004),mix(vec3(.052,.155,.014),vec3(.10,.2,.028),vR*vR),.1+.9*vH);g*=1.+inside*st*(.17+.12*away.y);g*=.8+.4*fbm(vRoot*.09);g=zoned(g,vRoot);g=mix(g,vec3(.66,.69,.66)*(.45+.55*vH),lineAt(vRoot));diffuseColor.rgb=g;`)
     /* both sides of a blade are lit from above, like the grass under it */
     .replace('#include <normal_fragment_begin>','vec3 normal=normalize((viewMatrix*vec4(0.,0.,1.,0.)).xyz);vec3 nonPerturbedNormal=normal;')};
  const o=new T.Mesh(b,m);o.frustumCulled=false;o.receiveShadow=true;o.visible=false;S.add(o);
  const p=new T.Vector3,d=new T.Vector3;
  return{o,place(){o.visible=false;if(!nightU.value||sharp<.7||cam.position.z>5)return;b.instanceCount=sharp<.9?N>>1:N;p.set(0,-1,.5).unproject(cam);d.copy(p).sub(cam.position).normalize();if(d.z>-.02)return;const t=cam.position.z/-d.z;if(t>20)return;const R0=clamp(t*1.5,7,20),l=Math.hypot(d.x,d.y)||1,q=Math.hypot(d.x,d.y)*t+R0*.36;patchU.value=[cam.position.x+d.x/l*q,cam.position.y+d.y/l*q,R0,clamp(R0/9,1,1.7)];o.visible=true}}})();
 /* goals, nets and corner flags */
 const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.5,...o}),post=M('#f4f4f2',{roughness:.3}),netm=new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.42});
 const rod=(a,b,r,m)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p),o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),14),m);o.position.copy(p).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.castShadow=true;S.add(o);return o};
 for(const s of[1,-1]){const Y=d=>s>0?d:-105-d,x=3.72,h=2.5,D=2,E=1.1,N=[],l=(a,b)=>N.push(a[0],Y(a[1]),a[2],b[0],Y(b[1]),b[2]);
  rod([-x,Y(0),0],[-x,Y(0),h],.06,post);rod([x,Y(0),0],[x,Y(0),h],.06,post);rod([-x-.06,Y(0),h],[x+.06,Y(0),h],.06,post);for(const k of[-x,x]){rod([k,Y(E),h],[k,Y(D),0],.025,post);rod([k,Y(0),h],[k,Y(E),h],.025,post)}rod([-x,Y(D),0],[x,Y(D),0],.025,post);
  for(let i=0;i<=36;i++){const u=-x+2*x*i/36;l([u,D,0],[u,E,h]);l([u,E,h],[u,0,h])}
  for(let i=1;i<=12;i++){const z=h*i/12,d=D+(E-D)*i/12;l([-x,d,z],[x,d,z]);for(const k of[-x,x])l([k,0,z],[k,d,z])}
  for(let i=1;i<6;i++){const d=E*i/6;l([-x,d,h],[x,d,h]);for(const k of[-x,x])l([k,d,0],[k,d,h])}
  const b=new T.BufferGeometry;b.setAttribute('position',new T.Float32BufferAttribute(N,3));S.add(new T.LineSegments(b,netm));
  for(const k of[-34,34]){rod([k,Y(0),0],[k,Y(0),1.5],.025,post);const f=new T.BufferGeometry;f.setAttribute('position',new T.Float32BufferAttribute([k,Y(0),1.5,k,Y(0),1.12,k+(k<0?.5:-.5),Y(0),1.31],3));f.computeVertexNormals();S.add(new T.Mesh(f,M('#ffffff',{side:T.DoubleSide,emissive:'#ffffff',emissiveIntensity:.35})))}}
 /* advertising boards, stands and the crowd */
 const word=(bg,ink)=>{const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,64);x.fillStyle=ink;x.font='800 46px "Anek Bangla",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('OFFSIDE',256,35);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.35,roughness:.4})};
 const red=word('#8a0f2b','#fff5ef'),gold=word('#ffffff','#4a0a1b'),lamps=[],bg=new T.PlaneGeometry(7.6,.95);
 const board=(x,y,r,i)=>{const o=new T.Mesh(bg,i%4===2?gold:red);o.rotation.set(PI/2,r,0,'YXZ');o.rotation.set(PI/2,0,0);const h=new T.Group;h.add(o);h.rotation.z=r;h.position.set(x,y,.5);S.add(h)};
 for(let i=0;i<10;i++){board(-34.6+i*7.7,6.4,0,i);board(-34.6+i*7.7,-111.4,PI,i)}
 for(let i=0;i<14;i++){board(-39.5,-2-i*7.7,PI/2,i);board(39.5,-2-i*7.7,-PI/2,i)}
 /* two tiers with steps, seats, gangways, walls and a roof on every side */
 const con=M('#8d8a86',{roughness:.95}),dark=M('#3b3a3d',{roughness:.95}),seat=M('#6d0f28',{roughness:.6}),steel=M('#d5d8da',{roughness:.45,metalness:.3}),under=M('#5b6066',{roughness:.9,side:T.DoubleSide}),seats=[],chairs=[],m4=new T.Matrix4;
 const slab=(G,w,d,h,x,y,z,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,d,h),m);o.position.set(x,y,z);G.add(o);return o};
 const stands=[],terrace=(x,y,len0,r,fan=0)=>{let len=len0;const G=new T.Group;G.position.set(x,y,0);G.rotation.z=r;S.add(G);stands.push(G);G.updateMatrixWorld();
  const tier=(rows,y0,z0,rise,skip)=>{for(let i=0;i<rows;i++){const yy=y0+i*.86,z=z0+i*rise;if(fan)len=len0+2*yy*fan;slab(G,len,.9,.5+rise,0,yy,z-.25-rise/2,con);for(let u=-len/2+.5;u<len/2-.3;u+=.62){const aisle=Math.abs((u+len/2)%12.4-.6)<.7;if(aisle)continue;const at=new T.Vector3(u,yy,z).applyMatrix4(G.matrixWorld);chairs.push([at,r]);if(Math.random()>skip)seats.push([at,r,Math.random(),i/rows,skip>.1?1:0])}}};
  slab(G,len,.3,1.15,0,.3,.57,con);tier(15,1,1.1,.44,.05);const by=1+15*.86;if(fan)len=len0+2*by*fan;slab(G,len,.4,3.4,0,by+.2,7.8+1.4,dark);
  slab(G,len,.35,1.25,0,by-1.4,10.6,seat);{const o=slab(G,len,.06,.42,0,by-1.6,10.72,ribbon);o.visible=false;only.push(o)}tier(12,by-.9,10.9,.62,.12);const ty=by-.9+12*.86;if(fan)len=len0+2*ty*fan;slab(G,len,.5,22,0,ty+.6,11,dark);
  const roof=slab(G,len+8,15.5,.5,0,ty-6.4,22.2-fan*.8,steel);roof.rotation.x=-.07;slab(G,len+7.6,15.2,.12,0,ty-6.4,21.85,under).rotation.x=-.07;slab(G,len+8,.5,1.3,0,ty-14.1,22.7,steel);
  for(let u=-len/2+4;u<len/2;u+=11.6){const o=slab(G,.3,15,.5,u,ty-6.4,21.4,steel);o.rotation.x=-.07}
  for(let u=-len/2+3;u<len/2;u+=5.8){slab(G,2.2,.3,.16,u,ty-13.7,21.75,lamp);const o=slab(G,3.6,.35,.8,u,ty-14.42,22.4,lamp);o.visible=false;only.push(o);lamps.push(new T.Vector3(u,ty-14.7,22.4).applyMatrix4(G.matrixWorld))}};
 const lamp=new T.MeshBasicMaterial({color:'#fffdf4',fog:false}),ribbon=new T.MeshBasicMaterial({color:new T.Color('#ffd9d6').multiplyScalar(1.5),fog:false});
 terrace(0,8.4,96,0);terrace(0,-113.4,96,PI);terrace(-41.6,-52.5,112,PI/2);terrace(41.6,-52.5,112,-PI/2);
 for(const [x,y,r] of[[-44.8,6.2,PI/4],[44.8,6.2,-PI/4],[-44.8,-111.2,PI*.75],[44.8,-111.2,-PI*.75]])terrace(x,y,8.6,r,.43);
 for(const a of[-1,1])for(const b of[0,1])for(const [x,y] of[[50.2,24],[58,7.5]]){const o=new T.Mesh(new T.BoxGeometry(5,5,24),con);o.position.set(a*x,b?-105-y:y,12);S.add(o);stands.push(o)}
 {const cg=new T.BoxGeometry(.46,.08,.42).translate(0,.28,.3),ch=new T.InstancedMesh(cg,seat,chairs.length);chairs.forEach(([p,r],i)=>{m4.makeRotationZ(r);m4.setPosition(p);ch.setMatrixAt(i,m4)});S.add(ch)}
 /* the glow around the floodlights */
 {const q=new T.PlaneGeometry(1,1),g=new T.InstancedBufferGeometry;g.index=q.index;g.setAttribute('position',q.attributes.position);g.setAttribute('at',new T.InstancedBufferAttribute(new Float32Array(lamps.flatMap(p=>[p.x,p.y,p.z])),3));g.instanceCount=lamps.length;
  const o=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:2,vertexShader:'attribute vec3 at;varying vec2 v;void main(){v=position.xy*2.;vec4 q=viewMatrix*vec4(at,1.);q.xy+=position.xy*vec2(15.,12.);q.z+=1.;gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec2 v;void main(){float r=length(v);if(r>1.)discard;float k=(1.-r)*(1.-r);gl_FragColor=vec4(vec3(.62,.74,1.)*(k*k*.42+pow(1.-r,9.)*.9),1.);}'}));o.frustumCulled=false;o.renderOrder=2;o.visible=false;S.add(o);only.push(o)}
 /* the crowd: pictures of the same people as on the pitch, standing in the rows. The graphics chip moves them */
 const joyU={value:0},timeU={value:0};{const q=new T.PlaneGeometry(1,1.5).rotateX(PI/2).translate(0,0,.72),cg=new T.InstancedBufferGeometry;cg.index=q.index;for(const k of['position','normal','uv'])cg.setAttribute(k,q.attributes[k]);
  const at=new Float32Array(seats.length*4),me=new Float32Array(seats.length*4);seats.forEach(([p,r,v,deep,up],i)=>{at.set([p.x,p.y,p.z-.1,r],i*4);me.set([v,Math.floor(Math.random()*14),Math.random(),up?mix(.62,.4,deep):mix(.95,.5,deep)],i*4)});cg.setAttribute('at',new T.InstancedBufferAttribute(at,4));cg.setAttribute('me',new T.InstancedBufferAttribute(me,4));cg.instanceCount=seats.length;
  const map=new T.TextureLoader().load('art/crowd.webp',()=>api.wake?.());map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const m=new T.Mesh(cg,new T.ShaderMaterial({uniforms:{map:{value:map},joy:joyU,time:timeU,night:nightU,fogC:{value:S.fog.color}},vertexShader:`attribute vec4 at;attribute vec4 me;uniform float joy;uniform float time;varying vec2 v;varying vec3 l;varying float d;varying vec4 k;
   void main(){k=vec4(fract(me.z*17.3),fract(me.x*51.7),step(.9985,fract(sin(floor(time*7.)*12.9+me.x*781.+me.z*333.)*43758.5)),uv.y);float up=step(me.x*.95+.03,joy);float s=.94+.14*me.z;vec3 p=position*s;if(me.z>.5)p.x=-p.x;p.x+=sin(time*(.5+me.x)+me.z*40.)*.03*(p.z);p.z+=abs(sin(time*(5.+me.x*4.)+me.z*30.))*.22*up*joy;float c=cos(at.w),n=sin(at.w);p=vec3(p.x*c-p.y*n,p.x*n+p.y*c,p.z)+at.xyz;
   v=vec2((me.y+uv.x*.96+.02)/14.,uv.y*.5*.985+(up>.5?0.:.5)+.004);l=vec3(me.w)*(.8+.35*fract(me.x*7.3));vec4 q=viewMatrix*vec4(p,1.);d=-q.z;gl_Position=projectionMatrix*q;}`,fragmentShader:`uniform sampler2D map;uniform vec3 fogC;uniform float night;varying vec2 v;varying vec3 l;varying float d;varying vec4 k;void main(){vec4 t=texture2D(map,v);if(t.a<.45)discard;vec3 c=t.rgb*l;
   if(night>.5){float g=dot(t.rgb,vec3(.3,.6,.1));c=mix(vec3(g),t.rgb,.92)*(.16+.34*k.y)*l.x*1.6*vec3(1.12,1.,.94);c*=.3+1.05*smoothstep(.25,.95,k.w);c+=k.z*vec3(3.)*smoothstep(.16,.0,length(vec2(fract(v.x*14.)-.5,k.w-.62)));}
   gl_FragColor=vec4(mix(c,fogC,night>.5?smoothstep(60.,420.,d)*.6:smoothstep(120.,620.,d)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`,side:T.DoubleSide}));m.frustumCulled=false;S.add(m)}
 /* ---------- people ---------- */
 const men=Men.make(T,S,{power:.9,wake:()=>api.wake?.()}),root=new T.Matrix4,rq=new T.Matrix4,va=new T.Vector3;
 /* puts one person in the world and returns where the head and hands are */
 function person(kit,pose,x,y,z,turn,roll,who,hide,grow=1,num=0){
  root.makeRotationZ(turn);if(roll)root.multiply(rq.makeRotationY(roll));{const k=SIZE*grow*[1,.985,1.02,.97,1.01][who%5];root.scale(va.set(k,k,k))}root.setPosition(x,y,z);
  const q=men.put(who,pose,root,KIT[kit==='as'?'ref':kit],{hide,num,parts:kit==='us',tone:[1,.94,1.04,.88][who%4],hair:[1,.6,1.25,.45][(who*7+3)%4]}),v=p=>new T.Vector3(...p);return{head:v(q.head),L:v(q.L),R:v(q.R),turn,shin:q.shinL&&{L:q.shinL,R:q.shinR},neck:q.neck}}
 /* ---------- ball ---------- */
 /* a white ball with 12 dark patches and seams, worked out from the 32 faces of a real one */
 const face=[];{const ico=new T.IcosahedronGeometry(1,0).attributes.position,v=new T.Vector3;for(let i=0;i<ico.count;i++){v.fromBufferAttribute(ico,i).normalize();if(!face.some(f=>f[0].distanceTo(v)<.1))face.push([v.clone(),1/2.327,1])}for(let i=0;i<ico.count;i+=3){const c=new T.Vector3;for(let j=0;j<3;j++)c.add(v.fromBufferAttribute(ico,i+j).clone());face.push([c.normalize(),1/2.267,0])}}
 const bw=256,bh=128,bd=new Uint8Array(bw*2*bh*2*4);for(let y=0;y<bh*2;y++)for(let x=0;x<bw*2;x++){const t=(y+.5)/bh/2*PI,f=(x+.5)/bw*PI,q=[-Math.cos(f)*Math.sin(t),Math.cos(t),Math.sin(f)*Math.sin(t)];let a=0,b=0,k=0;for(const [c,w,p] of face){const d=(c.x*q[0]+c.y*q[1]+c.z*q[2])*w;if(d>a){b=a;a=d;k=p}else if(d>b)b=d}const seam=clamp((a-b)/.0065),v=(k?26:238)*(.45+.55*seam)+(k?0:0);bd.set([v,v,v*(k?1.1:.985),255],((bh*2-1-y)*bw*2+x)*4)}
 const bt=new T.DataTexture(bd,bw*2,bh*2);bt.colorSpace=T.SRGBColorSpace;bt.generateMipmaps=true;bt.minFilter=T.LinearMipmapLinearFilter;bt.magFilter=T.LinearFilter;bt.wrapS=T.RepeatWrapping;bt.needsUpdate=true;
 const ball=new T.Mesh(new T.SphereGeometry(BALL,40,28),new T.MeshStandardMaterial({map:bt,roughness:.38}));ball.castShadow=true;S.add(ball);
 /* ---------- things people hold, and the screen ---------- */
 const prop=(geo,m)=>{const o=new T.Mesh(geo,m);o.visible=false;o.castShadow=true;S.add(o);return o};
 const card=prop(new T.BoxGeometry(.2,.02,.28),M('#ffd21f',{emissive:'#ffd21f',emissiveIntensity:.35})),sign=prop(new T.BoxGeometry(.95,.08,.55),M('#17040a',{roughness:.3})),coin=prop(new T.CylinderGeometry(.16,.16,.03,28),M('#ffffff',{metalness:.7,roughness:.25})),tele=prop(new T.BoxGeometry(1.7,.1,1),M('#17040a',{roughness:.3})),teleS=new T.Mesh(new T.PlaneGeometry(1.5,.84),new T.MeshBasicMaterial({color:'#3fb56b'}));teleS.rotation.set(PI/2,0,0);teleS.position.y=-.06;tele.add(teleS);const leg=new T.Mesh(new T.BoxGeometry(.08,.08,1.2),tele.material);leg.position.z=-1;tele.add(leg);
 const flags=[0,1,2].map(()=>{const f=new T.Group,s=new T.Mesh(new T.CylinderGeometry(.018,.018,.66,8).rotateX(PI/2).translate(0,0,.28),post),q=(z0,z1,c)=>{const p=new T.PlaneGeometry(.42,.18).rotateX(PI/2).translate(.21,0,(z0+z1)/2);return new T.Mesh(p,M(c,{side:T.DoubleSide,emissive:c,emissiveIntensity:.35}))};f.add(s,q(.4,.58,'#ffffff'),q(.22,.4,'#e31b38'));f.visible=false;S.add(f);return f});
 /* ---------- marks: all lines and coloured areas are one shape, filled again for every frame ---------- */
 const LIM=9000,mp=new Float32Array(LIM*3),mc=new Float32Array(LIM*4),mg=new T.BufferGeometry;mg.setAttribute('position',new T.BufferAttribute(mp,3).setUsage(T.DynamicDrawUsage));mg.setAttribute('color',new T.BufferAttribute(mc,4).setUsage(T.DynamicDrawUsage));
 const marks=new T.Mesh(mg,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));marks.frustumCulled=false;marks.renderOrder=3;S.add(marks);
 let mn=0;const rgba={},col=new T.Color;const tint=c=>rgba[c]??=(col.set(c.slice(0,7)),[col.r,col.g,col.b,c.length>7?parseInt(c.slice(7),16)/255:1]);
 const quad=(a,b,c,d,color,al=1,hot=1)=>{if(mn+6>LIM)return;const k=tint(color);for(const p of[a,b,c,a,c,d]){mp.set(p,mn*3);mc.set([k[0]*hot,k[1]*hot,k[2]*hot,k[3]*al],mn*4);mn++}};
 const G2=(x,y,z=.02)=>[x-34,-y,z];
 const D={quad,
  strip(p,q,width,color,al=1,hot=1){const d=Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2])||1;let n=[-(q[1]-p[1])/d*width/2,(q[0]-p[0])/d*width/2,0];if(Math.abs(q[2]-p[2])>d*.9)n=[width/2,0,0];quad([p[0]-n[0],p[1]-n[1],p[2]],[p[0]+n[0],p[1]+n[1],p[2]],[q[0]+n[0],q[1]+n[1],q[2]],[q[0]-n[0],q[1]-n[1],q[2]],color,al,hot)},
  area(x0,y0,x1,y1,color,al){quad(G2(x0,y0),G2(x1,y0),G2(x1,y1),G2(x0,y1),color,al)},
  ring(x,y,r,wd,color,al=1,n=48,part=1){for(let i=0;i<n;i++){const a=i/n*2*PI*part,b=(i+1)/n*2*PI*part,f=(t,s)=>[x-34+(r+s)*Math.cos(t),-y+(r+s)*Math.sin(t),.022];quad(f(a,0),f(a,wd),f(b,wd),f(b,0),color,al)}},
  /* a shadow that fades out: long and pale, away from one of the floodlights */
  fade(x,y,dx,dy,wd,al){const l=Math.hypot(dx,dy)||1,nx=-dy/l*wd,ny=dx/l*wd,X=x-34,Y=-y;if(mn+6>LIM)return;for(const [a,b,k] of[[X-nx,Y-ny,1],[X+nx,Y+ny,1],[X+dx+nx*.8,Y+dy+ny*.8,0],[X-nx,Y-ny,1],[X+dx+nx*.8,Y+dy+ny*.8,0],[X+dx-nx*.8,Y+dy-ny*.8,0]]){mp.set([a,b,.016],mn*3);mc.set([0,.01,.02,al*k],mn*4);mn++}},
  spot(x,y,r,al){for(let i=0;i<14&&mn+3<=LIM;i++){const a=i/14*2*PI,b=(i+1)/14*2*PI;for(const [px,py,k] of[[0,0,1],[Math.cos(a)*r,Math.sin(a)*r,0],[Math.cos(b)*r,Math.sin(b)*r,0]]){mp.set([x-34+px,-y+py,.017],mn*3);mc.set([0,.01,.02,al*k],mn*4);mn++}}},
  disc(x,y,r,color,al=1,n=40){for(let i=0;i<n;i+=1){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad([x-34,-y,.018],[x-34+r*Math.cos(a),-y+r*Math.sin(a),.018],[x-34+r*Math.cos(b),-y+r*Math.sin(b),.018],[x-34,-y,.018],color,al)}}};
 /* ---------- the film look: what is near or far of the subject is soft, bright things glow, and the edges are a little darker ---------- */
 let lens=null;const fx=(()=>{
  if(!T.WebGLRenderTarget||!R.extensions.has('EXT_color_buffer_float')&&!R.extensions.has('EXT_color_buffer_half_float'))return null;
  const q=new T.Mesh(new T.PlaneGeometry(2,2)),s2=new T.Scene,c2=new T.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;s2.add(q);
  const V='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',mat=(f,u)=>new T.ShaderMaterial({vertexShader:V,fragmentShader:'varying vec2 v;'+f,uniforms:Object.fromEntries(Object.entries(u).map(([k,x])=>[k,{value:x}])),depthTest:false,depthWrite:false,toneMapped:false}),
  rt=(n=0)=>new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:n,depthBuffer:!!n,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),main=rt(4),soft=rt(),b1=rt(),b2=rt(),b3=rt(),b4=rt();main.depthTexture=new T.DepthTexture(4,4);
  const Z='uniform sampler2D dz;uniform vec3 eye;uniform vec2 foc;float coc(vec2 p){float z=eye.x*eye.y/(eye.y-texture2D(dz,p).x*(eye.y-eye.x));return clamp((z-foc.x)/z*foc.y,-1.,1.);}';
  const blurM=mat(Z+`uniform sampler2D map;uniform vec2 px;void main(){float c0=coc(v);vec3 s=texture2D(map,v).rgb;float n=1.,m=abs(c0);for(int i=1;i<26;i++){float f=float(i),r=sqrt(f/25.),a=f*2.39996;vec2 p=v+vec2(cos(a),sin(a))*r*px;float c=coc(p),w=smoothstep(r-.25,r+.05,c>c0?min(abs(c),abs(c0)+.0):abs(c));s+=min(texture2D(map,p).rgb,vec3(5.))*w;n+=w;m=max(m,c<c0?abs(c)*w:0.);}gl_FragColor=vec4(s/n,m);}`,{dz:null,eye:new T.Vector3,foc:new T.Vector2,map:null,px:new T.Vector2}),
  pick=mat('uniform sampler2D map;uniform vec2 px;void main(){vec3 s=vec3(0.);for(int x=0;x<4;x++)for(int y=0;y<4;y++){vec3 c=min(texture2D(map,v+(vec2(float(x),float(y))-1.5)*px).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));s+=c*max(0.,l-1.05)/max(l,.001);}gl_FragColor=vec4(s/16.,1.);}',{map:null,px:new T.Vector2}),
  gauss=mat('uniform sampler2D map;uniform vec2 px;void main(){vec3 s=texture2D(map,v).rgb*.2;s+=(texture2D(map,v+px*1.4).rgb+texture2D(map,v-px*1.4).rgb)*.24;s+=(texture2D(map,v+px*3.3).rgb+texture2D(map,v-px*3.3).rgb)*.12;s+=(texture2D(map,v+px*5.2).rgb+texture2D(map,v-px*5.2).rgb)*.04;gl_FragColor=vec4(s,1.);}',{map:null,px:new T.Vector2}),
  last=mat(`uniform sampler2D map;uniform sampler2D soft;uniform sampler2D g1;uniform sampler2D g2;uniform float time;uniform float shape;
   void main(){vec4 b=texture2D(soft,v);vec3 c=mix(texture2D(map,v).rgb,b.rgb,smoothstep(.06,.3,b.a));c+=texture2D(g1,v).rgb*.55+texture2D(g2,v).rgb*.5;
   vec2 q=(v-.5)*vec2(min(shape,1.7),1.);c*=1.-.5*smoothstep(.35,1.05,length(q)*1.15);
   float l=dot(c,vec3(.25,.65,.1));c=mix(vec3(l),c,1.1);c*=mix(vec3(.93,.97,1.1),vec3(1.05,1.,.95),smoothstep(.0,.55,l));
   gl_FragColor=vec4(c*1.12,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+time*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;}`,{map:null,soft:null,g1:null,g2:null,time:0,shape:1.5});last.toneMapped=true;
  const pass=(m,to)=>{q.material=m;R.setRenderTarget(to);R.render(s2,c2)},glow=(from,a,b)=>{const u=gauss.uniforms;u.map.value=from;u.px.value.set(1/a.width,0);pass(gauss,a);u.map.value=a.texture;u.px.value.set(0,1/a.height);pass(gauss,b)};let W0=0,H0=0;
  return(w,h)=>{const k=R.getPixelRatio(),W=Math.max(8,Math.floor(w*k)),H=Math.max(8,Math.floor(h*k));
   if(W!==W0||H!==H0){W0=W;H0=H;main.setSize(W,H);soft.setSize(W>>1,H>>1);for(const b of[b1,b2])b.setSize(W>>2,H>>2);for(const b of[b3,b4])b.setSize(Math.max(2,W>>4),Math.max(2,H>>4))}
   R.setRenderTarget(main);R.render(S,cam);R.shadowMap.autoUpdate=false;
   let u=blurM.uniforms;u.map.value=main.texture;u.dz.value=main.depthTexture;u.eye.value.set(cam.near,cam.far,0);u.foc.value.set(lens.far,lens.blur);u.px.value.set(.013*H/W,.013);pass(blurM,soft);
   pick.uniforms.map.value=main.texture;pick.uniforms.px.value.set(1/W,1/H);pass(pick,b1);glow(b1.texture,b2,b1);glow(b1.texture,b3,b4);glow(b4.texture,b3,b4);
   u=last.uniforms;u.map.value=main.texture;u.soft.value=soft.texture;u.g1.value=b1.texture;u.g2.value=b4.texture;u.time.value=(u.time.value+.37)%7;u.shape.value=w/h;pass(last,null);R.shadowMap.autoUpdate=true}})();
 let sizeW=0,sizeH=0,pace=16,seen=0,counted=0;
 const api={stands,men,sun,SUN,T,S,cam,R,ball,card,sign,coin,tele,flags,D,person,start(){men.start();mn=0;card.visible=sign.visible=coin.visible=tele.visible=false;for(const f of flags)f.visible=false},
  crowd(t,joy){timeU.value=t;joyU.value=joy},zone(y,k){zoneU.value=[y,k]},get night(){return nightU.value>0},
  /* day or night: the same stadium with other lights */
  look(n){if(n&&!envs.night)envs.make();nightU.value=n?1:0;S.environment=n?envs.night:envs.day;S.environmentIntensity=n?.5:.95;R.toneMappingExposure=n?1:.82;S.fog.color.set(n?'#0a1230':'#b9c9d6');S.fog.near=n?70:120;S.fog.far=n?480:620;
   sun.color.set(n?'#f2f6ff':'#fff0d8');sun.intensity=n?3.6:4.1;for(const l of floods)l.visible=!!n;for(const o of only)o.visible=!!n;lamp.color.set('#fffdf4').multiplyScalar(n?5:1);for(const m of[red,gold])m.emissiveIntensity=n?.95:.35;
   for(const [m,c] of[[con,'#8d8a86'],[dark,'#3b3a3d'],[seat,'#6d0f28'],[steel,'#d5d8da'],[under,'#5b6066']])m.color.set(c).multiplyScalar(n?(m===under||m===steel?.12:.3):1);for(const m of turfs)m.envMapIntensity=n?.12:turfs[1]===m?1:.6;netm.opacity=n?.6:.42},
  /* a phone that cannot keep up gets a slightly softer picture, not a slower one */
  draw(focus,w,h){
   men.finish();
   mg.setDrawRange(0,mn);mg.attributes.position.needsUpdate=mg.attributes.color.needsUpdate=true;
   const s=focus[2],f=nightU.value?NIGHT:SUN;sun.position.set(focus[0]+f.x*60,focus[1]+f.y*60,f.z*60);sun.target.position.set(focus[0],focus[1],0);const c=sun.shadow.camera;if(c.right!==s){c.left=c.bottom=-s;c.right=c.top=s;c.near=5;c.far=130;c.updateProjectionMatrix()}
   const now=performance.now(),gap=now-seen;seen=now;if(gap<250){pace=pace*.94+gap*.06;if(++counted>50&&pace>38&&sharp>.5){sharp*=.8;counted=0;pace=16;sizeW=0}}
   const d=Math.min(2,devicePixelRatio||1)*sharp;if(sizeW!==w||sizeH!==h){sizeW=w;sizeH=h;R.setPixelRatio(d);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
   cam.updateMatrixWorld();blades.place();lens&&fx&&sharp>.6?fx(w,h):R.render(S,cam)},
  /* lens: how far away the sharp part is, and how soft the rest gets. null is the plain picture */
  get lens(){return fx?lens:null},set lens(v){lens=v}};
 return api}
/* ---------- playing a step ---------- */
const W=(x,y,z=0)=>[x-34,-y,z];
const ballKeys=s=>s.b3||s.b;
function ballAt(s,u){const k=ballKeys(s);if(!k)return null;const b=Film.where(k,u);return{...b,z:b.z*LIFT}}
/* People in the films stand a little away from the ball so that the drawings do not cover each other.
   In 3D they have to reach it, so everyone who plays the ball is moved next to it for the whole step. */
const PLAY=/back|kick|head|hand/;
function reach(s){
 return s._reach??=(s.a||[]).map(([kit,keys,o={}],i)=>{
  if(!ballKeys(s)||kit==='ref'||kit==='as'||o.stay)return[0,0];
  const hit=(o.p||[]).find(q=>/_kick/.test(q[1])),play=hit||(o.p||[]).find(q=>PLAY.test(q[1])),thrower=(o.p||[]).some(q=>/throw|lift|hold/.test(q[1]));if(thrower||kit==='gk'&&!play)return[0,0];
  let t=null,best=99;const len=s.d||6;
  if(o.hit!==undefined)t=o.hit;else if(play){const from=play[0];for(let u=Math.max(0,from-.7);u<from+.7;u+=.05){const b=ballAt(s,u),p=Film.where(keys,u),d=Math.hypot(b.x-p.x,b.y-p.y);const go=ballAt(s,u+.05);if(/hand|head/.test(play[1])?d<best:Math.hypot(go.x-b.x,go.y-b.y)>.05){t=u;best=d;if(!/hand|head/.test(play[1]))break}}if(t===null)t=from}
  else for(let u=0;u<len;u+=.05){const b=ballAt(s,u),p=Film.where(keys,u),d=Math.hypot(b.x-p.x,b.y-p.y);if(d<best-.01){best=d;t=u}}
  const b=ballAt(s,t),p=Film.where(keys,t),d=Math.hypot(b.x-p.x,b.y-p.y);if(d>(play?5:3.3))return[0,0];
  let kicks=null;if(hit){const e=ballAt(s,Math.min(len,t+.7)),far=Math.hypot(e.x-b.x,e.y-b.y);kicks={clip:far<4&&far>.2?'tap':i%2?'strike':'kick'}}
  let vx=0,vy=0;const n=ballAt(s,t+.12);vx=n.x-b.x;vy=n.y-b.y;const v=Math.hypot(vx,vy);
  let x,y;if(kicks){const m=Men.moves()[kicks.clip].ball,l=v>.03?v:Math.hypot(b.x-p.x,b.y-p.y)||1,fx=v>.03?vx/l:(b.x-p.x)/l,fy=v>.03?vy/l:(b.y-p.y)/l,f=(m[1]+.1)*SIZE,g=m[0]*SIZE;x=b.x-fx*f+fy*g;y=b.y-fy*f-fx*g;const o2=[x-p.x,y-p.y];o2.kick={...kicks,t,dir:[fx,fy],off:[x-b.x,y-b.y],stay:v<=.03};return o2}
  if(play&&/hand/.test(play[1])){x=b.x+.8;y=b.y}else if(play&&/head/.test(play[1])){x=b.x-.25;y=b.y+.1}else if(play&&v>.03){vx/=v;vy/=v;const side=(p.x-b.x)*-vy+(p.y-b.y)*vx>0?1:-1;x=b.x-vx*.42-vy*.13*side;y=b.y-vy*.42+vx*.13*side}
  else{const q=d||1,far=Film.where(keys,0).go||best<1?.62:.8;x=b.x+(p.x-b.x)/q*far;y=b.y+(p.y-b.y)/q*far}
  return[x-p.x,y-p.y]})}
function cast(s,u){
 const move=reach(s),B=ballAt(s,u),len=s.d||6;
 const list=[...(s.a||[]).map((a,i)=>({kit:a[0],keys:a[1],o:a[2]||{},mv:move[i],i}))];
 return(s.real?l=>l:apart)(list.map(({kit,keys,o,mv,i})=>{
  const shown=(o.from===undefined||u>=o.from)&&(o.to===undefined||u<=o.to);
  const w=Film.where(keys,u);let p=null,prev=null;for(const q of o.p||[])if(q[0]<=u){prev=p;p=q}
  let x=w.x+mv[0],y=w.y+mv[1],z=0,roll=0;const forced=p?.[1].startsWith('!');
  const stand={clip:i%3===1?'wait':'idle',t:o.calm?.2:u*(i%2?.9:1)+i*1.37},idle=kit==='gk'?P.ready:stand,kind=n=>{const k=n?(P[KIND(n)]||(/ready/.test(n)?P.ready:stand)):idle;return k===STAND?stand:k};
  let pose=kind(p?.[1]),K=mv.kick,kq=0;const run=w.go&&(!forced)&&!(kit==='gk'&&p);if(K&&K.stay&&!/kick|back/.test(o.p.map(q=>q[1]).join()))K=null;
  if(run)pose=gait(w.far,w.v);
  /* a kick is one whole recorded movement: the run-up, the ball at the right moment, and the step after it */
  if(K){const m=Men.moves()[K.clip],a=m.hit/30,z=(m.n-1)/30-a,q=(K.stay?Math.min(u,K.t):u)-K.t,ran=(o0=>o0.go||o0.start!==undefined)(Film.where(keys,K.t-.05)),later=Film.where(keys,Math.min(len,K.t+.5)).go&&!Film.where(keys,K.t).go,from=ran?-.34:-a,till=later?.42:z;
   if(q>=from&&q<=till){kq=Math.min(ran?clamp((q-from)/.26):1,later?clamp((till-q)/.24):1);pose={mix:[pose,{clip:K.clip,t:q+a},kq]}}
   else if(q<from&&!ran&&!run)pose={...stand,at:Men.pose({clip:K.clip,t:0}).h,ease:1},kq=1;else if(q>till&&!later&&!run){pose={...stand,at:Men.pose({clip:K.clip,t:9}).h};kq=1}}
  /* look where you run, where you kick, or at the ball */
  let dx=0,dy=-1;const face=B||{x:34,y:kit==='gk'?30:12};
  if(kq>.3)[dx,dy]=K.dir;else if(run||forced&&w.go)[dx,dy]=[w.dx,w.dy];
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
  const key=run?'run':kq?'kick':p?.[1]||'';return{kit,i,x,y,z,pose,turn:Math.atan2(-dx,-dy),roll,shown,name:p?.[1].replace('!','')||'',o,run,key,kick:kq?K:null,see:B&&!/dive|fall|down|slide/.test(p?.[1]||'')?[B.x,B.y,B.z]:null}}))}
/* two bodies never stand in the same place: whoever is not playing the ball makes room */
function apart(all){for(let i=0;i<all.length;i++)for(let j=0;j<i;j++){const a=all[i],b=all[j];if(!a.shown||!b.shown)continue;const low=/fall|down|slide/.test(a.name+b.name)?1.05:.72,dx=a.x-b.x,dy=a.y-b.y,d=Math.hypot(dx,dy);if(d>=low)continue;const q=low-d,ux=d>.05?dx/d:1,uy=d>.05?dy/d:0,ka=a.kick?0:b.kick?1:.5;a.x+=ux*q*ka;a.y+=uy*q*ka;b.x-=ux*q*(1-ka);b.y-=uy*q*(1-ka)}return all}
/* the part of the pitch a step uses, so that the TV and top views always hold everybody */
function room(s){
 if(s._room)return s._room;const len=s.d||6,X=[],Y=[],Q=s._pts=[];
 for(let u=0;u<=len;u+=len/12){for(const p of cast(s,u))if(p.shown){if(p.kit!=='as'||p.o.p&&!p.o.extra)Q.push([p.x,p.y,u]);if((p.kit!=='gk'||p.y<9)&&p.kit!=='as'&&!(p.kit==='ref'&&p.x<-1)){X.push(p.x);Y.push(p.y)}}const b=ballAt(s,u);if(b){X.push(b.x);Y.push(Math.max(b.y,-2));Q.push([b.x,Math.max(b.y,-2),u])}}
 for(const m of s.m||[]){if(m[0]==='area'){X.push(m[1],m[3]);Y.push(m[2],m[4])}if(m[0]==='circle'){X.push(m[1]-m[3],m[1]+m[3]);Y.push(m[2]-m[3],m[2]+m[3])}if(m[0]==='screen'){X.push(m[1]);Y.push(m[2])}}
 if(s.m)for(const m of s.m){if(m[0]==='area')Q.push([m[1],m[2]],[m[3],m[4]],[m[1],m[4]],[m[3],m[2]]);if(m[0]==='circle')for(const k of[-1,1])Q.push([m[1]+k*m[3],m[2]],[m[1],m[2]+k*m[3]]);if(m[0]==='screen')Q.push([m[1],m[2]]);if(m[0]==='dist')Q.push(m[1],m[2])}
 if(s.v==='wide'&&!s.z){Q.length=0;Q.push([0,0],[68,0],[4,92],[64,92]);return s._room=[34,52.5,46,46]}
 const f=s.z||[34,18];if(!X.length){X.push(f[0]);Y.push(f[1])}const a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),d=Math.max(...Y);
 return s._room=[(a+b)/2,(c+d)/2,Math.max(3.2,(b-a)/2),Math.max(3.2,(d-c)/2)]}
/* In the flat drawing a line sits 1.3 m in front of a player, where the boots are drawn. In 3D it touches the body */
const lineY=(s,y)=>s.real||!s.night||y>52.4?y:y+1;
/* ---------- the camera of the film ---------- */
/* a soft way through the places a shot gives: [x, y on the pitch, height] */
const through=(k,q)=>{if(k.length===1)return k[0];const n=k.length-1,i=Math.min(n-1,Math.floor(q*n)),t=q*n-i,a=k[Math.max(0,i-1)],b=k[i],c=k[i+1],d=k[Math.min(n,i+2)];return b.map((_,j)=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))};
const glide=q=>q*q*q*(q*(q*6-15)+10);
function cine(s,now,people,B,shape){
 const wide=f=>Math.atan(Math.tan(f*PI/360)*clamp(1.5/shape,1,1.5))*360/PI,sway=(a,b)=>Math.sin(now*a+b)*.6+Math.sin(now*a*2.3+b*3)*.4;
 if(s.cine){
  const i=Math.max(0,s.cine.findLastIndex(c=>now>=c.t[0])),c=s.cine[i],q=clamp((now-c.t[0])/(c.t[1]-c.t[0])),e=c.even?mix(q,glide(q),.35):glide(q),at=through(c.at,e),to=through(c.to,e),f=through(c.f||c.to,e);
  return{at:W(at[0]+sway(.9,i)*.02,at[1]+sway(.7,2)*.02,at[2]+sway(1.1,4)*.012),to:W(to[0],to[1],to[2]+sway(.8,1)*.01),fov:wide(mix(c.fov[0],c.fov[1]??c.fov[0],e)),shot:i,focus:W(...f),blur:c.blur??1.6}}
 /* any other short play: low and close beside the play, drifting along with the ball */
 const a=people.find(p=>p.o.ring&&p.shown)||people.find(p=>p.kit==='us')||people[0],b=B&&B.y<70?B:a,x=mix(b.x,a.x,.5),y=mix(b.y,a.y,.5),d=clamp(Math.hypot(b.x-a.x,b.y-a.y)*1.05+7.5,9,34),side=x<16?1:-1,g=.85+now*.05,h=1.5+d*.17;
 return{at:W(clamp(x+side*Math.sin(g)*d,-4,72),y+Math.cos(g)*d,h),to:W(x,y-1,.9),fov:wide(40),shot:0,soft:1,focus:W(a.x,a.y,1),blur:.9}}
/* ---------- where the camera stands ---------- */
function view(name,s,u,people,B,shape){
 const [cx,cy,rx,ry]=room(s),fat=clamp(1.42/shape,1,1.5);
 const wide=s.v==='wide',f=s.z||(wide?[34,52.5,1]:[34,18,1]);
 const tele=(s.m||[]).find(m=>m[0]==='screen');let near=B||(tele?{x:tele[1],y:tele[2],z:1}:{x:f[0],y:f[1],z:0}),aim=[mix(cx,near.x,.12),mix(cy,near.y,.12)],line=(s.m||[]).find(m=>m[0]==='line');
 if(s.focus&&name!=='top'){const[x,y]=s.focus;near={x,y,z:0};aim=[x,y];if(B&&Math.hypot(B.x-x,B.y-y)>22)B=null}
 const ref=people.find(p=>p.kit==='ref'&&p.shown),eye=people.find(p=>p.kit==='us'&&p.o.ring)||people.find(p=>p.kit==='us')||people.find(p=>p.kit!=='ref'&&p.kit!=='as');
 if(s.ball)switch(name){case'top':return{at:W(cx,cy+.03,1.5),to:W(cx,cy,BALL),fov:34};case'ref':return{at:W(cx+.75,cy+.95,.75),to:W(cx,cy,BALL),fov:36};case'line':return{at:W(cx-1.35,cy,.2),to:W(cx,cy,BALL),fov:34};case'goal':return{at:W(cx,cy-1.35,.3),to:W(cx,cy,BALL),fov:34};case'eyes':return{at:W(cx+.1,cy+.9,1),to:W(cx,cy,BALL),fov:40};default:return{at:W(cx-.7,cy+1.1,.5),to:W(cx,cy,BALL),fov:34}}
 if(s.low){const to=W(cx,cy,s.low);switch(name){case'top':return{at:W(cx,cy+1.5,2.1),to,fov:34};case'ref':return{at:W(cx+1.1,cy+1.5,s.low+.35),to,fov:34};case'line':return{at:W(cx-1.9,cy+.25,s.low+.05),to,fov:34};case'goal':return{at:W(cx+.4,cy-1.9,s.low+.25),to,fov:34};case'eyes':return{at:W(cx+.2,cy+1.3,s.low+.5),to,fov:40};default:return{at:W(cx-.7,cy+1.8,s.low+.25),to,fov:34}}}
 if(s.close)switch(name){case'top':return{at:W(cx,cy+1.2,9),to:W(cx,cy,.6),fov:40};case'ref':return{at:W(cx+3.4,cy+4,1.95),to:W(cx,cy,1),fov:40};case'line':return{at:W(cx-5.4,cy,1.3),to:W(cx,cy,1),fov:32};case'goal':return{at:W(cx,cy-5.6,1.5),to:W(cx,cy,1),fov:32};case'eyes':return{at:W(cx+.7,cy+2.7,1.7),to:W(cx,cy,.95),fov:44}}
 if(name==='top'){const h=Math.max(ry+2.2,(rx+2.4)*fat/1.42)*2.72+2;return{at:W(aim[0],aim[1]+.02,h),to:W(aim[0],aim[1],0),fov:40}}
 if(s.o2)switch(name){case'ref':return{at:W(56,70,2.3),to:W(30,47,.6),fov:50};case'line':return{at:W(-4.6,52.5,3.2),to:W(34,52.5,.4),fov:40};case'goal':return{at:W(34,-6,5),to:W(34,40,0),fov:40};case'eyes':return{at:W(24,72,1.8),to:W(36,40,.9),fov:54}}
 if(!people.length)switch(name){case'ref':return{at:W(cx+rx*.5+3,cy+ry+9,1.95),to:W(cx,cy-ry*.3,.6),fov:46};case'eyes':return{at:W(cx-1,cy+ry+3,1.75),to:W(cx,Math.min(cy,2),.8),fov:54}}
 if(name==='ref'){const at=ref?[ref.x,ref.y]:[aim[0]+(aim[0]>34?-11:11),aim[1]+9];return frameUp(W(...at,1.95),people,ref,near,shape,B,24)}
 if(name==='line'&&s.along)return s.along==='touch'?{at:W(-.02,near.y+7.5,1.5),to:W(-.02,near.y,.2),fov:34}:{at:W(30.7,-.02,1.35),to:W(34,Math.min(-.02,near.y*.6),.15),fov:44};
 if(name==='line'){const y=line?lineY(s,line[1]):near.y,shut=people.some(p=>p.shown&&p.x<5&&Math.abs(p.y-y)<1.6),at=W(s.right?72.6:-4.6,y+.01,s.real?3.2:shut?3.5:1.85);return line?{at,to:s.real?W(s.focus[0],y,.9):W(34,y,.5),fov:s.real?clamp(620/Math.abs(s.focus[0]-(s.right?72.6:-4.6)),13,30):22}:frameUp(at,people,null,near,shape,B,14)}
 if(name==='goal')return wide?{at:W(34,-7,6),to:W(aim[0],aim[1],0),fov:clamp(1500/(aim[1]+20),18,40)}:frameUp(W(mix(34,aim[0],.25),-5.6,s.real?6.5:4.3),people,null,near,shape,B,s.real?14:24);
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
 const back=n([side,-.84,s.close?.22:s.night?.36:.5]),right=n(x3([0,0,1],back)),up=x3(back,right),tall=s.close?1.95:s.v==='wide'&&!s.z?4:2.7,P3=(s._pts.length?s._pts.filter(p=>p[2]===undefined||p[2]>=from&&p[2]<=till):[[s.z?.[0]??34,s.z?.[1]??18]]).flatMap(p=>[W(p[0]-.7,p[1],0),W(p[0]+.7,p[1],0),W(p[0]-.7,p[1],tall),W(p[0]+.7,p[1],tall)]);
 const tv=Math.tan(18*PI/180),th=tv*shape,least=s.close?6:12;let to=[0,1,2].map(i=>P3.reduce((a,p)=>a+p[i],0)/P3.length),d=60;
 for(let i=0;i<30;i++){let l=9,r=-9,b=9,t=-9;for(const p of P3){const q=p.map((v,i)=>v-to[i]),z=Math.max(1,d-dot(q,back)),X=dot(q,right)/z/th,Y=dot(q,up)/z/tv;l=Math.min(l,X);r=Math.max(r,X);b=Math.min(b,Y);t=Math.max(t,Y)}
  const mx=(l+r)/2*th*d,my=((b+t)/2-(s.close?0:s.night?-.2:-.06))*tv*d;to=to.map((v,i)=>v+(right[i]*mx+up[i]*my)*.8);d=Math.max(least,d*mix(1,Math.max((r-l)/1.82,(t-b)/(s.night?1.38:1.6)),.7))}
 return s._fit[key]=[to.map((v,i)=>v+back[i]*d),to]}
/* ---------- one stadium for the whole app: it moves to whichever page needs it ---------- */
let made=null;
async function get(){
 await load();if(made)return made;
 const cv=Object.assign(document.createElement('canvas'),{className:'gl'}),sim=made=open(cv);
 /* a phone that is short of memory takes the 3D picture away. This one is given up, and the next get() builds a new one */
 cv.addEventListener('webglcontextlost',()=>{if(made===sim)made=null;sim.lost=true;cv.remove();sim.onlost?.()});
 return sim}
function open(cv){
 const E=build(cv),{T,D}=E;let now=null,last=null,grow=1,angle='tv',lastT=0;const look={yaw:0,pitch:0,zoom:1};
 const v=new T.Vector3,put=p=>{v.set(...p).project(E.cam);return v.z>1||v.z<-1?null:[(v.x+1)/2,(1-v.y)/2]};
 const joyful=s=>s._joy??=((s.m||[]).find(m=>m[0]==='tag'&&/^(Goal|Winner)/.test(m[1][0]))||[])[5];
 /* from one movement to the next in a quarter of a second, and heads that follow the ball */
 let was=new Map,wasS=null;
 function move(s,p,u,dt){
  if(wasS!==s){was=new Map;wasS=s}
  let pose=Men.pose(p.pose,u+p.i*1.3);if(p.pose.at)pose={q:pose.q,h:[pose.h[0]+p.pose.at[0],pose.h[1]+p.pose.at[1],pose.h[2]]};
  let turn=p.turn;const o=was.get(p.i);
  if(p.see){const dx=p.see[0]-p.x,dy=-(p.see[1]-p.y),a=Math.atan2(-dx,dy)-turn,yaw=Math.atan2(Math.sin(a),Math.cos(a)),d=Math.hypot(dx,dy);if(d>.5)pose=Men.lookAt(pose,yaw*clamp((2.6-Math.abs(yaw))/.8),clamp(Math.atan2(p.see[2]*1-1.3,d),-.5,.45)*.7)}
  if(o&&dt>0&&dt<.3&&u>=o.u){
   if(o.key!==p.key){o.from=o.pose;o.since=0;o.key=p.key}
   if(o.from){o.since+=dt;const k=o.since/.26;if(k>=1)o.from=null;else pose=Men.blend(o.from,pose,ease(k))}
   const a=turn-o.turn;turn=o.turn+Math.atan2(Math.sin(a),Math.cos(a))*(1-Math.exp(-dt*11));Object.assign(o,{pose,turn,u})}
  else was.set(p.i,{pose,turn,u,key:p.key});
  return{pose,turn}}
 /* u is the moment in the play, mu the time on the clock: in slow motion they are not the same. The lines and words follow the clock */
 let lastU=0;
 function frame(note,s,u,dt,w,h,Tx,N,mu=u){
  const film=angle==='film',play=s.warp?Math.max(1e-4,Math.min(dt,u-lastU)):dt;lastU=u;
  if(!!s.night!==E.night)E.look(s.night);E.zone(0,0);E.start();const B=ballAt(s,u),people=cast(s,u),V=film?cine(s,mu,people,B,w/h):view(angle,s,u,people,B,w/h);
  /* the camera glides to its new place */
  const c=calm()||!now||dt===0&&!last||film&&(!V.soft||last?.s!==s||last.angle!==angle)?1:film?1-Math.exp(-dt*2.6):1-Math.exp(-dt*(last&&last.angle!==angle||last?.s!==s?5.5:7));last={angle,s};
  if(!now||c===1)now={at:[...V.at],to:[...V.to],fov:V.fov};else{now.at=now.at.map((a,i)=>mix(a,V.at[i],c));now.to=now.to.map((a,i)=>mix(a,V.to[i],c));now.fov=mix(now.fov,V.fov,c)}
  const cam=E.cam,inside=Math.hypot(now.at[0]-V.at[0],now.at[1]-V.at[1],now.at[2]-V.at[2])<1.2;
  /* dragging looks around */
  let at=now.at,to=now.to;if(look.yaw||look.pitch){const own=/ref|eyes|line/.test(angle),o=own?at:to,q=own?to:at,r=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],L=Math.hypot(...r),yaw=Math.atan2(r[1],r[0])+look.yaw,pit=clamp(Math.asin(r[2]/L)+look.pitch*(own?-1:1),own?-1.2:.04,1.5),n=[o[0]+Math.cos(yaw)*Math.cos(pit)*L,o[1]+Math.sin(yaw)*Math.cos(pit)*L,o[2]+Math.sin(pit)*L];if(own)to=n;else at=n}
  cam.position.set(...at);cam.up.set(0,angle==='top'?1:0,angle==='top'?0:1);cam.lookAt(...to);const fv=look.zoom===1?now.fov:Math.atan(Math.tan(now.fov*PI/360)/look.zoom)*360/PI;let near=.15;
  /* a step near our own goal: the camera looks through the stand behind it. The picture starts just before the edge of the pitch */
  if(s.open&&angle==='tv'){const f=to.map((q,i)=>q-at[i]),l=Math.hypot(...f);near=Math.max(.15,Math.min(...[-36,36].map(x=>((x-at[0])*f[0]+(-109-at[1])*f[1]-at[2]*f[2])/l)))}
  if(Math.abs(cam.fov-fv)>.01||Math.abs(cam.near-near)>.01){cam.fov=fv;cam.near=near;cam.updateProjectionMatrix()}
  E.lens=film?{far:Math.max(1,(V.focus[0]-at[0])*(to[0]-at[0])+(V.focus[1]-at[1])*(to[1]-at[1])+(V.focus[2]-at[2])*(to[2]-at[2]))/Math.hypot(to[0]-at[0],to[1]-at[1],to[2]-at[2]),blur:look.yaw||look.pitch?0:V.blur}:null;
  /* people and ball are drawn larger when the camera is far away, so they stay easy to see */
  grow=mix(grow,s.close?1:/tv|top/.test(angle)?clamp(Math.hypot(V.at[0]-V.to[0],V.at[1]-V.to[1],V.at[2]-V.to[2])/(angle==='top'?s.short?13:20:21),1,s.v==='wide'?s.short?4:2.6:s.short?2.2:1.6):1,c);const big=grow;
  const heads=[];let hold=null,fl=0;
  if(s.o2)Film.squad(s.o2,u).forEach((p,i)=>{const face=[34-p.x,52.5-p.y];if(p.a>0)E.person(p.kit,Men.pose(p.go?{clip:'jog',t:u+i*.37}:{clip:i%3?'idle':'wait',t:u+i*.77}),p.x-34,-p.y,0,p.go?Math.atan2(-p.go[0],-p.go[1]):Math.atan2(-face[0],-face[1]),0,i+(p.kit==='them'?3:0),false,big,/us|them/.test(p.kit)?i%11+2:1)});
  for(const p of people){
   if(!p.shown)continue;const hide=V.hide===p.i&&inside;
   if(p.o.ring&&!hide){const t=calm()?0:mu*.9%1;D.ring(p.x,p.y,.62,.09,'#ffffff');if(!calm())D.ring(p.x,p.y,.62+t*.5,.06,'#ffffff',1-t)}
   const body=move(s,p,u,play),ex=p.kick?(big-1)*p.kick.off[0]:0,ey=p.kick?(big-1)*p.kick.off[1]:0,num=p.kit==='gk'?1:p.kit==='us'||p.kit==='them'?[9,4,7,10,5,11,8,3,6,2][(p.i*3+(p.kit==='us'?0:1))%10]:0;
   const q=E.person(p.kit,body.pose,p.x-34+ex,-p.y-ey,p.z,body.turn,p.roll,p.i*2+(p.kit==='them'?1:0),hide,big,num);if(s.night&&!hide){const k=big*(p.roll||/fall|down|slide/.test(p.name)?.4:1),f=1/(1+p.z*2),c=Math.cos(body.turn),n=Math.sin(body.turn),[hx,hy]=body.pose.h,X=p.x+ex+(hx*c-hy*n)*SIZE*big,Y=p.y+ey-(hx*n+hy*c)*SIZE*big;D.spot(X,Y,.55*big,.42*f);for(const [dx,dy] of[[-1.5,-1.1],[-.75,1.75],[1.35,.95]])D.fade(X,Y,dx*k,dy*k,.17*big,.2*f)}
   p.head=q.head;p.shin=q.shin;p.neck=q.neck;p.faces=body.turn;heads.push(p);
   const n=p.name;
   if(!hide&&/yellow|red$/.test(n)){E.card.visible=true;E.card.position.copy(q.R).add(v.set(0,0,.17));E.card.rotation.set(0,0,p.turn);const c1=/yellow/.test(n)?'#ffd21f':'#e8142c';E.card.material.color.set(c1);E.card.material.emissive.set(c1)}
   if(!hide&&/board/.test(n)){E.sign.visible=true;E.sign.position.copy(q.L).add(q.R).multiplyScalar(.5);E.sign.position.z+=.26;E.sign.rotation.set(0,0,p.turn)}
   if(p.kit==='as'&&!p.run){const f=E.flags[fl++%3];f.visible=true;f.position.copy(q.R);const up=/up/.test(n),side=/side/.test(n);f.rotation.set(up?0:side?0:0,up?0:side?PI/2:PI*.82,0)}
   if(/throw90|lift|hold/.test(n)&&!p.run)hold=[(q.L.x+q.R.x)/2,(q.L.y+q.R.y)/2,(q.L.z+q.R.z)/2,/hold/.test(n)?p.turn:null]}
  /* the ball, in someone's hands or on the grass */
  if(B||hold){let bx,by,bz;if(hold&&(!B||B.z>2.3)){[bx,by,bz]=hold;if(hold[3]!==null){bx-=Math.sin(hold[3])*.1;by+=Math.cos(hold[3])*.1}}else{bx=B.x-34;by=-B.y;bz=B.z+BALL*big}
   E.ball.scale.setScalar(big);
   E.ball.visible=true;E.ball.position.set(bx,by,bz);if(B){const a=Math.atan2(-(B.dy||-1),B.dx||0);E.ball.rotation.set(0,0,0);v.set(-Math.sin(a),Math.cos(a),0);E.ball.quaternion.setFromAxisAngle(v,(B.far||0)/(BALL*2.2))}
   /* a trail shows where the ball has been */
   if(B&&B.go&&!calm())for(let i=0;i<14;i++){const a=ballAt(s,u-i*.028),b=ballAt(s,u-(i+1)*.028);if(u-(i+1)*.028<0||Math.hypot(a.x-b.x,a.y-b.y)>3)break;D.strip(W(a.x,a.y,a.z+BALL),W(b.x,b.y,b.z+BALL),.17*(1-i/14),'#ffffff',.5*(1-i/14))}
  }else E.ball.visible=false;
  const thick=angle==='top'||s.v==='wide'&&angle==='tv'?2.2:1;
  const glows=film&&E.lens,hot=glows?2.3:1;
  for(const m of s.m||[]){const u=mu,[k,...a]=m;
   if(k==='area'){const q=clamp((u-a[5])/.5);if(q)D.area(a[0],a[1],a[2],a[3],a[4],q)}
   if(k==='zone'){const q=clamp((u-a[1])/.4);if(q&&s.night)E.zone(lineY(s,a[0]),q);else if(q){D.area(0,0,68,a[0],'#ff3f5a2c',q);for(let x=0;x<68;x+=2)D.area(x,0,x+1,a[0],'#ff3f5a20',q)}}
   if(k==='line'&&glows){const t=clamp((u-a[1])/1.1),q=ease(t),y=lineY(s,a[0]),o=people.find(p=>p.o.ring&&p.kit==='them')?.x??(s.cine?26:34),l=mix(o,0,q),r=mix(o,68,q);if(u>=a[1]){
     /* a wall of light that grows out of the defender and then settles */
     const live=.55+.45*(1-clamp((u-a[1]-1.1)/1.4)),H=1.25;D.strip(W(l,y,.03),W(r,y,.03),.1,'#ff1048',1,hot);D.strip(W(l,y,.025),W(r,y,.025),.34,'#ff1048',.25,hot*.6);
     for(let i=0;i<12;i++){const z=i/12*H;D.quad(W(l,y,z),W(r,y,z),W(r,y,z+H/12),W(l,y,z+H/12),'#ff1450',.3*live*(1-i/12)**1.6,hot*.55)}
     if(t<1)for(const x of[l,r])for(let i=0;i<6;i++)D.quad(W(x-.05*(6-i),y,0),W(x+.05*(6-i),y,0),W(x+.02*(6-i),y,1.7),W(x-.02*(6-i),y,1.7),'#ffe3ea',.16*(1-t)**.3,hot*1.3)}}
   else if(k==='line'){const q=out(clamp((u-a[1])/.6)),y=lineY(s,a[0]);if(q){D.strip(W(34-34*q,y,.03),W(34+34*q,y,.03),.13*thick,'#ff2d1e');if(s.night)for(let i=0;i<5;i++)D.quad(W(34-34*q,y,i*.2),W(34+34*q,y,i*.2),W(34+34*q,y,i*.2+.2),W(34-34*q,y,i*.2+.2),'#ff2d3a',.2*(1-i/5)**2);else D.quad(W(34-34*q,y,0),W(34+34*q,y,0),W(34+34*q,y,2.3),W(34-34*q,y,2.3),'#ff3a2b',.13)}}
   if(k==='path'){const q=clamp((u-a[1])/a[2]);if(!q)continue;const Q=a[0],L=Q.slice(1).map((p,i)=>Math.hypot(p[0]-Q[i][0],p[1]-Q[i][1]));let left=L.reduce((x,n)=>x+n,0)*q;for(let i=0;i<L.length&&left>0;i++){const t=Math.min(1,left/L[i]);D.strip(W(...Q[i],.03),W(mix(Q[i][0],Q[i+1][0],t),mix(Q[i][1],Q[i+1][1],t),.03),.16*thick,'#ffffff');left-=L[i]}}
   if(k==='circle'){const q=out(clamp((u-a[3])/.7));if(q){D.ring(a[0],a[1],a[2],.12*thick,'#ffffff',1,64,q);if(q===1)D.disc(a[0],a[1],a[2],'#ffffff',.2)}}
   if(k==='dist'){const q=out(clamp((u-a[3])/.6)),p=[...a[0]],r=[...a[1]];if(p[2]!==undefined||r[2]!==undefined){p[2]=(p[2]||0)*.46;r[2]=(r[2]||0)*.46}if(q)D.strip(W(p[0],p[1],(p[2]||0)+.04),W(mix(p[0],r[0],q),mix(p[1],r[1],q),mix(p[2]||0,r[2]||0,q)+.04),.1*thick,'#ffffff')}
   /* a measuring tape around the ball, a chain around a neck, and the guards under the socks */
   if(k==='loop'&&!(u>a[7])){const q=ease(clamp((u-a[5])/a[6])),n=40,e=a[9]&&people[0]?.neck,X=e?e[0]+34:a[0],Y=e?-e[1]+.045:a[1],Z=e?e[2]:a[2];for(let i=0;i<n*q;i++){const f=(t,z)=>W(X+a[3]*Math.cos(t),Y+a[3]*Math.sin(t),Z+(a[4]||0)*-Math.sin(t)+z),t0=PI/2+i/n*2*PI,t1=PI/2+(i+1)/n*2*PI,g=a[8]||.02;D.quad(f(t0,-g),f(t1,-g),f(t1,g),f(t0,g),i%4||g<.012?'#ffffff':'#2b0811')}}
   if(k==='guard'&&u>a[0]){const q=clamp((u-a[0])/.5);for(const p of people)for(const j of['L','R']){const b=p.shin?.[j];if(!b)continue;const c=Math.cos(p.faces),n=Math.sin(p.faces),f=(k,x,o)=>[mix(b[0][0],b[1][0],k)+c*x-n*o,mix(b[0][1],b[1][1],k)+n*x+c*o,mix(b[0][2],b[1][2],k)];for(const[x,y]of[[-.045,-.015],[-.015,.015],[.015,.045]]){const d=v=>.062-Math.abs(v)*.5;D.quad(f(.22,x,d(x)),f(.22,y,d(y)),f(.72,y,d(y)-.02),f(.72,x,d(x)-.02),'#ffffff',.72*q)}}}
   if(k==='screen'){E.tele.visible=true;E.tele.position.set(a[0]-34,-a[1],1.7);E.tele.rotation.set(0,0,PI/2)}
   if(k==='coin'&&u>a[2]){const q=clamp((u-a[2])/1.8);E.coin.visible=true;E.coin.scale.setScalar(big*1.6);E.coin.position.set(a[0]-34,-a[1]-.55,1.15+7*q*(1-q));E.coin.rotation.set(PI/2+(q<1?q*40:0),0,0)}}
  const j=joyful(s),joy=j===undefined?0:clamp((mu-j)/.5);if(!calm()&&(joy||(lastT+=1)%2===0))E.crowd(mu,joy);
  const wideShadow=s.v==='wide'?(s.z?26:46):24;E.draw([now.to[0],now.to[1],wideShadow],w,h);
  /* names over heads, distances and counters go on the flat canvas on top */
  const g=note.getContext('2d'),dp=Math.min(3,devicePixelRatio||1);if(note.width!==Math.round(w*dp)||note.height!==Math.round(h*dp)){note.width=Math.round(w*dp);note.height=Math.round(h*dp)}g.setTransform(dp,0,0,dp,0,0);g.clearRect(0,0,w,h);
  const boxes=[],at2=(p,up=0)=>{const q=put(p);return q&&[q[0]*w,q[1]*h-up]};
  for(const m of s.m||[]){const u=mu,[k,...a]=m;
   if(k==='tag'&&u>=a[4]&&!(a[5]<u)&&(a[6]!=='film'||film)){
    const near=heads.filter(p=>!(V.hide===p.i&&inside)).map(p=>[Math.min(Math.hypot(p.x-a[1],(p.y-9-a[2])*.8),Math.hypot(p.x-a[1],p.y-a[2]))-(p.o.ring?3:0),p]).sort((x,y)=>x[0]-y[0])[0];let p;
    if(m[6]==='side')p=[w*.27,h*.3];else if(m[6]==='ball'&&B)p=at2(W(B.x,B.y,B.z+.5),20);else if(near&&near[0]<9)p=at2([near[1].head.x,near[1].head.y,near[1].head.z+.35],24);else p=at2(W(a[1],a[2],.3),0);
    if((s.real||film)&&(!p||p[0]<0||p[0]>w||p[1]<-30||p[1]>h))continue;
    p??=[w/2,h*.16];boxes.push([Tx(a[0]),p[0],p[1],a[3],clamp((u-a[4])/.3)])}
   if(k==='dist'&&u>a[3]+.3){const z=((a[0][2]||0)+(a[1][2]||0))/2*.46,p=at2(W((a[0][0]+a[1][0])/2,(a[0][1]+a[1][1])/2,z+.05),0);if(p)boxes.push([N(a[2]).replace(/ m$/,Tx([' m',' মি.'])),p[0],p[1],'plain',clamp((u-a[3]-.3)/.3)])}
   if(k==='part'&&u>a[4]){const q=clamp((u-a[4])/.35),A=at2(W(a[1],a[2],a[3]*big*1.1));if(A){const side=a[5]||1,B2=[clamp(A[0]+side*w*.24,w*.16,w*.84),A[1]-h*.02];const b=[Tx(a[0]),...B2,'plain',q];b.pin=A;boxes.push(b)}}
   if(k==='mins'){const q=clamp((u-a[2])/(a[3]-a[2]));Film.dial(g,w-clamp(w/10,40,64),clamp(w/10,40,64),clamp(w/12,30,52),mix(a[0],a[1],q)/a[4],N(Math.floor(mix(a[0],a[1],q)))+(q===1&&a[5]?Tx(a[5]):''),'#ffffff')}
   if(k==='grams'){const q=out(clamp((u-a[0])/1.2));if(q)Film.dial(g,w-clamp(w/10,40,64),clamp(w/10,40,64),clamp(w/12,30,52),q*.86,N(Math.round(430*q)),'#ffffff')}
   if(k==='stamp')Film.label(g,w,h,Tx(a[0]),w*.14,h*.07,'bad',1);
   if(k==='pips')Film.pips(g,w,h,a[0],u,N);
   if(k==='count'||k==='clock'){const cnt=k==='count',[t0,t1]=cnt?[a[1],a[2]]:[a[2],a[3]];if(u>=t0)Film.dial(g,w-clamp(w/12,34,56),clamp(w/12,34,56),clamp(w/16,24,44),clamp((u-t0)/(t1-t0)),cnt?N(Math.min(a[0],Math.floor(clamp((u-t0)/(t1-t0))*a[0])+1)):N(u>=t1?'1:00':'0:'+String(Math.floor((u-t0)/(t1-t0)*60)).padStart(2,'0')),cnt&&u>=t1?'#e0241c':'#ffffff')}
   if(k==='puff'){const q=(u-a[2])/.5;if(q>0&&q<1){const p=at2(W(a[0],a[1],(a[3]||1)*LIFT));if(p){g.save();g.globalAlpha=1-q;g.strokeStyle='#fff';g.lineWidth=3;for(let i=0;i<9;i++){const t=i*.698,r=w*.02+q*w*.05;g.beginPath();g.moveTo(p[0]+Math.cos(t)*r*.55,p[1]+Math.sin(t)*r*.55);g.lineTo(p[0]+Math.cos(t)*r,p[1]+Math.sin(t)*r);g.stroke()}g.restore()}}}}
  /* keep labels from covering one another */
  const half=b=>b[0].length*3.6+14,dialed=(s.m||[]).some(m=>/^(count|clock|mins)$/.test(m[0]));for(const b of boxes){b[1]=clamp(b[1],half(b)+8,w-half(b)-8);if(dialed&&b[1]+half(b)>w-112&&b[2]<132)b[2]=136}
  boxes.sort((a,b)=>a[2]-b[2]);for(let i=1;i<boxes.length;i++)for(let n=0;n<i;n++)if(Math.abs(boxes[i][1]-boxes[n][1])<half(boxes[i])+half(boxes[n])&&Math.abs(boxes[i][2]-boxes[n][2])<34)boxes[i][2]=boxes[n][2]+36;
  for(const b of boxes)if(b.pin){g.save();g.globalAlpha=b[4];g.strokeStyle=g.fillStyle='#ffffff';g.lineWidth=2.4;g.beginPath();g.moveTo(...b.pin);g.lineTo(b[1],b[2]);g.stroke();g.beginPath();g.arc(...b.pin,4.5,0,7);g.fill();g.restore()}
  for(const b of boxes)Film.label(g,w,h,...b)}
 return{cv,stage:E,frame,look,get angle(){return angle},set angle(a){angle=a;look.yaw=look.pitch=0},jump(){now=null}}}
return{ANGLES,FILM,KIT,able,get}})();
