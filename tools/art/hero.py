import sys
sys.argv=[sys.argv[0]]+(sys.argv[1:] or ['40'])
A=sys.argv[1:];sys.argv=['x','64','8']
src=open('props.py').read().split("if __name__")[0]
from lib import *
import man as MM
from man import *
W,H=int(A[1]),int(A[2]);SPP=int(A[3]);k,n=int(A[4]),int(A[5]);out=A[6];frames=A[0]
s=reset(W,H,SPP,False);s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.cycles.max_bounces=4
s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.07
world('#2a0714',.55)
_t=bpy.context.scene.world.node_tree;_b=next(q for q in _t.nodes if q.type=='BACKGROUND');_o=next(q for q in _t.nodes if q.type=='OUTPUT_WORLD')
_c=_t.nodes.new('ShaderNodeBackground');_lp=_t.nodes.new('ShaderNodeLightPath');_m=_t.nodes.new('ShaderNodeMixShader');_g=_t.nodes.new('ShaderNodeNewGeometry');_s=_t.nodes.new('ShaderNodeSeparateXYZ');_r=_t.nodes.new('ShaderNodeValToRGB')
_t.links.new(_g.outputs['Incoming'],_s.inputs[0]);_q=_t.nodes.new('ShaderNodeMath');_q.operation='MULTIPLY';_q.inputs[1].default_value=-1;_t.links.new(_s.outputs[2],_q.inputs[0]);_t.links.new(_q.outputs[0],_r.inputs[0])
_r.color_ramp.elements[0].position=.22;_r.color_ramp.elements[0].color=srgb('#841335');_r.color_ramp.elements[1].position=.8;_r.color_ramp.elements[1].color=srgb('#2c0612')
_t.links.new(_r.outputs[0],_c.inputs[0]);_c.inputs[1].default_value=.8;_t.links.new(_lp.outputs['Is Camera Ray'],_m.inputs[0]);_t.links.new(_b.outputs[0],_m.inputs[1]);_t.links.new(_c.outputs[0],_m.inputs[2]);_t.links.new(_m.outputs[0],_o.inputs[0])
ns={};i0=src.index('_ph=');i1=src.index('def poly');exec(src[i0:i1],globals())
rng=np.random.default_rng(7)
# ---------- grass
g=bpy.data.materials.new('g');g.use_nodes=True;t=g.node_tree;N=t.nodes;L=t.links;b=next(q for q in N if q.type=='BSDF_PRINCIPLED')
geo=N.new('ShaderNodeNewGeometry');sp=N.new('ShaderNodeSeparateXYZ');L.new(geo.outputs['Position'],sp.inputs[0])
pp=N.new('ShaderNodeMath');pp.operation='PINGPONG';pp.inputs[1].default_value=2.75;L.new(sp.outputs[1],pp.inputs[0])
rp=N.new('ShaderNodeMapRange');rp.inputs[1].default_value=1.3;rp.inputs[2].default_value=1.45;L.new(pp.outputs[0],rp.inputs[0])
mx=N.new('ShaderNodeMix');mx.data_type='RGBA';L.new(rp.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=srgb('#0d5a27');mx.inputs[7].default_value=srgb('#1c8a3d')
nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=6;nz.inputs['Detail'].default_value=8;L.new(geo.outputs['Position'],nz.inputs['Vector'])
hs=N.new('ShaderNodeHueSaturation');L.new(mx.outputs[2],hs.inputs['Color']);ad=N.new('ShaderNodeMath');ad.operation='ADD';ad.inputs[1].default_value=.45;L.new(nz.outputs[0],ad.inputs[0]);L.new(ad.outputs[0],hs.inputs['Value'])
L.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8;b.inputs['Specular IOR Level'].default_value=.12
mesh('gr',[(-60,-60,0),(60,-60,0),(60,9,0),(-60,9,0)],[(0,1,2,3)],g,False)
PT=H>W;CX,CY=(.75,-20.4) if PT else (1.1,-19.7)
m=170000;r=2.2+26*rng.random(m)**1.7;a=np.radians(90+rng.uniform(-42,42,m));x=CX+r*np.cos(a);y=CY-1+r*np.sin(a)
h=rng.uniform(.035,.075,m);w=.006+r*.0009;th=rng.uniform(0,2*np.pi,m);lx,ly=rng.normal(0,.022,m),rng.normal(0,.022,m)
V=np.stack([np.stack([x-w*np.cos(th),y-w*np.sin(th),0*x],1),np.stack([x+w*np.cos(th),y+w*np.sin(th),0*x],1),np.stack([x+lx,y+ly,h],1)],1).reshape(-1,3)
me=bpy.data.meshes.new('bl');me.vertices.add(m*3);me.vertices.foreach_set('co',V.ravel());me.loops.add(m*3);me.loops.foreach_set('vertex_index',np.arange(m*3));me.polygons.add(m);me.polygons.foreach_set('loop_start',np.arange(0,m*3,3));me.update();me.materials.append(g);link(bpy.data.objects.new('bl',me))
ln=mat('ln','#ffffff',.8,emit=.12)
def quad(x0,y0,x1,y1,z=.045):mesh('l',[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],ln,False)
quad(-34,-.06,34,.06)
for x in(-9.16,9.16):quad(x-.06,-5.5,x+.06,0)
quad(-9.16,-5.56,9.16,-5.44)
for x in(-20.16,20.16):quad(x-.06,-16.5,x+.06,0)
quad(-20.16,-16.56,20.16,-16.44)
# ---------- goal
post=mat('post','#ffffff',.2,coat=1,emit=.1);net=mat('net','#ffffff',.6,emit=.05)
P=lambda x,d,z:(x,d,z);gw,gh,gd=3.9,2.75,1.9
union('goal',[capsule((-gw,0,0),(-gw,0,gh),.085,.085,16,4),capsule((gw,0,0),(gw,0,gh),.085,.085,16,4),capsule((-gw,0,gh),(gw,0,gh),.085,.085,16,4)],post,0)
nn=[];r0=.0085
def seg(a,b):nn.append(capsule(a,b,r0,r0,4,1))
for i in range(0,41):
    x=-gw+2*gw*i/40;seg((x,0,gh),(x,gd*.6,gh));seg((x,gd*.6,gh),(x,gd,0))
for j in range(1,15):
    z=gh*j/15;d=gd*(1-.4*z/gh);seg((-gw,d,z),(gw,d,z))
    for x in(-gw,gw):seg((x,0,z),(x,d,z))
for j in range(0,6):
    y=gd*.6*j/6;seg((-gw,y,gh),(gw,y,gh))
    for x in(-gw,gw):seg((x,y,0),(x,y,gh))
union('net',nn,net,0)
# ---------- boards, crowd
bd=mat('bd','#7a0d28',.3,coat=.6,emit=.35);bg=mat('bg','#f9c83a',.35,emit=.7)
for i in range(-9,9):mesh('b',[(i*5+.05,5.6,0),(i*5+4.95,5.6,0),(i*5+4.95,5.7,.95),(i*5+.05,5.7,.95)],[(0,1,2,3)],bg if i%4==1 else bd,False)
tm=mat('tm','#fff4e6',.5,emit=1.2)
for i in range(-9,9):
    if i%4!=1:
        c=bpy.data.curves.new('n','FONT');c.body='OFFSIDE';c.size=.72;c.align_x='CENTER';c.align_y='CENTER';c.offset=.012;c.space_character=1.12;o=link(bpy.data.objects.new('n',c));c.materials.append(tm);o.location=(i*5+2.5,5.58,.47);o.rotation_euler=(math.pi/2,0,0)
conc=mat('c','#24060f',.9)
cols=['#7a1230','#a51b40','#f9c83a','#fff0e6','#5a0c22','#c9365a','#8a5233','#c98d67','#5c3421'];pal=[mat('p%d'%i,c,.75) for i,c in enumerate(cols)]
CR=[]
for r in range(20):
    yy=8+r*.95;z=1.1+r*.62
    mesh('st',[(-45,yy-.4,0),(45,yy-.4,0),(45,yy-.4,z),(-45,yy-.4,z),(45,yy+.6,z),(-45,yy+.6,z)],[(0,1,2,3),(3,2,4,5)],conc,False)
    for x in np.arange(-36,36,.62):
        if abs((x+36)%9-.5)<.6 or rng.random()>.95:continue
        CR.append((x+rng.normal(0,.05),yy,z,rng.choice(6,p=[.3,.24,.14,.1,.14,.08]),6+rng.integers(3),rng.random()*6.28,rng.random()))
bv,bf=ell((0,0,.32),(.24,.2,.36),None,9,6);hv,hf=ell((0,0,.83),(.16,.16,.18),None,9,6);av,af=capsule((.2,0,.5),(.3,0,1.15),.06,.05,5,1);aw,ag=capsule((-.2,0,.5),(-.3,0,1.15),.06,.05,5,1)
bv,hv,av,aw=[np.array(q,float) for q in(bv,hv,av,aw)]
crowd=[]
def crowd_at(T,joy):
    for o in crowd:me=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    crowd.clear();G={i:([],[],0) for i in range(9)}
    def add(i,v,f):
        A,B,c=G[i];A.append(v);B.append([tuple(q+c for q in x) for x in f]);G[i]=(A,B,c+len(v))
    for x,y,z,c,sk,ph,j in CR:
        up=max(0,math.sin(T*7+ph))*(.05+.3*joy*(.4+j));p=np.array((x,y,z+up));add(c,bv+p,bf);add(sk,hv+p,hf)
        if joy>.3+j*.5:add(sk,av+p,af);add(sk,aw+p,ag)
    for i,(A,B,c) in G.items():
        if A:crowd.append(mesh('cr',np.concatenate(A),[f for q in B for f in q],pal[i]))
# ---------- floodlights
lamp=mat('lamp','#fff3dc',.5,emit=26)
for x0 in(-17,-6.2,6.2,17):
    for i in range(5):
        for j in range(2):mesh('lm',[(x0-1.5+i*.62,27.6,14.6+j*.7),(x0-1+i*.62,27.6,14.6+j*.7),(x0-1+i*.62,27.6,15.1+j*.7),(x0-1.5+i*.62,27.6,15.1+j*.7)],[(0,1,2,3)],lamp,False)
area((-17,20,17),(0,-9,0),4,9000,'#fff0d8');area((17,20,17),(0,-9,0),4,9000,'#fff0d8')
area((-7,-6,5),(0,-13,1),2,900,'#ffb35c');area((7,-6,5),(0,-13,1),2,900,'#ff5c86');area((-10,-26,11),(0,-9,1),5,3600,'#ffe2d2');area((13,-22,9),(0,-8,1),5,1700,'#ff9db0');area((0,-6,20),(0,14,5),14,5500,'#ffc9c9')
# ---------- actors
US=skinset('us');GK=skinset('gk')
def mixp(a,b,t):
    t=max(0,min(1,t));t=t*t*(3-2*t);D=dict(z=0,lean=0,twist=0,L=(0,0,6),R=(0,0,6),AL=(0,15,18,8),AR=(0,15,18,8));o={}
    for q in D:
        u,v=a.get(q,D[q]),b.get(q,D[q]);o[q]=tuple(i+(j-i)*t for i,j in zip(u,v)) if isinstance(u,tuple) else u+(v-u)*t
    return o
lerp=lambda a,b,t:a+(b-a)*max(0,min(1,t));sm=lambda t:(lambda t:t*t*(3-2*t))(max(0,min(1,t)))
BALL=(0,-13.2);KT=1.42;IN=2.2
bl=ball((0,0,0),.165,(0,0,0),res=5)
FIN=dict(z=.0,lean=16,twist=-26,L=(-34,40,6),R=(78,4,-6),AL=(60,24,52,40),AR=(-60,24,44,30),kick=1)
LAND=dict(z=-.02,lean=10,L=(-10,30,8),R=(26,20,8),AL=(20,40,30,20),AR=(-10,40,30,20))
def striker(t):
    if t<1.12:
        u=t/1.12;x=lerp(-3.7,-.95,u);y=lerp(-18.6,-14.0,u);return run(t*1.75%1),x,y,math.radians(-31+8*u)
    if t<KT:
        u=(t-1.12)/(KT-1.12);return mixp(run(1.96%1),POSE['back'],u*1.5),lerp(-.95,-.36,u),lerp(-14.0,-13.42,u),math.radians(-23+8*u)
    if t<KT+.13:return mixp(POSE['back'],FIN,(t-KT)/.13),lerp(-.36,-.3,(t-KT)/.13),lerp(-13.42,-13.3,(t-KT)/.13),math.radians(-15)
    if t<KT+.55:return mixp(FIN,LAND,(t-KT-.18)/.35),-.3+.12*sm((t-KT-.13)/.4),-13.3+.5*sm((t-KT-.13)/.4),math.radians(-15)
    if t<IN+.05:return LAND,-.18,-12.8,math.radians(-15)
    u=t-IN-.05;j=max(0,math.sin(u*5.6))*.42*(u<1.7);p=mixp(LAND,POSE['cheer'],u/.22);p['z']+=j;return p,-.18+.1*u,-12.8,math.radians(-15+165*sm(u/.45))
def keeper(t):
    a=t-KT-.08
    if a<0:return POSE['ready'],.12*math.sin(t*5),-.35,0,0
    u=sm(a/.62);p=mixp(POSE['ready'],POSE['dive'],a/.3);return p,2.0*u,-.35,math.radians(74)*sm(a/.42),max(0,.95*math.sin(min(1,a/.85)*math.pi))-.30*sm((a-.5)/.3)
def ballat(t):
    r=.165
    if t<KT+.05:return BALL[0],BALL[1],r+.03,0
    u=(t-KT-.05)/(IN-KT-.05)
    if u<1:return 3.0*u+.7*math.sin(u*math.pi),BALL[1]+(1.4-BALL[1])*u,r+2.0*u+.75*math.sin(u*math.pi),-22*u
    d=t-IN;z=2.15-4.9*d*d;return 3.0-.2*min(d,1),1.4-.35*min(1,d*2),max(r,z if z>r else r+abs(math.sin((d-.64)*7))*.4*math.exp(-3*(d-.64))),-22-3*d
conf=[]
CF=[(rng.uniform(-8,8),rng.uniform(-9,4),rng.uniform(3.4,7.5),rng.uniform(1.1,2.1),rng.uniform(0,6.28),rng.uniform(4,9),rng.integers(4),rng.uniform(0,.5)) for _ in range(420)]
cm=[mat('c%d'%i,c,.4,emit=.5) for i,c in enumerate(['#f9c83a','#ffffff','#e0325c','#ff8fa6'])]
def confetti(t):
    for o in conf:me=o.data;bpy.data.objects.remove(o);bpy.data.meshes.remove(me)
    conf.clear();a=t-IN-.1
    if a<=0:return
    G=[([],[]) for _ in cm]
    for x,y,z,v,ph,sw,c,d in CF:
        q=a-d
        if q<=0:continue
        zz=z-v*q
        if zz<.06:zz=.06
        px=x+.25*math.sin(ph+q*sw*.6);R=Matrix.Rotation(ph+q*sw,3,'X')@Matrix.Rotation(ph*2+q*sw*.7,3,'Z');k=len(G[c][0]);s_=.075*min(1,q*6)
        for u,w in((-1,-.6),(1,-.6),(1,.6),(-1,.6)):G[c][0].append(Vector((px,y,zz))+R@Vector((u*s_,w*s_,0)))
        G[c][1].append((k,k+1,k+2,k+3))
    for i,(v,f) in enumerate(G):
        if v:conf.append(mesh('cf',v,f,cm[i],False))
C=bpy.data.cameras.new('c');co=link(bpy.data.objects.new('c',C));s.camera=co;C.lens=30;C.sensor_fit='HORIZONTAL';C.angle=math.radians(29 if PT else 58);C.dof.use_dof=True;C.dof.aperture_fstop=1.1;C.clip_end=300
FPS=24;TOT=4.5;act=[]
def frame(f):
    t=f/FPS
    for o in act:
        for q in list(o.children)+[o]:
            me=q.data;bpy.data.objects.remove(q)
            if me and me.users==0 and isinstance(me,bpy.types.Mesh):bpy.data.meshes.remove(me)
    act.clear()
    p,x,y,h=striker(t);o=man('us',p,9,US);o.location=(x,y,0);o.rotation_euler=(0,0,h);act.append(o)
    p,x,y,ro,z=keeper(t);o=man('gk',p,1,GK);o.rotation_mode='XYZ';o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(ro,4,'Y')@Matrix.Rotation(math.pi,4,'Z');act.append(o)
    bx,by,bz,ro=ballat(t);bl.location=(bx,by,bz);bl.rotation_euler=(ro,.3,.2)
    joy=sm((t-IN+.1)/.4);crowd_at(t,joy);confetti(t)
    u=t/TOT;c=Vector((CX-.9*sm(u),CY+1.5*sm(u),.8+.3*sm(u)));co.location=c;to=Vector(((0 if PT else -2.9)+.25*sm(u),-6,(1.75 if PT else 1.5)+.1*u));co.rotation_euler=(to-c).to_track_quat('-Z','Y').to_euler();C.dof.focus_distance=max(3,(Vector((0,-13.2,1))-c).length+ (4*sm((t-KT)/.6)*(1-sm((t-IN-.1)/.4))))
    s.render.filepath=out+'/%03d.png'%f;s.render.image_settings.color_mode='RGB';bpy.ops.render.render(write_still=True)
import os,time;os.makedirs(out,exist_ok=True)
F=[int(q) for q in frames.split(',')] if ':' not in frames else list(range(*map(int,frames.split(':'))))
for i,f in enumerate(F):
    if i%n==k and not os.path.exists(out+'/%03d.png'%f):
        t0=time.time();frame(f);print('FR',f,round(time.time()-t0,1),flush=True)
