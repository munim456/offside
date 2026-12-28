import sys,json
from lib import *
which,scale,spp=sys.argv[1],float(sys.argv[2]),int(sys.argv[3])
CFG={ # size, look-at (pitch x,y), elevation deg, distance, fov deg, pitch extent drawn
 'full':((900,1200),(34,49),60,330,20.2),
 'wide':((1500,1010),(34,52.5),58,330,20.6),
 'attack':((900,1000),(34,31),52,230,20.8),
 'scene':((1080,760),(34,18),48,170,21.5)}
(w,h),(cx,cy),el,dist,fov=CFG[which]
w=int(w*scale);h=int(h*scale)
s=reset(w,h,spp,False);world('#4a1020',.5)
s.view_settings.view_transform='Standard';s.view_settings.look='None'
side=which=='wide'
def W(x,y,z=0): return Vector((x-34,-y,z))
# grass
g=bpy.data.materials.new('g');g.use_nodes=True;t=g.node_tree;N=t.nodes;Lk=t.links;b=next(n for n in N if n.type=='BSDF_PRINCIPLED')
geo=N.new('ShaderNodeNewGeometry');sep=N.new('ShaderNodeSeparateXYZ');Lk.new(geo.outputs['Position'],sep.inputs[0])
def mth(op,a,b2=None):
    n=N.new('ShaderNodeMath');n.operation=op
    for i,v in enumerate((a,b2)):
        if v is None:continue
        if hasattr(v,'links'):Lk.new(v,n.inputs[i])
        else:n.inputs[i].default_value=v
    return n.outputs[0]
fr=mth('PINGPONG',mth('DIVIDE',sep.outputs[1],10.5/1),1.0)  # triangle wave
band=mth('MULTIPLY',mth('ADD',mth('MULTIPLY',mth('SUBTRACT',mth('PINGPONG',mth('ADD',sep.outputs[1],5.25),10.5),5.25),6),.5),1)
cl=N.new('ShaderNodeClamp');Lk.new(band,cl.inputs[0])
mx=N.new('ShaderNodeMix');mx.data_type='RGBA';Lk.new(cl.outputs[0],mx.inputs[0]);mx.inputs[6].default_value=srgb('#0f6a30');mx.inputs[7].default_value=srgb('#1b8a41')
nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=1.6;nz.inputs['Detail'].default_value=8;Lk.new(geo.outputs['Position'],nz.inputs['Vector'])
n2=N.new('ShaderNodeTexNoise');n2.inputs['Scale'].default_value=.05;n2.inputs['Detail'].default_value=3;Lk.new(geo.outputs['Position'],n2.inputs['Vector'])
v=mth('ADD',mth('MULTIPLY',nz.outputs[0],.75),mth('MULTIPLY',n2.outputs[0],.7))
hs=N.new('ShaderNodeHueSaturation');Lk.new(mx.outputs[2],hs.inputs['Color']);Lk.new(mth('ADD',v,.28),hs.inputs['Value']);hs.inputs['Saturation'].default_value=1.05
Lk.new(hs.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.85;b.inputs['Sheen Weight'].default_value=.3
def box(x0,y0,x1,y1,z0,z1,m,name='b'):
    v=[(x,y,z) for z in(z0,z1) for x,y in((x0,y0),(x1,y0),(x1,y1),(x0,y1))]
    return mesh(name,v,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,False)
EX,EY0,EY1=8,7,-113
mesh('grass',[(-34-EX,EY1,0),(34+EX,EY1,0),(34+EX,EY0,0),(-34-EX,EY0,0)],[(0,1,2,3)],g,False)
# lines
ln=mat('line','#ffffff',.7,emit=.35);T=.17 if which=='scene' else .22
def strip(pts,closed=False,z=.02):
    V=[];F=[];P=[Vector((p[0]-34,-p[1],0)) for p in pts];n=len(P)
    for i in range(n):
        a=P[i-1] if i or closed else P[i];c=P[(i+1)%n] if i<n-1 or closed else P[i];d=(c-a).normalized();q=Vector((-d.y,d.x,0))*T
        V+=[P[i]+q+Vector((0,0,z)),P[i]-q+Vector((0,0,z))]
    for i in range(n if closed else n-1):
        j=(i+1)%n;F.append((2*i+1,2*j+1,2*j,2*i))
    o=mesh('l',V,F,ln,False);return o
def sq(p):
    for a,b in zip(p,p[1:]):
        d=(Vector(b)-Vector(a)).normalized()*T;strip([(a[0]-d.x,a[1]-d.y),(b[0]+d.x,b[1]+d.y)])
def arc(cx,cy,r,a,b,n=60):return[(cx+r*math.cos(a+(b-a)*i/n),cy+r*math.sin(a+(b-a)*i/n)) for i in range(n+1)]
sq([(0,0),(68,0),(68,105),(0,105),(0,0)]);sq([(0,52.5),(68,52.5)]);strip(arc(34,52.5,9.15,0,2*math.pi)[:-1],True)
dot=lambda x,y:mesh('d',[(x-34+.38*math.cos(a),-y+.38*math.sin(a),.03) for a in np.linspace(0,2*math.pi,20,endpoint=False)],[tuple(range(20))],ln,False)
dot(34,52.5)
for f in(lambda y:y,lambda y:105-y):
    sq([(13.84,f(0)),(13.84,f(16.5)),(54.16,f(16.5)),(54.16,f(0))]);sq([(24.84,f(0)),(24.84,f(5.5)),(43.16,f(5.5)),(43.16,f(0))]);dot(34,f(11))
    a=math.asin(5.5/9.15);strip([(x,f(y)) for x,y in arc(34,11,9.15,a,math.pi-a)])
    strip([(x,f(y)) for x,y in arc(0,0,1,0,math.pi/2,12)]);strip([(x,f(y)) for x,y in arc(68,0,1,math.pi/2,math.pi,12)])
# goals: frame bigger than life so it reads next to the chunky players
post=mat('post','#ffffff',.25,coat=1,emit=.25);net=mat('net','#ffffff',.6,emit=.15);GH=5.4;GD=4
def goal(sign,y0):
    P=lambda x,d,z:(x,y0+sign*d,z)
    parts=[capsule(P(-3.66-.1,0,0),P(-3.66-.1,0,GH),.2,.2,12,3),capsule(P(3.76,0,0),P(3.76,0,GH),.2,.2,12,3),capsule(P(-3.76,0,GH),P(3.76,0,GH),.2,.2,12,3)]
    for x in(-3.76,3.76):parts+=[capsule(P(x,GD,0),P(x,GD*.55,GH),.08,.08,8,2),capsule(P(x,0,GH),P(x,GD*.55,GH),.08,.08,8,2)]
    parts.append(capsule(P(-3.76,GD,0),P(3.76,GD,0),.08,.08,8,2));union('goal',parts,post,0)
    nn=[];r=.028
    for i in range(1,16):
        x=-3.76+7.52*i/16;nn+=[capsule(P(x,GD,0),P(x,GD*.55,GH),r,r,5,1),capsule(P(x,0,GH),P(x,GD*.55,GH),r,r,5,1)]
    for k in range(1,9):
        z=GH*k/9;d=GD-(GD*.45)*k/9;nn.append(capsule(P(-3.76,d,z),P(3.76,d,z),r,r,5,1))
        for x in(-3.76,3.76):nn.append(capsule(P(x,0,z),P(x,d,z),r,r,5,1))
    for k in range(1,4):nn.append(capsule(P(-3.76,GD*.55*k/4,GH),P(3.76,GD*.55*k/4,GH),r,r,5,1))
    union('net',nn,net,0)
goal(1,0)
if which in('full','wide'):goal(-1,-105)
# corner flags
fm=mat('fl','#f9c83a',.5,emit=.2)
for x,y in((-34,0),(34,0),(-34,-105),(34,-105)):
    v,f=capsule((x,y,0),(x,y,3),.09,.09,8,2);mesh('p',v,f,post);mesh('f',[(x,y,3),(x,y,1.9),(x+(1.6 if x<0 else -1.6),y,2.45)],[(0,1,2)],fm,False)
# boards round the pitch
bd=mat('bd','#8a0f2b',.35,coat=.6,emit=.25);bg=mat('bg','#f9c83a',.35,emit=.7);ex=EX-.6
def boards(ax,a0,a1,c):
    n=int(abs(a1-a0)/9);st=(a1-a0)/n
    for i in range(n):
        p,q=a0+i*st+.15,a0+(i+1)*st-.15;m=bg if i%4==2 else bd
        box(*( (p,c,q,c+.4) if ax=='x' else (c,p,c+.4,q)),0,1.5,m)
boards('x',-34-ex,34+ex,EY0-.8);boards('y',EY1,EY0,-34-ex);boards('y',EY1,EY0,34+ex);boards('x',-34-ex,34+ex,EY1)
# stands and crowd
conc=mat('c','#3d0a18',.8);rng=np.random.default_rng(4)
cols=['#7a1230','#a51b40','#f9c83a','#fff0e6','#5a0c22','#c9365a'];pr=[.3,.24,.14,.1,.14,.08]
pal=[mat('p%d'%i,c,.7) for i,c in enumerate(cols)];skinm=[mat('q%d'%i,c,.6) for i,c in enumerate(['#8a5233','#c98d67','#5c3421'])]
V={i:([],[]) for i in range(9)}
ico_v,ico_f=ell((0,0,0),(1,1,1),None,7,5);ico_v=np.array(ico_v)
def person(p):
    i=rng.choice(6,p=pr);k=6+rng.integers(3)
    for idx,c,r in((i,(0,0,.55),(.42,.36,.62)),(k,(0,0,1.42),(.3,.3,.33))):
        VV,FF=V[idx];n=len(VV)*len(ico_v);VV.append(ico_v*r+np.array(p)+c);FF.append(n)
rows=16
def stand(ax,a0,a1,c,sg):
    for r in range(rows):
        d=c+sg*(r*1.5+2);z=1.2+r*1.15
        (box(a0,min(d,d+sg*1.5),a1,max(d,d+sg*1.5),0,z,conc) if ax=='x' else box(min(d,d+sg*1.5),a0,max(d,d+sg*1.5),a1,0,z,conc))
        u=a0+.5
        while u<a1-.4:
            aisle=int((u-a0)/11)!=int((u-a0-1.3)/11)
            if not aisle and rng.random()<.94:
                q=d+sg*.7;person(((u+rng.normal(0,.08),q,z) if ax=='x' else (q,u+rng.normal(0,.08),z)))
            u+=1.02
stand('x',-34-EX-20,34+EX+20,EY0,1);stand('y',EY1,EY0,-34-EX,-1);stand('y',EY1,EY0,34+EX,1)
if which in('full','wide'):stand('x',-34-EX,34+EX,EY1,-1)
for i,(VV,FF) in V.items():
    if not VV:continue
    a=np.concatenate(VV);f0=ico_f;F=[]
    for n in FF:F+=[tuple(q+n for q in x) for x in f0]
    mesh('cr',a,F,pal[i] if i<6 else skinm[i-6])
# lights: four floodlight banks, plus a soft wash
for x,y in((-75,30),(75,30),(-75,-120),(75,-120)):area((x,y,62),(x*.12,-50+(y+45)*.35,0),16,64000,'#fff1dc')
area((0,-50,120),(0,-50,0),60,16000,'#ffe9e0')
e=math.radians(el);c=W(cx,cy)
if side: loc=c+Vector((-dist*math.cos(e),0,dist*math.sin(e)));o=cam(loc,c)
else: loc=c+Vector((0,-dist*math.cos(e),dist*math.sin(e)));o=cam(loc,c)
if side:
    q=(c-loc).to_track_quat('-Z','Y');o.rotation_euler=q.to_euler()
o.data.sensor_fit='VERTICAL';o.data.angle=math.radians(fov*(1 if not side else .82))
P=matrix(o)
# express in pitch coordinates: X=x-34, Y=-y, Z=z
A=np.array([[1,0,0,-34],[0,-1,0,0],[0,0,1,0],[0,0,0,1]]);Q=P@A;Q=Q/Q[2,3]
json.dump({'m':[round(float(v),7) for v in Q.flatten()],'ar':w/h},open(OUT+which+'.json','w'))
pj=lambda x,y,z=0:(lambda v:(round(v[0]/v[2],3),round(v[1]/v[2],3)))(Q@np.array([x,y,z,1]))
print('CORN',[pj(*p) for p in((0,0),(68,0),(0,52.5),(0,44),(68,105),(0,105))])
import time;t0=time.time();render(which);print('T',time.time()-t0)
