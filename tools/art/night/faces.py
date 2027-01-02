"""Faces for the film and the pictures: expressions made with the MakeHuman face bones, eyes, teeth, and hair made of real strands.
Face space is MakeHuman's own: x to the character's left, y up, z forward, decimetres."""
import numpy as np
from mh import *
def wt(n):
    w = np.zeros(len(BASE[0]))
    for i, x in WT.get(n, []): w[int(i)] = x
    return w
# how much of the jaw's movement each bone takes. Bones that are not named do not follow it
JAW = {'jaw': 1, 'special04': 1, 'oris01': 1, 'tongue00': 1, 'tongue01': .9, 'tongue02': .9, 'tongue03': .9, 'tongue04': .9, 'tongue05': .9, 'tongue06': .9, 'tongue07': .9, 'oris07': .72, 'oris03': .22, 'risorius03': .38, 'levator05': .08}
# bone: movement (left side; the right side is mirrored). jaw: degrees open. lid, low: degrees the upper and lower lids close. look: eyes (left, up) in degrees
# corner: how far the corners of the mouth are pulled (out, up, back). cheek: the same for the cheeks. brow: inner and outer end, up or down
FACES = {
 'calm': dict(jaw=.5),
 'smile': dict(jaw=4, lid=1, low=8, corner=(.12, .13, -.10), cheek=(.02, .07, .03), oris03=(0, .035, -.02), oris05=(0, .065, -.03), brow=(.0, .02)),
 'grin': dict(jaw=.4, lid=0, low=6, corner=(.13, .10, -.10), cheek=(.02, .07, .03), brow=(.0, .03)),
 'glad': dict(jaw=.4, lid=.5, low=6, corner=(.075, .065, -.05), cheek=(.015, .055, .03), brow=(.01, .03)),
 'laugh': dict(jaw=13, lid=3, low=12, corner=(.15, .16, -.12), cheek=(.02, .09, .04), oris03=(0, .055, -.02), oris05=(0, .11, -.03), levator06=(.01, .015, 0), brow=(.01, .04)),
 'shout': dict(jaw=22, lid=-1, low=8, corner=(.07, .08, -.05), cheek=(.02, .08, .03), oris03=(0, .035, 0), oris05=(0, .075, 0), levator06=(.012, .02, 0), brow=(-.05, .03)),
 'why': dict(jaw=9, lid=-5, low=2, corner=(.03, -.04, -.01), oris05=(0, .025, .01), brow=(.12, .03)),
 'effort': dict(jaw=4, lid=2, low=8, corner=(.12, .03, -.05), cheek=(.03, .06, .03), oris05=(0, .045, 0), levator06=(.03, .03, 0), brow=(-.08, .0)),
 'blow': dict(jaw=3, lid=0, low=4, corner=(-.08, 0, .04), cheek=(.02, -.03, .06), oris05=(0, .01, .05), oris01=(0, 0, .05), brow=(-.03, .02)),
}
SKIN_ = np.zeros(len(BASE[0]), bool); SKIN_[[i for f, g in zip(BASE[2], BASE[4]) if g == 'body' for i in f]] = True
def rot(ax, a):
    ax = np.array(ax, float); ax /= np.linalg.norm(ax); K = np.array([[0, -ax[2], ax[1]], [ax[2], 0, -ax[0]], [-ax[1], ax[0], 0]]); return np.eye(3) + np.sin(a) * K + (1 - np.cos(a)) * K @ K
def move(p, w, c, R): q = (p - c) @ R.T + c; return p + (q - p) * w[:, None]
def express(b, e, look=(0, 0), k=1.0):
    e = FACES[e] if isinstance(e, str) else e; J = {n: b[v].mean(0) for n, v in SK['joints'].items()}; head = lambda n: J[SK['bones'][n]['head']]; p = b.copy()
    for n, d in e.items():
        if n in ('jaw', 'lid', 'low', 'corner', 'cheek', 'brow'): continue
        d = np.array(d) * k
        if d.ndim and n + '.L' in WT: p += wt(n + '.L')[:, None] * d + wt(n + '.R')[:, None] * d * (-1, 1, 1)
        else: p += wt(n)[:, None] * d
    j = np.zeros(len(b))
    for n, v in JAW.items():
        for q in ((n,) if n in WT else (n + '.L', n + '.R')): j += wt(q) * v
    p = move(p, np.clip(j, 0, 1), head('jaw'), rot((1, 0, 0), np.radians(e.get('jaw', 0) * k)))
    for s, q in (('L', 1), ('R', -1)):   # soft pulls: strongest at one place, fading out round it
        c = b[np.argmax(np.minimum(wt('oris03.' + s), wt('oris07.' + s)))]; E = head('eye.' + s); side = np.clip(b[:, 0] * q / .10, 0, 1) * SKIN_
        def pull(at, r, d): r = (b - at) / r; return (np.exp(-(r ** 2).sum(1)) * side)[:, None] * np.array(d) * (q, 1, 1) * k
        if 'corner' in e: p += pull(c, (.20, .24, .5), e['corner'])
        if 'cheek' in e: p += pull(c + np.array([.10 * q, .26, 0]), (.20, .20, .5), e['cheek'])
        if 'brow' in e: p += pull(E + np.array([-.16 * q, .27, .3]), (.13, .20, .6), (0, e['brow'][0], 0)) + pull(E + np.array([.12 * q, .29, .3]), (.18, .20, .6), (0, e['brow'][1], 0))
    for s in 'LR':
        c = head('eye.' + s); p = move(p, wt('orbicularis03.' + s), c, rot((1, 0, 0), np.radians(e.get('lid', 0) * k - look[1] * .5))); p = move(p, wt('orbicularis04.' + s), c, rot((1, 0, 0), np.radians(-e.get('low', 0) * k)))
        R = rot((0, 1, 0), np.radians(look[0])) @ rot((1, 0, 0), np.radians(-look[1])); p = move(p, wt('eye.' + s), c, R)
    return p
def features(b, f):
    """small lasting differences between faces: jaw width, chin, nose, brow, cheeks. Sizes in centimetres"""
    p = b.copy()
    for n, d in f.items():
        d = np.array(d) / 10
        if n + '.L' in WT: p += wt(n + '.L')[:, None] * d + wt(n + '.R')[:, None] * d * (-1, 1, 1)
        elif n == 'jaw': w = wt('jaw'); p += w[:, None] * np.stack([np.sign(b[:, 0]) * d[0] * np.clip(np.abs(b[:, 0]) / .4, 0, 1), np.full(len(b), d[1]), np.full(len(b), d[2])], 1)
        else: p += wt(n)[:, None] * d
    return p
# ---------- hair. A cut is: top and side length (mm), curl (mm wide, turns), how it falls, and the hairline's height
# locks: how many locks the top falls into, and how tightly each one gathers. fade: how high the shaved sides reach (metres above the eyes)
CUTS = {
 'fade': dict(top=9, side=2.2, curl=1.7, turns=2.4, n=110000, thick=.00008, lift=.9, comb=(0, .1, 0), locks=(1500, .5), fade=.055),
 'curls': dict(top=30, side=3, curl=3.6, turns=2.2, n=70000, thick=.00006, lift=.55, comb=(.1, .7, .1), locks=(420, .72), fade=.060),
 'crop': dict(top=27, side=3, curl=1.0, turns=.5, n=110000, thick=.00007, lift=.32, comb=(.35, 1.0, .05), locks=(700, .55), fade=.055),
 'swept': dict(top=46, side=4, curl=1.2, turns=.4, n=110000, thick=.00007, lift=.34, comb=(.60, -1.0, .30), locks=(300, .70), fade=.050),
 'messy': dict(top=40, side=9, curl=2.2, turns=.7, n=110000, thick=.00007, lift=.36, comb=(.75, .55, .15), locks=(260, .74), fade=.035),
 'buzz': dict(top=3.5, side=1.6, curl=.2, turns=.4, n=120000, thick=.00009, lift=1.0, comb=(0, .1, 0), locks=None, fade=.045),
 'locs': dict(top=52, side=3, curl=1.6, turns=5, n=60000, thick=.00007, lift=.36, comb=(.2, -.7, -.3), locks=(150, .93), fade=.050),
}
def faded(cut, az, z):
    """the shaved sides: 0 at the ear, 1 where the hair is full"""
    h = CUTS[cut].get('fade', 0)
    if not h: return np.ones(len(z))
    side = np.clip((az - 48) / 14, 0, 1); drop = np.interp(az, [88, 125], [0, .052]); k = np.clip((z + .022 + drop) / (h + .022 - drop * .25), 0, 1); full = k * k * (3 - 2 * k); back = np.interp(az, [88, 108], [0, .8]) * np.clip((z + .082) / .05, 0, 1); return 1 - side * (1 - np.maximum(full, back))
def subdivided(P):
    """the skin as it will be drawn: the same smoothing that the render uses"""
    import bpy
    me = bpy.data.meshes.new('t'); me.from_pydata(P[0].tolist(), [], P[1]); o = bpy.data.objects.new('t', me); bpy.context.collection.objects.link(o); m = o.modifiers.new('s', 'SUBSURF'); m.levels = 2; dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg).to_mesh(); e.calc_loop_triangles()
    v = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', v); n = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('normal', n); t = np.empty(len(e.loop_triangles) * 3, int); e.loop_triangles.foreach_get('vertices', t); o.evaluated_get(dg).to_mesh_clear(); bpy.data.objects.remove(o); bpy.data.meshes.remove(me); return v.reshape(-1, 3), n.reshape(-1, 3), t.reshape(-1, 3)
def scatter(v, n, T, dens, N, rng):
    a, b, c = v[T[:, 0]], v[T[:, 1]], v[T[:, 2]]; ar = np.linalg.norm(np.cross(b - a, c - a), axis=1) * dens[T].mean(1); i = rng.choice(len(T), N, p=ar / ar.sum()); u, w = rng.random(N), rng.random(N); f = u + w > 1; u[f], w[f] = 1 - u[f], 1 - w[f]; k = np.stack([1 - u - w, u, w], 1)[:, :, None]
    p = (v[T[i]] * k).sum(1); m = (n[T[i]] * k).sum(1); return p, m / np.linalg.norm(m, axis=1, keepdims=True), (dens[T[i]] * k[:, :, 0]).sum(1), i
def hairline(v, E):
    """how far each point is inside the hair, from 0 at the edge to 1. E: the middle between the eyes. World space, metres"""
    x, y, z = (v - E).T; az = np.degrees(np.arctan2(np.abs(x), y + .085))   # 0 at the nose, 180 at the back of the head
    low = np.interp(az, [0, 18, 34, 46, 58, 70, 80, 92, 104, 118, 140, 180], [.049, .050, .054, .042, .016, .002, -.022, .004, -.012, -.050, -.076, -.082]); return np.clip((z - low + .004 * np.sin(x * 900) * np.sin(z * 700)) / .014, 0, 1) * (z > -.095), az, z
def strands(P, E, cut, rng):
    """P: the skin part. Returns the points of every hair (N, K, 3), and the thickness"""
    C = CUTS[cut]; v, n, T = subdivided(P); near = np.abs(v[:, 2] - E[2]) < .2; d, az, z = hairline(v, E); fd = faded(cut, az, z); d = d * near * (.25 + .75 * fd) * (np.abs(v[:, 0]) < .081 + .02 * ((z > .024) | (v[:, 1] - E[1] > -.070))); p, m, k, _ = scatter(v, n, T, d, C['n'], rng); _, az, z = hairline(p, E); N = len(p); K = 8
    top = np.clip((z - .015 - np.clip(np.abs(p[:, 0]) - .045, 0, 1) * 1.2) / .085, 0, 1); top = top * top * (3 - 2 * top); L = (C['side'] + (C['top'] - C['side']) * top) / 1000 * rng.uniform(.75, 1.1, N) * (.35 + .65 * np.clip(k * 1.6, 0, 1)) * (.22 + .78 * faded(cut, az, z))
    comb = np.array(C['comb'], float) * top[:, None] + np.array([0, .15, -1.]) * (1 - top)[:, None]; g = comb - m * (m * comb).sum(1)[:, None]; lift = C['lift']; dr = m * lift + g * (1 - lift) * 1.4 + rng.normal(0, .10, (N, 3)); who = locks(p, C, rng); dr += 0 if who is None else rng.normal(0, .22, (C['locks'][0], 3))[who[0]] * (top ** 2)[:, None]; dr /= np.linalg.norm(dr, axis=1, keepdims=True)
    t = np.linspace(0, 1, K); fall = np.array([0, 0, -1.0]); S = p[:, None] - m[:, None] * .001 + dr[:, None] * (L[:, None] * t)[:, :, None] + fall * (L[:, None] * .28 * (1 - lift) * t ** 2)[:, :, None] + g[:, None] * (L[:, None] * .35 * t ** 2)[:, :, None] * (1 - lift)
    cell = np.floor(p / (.006 if C['curl'] > 2 else .003)); ph = np.abs(np.sin(cell @ np.array([12.99, 78.23, 37.72])) * 43758.5) % 1 * 6.283 * (C['curl'] > 2) + rng.normal(0, .35 if C['curl'] > 2 else 9, N); a = np.cross(dr, (0, 0, 1.0)); a /= np.maximum(np.linalg.norm(a, axis=1, keepdims=True), 1e-6); b = np.cross(dr, a); th = ph[:, None] + t * C['turns'] * 6.283; r = np.minimum(C['curl'] / 1000, L * .4)[:, None] * np.clip(t * 2.5, 0, 1)
    S = S + (a[:, None] * np.cos(th)[:, :, None] + b[:, None] * np.sin(th)[:, :, None]) * r[:, :, None]
    if who is not None:   # the hairs of one lock lean towards its middle hair, more at the tips. Locks differ in length
        g_, first = who; G = S[first]; long_ = rng.uniform(.72, 1.12, len(first))[g_] * top + (1 - top); S = S[:, :1] + (S - S[:, :1]) * long_[:, None, None]; S += (G[g_] - S) * (C['locks'][1] * (top ** 2)[:, None] * t ** 1.3 * rng.uniform(.55, 1, N)[:, None])[:, :, None]
    return S, C['thick']
def locks(p, C, rng):
    """groups the hairs. Returns each hair's lock, and the hair in the middle of each lock"""
    if not C['locks']: return None
    from mathutils import kdtree
    n = C['locks'][0]; first = rng.choice(len(p), n, replace=False); T = kdtree.KDTree(n)
    for i, k in enumerate(first): T.insert(p[k], i)
    T.balance(); return np.array([T.find(q)[1] for q in p]), first
def beard(P, E, kind, rng):
    """stubble or a short beard round the mouth and on the jaw"""
    v, n, T = subdivided(P); x, y, z = (v - E).T; ax = np.abs(x); f = lambda a, lo, hi: np.clip((a - lo) / (hi - lo), 0, 1)
    chin = f(-z, .062, .074) * f(z, -.125, -.112); lip = f(-z, .040, .044) * (1 - f(-z, .053, .056)) * (1 - f(ax, .026, .033)); side = f(ax, .040, .052) * f(-z, .030, .052) * f(z, -.115, -.10); mouth = (ax < .028) & (z > -.075) & (z < -.053); w = np.maximum(np.maximum(chin * .9, lip), side) * ~mouth * (y > -.10) * (n[:, 1] > -.3); N = {'stubble': 16000, 'beard': 30000}[kind]; L = {'stubble': .0016, 'beard': .006}[kind]
    p, m, k, _ = scatter(v, n, T, w, N, rng); d = m * .6 + np.array([0, .1, -.8]) + rng.normal(0, .25, (N, 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); t = np.linspace(0, 1, 4); return p[:, None] - m[:, None] * .0004 + d[:, None] * (L * rng.uniform(.6, 1.2, N)[:, None] * t)[:, :, None], .00006
def brows(card, img, rng, N=1500):
    """short hairs where the brow picture is dark. card: the brow part, img: its alpha"""
    p, F, FT, _, uv = card; T, U = [], []
    for f, t in zip(F, FT):
        for i in range(1, len(f) - 1): T.append((f[0], f[i], f[i + 1])); U.append((t[0], t[i], t[i + 1]))
    T, U = np.array(T), np.array(U); a, b, c = p[T[:, 0]], p[T[:, 1]], p[T[:, 2]]; cr = np.cross(b - a, c - a); ar = np.linalg.norm(cr, axis=1); i = rng.choice(len(T), N * 12, p=ar / ar.sum()); u, w = rng.random(N * 12), rng.random(N * 12); f = u + w > 1; u[f], w[f] = 1 - u[f], 1 - w[f]; k = np.stack([1 - u - w, u, w], 1)[:, :, None]
    P = (p[T[i]] * k).sum(1); q = (uv[U[i]][:, :, :2] * k).sum(1); H, W = img.shape; al = img[np.clip((q[:, 1] * H).astype(int), 0, H - 1), np.clip((q[:, 0] * W).astype(int), 0, W - 1)]; on = np.nonzero(rng.random(len(al)) < al)[0][:N]; P = P[on]; m = cr[i[on]]; m /= np.linalg.norm(m, axis=1, keepdims=True); m *= np.sign(m[:, 1:2] + 1e-9)
    s = np.sign(P[:, 0]); d = np.stack([s * .85, np.full(len(P), -.12), np.full(len(P), .42)], 1) + m * .22 + rng.normal(0, .16, (len(P), 3)); d /= np.linalg.norm(d, axis=1, keepdims=True); L = rng.uniform(.005, .009, len(P)); t = np.linspace(0, 1, 5); return P[:, None] - m[:, None] * .0006 + d[:, None] * (L[:, None] * t)[:, :, None] + np.array([0, 0, -1.]) * (L[:, None] * .25 * t ** 2)[:, :, None], .000055
def curves(name, S, r, mat):
    import bpy
    c = bpy.data.hair_curves.new(name); N, K, _ = S.shape; c.add_curves([K] * N); c.points.foreach_set('position', S.astype(np.float32).ravel()); rad = np.tile(r * np.linspace(1, .35, K), N).astype(np.float32); c.points.foreach_set('radius', rad); c.materials.append(mat); o = bpy.data.objects.new(name, c); bpy.context.collection.objects.link(o); return o
