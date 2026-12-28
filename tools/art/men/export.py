"""python export.py  -> out/men.bin (three looks, geometry + skin weights) and out/man-<look>.webp, out/cloth.webp"""
from people import *
from PIL import Image
import json, struct
N = 1024
R = {  # source picture, source rectangle (left, top, width, height in fractions), place in the atlas (pixels)
 'face': ('skin', (.637, .18, .363, .675), (0, 0, 420, 780)), 'arms': ('skin', (0, .02, .76, .245), (424, 762, 380, 124)), 'legs': ('skin', (.11, .57, .54, .30), (0, 784, 240, 138)),
 'hands': ('skin', (.355, .795, .58, .2), (424, 890, 380, 134)), 'ears': ('skin', (0, .355, .16, .105), (810, 762, 100, 64)), 'mouth': ('skin', (.25, .635, .19, .2), (810, 830, 60, 60)),
 'socks': ('skin', (.02, .70, .63, .26), (0, 926, 400, 96)), 'cloth': ('suit', (0, 0, .94, .71), (424, 0, 600, 453)), 'boots': ('boot', (0, 0, 1, 1), (728, 458, 200, 200)),
 'hair': ('hair', (0, 0, 1, 1), (424, 458, 300, 300)), 'eyes': ('eyes', (0, 0, 1, 1), (932, 458, 88, 88)), 'brows': ('brow', (0, .3, 1, .5), (932, 550, 88, 44))}
Z = dict(face=0, ears=0, mouth=0, arms=1, hands=2, legs=3, shirt=4, shorts=5, socks=6, boots=7, hair=8, eyes=9, brows=10)
def where(part, u, v):
    if part in ('shirt', 'shorts'): return 'cloth'
    if part != 'skin': return part
    for k in ('ears', 'mouth', 'face', 'hands', 'legs', 'arms'):
        _, (x, y, w, h), _ = R[k]
        if x <= u <= x + w and y <= v <= y + h: return k
    return 'legs' if v > .5 else 'arms'
def put(k, u, v):
    _, (x, y, w, h), (X, Y, W, H) = R[k]; return X + min(max((u - x) / w, 0), 1) * W, Y + min(max((v - y) / h, 0), 1) * H
def raster(tris, buf):
    for (a, b, c), q in tris:
        x0, x1 = int(max(min(a[0], b[0], c[0]) - 1, 0)), int(min(max(a[0], b[0], c[0]) + 2, N)); y0, y1 = int(max(min(a[1], b[1], c[1]) - 1, 0)), int(min(max(a[1], b[1], c[1]) + 2, N))
        d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1])
        if abs(d) < 1e-9 or x1 <= x0 or y1 <= y0: continue
        X, Y = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5); l = ((b[1] - c[1]) * (X - c[0]) + (c[0] - b[0]) * (Y - c[1])) / d; m = ((c[1] - a[1]) * (X - c[0]) + (a[0] - c[0]) * (Y - c[1])) / d; n = 1 - l - m
        ok = (l > -.35) & (m > -.35) & (n > -.35) & (np.maximum(np.maximum(-l, -m), -n) * abs(d) ** .5 < 1.6)
        if ok.any(): buf[y0:y1, x0:x1][ok] = (l[ok][:, None] * q[0] + m[ok][:, None] * q[1] + n[ok][:, None] * q[2])
def step(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
TINT = dict(a=(1.12, 1.08, 1.05), b=(.93, .85, .79), c=(.74, .60, .50)); head = dict(names=NAMES, parent=PARENT, looks={}); blob = b''; LOW = {'skin': .2, 'shirt': .3, 'boots': .22, 'socks': .3, 'hair': .5}
def main():
    global blob
    for look, L in LOOKS.items():
        bpy.ops.wm.read_factory_settings(use_empty=True); O, I = dress(look, {}, LOW | ({'hair': .3} if look == 'c' else {})); j = I['j']; pos, nor, uv, wi, ww, zo, ix, seen, tris = [], [], [], [], [], [], [], {}, []
        for part, o in O.items():
            m = o.data; U = m.uv_layers[0].data; cn = m.corner_normals; W = np.zeros((len(m.vertices), len(NAMES))); m.calc_loop_triangles()
            for v in m.vertices:
                for g in v.groups: W[v.index, g.group] = g.weight
            for t in m.loop_triangles:
                q = [(U[l].uv[0], 1 - U[l].uv[1]) for l in t.loops]; k = where(part, sum(a for a, _ in q) / 3, sum(b for _, b in q) / 3); z = Z[part if k == 'cloth' else k]; tri, uu, pp = [], [], []
                for l, vi, (u, v) in zip(t.loops, t.vertices, q):
                    x, y = put(k, u, v); c = m.vertices[vi].co; key = (part, vi, round(x * 4), round(y * 4))
                    if key not in seen:
                        seen[key] = len(pos); pos.append(c[:]); nor.append(cn[l].vector[:]); uv.append((x / N, y / N)); zo.append(z); r = np.argsort(-W[vi])[:4]; w = W[vi][r]; w = w / max(w.sum(), 1e-6); b = np.round(w * 255).astype(int); b[0] += 255 - b.sum(); wi.append(r); ww.append(b)
                    tri.append(seen[key]); uu.append((x, y)); pp.append(np.array([*c, z], float))
                ix += tri; tris.append((uu, pp))
        P = np.full((N, N, 4), np.nan, np.float32); raster(tris, P); art = Image.new('RGB', (N, N), (128, 128, 128)); al = np.full((N, N), 255, np.uint8)
        src = dict(skin='skins/textures/' + L['skin'] + '.png', suit='clothes/male_casualsuit06/male_casualsuit06_ao.png', eyes='eyes/materials/brown_eye.png', brow='eyebrows/eyebrow001/eyebrow001.png'); 
        if L['hair']: src['hair'] = f"hair/{L['hair']}/{L['hair']}_diffuse.png"
        for k, (s, (x, y, w, h), (X, Y, W_, H)) in R.items():
            if s not in src: continue
            im = Image.open(D + src[s]).convert('RGBA'); a, b = im.size; im = im.crop((int(x * a), int(y * b), int((x + w) * a), int((y + h) * b))).resize((W_, H), Image.LANCZOS)
            if k == 'socks': im = Image.new('RGBA', im.size, (235, 235, 235, 255))
            art.paste(im.convert('RGB'), (X, Y))
            if k in ('hair', 'brows'): al[Y:Y + H, X:X + W_] = np.minimum(np.array(im)[:, :, 3].astype(int) * 1.25, 255)
        A = np.array(art, np.float32); X, Y, W_, H = R['cloth'][2]; A[Y:Y + H, X:X + W_] = 105 + A[Y:Y + H, X:X + W_].mean(-1, keepdims=True) * .59; X, Y, W_, H = R['eyes'][2]; q = A[Y:Y + H, X:X + W_]; q[:, :, 0] = np.minimum(q[:, :, 0], q[:, :, 1:].mean(-1) * 1.25 + 14); x, y, z, zone = [P[:, :, i] for i in range(4)]; zi = np.nan_to_num(zone, nan=-1).round().astype(int); has = zi >= 0; T = np.zeros((N, N), np.float32); g = np.ones((N, N), np.float32); sd = np.where(x < 0, 'L', 'R')
        near = lambda s: ((np.stack([x, y, z], -1) - j['arm' + s]) @ (j['fore' + s] - j['arm' + s])) / ((j['fore' + s] - j['arm' + s]) @ (j['fore' + s] - j['arm' + s])); al_ = np.where(x < 0, near('L'), near('R')); skin = (zi >= 0) & (zi <= 3)
        A[skin] *= np.array(TINT[look]); neck = j['neck']; rad = np.minimum(*[np.linalg.norm(np.stack([x, y, z], -1) - (j['arm' + s] + near(s)[:, :, None] * (j['fore' + s] - j['arm' + s])), axis=-1) for s in 'LR']); al_ = np.where((zi == 4) & (rad > .14), 0, al_); end = np.nanmax(np.where(zi == 4, al_, np.nan))
        T = np.where(zi == 4, step(end - .10, end - .085, al_), T); d = np.sqrt((x - neck[0]) ** 2 + ((y - neck[1] - .015) * 1.0) ** 2); up = z > neck[2] - .13; ring = np.nanmin(np.where((zi == 4) & up, d, np.nan)); I['ring'] = ring
        T = np.where((zi == 4) & (d < ring + .034) & (z > neck[2] - .10), 1, T); hz = I['hem']
        T = np.where(zi == 5, np.maximum(1 - step(hz + .012, hz + .016, z), (abs(y - mix(j['thighL'][1], j['shinL'][1], .5)) < .012) & (abs(x) > .10)), T)
        T = np.where(zi == 7, 1 - step(.022, .026, z), T)
        g = np.where(zi == 3, .55 + .45 * step(0, .05, hz - z), g); g = np.where(zi == 1, .6 + .4 * step(end - .05, end + .12, al_), g); g = np.where((zi == 0) & (z < neck[2] + .0), .7, g); g = np.where(zi == 7, 1 - .35 * (step(.026, .034, z) * (1 - step(.034, .05, z))), g)
        rib = np.where((zi == 6), .93 + .07 * np.sin(np.arctan2(y - .0, abs(x) - .12) * 40), 1); g = g * rib; A[(zi == 7)] = 235; A *= g[:, :, None]
        if look == 'a': A[zi == 10] *= .5
        A[~has & (al == 255)] = A[~has & (al == 255)]; Image.fromarray(np.dstack([np.clip(A, 0, 255).astype(np.uint8), al])).save(f'out/man-{look}.webp', quality=86, method=6, alpha_quality=80)
        if look == 'b':
            nm = Image.open(D + 'clothes/male_casualsuit06/male_casualsuit06_normal.png').convert('RGB'); s, (a, b, w, h), (X, Y, W_, H) = R['cloth']; q = nm.size[0]; c = np.full((N, N, 3), (128, 128, 0), np.uint8); c[Y:Y + H, X:X + W_, :2] = np.array(nm.crop((int(a * q), int(b * q), int((a + w) * q), int((b + h) * q))).resize((W_, H), Image.LANCZOS))[:, :, :2]
            c[:, :, 2] = (T * 255).astype(np.uint8); Image.fromarray(c).save('out/cloth.webp', quality=90, method=6)
        back = [(p[0], p[2], u) for p, u, z_, n in zip(pos, uv, zo, nor) if z_ == 4 and n[1] < -.6 and abs(p[0]) < .13 and abs(p[2] - (neck[2] - .23)) < .13]; bx = np.array([[a, b, 1] for a, b, _ in back]); M = np.linalg.lstsq(bx, np.array([u for *_, u in back]), rcond=None)[0]; print(look, len(pos), len(ix) // 3, 'back fit', np.abs(bx @ M - np.array([u for *_, u in back])).max())
        pos = np.array(pos); a = dict(n=len(pos), t=len(ix), at=len(blob), joints=np.round(I['J'], 4).tolist(), back=M.T.round(5).tolist(), tall=float(pos[:, 2].max()), hem=I['hem'])
        blob += np.round(pos * 8192).astype('<i2').tobytes(); blob += b'\0' * (-len(blob) % 4)
        nb = np.round(np.array(nor) * 127).astype('i1'); blob += np.hstack([nb, np.array(zo, 'i1')[:, None]]).tobytes(); blob += np.round(np.array(uv) * 65535).astype('<u2').tobytes(); blob += np.array(wi).astype('u1').tobytes(); blob += np.array(ww).astype('u1').tobytes(); blob += np.array(ix).astype('<u2').tobytes(); blob += b'\0' * (-len(blob) % 4); head['looks'][look] = a
    json.dump(head, open('out/men.json', 'w')); open('out/men.raw', 'wb').write(blob)
if __name__ == '__main__': main()
