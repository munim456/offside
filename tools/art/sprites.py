import json,sys
from props import *
W,H=150,176;SPP=24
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
if __name__=='__main__':
    k,n=int(sys.argv[1]),int(sys.argv[2])
    s=reset(W,H,SPP);s.view_settings.view_transform='Standard';s.view_settings.look='None';lights()
    e=math.radians(50);c=Vector((0,0,.80));cam(c+Vector((0,-20*math.cos(e),20*math.sin(e))),c,ortho=2.25)
    # ortho_scale spans the larger side (height)
    for i,(nm,kit,pose,h) in enumerate(F):
        if i%n!=k:continue
        o=fig(kit,pose,(0,0,0),-h)
        if 'dive' in nm:o.rotation_euler=(0,math.radians(68),math.radians(180));o.location=(.55,0,.45)
        s.render.filepath=OUT+f'sp_{nm}.png';bpy.ops.render.render(write_still=True)
        for q in list(o.children)+[o]:bpy.data.objects.remove(q)
    if k==0:
        s.render.resolution_x=s.render.resolution_y=72;bpy.context.scene.camera.data.ortho_scale=2.1;b=ball(c,1,(0,0,0),res=5)
        for i in range(16):b.rotation_euler=(-2*math.pi*i/16,0.35,0.0);s.render.filepath=OUT+f'bl_{i:02d}.png';bpy.ops.render.render(write_still=True)
