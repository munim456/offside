"""Stands people in a scene. A person is told where the hips, hands and feet are and what to look at; the joints follow (two-bone reach).
World space: x right, y towards the goal, z up, metres. Angles in degrees."""
import numpy as np
from people import *
U = lambda v: np.asarray(v, float) / max(np.linalg.norm(v), 1e-9)
def ax(a, d): a = U(a); r = np.radians(d); K = np.array([[0, -a[2], a[1]], [a[2], 0, -a[0]], [-a[1], a[0], 0]]); return np.eye(3) + np.sin(r) * K + (1 - np.cos(r)) * K @ K
X, Y, Z = np.eye(3)
def frame(d, h): d = U(d); h = U(np.asarray(h, float) - d * np.dot(h, d)); return np.stack([d, h, np.cross(d, h)], 1)
def reach(a, t, l1, l2, hint):
    """the middle joint (elbow or knee), and the end if the target is too far"""
    d = t - a; n = np.linalg.norm(d); m = min(max(n, abs(l1 - l2) + .02), (l1 + l2) * .995); d = d / max(n, 1e-9); c = (l1 * l1 + m * m - l2 * l2) / (2 * l1 * m); s = np.sqrt(max(0, 1 - c * c)); h = U(np.asarray(hint, float) - d * np.dot(hint, d)); return a + d * l1 * c + h * l1 * s, a + d * m
def joints_of(look):
    _, I = parts(look, True); return I['J']
def _stand(J, at, yaw=0, hip=.95, lean=0, side=0, twist=0, bow=0, look=None, tilt=0, hands={}, feet={}, elbow={}, knee={}, wrist={}, shrug=0, size=1.0):
    """yaw: which way the hips face (0 is towards the goal, turning left). lean, side, twist: of the whole trunk; bow: extra bend of the back
    hands / feet: {'L': (x, y, z)} in the world. elbow / knee: which way they point. wrist: (direction of the fingers, direction of the palm)"""
    n = dict(zip(NAMES, range(19))); J = np.asarray(J); Rw = [np.eye(3)] * 19; P = np.zeros((19, 3)); yawm = ax(Z, yaw); H = yawm @ ax(Y, side * .3) @ ax(X, -lean * .45); Rw[0] = H; P[0] = (at[0], at[1], hip)
    def put(k, R): q = PARENT[k]; Rw[k] = R; P[k] = P[q] + Rw[q] @ (J[k] - J[q])
    put(1, yawm @ ax(Z, twist * .4) @ ax(Y, side * .65) @ ax(X, -lean * .8 - bow * .4)); C = yawm @ ax(Z, twist) @ ax(Y, side) @ ax(X, -lean - bow); put(2, C)
    put(3, C); E = P[3] + C @ (J[4] - J[3])
    if look is not None:
        d = U(np.asarray(look, float) - E - Z * .09); F = np.stack([U(np.cross(d, Z)), d, np.cross(U(np.cross(d, Z)), d)], 1) @ ax(Y, tilt)
        ang = np.degrees(np.arccos(np.clip((np.trace(C.T @ F) - 1) / 2, -1, 1)))
        if ang > 75: v = np.array([(C.T @ F)[2, 1] - (C.T @ F)[1, 2], (C.T @ F)[0, 2] - (C.T @ F)[2, 0], (C.T @ F)[1, 0] - (C.T @ F)[0, 1]]); F = C @ ax(v, 75); print('head turned as far as it goes', round(ang))
    else: F = C @ ax(Y, tilt)
    M_ = C.T @ F; a = np.arccos(np.clip((np.trace(M_) - 1) / 2, -1, 1)); v = np.array([M_[2, 1] - M_[1, 2], M_[0, 2] - M_[2, 0], M_[1, 0] - M_[0, 1]]); put(3, C @ (ax(v, np.degrees(a) * .45) if a > 1e-3 else np.eye(3))); put(4, F)
    for s, q in (('L', -1), ('R', 1)):
        c, u, f, h = (n[k + s] for k in ('clav', 'arm', 'fore', 'hand')); t = np.asarray(hands[s], float) if s in hands else P[2] + C @ (J[u] - J[2]) + np.array([0, 0, -.49]) + yawm @ np.array([q * .07, .05, 0])
        put(c, C); up = np.clip((t[2] - (P[c] + C @ (J[u] - J[c]))[2]) / .5, -.3, 1); put(c, C @ ax(Y, -q * (up * 16 + shrug))); put(u, C); l1, l2 = np.linalg.norm(J[f] - J[u]), np.linalg.norm(J[h] - J[f]); hint = elbow.get(s) if s in elbow else C @ np.array([q * .5, -.6, -.6])
        e, t = reach(P[u], t, l1, l2, hint); h0 = np.cross(J[f] - J[u], J[h] - J[f]); fr = frame(J[f] - J[u], h0); bend_ = U(np.cross(e - P[u], t - e)) if np.linalg.norm(np.cross(U(e - P[u]), U(t - e))) > .03 else U(np.cross(-np.asarray(hint, float), e - P[u])) * -1
        Ru = frame(e - P[u], bend_) @ fr.T; put(u, Ru); g0 = frame(J[h] - J[f], h0); Rf = frame(t - e, bend_) @ g0.T; put(f, Rf); put(h, Rf)
        if s not in hands: wrist = {**wrist, s: (yawm @ np.array([-q * .06, .16, -1]), yawm @ np.array([-q, .1, 0]))}
        if s in wrist:   # the hand: fingers along d, palm facing p. half of the twist goes to the forearm
            d, p = wrist[s]; tip = np.array([q * .3, .76, -.57]); palm0 = np.array([-q * .8, -.085, -.53]); Rh = frame(d, p) @ frame(tip, palm0).T; rel = Rf.T @ Rh; ld = U(J[h] - J[f]); w4 = np.array([rel[2, 1] - rel[1, 2], rel[0, 2] - rel[2, 0], rel[1, 0] - rel[0, 1]]) @ ld; tw = np.degrees(2 * np.arctan2(w4, 1 + np.trace(rel))); tw = (tw + 180) % 360 - 180; Rf = Rf @ ax(ld, tw * .55); put(f, Rf); put(h, Rh)
        u, f, h = (n[k + s] for k in ('thigh', 'shin', 'foot')); put(u, H); l1, l2 = np.linalg.norm(J[f] - J[u]), np.linalg.norm(J[h] - J[f]); ft = feet.get(s, (at[0] + (yawm @ X)[0] * q * .12, at[1] + (yawm @ X)[1] * q * .12, 0)); fy = ft[3] if len(ft) > 3 else yaw - q * 8; pitch = ft[4] if len(ft) > 4 else 0
        Rt = ax(Z, fy) @ ax(X, pitch); t = np.array(ft[:3], float) + Z * J[h][2]; t += (Rt - np.eye(3)) @ (J[h] - np.array([J[h][0], J[h][1] + .12, 0])) if pitch else 0; k, t = reach(P[u], t, l1, l2, knee.get(s, ax(Z, fy) @ Y)); hx = lambda a, b: U(np.cross(a, b))
        side0 = X; Rs = frame(k - P[u], (lambda b: b if b @ (ax(Z, fy) @ X) > 0 else -b)(hx(k - P[u], t - k)) if np.linalg.norm(np.cross(U(k - P[u]), U(t - k))) > .02 else ax(Z, fy) @ X); put(u, Rs @ frame(J[f] - J[u], side0).T); ks = Rs[:, 1]; put(f, frame(t - k, ks) @ frame(J[h] - J[f], side0).T); put(h, Rt)
    return dict(R=[r.tolist() for r in Rw], p=P.tolist(), at=(0, 0), turn=0, roll=0, z=0, size=1.0)
def stand(J, at, size=1.0, **o):
    """the same for a taller or shorter person: everything is worked out at normal size"""
    q = lambda v: tuple(c / size for c in v[:3]) + tuple(v[3:]); o = {k: {a: q(b) for a, b in v.items()} if k in ('hands', 'feet') else q(v) if k == 'look' and v is not None else v / size if k == 'hip' else v for k, v in o.items()}
    r = _stand(J, q((*at, 0))[:2], **o); r['size'] = size; return r

def grab(P, J, side, target, k, hint, look=None):
    """moves one hand of a running player towards a place in the world, k of the way (0 to 1), and turns the head. P is one moment of act.json with 'R'"""
    n = dict(zip(NAMES, range(19))); J = np.asarray(J); R = np.array(P['R']); p = np.array(P['p']); T = ax(Z, np.degrees(P['turn'])); loc = lambda w: T.T @ (np.asarray(w, float) - np.array([*P['at'], P['z']])) / P['size']; hint = T.T @ np.asarray(hint, float)
    u, f, h = (n[a + side] for a in ('arm', 'fore', 'hand')); old = p[h]; t = old + (loc(target) - old) * k; l1, l2 = np.linalg.norm(J[f] - J[u]), np.linalg.norm(J[h] - J[f]); e0 = p[f] - p[u]; hi = U(hint) * k + U(e0) * (1 - k)
    e, t = reach(p[u], t, l1, l2, hi); h0 = np.cross(J[f] - J[u], J[h] - J[f]); c = np.cross(U(e - p[u]), U(t - e)); b = U(c) if np.linalg.norm(c) > .03 else R[f] @ U(h0); R[u] = frame(e - p[u], b) @ frame(J[f] - J[u], h0).T; R[f] = frame(t - e, b) @ frame(J[h] - J[f], h0).T; R[h] = R[f]; p[f], p[h] = e, t
    P = dict(P, R=R.tolist(), p=p.tolist()); return gaze(P, J, look, k) if look is not None else P
def gaze(P, J, look, k):
    R = np.array(P['R']); T = ax(Z, np.degrees(P['turn'])); l = T.T @ (np.asarray(look, float) - np.array([*P['at'], P['z']])) / P['size']; d = U(l - np.array(P['p'])[4] - Z * .09); F = np.stack([U(np.cross(d, Z)), d, np.cross(U(np.cross(d, Z)), d)], 1); M_ = R[4].T @ F; a = np.arccos(np.clip((np.trace(M_) - 1) / 2, -1, 1)); v = np.array([M_[2, 1] - M_[1, 2], M_[0, 2] - M_[2, 0], M_[1, 0] - M_[0, 1]])
    if a > 1e-3: R[4] = R[4] @ ax(v, min(np.degrees(a) * k, 62))
    return dict(P, R=R.tolist())
