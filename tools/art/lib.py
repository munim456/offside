import bpy,math,random,os,numpy as np
from mathutils import Vector,Matrix
OUT=os.path.expanduser('~/r/out/')
def srgb(h):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in c)+(1,)
def reset(w,h,samples=64,alpha=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples
    s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=6
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=100
    s.render.film_transparent=alpha;s.view_settings.view_transform='AgX'
    try:s.view_settings.look='AgX - Medium High Contrast'
    except Exception as e:print(e)
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.render.use_persistent_data=True
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True
    return s
def world(col,st):
    n=bpy.context.scene.world.node_tree.nodes
    b=next((x for x in n if x.type=='BACKGROUND'),None) or n.new('ShaderNodeBackground')
    o=next((x for x in n if x.type=='OUTPUT_WORLD'),None) or n.new('ShaderNodeOutputWorld')
    bpy.context.scene.world.node_tree.links.new(b.outputs[0],o.inputs[0])
    b.inputs[0].default_value=srgb(col);b.inputs[1].default_value=st
M={}
def mat(name,col,rough=.5,metal=0,coat=0,emit=0,sheen=0,sub=0,bump=0,bscale=200):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED')
    I=b.inputs;I['Base Color'].default_value=srgb(col);I['Roughness'].default_value=rough;I['Metallic'].default_value=metal
    I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.12;I['Sheen Weight'].default_value=sheen
    if sub:I['Subsurface Weight'].default_value=sub;I['Subsurface Scale'].default_value=.05
    if emit:I['Emission Color'].default_value=srgb(col);I['Emission Strength'].default_value=emit
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=bscale;bu=t.nodes.new('ShaderNodeBump');bu.inputs['Strength'].default_value=bump;bu.inputs['Distance'].default_value=.01
        t.links.new(n.outputs[0],bu.inputs['Height']);t.links.new(bu.outputs[0],I['Normal'])
    return m
def link(o):bpy.context.scene.collection.objects.link(o);return o
def mesh(name,v,f,m=None,smooth=True):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in f]);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=link(bpy.data.objects.new(name,me))
    if m:me.materials.append(m)
    return o
def capsule(a,b,r1,r2,seg=20,rings=6):
    """tapered capsule as (verts,faces)"""
    a=Vector(a);b=Vector(b);d=b-a;L=max(d.length,1e-5);q=Vector((0,0,1)).rotation_difference(d);V=[];F=[]
    prof=[(r1*math.sin(t),-r1*math.cos(t)) for t in np.linspace(0,math.pi/2,rings+1)]+[(r2*math.cos(t),L+r2*math.sin(t)) for t in np.linspace(0,math.pi/2,rings+1)]
    for r,z in prof:
        for i in range(seg):
            t=2*math.pi*i/seg;V.append(a+q@Vector((max(r,1e-4)*math.cos(t),max(r,1e-4)*math.sin(t),z)))
    n=len(prof)
    for j in range(n-1):
        for i in range(seg):F.append((j*seg+i,j*seg+(i+1)%seg,(j+1)*seg+(i+1)%seg,(j+1)*seg+i))
    F.append(tuple(range(seg))[::-1]);F.append(tuple((n-1)*seg+i for i in range(seg)))
    return V,F
def ell(c,r,rot=None,seg=28,rings=16):
    V=[];F=[];c=Vector(c)
    for j in range(rings+1):
        p=math.pi*j/rings
        for i in range(seg):
            t=2*math.pi*i/seg;v=Vector((r[0]*max(math.sin(p),1e-3)*math.cos(t),r[1]*max(math.sin(p),1e-3)*math.sin(t),r[2]*math.cos(p)))
            V.append(c+(rot@v if rot else v))
    for j in range(rings):
        for i in range(seg):F.append((j*seg+i,(j+1)*seg+i,(j+1)*seg+(i+1)%seg,j*seg+(i+1)%seg))
    F.append(tuple(range(seg)));F.append(tuple(rings*seg+i for i in range(seg))[::-1])
    return V,F
def union(name,parts,m,vox=.02,smooth=6):
    V=[];F=[]
    for v,f in parts:
        n=len(V);V+=v;F+=[tuple(i+n for i in x) for x in f]
    o=mesh(name,V,F,m)
    if vox:
        r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=vox;r.use_smooth_shade=True
        s=o.modifiers.new('s','SMOOTH');s.factor=.5;s.iterations=smooth
    return o
def area(loc,to,size,power,col='#ffffff'):
    l=bpy.data.lights.new('a','AREA');l.shape='DISK';l.size=size;l.energy=power;l.color=srgb(col)[:3]
    o=link(bpy.data.objects.new('a',l));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def cam(loc,to,lens=50,ortho=0):
    c=bpy.data.cameras.new('c');o=link(bpy.data.objects.new('c',c));o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    c.lens=lens;c.clip_end=2000
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    bpy.context.scene.camera=o;return o
def render(name):
    s=bpy.context.scene;s.render.filepath=OUT+name+'.png';bpy.ops.render.render(write_still=True)
def matrix(o):
    """3x4 projection of world points to 0..1 image coordinates, y down"""
    s=bpy.context.scene;dg=bpy.context.evaluated_depsgraph_get();P=o.calc_matrix_camera(dg,x=s.render.resolution_x,y=s.render.resolution_y)@o.matrix_world.inverted()
    P=np.array(P);S=np.array([[.5,0,0,.5],[0,-.5,0,.5],[0,0,0,1]]);return S@P
