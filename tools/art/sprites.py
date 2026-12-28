import json,sys
from props import *
W,H=210,246;SPP=24
F=[]
def add(n,kit,pose,head):F.append((n,kit,pose,head))
for h in(0,45,90,135,180):
    for i in range(8):add(f'us_run{h}_{i}','us',run(i/8),h)
for h in(0,180):add(f'us_stand{h}','us','stand',h+(14 if h else -14))
for h in(0,45,90):add(f'us_back{h}','us','back',h);add(f'us_kick{h}','us','kick',h)
add('us_throw90','us','throw',90);add('us_cheer','us','cheer',172)
add('us_thrown90','us',dict(z=0,lean=12,L=(12,14,8),R=(-26,18,8),AL=(112,-10,10,2),AR=(112,-10,10,2)),90)
add('them_stand180','them','stand',194);add('them_ready','them','ready',180)
add('them_wall','them',dict(z=0,lean=6,L=(3,5,4),R=(-2,5,4),AL=(26,52,2,-40),AR=(26,52,2,-40)),180)
for i in range(8):add(f'them_run0_{i}','them',run(i/8),0)
add('them_back180','them','back',180);add('them_kick180','them','kick',180)
add('gk_ready','gk','ready',180);add('gk_stand','gk','stand',180);add('gk_dive','gk',dict(POSE['dive'],roll=1),180)
add('gk_kick0','gk','kick',0);add('gk_back0','gk','back',0)
add('gk_hold','gk',dict(z=-.02,lean=2,L=(6,8,10),R=(-4,8,10),AL=(46,62,10,-34),AR=(46,62,10,-34)),180)
add('ref_card','ref','card',180);add('ref_point','ref','point',150)

# ---- second set, for the rule films
for h in(45,90,135,180):
    for i in range(8):add(f'them_run{h}_{i}','them',run(i/8),h)
for i in range(8):add(f'ref_run90_{i}','ref',run(i/8),90)
add('them_stand0','them','stand',0);add('them_back0','them','back',0);add('them_kick0','them','kick',0);add('them_kick90','them','kick',90)
SL=dict(z=-.5,lean=-48,L=(84,4,4),R=(48,70,18),AL=(-30,20,40,20),AR=(-50,20,40,20))
add('them_slide90','them',SL,90)
add('us_fall90','us',dict(z=-.22,lean=58,L=(-30,50,10),R=(20,70,12),AL=(120,20,30,20),AR=(130,10,34,20)),90)
add('us_down90','us',dict(z=-.52,lean=-22,L=(82,10,8),R=(96,70,12),AL=(-38,10,24,10),AR=(60,40,20,-20)),120)
add('us_hand180','us',dict(z=0,lean=2,L=(8,12,10),R=(-6,10,10),AL=(4,20,20,8),AR=(20,8,96,96)),180)
add('them_hand180','them',dict(z=0,lean=2,L=(8,12,10),R=(-6,10,10),AL=(4,20,20,8),AR=(20,8,96,96)),180)
add('us_head90','us',dict(z=.3,lean=20,L=(-24,40,8),R=(-10,60,8),AL=(30,50,60,40),AR=(-20,50,60,40)),90)
add('us_lift90','us',dict(z=0,lean=10,L=(10,14,8),R=(-46,60,8),AL=(112,-10,10,2),AR=(112,-10,10,2)),90)
add('us_walk90','us',dict(z=0,lean=3,L=(20,8,4),R=(-18,14,4),AL=(-16,22,16,6),AR=(20,22,16,6)),90)
add('ref_stand','ref','stand',180);add('ref_yellow','ref','card',180);add('ref_red','ref','card',180)
add('ref_adv','ref',dict(z=0,lean=6,L=(14,16,8),R=(-14,16,8),AL=(78,8,20,10),AR=(78,8,20,10)),180)
add('ref_side','ref',dict(z=0,lean=0,L=(4,6,8),R=(-3,6,8),AL=(4,20,16,6),AR=(6,2,92,90)),180)
add('ref_whistle','ref',dict(z=0,lean=2,L=(4,6,8),R=(-3,6,8),AL=(4,20,16,6),AR=(74,96,34,-34)),180)
add('ref_ear','ref',dict(z=0,lean=2,L=(4,6,8),R=(-3,6,8),AL=(60,6,40,30),AR=(82,128,62,-20)),180)
add('ref_tv','ref',dict(z=0,lean=2,L=(4,6,8),R=(-3,6,8),AL=(76,10,18,6),AR=(76,10,18,6)),180)
add('ref_watch','ref',dict(z=0,lean=6,L=(4,6,8),R=(-3,6,8),AL=(4,20,16,6),AR=(52,76,20,-60)),180)
add('ref_board','ref',dict(z=0,lean=0,L=(4,6,8),R=(-3,6,8),AL=(166,10,14,-4),AR=(166,10,14,-4)),180)
add('as_down','ref',dict(z=0,lean=2,L=(4,6,8),R=(-3,6,8),AL=(4,20,16,6),AR=(6,10,18,10)),90)
add('as_up','ref',dict(z=0,lean=0,L=(4,6,8),R=(-3,6,8),AL=(4,20,16,6),AR=(172,4,8,2)),90)
add('as_side','ref',dict(z=0,lean=0,L=(4,6,8),R=(-3,6,8),AL=(4,20,16,6),AR=(88,4,8,2)),90)
add('gk_kick90','gk','kick',90);add('gk_back90','gk','back',90);add('gk_down','gk',dict(z=-.52,lean=-22,L=(82,10,8),R=(96,70,12),AL=(-38,10,24,10),AR=(60,40,20,-20)),150)
def hand(pose,s):
    P=dict(z=0,lean=0,twist=0,AL=(0,15,18,8),AR=(0,15,18,8));P.update(POSE[pose] if isinstance(pose,str) else pose);k='AR' if s>0 else 'AL'
    le=math.radians(P['lean']);up=V3(0,math.sin(le),math.cos(le));tw=math.radians(P['twist']);sx=V3(math.cos(tw),math.sin(tw),0);a=P[k]
    sj=V3(0,0,.74+P['z'])+up*.47+sx*(s*.2);el=limb(sj,.235,a[0],s*a[2]);wr=limb(el,.21,a[0]+a[1],s*a[3]);return wr+(wr-el).normalized()*.05,(wr-el).normalized()
def extra(nm,pose,o):
    """things people hold"""
    def put(q):q.parent=o;q.matrix_parent_inverse=o.matrix_world.inverted() if 0 else Matrix.Identity(4)
    if nm in('ref_yellow','ref_red'):
        p,_=hand(pose,1);put(rbox(p+V3(0,.02,.16),(.2,.02,.28),.012,mat('cd','#ffd21f' if 'y' in nm[4:5] else '#e31227',.4,emit=.5)))
    if nm=='ref_board':
        p,_=hand(pose,1);put(rbox(V3(0,p.y+.04,p.z+.2),(.86,.06,.5),.04,mat('bd','#2a0a12',.35,coat=.6)));put(rbox(V3(0,p.y+.075,p.z+.2),(.76,.03,.4),.03,mat('bs','#0d0306',.3)))
    if nm.startswith('as_'):
        p,d=hand(pose,1);d=d if nm!='as_down' else V3(.1,.5,-.8).normalized();v,f=capsule(p-d*.05,p+d*(.62 if nm!='as_side' else .5),.018,.018,8,2);put(mesh('fs',v,f,mat('st','#fff5ef',.4)))
        L_=.62 if nm!='as_side' else .5;a=p+d*(L_-.02);b=p+d*(L_-.38);q=V3(0,1,0) if nm=='as_up' else V3(0,0,-1) if nm=='as_side' else V3(0,.8,.5).normalized();q=q*.42
        ng=8;V=[];F2=[]
        for i in range(ng+1):
            for j in range(2):V.append((a if j==0 else b)+q*(i/ng)+V3(.05*math.sin(i*1.1),0,0))
        for i in range(ng):F2+=[(2*i,2*i+1,2*i+3,2*i+2)]
        m1=mat('fy','#ffc928',.5,emit=.25);w=mesh('fg',V,F2,m1);w.data.materials.append(mat('fr','#e31b38',.5,emit=.25));w.data.polygons.foreach_set('material_index',[i//4%2 for i in range(ng)]);put(w)
if __name__=='__main__':
    k,n=int(sys.argv[1]),int(sys.argv[2])
    s=reset(W,H,SPP);s.view_settings.view_transform='Standard';s.view_settings.look='None';lights()
    e=math.radians(50);c=Vector((0,0,.80));cam(c+Vector((0,-20*math.cos(e),20*math.sin(e))),c,ortho=2.25)
    # ortho_scale spans the larger side (height)
    want=sys.argv[3:]
    for i,(nm,kit,pose,h) in enumerate(F):
        if i%n!=k or want and not any(w in nm for w in want):continue
        o=fig(kit,pose,(0,0,0),-h)
        extra(nm,pose,o)
        if 'dive' in nm:o.rotation_euler=(0,math.radians(68),math.radians(180));o.location=(.55,0,.45)
        s.render.filepath=OUT+f'm/sp_{nm}.png';bpy.ops.render.render(write_still=True)
        for q in list(o.children)+[o]:bpy.data.objects.remove(q)
    if k==0:
        s.render.resolution_x=s.render.resolution_y=108;bpy.context.scene.camera.data.ortho_scale=2.1;b=ball(c,1,(0,0,0),res=5)
        for i in range(16):b.rotation_euler=(-2*math.pi*i/16,0.35,0.0);s.render.filepath=OUT+f'm/bl_{i:02d}.png';bpy.ops.render.render(write_still=True)
