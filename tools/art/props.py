import sys
from man import *
SZ=int(sys.argv[1]);SPP=int(sys.argv[2]);want=sys.argv[3:]
def rbox(c,s,r,m,seg=6,rot=None):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=r;b.segments=seg;b.limit_method='NONE';o.data.polygons.foreach_set('use_smooth',[True]*6);o.location=c
    if rot:o.rotation_euler=[math.radians(x) for x in rot]
    o.data.materials.append(m);return o
def cyl(c,r,d,m,rot=(0,0,0),bev=.02,n=64):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,vertices=n);o=bpy.context.object;o.location=c;o.rotation_euler=[math.radians(x) for x in rot]
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;b.limit_method='ANGLE'
    bpy.ops.object.shade_auto_smooth(angle=.7) if hasattr(bpy.ops.object,'shade_auto_smooth') else None
    o.data.materials.append(m);return o
def torus(c,R,r,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16);o=bpy.context.object;o.location=c;o.rotation_euler=[math.radians(x) for x in rot]
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons));o.data.materials.append(m);return o
_ph=(1+5**.5)/2
def ball(c,r,rot=None,dark='#7d0d28',res=6):
    ic=[];
    for a in(-1,1):
        for b in(-_ph,_ph):ic+=[(0,a,b),(a,b,0),(b,0,a)]
    ic=np.array(ic,float);ic/=np.linalg.norm(ic[0]);D=ic@ic.T;hx=[]
    for i in range(12):
        for j in range(i):
            for k in range(j):
                if min(D[i,j],D[j,k],D[i,k])>.4:q=ic[i]+ic[j]+ic[k];hx.append(q/np.linalg.norm(q))
    N=np.concatenate([ic/2.32744,np.array(hx)/2.26728])
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=res,radius=1);o=bpy.context.object;me=o.data
    co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3);sc=np.sort(co@N.T,axis=1);gap=(sc[:,-1]-sc[:,-2]);g=np.clip(gap/.022,0,1)
    co*=(1-.035*(1-g)**2)[:,None];me.vertices.foreach_set('co',co.ravel())
    ce=np.empty(len(me.polygons)*3);me.polygons.foreach_get('center',ce);ce=ce.reshape(-1,3);me.materials.append(mat('bw','#fff8f2',.28,coat=.7));me.materials.append(mat('bk',dark,.28,coat=.7))
    me.polygons.foreach_set('material_index',((ce@N.T).argmax(1)<12).astype(int));me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o.scale=(r,r,r);o.location=c
    if rot is not None:o.rotation_euler=rot
    return o
def poly(pts,ex,bev,m,holes=()):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=ex;c.bevel_depth=bev;c.bevel_resolution=6;c.resolution_u=16
    for P,sm in((pts,None),*((h,None) for h in holes)):
        s=c.splines.new('POLY');s.points.add(len(P)-1);s.use_cyclic_u=True
        for i,p in enumerate(P):s.points[i].co=(p[0],p[1],0,1)
    c.materials.append(m);return link(bpy.data.objects.new('p',c))
def chaikin(P,n=3):
    for _ in range(n):
        Q=[]
        for a,b in zip(P,P[1:]+P[:1]):Q+=[(a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75)]
        P=Q
    return P
def text(s,size,loc,rot,m,ex=.01):
    c=bpy.data.curves.new('n','FONT');c.body=s;c.size=size;c.align_x='CENTER';c.align_y='CENTER';c.extrude=ex;c.offset=size*.025;o=link(bpy.data.objects.new('n',c));c.materials.append(m);o.location=loc;o.rotation_euler=[math.radians(x) for x in rot];return o
def grassm():
    m=mat('gr','#1f8f45',.8,sheen=.4,bump=.5,bscale=38);return m
def slab(w=3,d=3,h=.32):
    g=grassm();rbox((0,0,-h/2),(w,d,h),.14,g);rbox((0,0,-h-.12),(w*.985,d*.985,.26),.1,mat('soil','#6d1029',.5,coat=.4));return g
LN=lambda:mat('ln','#ffffff',.6,emit=.15)
def line(x0,y0,x1,y1,w=.09):
    m=LN();a=Vector((x0,y0,.004));b=Vector((x1,y1,.004));d=(b-a).normalized();q=Vector((-d.y,d.x,0))*w/2;a-=d*w/2;b+=d*w/2;mesh('l',[a+q,a-q,b-q,b+q],[(0,1,2,3)],m,False)
def arc(cx,cy,r,a,b,w=.09,n=40):
    m=LN();V=[];F=[]
    for i in range(n+1):
        t=math.radians(a+(b-a)*i/n)
        for k in(-w/2,w/2):V.append((cx+(r+k)*math.cos(t),cy+(r+k)*math.sin(t),.005))
    for i in range(n):F.append((2*i,2*i+1,2*i+3,2*i+2))
    mesh('a',V,F,m,False)
def goal(c,w,h,d,face=-1):
    post=mat('po','#ffffff',.2,coat=1);net=mat('ne','#fff5ef',.6);P=lambda x,y,z:(c[0]+x,c[1]-face*y,c[2]+z);r=.045
    pts=[capsule(P(-w/2,0,0),P(-w/2,0,h),r,r),capsule(P(w/2,0,0),P(w/2,0,h),r,r),capsule(P(-w/2,0,h),P(w/2,0,h),r,r)]
    for s in(-1,1):pts+=[capsule(P(s*w/2,d,0),P(s*w/2,d*.5,h),.02,.02),capsule(P(s*w/2,0,h),P(s*w/2,d*.5,h),.02,.02)]
    pts.append(capsule(P(-w/2,d,0),P(w/2,d,0),.02,.02));union('g',pts,post,0);nn=[];q=.0075;n=int(w/.14);k=int(h/.14)
    for i in range(1,n):x=-w/2+w*i/n;nn+=[capsule(P(x,d,0),P(x,d*.5,h),q,q,5,1),capsule(P(x,0,h),P(x,d*.5,h),q,q,5,1)]
    for j in range(1,k):
        z=h*j/k;y=d-d*.5*j/k;nn.append(capsule(P(-w/2,y,z),P(w/2,y,z),q,q,5,1))
        for s in(-1,1):nn.append(capsule(P(s*w/2,0,z),P(s*w/2,y,z),q,q,5,1))
    for i in range(1,4):
        y=d*.5*i/4;nn.append(capsule(P(-w/2,y,h),P(w/2,y,h),q,q,5,1))
    union('n',nn,net,0)
def fig(kit,pose,loc,rot,sc=1,num=None):
    o=man(kit,POSE[pose] if isinstance(pose,str) else pose,num);o.location=loc;o.rotation_euler[2]=math.radians(rot);o.scale=(sc,)*3;return o
def cflag(x,y,h=1.35,s=1):
    v,f=capsule((x,y,0),(x,y,h),.03,.03);mesh('p',v,f,mat('pp','#fff5ef',.3,coat=.8))
    o=wave(.62,.42,mat('fl','#f9c83a',.55,sheen=.3));o.location=(x,y,h-.03);o.rotation_euler=(math.radians(90),0,math.radians(-18 if s>0 else 198));return o
def wave(w,h,m,check=None,n=40,amp=.045):
    V=[];F=[];K=[]
    for j in range(n+1):
        for i in range(n+1):
            u=i/n;v=j/n;V.append((u*w,-v*h,amp*math.sin(u*7+v*1.2)*min(1,u*3)))
    for j in range(n):
        for i in range(n):F.append((j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i));K.append((i*2//n+j*2//n)%2)
    o=mesh('w',V,F,m);s=o.modifiers.new('s','SOLIDIFY');s.thickness=.02
    if check:
        o.data.materials.append(check);o.data.polygons.foreach_set('material_index',K)
    return o
SH=[(-.3,.62),(-.12,.52),(.12,.52),(.3,.62),(.86,.32),(.66,-.12),(.43,-.0),(.43,-.72),(-.43,-.72),(-.43,-.0),(-.66,-.12),(-.86,.32)]
def dens(P,k=.09):
    """round corners by inserting points near them"""
    Q=[]
    for i,p in enumerate(P):
        a=Vector(P[i-1]);b=Vector(p);c=Vector(P[(i+1)%len(P)]);u=b+(a-b).normalized()*k;w=b+(c-b).normalized()*k
        for t in np.linspace(0,1,7):Q.append(tuple(u*(1-t)**2+b*2*t*(1-t)+w*t*t))
    return Q
def shirt(col,trim):
    m=mat('s',col,.55,sheen=.4,bump=.25,bscale=60);w=mat('w',trim,.55)
    o=poly(dens(SH),.05,.11,m);v=[(.125*1.25*math.cos(t),.60-.17*math.sin(t)) for t in np.linspace(0,math.pi,20)]
    u=[capsule((a[0],a[1],.15),(b[0],b[1],.15),.04,.04,10,3) for a,b in zip(v,v[1:])];union('c',u,w,0)
    for s in(-1,1):
        v,f=capsule((s*.93,.3,.09),(s*.74,-.15,.09),.075,.075);mesh('cu',v,f,w)
    return o
def face(rx=66,rz=-22):
    """stand everything flat in XY up, tilted to the viewer"""
    r=link(bpy.data.objects.new('r',None))
    for o in list(bpy.context.scene.objects):
        if o is not r and o.parent is None and o.type not in('LIGHT','CAMERA'):o.parent=r
    r.rotation_euler=(math.radians(rx),0,math.radians(rz));return r
def lights():
    area((3.5,-5,7),(0,0,.4),3,900,'#fff2e4');area((-6,-2,3.5),(0,0,.4),3.5,330,'#ff9aa8');area((1,6,5),(0,0,.6),3,800,'#ffd98a');world('#8a4456',.7)
R={}
def d(fn):R[fn.__name__]=fn;return fn
ISO=((5.2,-7.4,6.2),(0,0,.28),4.7);OBJ=((0,-9,2.2),(0,0,0),2.5)
@d
def ballp():ball((0,0,0),1,(.5,.35,.2));return OBJ
@d
def trophy():
    world('#fff0d8',1.1);area((0,-7,1),(0,0,.4),5,260,'#fff6e6');area((-5,-3,1),(0,0,.4),3,200,'#ffffff');g=mat('go','#ffbf2e',.27,metal=1);p=[(.0,.0),(.34,0),(.36,.05),(.2,.1),(.1,.2),(.085,.42),(.15,.5),(.12,.56),(.2,.66),(.42,.86),(.55,1.12),(.6,1.42),(.6,1.62),(.635,1.66),(.6,1.7),(.56,1.66),(.54,1.42),(.48,1.14),(.3,.86),(0,.76)]
    c=chaikin(p,0);P=[]
    for i in range(len(p)-1):
        for t in np.linspace(0,1,6,endpoint=False):P.append((p[i][0]*(1-t)+p[i+1][0]*t,p[i][1]*(1-t)+p[i+1][1]*t))
    P.append(p[-1]);a=np.array(P)
    for _ in range(3):a[1:-1]=.25*a[:-2]+.5*a[1:-1]+.25*a[2:]
    V=[];F=[];n=72
    for r,z in a:
        for i in range(n):t=2*math.pi*i/n;V.append((max(r,.001)*math.cos(t),max(r,.001)*math.sin(t),z-.78))
    for j in range(len(a)-1):
        for i in range(n):F.append((j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i))
    mesh('cup',V,F,g)
    for s in(-1,1):
        pts=[(s*(.5+.42*math.sin(t)),0,.5-.0-.46*(1-math.cos(t))*.95+.22) for t in np.linspace(0,math.pi*.93,26)]
        union('h',[capsule(q,w,.052,.052,14,4) for q,w in zip(pts,pts[1:])],g,0)
    cyl((0,0,-.9),.46,.26,mat('ba','#5a0a1e',.25,coat=1),bev=.05);cyl((0,0,-1.1),.56,.18,mat('bb','#3a0512',.25,coat=1),bev=.05);torus((0,0,-.77),.4,.03,g)
    star=[((.2 if i%2==0 else .085)*math.sin(i*math.pi/5),(.2 if i%2==0 else .085)*math.cos(i*math.pi/5)) for i in range(10)]
    o=poly(star,.02,.02,mat('st','#fff0c4',.2,metal=1));o.location=(0,-.6,.62);o.rotation_euler=(math.radians(84),0,0)
    return((0,-9,3),(0,0,-.1),2.62)
def cards_(two):
    if two:o=rbox((-.36,.12,0),(1.0,.05,1.42),.024,mat('y','#fbc62c',.35,coat=.6),rot=(0,-14,0))
    rbox((.26 if two else 0,-.12,-.06 if two else 0),(1.0,.05,1.42),.024,mat('r','#e0241c',.35,coat=.6),rot=(0,13 if two else 9,0))
@d
def fouls():cards_(1);return((3.2,-8.5,2.4),(0,0,0),2.45)
@d
def redcard():
    sk=mat('sk','#8a5233',.48,sub=.12);w=mat('w','#17171c',.7);cards_(0)
    fi=[capsule((x,-.17,-.86+z),(x*.9,-.15,-.5+z),.085,.075) for x,z in((-.2,-.02),(-.03,.05),(.14,.02))]
    union('hand',[ell((0,.0,-.98),(.3,.2,.27)),capsule((.24,.1,-.95),(.12,.12,-.5),.09,.08),capsule((0,.05,-1.05),(0,.1,-1.75),.17,.2)]+fi,sk,.02,5)
    v,f=capsule((0,.08,-1.45),(0,.12,-2.2),.27,.32);mesh('sl',v,f,w);return((2.4,-8.5,1.6),(0,0,-.35),2.75)
@d
def officials():
    v,f=capsule((-.62,0,-1.05),(-.62,0,.95),.055,.055);mesh('p',v,f,mat('pp','#fff5ef',.3,coat=.8));v,f=capsule((-.62,0,-1.1),(-.62,0,-.62),.085,.085);mesh('gr','' and v or v,f,mat('grip','#1b0a0f',.6))
    o=wave(1.36,1.0,mat('a','#f9c83a',.55,sheen=.3),mat('b','#dd2a1f',.55,sheen=.3),amp=.07);o.location=(-.6,0,.92);o.rotation_euler=(math.radians(90),0,0);return((1.8,-9,1.6),(.02,0,-.08),2.5)
@d
def referee():
    m=mat('wh','#f9c83a',.22,coat=1);k=mat('kk','#3a0512',.4)
    a=cyl((-.25,0,0),.62,.62,m,(90,0,0),.09);rbox((.5,0,.36),(1.25,.5,.4),.09,m);rbox((-.02,0,.6),(.34,.36,.12),.02,k)
    cyl((-.25,-.31,0),.4,.04,mat('w2','#fff5ef',.3,coat=1),(90,0,0),.01);cyl((-.25,-.335,0),.3,.03,m,(90,0,0),.01);torus((-.95,0,.16),.17,.045,mat('me','#e8e0dc',.2,metal=1),(90,0,0))
    pts=[(-1.05-.24*math.sin(t*1.4),.05*t,.05-.33*t+.0) for t in np.linspace(0,3.4,26)];union('cord',[capsule(p,q,.04,.04,10,3) for p,q in zip(pts,pts[1:])],mat('co','#a5143a',.6),0);return((2.6,-9,3.2),(-.0,0,-.12),2.75)
@d
def var():
    k=mat('k','#2a0a12',.3,coat=.8);rbox((0,0,.12),(2.1,.16,1.32),.06,k);sc=mat('sc','#1c8a46',.5,emit=.9);rbox((0,-.085,.12),(1.92,.02,1.14),.008,sc)
    w=mat('w','#ffffff',.5,emit=1.4);r=mat('rr','#ff4a3d',.5,emit=1.8);y=mat('yy','#ffd23e',.5,emit=1.6);b=mat('bb','#2b50d8',.5,emit=1.4)
    for x,wd in((-.6,.02),(.72,.02)):rbox((x,-.1,.12),(wd,.006,1.1),.001,w)
    rbox((.12,-.103,.12),(.035,.006,1.12),.001,r)
    for x,z,m in((-.2,.3,b),(.03,-.1,b),(.34,.12,y),(-.45,-.2,y)):
        cyl((x,-.105,z),.085,.012,w,(90,0,0),0);cyl((x,-.112,z),.065,.012,m,(90,0,0),0)
    rbox((0,.02,-.72),(.2,.12,.5),.03,k);rbox((0,0,-.98),(.95,.6,.09),.04,k);return((3,-8.6,2.2),(0,0,-.1),2.55)
def watch(txt=None):
    g=mat('g','#f9c83a',.2,metal=1);cyl((0,0,-.1),.86,.3,g,(90,0,0),.08);cyl((0,-.15,-.1),.72,.06,mat('d','#fff8f2',.4,coat=1),(90,0,0),.01);k=mat('k','#2b0811',.5);r=mat('r','#dd2a1f',.4)
    a=mesh('se',[(0,-.186,-.1)]+[(.62*math.sin(t),-.186,-.1+.62*math.cos(t)) for t in np.linspace(0,math.pi*.5,24)],[(0,i,i+1) for i in range(1,24)],mat('sec','#f6a3a0',.6),False)
    for i in range(12):
        t=i*math.pi/6;rbox((.6*math.sin(t),-.19,-.1+.6*math.cos(t)),(.05,.012,.13 if i%3==0 else .07),.004,k,2,(0,math.degrees(t),0))
    rbox((.27,-.215,-.1),(.6,.02,.055),.008,r,2);cyl((0,-.22,-.1),.07,.05,r,(90,0,0),.01);cyl((0,0,.86),.12,.2,g,(0,0,0),.03);cyl((0,0,1.0),.2,.15,mat('kn','#8a0f2b',.3,coat=1),(0,0,0),.04)
    for s in(-1,1):cyl((s*.62,0,.62),.1,.2,g,(0,s*42,0),.03)
@d
def time():watch();return((2.6,-8.8,2.4),(0,0,0),2.55)
@d
def kit():shirt('#8a0f2b','#f9c83a');face(74,-14);return((0,-9,1.6),(0,0,0),2.35)
@d
def shirtus():shirt('#9c1433','#fff5ef');face(84,0);return((0,-9,.8),(0,0,-.02),2.1)
@d
def shirtgk():shirt('#2246c4','#fff5ef');face(84,0);return((0,-9,.8),(0,0,-.02),2.1)
@d
def field():
    slab(2.6,3.4);line(-1.05,-1.45,1.05,-1.45,.05);line(-1.05,1.45,1.05,1.45,.05);line(-1.05,-1.45,-1.05,1.45,.05);line(1.05,-1.45,1.05,1.45,.05);line(-1.05,0,1.05,0,.05);arc(0,0,.36,0,360,.05)
    for s in(-1,1):
        line(-.6,s*1.45,-.6,s*.98,.05);line(.6,s*1.45,.6,s*.98,.05);line(-.6,s*.98,.6,s*.98,.05);goal((0,s*1.45,0),.5,.34,.16,-s)
    return((5.2,-7.4,7.4),(0,0,-.05),4.1)
@d
def players():
    slab();fig('us','stand',(-.78,-.25,0),200,1);fig('gk','ready',(.05,.42,0),180,1);fig('us','cheer',(.85,-.2,0),165,1);return((3.2,-8.2,4.6),(0,0,.55),4.3)
@d
def kickoff():
    slab();arc(0,0,1.0,0,360);line(-1.4,0,1.4,0);ball((0,0,.27),.27,(.4,.2,.1));fig('us','back',(-.3,-.78,0),-18,.95);return ISO
@d
def inout():
    slab();line(-1.42,.2,1.42,.2,.2);ball((0,.02,.5),.5,(.5,.3,.2));return((3.6,-8.4,5.2),(0,0,.12),4.1)
@d
def goalp():
    slab(3,2.7);line(-1.4,-.15,1.4,-.15);goal((0,-.15,0),2.1,1.25,.95);ball((.35,.35,.28),.26,(.5,.3,.2));return((3.4,-8.2,4.4),(0,0,.42),4.05)
@d
def offside():
    slab();r=mat('red','#ff3b2e',.5,emit=.9);rbox((0,.1,.012),(2.9,.08,.02),.004,r);fig('them','stand',(-.7,-.2,0),190,.95);fig('us',run(.05),(.62,.72,0),10,.95);v,f=ell((0,0,0),(1,1,1));return((4.4,-7.6,5.6),(0,.05,.4),4.3)
@d
def freekick():
    slab();
    for i in range(3):fig('them','stand',(-.62+i*.6,.72,0),180+(i-1)*4,.88)
    ball((.1,-.85,.24),.24,(.4,.2,.6));arc(.1,-.85,.75,55,125,.06);return((3.6,-8,5),(0,0,.4),4.3)
@d
def penalty():
    slab(3,3.1);line(-1.42,.55,1.42,.55);goal((0,.55,0),1.9,1.15,.7);fig('gk','ready',(-.05,.45,0),180,.62);line(-.02,-.8,.02,-.8,.14);ball((0,-.8,.26),.26,(.3,.2,.5));return((3.2,-8.2,4.8),(0,-.05,.35),4.2)
@d
def throwin():
    slab();line(-.35,-1.42,-.35,1.42);fig('us','throw',(-.75,0,0),-80,1.02);ball((-.97,-.02,1.92),.2,(.3,.2,.5));return((3.8,-8,4.6),(0,0,.62),4.4)
@d
def goalkick():
    slab();line(-1.42,1.05,1.42,1.05);line(-1.05,-.55,1.05,-.55);line(-1.05,1.05,-1.05,-.55);line(1.05,1.05,1.05,-.55);ball((.28,.12,.25),.25,(.3,.2,.5));fig('gk','kick',(-.12,.62,0),190,.95);return ISO
@d
def corner():
    slab();line(-1.0,1.0,1.42,1.0);line(-1.0,1.0,-1.0,-1.42);arc(-1,1,.85,-90,0);cflag(-1,1,1.7);ball((-.45,.42,.27),.27,(.3,.2,.5));return((5.0,-7.4,5.4),(0,0,.4),4.5)
@d
def keeper():
    slab();fig('gk',dict(z=-.02,lean=2,L=(6,8,10),R=(-4,8,10),AL=(46,62,10,-34),AR=(46,62,10,-34)),(0,.1,0),185,1.4);ball((-.03,-.55,1.22),.3,(.5,.35,.2));return((1.8,-8.6,4),(0,0,.95),4.5)
@d
def waiting():
    slab();line(.35,-1.42,.35,1.42);fig('us','stand',(-.45,-.05,0),110,1.1)
    k=mat('k','#2a0a12',.3,coat=.8);rbox((.95,.55,1.35),(.92,.12,.62),.05,k);text('1:00',.36,(.95,.48,1.34),(90,0,0),mat('dg','#ffd23e',.5,emit=2));v,f=capsule((.95,.55,0),(.95,.55,1.1),.04,.04);mesh('p',v,f,k);return((2.6,-8.2,4.4),(0,0,.62),4.4)
@d
def tackle():
    slab(3.6,2.6);sl=dict(z=-.5,lean=-48,L=(84,4,4),R=(48,70,18),AL=(-30,20,40,20),AR=(-50,20,40,20));fig('them',sl,(.95,-.1,.0),80,1);fig('us',run(.28),(-.35,.2,.08),-86,1);ball((.0,-.5,.2),.2,(.3,.2,.5));return((1.6,-8.2,4.2),(0,0,.45),4.5)
if __name__=='__main__':
    for n in want or R:
        s=reset(SZ,SZ,SPP);s.view_settings.view_transform='Standard';s.view_settings.look='None';lights();c=R[n]();cam(*c[:2],ortho=c[2]);render('p_'+n)
