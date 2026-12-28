"""python clips.py -> out/moves.json + out/moves.raw : short recorded movements, 30 a second, for the 19 bones of men.json"""
from motion import *
C = '/home/user/una-dinosauria/cmu-mocap/data/'
SRC = dict(run=('009/09_01', 6, 34, 'loop'), jog=('016/16_35', 4, 39, 'loop'), sprint=('016/16_55', 20, 45, 'loop'), walk=('035/35_01', 10, 80, 'loop'), idle=('040/40_10', 12, 190, 'still'), wait=('137/137_28', 4, 90, 'still'),
           kick=('011/11_01', 78, 132, 'hit'), strike=('010/10_06', 78, 134, 'hit'), tap=('010/10_05', 50, 104, 'hit'))
def yaw(a): c, s = np.cos(a), np.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
head, blob = {}, b''
for name, (f, a, b, kind) in SRC.items():
    G, P = clip(C + f + '.bvh'); h = P['Hips']; F = fk(G); info = {}
    ground = np.percentile(np.minimum.reduce([(F[k] + h)[a:b, 2] for k in ('toeL', 'toeR', 'heelL', 'heelR')]), 6 if kind != 'still' else 40)
    X = np.stack([G[n] for n in NAMES], 1); feat = np.concatenate([F[k] for k in ('toeL', 'toeR', 'handL', 'handR', 'shinL', 'shinR')], 1); vel = np.gradient(feat, axis=0) * 5; feat = np.hstack([feat, vel])
    if kind == 'hit': sp = np.linalg.norm(np.gradient(F['toeR'] + h, axis=0), axis=1); hit = a + sp[a:b].argmax(); go = h[hit] - h[hit - 12]; turn = np.arctan2(-go[0], go[1]); info['hit'] = int(hit - a); aim = np.gradient(F['toeR'] + h, axis=0)[hit]; turn = np.arctan2(-aim[0], aim[1]); info['ball'] = None
    elif kind == 'loop': go = h[b - 1] - h[a]; turn = np.arctan2(-go[0], go[1])
    else: q = G['hips'][a:b, :, 1].mean(0); turn = np.arctan2(-q[0], q[1])
    U = yaw(-turn); X = np.einsum('ij,nbjk->nbik', U, X); h = (h - h[a if kind != 'hit' else hit]) @ U.T + [0, 0, 1] * h[a if kind != 'hit' else hit][2:]; h[:, 2] -= ground
    if kind == 'hit': info['ball'] = (np.einsum('ij,j->i', U, F['toeR'][hit]) + h[hit]).round(3).tolist()
    if kind != 'hit':
        lo = 12 if kind == 'loop' else (b - a) // 2; best = min(((np.linalg.norm(feat[i] - feat[i + T]) + (0 if kind == 'loop' else -T * .002 + 6 * np.linalg.norm((h[i + T] - h[i])[:2])), i, T) for i in range(a, b) for T in range(lo, b - i)), key=lambda q: q[0]); e, a, T = best
        go = (h[a + T] - h[a]); info.update(step=round(float(np.linalg.norm(go[:2])), 3), gap=round(float(e), 3)); n = max(3, min(T // 4, 20)); Y, H = X[a:a + T].copy(), h[a:a + T] - h[a] * [1, 1, 0] - np.arange(T)[:, None] / T * go
        for i in range(n):   # the last frames lean towards the frames before the first, so the loop has no jump
            k = T - n + i; s = a - n + i
            if s < 0: continue
            w = (i + 1) / (n + 1); Y[k] = Y[k] * (1 - w) + X[s] * w; H[k] = H[k] * (1 - w) + (h[s] - h[a] * [1, 1, 0] + (n - i) / T * go) * w
        u, _, v = np.linalg.svd(Y); X, h = u @ v, H
    else: X, h = X[a:b], h[a:b]
    L = X.copy()
    for i, p in enumerate(PARENT):
        if p >= 0: L[:, i] = np.swapaxes(X[:, p], -1, -2) @ X[:, i]
    q = quat(L); head[name] = dict(n=len(q), at=len(blob), **info); blob += np.round(q * 32767).astype('<i2').tobytes() + np.round(h * 8192).clip(-32767, 32767).astype('<i2').tobytes(); blob += b'\0' * (-len(blob) % 4); print(name, head[name], 'hip', h[:, 2].min().round(2), h[:, 2].max().round(2))
json.dump(head, open('/root/m/out/moves.json', 'w')); open('/root/m/out/moves.raw', 'wb').write(blob); print(len(blob))
