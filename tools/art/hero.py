"""python hero.py FRAMES W H SPP k n OUT : the goal on the Home page, with the realistic footballers"""
import sys; sys.path.insert(0, '/root/m')
from people import *
import math, os, time, json
A = sys.argv[1:]; W, H, SPP, k, n, out = int(A[1]), int(A[2]), int(A[3]), int(A[4]), int(A[5]), A[6]; ACT = json.load(open('/root/h/act.json')); PT = H > W
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; cy = s.cycles; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 5; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transparent_max_bounces = 10; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .05; cy.caustics_reflective = cy.caustics_refractive = False
s.render.resolution_x, s.render.resolution_y = W, H; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .5; s.render.use_persistent_data = True; s.render.threads_mode = 'FIXED'; s.render.threads = max(1, 4 // n)
rng = np.random.default_rng(5)
def srgb(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return tuple(((v + .055) / 1.055) ** 2.4 if v > .04 else v / 12.92 for v in c) + (1,)
def mat(name, col=None, rough=.6, **o):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = rough
    if col: b.inputs['Base Color'].default_value = srgb(col)
    if o.get('emit'): b.inputs['Emission Color'].default_value = srgb(col); b.inputs['Emission Strength'].default_value = o['emit']
    if o.get('sheen'): b.inputs['Sheen Weight'].default_value = o['sheen']
    if o.get('metal'): b.inputs['Metallic'].default_value = o['metal']
    return m
def node(m, kind, **p):
    q = m.node_tree.nodes.new(kind)
    for a, v in p.items(): setattr(q, a, v)
    return q
def img(m, path, data=False, ext='REPEAT'):
    q = node(m, 'ShaderNodeTexImage', extension=ext); q.image = bpy.data.images.load(path, check_existing=True)
    if data: q.image.colorspace_settings.name = 'Non-Color'
    return q
def mix_(m, f, a, b, mode='MIX'):
    q = node(m, 'ShaderNodeMix', data_type='RGBA', blend_type=mode); L = m.node_tree.links
    for i, v in ((0, f), (6, a), (7, b)):
        if isinstance(v, bpy.types.NodeSocket): L.new(v, q.inputs[i])
        else: q.inputs[i].default_value = v
    return q.outputs[2]
def calc(m, op, a, b=0.0):
    q = node(m, 'ShaderNodeMath', operation=op); L = m.node_tree.links
    for i, v in enumerate((a, b)):
        if isinstance(v, bpy.types.NodeSocket): L.new(v, q.inputs[i])
        else: q.inputs[i].default_value = v
    return q.outputs[0]
def geom(name, v, f, m, smooth=False, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f)
    if uv is not None: me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.asarray(uv, np.float32).ravel())
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); s.collection.objects.link(o); me.materials.append(m); return o
def box(x0, y0, z0, x1, y1, z1, m): return geom('b', [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], m)
def tube(a, b, r, m, seg=12):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y').to_matrix(); v = [a + d * t + q @ Vector((math.cos(i / seg * 6.2832) * r, math.sin(i / seg * 6.2832) * r, 0)) for t in (0, 1) for i in range(seg)]; return v, [(i, (i + 1) % seg, seg + (i + 1) % seg, seg + i) for i in range(seg)]
def tubes(name, list_, r, m, seg=12):
    V, F = [], []
    for a, b in list_: v, f = tube(a, b, r, m, seg); F += [tuple(i + len(V) for i in q) for q in f]; V += v
    return geom(name, V, F, m, True)
# ---------- light: a low sun in a real sky
w = bpy.data.worlds.new('w'); w.use_nodes = True; s.world = w; t = w.node_tree; bg = t.nodes['Background']; sk = t.nodes.new('ShaderNodeTexSky'); sk.sky_type = 'MULTIPLE_SCATTERING'; sk.sun_elevation = math.radians(24); sk.sun_rotation = math.radians(-52); sk.sun_disc = False; t.links.new(sk.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .24
az = math.radians(-52); el = math.radians(36); d = Vector((math.sin(az) * math.cos(el), math.cos(az) * math.cos(el), math.sin(el)))
L_ = bpy.data.lights.new('sun', 'SUN'); L_.energy = 5; L_.angle = math.radians(.7); L_.color = (1, .80, .56); so = bpy.data.objects.new('sun', L_); so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(so)
F_ = bpy.data.lights.new('fill', 'AREA'); F_.energy = 900; F_.size = 9; F_.color = (1, .93, .86); fo = bpy.data.objects.new('fill', F_); fo.location = (6, -27, 9); fo.rotation_euler = (Vector((6, -27, 9)) - Vector((0, -12, 1))).to_track_quat('Z', 'Y').to_euler(); s.collection.objects.link(fo)
# ---------- grass
g = mat('grass', None, .7); N = g.node_tree; b = N.nodes['Principled BSDF']; geo = node(g, 'ShaderNodeNewGeometry'); sp = node(g, 'ShaderNodeSeparateXYZ'); N.links.new(geo.outputs['Position'], sp.inputs[0])
st = calc(g, 'PINGPONG', sp.outputs[1], 2.75); st = calc(g, 'GREATER_THAN', st, 1.375); nz = node(g, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .8; nz.inputs['Detail'].default_value = 6; N.links.new(geo.outputs['Position'], nz.inputs['Vector']); rnd = geo.outputs['Random Per Island']
c = mix_(g, st, srgb('#3d6420'), srgb('#5b8530')); c = mix_(g, calc(g, 'MULTIPLY', nz.outputs[0], .5), c, srgb('#6f7f33')); c = mix_(g, calc(g, 'MULTIPLY', rnd, .55), c, srgb('#86a243')); N.links.new(c, b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = .25
tr = node(g, 'ShaderNodeBsdfTranslucent'); N.links.new(c, tr.inputs[0]); ms = node(g, 'ShaderNodeMixShader'); ms.inputs[0].default_value = .38; N.links.new(b.outputs[0], ms.inputs[1]); N.links.new(tr.outputs[0], ms.inputs[2]); N.links.new(ms.outputs[0], N.nodes['Material Output'].inputs[0])
soil = mat('soil', '#26381a', 1); geom('ground', [(-70, -60, 0), (70, -60, 0), (70, 9, 0), (-70, 9, 0)], [(0, 1, 2, 3)], soil)
CX, CY = (.95, -20.0) if PT else (1.6, -19.4)
m_ = 420000; r = 1.6 + 30 * rng.random(m_) ** 1.75; a = np.radians(90 + rng.uniform(-48, 48, m_)); x = CX + r * np.cos(a); y = CY - 1 + r * np.sin(a); keep = y < 7.6; x, y, r = x[keep], y[keep], r[keep]; m_ = len(x)
h = rng.uniform(.022, .05, m_) * (1 + r * .012); wd = .0022 + r * .00095; th = rng.uniform(0, 6.283, m_); lx, ly = rng.normal(0, .016, m_), rng.normal(0, .016, m_); o_ = np.zeros(m_)
V = np.stack([np.stack([x - wd * np.cos(th), y - wd * np.sin(th), o_], 1), np.stack([x + wd * np.cos(th), y + wd * np.sin(th), o_], 1), np.stack([x + lx, y + ly, h], 1)], 1).reshape(-1, 3)
# paint: blades that stand on a line are white
def online(x, y): f = lambda v, c: np.abs(v - c) < .06; ax = np.abs(x); return f(y, 0) | (f(ax, 9.16) & (y > -5.56) & (y < 0)) | (f(y, -5.5) & (ax < 9.2)) | (f(ax, 20.16) & (y > -16.5) & (y < 0)) | (f(y, -16.5) & (ax < 20.2)) | (np.hypot(x, y + 11) < .11)
white = mat('paint', '#e9ece2', .8); on = online(x, y); me = bpy.data.meshes.new('blades'); me.vertices.add(m_ * 3); me.vertices.foreach_set('co', V.ravel()); me.loops.add(m_ * 3); me.loops.foreach_set('vertex_index', np.arange(m_ * 3)); me.polygons.add(m_); me.polygons.foreach_set('loop_start', np.arange(0, m_ * 3, 3)); me.update(); me.materials.append(g); me.materials.append(white); me.polygons.foreach_set('material_index', on.astype(np.int32)); me.update(); s.collection.objects.link(bpy.data.objects.new('blades', me))
def flat(x0, y0, x1, y1): geom('line', [(x0, y0, .012), (x1, y0, .012), (x1, y1, .012), (x0, y1, .012)], [(0, 1, 2, 3)], white)
flat(-34, -.06, 34, .06); flat(-9.2, -5.56, 9.2, -5.44); flat(-20.2, -16.56, 20.2, -16.44)
for q in (-1, 1): flat(q * 9.16 - .06, -5.5, q * 9.16 + .06, 0); flat(q * 20.16 - .06, -16.5, q * 20.16 + .06, 0)
# ---------- goal
post = mat('post', '#f3f3f1', .25); net = mat('net', '#f2f2f2', .7); gw, gh = 3.72, 2.5; tubes('goal', [((-gw, 0, 0), (-gw, 0, gh)), ((gw, 0, 0), (gw, 0, gh)), ((-gw - .06, 0, gh), (gw + .06, 0, gh))], .06, post, 20)
Z = []
def bulge(x, z, t): return 0
seg = []
for i in range(0, 63): x_ = -gw + 2 * gw * i / 62; seg += [((x_, 0, gh), (x_, 1.1, gh)), ((x_, 1.1, gh), (x_, 2, 0))]
for i in range(1, 22): z = gh * i / 22; d_ = 2 - .9 * z / gh; seg += [((-gw, d_, z), (gw, d_, z)), ((-gw, 0, z), (-gw, d_, z)), ((gw, 0, z), (gw, d_, z))]
for i in range(0, 10): y_ = 1.1 * i / 9; seg += [((-gw, y_, gh), (gw, y_, gh)), ((-gw, y_, gh), (-gw, y_ * 1.8, 0)), ((gw, y_, gh), (gw, y_ * 1.8, 0))]
tubes('net', seg, .0065, net, 4); tubes('frame', [((-gw, 1.1, gh), (-gw, 2, 0)), ((gw, 1.1, gh), (gw, 2, 0)), ((-gw, 2, .03), (gw, 2, .03))], .03, post)
# ---------- boards, stand, roof
red, gold, ink, cream = mat('red', '#8a0f2b', .35, emit=.25), mat('gold', '#f0b52c', .4, emit=.25), mat('ink', '#4a0a1b', .5), mat('cream', '#fff3ea', .5, emit=.5); font = None
for i in range(-9, 9):
    yel = i % 4 == 1; box(i * 6 + .04, 6.4, 0, i * 6 + 5.96, 6.5, .95, gold if yel else red); cu = bpy.data.curves.new('n', 'FONT'); cu.body = 'OFFSIDE'; cu.size = .74; cu.align_x = cu.align_y = 'CENTER'; cu.offset = .012; cu.space_character = 1.12; o = bpy.data.objects.new('n', cu); cu.materials.append(ink if yel else cream); o.location = (i * 6 + 3, 6.38, .47); o.rotation_euler = (math.pi / 2, 0, 0); s.collection.objects.link(o)
con, dark, seat, steel = mat('con', '#8b8781', .95), mat('dark', '#2e2c30', .95), mat('seat', '#6d0f28', .5), mat('steel', '#cfd2d4', .4, metal=.4); CR = []; X0 = 52
def tier(rows, y0, z0, rise, skip):
    for i in range(rows):
        yy, z = y0 + i * .86, z0 + i * rise; box(-X0, yy - .45, z - .8, X0, yy + .45, z, con)
        for u in np.arange(-X0 + .5, X0, .56):
            if abs((u + X0) % 12.4 - .6) < .7: continue
            box_ = (u - .22, yy + .22, z + .1); SEAT.append(box_)
            if rng.random() > skip: CR.append((u + rng.normal(0, .04), yy, z - .06, rng.integers(14), rng.random(), rng.random(), rng.random()))
SEAT = []; box(-X0, 8.1, 0, X0, 8.4, 1.15, con); tier(15, 9.4, 1.1, .44, .04); box(-X0, 22.4, 7, X0, 22.8, 11, dark); box(-X0, 20.8, 10, X0, 21.1, 11.2, seat); tier(12, 21.6, 10.9, .62, .08); box(-X0, 32.2, 0, X0, 32.7, 23, dark); box(-X0 - 4, 17.5, 22, X0 + 4, 33, 22.5, steel); box(-X0 - 4, 17.2, 21.8, X0 + 4, 17.5, 23.2, steel)
v = []; f = []
for x_, y_, z_ in SEAT: q = len(v); v += [(x_, y_, z_), (x_ + .44, y_, z_), (x_ + .44, y_ + .05, z_ + .42), (x_, y_ + .05, z_ + .42)]; f.append((q, q + 1, q + 2, q + 3))
geom('seats', v, f, seat)
lamp = mat('lamp', '#fff4e0', .5, emit=14)
for x_ in np.arange(-X0 + 3, X0, 5.8): box(x_ - 1.1, 17.6, 21.7, x_ + 1.1, 17.95, 21.8, lamp)
cm = mat('crowd', None, .9); tx = img(cm, '/tmp/crowd.png', ext='EXTEND'); cm.node_tree.links.new(tx.outputs[0], cm.node_tree.nodes['Principled BSDF'].inputs['Base Color']); cm.node_tree.links.new(calc(cm, 'GREATER_THAN', tx.outputs[1], .5), cm.node_tree.nodes['Principled BSDF'].inputs['Alpha']); CR = np.array(CR); crowd = None
def crowd_at(T, joy):
    global crowd
    if crowd: me = crowd.data; bpy.data.objects.remove(crowd); bpy.data.meshes.remove(me)
    x, y, z, c, a, b_, ph = CR.T; up = (a * .9 + .04 < joy); z = z + np.abs(np.sin(T * (5 + 4 * a) + ph * 30)) * .2 * up * joy; sc = .95 + .14 * b_; x = x + np.sin(T * (.6 + a) + ph * 40) * .02; mir = np.where(b_ > .5, -1, 1); V = np.stack([np.stack([x + mir * sg * .5 * sc, y, z + (0 if lo else 1.5) * sc], 1) for sg, lo in ((-1, 1), (1, 1), (1, 0), (-1, 0))], 1).reshape(-1, 3)
    row = np.where(up, 0.0, .5); U = np.stack([np.stack([(c + (.01 if sg < 0 else .99)) / 14, row + (.003 if lo else .497)], 1) for sg, lo in ((-1, 1), (1, 1), (1, 0), (-1, 0))], 1).reshape(-1, 2); q = len(x); me = bpy.data.meshes.new('cr'); me.vertices.add(q * 4); me.vertices.foreach_set('co', V.ravel()); me.loops.add(q * 4); me.loops.foreach_set('vertex_index', np.arange(q * 4)); me.polygons.add(q); me.polygons.foreach_set('loop_start', np.arange(0, q * 4, 4)); me.uv_layers.new(name='UVMap').data.foreach_set('uv', U.astype(np.float32).ravel()); me.update(); me.materials.append(cm); crowd = bpy.data.objects.new('cr', me); s.collection.objects.link(crowd)
# ---------- people, with every detail of the full model
KIT = dict(striker=('#f2b010', '#6d0d26', '#f2b010', '#6d0d26', '#e9e9e4'), keeper=('#0f9d6c', '#0b5f43', '#0f9d6c', '#0a3f2e', '#e2571c'), defender=('#1c3fa8', '#eceff2', '#1c3fa8', '#eceff2', '#1b1b1f')); TN = dict(a=(1, .97, .94), b=(.9, .8, .73), c=(.7, .55, .45)); MEN = {}
from PIL import Image, ImageDraw, ImageFont
def number(txt):
    p = f'/root/h/n{txt}.png'; im = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); ImageDraw.Draw(im).text((256, 256), txt, font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 430), fill=(255, 255, 255, 255), anchor='mm'); im.save(p); return p
def person(name, look, num):
    L = LOOKS[look]; O, I = dress(look); j = I['j']; K = KIT[name]; nd = j['neck']
    for part, o in O.items():
        me = o.data; q = len(me.vertices); co = np.empty(q * 3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); Wt = np.zeros((q, 19))
        for v_ in me.vertices:
            for g_ in v_.groups: Wt[v_.index, g_.group] = g_.weight
        Wt /= np.maximum(Wt.sum(1, keepdims=True), 1e-6); at = me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT'); at.data.foreach_set('vector', co.astype(np.float32).ravel()); al = np.zeros(q)
        for S_ in 'LR': a_, d_ = j['arm' + S_], j['fore' + S_] - j['arm' + S_]; t_ = (co - a_) @ d_ / (d_ @ d_); ra = np.linalg.norm(co - a_ - t_[:, None] * d_, axis=1); al = np.maximum(al, np.where((ra < .15) & (co[:, 0] * (-1 if S_ == 'L' else 1) > 0), t_, 0))
        me.attributes.new('along', 'FLOAT', 'POINT').data.foreach_set('value', al.astype(np.float32)); m = mat(name + part, None, .8); T_ = m.node_tree; B = T_.nodes['Principled BSDF']; rest = node(m, 'ShaderNodeAttribute', attribute_name='rest'); xyz = node(m, 'ShaderNodeSeparateXYZ'); T_.links.new(rest.outputs['Vector'], xyz.inputs[0]); z_ = xyz.outputs[2]; alo = node(m, 'ShaderNodeAttribute', attribute_name='along').outputs['Fac']; fine = node(m, 'ShaderNodeTexNoise'); 
        if part == 'skin':
            tx = img(m, D + 'skins/textures/' + L['skin'] + '.png'); c = mix_(m, 1.0, tx.outputs[0], (*TN[look], 1), 'MULTIPLY')
            if name == 'keeper': c = mix_(m, calc(m, 'MULTIPLY', calc(m, 'GREATER_THAN', alo, .3), 1.0), c, srgb(K[0]))
            T_.links.new(c, B.inputs['Base Color']); B.inputs['Roughness'].default_value = .47; B.inputs['Subsurface Weight'].default_value = .12; B.inputs['Subsurface Radius'].default_value = (.02, .008, .004); B.inputs['Subsurface Scale'].default_value = .4
        elif part in ('shirt', 'shorts'):
            base = srgb(K[0 if part == 'shirt' else 1]); trim_ = srgb(K[3])
            if part == 'shirt':
                end = al.max(); cx = node(m, 'ShaderNodeVectorMath', operation='DISTANCE'); fl = node(m, 'ShaderNodeCombineXYZ'); T_.links.new(xyz.outputs[0], fl.inputs[0]); T_.links.new(xyz.outputs[1], fl.inputs[1]); T_.links.new(fl.outputs[0], cx.inputs[0]); cx.inputs[1].default_value = (nd[0], nd[1] + .015, 0); up_ = co[:, 2] > nd[2] - .13; ring = np.hypot(co[up_, 0] - nd[0], co[up_, 1] - nd[1] - .015).min()
                f1 = calc(m, 'GREATER_THAN', alo, end - .09); f2 = calc(m, 'MULTIPLY', calc(m, 'LESS_THAN', cx.outputs['Value'], ring + .032), calc(m, 'GREATER_THAN', z_, nd[2] - .1)); c = mix_(m, calc(m, 'MAXIMUM', f1, f2), base, trim_)
                if num:
                    ni = img(m, number(num), ext='CLIP'); uv = node(m, 'ShaderNodeCombineXYZ'); T_.links.new(calc(m, 'ADD', calc(m, 'DIVIDE', xyz.outputs[0], .30), .5), uv.inputs[0]); T_.links.new(calc(m, 'DIVIDE', calc(m, 'SUBTRACT', z_, nd[2] - .40), .29), uv.inputs[1]); T_.links.new(uv.outputs[0], ni.inputs[0]); c = mix_(m, calc(m, 'MULTIPLY', ni.outputs[1], calc(m, 'LESS_THAN', xyz.outputs[1], -.02)), c, trim_)
            else: c = mix_(m, calc(m, 'LESS_THAN', z_, I['hem'] + .018), base, trim_)
            ao = img(m, D + 'clothes/male_casualsuit06/male_casualsuit06_ao.png'); c = mix_(m, .55, c, ao.outputs[0], 'MULTIPLY'); T_.links.new(c, B.inputs['Base Color']); B.inputs['Sheen Weight'].default_value = .15; nm = node(m, 'ShaderNodeNormalMap'); nm.inputs[0].default_value = 2.4; T_.links.new(img(m, D + 'clothes/male_casualsuit06/male_casualsuit06_normal.png', True).outputs[0], nm.inputs[1])
            wv = node(m, 'ShaderNodeTexNoise'); wv.inputs['Scale'].default_value = 420; T_.links.new(rest.outputs['Vector'], wv.inputs['Vector']); bp = node(m, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .12; bp.inputs['Distance'].default_value = .002; T_.links.new(wv.outputs[0], bp.inputs['Height']); cr = node(m, 'ShaderNodeTexNoise'); cr.inputs['Scale'].default_value = 7; cr.inputs['Detail'].default_value = 3; cr.inputs['Distortion'].default_value = 1.6; mp = node(m, 'ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.5, 1.5, .55); mp.inputs['Rotation'].default_value = (0, .5, 0); T_.links.new(rest.outputs['Vector'], mp.inputs[0]); T_.links.new(mp.outputs[0], cr.inputs['Vector']); b2 = node(m, 'ShaderNodeBump'); b2.inputs['Strength'].default_value = .55; b2.inputs['Distance'].default_value = .035; T_.links.new(cr.outputs[0], b2.inputs['Height']); T_.links.new(nm.outputs[0], b2.inputs['Normal']); T_.links.new(b2.outputs[0], bp.inputs['Normal']); T_.links.new(bp.outputs[0], B.inputs['Normal'])
        elif part == 'socks':
            f1 = calc(m, 'MULTIPLY', calc(m, 'GREATER_THAN', z_, .372), calc(m, 'LESS_THAN', z_, .394)); f2 = calc(m, 'MULTIPLY', calc(m, 'GREATER_THAN', z_, .408), calc(m, 'LESS_THAN', z_, .43)); T_.links.new(mix_(m, calc(m, 'MAXIMUM', f1, f2), srgb(K[2]), srgb(K[3])), B.inputs['Base Color']); B.inputs['Roughness'].default_value = .95; B.inputs['Sheen Weight'].default_value = .2
        elif part == 'boots': T_.links.new(mix_(m, calc(m, 'LESS_THAN', z_, .024), srgb(K[4]), srgb(K[3])), B.inputs['Base Color']); B.inputs['Roughness'].default_value = .28; B.inputs['Coat Weight'].default_value = .3
        elif part == 'eyes': T_.links.new(img(m, D + 'eyes/materials/brown_eye.png').outputs[0], B.inputs['Base Color']); B.inputs['Roughness'].default_value = .05
        else:
            tx = img(m, D + (f"hair/{L['hair']}/{L['hair']}_diffuse.png" if part == 'hair' else 'eyebrows/eyebrow001/eyebrow001.png')); T_.links.new(mix_(m, 1.0, tx.outputs[0], (.45, .4, .38, 1), 'MULTIPLY'), B.inputs['Base Color']); T_.links.new(tx.outputs[1], B.inputs['Alpha']); B.inputs['Roughness'].default_value = .8
        me.materials.clear(); me.materials.append(m); o.vertex_groups.clear()
        if part in ('shirt', 'shorts', 'skin'): md = o.modifiers.new('sub', 'SUBSURF'); md.levels = md.render_levels = 1
        MEN.setdefault(name, []).append((o, co, Wt))
    MEN[name + 'J'] = I['J']
person('striker', 'c', '9'); person('keeper', 'b', ''); person('defender', 'a', '4')
def place(P):
    J = MEN[P['n'] + 'J']; q = np.array(P['w']); x, y, z, w_ = q.T; R = np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w_), 2 * (x * z + y * w_)], -1), np.stack([2 * (x * y + z * w_), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w_)], -1), np.stack([2 * (x * z - y * w_), 2 * (y * z + x * w_), 1 - 2 * (x * x + y * y)], -1)], 1); p = np.array(P['p']); M = Matrix.Translation((*P['at'], P['z'])) @ Matrix.Rotation(P['turn'], 4, 'Z') @ Matrix.Rotation(P['roll'], 4, 'Y') @ Matrix.Scale(P['size'], 4)
    for o, co, Wt in MEN[P['n']]:
        out_ = np.zeros_like(co)
        for i in range(19):
            k_ = Wt[:, i] > 0
            if k_.any(): out_[k_] += Wt[k_, i:i + 1] * ((co[k_] - J[i]) @ R[i].T + p[i])
        o.data.vertices.foreach_set('co', out_.astype(np.float32).ravel()); o.data.update(); o.matrix_world = M
# ---------- ball
bm_ = bpy.data.meshes.new('ball'); q = bmesh.new(); bmesh.ops.create_icosphere(q, subdivisions=6, radius=.115); q.to_mesh(bm_); q.free(); bm_.shade_smooth(); ico = bmesh.new(); bmesh.ops.create_icosphere(ico, subdivisions=1, radius=1); fc = [(np.array(v_.co.normalized()), 1 / 2.327, 1) for v_ in ico.verts] + [(np.array(f_.calc_center_median().normalized()), 1 / 2.267, 0) for f_ in ico.faces]; co = np.array([v_.co[:] for v_ in bm_.vertices]) / .115; dd = np.stack([co @ c_ * k_ for c_, k_, _ in fc], 1); od = np.argsort(-dd, 1); r_ = np.arange(len(co)); gap = dd[r_, od[:, 0]] - dd[r_, od[:, 1]]; blk = np.array([c_[2] for c_ in fc])[od[:, 0]]; seam = np.clip(gap / .006, 0, 1); val = np.where(blk > 0, .02, .82) * (.3 + .7 * seam); at = bm_.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.stack([val, val, val * .98, val * 0 + 1], 1).astype(np.float32).ravel()); co2 = co * .115 * (1 - .012 * (1 - seam))[:, None]; bm_.vertices.foreach_set('co', co2.astype(np.float32).ravel()); m = mat('ball', None, .3); T_ = m.node_tree; T_.links.new(node(m, 'ShaderNodeVertexColor', layer_name='Col').outputs[0], T_.nodes['Principled BSDF'].inputs['Base Color']); bm_.materials.append(m); ball = bpy.data.objects.new('ball', bm_); s.collection.objects.link(ball)
KT, IN = 1.42, 2.12; sm = lambda t: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, t)))
def ballat(t):
    r = .115
    if t < KT: return 0, -13.2, r + .03, 0
    u = (t - KT) / (IN - KT)
    if u < 1: return 2.9 * u + .55 * math.sin(u * math.pi), -13.2 + 14.75 * u, r + 1.85 * u + .55 * math.sin(u * math.pi), -20 * u
    d = t - IN; z = 1.95 - 4.9 * d * d; return 2.9 - .2 * min(d, 1), 1.55 - .4 * min(1, d * 2), max(r, z if z > r else r + abs(math.sin((d - .61) * 7)) * .35 * math.exp(-3 * (d - .61))), -20 - 3 * d
C = bpy.data.cameras.new('c'); co_ = bpy.data.objects.new('c', C); s.collection.objects.link(co_); s.camera = co_; C.sensor_fit = 'HORIZONTAL'; C.angle = math.radians(27 if PT else 56); C.dof.use_dof = True; C.dof.aperture_fstop = 1.2; C.clip_end = 400
s.render.use_motion_blur = False
def frame(f):
    t = f / 24
    for P in ACT[f]: place(P)
    bx, by, bz, ro = ballat(t); ball.location = (bx, by, bz); ball.rotation_euler = (ro, .3, .2); crowd_at(t, sm((t - IN + .1) / .5)); u = sm(t / 4.5); c = Vector((CX - .8 * u, CY + 1.1 * u, .72 + .35 * u)); co_.location = c; to = Vector(((0 if PT else -2.6) + .3 * u, -6, (1.7 if PT else 1.45) + .1 * u)); co_.rotation_euler = (c - to).to_track_quat('Z', 'Y').to_euler(); P0 = Vector((*ACT[f][0]['at'], 1)); C.dof.focus_distance = max(2.5, (P0 - c).length + 3 * sm((t - KT) / .6) * (1 - sm((t - IN - .1) / .4))); s.render.filepath = f'{out}/{f:03d}.png'; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'; bpy.ops.render.render(write_still=True)
os.makedirs(out, exist_ok=True); FR = [int(q) for q in A[0].split(',')] if ':' not in A[0] else list(range(*map(int, A[0].split(':'))))
for i, f in enumerate(FR):
    if i % n == k and not os.path.exists(f'{out}/{f:03d}.png'): t0 = time.time(); frame(f); print('FR', f, round(time.time() - t0, 1), flush=True)
