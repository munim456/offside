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
def frame(d, h): d = U(d); h = U(np.asarray(h, float) - d * np.dot(h, d)); return np.stack([d, h, np.cross(d, h)], 1)
def wrists(J, pose, k=1.0):
    """turns the hands as people hold them: in line with the forearm, palms towards the body, or down when the arms are spread"""
    h, W = pose; W = list(W); p = chain(J, h, W); C = W[2]
    for s, q in (('L', -1), ('R', 1)):
        e, f = N['fore' + s], N['hand' + s]; d = U(p[f] - p[e]); m = C @ np.array([-q, 0, 0]); a = min(1, abs(d @ m)) ** 2; palm = m * (1 - a) + C @ np.array([-q * .1, .55, -.8]) * (a + .12)
        R = frame(d, palm) @ frame(np.array([q * .048, .087, -.053]), np.array([-q * .75, 0, -.66])).T; rel = W[e].T @ R; ld = U(J[f] - J[e]); tw = math.degrees(2 * math.atan2(np.array([rel[2, 1] - rel[1, 2], rel[0, 2] - rel[2, 0], rel[1, 0] - rel[0, 1]]) @ ld, 1 + np.trace(rel))); tw = (tw + 180) % 360 - 180
        W[f] = slerp(W[f], R, k); W[e] = W[e] @ rot(ld, tw * .5 * k)
    return h, W
# ---------- 1. the run: an easy dribble towards the camera at the speed the runner was recorded at. The left foot touches the ball once in every stride;
# the ball rolls on in a straight line and slows down until the next touch. A boot that stands on the grass stays exactly where it is
V1 = 3.5; WEAVE = .20; PH = .615   # PH: the part of the stride in which the left foot meets the ball
STAND = dict(R=(.16, .50), L=(.66, 1.0)); SOLE = .035   # when each boot stands; the recorded runner sinks this much into the grass
def stride(size): return CL['run']['step'] * size / V1
def lane(t): return WEAVE * math.sin(PI * (t + .3) / 1.9)
RUNJ = {}
def gaze(pose, J, look, k):
    """turns the head part of the way towards a place"""
    h, W = pose; W = list(W); p = chain(J, h, W); d = U(np.asarray(look, float) - p[4] - W[4] @ Z * .08); x = U(np.cross(d, Z)); G = np.stack([x, d, np.cross(x, d)], 1); C = W[2]; F = slerp(W[4], G, k); W[3] = slerp(C, F, .45); W[4] = F; return h, W
def free(t):
    """the recorded run along the lane, before the boots are held to the grass"""
    J, size = RUNJ['J'], RUNJ['z']; c = CL['run']; x = lane(t); vx = (lane(t + .01) - lane(t - .01)) / .02; ax = (lane(t + .04) + lane(t - .04) - 2 * x) / .0016; yaw = -math.degrees(math.atan2(vx, V1))
    pose = clip(J, 'run', t, np.array([x, -58 + V1 * t, 0]) / size, yaw, c['n'] / 30 / stride(size)); h, W = tilt((pose[0], out(pose[1], yaw, 14)), J, 5); R = rot(Y, math.degrees(math.atan2(ax, 9.8)) * .6); low = np.array([h[0], h[1], 0]); return low + R @ (h - low) + (0, 0, SOLE / size), [R @ w for w in W]   # leans into the curve, from the feet up
TIP = lambda J, s: np.array([0, .15, -J[N['foot' + s]][2] + .004])
HOLD = {}
def legs(t):
    """the run with the boots held: the toes of a standing boot do not slide, turn or sink"""
    J, size = RUNJ['J'], RUNJ['z']; T = stride(size); h, W = free(t); W = list(W); p = chain(J, h, W)
    for s in 'LR':
        a, b = STAND[s]; i = N['foot' + s]; k = math.floor((t / T - a + .12)); u = t / T - k; on = sm((u - a + .10) / .10) * (1 - sm((u - b) / .12)); tip = p[i] + W[i] @ TIP(J, s); want = tip.copy()
        if on > 0:
            if (s, k) not in HOLD: q = free((k + (a + b) / 2 + .02) * T); HOLD[s, k] = chain(J, *q)[i] + q[1][i] @ TIP(J, s)
            want = mix(tip, HOLD[s, k] * (1, 1, 0), on)
        want[2] = max(want[2], .0); d = want - tip
        if np.linalg.norm(d) > 1e-5: foot = W[i].copy(); kn = W[N['shin' + s]] @ Y; limb(J, W, p, 'thigh' + s, 'shin' + s, 'foot' + s, p[i] + d, kn, Y); W[i] = foot
    return h, W
def runner(J, t, size):
    RUNJ['J'], RUNJ['z'] = J, size; return gaze(legs(t), J, np.array([lane(t + .5) * .8, -58 + V1 * t + 4.2, .55]) / size, .5)
TOUCH = {}
def touch(k):
    """where the ball is when the left foot meets it in stride number k"""
    if k not in TOUCH: J, size = RUNJ['J'], RUNJ['z']; t = (k + PH) * stride(size); h, W = legs(t); i = N['footL']; f = W[i] @ Y; f = U(f * (1, 1, 0)); a = (chain(J, h, W)[i] + W[i] @ TIP(J, 'L')) * size; TOUCH[k] = (t, np.array([a[0], a[1], 0]) + f * .11 + np.array([.02, 0, .11]))
    return TOUCH[k]
def run_ball(t):
    k = math.floor(t / stride(RUNJ['z']) - PH); (t0, a), (t1, b) = touch(k), touch(k + 1); u = (t - t0) / (t1 - t0); p = a + (b - a) * u; p[1] += .20 * 4 * u * (1 - u); return p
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
# ---------- the four shots: match time of every picture (24 a second), and who is in them
def times(a, speed, n):
    T = [a]
    for i in range(n - 1): T.append(T[-1] + speed(i) / 24)
    return T
SHOTS = {
 'run': dict(t=times(0, lambda i: 1, 84)),
 'kick': dict(t=times(.08, lambda i: mix(mix(.95, .055, sm((i - 20) / 7)), .42, sm((i - 62) / 3)), 77)),
 'net': dict(t=times(-.20, lambda i: mix(.62, .30, sm((i - 8) / 5)), 30)),
 'joy': dict(t=times(0, lambda i: mix(.9, .72, sm((i - 10) / 10)), 62))}
def people(shot, J, size, t):
    """J and size by name; returns [(name, pose)]"""
    f = {'run': [('hero', lambda j, z: runner(j, t, z))], 'kick': [('hero', lambda j, z: kicker(j, t, z))], 'net': [('keeper', lambda j, z: diver(j, t, z))], 'joy': [('hero', lambda j, z: glider(j, t, z))]}[shot]
    return [(n, person(J[n], wrists(J[n], g(J[n], size[n])), size[n])) for n, g in f]
def ball(shot, t):
    if shot == 'run': return run_ball(t)
    if shot == 'kick': return to_world(kick_ball(t))
    if shot == 'net': return net_ball(t)
    return None
