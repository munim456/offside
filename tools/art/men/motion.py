import sys; sys.path.insert(0, '/root/m')
from mh import NAMES, PARENT
import numpy as np, json, glob
B = dict(hips='Hips', spine='LowerBack', chest='Spine1', neck='Neck', head='Head', **{a + s: b + 'Arm' * 0 for s, S in (('L', 'Left'), ('R', 'Right')) for a, b in (('clav', S + 'Shoulder'), ('arm', S + 'Arm'), ('fore', S + 'ForeArm'), ('hand', S + 'Hand'), ('thigh', S + 'UpLeg'), ('shin', S + 'Leg'), ('foot', S + 'Foot'))})
NEXT = dict(clav='Arm', arm='ForeArm', fore='Hand', thigh='Leg', shin='Foot', foot='ToeBase'); M = np.array([[-1, 0, 0], [0, 0, 1], [0, 1, 0]], float)
def rot(ax, d):
    a = np.radians(d); c, s = np.cos(a), np.sin(a); o, z = np.ones_like(a), np.zeros_like(a)
    m = dict(X=[[o, z, z], [z, c, -s], [z, s, c]], Y=[[c, z, s], [z, o, z], [-s, z, c]], Z=[[c, -s, z], [s, c, z], [z, z, o]])[ax]; return np.moveaxis(np.array(m), [0, 1], [-2, -1])
def bvh(p):
    J, st, off, par, ch, n = [], [], {}, {}, {}, 0; L = open(p).read().split('\n'); i = 0
    while not L[i].startswith('MOTION'):
        s = L[i].split()
        if s and s[0] in ('ROOT', 'JOINT'): J.append(s[1]); par[s[1]] = st[-1] if st else None; cur = s[1]
        elif s and s[0] == 'End': cur = None
        elif s and s[0] == '{': st.append(cur)
        elif s and s[0] == '}': st.pop()
        elif s and s[0] == 'OFFSET' and cur: off[cur] = np.array(s[1:4], float)
        elif s and s[0] == 'CHANNELS': ch[cur] = (n, s[2:]); n += int(s[1])
        i += 1
    A = np.array([l.split() for l in L[i + 3:] if l.strip()], float)[::4]; W, P = {}, {}
    for j in J:
        k, c = ch[j]; R = np.eye(3)[None].repeat(len(A), 0)
        for q, a in enumerate(c):
            if 'rot' in a: R = R @ rot(a[0], A[:, k + q])
        if par[j] is None: W[j] = R; P[j] = A[:, k:k + 3]
        else: W[j] = W[par[j]] @ R; P[j] = P[par[j]] + np.einsum('nij,j->ni', W[par[j]], off[j])
    return W, P, off
def align(a, b):
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c)
def quat(R):
    """rotation matrices to x, y, z, w"""
    m = R; t = np.stack([1 + m[..., 0, 0] - m[..., 1, 1] - m[..., 2, 2], 1 - m[..., 0, 0] + m[..., 1, 1] - m[..., 2, 2], 1 - m[..., 0, 0] - m[..., 1, 1] + m[..., 2, 2], 1 + m[..., 0, 0] + m[..., 1, 1] + m[..., 2, 2]], -1); k = t.argmax(-1); q = np.zeros(m.shape[:-2] + (4,))
    a = [[None, (0, 1), (0, 2), (2, 1)], [(0, 1), None, (1, 2), (0, 2)], [(0, 2), (1, 2), None, (1, 0)]]
    for K in range(4):
        s = k == K; n = m[s]; d = 2 * np.sqrt(np.maximum(t[s][:, K], 1e-9))
        c = [np.stack([d / 4, (n[:, 0, 1] + n[:, 1, 0]) / d, (n[:, 0, 2] + n[:, 2, 0]) / d, (n[:, 2, 1] - n[:, 1, 2]) / d], -1), np.stack([(n[:, 0, 1] + n[:, 1, 0]) / d, d / 4, (n[:, 1, 2] + n[:, 2, 1]) / d, (n[:, 0, 2] - n[:, 2, 0]) / d], -1), np.stack([(n[:, 0, 2] + n[:, 2, 0]) / d, (n[:, 1, 2] + n[:, 2, 1]) / d, d / 4, (n[:, 1, 0] - n[:, 0, 1]) / d], -1), np.stack([(n[:, 2, 1] - n[:, 1, 2]) / d, (n[:, 0, 2] - n[:, 2, 0]) / d, (n[:, 1, 0] - n[:, 0, 1]) / d, d / 4], -1)][K]; q[s] = c
    return q / np.linalg.norm(q, axis=-1, keepdims=True)
REST = np.array(json.load(open('/root/m/out/men.json'))['looks']['b']['joints']); rj = dict(zip(NAMES, REST)); TOE = np.array([0, 1, -.42])
def clip(p):
    """30 frames a second: local rotations for our 19 bones, and where the hips are (metres, for a leg as long as ours)"""
    W, P, off = bvh(p); G = {}
    for n in NAMES:
        s = n[-1] if n[-1] in 'LR' else ''; b = n[:-1] if s else n; A = np.eye(3)
        if b in NEXT:
            S = {'L': 'Left', 'R': 'Right'}[s]; to = off[S + NEXT[b]]; nx = dict(clav='arm', arm='fore', fore='hand', thigh='shin', shin='foot').get(b); mine = rj[nx + s] - rj[n] if nx else TOE; A = align(mine, M @ to)
        if b == 'hand': A = align(rj[n] - rj['fore' + s], M @ off[{'L': 'Left', 'R': 'Right'}[s] + 'Hand'])
        if b == 'clav': A = np.eye(3)
        G[n] = np.einsum('ij,njk,kl->nil', M, W[B[n]], M.T) @ A
    leg = np.linalg.norm(off['LeftLeg']) + np.linalg.norm(off['LeftFoot']); mine = np.linalg.norm(rj['shinL'] - rj['thighL']) + np.linalg.norm(rj['footL'] - rj['shinL']); k = mine / leg
    return G, {a: (M @ v.T).T * k for a, v in P.items()}
def fk(G):
    """joint places from the turned bones, from the hips"""
    P = {'hips': np.zeros((len(G['hips']), 3))}
    for n, a in zip(NAMES[1:], PARENT[1:]): q = NAMES[a]; P[n] = P[q] + np.einsum('nij,j->ni', G[q], rj[n] - rj[q])
    for s in 'LR': P['toe' + s] = P['foot' + s] + np.einsum('nij,j->ni', G['foot' + s], np.array([0, .13, -rj['foot' + s][2] + .02])); P['heel' + s] = P['foot' + s] + np.einsum('nij,j->ni', G['foot' + s], np.array([0, -.06, -rj['foot' + s][2] + .02]))
    return P
if __name__ == '__main__':
    for f in sorted(glob.glob('/home/user/una-dinosauria/cmu-mocap/data/*/*.bvh')):
        if any(q in f for q in ('13_29', '49_02')): continue
        G, P = clip(f); h = P['Hips']; v = np.linalg.norm(np.diff(h[:, :2], axis=0), axis=1) * 30; F = fk(G); r = np.linalg.norm(np.diff(F['toeR'] + h, axis=0), axis=1) * 30; l = np.linalg.norm(np.diff(F['toeL'] + h, axis=0), axis=1) * 30
        print(f[-9:-4], len(h), 'v', v[2::10].round(1)[:26], 'kick R', r[2:].max().round(1), r[2:].argmax() + 2, 'L', l[2:].max().round(1), l[2:].argmax() + 2)
