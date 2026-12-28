from lib import *
def skinset(kit):
    K={'us':('#fbc62c','#8a0f2b','#f7bd1f'),'them':('#1c3aa8','#f4f1ee','#1c3aa8'),'gk':('#f2549b','#3a1030','#f2549b'),'ref':('#17171c','#17171c','#17171c')}[kit]
    return dict(shirt=mat('sh',K[0],.62,sheen=.25),shorts=mat('so',K[1],.62,sheen=.25),sock=mat('sk',K[2],.7),skin=mat('s',{'us':'#8a5233','them':'#c98d67','gk':'#a86a45','ref':'#b97a52'}[kit],.48,sub=.12),
     hair=mat('h',{'us':'#1a0f0b','them':'#3a1f12','gk':'#17100d','ref':'#22140d'}[kit],.6),boot=mat('b','#fff5ef' if kit!='them' else '#ff5a3c',.3,coat=.6),trim=mat('t','#fff5ef',.6),glove=mat('g','#fff5ef',.5),eye=mat('e','#140a08',.25,coat=1))
def V3(*a):return Vector(a)
def limb(o,l,pitch,out=0):
    """vector of length l hanging down; pitch>0 swings forward (+Y)"""
    p=math.radians(pitch);q=math.radians(out);return o+Vector((l*math.sin(q),l*math.cos(q)*math.sin(p),-l*math.cos(q)*math.cos(p)))
def man(kit,pose,num=None,mats=None,root=None):
    """pose: dict lean, hip z, legs L/R (thigh,shin,out), arms L/R (upper,fore,out,foreout). Figure faces +Y, 1.8 units tall, toy proportions."""
    m=mats or skinset(kit);P=dict(z=.0,lean=0,twist=0,L=(0,0,6),R=(0,0,6),AL=(0,15,18,8),AR=(0,15,18,8),head=0,roll=0);P.update(pose)
    hip=V3(0,0,.74+P['z']);le=math.radians(P['lean']);up=V3(0,math.sin(le),math.cos(le));tw=math.radians(P['twist'])
    sx=V3(math.cos(tw),math.sin(tw),0)
    chest=hip+up*.36;neck=hip+up*.56;head=neck+V3(0,math.sin(le)*.12+.015,.24)
    obs=[];fwd=V3(0,1,0)
    skin=[];shirt=[];shorts=[];sock=[];boot=[];trim=[];glove=[]
    # torso
    rot=Matrix.Rotation(-le,3,'X')@Matrix.Rotation(tw,3,'Z')
    shirt+=[ell(hip+up*.40,(.235,.165,.24),rot),capsule(hip+up*.06,hip+up*.34,.185,.215),capsule(hip+up*.47-sx*.15,hip+up*.47+sx*.15,.115,.115)]
    shorts+=[ell(hip+V3(0,0,-.02),(.205,.17,.15),rot)]
    skin+=[capsule(neck-up*.03,head,.075,.08)]
    for s,k in((-1,'L'),(1,'R')):
        th,sh,out=P[k];h=hip+V3(s*.105,0,-.05);kn=limb(h,.33,th,s*out);an=limb(kn,.31,th-sh,s*out*.4)
        shorts+=[capsule(h,h+(kn-h)*.62,.125,.128)]
        skin+=[capsule(h+(kn-h)*.5,kn,.088,.076),capsule(kn,kn+(an-kn)*.4,.076,.074)]
        sock+=[capsule(kn+(an-kn)*.32,an,.083,.066)]
        fa=math.radians(th-sh)*.75;f=V3(s*.12*(1 if not P.get('kick') else 0),math.cos(fa),math.sin(fa)).normalized()
        boot+=[capsule(an+V3(0,0,-.045)-f*.03,an+V3(0,0,-.055)+f*.135,.075,.062)]
        a=P['A'+k];sj=hip+up*.47+sx*(s*.2);el=limb(sj,.235,a[0],s*a[2]);wr=limb(el,.21,a[0]+a[1],s*(a[3]))
        shirt+=[capsule(sj,sj+(el-sj)*.74,.092,.098)]
        skin+=[capsule(sj+(el-sj)*.55,el,.062,.056),capsule(el,wr,.056,.047)]
        if kit=='gk':glove+=[ell(wr+(wr-el).normalized()*.05,(.075,.075,.085))]
        else:skin+=[ell(wr+(wr-el).normalized()*.03,(.055,.055,.062))]
        trim+=[]
    skin+=[ell(head,(.17,.178,.195))]
    for s in(-1,1):skin+=[ell(head+V3(s*.17,-.01,-.01),(.03,.04,.05))]
    obs+=[union('skin',skin,m['skin'],.014,5),union('shirt',shirt,m['shirt'],.016,7),union('shorts',shorts,m['shorts'],.015,5),union('sock',sock,m['sock'],.013,3),union('boot',boot,m['boot'],.012,3)]
    if glove:obs.append(union('glove',glove,m['glove'],.012,3))
    # hair cap: sphere cut by a slanted plane
    v,f=ell(head+V3(0,-.018,.028),(.184,.19,.197),None,40,30);ok=lambda p:(p.z-head.z)>.035+ .62*(p.y-head.y)*(1 if p.y>head.y else .9)
    f=[x for x in f if all(ok(v[i]) for i in x)];h=mesh('hair',v,f,m['hair']);so=h.modifiers.new('o','SOLIDIFY');so.thickness=.03;so.offset=-1;sm=h.modifiers.new('s','SMOOTH');sm.iterations=4;obs.append(h)
    for s in(-1,1):
        v,f=ell(head+V3(s*.062,.166,.0),(.021,.014,.03));obs.append(mesh('eye',v,f,m['eye']))
    if num:
        for side in(-1,):
            c=bpy.data.curves.new('n','FONT');c.body=str(num);c.size=.26;c.align_x='CENTER';c.align_y='CENTER';c.extrude=.004;c.offset=.008
            o=link(bpy.data.objects.new('n',c));c.materials.append(m['trim'] if kit!='us' else m['shorts'])
            p=hip+up*.35+rot@V3(0,-.205,0);o.matrix_world=Matrix.Translation(p)@(rot@Matrix.Rotation(math.pi/2,3,'X')).to_4x4()
            obs.append(o)
    r=link(bpy.data.objects.new('man',None))
    for o in obs:
        mw=o.matrix_world.copy();o.parent=r;o.matrix_world=mw
    return r
def run(t):
    """t 0..1, one full stride"""
    a=2*math.pi*t
    def leg(p):
        s=math.sin(p);th=12+46*s;sw=max(0,math.cos(p));sh=18+88*sw**1.3+ (12 if s<0 else 0);return(th,sh,3)
    s=math.sin(a)
    return dict(z=.03+.055*abs(math.cos(a)),lean=13,twist=-9*s,L=leg(a),R=leg(a+math.pi),AL=(-6-48*s,78,16,-12),AR=(-6+48*s,78,16,-12))
POSE=dict(
 stand=dict(z=-.015,lean=4,L=(6,10,9),R=(-2,8,9),AL=(6,28,22,10),AR=(2,26,22,10)),
 ready=dict(z=-.1,lean=16,L=(34,46,17),R=(26,44,17),AL=(16,48,40,30),AR=(16,48,40,30)),
 back=dict(z=-.13,lean=-14,twist=14,L=(8,14,6),R=(-52,62,8),AL=(40,20,62,50),AR=(-46,20,40,30)),
 kick=dict(z=-.03,lean=-8,twist=-16,L=(-8,10,6),R=(62,8,4),AL=(38,24,58,44),AR=(-52,20,42,30),kick=1),
 throw=dict(z=0,lean=-6,L=(12,14,8),R=(-22,16,8),AL=(196,-38,14,2),AR=(196,-38,14,2)),
 dive=dict(z=-.05,lean=6,L=(20,60,10),R=(-10,20,26),AL=(160,10,34,30),AR=(160,10,14,12)),
 cheer=dict(z=.02,lean=-4,L=(8,12,10),R=(-6,10,10),AL=(168,14,34,20),AR=(168,14,34,20)),
 point=dict(z=0,lean=2,L=(4,6,7),R=(-3,6,7),AL=(4,20,16,6),AR=(92,4,10,6)),
 card=dict(z=0,lean=0,L=(4,6,7),R=(-3,6,7),AL=(4,20,16,6),AR=(168,8,10,4)))
