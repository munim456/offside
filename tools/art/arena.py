"""The night stadium on the Home page ("Tap the pitch to find a rule"), rendered with the graphics card.
blender -b --factory-startup --python arena.py -- tall|wide OUT_FOLDER SCALE SAMPLES
Writes OUT/arena-SHOT.png and prints the camera numbers for VIEW in art.js."""
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); A = sys.argv[sys.argv.index('--') + 1:]
from lib import *
import lib
SHOT, lib.OUT, K, SPP = A[0], os.path.abspath(A[1]).replace('\\', '/') + '/', float(A[2]), int(A[3]); os.makedirs(lib.OUT, exist_ok=True)
SIDE = SHOT == 'wide'; rng = np.random.default_rng(11)
# picture size, the place on the pitch in the middle, height angle, distance, lens angle
(w, h), (cx, cy), EL, DIST, FOV = {'tall': ((900, 1330), (34, 47.5), 57, 215, 38.5), 'wide': ((1500, 1010), (36, 52.5), 50, 190, 33)}[SHOT]
w, h = int(w * K), int(h * K); s = reset(w, h, SPP, False); pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.refresh_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
s.cycles.device = 'GPU'; s.cycles.denoising_use_gpu = True; s.cycles.sample_clamp_indirect = 5; s.render.use_persistent_data = False; s.view_settings.exposure = .0
world('#2a0612', .4)
# ---------- grass: cut in squares, lit from every side
g = bpy.data.materials.new('grass'); g.use_nodes = True; T = g.node_tree; B = T.nodes['Principled BSDF']
def n(kind, ins={}, **p):
    q = T.nodes.new('ShaderNode' + kind)
    for a, v in p.items(): setattr(q, a, v)
    for a, v in ins.items():
        if isinstance(v, bpy.types.NodeSocket): T.links.new(v, q.inputs[a])
        else: q.inputs[a].default_value = v
    return q
mth = lambda op, a, b=0.: n('Math', {0: a, 1: b}, operation=op).outputs[0]
pos = n('NewGeometry').outputs['Position']; xyz = n('SeparateXYZ', {0: pos})
def band(v, size, off=0.):   # 0 or 1, with a soft edge
    q = mth('PINGPONG', mth('ADD', v, off + 1000 * size * 2), size); return n('MapRange', {0: q, 1: size * .47, 2: size * .53}).outputs[0]
along, across = band(xyz.outputs[1], 10.5, 5.25), band(xyz.outputs[0], 11.33, 5.67)
chk = mth('ADD', mth('MULTIPLY', along, .72), mth('MULTIPLY', across, .28)); col = n('Mix', {0: chk, 6: srgb('#0c6a2c'), 7: srgb('#189c3f')}, data_type='RGBA').outputs[2]
fine, big = (n('TexNoise', {'Vector': pos, 'Scale': a, 'Detail': b}).outputs[0] for a, b in ((2.2, 8.), (.06, 3.)))
T.links.new(n('HueSaturation', {'Color': col, 'Saturation': 1.18, 'Value': mth('ADD', mth('ADD', mth('MULTIPLY', fine, .8), mth('MULTIPLY', big, .6)), .32)}).outputs[0], B.inputs['Base Color'])
B.inputs['Roughness'].default_value = .75; B.inputs['Specular IOR Level'].default_value = .2
mesh('grass', [(-46, -117, 0), (46, -117, 0), (46, 12, 0), (-46, 12, 0)], [(0, 1, 2, 3)], g, False)
track = mat('track', '#3a0512', .4, coat=.5); mesh('under', [(-140, -210, -.05), (140, -210, -.05), (140, 105, -.05), (-140, 105, -.05)], [(0, 1, 2, 3)], track, False)
# ---------- lines
ln = mat('line', '#ffffff', .6, emit=.35); LT = .17
def strip(P, closed=False):
    P = [Vector((x - 34, -y, .03)) for x, y in P]; V = []; F = []; N = len(P)
    for i in range(N):
        a = P[i - 1] if i or closed else P[i]; c = P[(i + 1) % N] if i < N - 1 or closed else P[i]; d = (c - a).normalized(); q = Vector((-d.y, d.x, 0)) * LT; V += [P[i] + q, P[i] - q]
    for i in range(N if closed else N - 1): j = (i + 1) % N; F.append((2 * i + 1, 2 * j + 1, 2 * j, 2 * i))
    mesh('l', V, F, ln, False)
def sq(p):
    for a, b in zip(p, p[1:]): d = (Vector(b) - Vector(a)).normalized() * LT; strip([(a[0] - d.x, a[1] - d.y), (b[0] + d.x, b[1] + d.y)])
arc = lambda cx, cy, r, a, b, N=60: [(cx + r * math.cos(a + (b - a) * i / N), cy + r * math.sin(a + (b - a) * i / N)) for i in range(N + 1)]
dot = lambda x, y: mesh('d', [(x - 34 + .4 * math.cos(a), -y + .4 * math.sin(a), .035) for a in np.linspace(0, 6.2832, 20, endpoint=False)], [tuple(range(20))], ln, False)
sq([(0, 0), (68, 0), (68, 105), (0, 105), (0, 0)]); sq([(0, 52.5), (68, 52.5)]); strip(arc(34, 52.5, 9.15, 0, 6.28319)[:-1], True); dot(34, 52.5)
for f in (lambda y: y, lambda y: 105 - y):
    sq([(13.84, f(0)), (13.84, f(16.5)), (54.16, f(16.5)), (54.16, f(0))]); sq([(24.84, f(0)), (24.84, f(5.5)), (43.16, f(5.5)), (43.16, f(0))]); dot(34, f(11)); a = math.asin(5.5 / 9.15)
    strip([(x, f(y)) for x, y in arc(34, 11, 9.15, a, math.pi - a)]); strip([(x, f(y)) for x, y in arc(0, 0, 1, 0, math.pi / 2, 12)]); strip([(x, f(y)) for x, y in arc(68, 0, 1, math.pi / 2, math.pi, 12)])
# ---------- goals, a little larger than life
post = mat('post', '#ffffff', .2, coat=1, emit=.5); net = mat('net', '#ffffff', .6, emit=.35)
def goal(sign, y0, H=4.2, D=3.4):
    P = lambda x, d, z: (x, y0 + sign * d, z); W = 4.4; parts = [capsule(P(-W, 0, 0), P(-W, 0, H), .17, .17, 12, 3), capsule(P(W, 0, 0), P(W, 0, H), .17, .17, 12, 3), capsule(P(-W, 0, H), P(W, 0, H), .17, .17, 12, 3)]
    union('goal', parts, post, 0); nn = []; r = .03
    for i in range(0, 19): x = -W + 2 * W * i / 18; nn += [capsule(P(x, D, 0), P(x, D * .6, H), r, r, 5, 1), capsule(P(x, 0, H), P(x, D * .6, H), r, r, 5, 1)]
    for k in range(0, 9):
        z = H * k / 8; d = D - D * .4 * k / 8; nn.append(capsule(P(-W, d, z), P(W, d, z), r, r, 5, 1))
        for x in (-W, W): nn.append(capsule(P(x, 0, z), P(x, d, z), r, r, 5, 1))
    union('net', nn, net, 0)
goal(-1, -105)   # the far goal is one of the objects in pins.py
# ---------- the bowl: rounded rings around the pitch
def ring(d, step):
    """points around the pitch at distance d, as (x, y, outward x, outward y, metres walked)"""
    R = 9 + d; hx, hy = 34 + d - R, 52.5 + d - R; o = []; walk = 0
    for cx0, cy0, a0, L, ax in ((hx, -hy, 0, 2 * hy, 1), (hx, hy, 90, 2 * hx, 0), (-hx, hy, 180, 2 * hy, 1), (-hx, -hy, 270, 2 * hx, 0)):
        a = math.radians(a0); ox, oy = math.cos(a), math.sin(a); tx, ty = -oy, ox
        if L > 0:
            k = max(1, int(L / step))
            for i in range(k): u = (i + .5) * L / k; o.append((cx0 + ox * R + tx * u, cy0 + oy * R + ty * u, ox, oy, walk + u))
        walk += max(L, 0); ex, ey = cx0 + tx * max(L, 0), cy0 + ty * max(L, 0); k = max(2, int(R * math.pi / 2 / step))
        for i in range(k): b = a + (i + .5) / k * math.pi / 2; o.append((ex + R * math.cos(b), ey + R * math.sin(b), math.cos(b), math.sin(b), walk + (i + .5) / k * R * math.pi / 2))
        walk += R * math.pi / 2
    o = np.array(o); o[:, 1] -= 52.5; return o
def wall(d0, z0, d1, z1, m, step=1.5):
    a, b = ring(d0, step), ring(d0, step); b = a.copy(); b[:, 0] += a[:, 2] * (d1 - d0); b[:, 1] += a[:, 3] * (d1 - d0); N = len(a)
    V = [(p[0], p[1], z0) for p in a] + [(p[0], p[1], z1) for p in b]; return mesh('wall', V, [(i, (i + 1) % N, N + (i + 1) % N, N + i) for i in range(N)], m, False)
conc = mat('conc', '#2c0713', .8); led = mat('led', '#8f1236', .4, emit=1.5); white = mat('ledw', '#ffffff', .4, emit=3.2); steel = mat('steel', '#4a0c1e', .3, coat=.6, metal=.3)
wall(9.2, 0, 9.2, 1.3, led)
for a0 in np.arange(0, 1, .25): pass
# seats: tier, rows, first distance, step out, first height, step up
TIERS = ((24, 11.5, .86, 1.6, .47), (26, 35.5, .84, 17.5, .68)); seats = []
for t, (R, d0, dd, z0, dz) in enumerate(TIERS):
    wall(d0 - 1, z0 - .6, d0 + R * dd, z0 - .6 + R * dz, conc); wall(d0 - 1, z0 - (5 if t else 1.6), d0 - 1, z0 + .5, steel)
    for r in range(R):
        q = ring(d0 + r * dd, .68); k = len(q); seats.append(np.column_stack([q, np.full(k, z0 + r * dz), np.full(k, t), np.full(k, r / (R - 1))]))
wall(34.35, 13.6, 34.35, 14.5, white); wall(34.3, 14.7, 34.3, 16.6, led)      # the shining ribbon between the tiers
S = np.concatenate(seats); S[:, 0] += rng.normal(0, .09, len(S)); S[:, 1] += rng.normal(0, .09, len(S))
ang = S[:, 4]; tier = S[:, 6]; row = S[:, 7]; S = S[(rng.random(len(S)) < .965)]; X, Y, OX, OY, WALK, Z, tier, row = S.T
# ---------- the fans: maroon and white, and OFFSIDE in held-up cards on the two stands the cameras see
pal = np.array([srgb(c)[:3] for c in ('#8a0f33', '#b5173f', '#5f0a22', '#fff6f3', '#f0dfe2', '#2a0812')]); N = len(X)
block = ((np.arctan2(Y + 52.5, X) / 6.28319 + 1) * 44).astype(int) % 2; u = rng.random(N)
c = np.where(block == 0, rng.choice([0, 1, 2], N, p=[.5, .3, .2]), rng.choice([3, 4], N, p=[.7, .3])); c = np.where(u < .22, rng.integers(0, 6, N), c)
FONT = {'O': '01110 10001 10001 10001 10001 10001 01110', 'F': '11111 10000 10000 11110 10000 10000 10000', 'S': '01111 10000 10000 01110 00001 00001 11110', 'I': '111 010 010 010 010 010 111', 'D': '11110 10001 10001 10001 10001 10001 11110', 'E': '11111 10000 10000 11110 10000 10000 11111'}
bits = np.array([[int(x) for x in '00'.join(FONT[l].split()[i] for l in 'OFFSIDE')] for i in range(7)]); BW = bits.shape[1]
card = np.zeros(N, bool)
for on, U, L in ((OY > .9, X, 66.), (OX > .9, -(Y + 52.5), 88.)):
    if (U is X) == SIDE: continue   # the name is held up in the stand this camera looks at
    hit = on & (tier == 0); a = np.floor((U / L + .5) * BW).astype(int); b = np.floor((.96 - row) / .9 * 7).astype(int); ok = hit & (a >= 0) & (a < BW); inb = ok & (b >= 0) & (b < 7)
    near = hit & (np.abs(U) < L * .5 + 3); c[near] = rng.choice([0, 2], near.sum(), p=[.75, .25]); card |= near; m = np.zeros(N, bool); 
    for q in (-.4, 0, .4): aa = np.clip(np.floor((U / L + .5) * BW + q).astype(int), 0, BW - 1); m[inb] |= bits[b[inb], aa[inb]] == 1   # thick letters
    c[m] = 3
iv, jf = ell((0, 0, 0), (1, 1, 1), None, 6, 4); iv = np.array(iv, np.float32); tri = []
for f in jf: tri += [(f[0], f[i], f[i + 1]) for i in range(1, len(f) - 1)]
tri = np.array(tri)
def crowd(name, P, size, colour, m):
    k = len(P); V = (iv[None] * size[:, None] + P[:, None]).reshape(-1, 3); F = (tri[None] + np.arange(k)[:, None, None] * len(iv)).reshape(-1, 3); me = bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, dtype=np.int32)); me.polygons.foreach_set('use_smooth', np.ones(len(F), bool)); me.update()
    at = me.attributes.new('tone', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.repeat(np.column_stack([colour, np.ones(k)]), len(iv), 0).astype(np.float32).ravel()); me.materials.append(m); link(bpy.data.objects.new(name, me))
def tone(name, glow=0.):
    m = mat(name, '#ffffff', .7); t = m.node_tree; b = next(q for q in t.nodes if q.type == 'BSDF_PRINCIPLED'); a = t.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'tone'; t.links.new(a.outputs[0], b.inputs['Base Color'])
    if glow: t.links.new(a.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = glow
    return m
fan = tone('fan', .12); up = np.where(rng.random(N) < .35, .25, 0.)
crowd('shirts', np.column_stack([X, Y, Z + .55 + up]), np.where(card[:, None], (.36, .36, .5), (.3, .3, .52)), pal[c] * rng.uniform(.75, 1.1, N)[:, None], fan)
skin = np.array([srgb(q)[:3] for q in ('#8a5233', '#c98d67', '#5c3421', '#e0aa88')]); q = ~card
crowd('heads', np.column_stack([X, Y, Z + 1.25 + up])[q], np.full((q.sum(), 3), .2), skin[rng.integers(0, 4, q.sum())], fan)
q = rng.random(N) < .035; crowd('phones', np.column_stack([X, Y, Z + 1.75])[q], np.full((q.sum(), 3), .13), np.tile([1., .97, .95], (q.sum(), 1)), tone('phone', 26.))
# big flags waved in the lower stand
fr, fw = mat('fr', '#b3123a', .6, emit=.25), mat('fw', '#ffffff', .6, emit=.25)
for p in ring(20, 15.5):
    if p[2 if SIDE else 3] > .8: continue
    sx, sy = -p[3], p[2]; V = []; F = []; I = []; M = 12; fx, fy = rng.normal(0, 3, 2); z = 9.5 + rng.uniform(-.5, 1.5); ph = rng.random() * 6
    for j in range(M + 1):
        for i in range(M + 1): a, b = i / M, j / M; o = .5 * math.sin(a * 6 + ph + b); V.append((p[0] + sx * (a * 5.6 - 2.8) + p[2] * (o - b * 1.6), p[1] + sy * (a * 5.6 - 2.8) + p[3] * (o - b * 1.6), z - b * 3.2))
    for j in range(M):
        for i in range(M): F.append((j * (M + 1) + i, j * (M + 1) + i + 1, (j + 1) * (M + 1) + i + 1, (j + 1) * (M + 1) + i)); I.append((i * 2 // M + j * 2 // M) % 2)
    o = mesh('flag', V, F, fr); o.data.materials.append(fw); o.data.polygons.foreach_set('material_index', I)
# ---------- the roof: a dark ring with a bright edge, and the floodlights
wall(56, 41, 78, 44, steel); wall(56, 40.2, 56, 41.1, white); wall(55.9, 39, 55.9, 40.2, steel)
lamp = mat('lamp', '#ffffff', .4, emit=60)
for p in ring(56.4, 21):
    for i in range(-3, 4):
        x, y = p[0] - p[3] * i * 1.5, p[1] + p[2] * i * 1.5; v, f = ell((x, y, 42), (.55, .55, .3), None, 10, 6); mesh('lamp', v, f, lamp)
for x, y in ((-62, 18), (62, 18), (-62, -123), (62, -123), (-70, -52), (70, -52)): area((x, y, 58), (x * .1, -52 + (y + 52) * .45, 0), 12, 25000, '#fff3ea')
for x, y in ((0, 30), (0, -135)): area((x, y, 56), (0, -52 + (y + 52) * .5, 0), 18, 7000, '#ffffff')
# ---------- camera
e = math.radians(EL); m0 = Vector((cx - 34, -cy, 0)); loc = m0 + (Vector((-DIST * math.cos(e), 0, DIST * math.sin(e))) if SIDE else Vector((0, -DIST * math.cos(e), DIST * math.sin(e)))); o = cam(loc, m0); o.data.sensor_fit = 'VERTICAL'; o.data.angle = math.radians(FOV)
P = matrix(o); Q = P @ np.array([[1, 0, 0, -34], [0, -1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]); Q = Q / Q[2, 3]
print('VIEW', SHOT, json.dumps({'ar': round(w / h, 7), 'm': [round(float(v), 7) for v in Q.flatten()]}), 'fans', N)
pj = lambda x, y, z=0: (lambda v: (round(v[0] / v[2], 3), round(v[1] / v[2], 3)))(Q @ np.array([x, y, z, 1])); print('CORN', [pj(*p) for p in ((0, 0), (68, 0), (0, 105), (68, 105))])
render('arena-' + SHOT)
# ---------- the glow around the lamps
im = bpy.data.images.load(lib.OUT + 'arena-' + SHOT + '.png'); a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4); c = a[..., :3]
def blur(x, r):
    k = np.exp(-.5 * (np.arange(-3 * r, 3 * r + 1) / r) ** 2); k /= k.sum(); f = len(k) // 2
    for ax in (0, 1): x = np.apply_along_axis(lambda v: np.convolve(np.pad(v, f, mode='edge'), k, 'valid'), ax, x)
    return x
hot = np.clip(c - .82, 0, 1) / .18; glow = sum(blur(hot, max(1, int(r * K))) * g for r, g in ((3, .3), (12, .28), (40, .35))) * np.array([1, .9, .92]); c = 1 - (1 - c) * (1 - np.clip(glow, 0, .9)); a[..., :3] = c
# two soft light beams from the top corners, and darker edges that melt into the page
yy, xx = np.mgrid[0:h, 0:w]; yy = 1 - yy / h; xx = xx / w * w / h; W1 = w / h
for sx, d in ((-.05, 1), (W1 + .05, -1)):
    for a0, wd, g in ((.62, .1, .16), (.95, .08, .11)):
        an = np.arctan2(yy + .06, (xx - sx) * d); rr = np.hypot(yy + .06, xx - sx); c = 1 - (1 - c) * (1 - (np.exp(-((an - a0) / wd) ** 2) * g * np.exp(-rr * 1.5))[..., None] * np.array([1, .9, .93]))
a[..., :3] = c
im.pixels.foreach_set(a.astype(np.float32).ravel()); im.save(); print('DONE')
