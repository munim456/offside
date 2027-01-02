"""The night film on the Home page, rendered with the graphics card.
blender -b --factory-startup --python film.py -- SHOT wide|tall W H SAMPLES FRAMES OUT      (FRAMES: 0:46 or 3,10,20)
Needs, in local/3d (not in git): makehuman/ (CC0 assets), work/act.json from act.mjs and work/n<number>.png"""
import sys, os, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(HERE + '/../../..'); LAB = ROOT + '/local/3d/'
os.environ['MH_DATA'] = LAB + 'makehuman/'; sys.path[:0] = [HERE, HERE + '/../men']
import bpy, bmesh, numpy as np
from mathutils import Matrix, Vector, Quaternion
bpy.ops.wm.read_factory_settings(use_empty=True)
from people import *
import faces
FIT.update(sleeve=.40, flare=.05, body=0, close=.55, leg=.62)   # a modern, closer kit
A = sys.argv[sys.argv.index('--') + 1:]; SHOT, FORM, W, H, SPP, FRAMES, OUT = A[0], A[1], int(A[2]), int(A[3]), int(A[4]), A[5], os.path.abspath(A[6])
GOLD = os.environ.get('KITS', 'claret') == 'gold'   # KITS=gold: yellow and maroon, as in the first night film. Otherwise claret and white
PT = FORM == 'tall'; ACT = json.load(open(LAB + 'work/act.json')); STILL = SHOT not in ACT;
if STILL: import scenes; SH = scenes.make(SHOT)
else: SH = ACT[SHOT]
KT = ACT['KT']; rng = np.random.default_rng(7); s = bpy.context.scene
# ---------- render settings: the graphics card does the work
s.render.engine = 'CYCLES'; cy = s.cycles; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.refresh_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy.device = 'GPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_use_gpu = True
cy.max_bounces = 6; cy.diffuse_bounces = 2; cy.glossy_bounces = 3; cy.transmission_bounces = 4; cy.transparent_max_bounces = 12; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 6
s.render.resolution_x, s.render.resolution_y = W, H; s.render.fps = 24; s.render.use_persistent_data = True
s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = .05 if STILL else .3
s.render.use_motion_blur = not STILL; s.render.motion_blur_shutter = {'run': .5, 'hit': .45, 'net': .5, 'joy': .5}.get(SHOT, .5)
def srgb(h): c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return tuple(((v + .055) / 1.055) ** 2.4 if v > .04 else v / 12.92 for v in c) + (1,)
class M:
    """a small helper to write materials in few words"""
    def __init__(m, name, col=None, rough=.6, **o):
        m.m = bpy.data.materials.new(name); m.m.use_nodes = True; m.t = m.m.node_tree; m.b = m.t.nodes['Principled BSDF']; m['Roughness'] = rough
        if col: m['Base Color'] = srgb(col)
        for k, v in o.items(): m[k.replace('_', ' ')] = srgb(v) if isinstance(v, str) else v
    def __setitem__(m, k, v): m.plug(v, m.b.inputs[k])
    def plug(m, v, sock):
        if isinstance(v, bpy.types.NodeSocket): m.t.links.new(v, sock)
        else: sock.default_value = v
    def n(m, kind, ins={}, **p):
        q = m.t.nodes.new('ShaderNode' + kind)
        for a, v in p.items(): setattr(q, a, v)
        for a, v in ins.items(): m.plug(v, q.inputs[a])
        return q
    def c(m, op, a, b=0.0): return m.n('Math', {0: a, 1: b}, operation=op).outputs[0]
    def mix(m, f, a, b, mode='MIX'): return m.n('Mix', {0: f, 6: a, 7: b}, data_type='RGBA', blend_type=mode).outputs[2]
    def img(m, path, data=False, ext='REPEAT', uv=None):
        i = bpy.data.images.load(path, check_existing=True); i.colorspace_settings.name = 'Non-Color' if data else 'sRGB'; q = m.n('TexImage', extension=ext); q.image = i
        if uv is not None: m.plug(uv, q.inputs[0])
        return q
def geom(name, v, f, m, smooth=False, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f)
    if smooth: me.shade_smooth()
    o = bpy.data.objects.new(name, me); s.collection.objects.link(o)
    if m: me.materials.append(m.m)
    return o
BX = {}
def box(x0, y0, z0, x1, y1, z1, m):
    V, F = BX.setdefault(m.m.name, (m, [], []))[1:]; q = len(V); V += [(x, y, z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))]; F += [tuple(i + q for i in f) for f in ((3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7))]
def tubes(name, L, r, m, seg=12):
    V, F = [], []
    for a, b in L:
        a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat('Z', 'Y').to_matrix(); k = len(V); V += [a + d * t + q @ Vector((math.cos(i / seg * 6.2832) * r, math.sin(i / seg * 6.2832) * r, 0)) for t in (0, 1) for i in range(seg)]; F += [(k + i, k + (i + 1) % seg, k + seg + (i + 1) % seg, k + seg + i) for i in range(seg)]
    return geom(name, V, F, m, True)
def raw(name, V, n, m, col=None):
    """many loose triangles or quads at once"""
    k = len(V); me = bpy.data.meshes.new(name); me.vertices.add(k); me.vertices.foreach_set('co', V.astype(np.float32).ravel()); me.loops.add(k); me.loops.foreach_set('vertex_index', np.arange(k)); me.polygons.add(k // n); me.polygons.foreach_set('loop_start', np.arange(0, k, n)); me.update(); o = bpy.data.objects.new(name, me); s.collection.objects.link(o)
    for q in m: me.materials.append(q.m)
    return o
sm = lambda t: (lambda t: t * t * (3 - 2 * t))(max(0., min(1., t))); mixv = lambda a, b, t: a + (b - a) * t
# ---------- where each camera is: place, aim, lens (mm on a 36 mm wide frame), what is sharp
def ballat(t):
    r = .11
    t += .012   # the ball leaves just before the boot would sink into it
    if t < KT: return 0, -13.2, r + .025, 0
    u = (t - KT) / .62
    if u < 1: return 2.2 * u + .5 * math.sin(u * math.pi), -13.2 + 14.75 * u, r + 1.4 * u + .5 * math.sin(u * math.pi), -16 * u
    d = t - KT - .62; back = .62 * (1 - math.exp(-9 * d)) * (1 - .75 * sm((d - .3) / .5)); z = 1.51 - 4.9 * max(0, d - .16) ** 2; return 2.2 - .25 * min(d, 1), 1.55 + back, max(r + .02, z), -16 - 5 * d
if SHOT == 'take':   # one unbroken take: the camera follows the striker, then draws back in front of him as he comes to celebrate
    HP = np.array([[*[a + b for a, b in zip(P['at'], (Matrix.Rotation(P['turn'], 2) @ Vector(P['p'][0][:2])) * P['size'])]] for P in (F[0] for F in SH['f'][1:-1])]); FT = np.array(SH['t'][1:-1])
    def smooth(v, w):
        k = np.exp(-(np.arange(-3 * w, 3 * w + 1) / w) ** 2 / 2); q = np.pad(v, (3 * w, 3 * w), 'edge') if v.ndim == 1 else np.stack([np.pad(c, (3 * w, 3 * w), 'reflect', reflect_type='odd') for c in v.T], 1); return np.convolve(q, k / k.sum(), 'valid') if v.ndim == 1 else np.stack([np.convolve(c, k / k.sum(), 'valid') for c in q.T], 1)
    HS = smooth(HP, 5); key = lambda T, V: smooth(np.stack([np.interp(FT, T, v) for v in zip(*V)], 1), 6)
    if PT: OFF = key((-.6, 1.4, 2.3, 3.4, 5.6), ((.95, -4.7, -.45), (.75, -4.3, -.5), (.70, -4.6, -.5), (.10, -5.4, -.5), (.05, -4.5, -.42))); AIM = key((-.6, 1.4, 2.0, 2.5, 3.4, 5.6), ((.25, 3, .05), (.30, 3, .02), (.55, 3, .10), (.40, 2.0, .05), (.05, 0, .0), (.05, 0, .16))); LENS = key((-.6, 2.2, 3.6), ((42,), (40,), (48,)))
    else: OFF = key((-.6, 1.4, 2.3, 3.4, 5.6), ((1.0, -3.6, -.5), (.95, -3.6, -.55), (.70, -4.2, -.55), (-.6, -5.4, -.5), (-.5, -4.1, -.5))); AIM = key((-.6, 1.4, 2.0, 2.5, 3.4, 5.6), ((-1.0, 3, .25), (-.6, 3, .20), (-.4, 3, .25), (-.6, 2.0, .15), (-1.35, 0, .12), (-.95, 0, .14))); LENS = key((-.6, 2.2, 3.6), ((28,), (28,), (34,)))
    def onetake(f): h = Vector((*HS[f], 1.0)); return h + Vector(OFF[f]), h + Vector(AIM[f]), float(LENS[f][0]), Vector((*HP[f], 1.0))
MOUTH = -45.0   # where the tunnel ends and the pitch begins, in the walk-out
if SHOT == 'walk':
    Wt_ = np.array(SH['t'][1:-1]); Wy = np.array([F[0]['at'][1] for F in SH['f'][1:-1]]); Wx = np.array([F[0]['at'][0] for F in SH['f'][1:-1]]); k_ = np.exp(-(np.arange(-24, 25) / 8) ** 2 / 2); lin = lambda T, V: np.convolve(np.pad(np.interp(Wt_, T, V), 24, 'edge'), k_ / k_.sum(), 'valid')
    if PT: WK = [lin((0, 2, 3.2, 4.4, 5.7), v) for v in ((-4.3, -4.0, -3.7, -3.35, -2.95), (.42, .34, .15, .05, .0), (1.22, 1.15, 1.05, 1.12, 1.2), (1.12, 1.15, 1.25, 1.34, 1.36), (0, 0, 0, .04, .04), (40, 40, 38, 40, 42))]
    else: WK = [lin((0, 2, 3.2, 4.4, 5.7), v) for v in ((-3.7, -3.6, -3.5, -3.2, -2.9), (-.55, -.5, -.6, -.7, -.7), (1.2, 1.15, 1.08, 1.12, 1.2), (1.25, 1.3, 1.36, 1.42, 1.42), (-.75, -.75, -.85, -.95, -.92), (27, 27, 27, 29, 31))]
def camera(f):
    if SHOT == 'walk': h = Vector((Wx[f], Wy[f], 0)); return h + Vector((WK[1][f], WK[0][f], WK[2][f])), h + Vector((WK[4][f], 0, WK[3][f])), float(WK[5][f]), h + Vector((0, 0, 1.3))
    if STILL: c = SH['cam']; return Vector(c['at']), Vector(c['to']), c['lens'], Vector(c['sharp'])
    if SHOT == 'take': return onetake(f)
    n = len(SH['t']) - 2; u = f / (n - 1); t = SH['t'][f + 1]; e = sm(u); b = Vector(ballat(t)[:3]); who = {q['n']: Vector((*q['at'], 1.1)) for q in SH['f'][f + 1]}
    if SHOT == 'run':
        P = SH['f'][f + 1][0]; hip = Vector((*[a + b for a, b in zip(P['at'], (Matrix.Rotation(P['turn'], 2) @ Vector(P['p'][0][:2])) * P['size'])], 1.0))
        return (hip + (Vector((1.0 - .3 * e, -3.5 + .3 * e, -.5)) if not PT else Vector((.95 - .3 * e, -4.6 + .5 * e, -.45))), hip + (Vector((-1.0, 3, .25)) if not PT else Vector((.25, 3, .05))), 28 if not PT else 44, hip)
    if SHOT == 'hit': return (Vector((.62 - .1 * e, -14.55 + .12 * e, .16)) if not PT else Vector((.62, -15.6 + .15 * e, .2)), Vector((-.18, -13.2, .40 + .16 * e)) if not PT else Vector((-.12, -13.2, .66 + .12 * e)), 30 if not PT else 36, Vector((0, -13.2, .2)))
    if SHOT == 'net': return (Vector((2.75 + .1 * e, 4.6 - .35 * e, .95)) if not PT else Vector((1.75, 5.6 - .4 * e, 1.15)), Vector((3.7 + .2 * e, -4, 1.45)) if not PT else Vector((1.55, -4, 1.25)), 24 if not PT else 44, Vector((2, 1.7, 1.5)))
    p = who['striker']; return (p + Vector((-.75 + .3 * e, -mixv(6.6, 3.7, e), -.5)) if not PT else p + Vector((-.35 + .3 * e, -mixv(7.6, 4.4, e), -.45)), p + Vector((-1.45 + .65 * e, 0, .14)) if not PT else p + Vector((.05, 0, mixv(-.15, .22, e))), 34 if not PT else 54, p)
# ---------- night: four banks of floodlights and a dark blue sky
w = bpy.data.worlds.new('w'); w.use_nodes = True; s.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#10204a'); w.node_tree.nodes['Background'].inputs[1].default_value = .22
FLOOD = [(-44, -8, 34), (44, -8, 34), (-44, -97, 34), (44, -97, 34), (-46, -52, 33), (46, -52, 33)]
for i, p in enumerate(FLOOD):
    L = bpy.data.lights.new('flood', 'AREA'); L.shape = 'RECTANGLE'; L.size = 7; L.size_y = 3; L.energy = ((16000, 12000, 9000, 3000, 7000, 4000) if STILL else (21000, 11000, 24000, 15000, 13000, 9000))[i]; L.color = (.93, .965, 1); L.spread = math.radians(120); o = bpy.data.objects.new('flood', L); o.location = p; o.rotation_euler = (Vector(p) - Vector((0, -16 if SHOT != 'net' else -8, 0))).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False; s.collection.objects.link(o)
if STILL:   # lamps placed for the portrait: a soft main light, and two from behind that draw the edges
    for (px_, py_, pz_), e_, sz_, col_ in SH['lamps']:
        L = bpy.data.lights.new('key', 'AREA'); L.shape = 'DISK'; L.size = sz_; L.energy = e_; L.color = col_; o = bpy.data.objects.new('key', L); o.location = (px_, py_, pz_); o.rotation_euler = (Vector((px_, py_, pz_)) - Vector(SH['cam']['sharp'])).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False; s.collection.objects.link(o)
con, dark, seat, steel, navy = M('con', '#5d5a5c', .9), M('dark', '#1b1a20', .9), M('seat', '#6d0f28', .45), M('steel', '#9aa1a8', .35, Metallic=.7), M('navy', '#15131b', .8); lamp = M('lamp', '#ffffff', .5, Emission_Color='#f2f7ff', Emission_Strength=26.0)
# ---------- grass: real blades, wet, thickest near the camera
def grass():
    g = M('grass', None, .32); geo = g.n('NewGeometry'); sp = g.n('SeparateXYZ', {0: geo.outputs['Position']}); st = g.c('GREATER_THAN', g.c('PINGPONG', sp.outputs[1], 5.5), 2.75); nz = g.n('TexNoise', {'Vector': geo.outputs['Position'], 'Scale': .8, 'Detail': 6.0}); rnd = geo.outputs['Random Per Island']
    c = g.mix(st, srgb('#2c5a1c'), srgb('#4a7f2a')); c = g.mix(g.c('MULTIPLY', nz.outputs[0], .45), c, srgb('#5a7030')); c = g.mix(g.c('MULTIPLY', rnd, .5), c, srgb('#79a03c')); c = g.mix(1.0, c, (.95, .95, .92, 1) if GOLD else (.72, .72, .74, 1), 'MULTIPLY'); g['Base Color'] = c; g['Specular IOR Level'] = .42; g['Roughness'] = g.c('ADD', .3, g.c('MULTIPLY', rnd, .3))
    tr = g.n('BsdfTranslucent', {0: c}); ms = g.n('MixShader', {0: .3, 1: g.b.outputs[0], 2: tr.outputs[0]}); g.t.links.new(ms.outputs[0], g.t.nodes['Material Output'].inputs[0]); soil = M('soil', '#3d6a22' if SHOT in ('take', 'walk') else '#1f3314', .8)
    geom('ground', [(-60, -125, 0), (60, -125, 0), (60, 12, 0), (-60, 12, 0)], [(0, 1, 2, 3)], soil); white = M('paint', '#e6e9e2', .55)
    n = len(SH['t']) - 2; c0, a0, lens, _ = camera(0); c1, a1, _, _ = camera(n - 1); mid = (c0 + c1) / 2; d = (a0 + a1) / 2 - mid; face = math.atan2(d.y, d.x); half = math.atan(18 / lens) * 1.05 + .2; back = (c1 - c0).length / 2 + .5
    N = 900000; r = .25 + 42 * rng.random(N) ** 2.0
    if SHOT == 'take': Q_ = [camera(i) for i in range(n)]; k_ = min(range(n), key=lambda i: Q_[i][0].y); mid = Q_[k_][0].copy(); d = Vector((0, 1, 0)); face = math.pi / 2; back = .4; half += .22; N = 1900000; r = .25 + 46 * rng.random(N) ** 1.45
    if SHOT == 'walk': mid = Vector((0, MOUTH - .6, 1)); d = Vector((0, 1, 0)); face = math.pi / 2; back = 0; half = 1.25; N = 1900000; r = .3 + 46 * rng.random(N) ** 1.6
    a = face + rng.uniform(-half, half, N); x = mid.x - d.normalized().x * back + r * np.cos(a); y = mid.y - d.normalized().y * back + r * np.sin(a); keep = (y < 7.4) & (y > (MOUTH + .35 if SHOT == 'walk' else -110)) & (np.abs(x) < 38); x, y, r = x[keep], y[keep], r[keep]; k = len(x)
    h = rng.uniform(.016, .036, k) * (1 + r * .014); wd = .0016 + r * .0011; th = rng.uniform(0, 6.283, k); lx, ly = rng.normal(0, .011, k), rng.normal(0, .011, k); o_ = np.zeros(k); cx, sx = np.cos(th) * wd, np.sin(th) * wd
    V = np.stack([np.stack([x - cx, y - sx, o_], 1), np.stack([x + cx, y + sx, o_], 1), np.stack([x + lx * .35 + cx * .7, y + ly * .35 + sx * .7, h * .6], 1), np.stack([x + lx, y + ly, h], 1), np.stack([x + lx * .35 - cx * .7, y + ly * .35 - sx * .7, h * .6], 1)], 1).reshape(-1, 3); o = raw('blades', V, 5, (g, white))
    f = lambda v, c: np.abs(v - c) < .06; ax = np.abs(x); on = f(y, 0) | (f(ax, 9.16) & (y > -5.56) & (y < 0)) | (f(y, -5.5) & (ax < 9.2)) | (f(ax, 20.16) & (y > -16.5) & (y < 0)) | (f(y, -16.5) & (ax < 20.2)) | (np.hypot(x, y + 11) < .11) | (f(np.hypot(x, y + 11), 9.15) & (y < -16.5)) | f(ax, 34) | f(y, -52.5) | f(np.hypot(x, y + 52.5), 9.15)
    o.data.polygons.foreach_set('material_index', on.astype(np.int32)); o.data.update()
    P = []; ln = lambda x0, y0, x1, y1: P.append([(x0, y0, .008), (x1, y0, .008), (x1, y1, .008), (x0, y1, .008)])
    ln(-34, -.06, 34, .06); ln(-9.2, -5.56, 9.2, -5.44); ln(-20.2, -16.56, 20.2, -16.44); ln(-34, -52.56, 34, -52.44)
    for q in (-1, 1): ln(q * 9.16 - .06, -5.5, q * 9.16 + .06, 0); ln(q * 20.16 - .06, -16.5, q * 20.16 + .06, 0); ln(q * 34 - .06, -105, q * 34 + .06, 0)
    geom('lines', [v for p in P for v in p], [tuple(range(i, i + 4)) for i in range(0, len(P) * 4, 4)], white)
    if SHOT == 'hit':   # drops of water on the blades close to the lens
        q = rng.choice(np.nonzero(r < 3.2)[0], 1500, replace=False); drop = M('water', '#ffffff', .02, Transmission_Weight=1.0, IOR=1.33); bm = bmesh.new()
        for i in q: bmesh.ops.create_icosphere(bm, subdivisions=1, radius=rng.uniform(.0008, .0021), matrix=Matrix.Translation((x[i] + lx[i] * .7, y[i] + ly[i] * .7, h[i] * .85)))
        me = bpy.data.meshes.new('drops'); bm.to_mesh(me); bm.free(); me.shade_smooth(); me.materials.append(drop.m); s.collection.objects.link(bpy.data.objects.new('drops', me))
grass()
# ---------- goal and a net that gives way
gw, gh = 3.72, 2.5; post = M('post', '#f3f3f1', .18, Coat_Weight=.4); netm = M('net', '#f4f4f4', .6); tubes('goal', [((-gw, 0, 0), (-gw, 0, gh)), ((gw, 0, 0), (gw, 0, gh)), ((-gw - .06, 0, gh), (gw + .06, 0, gh))], .06, post, 24)
cell = .12; seg = []; cols = np.arange(-gw, gw + .01, cell); L_ = math.hypot(.9, gh); down = np.linspace(0, 1, 14)
for x_ in cols: seg += [((x_, 1.1 * a, gh), (x_, 1.1 * b, gh)) for a, b in zip(np.linspace(0, 1, 5)[:-1], np.linspace(0, 1, 5)[1:])] + [((x_, 1.1 + .9 * a, gh * (1 - a)), (x_, 1.1 + .9 * b, gh * (1 - b))) for a, b in zip(down[:-1], down[1:])]
for z in np.arange(cell, gh, cell): d_ = 2 - .9 * z / gh; seg += [((a, d_, z), (b, d_, z)) for a, b in zip(cols[:-1], cols[1:])] + [((q * gw, 0, z), (q * gw, d_, z)) for q in (-1, 1)]
for y_ in np.arange(cell, 1.1, cell): seg += [((a, y_, gh), (b, y_, gh)) for a, b in zip(cols[:-1], cols[1:])]
for y_ in np.arange(0, 2, cell): seg += [((q * gw, y_, 0), (q * gw, y_, gh if y_ < 1.1 else gh * (2 - y_) / .9)) for q in (-1, 1)]
net = tubes('net', seg, .0042 if SHOT == 'net' else .006, netm, 5 if SHOT == 'net' else 4); N0 = np.empty(len(net.data.vertices) * 3); net.data.vertices.foreach_get('co', N0); N0 = N0.reshape(-1, 3)
def pull(t):
    bx, by, bz, _ = ballat(t); d = t - KT - .60
    if d <= 0 or SHOT == 'walk': return N0
    hold = by + .11 - (2 - .9 * bz / gh); push = max(0, hold) if d < .9 else 0; r = np.hypot((N0[:, 0] - bx) / 1.0, (N0[:, 2] - bz) / .8); V = N0.copy(); k = np.clip(N0[:, 1] / 1.1, 0, 1); wave = .07 * math.exp(-3 * d) * np.sin(16 * d - 7 * r) * np.exp(-r * .7) * min(1, d * 12)
    V[:, 1] += k * (push * (np.exp(-(r / .55) ** 2) * .55 + np.exp(-r * 1.5) * .45) + wave); return V
tubes('frame', [((-gw, 1.1, gh), (-gw, 2, 0)), ((gw, 1.1, gh), (gw, 2, 0)), ((-gw, 2, .03), (gw, 2, .03))], .025, post)
# ---------- stands on all four sides, with boards that glow
font = bpy.data.fonts.load(os.environ.get('WINDIR', 'C:/Windows') + '/Fonts/bahnschrift.ttf'); red, gold, ink, cream = (*((M('red', '#7a0d26', .3, Emission_Color='#8d0f2d', Emission_Strength=.55), M('gold', '#f0b52c', .3, Emission_Color='#f0a91c', Emission_Strength=.5)) if GOLD else (M('red', '#5a0d22', .3, Emission_Color='#741530', Emission_Strength=.45), M('gold', '#2a0610', .3, Emission_Color='#3d0814', Emission_Strength=.5))), M('ink', '#3a0715', .5), M('cream', '#fff3ea', .5, Emission_Color='#fff3ea', Emission_Strength=.35 if STILL else .7))
SEATS, FANS = [], []
def stand(place, half, n1=16, n2=13):
    """place: matrix from 'x along the stand, y away from the pitch' to the world"""
    R = np.array(place); go = lambda p: R[:3, :3] @ np.array(p) + R[:3, 3]; near = lambda x0, y0, z0, x1, y1, z1, m: box(*[f(a, b) for f in (min, max) for a, b in ()] or (*np.minimum(go((x0, y0, z0)), go((x1, y1, z1))), *np.maximum(go((x0, y0, z0)), go((x1, y1, z1)))), m)
    for i in range(int(-half // 6), int(half // 6) + 1):
        yel = i % 4 == 1; near(i * 6 + .03, 0, 0, i * 6 + 5.97, .12, .95, gold if yel else red); 
        if i % 4 != 2: continue
        cu = bpy.data.curves.new('n', 'FONT'); cu.font = font; cu.body = 'OFFSIDE'; cu.size = .82; cu.align_x = cu.align_y = 'CENTER'; cu.offset = .008; cu.space_character = 1.1; cu.materials.append((ink if yel else cream).m); o = bpy.data.objects.new('n', cu); o.matrix_world = place @ Matrix.Translation((i * 6 + 3, -.02, .48)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); s.collection.objects.link(o)
    near(-half, 1.7, 0, half, 2, 1.15, navy)
    def tier(rows, y0, z0, rise, empty):
        for i in range(rows):
            yy, z = y0 + i * .86, z0 + i * rise; near(-half, yy - .45, z - .9, half, yy + .45, z, con); x = np.arange(-half + .5, half, .54); x = x[np.abs((x + half) % 13 - .6) > .7]
            for a in x:
                SEATS.append([go(p) for p in ((a - .21, yy + .24, z + .1), (a + .21, yy + .24, z + .1), (a + .21, yy + .3, z + .52), (a - .21, yy + .3, z + .52))])
                if rng.random() > empty: FANS.append((*go((a + rng.normal(0, .05), yy - .02 + rng.normal(0, .04), z)), math.atan2(R[1, 0], R[0, 0]) + math.pi + rng.normal(0, .25)))
    tier(n1, 3, 1.1, .46, .02); y1 = 3 + n1 * .86; near(-half, y1 + .4, 0, half, y1 + .8, 12.4, dark); near(-half, y1 - 1.2, 9.6, half, y1 - .9, 10.9, seat); near(-half, y1 - 1.24, 10.1, half, y1 - 1.2, 10.4, cream); tier(n2, y1 - .4, 10.7, .64, .04); y2 = y1 + n2 * .86 + .4; near(-half, y2, 0, half, y2 + .5, 25, dark); near(-half - 3, y1 - 5, 25, half + 3, y2 + 1, 25.5, navy); near(-half - 3, y1 - 5.3, 24.6, half + 3, y1 - 5, 26.4, steel)
    for x in np.arange(-half + 3, half, 4.2):
        for j in range(3): near(x - 1.1 + j * .78, y1 - 5.42, 24.75, x - .5 + j * .78, y1 - 5.3, 25.35, lamp)
T_ = Matrix.Translation; Rz = lambda d: Matrix.Rotation(math.radians(d), 4, 'Z')
if SHOT != 'net': stand(T_((0, 6.4, 0)), 48)
else: stand(T_((0, -111.4, 0)) @ Rz(180), 48)
if SHOT in ('run', 'net', 'joy', 'take', 'walk') or STILL: stand(T_((-39, -52, 0)) @ Rz(90), 58); 
if SHOT in ('run', 'net', 'take', 'walk') or STILL: stand(T_((39, -52, 0)) @ Rz(-90), 58)
if SHOT == 'walk':   # the players' tunnel: dark maroon panels, a shiny floor and two lines of warm light that point the way out
    wall, wall2, roof, floor, strip, trim = M('wall', '#6a1029', .32, Coat_Weight=.3), M('wall2', '#430919', .45), M('roof', '#16070c', .7), M('floor', '#1d1014', .16, Coat_Weight=.5), M('strip', '#ffffff', .5, Emission_Color='#ffd27a', Emission_Strength=9.0), M('trim', '#f0b52c', .3, Emission_Color='#f0a91c', Emission_Strength=1.6)
    hw, ht, y0 = 2.25, 3.05, MOUTH - 16
    box(-hw - .3, y0, -.05, hw + .3, MOUTH + .3, .012, floor); box(-hw - .3, y0, ht, hw + .3, MOUTH, ht + .4, roof); box(-hw - .3, y0 - .2, 0, hw + .3, y0, ht, roof)
    for q in (-1, 1):
        a, b = sorted((q * hw, q * (hw + .3)))
        for i in range(8): y = y0 + i * 2; box(a, y + .015, 0, b, y + 1.985, ht, wall if i % 2 else wall2)
        a, b = sorted((q * hw, q * (hw - .035))); box(a, y0, ht - .16, b, MOUTH, ht - .09, strip); box(a, y0, .10, b, MOUTH, .125, trim)
        a, b = sorted((q * hw, q * (hw + .35))); box(a, MOUTH, 0, b, MOUTH + .12, ht + .4, trim)
        for k_ in (0, 1) if PT or q > 0 else ():
            cu = bpy.data.curves.new('w', 'FONT'); cu.font = font; cu.body = 'OFFSIDE'; cu.size = 1.35; cu.align_x = cu.align_y = 'CENTER'; cu.offset = .012; cu.materials.append(cream.m); o = bpy.data.objects.new('w', cu); o.matrix_world = Matrix.Translation((q * (hw - .012), MOUTH - 3.4 - 6.4 * k_, 1.55)) @ Matrix.Rotation(-q * math.pi / 2, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'X'); s.collection.objects.link(o)
    box(-hw - .35, MOUTH, ht, hw + .35, MOUTH + .12, ht + .1, trim)
    for i in range(4):   # soft light from the ceiling, so the maroon walls and the shirts can be seen
        L = bpy.data.lights.new('tun', 'AREA'); L.shape = 'RECTANGLE'; L.size = 3.6; L.size_y = 1.2; L.energy = 85; L.color = (1, .80, .66); o = bpy.data.objects.new('tun', L); o.location = (0, MOUTH - 1.6 - i * 4, ht - .03); o.visible_camera = False; o.visible_glossy = False; s.collection.objects.link(o)
for m, V, F in BX.values(): geom(m.m.name, V, F, m)
raw('seats', np.array(SEATS).reshape(-1, 3), 4, (seat,)); print('fans', len(FANS))
# ---------- people. bones() turns a moment of act.json into bone movement, so the camera can blur it
def turns(P):
    if 'R' in P: return np.array(P['R'])
    q = np.array(P['w']); x, y, z, w_ = q.T; return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w_), 2 * (x * z + y * w_)], -1), np.stack([2 * (x * y + z * w_), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w_)], -1), np.stack([2 * (x * z - y * w_), 2 * (y * z + x * w_), 1 - 2 * (x * x + y * y)], -1)], 1)
def bend(co, Wt, J, P):
    R, p, out = turns(P), np.array(P['p']), np.zeros_like(co)
    for i in range(19):
        k = Wt[:, i] > 0
        if k.any(): out[k] += Wt[k, i:i + 1] * ((co[k] - J[i]) @ R[i].T + p[i])
    return out
def weightsof(me):
    W_ = np.zeros((len(me.vertices), 19))
    for v in me.vertices:
        for g in v.groups: W_[v.index, g.group] = g.weight
    return W_ / np.maximum(W_.sum(1, keepdims=True), 1e-6)
def points(me): co = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', co); return co.reshape(-1, 3)
LOOKS['a'].update(muscle=.85, lean=.55); LOOKS['b'].update(muscle=.8, lean=.55); LOOKS['c'].update(muscle=.8, lean=.55); LOOKS['a'].update(full=1, hair=None, cut='fade', beard='stubble', tone=(.97, .3)); LOOKS['b'].update(full=1, hair=None, cut='swept', beard='stubble', tone=(.86, .25)); LOOKS['c'].update(full=1, hair=None, cut='crop', beard='stubble', tone=(.90, .25))
CL, WH, OX, IN = '#5f0e25', '#f4f2f0', '#3d0814', '#1d1114'   # claret, white, oxblood, ink
KIT = dict(striker=(CL, WH, CL, WH, '#f1f1ec', '9'), mate=(CL, WH, CL, WH, '#19191d', '7'), mate2=(CL, WH, CL, WH, '#e9e6e2', '11'), mate3=(CL, WH, CL, WH, '#c9202c', '4'), mate4=(CL, WH, CL, WH, '#f1f1ec', '5'), keeper=('#10a46f', '#0b5f43', '#10a46f', '#0a3f2e', '#e9e6e2', ''), keeper2=('#10a46f', '#0b5f43', '#10a46f', '#0a3f2e', '#e9e6e2', ''), defender=(WH, '#1d1a26', WH, '#1d1a26', '#1b1b1f', '4'), defender2=(WH, '#1d1a26', WH, '#1d1a26', '#b8202c', '5'), ref=('#17151a', '#17151a', '#17151a', '#3a3640', '#17151a', '')); 
if GOLD:
    YE, MA, BL, PA = '#f4ad08', '#6d0d26', '#1b44b8', '#eceff2'
    KIT.update({k: (YE, MA, YE, MA, *KIT[k][4:]) for k in ('striker', 'mate', 'mate2', 'mate3', 'mate4')}, defender=(BL, PA, BL, PA, '#1b1b1f', '4'), defender2=(BL, PA, BL, PA, '#b8202c', '5'))
TN = dict(a=(1, .97, .94), b=(.95, .87, .81), c=(.8, .66, .56))
def dye(name, look, part, o, I, K):
    """the material of one part of a player"""
    me = o.data; j = I['j']; nd = j['neck']; co = points(me); me.attributes.new('rest', 'FLOAT_VECTOR', 'POINT').data.foreach_set('vector', co.astype(np.float32).ravel()); al = np.zeros(len(co))
    for S_ in 'LR': a_, d_ = j['arm' + S_], j['fore' + S_] - j['arm' + S_]; t_ = (co - a_) @ d_ / (d_ @ d_); ra = np.linalg.norm(co - a_ - t_[:, None] * d_, axis=1); al = np.maximum(al, np.where((ra < .15) & (co[:, 0] * (-1 if S_ == 'L' else 1) > 0), t_, 0))
    me.attributes.new('along', 'FLOAT', 'POINT').data.foreach_set('value', al.astype(np.float32)); m = M(name + part, None, .8); rest = m.n('Attribute', attribute_name='rest').outputs['Vector']; xyz = m.n('SeparateXYZ', {0: rest}); X, Y, Z = xyz.outputs; alo = m.n('Attribute', attribute_name='along').outputs['Fac']; L = LOOKS[look]; gt = lambda a, b: m.c('GREATER_THAN', a, b); lt = lambda a, b: m.c('LESS_THAN', a, b)
    if part == 'skin':
        c = m.mix(1.0, m.img(D + 'skins/textures/' + L['skin'] + '.png').outputs[0], (*L.get('tn', TN.get(look, (.9, .8, .74))), 1), 'MULTIPLY')
        if 'keeper' in name: c = m.mix(gt(alo, .3), c, srgb(K[0]))
        if L.get('cut'):   # the scalp is darker under the hair
            E_ = I['P']['eyes'][0].mean(0); d_, az_, z_ = faces.hairline(co, E_); d_ = d_ * (.12 + .88 * faces.faded(L['cut'], az_, z_)) * (np.abs(co[:, 2] - E_[2]) < .2) * (np.abs(co[:, 0]) < .081 + .02 * ((z_ > .024) | (co[:, 1] - E_[1] > -.070))); me.attributes.new('scalp', 'FLOAT', 'POINT').data.foreach_set('value', d_.astype(np.float32)); a_ = L.get('tone', (.9, .3))[0]; dk = tuple(v * (1 - a_) * .55 + .008 for v in (1.0, .62, .40)); c = m.mix(m.c('MULTIPLY', m.n('Attribute', attribute_name='scalp').outputs['Fac'], .9), c, (*dk, 1))
        sweat = m.n('TexNoise', {'Vector': rest, 'Scale': 26.0, 'Detail': 4.0}).outputs[0]; blotch = m.n('TexNoise', {'Vector': rest, 'Scale': 45.0, 'Detail': 5.0}).outputs[0]; c = m.mix(m.c('MULTIPLY', m.c('SUBTRACT', blotch, .35), .5), c, m.mix(1.0, c, (1.0, .74, .66, 1), 'MULTIPLY')); m['Base Color'] = c; m['Roughness'] = m.c('ADD', .44, m.c('MULTIPLY', sweat, .26)); m['Specular IOR Level'] = .38; m['Subsurface Weight'] = .22; m['Subsurface Radius'] = (.02, .008, .004); m['Subsurface Scale'] = .35; m['Coat Weight'] = m.c('MULTIPLY', m.c('GREATER_THAN', sweat, .56), .16); m['Coat Roughness'] = .22
        pore = m.n('TexVoronoi', {'Vector': rest, 'Scale': 620.0}).outputs[0]; crease = m.n('TexNoise', {'Vector': rest, 'Scale': 210.0, 'Detail': 5.0}).outputs[0]; m['Normal'] = m.n('Bump', {'Strength': .20, 'Distance': .0010, 'Height': pore, 'Normal': m.n('Bump', {'Strength': .16, 'Distance': .0016, 'Height': crease}).outputs[0]}).outputs[0]
    elif part in ('shirt', 'shorts'):
        if part == 'shirt':   # how far each point is from the neck opening
            ed = {}
            for q in me.polygons:
                for e in q.edge_keys: ed[e] = ed.get(e, 0) + 1
            rim = np.array(sorted({v for e, k in ed.items() if k == 1 for v in e})); rim = co[rim]; rim = rim[(rim[:, 2] > nd[2] - .14) & (np.abs(rim[:, 0] - nd[0]) < .13)]; me.attributes.new('collar', 'FLOAT', 'POINT').data.foreach_set('value', np.sqrt(((co[:, None] - rim[None]) ** 2).sum(-1)).min(1).astype(np.float32))
        base, trim_ = srgb(K[0 if part == 'shirt' else 1]), srgb(K[3])
        if part == 'shirt':
            fl = m.n('CombineXYZ', {0: X, 1: Y}); cx = m.n('VectorMath', {0: fl.outputs[0], 1: (nd[0], nd[1] + .015, 0)}, operation='DISTANCE'); up_ = co[:, 2] > nd[2] - .13; ring = np.hypot(co[up_, 0] - nd[0], co[up_, 1] - nd[1] - .015).min(); sash = m.c('MULTIPLY', gt(m.c('ABSOLUTE', X), .128), lt(m.c('ABSOLUTE', X), .142)); fade = m.c('PINGPONG', m.c('ADD', X, 0.0), .035); pin = m.c('MULTIPLY', lt(fade, .0011), lt(alo, .12))
            c = m.mix(m.c('MULTIPLY', gt(fade, .0175), .16), base, srgb(OX) if K[0] == CL else (*[v * .8 for v in base[:3]], 1)); c = m.mix(m.c('MAXIMUM', gt(alo, al.max() - .07), m.c('MULTIPLY', lt(m.n('Attribute', attribute_name='collar').outputs['Fac'], .017), gt(Z, nd[2] - .14))), c, trim_)
            if K[5]:
                uv = m.n('CombineXYZ', {0: m.c('ADD', m.c('DIVIDE', X, .30), .5), 1: m.c('DIVIDE', m.c('SUBTRACT', Z, nd[2] - .42), .30)}).outputs[0]; back = m.c('MULTIPLY', m.img(LAB + f'work/n{K[5]}.png', ext='CLIP', uv=uv).outputs[1], lt(Y, -.02)); u2 = m.n('CombineXYZ', {0: m.c('ADD', m.c('DIVIDE', X, -.115), .5), 1: m.c('DIVIDE', m.c('SUBTRACT', Z, nd[2] - .285), .115)}).outputs[0]; front = m.c('MULTIPLY', m.img(LAB + f'work/n{K[5]}.png', ext='CLIP', uv=u2).outputs[1], gt(Y, .02)); c = m.mix(m.c('MAXIMUM', back, front), c, trim_)
        else: c = m.mix(m.c('MAXIMUM', lt(Z, I['hem'] + .014), m.c('MULTIPLY', lt(m.c('ABSOLUTE', m.c('SUBTRACT', Y, .0)), .012), gt(m.c('ABSOLUTE', X), .1))), base, srgb(K[0]) if K[0] == CL else trim_)
        c = m.mix(.45, c, m.img(D + 'clothes/male_casualsuit06/male_casualsuit06_ao.png').outputs[0], 'MULTIPLY'); m['Base Color'] = c; m['Roughness'] = .72; m['Sheen Weight'] = .10; m['Sheen Roughness'] = .4; m['Specular IOR Level'] = .28
        nm = m.n('NormalMap', {0: 1.2, 1: m.img(D + 'clothes/male_casualsuit06/male_casualsuit06_normal.png', True).outputs[0]}); mp = m.n('Mapping', {'Vector': rest, 'Rotation': (0, .5, 0), 'Scale': (1.6, 1.6, .5)}).outputs[0]; folds = m.n('Bump', {'Strength': .45, 'Distance': .03, 'Height': m.n('TexNoise', {'Vector': mp, 'Scale': 7.0, 'Detail': 2.0, 'Distortion': 1.2}).outputs[0], 'Normal': nm.outputs[0]}).outputs[0]; mesh_ = m.n('TexVoronoi', {'Vector': rest, 'Scale': 330.0}).outputs[0]; m['Normal'] = m.n('Bump', {'Strength': .16, 'Distance': .0015, 'Height': mesh_, 'Normal': folds}).outputs[0]
    elif part == 'socks': band = m.c('MAXIMUM', m.c('MULTIPLY', gt(Z, .372), lt(Z, .394)), m.c('MULTIPLY', gt(Z, .408), lt(Z, .43))); m['Base Color'] = m.mix(band, srgb(K[2]), srgb(K[3])); m['Roughness'] = .85; m['Sheen Weight'] = .15; rib = m.n('TexWave', {'Vector': rest, 'Scale': 60.0}).outputs[1]; m['Normal'] = m.n('Bump', {'Strength': .25, 'Distance': .002, 'Height': rib}).outputs[0]
    elif part == 'boots': m['Base Color'] = m.mix(lt(Z, .024), srgb(K[4]), srgb(K[3])); m['Roughness'] = .2; m['Coat Weight'] = .5
    elif part == 'eyes': tx = m.img(D + f"eyes/materials/{L.get('eyes', 'brown')}_eye.png"); m['Base Color'] = m.mix(1.0, tx.outputs[0], {'brown': (.62, .50, .42, 1)}.get(L.get('eyes', 'brown'), (.85, .85, .85, 1)), 'MULTIPLY'); m['Roughness'] = .04; m['Coat Weight'] = 1.0; m['Coat Roughness'] = .01; m['Alpha'] = tx.outputs[1] if L.get('full') else 1.0
    elif part == 'teeth': m['Base Color'] = m.mix(1.0, m.img(D + 'teeth/teeth_base/teeth.png').outputs[0], (.92, .82, .70, 1), 'MULTIPLY'); m['Roughness'] = .16; m['Coat Weight'] = .5; m['Subsurface Weight'] = .15; m['Subsurface Scale'] = .02
    elif part == 'tongue': m['Base Color'] = m.img(D + 'tongue/tongue01/tongue01_diffuse.png').outputs[0]; m['Roughness'] = .25; m['Subsurface Weight'] = .2; m['Subsurface Scale'] = .05
    elif part == 'lashes': tx = m.img(D + 'eyelashes/eyelashes01/eyelashes01.png'); m['Base Color'] = srgb('#0d0806'); m['Alpha'] = tx.outputs[1]; m['Roughness'] = .6
    else: tx = m.img(D + (f"hair/{L['hair']}/{L['hair']}_diffuse.png" if part == 'hair' else 'eyebrows/eyebrow001/eyebrow001.png')); m['Base Color'] = m.mix(1.0, tx.outputs[0], (.3, .25, .23, 1), 'MULTIPLY'); m['Alpha'] = tx.outputs[1]; m['Roughness'] = .75; m['Specular IOR Level'] = .25
    me.materials.clear(); me.materials.append(m.m)
def hairs(look, I):
    """hair, brows and beard as real strands. Returns the objects; they move with the head"""
    L = LOOKS[look]; q = np.random.default_rng(len(look) * 31 + ord(look[0])); P = I['P']; E = P['eyes'][0].mean(0); out = []; a, b = L.get('tone', (.86, .5))
    m = bpy.data.materials.new(look + 'hair'); m.use_nodes = True; nt = m.node_tree; h = nt.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'MELANIN'
    for k, v in (('Melanin', a), ('Melanin Redness', b), ('Roughness', .32), ('Radial Roughness', .4), ('Random Color', .25), ('Random Roughness', .2)):
        if k in h.inputs: h.inputs[k].default_value = v
    nt.links.new(h.outputs[0], nt.nodes['Material Output'].inputs[0])
    if L.get('cut'): out.append(faces.curves(look + 'cut', *faces.strands(P['skin'], E, L['cut'], q), m))
    if L.get('beard'): out.append(faces.curves(look + 'beard', *faces.beard(P['skin'], E, L['beard'], q), m))
    im = bpy.data.images.load(D + 'eyebrows/eyebrow001/eyebrow001.png', check_existing=True); px = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(px); out.append(faces.curves(look + 'brow', *faces.brows(P['brows'], px.reshape(im.size[1], im.size[0], 4)[:, :, 3], q), m))
    return out
def player(idx):
    P0 = SH['f'][0][idx]; name, look = P0['n'], P0['l']; O, I = dress(look); J = I['J']; ar = bpy.data.armatures.new(name); rig = bpy.data.objects.new(name, ar); s.collection.objects.link(rig); bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for n, p in zip(NAMES, J): b = ar.edit_bones.new(n); b.head = p; b.tail = Vector(p) + Vector((0, .1, 0)); b.roll = 0
    bpy.ops.object.mode_set(mode='OBJECT'); rest = [ar.bones[n].matrix_local.copy() for n in NAMES]; last = {}
    for f, F in enumerate(SH['f']):
        P = F[idx]; R, p = turns(P), np.array(P['p'])
        for i, n in enumerate(NAMES):
            b = rig.pose.bones[n]; b.rotation_mode = 'QUATERNION'; B = rest[i].inverted() @ (T_(p[i]) @ Matrix(R[i].tolist()).to_4x4() @ T_(-Vector(J[i]))) @ rest[i]; q = B.to_quaternion()
            if n in last and last[n].dot(q) < 0: q.negate()
            last[n] = q; b.rotation_quaternion = q; b.location = B.to_translation(); b.keyframe_insert('rotation_quaternion', frame=f - 1); b.keyframe_insert('location', frame=f - 1)
        rig.rotation_mode = 'QUATERNION'; X = Matrix.Rotation(P['turn'], 4, 'Z') @ Matrix.Rotation(P['roll'], 4, 'Y'); q = X.to_quaternion()
        if 'rig' in last and last['rig'].dot(q) < 0: q.negate()
        last['rig'] = q; rig.location = (*P['at'], P['z']); rig.rotation_quaternion = q; rig.scale = (P['size'],) * 3; rig.keyframe_insert('location', frame=f - 1); rig.keyframe_insert('rotation_quaternion', frame=f - 1)
    for part, o in O.items():
        dye(name, look, part, o, I, KIT[name]); o.parent = rig; md = o.modifiers.new('arm', 'ARMATURE'); md.object = rig
        if part in ('shirt', 'shorts', 'skin', 'socks'): md = o.modifiers.new('sub', 'SUBSURF'); md.levels = 0; md.render_levels = 2 if part != 'socks' else 1
    if LOOKS[look].get('full'):
        for h in hairs(look, I):
            O[h.name] = h; h.rotation_mode = 'QUATERNION'; lq = None
            for f, F in enumerate(SH['f']):
                P = F[idx]; H = T_((*P['at'], P['z'])) @ Matrix.Rotation(P['turn'], 4, 'Z') @ Matrix.Rotation(P['roll'], 4, 'Y') @ Matrix.Scale(P['size'], 4) @ T_(P['p'][4]) @ Matrix(turns(P)[4].tolist()).to_4x4() @ T_(-Vector(J[4])); q = H.to_quaternion()
                if lq and lq.dot(q) < 0: q.negate()
                lq = q; h.location = H.to_translation(); h.rotation_quaternion = q; h.scale = (P['size'],) * 3; h.keyframe_insert('location', frame=f - 1); h.keyframe_insert('rotation_quaternion', frame=f - 1)
    return rig, O, I
# everybody in the film has their own face, and a mood for each shot
WHO = dict(striker=dict(race={'caucasian': .75, 'asian': .15, 'african': .10}, skin='young_lightskinned_male_diffuse2', tn=(.98, .90, .85), cut='messy', beard='stubble', tone=(.72, .40), features=dict(jaw=(-.2, -.1, 0), levator06=(-.08, 0, 0))), mate=dict(cut='fade', beard='stubble', tone=(.97, .3)), mate2=dict(cut='swept', beard='stubble', tone=(.62, .45), eyes='green', features=dict(jaw=(.25, -.15, .15), levator06=(-.12, 0, .1))), mate3=dict(cut='buzz', beard='beard', tone=(.97, .2), features=dict(jaw=(.3, 0, .1))), keeper=dict(cut='crop', beard='beard', tone=(.9, .3)), defender=dict(cut='locs', tone=(.97, .2)), defender2=dict(cut='messy', beard='stubble', tone=(.8, .3))); WHO['keeper2'] = WHO['keeper']
MOOD = dict(walk=dict(striker=os.environ.get('FACE', 'grin')), take=dict(striker='shout', mate='laugh', mate2='shout', mate3='laugh', keeper='effort'), run=dict(striker='effort'), hit={}, net=dict(keeper='effort', striker='smile'), joy=dict(striker='shout', mate='laugh', mate2='shout', mate3='laugh', keeper2='why', defender='why')).get(SHOT, {})
if not STILL:
    for q in SH['f'][0]: LOOKS[q['n']] = {**LOOKS[q['l']], 'beard': None, 'tn': TN[q['l']], 'face': MOOD.get(q['n'], 'calm'), 'curl': (dict(L=22, R=16, thumb=.4) if SHOT == 'walk' else dict(L=40, R=74, thumb=.8)) if q['n'] == 'striker' else 26, **WHO[q['n']]}
    for F in SH['f']:
        for q in F: q['l'] = q['n']
if SHOT in ('joy', 'take'):
    LATE = 3.75 if SHOT == 'take' else 0; import stage; JS = {q['n']: stage.joints_of(q['l']) for q in SH['f'][0]}
    for i, F in enumerate(SH['f']):
        t_ = SH['t'][i]; by = {q['n']: j for j, q in enumerate(F)}
        for j, q in enumerate(F): F[j] = dict(q, R=turns(q).tolist())
        S_ = F[by['striker']]; at_ = np.array([*S_['at'], 0.]) + np.array([0, 0, np.array(S_['p'])[2][2] * S_['size'] - 1.17]); hd = at_ + (0, -.1, 1.68); on = lambda t0: sm((t_ - LATE - t0) / .45); w_ = lambda *v: at_ + np.array(v); j = by['mate']
        F[j] = stage.grab(F[j], JS['mate'], 'L', w_(.12, .19, 1.40), on(.55), (-.2, .6, .2), hd + (.1, -.35, 0)); j = by['mate2']
        F[j] = stage.grab(F[j], JS['mate2'], 'R', w_(-.10, .21, 1.37), on(.85), (.2, .6, .2), hd + (-.1, -.7, 0))
CAST = [player(i) for i in range(len(SH['f'][0]))]
# ---------- the crowd: whole bodies, each drawn many times
def crowd():
    SKIN = M('fanskin', None, .6); v = SKIN.n('ObjectInfo').outputs['Random']; SKIN['Base Color'] = SKIN.mix(SKIN.c('FRACT', SKIN.c('MULTIPLY', v, 7.3)), srgb('#3e2519' if STILL else '#4c2f20'), srgb('#6b4938' if STILL else '#80594a')); COAT = M('fancoat', None, .75); v = COAT.n('ObjectInfo').outputs['Random']; r = COAT.n('ValToRGB', {0: v}); e = r.color_ramp; e.interpolation = 'CONSTANT'; cl = ['#7a1230', '#f0b41c', '#e9e4dc', '#7a1230', '#2a2d38', '#f0b41c', '#8f1230', '#c9ced6', '#7a1230', '#1f3a6b', '#f0b41c', '#5b6470', '#8f1230', '#e9e4dc'] if GOLD else ['#6d1230', '#e9e4dc', '#23212a', '#741530', '#2a2d38', '#d9d3cc', '#5a0f27', '#17161c', '#741530', '#8a8790', '#e9e4dc', '#3a3640', '#6d1230', '#c9c3bd']
    e.elements[1].position = .999
    for i, c in enumerate(cl[1:-1]): e.elements.new((i + 1) / len(cl)).color = srgb(c)
    e.elements[0].color = srgb(cl[0]); e.elements[-1].color = srgb(cl[-1]); COAT['Base Color'] = COAT.mix(1.0, r.outputs[0], (.22, .20, .23, 1) if STILL else (.32, .30, .34, 1), 'MULTIPLY'); LEG = M('fanleg', '#1d202b', .85); HAIR = M('fanhair', '#1c1410', .7); base = {}
    def body(P):
        l = P['l']
        if l not in base:
            O, I = dress(l, {}, {'skin': .16, 'shirt': .16, 'shorts': .15, 'socks': .12, 'boots': .1, 'hair': .3}, True); V, F, MI, Wt = [], [], [], []
            for part, o in O.items():
                if part in ('eyes', 'brows'): continue
                k = sum(map(len, V)); V.append(points(o.data)); Wt.append(weightsof(o.data)); F += [tuple(i + k for i in q.vertices) for q in o.data.polygons]; MI += [dict(skin=0, shirt=1, hair=3).get(part, 2)] * len(o.data.polygons)
            for o in O.values(): bpy.data.objects.remove(o)
            base[l] = (np.concatenate(V), F, np.array(MI), np.concatenate(Wt), I['J'])
        co, F, MI, Wt, J = base[l]; me = bpy.data.meshes.new('fan'); me.from_pydata(bend(co, Wt, J, P).tolist(), [], F)
        for q in (SKIN, COAT, LEG, HAIR): me.materials.append(q.m)
        me.polygons.foreach_set('material_index', MI); me.shade_smooth(); return me
    calm, joy = [body(q) for q in ACT['fans']['calm']], [[body(q) for q in p] for p in ACT['fans']['joy']]; c = bpy.data.collections.new('crowd'); s.collection.children.link(c); n = len(SH['t']) - 2; out = []
    cams = [camera(int(i)) for i in np.linspace(0, n - 1, 9 if SHOT in ('take', 'walk') else 3)]; tan = 18 / min(c_[2] for c_ in cams) * 1.12; asp = H / W
    for x, y, z, a in FANS:   # only the people a camera can see
        ok = False
        for C, to, *_ in cams:
            d = (to - C).normalized(); right = d.cross(Vector((0, 0, 1))).normalized(); up = right.cross(d); v = Vector((x, y, z + 1)) - C; f = v.dot(d); ok |= f > 0 and abs(v.dot(right)) < f * tan + 1.5 and abs(v.dot(up)) < f * tan * asp + 1.5
        if ok: k = rng.integers(4); o = bpy.data.objects.new('fan', calm[k]); o.location = (x, y, z); o.rotation_euler = (0, 0, a); o.scale = (rng.uniform(.93, 1.06),) * 3; c.objects.link(o); out.append((o, z, k, rng.random(), rng.random(), rng.random()))
    print('crowd in view', len(out)); return out, calm, joy
CROWD, CALM, JOY = crowd()
# phones flash in the stands, and gold paper falls while they celebrate
me = bpy.data.meshes.new('flash'); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=.05); bm.to_mesh(me); bm.free(); me.materials.append(M('flash', '#ffffff', .5, Emission_Color='#eaf2ff', Emission_Strength=160.0).m); FLASH = []
for i in range(26): o = bpy.data.objects.new('flash', me); s.collection.objects.link(o); FLASH.append(o)
def flashes(f):
    for i, o in enumerate(FLASH):
        q = np.random.default_rng(i * 977 + (f + i * 5) // 7); a = CROWD[q.integers(len(CROWD))][0]; on = (f + i * 5) % 7 < 2 and not STILL; o.location = (a.location.x, a.location.y, a.location.z + 1.5) if on else (0, 0, -5)
if SHOT in ('joy', 'take', 'walk'):
    n = 420 if SHOT == 'joy' else 900; q = [M('paper' + str(i), c, .35, Metallic=mt) for i, (c, mt) in enumerate(((('#f4b41a', .5), ('#f4b41a', .0), ('#8a0f2b', .0), ('#f3ece0', .0)) if GOLD else (('#e9e4dc', .0), ('#741530', .0), ('#8a0f2b', .0), ('#f3ece0', .0))))]; ms = [geom('p', [(-.018, -.03, 0), (.018, -.03, 0), (.018, .03, 0), (-.018, .03, 0)], [(0, 1, 2, 3)], m).data for m in q]
    for o in [o for o in s.collection.objects if o.name.startswith('p') and o.data in ms]: bpy.data.objects.remove(o)
    for i in range(n):
        o = bpy.data.objects.new('paper', ms[rng.integers(4)]); s.collection.objects.link(o); y = -16.2 + 13 * rng.random(); w_ = 2 + (y + 17.5) * .75; x, z0, v, ph, sp = rng.uniform(-w_, w_), rng.uniform(.6, 6.5), rng.uniform(.75, 1.3), rng.uniform(0, 6.28), rng.uniform(2, 7); o.scale = (rng.uniform(.7, 1.25),) * 3
        if SHOT == 'take': y = rng.uniform(-25, -6); x = -1.8 + rng.uniform(-1, 1) * (2.5 + (y + 29) * .55); z0 = rng.uniform(1.5, 9.5); t_0 = rng.uniform(2.25, 3.3); k_ = o.scale[0]
        if SHOT == 'walk': y = rng.uniform(MOUTH + 1.2, MOUTH + 17); x = rng.uniform(-1, 1) * (3 + (y - MOUTH) * .6); z0 = rng.uniform(2, 10); t_0 = rng.uniform(1.5, 3.2); k_ = o.scale[0]
        for f in range(-1, len(SH['t']) - 1):
            d = f / 24 * .8
            if SHOT in ('take', 'walk'): d = max(0, SH['t'][f + 1] - t_0); o.scale = (k_ * min(1, d * 6) + 1e-4,) * 3; o.keyframe_insert('scale', frame=f)
            o.location = (x + .16 * math.sin(d * 2.3 + ph), y + .12 * math.cos(d * 1.9 + ph), max(.02, z0 - v * d)); o.rotation_euler = (ph + sp * d, ph * 2 + sp * .7 * d, ph * 3); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
def cheer(t, joy):
    for o, z, k, a, b, ph in CROWD:
        up = a * .85 + .05 < joy; o.data = JOY[k][int(t * (1 + b) + ph * 2) % 2] if up else CALM[k]; o.location.z = z + (abs(math.sin(t * (5 + 3 * b) + ph * 30)) * .22 * joy if up and b > .35 else 0)
# ---------- ball
def makeball():
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=7, radius=.11); me = bpy.data.meshes.new('ball'); bm.to_mesh(me); bm.free(); me.shade_smooth(); ico = bmesh.new(); bmesh.ops.create_icosphere(ico, subdivisions=1, radius=1); fc = [(np.array(v.co.normalized()), 1 / 2.327, 1) for v in ico.verts] + [(np.array(f.calc_center_median().normalized()), 1 / 2.267, 0) for f in ico.faces]; co = points(me) / .11; dd = np.stack([co @ c * k for c, k, _ in fc], 1); od = np.argsort(-dd, 1); r = np.arange(len(co)); gap = dd[r, od[:, 0]] - dd[r, od[:, 1]]; which = np.array([c[2] for c in fc])[od[:, 0]]; seam = np.clip(gap / .008, 0, 1)
    c = np.where(which[:, None] > 0, np.array(srgb('#6d0d26')[:3]), np.array([.82, .82, .80])) * (.25 + .75 * seam)[:, None]; me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.hstack([c, np.ones((len(c), 1))]).astype(np.float32).ravel()); me.vertices.foreach_set('co', (co * .11 * (1 - .014 * (1 - seam))[:, None]).astype(np.float32).ravel()); m = M('ball', None, .22, Coat_Weight=.3); m['Base Color'] = m.n('VertexColor', layer_name='Col').outputs[0]; me.materials.append(m.m); o = bpy.data.objects.new('ball', me); s.collection.objects.link(o); return o
if SHOT != 'joy' and not STILL:
    ball = makeball(); ball.rotation_mode = 'XYZ'
    for f, t in enumerate(SH['t']):
        x, y, z, r = ballat(t)
        if SHOT == 'walk': P = SH['f'][f][0]; B_ = Matrix.Translation((*P['at'], P['z'])) @ Matrix.Rotation(P['turn'], 4, 'Z'); hn, fo, hp = (Vector(P['p'][i]) for i in (8, 7, 0)); q_ = hn * 1.12 - fo * .12; x, y, z = B_ @ ((q_ + Vector((.112, .015, .045))) * P['size']); r = .4 + P['turn'] * .0
        ball.location = (x, y, z); ball.rotation_euler = (r, .3, .2); ball.keyframe_insert('location', frame=f - 1); ball.keyframe_insert('rotation_euler', frame=f - 1)
if STILL and 'whistle' in SH:   # a small steel whistle, its mouthpiece between the lips
    at, D_ = Vector(SH['whistle'][0]), Matrix(SH['whistle'][1]); ch = M('steelw', '#d8dadd', .16, Metallic=1.0); blk = M('blackw', '#101014', .35)
    def wpart(make_, off, rot_, sc, mat):
        bm = bmesh.new(); make_(bm); me = bpy.data.meshes.new('w'); bm.to_mesh(me); bm.free(); me.materials.append(mat.m); o = bpy.data.objects.new('w', me); o.matrix_world = T_(at) @ D_.to_4x4() @ T_(off) @ rot_ @ Matrix.Diagonal((*sc, 1)); s.collection.objects.link(o); b = o.modifiers.new('b', 'BEVEL'); b.width = .0012 / max(min(sc), .1) if max(sc) <= 1 else .02; b.segments = 3; me.shade_smooth(); return o
    cyl = lambda bm: bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=.0105, radius2=.0105, depth=.018); cube = lambda bm: bmesh.ops.create_cube(bm, size=1)
    wpart(cyl, (0, .036, -.004), Matrix.Rotation(math.pi / 2, 4, 'Y'), (1, 1, 1), ch); wpart(cube, (0, .015, .0025), Matrix(), (.0165, .036, .0075), ch); wpart(cube, (0, .001, .0025), Matrix(), (.0175, .014, .0088), blk)
# ---------- spray and turf that fly off the boot
if SHOT in ('hit', 'take'):
    n = 520; p0 = np.stack([rng.normal(0, .07, n), -13.2 + rng.normal(-.03, .09, n), rng.uniform(.01, .07, n)], 1); v = np.stack([rng.normal(.1, 1.1, n), np.abs(rng.normal(1.6, 2.2, n)), np.abs(rng.normal(2.2, 1.3, n))], 1); t0 = KT + rng.uniform(-.012, .02, n); turf = rng.random(n) < .22; wat = M('spray', '#ffffff', .02, Transmission_Weight=1.0, IOR=1.33); mud = M('turf', '#3f6a22', .6); me = []
    for q, sz in ((wat, .0042), (mud, .006)): bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=2, radius=sz); g_ = bpy.data.meshes.new('d'); bm.to_mesh(g_); bm.free(); g_.shade_smooth(); g_.materials.append(q.m); me.append(g_)
    for i in range(n):
        o = bpy.data.objects.new('d', me[int(turf[i])]); s.collection.objects.link(o); k = rng.uniform(.25, 1.25); o.scale = (k, k, k) if not turf[i] else (k * .5, k * 2.2, k * .4); o.rotation_euler = rng.uniform(0, 6, 3)
        for f in range(-1, len(SH['t']) - 1): d = SH['t'][f + 1] - t0[i]; a = max(0, d); q = p0[i] + v[i] * a * (1 - .8 * a) - np.array([0, 0, 4.9 * a * a]); o.location = q if d > 0 and q[2] > 0 else (0, -13.2, -1); o.keyframe_insert('location', frame=f)
        for fc_ in ([c for l in o.animation_data.action.layers for st_ in l.strips for cb in st_.channelbags for c in cb.fcurves]):
            for kp in fc_.keyframe_points: kp.interpolation = 'LINEAR'
# ---------- camera
C = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', C); s.collection.objects.link(cam); s.camera = cam; C.sensor_fit = 'HORIZONTAL'; C.sensor_width = 36; C.dof.use_dof = True; C.dof.aperture_fstop = SH['cam']['f'] if STILL else {'run': 1.0, 'hit': 2.4, 'net': 2.0, 'joy': .9, 'take': 1.3, 'walk': 1.6}[SHOT]; C.clip_end = 500; C.clip_start = .02; cam.rotation_mode = 'QUATERNION'; n = len(SH['t']) - 2; seed = {'run': 1, 'hit': 2, 'net': 3, 'joy': 4, 'take': 6}.get(SHOT, 5); shake = {'run': .012, 'hit': .003, 'net': .006, 'joy': .010, 'take': .009, 'walk': .010}.get(SHOT, 0); lastq = None
for f in range(n):
    p, to, lens, sharp = camera(f); w_ = lambda k: shake * (math.sin(f * .31 * k + seed) + .5 * math.sin(f * .83 * k + seed * 2)); to = to + Vector((w_(1), 0, w_(1.3))) * (to - p).length * .35; cam.location = p; q = (p - to).to_track_quat('Z', 'Y')
    if lastq and lastq.dot(q) < 0: q.negate()
    lastq = q; cam.rotation_quaternion = q; C.lens = lens; C.dof.focus_distance = (sharp - p).length; cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f); C.dof.keyframe_insert('focus_distance', frame=f)
# ---------- finish: glow round the lamps and a little haze far away
def finish():
    s.view_layers[0].use_pass_mist = True; w.mist_settings.start = 25; w.mist_settings.depth = 190; g = bpy.data.node_groups.new('finish', 'CompositorNodeTree'); s.compositing_node_group = g; g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); r = g.nodes.new('CompositorNodeRLayers'); out = g.nodes.new('NodeGroupOutput'); mx = g.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; k = g.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .22; g.links.new(r.outputs['Mist'], k.inputs[0]); g.links.new(k.outputs[0], mx.inputs[0]); g.links.new(r.outputs['Image'], mx.inputs[6]); mx.inputs[7].default_value = (.045, .07, .14, 1); last = mx.outputs[2]
    for kind, size, power in (('Bloom', .6, .12), ('Streaks', .5, .01)):
        gl = g.nodes.new('CompositorNodeGlare'); I_ = {q.name: q for q in gl.inputs}
        I_['Type'].default_value = kind; I_['Threshold'].default_value = 3.0; I_['Strength'].default_value = power
        if 'Size' in I_: I_['Size'].default_value = size
        if kind == 'Streaks' and 'Streaks' in I_: I_['Streaks'].default_value = 6
        g.links.new(last, I_['Image']); last = gl.outputs[0]
    g.links.new(last, out.inputs[0])
try: finish()
except Exception as e: print('FINISH', repr(e)); 
# things that stand still, or only change between pictures, need no blur data of their own. The picture is the same and it saves a lot of memory
MOVES = {o for rig, O, _ in CAST for o in (rig, *O.values())} | {o for o in s.objects if o.name.split('.')[0] in ('ball', 'd', 'paper', 'c')}
for o in s.objects:
    if o not in MOVES and hasattr(o, 'cycles'): o.cycles.use_motion_blur = False; o.cycles.use_deform_motion = False
os.makedirs(OUT, exist_ok=True); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'
for f in (range(*map(int, FRAMES.split(':'))) if ':' in FRAMES else map(int, FRAMES.split(','))):
    p = f'{OUT}/{SHOT}-{f:03d}.png'
    if os.path.exists(p) and ':' in FRAMES: continue
    t0 = time.time(); t = SH['t'][f + 1]; net.data.vertices.foreach_set('co', pull(t).astype(np.float32).ravel()); net.data.update(); cheer(f / 24 if SHOT in ('joy', 'take', 'walk') else t, SH['cheer'] if STILL else {'run': .12, 'hit': .12, 'net': sm((t - KT - .62) / .35), 'joy': 1, 'take': .12 + .88 * sm((t - KT - .60) / .5), 'walk': .45 + .5 * sm((t - 1.6) / .8)}[SHOT]); flashes(f); s.frame_set(f); s.render.filepath = p; bpy.ops.render.render(write_still=True); print('FR', SHOT, f, round(time.time() - t0, 1), flush=True)
