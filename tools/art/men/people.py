"""Footballers for Offside. blender-python people.py OUT look -> a .blend-like scene in memory; see build()"""
import sys; sys.path.insert(0, '/root/m')
from mh import *
import bpy
from mathutils import Matrix, Vector
LOOKS = {
 'a': dict(race={'african': .85, 'caucasian': .15}, skin='young_darkskinned_male_diffuse', hair=None, muscle=.6, lean=.45),
 'b': dict(race={'caucasian': .75, 'asian': .25}, skin='young_lightskinned_male_diffuse2', hair='short04', muscle=.5, lean=.4),
 'c': dict(race={'caucasian': .4, 'asian': .3, 'african': .3}, skin='young_lightskinned_male_diffuse3', hair='short02', muscle=.55, lean=.3)}
WB = weights()
FIT = dict(sleeve=.75, flare=.16, body=.012)   # how long and how loose the shirt is
def normals(p, F):
    n = np.zeros_like(p)
    for f in F:
        a = np.cross(p[f[1]] - p[f[0]], p[f[-1]] - p[f[0]])
        for i in f: n[i] += a
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
def cut(p, F, FT, W, keep):
    ids = sorted({i for f, k in zip(F, keep) if k for i in f}); m = {i: n for n, i in enumerate(ids)}
    return p[ids], [[m[i] for i in f] for f, k in zip(F, keep) if k], [t for t, k in zip(FT, keep) if k], W[ids]
def flip(F, FT): return [f[::-1] for f in F], [f[::-1] for f in FT]
def parts(look, low=False):
    L = LOOKS[look]; b = man(L['race'], L['muscle'], L['lean'], L.get('extra', {}), L.get('curl', 26))
    if L.get('full') and not low: import faces; b = faces.express(faces.features(b, L.get('features', {})), L.get('face', 'calm'), L.get('gaze', (0, 0)))
    w = world(b); w[:, 2] -= w[[i for f, g in zip(BASE[2], BASE[4]) if g == 'body' for i in f], 2].min()
    off = w[0] - world(b)[0]; J = world(joints(b)[0]) + off; j = dict(zip(NAMES, J)); out = {}
    def wear(folder, name, k=1.0):
        o = obj(D + f'{folder}/{name}/{name}.obj'); p, i, a = fit(D + f'{folder}/{name}/{name}' + ('.proxy' if folder == 'proxymeshes' else '.mhclo'), b, k); return world(p) + off, o, np.einsum('ijk,ij->ik', WB[i], np.clip(a, 0, None)) / np.clip(a, 0, None).sum(1, keepdims=True)
    hem = j['shinL'][2] + .085; sock = mix(j['shinL'][2], j['footL'][2], .13)
    bp, bw = w, WB; bf = [f for f, g in zip(BASE[2], BASE[4]) if g == 'body']; bt = [f for f, g in zip(BASE[3], BASE[4]) if g == 'body']; buv = BASE[1]
    along = lambda c, s: (c - j['arm' + s]) @ (j['fore' + s] - j['arm' + s]) / ((j['fore' + s] - j['arm' + s]) @ (j['fore' + s] - j['arm' + s]))
    ARM = [6, 7, 8, 10, 11, 12]
    def see(f):
        c = bp[f].mean(0); k = bw[f].mean(0); arm = k[ARM].sum(); s = 'L' if c[0] < 0 else 'R'
        if k[4] + k[3] > .5 and c[2] > j['neck'][2] - .05: return True
        if abs(c[0]) > .2 and c[2] > j['hips'][2] - .1 and arm > .5: return along(c, s) > FIT.get('arm', .34)
        if c[2] > j['neck'][2] - (.065 if L.get('full') and not low else .03) and abs(c[0]) < .12: return True
        return sock - .05 < c[2] < hem + FIT.get('thigh', .16) and abs(c[0]) < .5 and arm < .2
    out['skin'] = (*cut(bp, bf, bt, bw, [see(f) for f in bf]), buv)
    n = normals(bp, bf); thick = .0045 + .003 * np.clip((bp[:, 2] - sock + .02) / .02, 0, 1); thick = thick * (.1 + .9 * np.clip((bp[:, 2] - j['footL'][2] - .015) / .04, 0, 1)) if L.get('full') and not low else thick; sk = bp + n * thick[:, None]
    out['socks'] = (*cut(sk, bf, bt, bw, [j['footL'][2] - .03 < bp[f].mean(0)[2] < sock + .06 and bw[f][:, ARM].sum() < .1 and not (L.get('full') and not low and bp[f].mean(0)[1] > j['footL'][1] + .062 and bp[f].mean(0)[2] < j['footL'][2] + .03) for f in bf]), buv)
    p, o, cw = wear('clothes', 'male_casualsuit06', FIT.get('close', 1.0)); shirtf = [np.mean([o[1][t][1] for t in q]) > .565 for q in o[3]]
    s = cut(p, o[2], o[3], cw, shirtf); q = s[0].copy(); nn = normals(q, s[1]); q += nn * .005
    low_ = np.clip((j['chest'][2] - q[:, 2]) / .4, 0, 1)[:, None]; q[:, :2] += nn[:, :2] * FIT['body'] * low_
    for S in 'LR':
        a, d = j['arm' + S], j['fore' + S] - j['arm' + S]; t = (q - a) @ d / (d @ d); mine = s[3][:, [6, 7] if S == 'L' else [10, 11]].sum(1); k = np.clip((mine - .35) / .5, 0, 1) * np.clip(t / .15, 0, 1)
        ax = a + t[:, None] * d; q = np.where(k[:, None] > 0, q + (d * (t * FIT['sleeve'])[:, None] + (q - ax) * FIT['flare']) * k[:, None], q)
    out['shirt'] = (q, s[1], s[2], s[3], o[1])
    c = [not a and p[f].mean(0)[2] > hem - .12 for a, f in zip(shirtf, o[2])]; s = cut(p, o[2], o[3], cw, c); q = s[0].copy(); top = j['thighL'][2]
    side = np.sign(q[:, 0]); k = np.clip((top - q[:, 2]) / (top - hem), 0, 1.1); cx = np.where(side < 0, mix(j['thighL'][0], j['shinL'][0], k), mix(j['thighR'][0], j['shinR'][0], k)); cy = mix(j['thighL'][1], j['shinL'][1], k)
    q[:, 0] = cx + (q[:, 0] - cx) * (1.03 + FIT.get('leg', 1) * .30 * k); q[:, 1] = cy + (q[:, 1] - cy) * (1.03 + FIT.get('leg', 1) * .24 * k); inner = (side * q[:, 0] < .006) & (k > .12); q[inner, 0] = side[inner] * .006; out['shorts'] = (q, s[1], s[2], s[3], o[1])
    p, o, cw = wear('clothes', 'shoes06'); half = o[0][:, 0]; keep = [max(o[0][i][1] for i in f) < -7.2 and not inside(o, f) for f in o[2]]; p = p + normals(p, o[2]) * (.0035 if L.get('full') and not low else 0); out['boots'] = (*cut(p, o[2], o[3], cw, keep), o[1])
    p, o, cw = wear('eyes', 'high-poly' if L.get('full') and not low else 'low-poly'); out['eyes'] = (p, o[2], o[3], cw, o[1])
    p, o, cw = wear('eyebrows', 'eyebrow001'); out['brows'] = (p, o[2], o[3], cw, o[1])
    if L.get('full') and not low:
        for n, a, k in (('teeth', 'teeth', 'teeth_base'), ('tongue', 'tongue', 'tongue01'), ('lashes', 'eyelashes', 'eyelashes01')): p, o, cw = wear(a, k); out[n] = (p, o[2], o[3], cw, o[1])
    if L['hair']: p, o, cw = wear('hair', L['hair']); out['hair'] = (p, o[2], o[3], cw, o[1])
    return out, dict(j=j, hem=hem, sock=sock, J=J)
CUFF = {}
def inside(o, f):
    if not CUFF:
        p = list(range(len(o[0])))
        def r(i):
            while p[i] != i: p[i] = p[p[i]]; i = p[i]
            return i
        for q in o[2]:
            for a in q[1:]: p[r(a)] = r(q[0])
        n = {}
        for i in range(len(p)): n[r(i)] = n.get(r(i), 0) + 1
        CUFF.update({i: n[r(i)] < 300 for i in range(len(p))})
    return CUFF[f[0]]
import bmesh
def trim(o, co, no, turn=0, side=0):
    """cuts the mesh cleanly on a plane, drops what is in front of it and turns a small hem inside"""
    bm = bmesh.new(); bm.from_mesh(o.data); no = Vector(no); no.normalize(); co = Vector(co)
    pick = [f for f in bm.faces if not side or f.calc_center_median().x * side > 0]; g = set(pick) | {e for f in pick for e in f.edges} | {v for f in pick for v in f.verts}
    r = bmesh.ops.bisect_plane(bm, geom=list(g), plane_co=co, plane_no=no, dist=1e-5); new = [e for e in r['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    bad = [f for f in bm.faces if (not side or f.calc_center_median().x * side > 0) and (f.calc_center_median() - co).dot(no) > 1e-6]; bmesh.ops.delete(bm, geom=bad, context='FACES')
    if turn:
        new = [e for e in new if e.is_valid and e.is_boundary]; mid = sum((e.verts[0].co for e in new), Vector()) / len(new)
        x = bmesh.ops.extrude_edge_only(bm, edges=new)['geom']
        for v in [v for v in x if isinstance(v, bmesh.types.BMVert)]: d = mid - v.co; d -= no * d.dot(no); v.co += d.normalized() * turn * .5 - no * turn
    bm.to_mesh(o.data); bm.free(); o.data.shade_smooth()
def slim(o, ratio):
    if ratio >= 1: return
    m = o.modifiers.new('d', 'DECIMATE'); m.ratio = ratio; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); o.modifiers.clear(); o.data = me; me.shade_smooth()
def dress(look, mats={}, ratio={}, low=False):
    P, I = parts(look, low); I['P'] = P; O = {n: mesh(look + '_' + n, q, mats.get(n)) for n, q in P.items()}; j = I['j']
    bpy.context.view_layer.update()
    for n, r in ratio.items():
        if n in O: slim(O[n], r)
    for s in (-1, 1): trim(O['shorts'], (0, 0, I['hem']), (s * .12, 0, -1), .008, s)
    trim(O['socks'], (0, 0, I['sock']), (0, 0, 1), .004, -1); trim(O['socks'], (0, 0, I['sock']), (0, 0, 1), .004, 1)
    return O, I
def mix(a, b, t): return a + (b - a) * t
def mesh(name, P, mat=None, smooth=True):
    p, F, FT, W, uv = P; m = bpy.data.meshes.new(name); m.from_pydata(p.tolist(), [], F); u = m.uv_layers.new(name='UVMap').data; k = 0
    for ft in FT:
        for t in ft: u[k].uv = uv[t][:2]; k += 1
    if smooth: m.shade_smooth()
    o = bpy.data.objects.new(name, m); bpy.context.collection.objects.link(o)
    for i, n in enumerate(NAMES):
        g = o.vertex_groups.new(name=n)
        for v in np.nonzero(W[:, i] > .004)[0]: g.add([int(v)], float(W[v, i]), 'REPLACE')
    if mat: m.materials.append(mat)
    return o
