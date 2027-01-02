"""Builds one footballer from the CC0 MakeHuman assets, with numpy only.
Space: x to the character's right, y forward, z up, metres. (MakeHuman is x left, y up, z forward, decimetres.)"""
import numpy as np, json, os, glob
D = os.environ.get('MH_DATA') or os.path.expanduser('~/m/data/')
def obj(p, groups=False):
    v, vt, f, ft, g, cur = [], [], [], [], [], ''
    for l in open(p):
        s = l.split()
        if not s: continue
        if s[0] == 'v': v.append([float(q) for q in s[1:4]])
        elif s[0] == 'vt': vt.append([float(q) for q in s[1:3]])
        elif s[0] in 'go' and len(s) > 1 and s[0] == 'g': cur = s[1]
        elif s[0] == 'f':
            q = [t.split('/') for t in s[1:]]; f.append([int(t[0]) - 1 for t in q]); ft.append([int(t[1]) - 1 if len(t) > 1 and t[1] else 0 for t in q]); g.append(cur)
    return np.array(v), np.array(vt), f, ft, g
def target(p):
    a = np.array([[float(q) for q in l.split()] for l in open(p) if l.strip() and l[0] != '#']).reshape(-1, 4); return a[:, 0].astype(int), a[:, 1:4]
BASE = obj(D + '3dobjs/base.obj')
def shape(parts):
    v = BASE[0].copy()
    for name, k in parts.items():
        i, d = target(D + 'targets/' + name + '.target'); v[i] += d * k
    return v
def fit(mhclo, base, off=1.0):
    """places clothes, hair or eyes on the shaped body. Returns points and, for each, (3 base points, 3 weights)"""
    rows, sc, on = [], {}, False
    for l in open(mhclo):
        s = l.split()
        if not s or l[0] == '#': continue
        if s[0].endswith('_scale'): sc[s[0][0]] = (int(s[1]), int(s[2]), float(s[3]))
        elif s[0] == 'verts': on = True
        elif on:
            if len(s) >= 9 or len(s) == 1:
                try: q = [float(t) for t in s]
                except ValueError:
                    if 'delete' in s[0]: on = False
                    continue
                rows.append(q if len(q) >= 9 else [q[0], q[0], q[0], 1, 0, 0, 0, 0, 0])
            elif 'delete' in s[0]: on = False
    r = np.array([q[:9] for q in rows]); idx = r[:, :3].astype(int); w = r[:, 3:6]; o = r[:, 6:9].copy()
    for a, k in zip('xyz', range(3)):
        if a in sc: i, j, d = sc[a]; o[:, k] *= abs(base[i, k] - base[j, k]) / d
    return (base[idx] * w[:, :, None]).sum(1) + o * off, idx, w
SK = json.load(open(D + 'rigs/default.mhskel')); WT = json.load(open(D + 'rigs/' + SK['weights_file'] if os.path.exists(D + 'rigs/' + str(SK.get('weights_file'))) else D + 'rigs/default_weights.mhw'))['weights']
KEEP = {'root': 'hips', 'spine03': 'spine', 'spine01': 'chest', 'neck01': 'neck', 'head': 'head'}
for s in 'LR':
    KEEP.update({f'clavicle.{s}': 'clav' + s, f'upperarm01.{s}': 'arm' + s, f'lowerarm01.{s}': 'fore' + s, f'wrist.{s}': 'hand' + s, f'upperleg01.{s}': 'thigh' + s, f'lowerleg01.{s}': 'shin' + s, f'foot.{s}': 'foot' + s})
NAMES = ['hips', 'spine', 'chest', 'neck', 'head', 'clavL', 'armL', 'foreL', 'handL', 'clavR', 'armR', 'foreR', 'handR', 'thighL', 'shinL', 'footL', 'thighR', 'shinR', 'footR']
PARENT = [-1, 0, 1, 2, 3, 2, 5, 6, 7, 2, 9, 10, 11, 0, 13, 14, 0, 16, 17]
def up(b):
    while b not in KEEP: b = SK['bones'][b]['parent']
    return NAMES.index(KEEP[b])
def weights():
    W = np.zeros((len(BASE[0]), len(NAMES)))
    for b, l in WT.items():
        k = up(b)
        for i, w in l: W[int(i), k] += w
    s = W.sum(1, keepdims=True); s[s == 0] = 1; return W / s
def joints(base):
    J = {k: base[v].mean(0) for k, v in SK['joints'].items()}; inv = {v: k for k, v in KEEP.items()}
    return np.array([J[SK['bones'][inv[n]]['head']] for n in NAMES]), J
def grip(base, deg):
    """a natural hand. deg: {'L': (thumb, index, middle, ring, little), 'R': ..., 'close': 0 to 1}: how far each finger bends, and how far the fingers come together"""
    J = {k: base[v].mean(0) for k, v in SK['joints'].items()}; out = base.copy(); u = lambda v: v / np.linalg.norm(v)
    def turn(p, h, ax, a): p = p - h; return p * np.cos(a) + np.cross(ax, p) * np.sin(a) + ax * (p @ ax)[:, None] * (1 - np.cos(a)) + h
    for s in 'LR':
        B = lambda f, j, e='head': J[SK['bones'][f'finger{f}-{j}.{s}'][e]]; wr = J[SK['bones']['wrist.' + s]['head']]; across = B(2, 1) - B(5, 1); flat = u(np.cross(B(3, 1) - wr, across)); q = -1 if s == 'L' else 1; mid = B(3, 3, 'tail') - B(3, 1); mid = u(mid - flat * (mid @ flat))
        for f in range(1, 6):
            w_ = {}
            for j in (1, 2, 3):
                w = np.zeros(len(base))
                for k in range(j, 4):
                    for i, x in WT.get(f'finger{f}-{k}.{s}', []): w[int(i)] += x
                w_[j] = w[:, None]
            d = deg[s][f - 1]
            for j in (3, 2, 1):
                along = B(f, j, 'tail') - B(f, j); side = u(across - along * (across @ along) / (along @ along)) if f > 1 else u(-q * flat - across / np.linalg.norm(across) * .5); out += (turn(out, B(f, j), side, np.radians(d * {1: .75, 2: 1.1, 3: .65}[j]) * q) - out) * w_[j]
            if f > 1 and f != 3:
                al = B(f, 3, 'tail') - B(f, 1); al = u(al - flat * (al @ flat)); a = np.arctan2(np.cross(al, mid) @ flat, al @ mid); out += (turn(out, B(f, 1), flat, a * deg.get('close', .6)) - out) * w_[1]
    return out
def curl(base, deg=26):
    """bends the fingers a little, as a relaxed hand does"""
    if isinstance(deg, dict) and isinstance(deg['L'], tuple): return grip(base, deg)
    J = {k: base[v].mean(0) for k, v in SK['joints'].items()}; out = base.copy()
    for s in 'LR':
        for f in range(1, 6):
            for j in (3, 2, 1):
                n = f'finger{f}-{j}.{s}'; h = J[SK['bones'][n]['head']]; t = J[SK['bones'][n]['tail']]
                w = np.zeros(len(base))
                for q in range(j, 4):
                    for i, x in WT.get(f'finger{f}-{q}.{s}', []): w[int(i)] += x
                along = t - h; palm = np.array([0, 0, 1.0]) if f > 1 else np.array([1.0 if s == 'L' else -1.0, 0, .6]); ax = palm - along * palm.dot(along) / along.dot(along); ax /= np.linalg.norm(ax)
                a = np.radians((deg[s] if isinstance(deg, dict) else deg) * ((deg.get('thumb', .45) if isinstance(deg, dict) else .45) if f == 1 else 1) * (1 if j > 1 else .7)) * (-1 if s == 'L' else 1); p = out - h
                r = p * np.cos(a) + np.cross(ax, p) * np.sin(a) + ax * (p @ ax)[:, None] * (1 - np.cos(a)); out += (r + h - out) * w[:, None]
    return out
def world(p): return np.stack([-p[..., 0], p[..., 2], p[..., 1]], -1) / 10
RACE = lambda r: f'macrodetails/{r}-male-young'
def man(race, muscle=.55, lean=.35, extra={}, deg=26):
    p = {RACE(r): k for r, k in race.items()}; u = 'macrodetails/universal-male-young-'
    for m, a in (('maxmuscle', muscle), ('averagemuscle', 1 - muscle)):
        p[u + m + '-minweight'] = a * lean; p[u + m + '-averageweight'] = a * (1 - lean)
    for m, a in (('maxmuscle', muscle), ('averagemuscle', 1 - muscle)):
        q = f'macrodetails/proportions/male-young-{m}-averageweight-idealproportions'
        if os.path.exists(D + 'targets/' + q + '.target'): p[q] = .7 * a
    p.update(extra); return curl(shape(p), deg)
