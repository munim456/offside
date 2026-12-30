"""blender -b --factory-startup --python icon.py -- flag|ball|light SIZE SAMPLES OUT.png [ROOM] : the app icon in 3D, white and maroon, on the graphics card.
The live icon is flag: sizes 180, 192 and 512 with ROOM 1, and icon-maskable-512 with ROOM 1.44.
ROOM (1 = the normal icon) shows more background round the same picture: 1.44 keeps everything inside the circle that Android cuts"""
import bpy, bmesh, sys, os, math, numpy as np
from mathutils import Vector, Matrix
A = sys.argv[sys.argv.index('--') + 1:]; KIND, SIZE, SPP, OUT = A[0], int(A[1]), int(A[2]), os.path.abspath(A[3]); ROOM = float(A[4]) if len(A) > 4 else 1.0
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; cy = s.cycles; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.refresh_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy.device = 'GPU'; cy.samples = SPP; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; s.render.resolution_x = s.render.resolution_y = SIZE; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = .42 if KIND == 'light' else .34
def srgb(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return tuple(((v + .055) / 1.055) ** 2.4 if v > .04 else v / 12.92 for v in c) + (1,)
def mat(name, col, rough=.5, **o):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if col: b.inputs['Base Color'].default_value = srgb(col)
    for k, v in o.items(): b.inputs[k.replace('_', ' ')].default_value = v
    return m, b
def add(name, me, m):
    o = bpy.data.objects.new(name, me); s.collection.objects.link(o)
    for q in m if isinstance(m, list) else [m]: me.materials.append(q)
    return o
WHITE, MAROON, DEEP, PALE = '#fffaf7', '#9c1238', '#4f0a1f', '#f6eeec'
LIGHT = KIND == 'light'
w = bpy.data.worlds.new('w'); w.use_nodes = True; s.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#ffffff' if LIGHT else '#fff4f0'); w.node_tree.nodes['Background'].inputs[1].default_value = .50 if LIGHT else .24
def lamp(at, to, size, power, col=(1, .97, .94)):
    L = bpy.data.lights.new('l', 'AREA'); L.shape = 'DISK'; L.size = size; L.energy = power; L.color = (1, 1, 1) if LIGHT else col; o = bpy.data.objects.new('l', L); o.location = at; o.rotation_euler = (Vector(at) - Vector(to)).to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(o); o.visible_camera = False
def plane(y, m, r=30): return add('back', (lambda me: (me.from_pydata([(-r, y, -r), (r, y, -r), (r, y, r), (-r, y, r)], [], [(0, 1, 2, 3)]), me)[1])(bpy.data.meshes.new('b')), m)
def rod(a, b, r, m):   # a smooth stick with round ends
    a, b = Vector(a), Vector(b); n = 96; prof = [(r * math.sin(k / 24 * math.pi / 2), a.z - r * math.cos(k / 24 * math.pi / 2)) for k in range(1, 25)] + [(r * math.cos(k / 24 * math.pi / 2), b.z + r * math.sin(k / 24 * math.pi / 2)) for k in range(24)]
    V = [(a.x + q * math.cos(i / n * math.tau), a.y + q * math.sin(i / n * math.tau), z) for q, z in prof for i in range(n)] + [(a.x, a.y, a.z - r), (a.x, a.y, b.z + r)]; P = len(prof); F = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(P - 1) for i in range(n)] + [(P * n, (i + 1) % n, i) for i in range(n)] + [(P * n + 1, (P - 1) * n + i, (P - 1) * n + (i + 1) % n) for i in range(n)]
    me = bpy.data.meshes.new('rod'); me.from_pydata(V, [], F); me.shade_smooth(); add('rod', me, m)
if KIND in ('flag', 'light'):   # the referee's flag, waving. Seen from the front: x to the right, z up
    X0, X1, Z0, Z1 = -1.26, 1.80, -.50, 1.62; NX, NZ = 240, 160; V, F, MI = [], [], []
    for j in range(NZ + 1):
        for i in range(NX + 1):
            u, v = i / NX, j / NZ; a = .42 * u ** .7; ph = 8.2 * u + 1.0 * v - .9; V.append((X0 + (X1 - X0) * u, a * math.sin(ph), Z0 + (Z1 - Z0) * v + .17 * math.sin(5.6 * u + .2) * u ** .6))
    for j in range(NZ):
        for i in range(NX): k = j * (NX + 1) + i; F.append((k, k + 1, k + NX + 2, k + NX + 1)); MI.append(int((i < NX // 2) == (j < NZ // 2) or LIGHT and (i > NX * .965 or j < NZ * .05 or j >= NZ * .95)))
    me = bpy.data.meshes.new('cloth'); me.from_pydata(V, [], F); me.polygons.foreach_set('material_index', MI); me.shade_smooth()
    cloth = [mat('white', '#f7f0ed', .6, Specular_IOR_Level=.2)[0], mat('maroon', '#74041f' if LIGHT else '#ab0f38', .5, Specular_IOR_Level=.2)[0]]
    o = add('cloth', me, cloth); q = o.modifiers.new('t', 'SOLIDIFY'); q.thickness = .055; q.offset = 0; q = o.modifiers.new('b', 'BEVEL'); q.width = .02; q.segments = 3; q.limit_method = 'ANGLE'
    rod((-1.38, 0, -1.72), (-1.38, 0, 1.80), .17, mat('pole', '#5a061c' if LIGHT else WHITE, .22, Coat_Weight=.6)[0]); plane(1.15, mat('back', '#ffffff' if LIGHT else '#6a0b29', .9, Specular_IOR_Level=0)[0])
    lamp((-8, -4.2, 5), (0, 0, .3), 2.6, 820 if not LIGHT else 640); lamp((5, -9, 1), (0, 0, 0), 5, 150 if not LIGHT else 230); C, FOV = Vector((.16, -14, .06)), 4.5
else:   # a ball just past the offside line
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7, radius=1); me = bpy.data.meshes.new('ball'); bm.to_mesh(me); bm.free(); me.shade_smooth(); ico = bmesh.new(); bmesh.ops.create_icosphere(ico, subdivisions=1, radius=1); fc = [(np.array(v.co.normalized()), 1 / 2.327, 1) for v in ico.verts] + [(np.array(f.calc_center_median().normalized()), 1 / 2.267, 0) for f in ico.faces]
    co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); dd = np.stack([co @ c * k for c, k, _ in fc], 1); od = np.argsort(-dd, 1); r = np.arange(len(co)); gap = dd[r, od[:, 0]] - dd[r, od[:, 1]]; five = np.array([c[2] for c in fc])[od[:, 0]]; seam = np.clip(gap / .012, 0, 1); seam = seam * seam * (3 - 2 * seam)
    c = np.where(five[:, None] > 0, np.array(srgb('#850a2d')[:3]), np.array(srgb(WHITE)[:3])) * (.35 + .65 * seam)[:, None]; me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.hstack([c, np.ones((len(c), 1))]).astype(np.float32).ravel()); me.vertices.foreach_set('co', (co * (1 - .028 * (1 - seam))[:, None]).astype(np.float32).ravel())
    m, b = mat('ball', None, .28, Coat_Weight=.4, Coat_Roughness=.12); n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Col'; m.node_tree.links.new(n.outputs[0], b.inputs['Base Color']); o = add('ball', me, m); top = Vector((.0, .8507, .5257)); o.rotation_euler = (Matrix.Rotation(math.radians(9), 3, 'X') @ Matrix.Rotation(math.radians(-13), 3, 'Z') @ top.rotation_difference(Vector((0, -1, 0))).to_matrix()).to_euler(); o.scale = (1.42,) * 3; o.location = (.30, 0, .10)
    plane(1.46, mat('back', '#6a0b29', .9, Specular_IOR_Level=0)[0]); ln = plane(1.445, mat('line', WHITE, .9, Specular_IOR_Level=0)[0]); ln.data.transform(Matrix.Diagonal((.27 / 30, 1, 1, 1))); ln.rotation_euler = (0, math.radians(14), 0); ln.location = (-1.05, 0, 0)
    lamp((-6, -7, 6.5), (0, 0, 0), 3, 720); lamp((6, -6, -2), (0, 0, 0), 5, 130); lamp((2.5, 0, 7), (0, .4, 0), 2.5, 150); C, FOV = Vector((0, -14, 0)), 4.45
c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); s.collection.objects.link(cam); s.camera = cam; cam.location = C; cam.rotation_euler = (math.pi / 2, 0, 0); c.sensor_width = 36; c.lens = 36 * 14 / (FOV * ROOM); c.clip_end = 100
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; s.render.filepath = OUT; bpy.ops.render.render(write_still=True)
