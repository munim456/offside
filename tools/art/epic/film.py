"""The Home showpiece, rendered with the graphics card.
blender -b --factory-startup --python film.py -- SHOT wide|tall W H SAMPLES FRAMES OUT     SHOT: run spin kick net joy. FRAMES: 0:42 or 3,10
Needs local/3d (not in git): makehuman/ (CC0 assets), work/epic/clips.json from clips.mjs, work/n<number>.png. Movement: moves.py. Stadium: ../arena.py"""
import sys, os, json, math, time
HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); ROOT = os.path.abspath(HERE + '/../../..').replace('\\', '/'); LAB = ROOT + '/local/3d/'
os.environ['MH_DATA'] = LAB + 'makehuman/'; sys.path[:0] = [HERE, HERE + '/../night', HERE + '/../men', HERE + '/..']
import bpy, bmesh, numpy as np
from mathutils import Matrix, Vector, Quaternion
bpy.ops.wm.read_factory_settings(use_empty=True)
from people import *
import faces, stage, moves
FIT.update(sleeve=.46, flare=.10, body=.022, close=.8, leg=.95, arm=.18, thigh=.12)
A = sys.argv[sys.argv.index('--') + 1:]; SHOT, FORM, W, H, SPP, FRAMES, OUT = A[0], A[1], int(A[2]), int(A[3]), int(A[4]), A[5], os.path.abspath(A[6]); PT = FORM == 'tall'
s = bpy.context.scene; rng = np.random.default_rng(7); STILL = False; GOLD = False; T_ = Matrix.Translation
s.render.engine = 'CYCLES'; cy = s.cycles; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.refresh_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
cy.device = 'GPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .03; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.denoising_use_gpu = True
cy.max_bounces = 5; cy.diffuse_bounces = 2; cy.glossy_bounces = 2; cy.transmission_bounces = 2; cy.transparent_max_bounces = 255; cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 5
s.render.resolution_x, s.render.resolution_y = W, H; s.render.fps = 24; s.render.use_persistent_data = True; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = -.22
s.render.use_motion_blur = True; s.render.motion_blur_shutter = .24
night = open(HERE + '/../night/film.py', encoding='utf-8').read(); cutout = lambda a, b: night[night.index(a):night.index(b, night.index(a))]
exec(cutout('def srgb(h)', 'sm = lambda')); cloth = cutout('def turns(P)', '# everybody in the film has')
for a_, b_ in (('gt(fade, .0175), .16)', 'gt(fade, .0175), .62)'), ("'Strength': .45, 'Distance': .03", "'Strength': .85, 'Distance': .035"),
    ("m['Subsurface Weight'] = .22; m['Subsurface Radius'] = (.02, .008, .004); m['Subsurface Scale'] = .35", "m['Subsurface Weight'] = .55; m['Subsurface Radius'] = (1, .36, .18); m['Subsurface Scale'] = .0065"),   # light goes into the skin, as it does in people
    ("m['Roughness'] = m.c('ADD', .44, m.c('MULTIPLY', sweat, .26)); m['Specular IOR Level'] = .38", "m['Roughness'] = m.c('ADD', .36, m.c('MULTIPLY', sweat, .24)); m['Specular IOR Level'] = .5"),
    ("m['Sheen Weight'] = .10; m['Sheen Roughness'] = .4; m['Specular IOR Level'] = .28", "m['Sheen Weight'] = .02; m['Specular IOR Level'] = .10"), ("m['Roughness'] = .85; m['Sheen Weight'] = .15", "m['Roughness'] = .85; m['Specular IOR Level'] = .10"),
    ("(.12 + .88 * faces.faded", "(.55 + .45 * faces.faded"), ("{'Strength': .20, 'Distance': .0010, 'Height': pore", "{'Strength': .30, 'Distance': .0010, 'Height': pore"), ("{'Strength': .16, 'Distance': .0016, 'Height': crease}", "{'Strength': .30, 'Distance': .0018, 'Height': crease}"),
    ("m['Base Color'] = m.mix(lt(Z, .024), srgb(K[4]), srgb(K[3])); m['Roughness'] = .2; m['Coat Weight'] = .5", "tx = m.img(D + 'clothes/shoes06/' + BOOT); g_ = m.n('RGBToBW', {0: tx.outputs[0]}).outputs[0]; c = m.mix(m.c('MULTIPLY', m.c('SUBTRACT', 1.0, g_), .55), srgb(K[4]), srgb('#1b1216')); sw = m.c('PINGPONG', m.c('ADD', m.c('MULTIPLY', Y, .8), Z), .030); c = m.mix(m.c('MULTIPLY', m.c('MULTIPLY', lt(sw, .0075), gt(Z, .030)), lt(Z, .075)), c, srgb(K[0] if K[4] == '#f1f1ec' else K[3])); m['Base Color'] = m.mix(lt(Z, .020), c, srgb('#2a0a14')); m['Roughness'] = .38; m['Coat Weight'] = .15; knit = m.n('TexVoronoi', {'Vector': rest, 'Scale': 260.0}).outputs[0]; m['Normal'] = m.n('Bump', {'Strength': .35, 'Distance': .0015, 'Height': knit}).outputs[0]")): assert a_ in cloth; cloth = cloth.replace(a_, b_)   # clearer stripes and deeper folds
BOOT = 'shoes06_diffuse.png'; exec(cloth); exec(cutout('def makeball()', "if SHOT != 'joy'"))
sm, mixv, U = moves.sm, moves.mix, moves.U
# ---------- who they are: one hero with a face of their own. Small, quick, light skin, brown hair, short stubble
WHO = dict(hero=dict(race={'caucasian': .88, 'asian': .12}, skin='young_lightskinned_male_diffuse2', tn=(1.0, .93, .88), cut='swept', beard='stubble', tone=(.88, .24), eyes='brown', muscle=.72, lean=.6, features=dict(jaw=(.12, -.1, .05), levator06=(-.05, 0, .04))),
    defender=dict(cut='fade', beard='stubble', tone=(.97, .3)), defender2=dict(race={'caucasian': .5, 'asian': .5}, cut='crop', beard='stubble', tone=(.95, .2)), keeper=dict(cut='crop', beard='beard', tone=(.9, .3)))
BASE_ = dict(hero='c', defender='a', defender2='b', keeper='b'); TALL = dict(hero=1.72, defender=1.84, defender2=1.82, keeper=1.90); MOOD = dict(run=dict(hero='calm'), spin=dict(hero='calm', defender='effort', defender2='why'), kick=dict(hero='effort'), net=dict(keeper='effort'), joy=dict(hero=os.environ.get('FACE', 'glad')))[SHOT]
KIT.update(hero=(CL, WH, CL, WH, '#f1f1ec', '11'), keeper=('#1b1a22', '#131218', '#1b1a22', '#e9e6e2', '#e9e6e2', '')); KIT['defender'] = (WH, '#15131b', WH, '#15131b', '#1b1b1f', '4'); KIT['defender2'] = (WH, '#15131b', WH, '#15131b', '#b8202c', '5')
for k in WHO: LOOKS[k] = {**LOOKS[BASE_[k]], 'tn': TN[BASE_[k]], 'face': MOOD.get(k, 'calm'), 'curl': dict(L=(33, 78, 84, 86, 86), R=(33, 78, 84, 86, 86), close=.9) if k == 'hero' and SHOT == 'joy' else dict(L=(13, 24, 32, 38, 42), R=(15, 30, 37, 42, 45), close=.7), **WHO[k]}
INV = moves.SHOTS[SHOT]; T = INV['t']; n = len(T); TT = [2 * T[0] - T[1]] + T + [2 * T[-1] - T[-2]]; names = [q[0] for q in dict(run=[('hero',)], spin=[('hero',), ('defender',), ('defender2',)], kick=[('hero',)], net=[('keeper',)], joy=[('hero',)])[SHOT]]
JN = {k: np.asarray(stage.joints_of(k)) for k in names}; SIZE = {k: TALL[k] / (JN[k][4][2] + .215) for k in names}
SH = dict(t=TT, f=[[dict(P, n=k, l=k) for k, P in moves.people(SHOT, JN, SIZE, t)] for t in TT]); print('SIZE', SIZE, 'head', {k: round(float(JN[k][4][2]), 3) for k in names})
CAST = [player(i) for i in range(len(SH['f'][0]))]; import drape; [drape.wear(SHOT, names[i], CAST[i], TT, ROOT) for i in range(len(CAST)) if not os.environ.get('BARE')]; joint = lambda k, j, f: np.array(SH['f'][f + 1][names.index(k)]['p'][moves.N[j]]) * SIZE[k]
BALL = [moves.ball(SHOT, t) for t in TT]
if BALL[0] is not None:
    bl = makeball(); bl.rotation_mode = 'QUATERNION'; q = Quaternion((1, .2, .1, .3)).normalized(); last = None
    for f, p in enumerate(BALL):
        if last is not None: d = p - last; r = np.linalg.norm(d) / .11; q = (Quaternion(Vector(np.cross(moves.Z, d)).normalized(), min(r, .9)) if r > 1e-4 else Quaternion()) @ q
        last = p; bl.location = p; bl.rotation_quaternion = q; bl.keyframe_insert('location', frame=f - 1); bl.keyframe_insert('rotation_quaternion', frame=f - 1)
    for l in bl.animation_data.action.layers:
        for st_ in l.strips:
            for cb in st_.channelbags:
                for c in cb.fcurves:
                    for kp in c.keyframe_points: kp.interpolation = 'LINEAR'
# ---------- cameras: (place, aim, lens, what is sharp) for picture f
hipw = np.array([joint(names[0], 'hips', i) for i in range(n)]); k_ = np.exp(-(np.arange(-15, 16) / 5) ** 2 / 2); k_ /= k_.sum(); HS = np.stack([np.convolve(np.pad(c, 15, 'reflect', reflect_type='odd'), k_, 'valid') for c in hipw.T], 1); V = lambda *a: np.array(a, float)
def camera(f):
    f = max(0, min(n - 1, f)); u = f / (n - 1); e = sm(u); t = T[f]; h = HS[f] * (1, 1, 0) + (0, 0, .92)
    if SHOT == 'run': a = mixv(-52, 22, e); r = mixv(3.8, 3.35, e); return h + V(math.sin(math.radians(a)) * r, math.cos(math.radians(a)) * r, mixv(-.58, -.36, e)), h + V(0, .25, mixv(-.04, -.06, e)), 42, h + (0, 0, .4)
    if SHOT == 'spin': a = mixv(-40, 42, sm((u - .12) / .76)); r = mixv(3.5, 3.0, e); m = h + V(0, .35, 0); return m + V(math.sin(math.radians(a)) * r, math.cos(math.radians(a)) * r, -.50), m + V(0, 0, -.08), 40, h
    if SHOT == 'kick':
        a = mixv(200, 148, sm(u / .30)) - 190 * sm((f - 18) / 50) - 12 * sm((f - 60) / 24); up = sm((t - .6) / .45); c = V(0, -11.55, mixv(.95, 1.50, up)); r = (mixv(3.4, 2.95, up) + .7 * sm((f - 62) / 18)); return c + V(math.sin(math.radians(a)) * r, math.cos(math.radians(a)) * r, mixv(-.45, -1.05, up)), c + V(0, 0, mixv(.0, .12, up)), 40, V(0, -11.5, mixv(1, 1.45, up))
    if SHOT == 'net': g = moves.GOAL4; return g + V(mixv(1.3, .95, e), 3.9 - .3 * e, -.62), g + V(.45, -1.5, -.22), 36, g + V(0, .9, 0)
    p = moves.slide_at(t); a = mixv(24, -12, e); r = mixv(3.9, 2.4, sm(u / .9)); m = p + V(0, 0, mixv(.74, .90, e)); return m + V(math.sin(math.radians(a)) * r, -math.cos(math.radians(a)) * r, mixv(-.45, -.35, e)), m + V(0, 0, .05), 42, p + V(0, -.2, 1.1)
def framed(f):   # the computer film is a wide strip: the camera stands further back, and the hero is on the right, beside the words
    p, to, lens, sharp = camera(f); k = 1 if PT else 1.35 if SHOT == 'net' else 1.58; return Vector(to + (p - to) * (k, k, 1)), Vector(to), lens if PT else 28, Vector(sharp)
CAMS = [framed(f) for f in range(n)]
# ---------- light: hard white from behind, a soft front light, maroon from the sides
w = bpy.data.worlds.new('w'); w.use_nodes = True; s.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = srgb('#3a0a1c'); w.node_tree.nodes['Background'].inputs[1].default_value = .30
mid = Vector(HS[n // 2]); mid.z = 1.0
def lamp(at, to, size, e, col, spread=180):
    L = bpy.data.lights.new('l', 'AREA'); L.shape = 'DISK'; L.size = size; L.energy = e; L.color = col; L.spread = math.radians(spread); o = bpy.data.objects.new('l', L); o.location = at; o.rotation_euler = (Vector(at) - Vector(to)).to_track_quat('Z', 'Y').to_euler(); o.visible_camera = False; s.collection.objects.link(o); o.parent = crane; return o
crane = bpy.data.objects.new('crane', None); s.collection.objects.link(crane)   # the lamps follow the hero
if SHOT in ('run', 'spin', 'joy'):
    for f in range(-1, n + 1): p_ = HS[max(0, min(n - 1, f))] - HS[n // 2]; crane.location = (p_[0], p_[1], 0); crane.keyframe_insert('location', frame=f)
WHT, WARM, ROSE = (.95, .97, 1), (1, .94, .88), (1, .62, .64)
if SHOT == 'net': mid = Vector(moves.GOAL4) + Vector((0, -.5, -.5))
ca = CAMS[n // 2][0] - mid; face = math.atan2(ca.x, ca.y)
def round_(a, r, z): b = face + math.radians(a); return (mid.x + math.sin(b) * r, mid.y + math.cos(b) * r, z)
if SHOT == 'kick':   # the camera flies round, so the lamps stand all the way round
    for i, (a, e, c) in enumerate(((180, 1700, WHT), (118, 1100, WHT), (-118, 1100, WHT), (60, 300, ROSE), (-50, 500, WARM), (0, 350, WARM))): lamp(round_(a, 11, 8.5 if i < 3 else 4.5), mid + Vector((0, 0, .4)), 1.6 if i < 3 else 3, e, c, 60)
else:
    for a, r, z, sz, e, c in ((148, 12, 8, 1.4, 1350, WHT), (-146, 12, 8, 1.4, 1300, WHT), (98, 8, 3, 2, 110, ROSE), (-98, 8, 3, 2, 150, ROSE), (-34, 7, 4.6, 1.9, 430, WARM)): lamp(round_(a, r, z), mid, sz, e, c, 70)
lamp((mid.x, mid.y, 16), mid, 9, 900, WHT)
# ---------- wet grass: one square of blades, used many times, over a shining ground
def turf():
    g = M('grass', None, .3); geo = g.n('NewGeometry'); sp = g.n('SeparateXYZ', {0: geo.outputs['Position']}); st = g.c('GREATER_THAN', g.c('PINGPONG', sp.outputs[1], 5.25), 2.625); rnd = g.n('ObjectInfo').outputs['Random']; isl = geo.outputs['Random Per Island']
    c = g.mix(st, srgb('#16381b'), srgb('#235428')); c = g.mix(g.c('MULTIPLY', isl, .5), c, srgb('#12331a')); g['Base Color'] = c; g['Specular IOR Level'] = .01; g['Roughness'] = g.c('ADD', .40, g.c('MULTIPLY', isl, .25)); tr = g.n('BsdfTranslucent', {0: c}); ms = g.n('MixShader', {0: .3, 1: g.b.outputs[0], 2: tr.outputs[0]}); g.t.links.new(ms.outputs[0], g.t.nodes['Material Output'].inputs[0])
    soil = M('soil', None, .34, Specular_IOR_Level=.01); geo = soil.n('NewGeometry'); sp = soil.n('SeparateXYZ', {0: geo.outputs['Position']}); st = soil.c('GREATER_THAN', soil.c('PINGPONG', sp.outputs[1], 5.25), 2.625); soil['Base Color'] = soil.mix(st, srgb('#0b2111'), srgb('#123018')); nz = soil.n('TexNoise', {'Vector': geo.outputs['Position'], 'Scale': 60.0, 'Detail': 4.0}).outputs[0]; soil['Normal'] = soil.n('Bump', {'Strength': .5, 'Distance': .02, 'Height': nz}).outputs[0]
    geom('ground', [(-46, -117, 0), (46, -117, 0), (46, 12, 0), (-46, 12, 0)], [(0, 1, 2, 3)], soil); SQ = 1.5; col = bpy.data.collections.new('turf'); s.collection.children.link(col); tiles = []
    for v in range(3):
        k = 15000; x, y = rng.uniform(0, SQ, k), rng.uniform(0, SQ, k); hgt = rng.uniform(.016, .036, k); wd = .0019; th = rng.uniform(0, 6.283, k); lx, ly = rng.normal(0, .011, k), rng.normal(0, .011, k); o_ = np.zeros(k); cx, sx = np.cos(th) * wd, np.sin(th) * wd
        P = np.stack([np.stack([x - cx, y - sx, o_], 1), np.stack([x + cx, y + sx, o_], 1), np.stack([x + lx * .35 + cx * .7, y + ly * .35 + sx * .7, hgt * .6], 1), np.stack([x + lx, y + ly, hgt], 1), np.stack([x + lx * .35 - cx * .7, y + ly * .35 - sx * .7, hgt * .6], 1)], 1).reshape(-1, 3); o = raw('blades', P, 5, (g,)); tiles.append(o.data); bpy.data.objects.remove(o)
    seen = set()
    for C_, to, lens, _ in CAMS[::4]:
        d = to - C_; fa = math.atan2(d.y, d.x); half = math.atan(18 / lens) + (.25 if PT else .5)
        for i in range(-14, 15):
            for j in range(-14, 15):
                a = (math.floor(C_.x / SQ) + i, math.floor(C_.y / SQ) + j); px, py = (a[0] + .5) * SQ - C_.x, (a[1] + .5) * SQ - C_.y; r = math.hypot(px, py)
                if r < 2.4 or r < 20 and abs((math.atan2(py, px) - fa + math.pi) % (2 * math.pi) - math.pi) < half: seen.add(a)
    for a in seen:
        if (a[1] + 1) * SQ > 10: continue
        o = bpy.data.objects.new('turf', tiles[rng.integers(3)]); o.location = (a[0] * SQ, a[1] * SQ, 0); col.objects.link(o)
    white = M('paint', '#f2f4f0', .5, Emission_Color='#ffffff', Emission_Strength=.10); P = []; ln = lambda x0, y0, x1, y1: P.append([(x0, y0, .020), (x1, y0, .020), (x1, y1, .020), (x0, y1, .020)])
    ln(-34, -.06, 34, .06); ln(-9.2, -5.56, 9.2, -5.44); ln(-20.2, -16.56, 20.2, -16.44); ln(-34, -52.56, 34, -52.44); ln(-34, -105.06, 34, -104.94)
    for q in (-1, 1): ln(q * 9.16 - .06, -5.5, q * 9.16 + .06, 0); ln(q * 20.16 - .06, -16.5, q * 20.16 + .06, 0); ln(q * 34 - .06, -105, q * 34 + .06, 0)
    for cy_, r, a0, a1 in ((-52.5, 9.15, 0, 360), (-11, 9.15, 217, 323)):
        for i in range(90): a, b = (math.radians(a0 + (a1 - a0) * (i + k) / 90) for k in (0, 1)); P.append([(math.cos(q) * (r + v), cy_ + math.sin(q) * (r + v), .020) for q, v in ((a, -.06), (a, .06), (b, .06), (b, -.06))])
    geom('lines', [v for p in P for v in p], [tuple(range(i, i + 4)) for i in range(0, len(P) * 4, 4)], white); print('turf', len(seen))
QUICK = bool(os.environ.get('QUICK'))   # quick grey pictures, to judge the movement
if not QUICK: turf()
# ---------- the stadium of ../arena.py, dark, with its fans, flags and lights
import lib
arena = open(HERE + '/../arena.py', encoding='utf-8').read(); SIDE = False; KEEP = dict(globals())
mat, mesh, capsule, ell, union, area, link = (getattr(lib, k) for k in ('mat', 'mesh', 'capsule', 'ell', 'union', 'area', 'link')); srgb = lib.srgb; rng = np.random.default_rng(11)
before = set(s.objects); code = arena[arena.index('def ring(d, step)'):arena.index('# ---------- camera')]; code = '\n'.join(q for q in code.split('\n') if 'area((x, y' not in q and not q.startswith('for x, y in ((')); exec(code); globals().update(KEEP)
for o in set(s.objects) - before:
    o.cycles.use_motion_blur = False
for o in [q for q in s.objects if q.name.startswith('flag')]: bpy.data.objects.remove(o)
def hue(t, b):   # the crowd in one deep maroon tone, a little lighter here and there
    a = next(q for q in t.nodes if q.type == 'ATTRIBUTE'); g = t.nodes.new('ShaderNodeRGBToBW'); t.links.new(a.outputs[0], g.inputs[0]); r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.012, .002, .005, 1); r.color_ramp.elements[1].color = (.46, .09, .15, 1); t.links.new(g.outputs[0], r.inputs[0]); return r.outputs[0]
ph = bpy.data.objects.get('phones')
if ph:   # fewer phones, and not all equally bright
    me = ph.data; k_ = len(iv); nq = len(me.vertices) // k_; co = np.empty(len(me.vertices) * 3, np.float32); me.vertices.foreach_get('co', co); co = co.reshape(nq, k_, 3); c_ = co.mean(1, keepdims=True); r_ = np.random.default_rng(21); on_ = r_.random(nq) < .34; co = c_ + (co - c_) * (.62 * on_)[:, None, None]; me.vertices.foreach_set('co', co.astype(np.float32).ravel()); v_ = np.repeat((r_.random(nq) ** 2.2 * .95 + .05)[:, None] * np.array([1, .90, .84]), k_, 0); me.attributes['tone'].data.foreach_set('color', np.column_stack([v_, np.ones(len(v_))]).astype(np.float32).ravel())
def board(m, b):   # the boards round the pitch: dark screens with soft moving light, not one flat colour
    t = m.node_tree; N = lambda k, **p: (lambda q: [setattr(q, a, v) for a, v in p.items()] and q or q)(t.nodes.new('ShaderNode' + k)); g = N('NewGeometry'); x = N('SeparateXYZ'); t.links.new(g.outputs['Position'], x.inputs[0]); ad = N('Math', operation='ADD'); t.links.new(x.outputs[0], ad.inputs[0]); t.links.new(x.outputs[1], ad.inputs[1]); sk = N('Math', operation='MULTIPLY_ADD'); t.links.new(x.outputs[2], sk.inputs[0]); sk.inputs[1].default_value = 1.1; t.links.new(ad.outputs[0], sk.inputs[2])
    pp = N('Math', operation='PINGPONG'); t.links.new(sk.outputs[0], pp.inputs[0]); pp.inputs[1].default_value = 4.5; r = N('ValToRGB'); e = r.color_ramp; e.elements[0].position = 0; e.elements[0].color = (.10, .002, .014, 1); e.elements[1].position = 1; e.elements[1].color = (.60, .02, .09, 1); dv = N('Math', operation='DIVIDE'); t.links.new(pp.outputs[0], dv.inputs[0]); dv.inputs[1].default_value = 4.5; t.links.new(dv.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b.inputs['Emission Color']); b.inputs['Base Color'].default_value = (.01, .001, .002, 1)
for m in bpy.data.materials:   # the crowd is only a dark mass, with phones that shine
    b = m.node_tree.nodes.get('Principled BSDF') if m.node_tree else None
    if b is None and m.node_tree: b = next((q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'), None)
    if b is None: continue
    if m.name.startswith('fan'): b.inputs['Emission Strength'].default_value = .012; m.node_tree.links.new(hue(m.node_tree, b), b.inputs['Base Color'])
    if m.name.startswith('phone'): b.inputs['Emission Strength'].default_value = 70
    if m.name.startswith('ledw'): b.inputs['Emission Strength'].default_value = 1.1
    elif m.name.startswith('led'): b.inputs['Emission Strength'].default_value = .62; board(m, b)
    if m.name.startswith('lamp'): b.inputs['Emission Strength'].default_value = 90
# ---------- goal and net
GW, GH = 3.72, 2.5; post = M('post', '#f3f3f1', .18, Coat_Weight=.4, Emission_Color='#ffffff', Emission_Strength=.15); netm = M('net', '#e9e6e8', .6, Emission_Color='#ffffff', Emission_Strength=.04); tubes('goal', [((-GW, 0, 0), (-GW, 0, GH)), ((GW, 0, 0), (GW, 0, GH)), ((-GW - .06, 0, GH), (GW + .06, 0, GH))], .06, post, 24)
cell = .12; seg = []; cols = np.arange(-GW, GW + .01, cell); lin = np.linspace(0, 1, 14); top5 = np.linspace(0, 1, 5)
for x_ in cols: seg += [((x_, 1.1 * a, GH), (x_, 1.1 * b, GH)) for a, b in zip(top5[:-1], top5[1:])] + [((x_, 1.1 + .9 * a, GH * (1 - a)), (x_, 1.1 + .9 * b, GH * (1 - b))) for a, b in zip(lin[:-1], lin[1:])]
for z in np.arange(cell, GH, cell): d_ = 2 - .9 * z / GH; seg += [((a, d_, z), (b, d_, z)) for a, b in zip(cols[:-1], cols[1:])] + [((q * GW, 0, z), (q * GW, d_, z)) for q in (-1, 1)]
for y_ in np.arange(cell, 1.1, cell): seg += [((a, y_, GH), (b, y_, GH)) for a, b in zip(cols[:-1], cols[1:])]
for y_ in np.arange(0, 2, cell): seg += [((q * GW, y_, 0), (q * GW, y_, GH if y_ < 1.1 else GH * (2 - y_) / .9)) for q in (-1, 1)]
net = tubes('net', seg, .0030 if SHOT == 'net' else .006, netm, 5 if SHOT == 'net' else 4); N0 = np.empty(len(net.data.vertices) * 3); net.data.vertices.foreach_get('co', N0); N0 = N0.reshape(-1, 3)
def pull(t):
    b = moves.net_ball(t); d = t - .045
    if d <= 0: return N0
    push = max(0, b[1] + .11 - (2 - .9 * b[2] / GH)); r = np.hypot(N0[:, 0] - b[0], (N0[:, 2] - b[2]) / .8); Vn = N0.copy(); k = np.clip(N0[:, 1] / 1.1, 0, 1); Vn[:, 1] += k * (push * (np.exp(-(r / .55) ** 2) * .55 + np.exp(-r * 1.5) * .45) + .10 * math.exp(-3 * d) * np.sin(18 * d - 7 * r) * np.exp(-r * .6) * min(1, d * 12)); return Vn
# ---------- effects: everything that shines is one mesh, made again for every picture. Each quad has its own colour and strength
fxm = bpy.data.materials.new('fx'); fxm.use_nodes = True; nt = fxm.node_tree; nt.nodes.clear(); at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'glow'; em = nt.nodes.new('ShaderNodeEmission'); tp = nt.nodes.new('ShaderNodeBsdfTransparent'); ad = nt.nodes.new('ShaderNodeAddShader'); ou = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(at.outputs['Color'], em.inputs[0]); nt.links.new(em.outputs[0], ad.inputs[0]); nt.links.new(tp.outputs[0], ad.inputs[1]); nt.links.new(ad.outputs[0], ou.inputs[0])
fx = bpy.data.objects.new('fx', bpy.data.meshes.new('fx')); s.collection.objects.link(fx); fx.visible_shadow = False; fx.cycles.use_motion_blur = False
CRIM, PINK, WHI, DEEP = (np.array(c, float) for c in ((1, .05, .16), (1, .35, .48), (1, .93, .95), (.5, .01, .06)))
class Glow:
    def __init__(g): g.v, g.c = [], []
    def quads(g, v, c): g.v.append(np.asarray(v, np.float32).reshape(-1, 4, 3)); g.c.append(np.asarray(c, np.float32).reshape(-1, 4, 3))
    def ribbon(g, P, wid, col):
        """a band that always shows its broad side to the camera: bright in the middle, nothing at the edges"""
        P = np.asarray(P, float)
        if len(P) < 2: return
        d = np.gradient(P, axis=0); c = np.cross(d, P - CAM_); c /= np.maximum(np.linalg.norm(c, axis=1, keepdims=True), 1e-9); wid = np.asarray(wid, float)[:, None]; col = np.asarray(col, float)
        X = (-1, -.7, -.45, -.25, -.1, 0, .1, .25, .45, .7, 1); K = [.16 * (1 - x * x) ** 2 + .84 * math.exp(-(x / .15) ** 2) * (abs(x) < 1) for x in X]   # a thin bright core in a wide faint glow
        for x0, x1, k0, k1 in zip(X, X[1:], K, K[1:]): s0, s1 = P + c * wid * x0, P + c * wid * x1; g.quads(np.stack([s0[:-1], s1[:-1], s1[1:], s0[1:]], 1), np.stack([col[:-1] * k0, col[:-1] * k1, col[1:] * k1, col[1:] * k0], 1))
    def sparks(g, P, D, wid, col):
        """points that fly: each one a thin streak along its movement D"""
        D = np.asarray(D, float); L = np.linalg.norm(D, axis=1, keepdims=True); D = np.where(L < wid[:, None] * 2, D / np.maximum(L, 1e-9) * wid[:, None] * 2, D); c = np.cross(D, P - CAM_); c /= np.maximum(np.linalg.norm(c, axis=1, keepdims=True), 1e-9); c = c * wid[:, None]; g.quads(np.stack([P - D * .5, P - c, P + D * .5, P + c], 1), np.repeat(col[:, None], 4, 1))
    def ring(g, c, nrm, r, wid, col, a0=0, a1=6.28319, m=96):
        nrm = U(nrm); u = U(np.cross(nrm, (0, 0, 1) if abs(nrm[2]) < .9 else (1, 0, 0))); v = np.cross(nrm, u); a = np.linspace(a0, a1, m + 1)[:, None]; d = np.cos(a) * u + np.sin(a) * v
        for x0, x1, k0, k1 in ((-1, -.55, 0, .03), (-.55, -.22, .03, .18), (-.22, 0, .18, 1), (0, .06, 1, 0)):   # a sharp bright front and a long soft tail behind it
            p, q = c + d * max(0, r + wid * x0), c + d * (r + wid * x1); col_ = np.asarray(col, float); g.quads(np.stack([p[:-1], q[:-1], q[1:], p[1:]], 1), np.tile(np.stack([col_ * k0, col_ * k1, col_ * k1, col_ * k0]), (m, 1, 1)))
    def puff(g, c, r, col, m=40):
        """a soft round glow that faces the camera"""
        z = U(CAM_ - c); u = U(np.cross(z, (0, 0, 1))); v = np.cross(z, u); a = np.linspace(0, 6.28319, m + 1)[:, None]; d = np.cos(a) * u + np.sin(a) * v; col = np.asarray(col, float); R_ = np.linspace(0, 1, 7); K_ = np.exp(-(R_ * 2.1) ** 2) * (1 - R_)
        for i in range(6): p, q = c + d * r * R_[i], c + d * r * R_[i + 1]; g.quads(np.stack([p[:-1], q[:-1], q[1:], p[1:]], 1), np.stack([np.tile(col * K_[i], (m, 1)), np.tile(col * K_[i + 1], (m, 1)), np.tile(col * K_[i + 1], (m, 1)), np.tile(col * K_[i], (m, 1))], 1))
    def done(g):
        me = fx.data; me.clear_geometry(); v = np.concatenate(g.v).reshape(-1, 3); c = np.concatenate(g.c).reshape(-1, 3); k = len(v); me.vertices.add(k); me.vertices.foreach_set('co', v.ravel()); me.loops.add(k); me.loops.foreach_set('vertex_index', np.arange(k)); me.polygons.add(k // 4); me.polygons.foreach_set('loop_start', np.arange(0, k, 4)); me.update()
        at_ = me.attributes.get('glow') or me.attributes.new('glow', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', np.column_stack([c, np.ones(k)]).astype(np.float32).ravel())
        if not me.materials: me.materials.append(fxm)
class Burst:
    """sparks or drops thrown out at a moment: where they are follows from the time alone"""
    def __init__(b, t0, at, k, way, spread, speed, life, wid, cols, seed, drop=9.8, slow=2.0, last=0.0, move=None):
        q = np.random.default_rng(seed); b.t0 = t0 + q.uniform(0, 1, k) * last; d = q.normal(0, 1, (k, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); d = d * spread + np.asarray(way, float); b.v = d * (q.uniform(.15, 1, k) ** 1.3 * speed)[:, None]; b.p = (np.array([move(t) for t in b.t0]) if move else np.tile(np.asarray(at, float), (k, 1))) + q.normal(0, .03, (k, 3)); b.life = life * q.uniform(.35, 1, k); b.w = wid * q.uniform(.5, 1.4, k); cols = np.array(cols); b.c = cols[q.integers(len(cols), size=k)] * q.uniform(.5, 1.5, k)[:, None]; b.drop, b.slow = drop, slow
    def draw(b, g, t, dt, k=1.0, lit=False):
        a = t - b.t0; on = (a > 0) & (a < b.life)
        if not on.any(): return
        a = a[on]; pos = lambda a: b.p[on] + b.v[on] * ((1 - np.exp(-b.slow * a)) / b.slow)[:, None] - np.stack([0 * a, 0 * a, b.drop * a * a / 2], 1); p0, p1 = pos(np.maximum(a - dt, 0)), pos(a); m = (p0 + p1) / 2; ok = m[:, 2] > .01; f = (1 - a / b.life[on]) ** (.6 if lit else 1.2); g.sparks(m[ok], (p1 - p0)[ok], b.w[on][ok], (b.c[on] * f[:, None])[ok] * k)
glowlamp = bpy.data.lights.new('glow', 'POINT'); glowlamp.shadow_soft_size = .25; glowlamp.color = (1, .32, .42); go = bpy.data.objects.new('glow', glowlamp); s.collection.objects.link(go)
DROP = [np.array((.50, .53, .58)), np.array((.75, .78, .82))]; FX = []
def steps(k):   # the moments when a boot meets the grass
    o = []
    for sd in 'LR':
        z = [joint(k, 'foot' + sd, i)[2] for i in range(-1, n + 1)]
        for i in range(1, n):
            if z[i] < .17 and z[i] <= z[i - 1] and z[i] < z[i + 1]: o.append((TT[i], joint(k, 'foot' + sd, i - 1)))
    return o
if SHOT in ('run', 'spin'):
    for i, (t0, p) in enumerate(steps('hero')): FX.append((Burst(t0 - .02, p * (1, 1, 0) + (0, .05, .03), 170, (0, -.35, .9), .75, 3.4, .55, .0032, DROP, 40 + i), 1.0, True))
if SHOT == 'spin':
    sl = lambda t: np.array(moves.slider(JN['defender'], t, SIZE['defender'])[0]) * SIZE['defender'] * (1, 1, 0) + (.35, .0, .05)
    FX.append((Burst(.52, None, 1500, (.35, .1, .8), .7, 4.2, .75, .0034, DROP, 77, last=.75, move=sl), 1.0, True))
if SHOT == 'kick':
    hit = moves.to_world(moves.kick_ball(moves.KC)); foot0 = V(0, -11.5, .02)
    FX += [(Burst(.79, foot0, 420, (0, 0, .8), .8, 4.0, .9, .0032, DROP, 5), 1.0, True), (Burst(moves.KC, hit, 1500, (0, .75, .1), .95, 15, .42, .0042, [WHI * 30, PINK * 26, CRIM * 34, CRIM * 30], 6, drop=3, slow=6.5), 1.0, False), (Burst(moves.KC, hit, 500, (0, .2, 0), 1, 6, .5, .0035, [WHI * 22, PINK * 20], 8, drop=4, slow=5), 1.0, False)]
if SHOT == 'net':
    FX += [(Burst(.05, moves.GOAL4 + (0, .95, 0), 2600, (0, .30, .05), 1.0, 9, .95, .0046, [WHI * 22, PINK * 20, CRIM * 30, CRIM * 26], 16, drop=3.2, slow=4.2), 1.0, False)]
if SHOT == 'joy':
    FX.append((Burst(0, None, 2600, (0, -.55, .55), .75, 3.6, .75, .0036, DROP, 9, last=1.15, move=lambda t: moves.slide_at(t) + (.0, -.25, .03)), 1.0, True))
    for i, (x, tt_) in enumerate(((-2.9, .18), (2.9, .18), (-5.0, .55), (5.0, .55), (-2.3, 1.0), (2.3, 1.0), (-3.6, 1.35), (3.6, 1.35), (-2.0, 1.7), (2.0, 1.7))): FX.append((Burst(tt_, V(x, -28.8 + abs(x) * .3, .1), 900, (0, 0, 1.15), .20, 13, 1.35, .0065, [WHI * 14, PINK * 12, CRIM * 20], 60 + i, drop=7, slow=1.5, last=.30), 1.0, False))
# maroon and white paper in the air while they celebrate
pq = np.random.default_rng(4); PN = 1500; PP = np.column_stack([pq.uniform(-7, 7, PN), pq.uniform(-38, -24, PN), pq.uniform(.5, 8, PN)]); PS = pq.uniform(.5, 1.0, PN); PH = pq.uniform(0, 6.28, PN); PW = pq.uniform(2, 7, PN)
pmat = M('paper', None, .45); pa = pmat.n('Attribute', attribute_name='tone').outputs['Color']; pmat['Base Color'] = pa; pmat['Emission Color'] = pa; pmat['Emission Strength'] = .18; paper = bpy.data.objects.new('paper', bpy.data.meshes.new('paper')); s.collection.objects.link(paper); paper.cycles.use_motion_blur = False
def papers(t):
    d = t * .8; p = PP - np.stack([0 * PS, 0 * PS, PS * d], 1); p[:, 2] = np.where(p[:, 2] < .03, .03, p[:, 2]); p[:, 0] += .18 * np.sin(d * 2.3 + PH); p[:, 1] += .14 * np.cos(d * 1.9 + PH); a, b = PH + PW * d, PH * 2 + PW * .7 * d; far = np.clip((np.linalg.norm(p - CAM_, axis=1) - 1.5) / .5, 0, 1); hd = np.array(joint('hero', 'chest', FR_)) + (0, 0, .1) - CAM_; hl = np.linalg.norm(hd); al_ = (p - CAM_) @ hd / hl; off_ = np.linalg.norm(p - CAM_ - al_[:, None] * hd / hl, axis=1); far = (far * np.where(al_ < hl + .3, np.clip((off_ / np.maximum(al_, .1) * hl - .5) / .15, 0, 1), 1))[:, None];   # no paper in front of the hero
    u = np.stack([np.cos(b), np.sin(b), 0 * b], 1) * .026 * far; v = np.stack([-np.sin(b) * np.cos(a), np.cos(b) * np.cos(a), np.sin(a)], 1) * .042 * far; q = np.stack([p - u - v, p + u - v, p + u + v, p - u + v], 1).reshape(-1, 3)
    me = paper.data; me.clear_geometry(); k = len(q); me.vertices.add(k); me.vertices.foreach_set('co', q.astype(np.float32).ravel()); me.loops.add(k); me.loops.foreach_set('vertex_index', np.arange(k)); me.polygons.add(k // 4); me.polygons.foreach_set('loop_start', np.arange(0, k, 4)); me.update(); c = np.where((np.arange(PN) % 2 == 0)[:, None], np.array(srgb('#f6f1f2')[:3]), np.array(srgb('#8a0f33')[:3])); at_ = me.attributes.get('tone') or me.attributes.new('tone', 'FLOAT_COLOR', 'POINT'); at_.data.foreach_set('color', np.column_stack([np.repeat(c, 4, 0), np.ones(k)]).astype(np.float32).ravel())
    if not me.materials: me.materials.append(pmat.m)
# beams of light from the roof. They stand behind, and sweep slowly
BEAM = [(x, y, 41., -1 if x < 0 else 1) for x in (-74, -52, -28, 28, 52, 74) for y in (4, -109)] + [(q * 88, y, 41., q) for q in (-1, 1) for y in (-20, -52, -85)]
def beams(g, t, k=1.0):
    for i, (x, y, z, q) in enumerate(BEAM):
        a = V(x, y, z); to = V(x * .18 + 9 * math.sin(t * .8 + i * 1.7), -52 + (y + 52) * .35 + 7 * math.cos(t * .7 + i), 0); m = 14; u = np.linspace(0, 1, m)[:, None]; P = a + (to - a) * u * .95; col = (WHI if i % 3 else PINK) * .34 * k; g.ribbon(P, (.8 + 5.5 * u[:, 0]), np.tile(col, (m, 1)) * (1 - u) ** 1.5 * np.clip(u / .22, 0, 1) ** 1.5 * .8)
def trail(g, t, back, wid, strong, m=40, cols=(WHI, CRIM)):
    TS = np.linspace(max(t - back, TT[0]) if SHOT != 'net' else t - back, t, m); P = np.array([moves.ball(SHOT, a) for a in TS]); k = np.linspace(0, 1, m); 
    if np.linalg.norm(P[-1] - P[0]) < .15: return
    c = cols[1] * (1 - k[:, None]) + cols[0] * k[:, None]; g.ribbon(P, wid * (.25 + .75 * k), c * (k ** 1.6)[:, None] * strong); g.ribbon(P, wid * .28 * (.2 + .8 * k), np.tile(WHI, (m, 1)) * (k ** 2)[:, None] * strong * 1.6)
def limbtrail(g, name, j, f, back, wid, strong, col):
    P = np.array([joint(name, j, i) for i in range(max(-1, f - back), f + 1)])
    if len(P) < 3: return
    m = len(P) * 5; x = np.linspace(0, len(P) - 1, m); P = np.stack([np.interp(x, np.arange(len(P)), c) for c in P.T], 1); kk = np.ones(7) / 7; P = np.stack([np.convolve(np.pad(c, 3, 'edge'), kk, 'valid') for c in P.T], 1); k = np.linspace(0, 1, m); g.ribbon(P, wid * k ** .7, np.tile(col, (m, 1)) * (k ** 1.8)[:, None] * strong)
def effects(f):
    global CAM_, FR_
    FR_ = f
    t = T[f]; dt = (TT[f + 2] - TT[f + 1]) * .55; CAM_ = np.array(CAMS[f][0]); g = Glow(); beams(g, t if SHOT != 'kick' else f / 24, .8 if SHOT in ('run', 'spin') else 1.0); glowlamp.energy = 0; go.location = (0, 0, -5)
    for b, k, lit in FX: b.draw(g, t, dt, k, lit)
    if SHOT == 'run': trail(g, t, .34, .085, 1.6)
    if SHOT == 'spin': trail(g, t, .55, .10, 2.4); spin_ = sm((t - moves.S0) / .2) * (1 - sm((t - moves.S1) / .25)); [limbtrail(g, 'hero', j_, f, 13, w__, 5 * spin_, c_) for j_, w__, c_ in (('handR', .07, CRIM), ('handL', .07, PINK), ('footL', .06, CRIM), ('footR', .06, PINK))]; go.location = BALL[f + 1] + (0, 0, .25); glowlamp.energy = 14
    if SHOT == 'kick':
        b = BALL[f + 1]; q = t - moves.KC; rise = sm((t - .35) / .5); charge = sm((t - .80) / .26) * (1 if q < 0 else max(0, 1 - q * 9)); trail(g, t, .40 if q < 0 else .12, .11 if q < 0 else .17, 2.0 * rise if q < 0 else 11); limbtrail(g, 'hero', 'footL', f, 14, .10, 4.5 * sm((t - .88) / .1) * (1 if q < .05 else max(0, 1 - (q - .05) * 4)), CRIM)
        if charge > 0:   # light gathers round the ball just before the hit
            g.puff(b, .55, (CRIM * 1.3 + PINK * .5) * charge)
            for i in range(3): a0 = f * .22 + i * 2.09; ax_ = (math.sin(i * 2 + f * .05), .6, math.cos(i * 2 + f * .05)); g.ring(b, ax_, .24 + .10 * (1 - charge) + .03 * i, .022, (WHI * 5 if i == 0 else CRIM * 9) * charge, a0, a0 + 3.6)
            r_ = np.random.default_rng(3); k = 130; d = r_.normal(0, 1, (k, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); ph = (r_.random(k) - f * .035) % 1; g.sparks(b + d * (.18 + 1.1 * ph)[:, None], d * .09, np.full(k, .0032), np.where((np.arange(k) % 2)[:, None], WHI * 9, CRIM * 15) * ((1 - ph) * charge)[:, None])
        if q >= 0:
            w_ = max(0, 1 - q / .17); g.ring(hit + (0, .03, 0), (0, 1, .06), .18 + 9 * q ** .75, .14 + 1.3 * q, WHI * 4 * w_ ** 2); g.ring(hit, (0, 1, .06), .10 + 5.5 * q ** .75, .12 + 1.0 * q, CRIM * 20 * w_ ** 2); g.ring(V(0, -11.5, .05), (0, 0, 1), .3 + 9 * q ** .8, .25 + 1.6 * q, PINK * 3.5 * w_ ** 2); g.puff(hit + (0, -.06, 0), .9 + 2 * q, (WHI * 4 + CRIM * 7) * max(0, 1 - q / .10) ** 2); g.puff(b, .5, (WHI * 3 + CRIM * 5))
        go.location = b + (0, 0, .0) if q < 0 else hit; glowlamp.energy = 260 * charge if q < 0 else 2200 * max(0, 1 - q / .16) ** 2
    if SHOT == 'net':
        b = BALL[f + 1]; trail(g, t, .22, .20, 9 * (1 - sm((t - .05) / .2))); q = t - .05; go.location = b; glowlamp.energy = 420 if q < 0 else 2600 * max(0, 1 - q / .30) ** 2 + 60; g.puff(b, .45, (WHI * 2.5 + CRIM * 4) * (1 if q < 0 else max(.0, 1 - q / .35)))
        if q > 0: c = moves.GOAL4 + (0, .95, 0); w_ = max(0, 1 - q / .34); g.ring(c + (0, .04, 0), (0, 1, .1), .15 + 6 * q ** .8, .14 + 1.2 * q, WHI * 3 * w_ ** 2); g.ring(c, (0, 1, .1), .08 + 3.8 * q ** .8, .12 + .9 * q, CRIM * 16 * w_ ** 2); g.puff(c + (0, .11, 0), 1.2 + 3 * q, (WHI * 5 + CRIM * 6) * max(0, 1 - q / .12) ** 2)
    if SHOT == 'joy': papers(t)
    else: paper.hide_render = True
    g.done()
# ---------- camera
C = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', C); s.collection.objects.link(cam); s.camera = cam; C.sensor_fit = 'HORIZONTAL'; C.sensor_width = 36; C.shift_x = 0 if PT else -.15; C.dof.use_dof = True; C.dof.aperture_fstop = dict(run=1.4, spin=1.8, kick=1.8, net=1.8, joy=1.3)[SHOT] * (1.25 if PT else .75); C.clip_end = 500; C.clip_start = .02; cam.rotation_mode = 'QUATERNION'; lastq = None; shake = dict(run=.006, spin=.010, kick=.005, net=.008, joy=.006)[SHOT]
for f in range(-1, n + 1):
    i = max(0, min(n - 1, f)); p, to, lens, sharp = CAMS[i]; k = shake * (1 + (9 * max(0, 1 - (T[i] - moves.KC) / .16) if SHOT == 'kick' and T[i] >= moves.KC else 0) + (7 * max(0, 1 - (T[i] - .05) / .25) if SHOT == 'net' and T[i] >= .05 else 0)); wob = lambda a, b: k * (math.sin(f * a + b) + .5 * math.sin(f * a * 2.7 + 2 * b)); to = to + Vector((wob(.31, 1), wob(.27, 4), wob(.40, 2))) * (to - p).length * .35
    cam.location = p; q = (p - to).to_track_quat('Z', 'Y')
    if lastq and lastq.dot(q) < 0: q.negate()
    lastq = q; cam.rotation_quaternion = q; C.lens = lens; C.dof.focus_distance = (sharp - p).length; cam.keyframe_insert('location', frame=f); cam.keyframe_insert('rotation_quaternion', frame=f); C.dof.keyframe_insert('focus_distance', frame=f)
# ---------- finish: maroon haze in the distance, and glow round everything bright
def finish():
    s.view_layers[0].use_pass_mist = True; w.mist_settings.start = 14; w.mist_settings.depth = 130; g = bpy.data.node_groups.new('finish', 'CompositorNodeTree'); s.compositing_node_group = g; g.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor'); r = g.nodes.new('CompositorNodeRLayers'); out = g.nodes.new('NodeGroupOutput'); mx = g.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; k = g.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .42; g.links.new(r.outputs['Mist'], k.inputs[0]); g.links.new(k.outputs[0], mx.inputs[0]); g.links.new(r.outputs['Image'], mx.inputs[6]); mx.inputs[7].default_value = (.105, .010, .030, 1); last = mx.outputs[2]
    gl = g.nodes.new('CompositorNodeGlare'); I_ = {q.name: q for q in gl.inputs}; I_['Type'].default_value = 'Bloom'; I_['Threshold'].default_value = 2.2; I_['Strength'].default_value = .09; I_['Size'].default_value = .62; g.links.new(last, I_['Image']); g.links.new(gl.outputs[0], out.inputs[0])
finish()
MOVES = {o for rig, O, _ in CAST for o in (rig, *O.values())} | {cam} | ({bl} if BALL[0] is not None else set())
for o in s.objects:
    if o not in MOVES and hasattr(o, 'cycles'): o.cycles.use_motion_blur = False; o.cycles.use_deform_motion = False
if os.environ.get('CLOSE'):   # a close look at one joint: CLOSE=head,0.5 (metres away)
    j_, r_ = os.environ['CLOSE'].split(','); cam.animation_data_clear(); C.animation_data_clear(); C.lens = 50; C.shift_x = 0; s.render.use_motion_blur = False
if QUICK:
    s.render.engine = 'BLENDER_WORKBENCH'; s.display.shading.light = 'STUDIO'; s.display.shading.color_type = 'OBJECT'; s.compositing_node_group = None; s.render.use_motion_blur = False; s.display.shading.show_cavity = True
    for o in s.objects: o.hide_render = o not in MOVES or o.type == 'CURVES'
    gr = geom('floor', [(x, y, 0) for y in range(-64, 0) for x in range(-5, 6)], [(r * 11 + c, r * 11 + c + 1, r * 11 + c + 12, r * 11 + c + 11) for r in range(63) for c in range(10) if (r + c) % 2], None); gr.color = (.25, .5, .3, 1); BALL[0] is not None and setattr(bl, 'color', (1, .8, .2, 1))
    for rig, O, _ in CAST:
        for k_, o in O.items(): o.color = dict(skin=(.85, .6, .48, 1), shirt=(.5, .06, .15, 1), socks=(.5, .06, .15, 1)).get(k_, (.92, .92, .92, 1))
os.makedirs(OUT, exist_ok=True); s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGB'
for f in (range(*map(int, FRAMES.split(':'))) if ':' in FRAMES else map(int, FRAMES.split(','))):
    p = f'{OUT}/{SHOT}-{f:03d}.png'
    if os.path.exists(p) and ':' in FRAMES: continue
    t0 = time.time()
    if SHOT == 'net': net.data.vertices.foreach_set('co', pull(T[f]).astype(np.float32).ravel()); net.data.update()
    None if QUICK else effects(f); s.frame_set(f)
    if os.environ.get('CLOSE'): h_ = Vector(joint(names[0], j_, f)) + Vector((0, 0, .10 if j_ == 'head' else 0)); d_ = (CAMS[f][0] - h_).normalized(); cam.location = h_ + d_ * float(r_); cam.rotation_quaternion = d_.to_track_quat('Z', 'Y'); C.dof.focus_distance = float(r_) - (.08 if j_ == 'head' else 0); C.dof.aperture_fstop = 5.6
    s.render.filepath = p; bpy.ops.render.render(write_still=True); print('FR', SHOT, f, round(time.time() - t0, 1), flush=True)
