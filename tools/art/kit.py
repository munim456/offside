import sys
sys.argv=['x','64','8']
from sprites import *
s=reset(720,980,48);s.view_settings.view_transform='Standard';s.view_settings.look='None';lights()
c=Vector((0,0,.86));cam(c+Vector((1.6,-9,2.0)),c,ortho=2.12)
for nm in('kit','chain'):
    o=fig('us',dict(z=-.01,lean=2,L=(5,8,10),R=(-3,8,10),AL=(6,20,26,16),AR=(4,20,26,16)),(0,0,0),180)
    if nm=='chain':
        g=mat('gold','#ffc41f',.2,1);V=[];Fc=[]
        for i in range(26):
            a=2*math.pi*i/26;x=.185*math.cos(a);y=.175*math.sin(a);z=1.305-.075*(1+math.sin(a))/2-.03*(math.sin(a)>0)
            q=ell((x,y+.03,z),(.026,.026,.026),None,12,8);n=len(V);V+=q[0];Fc+=[tuple(j+n for j in f) for f in q[1]]
        q=ell((0,.232,1.17),(.05,.02,.06),None,20,12);n=len(V);V+=q[0];Fc+=[tuple(j+n for j in f) for f in q[1]]
        m=mesh('ch',V,Fc,g);m.parent=o
    s.render.filepath=OUT+f'm/big_{nm}.png';bpy.ops.render.render(write_still=True)
    for q in list(o.children)+[o]:bpy.data.objects.remove(q)
