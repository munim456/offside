"""Who does what in the Home showpiece, moment by moment. Recorded running from clips.json, and special moves built from key poses:
hips, chest, feet and hands are placed in time and the knees and elbows follow. World: x right, y towards the goal line (y = 0), z up, metres."""
import json, math, os
import numpy as np
X, Y, Z = np.eye(3); PI = math.pi
U = lambda v: np.asarray(v, float) / max(np.linalg.norm(v), 1e-9)
sm = lambda t: (lambda t: t * t * (3 - 2 * t))(min(1., max(0., t))); mix = lambda a, b, k: a + (b - a) * k
def rot(a, d):
    a = U(a); r = math.radians(d); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + math.sin(r) * K + (1 - math.cos(r)) * K @ K
def q2m(q): x, y, z, w = U(q); return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
def slerp(A, B, k):
    """part of the way from one turn to another"""
    if k <= 0: return A
    if k >= 1: return B
    M = A.T @ B; c = max(-1, min(1, (np.trace(M) - 1) / 2)); a = math.acos(c)
    if a < 1e-5: return A
    v = np.array([M[2, 1] - M[1, 2], M[0, 2] - M[2, 0], M[1, 0] - M[0, 1]]); return A @ rot(v, math.degrees(a) * k)
def track(K):
    """a smooth path through (time, value) points"""
    T = np.array([k[0] for k in K], float); V = np.array([np.atleast_1d(k[1]) for k in K], float); D = np.zeros_like(V)
    for i in range(1, len(T) - 1):
        a, b = (V[i] - V[i - 1]) / (T[i] - T[i - 1]), (V[i + 1] - V[i]) / (T[i + 1] - T[i]); h0, h1 = T[i] - T[i - 1], T[i + 1] - T[i]; m = (a * h1 + b * h0) / (h0 + h1); D[i] = np.where(a * b <= 0, 0, np.sign(m) * np.minimum(np.abs(m), 2.5 * np.minimum(np.abs(a), np.abs(b))))
    def f(t):
        if t <= T[0]: return V[0].copy()
        if t >= T[-1]: return V[-1].copy()
        i = int(np.searchsorted(T, t, 'right') - 1); h = T[i + 1] - T[i]; u = (t - T[i]) / h; return (2 * u ** 3 - 3 * u * u + 1) * V[i] + (u ** 3 - 2 * u * u + u) * h * D[i] + (3 * u * u - 2 * u ** 3) * V[i + 1] + (u ** 3 - u * u) * h * D[i + 1]
    return f
LAB = os.path.abspath(os.path.dirname(os.path.abspath(__file__)) + '/../../../local/3d/work/epic') + '/'
CL = json.load(open(LAB + 'clips.json')); NAMES, PAR = CL['names'], CL['parent']; N = {n: i for i, n in enumerate(NAMES)}
# ---------- a pose is (place of the hips, 19 turns in the world). chain() finds the joints
def chain(J, hip, W):
    p = [np.array(hip, float)] + [None] * 18
    for i in range(1, 19): a = PAR[i]; p[i] = p[a] + W[a] @ (J[i] - J[a])
    return np.array(p)
def clip(J, name, t, place, yaw, rate=1.0):
    """recorded movement at time t, with the hips over 'place' and the body facing yaw (degrees, 0 is towards the goal)"""
    c = CL[name]; f = (t * 30 * rate) % c['n']; i = int(f); j = (i + 1) % c['n']; k = f - i; Q = np.array(c['q']).reshape(c['n'], 19, 4); H = np.array(c['h']).reshape(c['n'], 3); W = []; T = rot(Z, yaw)
    for b in range(19): L = slerp(q2m(Q[i, b]), q2m(Q[j, b]), k); W.append(T @ L if PAR[b] < 0 else W[PAR[b]] @ L)
    h = mix(H[i], H[j], k); leg = J[N['thighL']][2] / .93; return np.array([place[0], place[1], h[2] * (J[0][2] / .96)]), W
def blend(J, A, B, k):
    """from pose A to pose B, joint by joint"""
    if k <= 0: return A
    if k >= 1: return B
    (ha, a), (hb, b) = A, B; W = []
    for i in range(19):
        q = PAR[i]; W.append(slerp(a[i], b[i], k) if q < 0 else W[q] @ slerp(a[q].T @ a[i], b[q].T @ b[i], k))
    return mix(np.asarray(ha), np.asarray(hb), k), W
def basis(d, pole): d = U(d); h = U(np.asarray(pole, float) - d * np.dot(pole, d)); return np.stack([d, h, np.cross(d, h)], 1)
def two(a, t, l1, l2, pole):
    d = t - a; n = np.linalg.norm(d); m = min(max(n, abs(l1 - l2) + .03), (l1 + l2) * .997); d = d / max(n, 1e-9); c = (l1 * l1 + m * m - l2 * l2) / (2 * l1 * m); s = math.sqrt(max(0, 1 - c * c)); h = U(np.asarray(pole, float) - d * np.dot(pole, d)); return a + d * l1 * c + h * l1 * s, a + d * m, h
def limb(J, W, p, u, f, h, target, pole, rest):
    """places the end of an arm or a leg; pole says which way the knee or elbow points"""
    i, j, k = N[u], N[f], N[h]; e, t, side = two(p[i], np.asarray(target, float), np.linalg.norm(J[j] - J[i]), np.linalg.norm(J[k] - J[j]), pole); W[i] = basis(e - p[i], pole) @ basis(J[j] - J[i], rest).T; W[j] = basis(t - e, pole) @ basis(J[k] - J[j], rest).T; p[j], p[k] = e, t
def build(J, hip, H, C, feet, hands, look=None, headR=None):
    """feet: {side: (ankle place, knee direction, foot turn or ('toes', degrees))}. hands: {side: (place from the shoulder in the chest's own directions, elbow direction)}"""
    W = [None] * 19; W[0] = H; W[1] = slerp(H, C, .5); W[2] = C; F = headR if headR is not None else C
    if look is not None:
        hp = np.asarray(hip) + C @ (J[4] - J[0]); d = U(np.asarray(look, float) - hp - C @ Z * .08); up = C @ Z; x = U(np.cross(d, up)); G = np.stack([x, d, np.cross(x, d)], 1); M = C.T @ G; a = math.degrees(math.acos(max(-1, min(1, (np.trace(M) - 1) / 2)))); F = slerp(C, G, min(1, 62 / max(a, 1e-6)))
    W[3] = slerp(C, F, .45); W[4] = F
    for s, q in (('L', -1), ('R', 1)):
        v, _ = hands[s]; up = max(-.3, min(1, v[2] / .5 + .2)); W[N['clav' + s]] = C @ rot(Y, -q * (4 + 20 * max(0, up)))
        for k in ('arm', 'fore', 'hand'): W[N[k + s]] = C
        for k in ('thigh', 'shin', 'foot'): W[N[k + s]] = H
    p = chain(J, hip, W)
    for s, q in (('L', -1), ('R', 1)):
        v, pole = hands[s]; i = N['arm' + s]; limb(J, W, p, 'arm' + s, 'fore' + s, 'hand' + s, p[i] + C @ np.asarray(v, float), C @ np.asarray(pole, float), np.array([0, -1., 0])); W[N['hand' + s]] = W[N['fore' + s]]
        a, pole, ft = feet[s]; limb(J, W, p, 'thigh' + s, 'shin' + s, 'foot' + s, a, pole, np.array([0, 1., 0])); W[N['foot' + s]] = W[N['shin' + s]] @ rot(X, -ft[1]) if isinstance(ft, tuple) else ft
    return np.asarray(hip, float), W
def moved(pose, T, at):   # the whole person turned and carried to another place
    h, W = pose; return T @ np.asarray(h) + np.asarray(at, float), [T @ w for w in W]
def person(J, pose, size): h, W = pose; p = chain(J, h, W); return dict(R=[w.tolist() for w in W], p=p.tolist(), at=(0, 0), turn=0, roll=0, z=0, size=size)
def lowest(J, pose):
    """how far the lowest part of the boots is above the grass"""
    h, W = pose; p = chain(J, h, W); z = 9
    for s in 'LR': i = N['foot' + s]; z = min(z, *((p[i] + W[i] @ np.array([0, v, -J[i][2] + .004]))[2] for v in (.15, -.06)))
    return z
def grounded(J, pose, k=1.0): h, W = pose; h = np.array(h); h[2] -= lowest(J, pose) * k; return h, W
def tilt(pose, J, lean, arms=None):
    """leans the whole running body forward (degrees) around the hips"""
    h, W = pose; f = W[0] @ Y; side = U(np.cross(Z, [f[0], f[1], 0])); R = rot(side, lean); return h, [R @ w if i not in LEG else w for i, w in enumerate(W)]
def out(W, yaw, a=24):
    """keeps the forearms of a runner from crossing in front of the chest"""
    W = list(W)
    for s, q in (('L', 1), ('R', -1)):
        for k in ('fore', 'hand'): W[N[k + s]] = rot(Z, q * a) @ W[N[k + s]]
    return W
LEG = {N[a + s] for a in ('thigh', 'shin', 'foot') for s in 'LR'}
ANK = .085   # an ankle above the grass when the boot stands flat
# ---------- 1. the run: straight at the camera with the ball at the feet
V1 = 5.4
def runner(J, t, size, v=V1, y0=-58., x=0., yaw=0., clipname='sprint', phase=0., lean=6):
    d = v * t; f = rot(Z, yaw) @ Y; c = CL[clipname]; rate = v / size / (c['step'] / (c['n'] / 30)) ; pz = np.array([x, y0, 0]) + f * d; h, W = clip(J, clipname, t + phase, pz / size, yaw, rate); return tilt((h, out(W, yaw)), J, lean)
def dribble(t, beat=.44):   # pushed ahead, and caught up with again
    u = (t / beat) % 1; return .50 + .62 * (1 - (1 - min(1, u / .55)) ** 2) - .62 * sm((u - .45) / .55)
# ---------- 2. the spin: sole on the ball, all the way round, and away between two defenders
S0, S1 = .62, 1.52; Y2 = -40.
def spin_path(t):
    v = track([(0, 4.9), (S0 - .1, 4.3), (S0 + .25, 1.9), (S1 - .25, 2.6), (S1 + .3, 5.0), (3, 5.6)]); n = max(2, int(abs(t) * 120)); T = np.linspace(0, t, n); return Y2 + float(np.trapezoid([v(a)[0] for a in T], T))
YS = spin_path(S0)
def spinner(J, t, size):
    y = spin_path(t); x = .28 * sm((t - S0) / .5) - .05; c = CL['run']; per = c['step'] / (c['n'] / 30); run = lambda ph: tilt(clip(J, 'run', ph + (y - Y2) / size / per, np.array([x, y, 0]) / size, 0), J, 5)
    if t < S0 - .16 or t > S1 + .20: return run(.10 if t < 1 else .22)
    q = t - S0; yaw = -360 * (lambda u: u * u * (3 - 2 * u))(min(1, max(0, (q + .02) / .86))); A = ANK
    # ankles in the world, from the place where the move begins: (time, (x, y, height, which way the toes point, heel up))
    L = track([(-.16, (-.10, -.30, .30, 0, 40)), (-.02, (-.02, .28, .235, -10, 8)), (.12, (.0, .42, .235, -70, 8)), (.24, (-.10, .75, .20, -170, 20)), (.36, (-.02, 1.12, A, -235, 0)), (.60, (-.02, 1.12, A, -275, 5)), (.74, (.05, 1.55, .26, -345, 35)), (.90, (.13, 2.25, A, -360, 0))])
    R = track([(-.16, (.15, .12, A, 0, 0)), (.0, (.17, .16, A, -25, 10)), (.10, (.30, .42, .20, -70, 20)), (.20, (.34, .70, A, -125, 0)), (.40, (.34, .72, A, -190, 12)), (.50, (.20, 1.15, .22, -255, 10)), (.60, (.36, 1.62, A, -325, 0)), (.78, (.36, 1.66, A, -360, 25)), (.90, (.34, 1.95, .28, -360, 55))])
    hip = np.array([x, y, mix(.90, .80, sm((q + .16) / .2) * (1 - sm((q - .6) / .3))) * size]) / size; H = rot(Z, yaw) @ rot(X, -10) @ rot(Y, 8 * math.sin(PI * min(1, max(0, q / .86)))); C = rot(Z, yaw - 22 * math.sin(PI * min(1, max(0, (q + .05) / .5)))) @ rot(X, -20) @ rot(Y, -6)
    ft = {}
    for s, K in (('L', L), ('R', R)): v = K(q); T = rot(Z, v[3]); ft[s] = (np.array([x * 0 + v[0], YS + v[1], v[2]]) / size, T @ np.array([-.15 if s == 'L' else .15, 1, 0]), T @ rot(X, -v[4]))
    sw = math.sin(q * 7); pose = build(J, hip, H, C, ft, {'L': ((-.34, .02 + .14 * sw, -.24), (-.3, -1, -.2)), 'R': ((.36, .05 - .14 * sw, -.20), (.3, -1, -.2))}, look=(x * .6, y + 2.5, .5) if yaw > -70 or yaw < -290 else None)
    pre, post = run(.10), run(.22); pose = blend(J, pre, pose, sm((q + .16) / .18)); return blend(J, pose, post, sm((t - S1 + .06) / .26))
def spin_ball(t):
    q = t - S0; y = spin_path(t)
    if q < 0: return np.array([-.03, mix(y + dribble(t + .2), YS + .30, sm((q + .35) / .35)), .11])
    K = track([(0, (-.03, .30)), (.14, (.0, .40)), (.30, (.02, .95)), (.50, (.12, 1.50)), (.72, (.22, 2.35)), (.95, (.25, 3.5)), (1.3, (.25, 5.2)), (2.2, (.25, 10.3))]); k = K(q); return np.array([k[0], YS + k[1], .11])
def slider(J, t, size):
    """a defender who slides in on one side, one leg out, and misses"""
    d = track([(0, 6.2), (.45, 3.4), (1.0, 0.25), (1.5, -1.0), (2.2, -1.6)])(t)[0]; yaw = 97.; T = rot(Z, yaw); f = T @ Y; at = np.array([-.55, YS - .12, 0]) - f * d * 1.0; go = sm((t - .28) / .34)
    run = clip(J, 'run', t, at / size, yaw, 1.3); H = T @ rot(X, 48) @ rot(Y, 22); C = T @ rot(X, 30) @ rot(Y, 8); h = np.array([0, 0, .20]); g = lambda v: (at / size + T @ np.array(v)); pose = build(J, at / size + h, H, C, {'L': (g((-.12, .86, .14)), T @ np.array([0, .3, 1]), ('toes', -15)), 'R': (g((.25, .30, .12)), T @ np.array([1, .3, .35]), ('toes', 25))}, {'L': ((-.40, -.16, -.10), (-.2, -1, 0)), 'R': ((.30, -.34, -.28), (.2, -1, 0))}, look=(0, YS + .6, .5)); return blend(J, run, pose, go)
def chaser(J, t, size):
    """a second defender runs in from the other side, and is left behind"""
    y = YS + 3.9 - track([(0, 0), (.8, 2.3), (1.3, 3.3), (2.2, 4.1)])(t)[0]; x = mix(2.1, .98, sm(t / 1.1)); yaw = 180 - 24 + 70 * sm((t - 1.0) / .8); c = CL['jog']; p = clip(J, 'jog', .2 + (YS + 3.9 - y) / size / (c['step'] / (c['n'] / 30)), np.array([x, y, 0]) / size, yaw); return tilt(p, J, 12)
# ---------- 3. the overhead kick. Own directions: y is where he looks (away from the goal), the ball goes the other way
KC = 1.10; KP = np.array([0., -11.5, 0.])   # the moment and the place
K3 = dict(
    hip=track([(0, (0, 0, .87)), (.25, (.02, -.02, .88)), (.45, (0, .0, .84)), (.63, (0, .02, .64)), (.80, (0, .0, .98)), (.95, (0, -.04, 1.24)), (1.10, (0, -.08, 1.33)), (1.25, (0, -.12, 1.23)), (1.45, (0, -.15, .82)), (1.6, (0, -.17, .40))]),
    back=track([(0, -8), (.25, 0), (.45, -6), (.63, -22), (.80, 18), (.95, 62), (1.10, 98), (1.25, 112), (1.45, 104), (1.6, 92)]), chest=track([(0, -16), (.25, -6), (.45, -18), (.63, -42), (.80, 8), (.95, 44), (1.10, 70), (1.25, 84), (1.45, 72), (1.6, 66)]),
    twist=track([(0, 0), (.63, 6), (.80, 12), (.95, 10), (1.10, -14), (1.25, -18), (1.6, -6)]),
    L=track([(0, (-.11, .10, ANK)), (.10, (-.10, .18, ANK)), (.25, (-.08, .46, .34)), (.34, (-.08, .52, .52)), (.50, (-.14, .16, ANK)), (.76, (-.14, .14, ANK)), (.84, (-.13, .12, .24)), (.95, (-.12, .34, .72)), (1.03, (-.08, .52, 1.42)), (1.10, (-.03, .27, 2.04)), (1.18, (-.03, -.10, 2.10)), (1.28, (-.05, -.34, 1.92)), (1.45, (-.08, .20, 1.52)), (1.6, (-.1, .5, 1.0))]),
    R=track([(0, (.12, -.10, ANK)), (.52, (.12, -.10, ANK)), (.64, (.13, -.06, ANK)), (.72, (.14, .02, ANK + .05)), (.84, (.14, .46, .80)), (.95, (.13, .58, 1.52)), (1.03, (.13, .58, 1.62)), (1.10, (.14, .64, 1.28)), (1.25, (.16, .62, .88)), (1.45, (.18, .55, .50)), (1.6, (.18, .6, .2))]),
    toes=track([(0, (0, 0)), (.18, (10, 0)), (.3, (-12, 0)), (.5, (0, 0)), (.78, (0, 20)), (.9, (35, 15)), (1.10, (46, 20)), (1.6, (25, 10))]), air=track([(0, (0, 0)), (.12, (0, 0)), (.22, (1, 0)), (.40, (1, 0)), (.50, (0, 0)), (.70, (0, 0)), (.78, (0, 1)), (.86, (1, 1)), (2, (1, 1))]),
    AL=track([(0, (-.30, .14, -.30)), (.30, (-.44, .02, -.10)), (.63, (-.26, -.34, -.24)), (.80, (-.34, .24, .10)), (.95, (-.48, .06, .10)), (1.10, (-.48, -.12, .02)), (1.25, (-.42, -.26, -.08)), (1.6, (-.34, -.38, -.1))]), AR=track([(0, (.30, .12, -.32)), (.30, (.42, .10, -.14)), (.63, (.26, -.34, -.26)), (.80, (.30, .30, .20)), (.95, (.46, .18, .16)), (1.10, (.50, .0, -.02)), (1.25, (.42, -.24, -.10)), (1.6, (.34, -.38, -.1))]))
def kick_ball(t):   # own directions of the kick
    if t < .25: a = sm(t / .25); return np.array([-.09, mix(.42, .50, a), mix(.11, .30, max(0, (t - .12) / .13) ** 2)])
    b0, b1 = np.array([-.09, .50, .30]), np.array([-.03, .10, 2.13]); T = KC - .25
    if t <= KC: u = t - .25; g = 9.8; v = (b1[2] - b0[2] + g / 2 * T * T) / T; p = mix(b0, b1, u / T); p[2] = b0[2] + v * u - g / 2 * u * u; return p
    u = t - KC; return b1 + np.array([.2, -19.5, 1.2]) * u + np.array([0, 0, -4.0]) * u * u
def kicker(J, t, size):
    g = lambda k: K3[k](t); H = rot(X, g('back')[0]) @ rot(Z, g('twist')[0] * .6); C = rot(X, g('chest')[0]) @ rot(Z, g('twist')[0]); ft = {}; air, toes = g('air'), g('toes')
    for n, s in enumerate('LR'):
        q = -1 if s == 'L' else 1; kn = H @ np.array([q * .22, 1, .15]); flat = rot(Z, -q * 10) @ rot(X, -max(0, toes[n]) * (1 - air[n])); ft[s] = [g(s) / size, kn, flat, air[n], toes[n]]
    ball = kick_ball(min(t, KC)) / size; hands = {s: (g('A' + s), ((-.3 if s == 'L' else .3), -1, -.4)) for s in 'LR'}
    p = build(J, g('hip') / size, H, C, {s: (a, k, f) for s, (a, k, f, _, _) in ft.items()}, hands, look=ball)
    for s, (a, k, f, u, d) in ft.items(): i = N['foot' + s]; p[1][i] = slerp(f, p[1][N['shin' + s]] @ rot(X, -d), sm(u))
    return moved(p, rot(Z, 180), KP / size)
def to_world(v): v = np.asarray(v, float); return KP + np.array([-v[0], -v[1], v[2]])
# ---------- 4. into the net
GOAL4 = np.array([-2.05, 0., 1.95])
def net_ball(t):   # t = 0: the ball crosses the line
    s = np.array([.4, -11.4, 2.1]); u = t / .55 + 1
    if t < .045: p = mix(s, GOAL4, u); p[2] += .35 * math.sin(PI * min(1, max(0, u))); return p
    p = GOAL4 + np.array([-.02, .80 + .50 * (1 - math.exp(-(t - .045) * 14)) * (1 - .7 * sm((t - .3) / .6)), 0]); p[2] = GOAL4[2] - .1 * sm(t / .2) - 4.9 * max(0, t - .32) ** 2; p[2] = max(.12, p[2]); return p
def diver(J, t, size):
    u = sm((t + .50) / .62); T = rot(Z, 180); side = 78 * u; h = np.array([mix(.1, -1.0, u), -.55, mix(.80, 1.12, math.sin(PI * min(1, max(0, (t + .50) / 1.0))) ** .8) - .55 * sm((t - .05) / .5)]); H = rot(Y, -side) @ T; C = rot(Y, -side * 1.05) @ T
    g = lambda v: h / size + H @ np.array(v); far = mix(.55, .80, u); return build(J, h / size, H, C, {'L': (g((-.16, .05, -far)), H @ Y, ('toes', 30)), 'R': (g((.16, .16 * u, -far + .12 * u)), H @ Y, ('toes', 30))}, {'L': (mix(np.array([-.3, .3, -.1]), np.array([-.10, .12, .50]), u), (-1, -.3, .2)), 'R': (mix(np.array([.3, .3, -.1]), np.array([-.04, .14, .50]), u), (1, -.3, .2))}, look=net_ball(t) / size)
# ---------- 5. the knee slide, towards the camera
E0 = np.array([0., -30., 0.])
def slide_at(t): return E0 + np.array([0, -1, 0]) * track([(0, 0), (.4, 1.75), (.9, 3.2), (1.5, 4.0), (2.2, 4.25), (3.2, 4.3)])(t)[0]
def glider(J, t, size):
    at = slide_at(t) / size; T = rot(Z, 180); up = sm((t - .05) / .5); b = track([(0, 8), (.5, 17), (1.2, 10), (2.0, 3), (3.2, 2)])(t)[0]; breathe = 1.5 * math.sin(t * 5); g = lambda v: at + T @ (np.array(v) / size); sway = 2.5 * math.sin(t * 2.3)
    arm = lambda q: (np.array([mix(.34, .46, up) * q, mix(-.05, .03, up), mix(-.15, .24 + .04 * math.sin(t * 6 + q), up)]), (q * .1, -1, -.5)); pulls = sm((t - 1.25) / .35)
    hands = {s: (mix(arm(q)[0], np.array([q * .33, .16, .20 + .05 * math.sin(t * 11)]), pulls), mix(np.array(arm(q)[1]), np.array([q * .9, -.5, -.6]), pulls)) for s, q in (('L', -1), ('R', 1))}
    return build(J, g((0, 0, .50)), T @ rot(X, b * .7), T @ rot(X, b + breathe) @ rot(Z, sway), {'L': (g((-.20, -.34, .10)), T @ np.array([-.28, 1, -.5]), ('toes', 62)), 'R': (g((.20, -.36, .10)), T @ np.array([.28, 1, -.5]), ('toes', 62))}, hands, headR=T @ rot(X, b + 6 - 8 * pulls) @ rot(Z, sway * 2))
# ---------- the five shots: match time of every picture (24 a second), and who is in them
def times(a, speed, n):
    T = [a]
    for i in range(n - 1): T.append(T[-1] + speed(i) / 24)
    return T
SHOTS = {
 'run': dict(t=times(0, lambda i: 1, 42)),
 'spin': dict(t=times(.10, lambda i: mix(1, .55, sm((i - 8) / 6)) + .45 * sm((i - 34) / 8), 50)),
 'kick': dict(t=times(.08, lambda i: mix(mix(.95, .055, sm((i - 20) / 7)), .42, sm((i - 62) / 3)), 77)),
 'net': dict(t=times(-.20, lambda i: mix(.62, .30, sm((i - 8) / 5)), 30)),
 'joy': dict(t=times(0, lambda i: mix(.9, .72, sm((i - 10) / 10)), 62))}
def people(shot, J, size, t):
    """J and size by name; returns [(name, pose)]"""
    f = {'run': [('hero', lambda j, z: runner(j, t, z))], 'spin': [('hero', lambda j, z: spinner(j, t, z)), ('defender', lambda j, z: slider(j, t, z)), ('defender2', lambda j, z: chaser(j, t, z))], 'kick': [('hero', lambda j, z: kicker(j, t, z))], 'net': [('keeper', lambda j, z: diver(j, t, z))], 'joy': [('hero', lambda j, z: glider(j, t, z))]}[shot]
    return [(n, person(J[n], g(J[n], size[n]), size[n])) for n, g in f]
def ball(shot, t):
    if shot == 'run': return np.array([-.08 + .05 * math.sin(t * 6), -58 + V1 * t + dribble(t), .11])
    if shot == 'spin': return spin_ball(t)
    if shot == 'kick': return to_world(kick_ball(t))
    if shot == 'net': return net_ball(t)
    return None
