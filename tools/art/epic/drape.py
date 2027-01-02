"""Real cloth for the shirts and shorts. blender -b --factory-startup --python drape.py -- SHOT : lets the cloth hang, fold and swing on the moving
players, 120 steps for every second of the match, and keeps the points in local/3d/work/epic/cloth/. film.py then wears them with wear()"""
import sys, os, struct, math
import numpy as np
RATE = 120; PRE = .75   # steps a second; time before the shot in which the cloth settles
PARTS = ('shorts', 'shirt')
def mesh_of(o, level=1):
    """the garment as a finer mesh, with its weights and its own points at rest"""
    import bpy
    keep = [(m.type, m.object if m.type == 'ARMATURE' else None) for m in o.modifiers]; o.modifiers.clear(); m = o.modifiers.new('s', 'SUBSURF'); m.levels = level; m.render_levels = level; dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); o.modifiers.clear(); o.data = me; me.shade_smooth(); return keep
def wear(shot, name, who, TT, ROOT):
    import bpy
    rig, O, I = who
    for part in PARTS:
        p = f'{ROOT}/local/3d/work/epic/cloth/{shot}-{name}-{part}.npz'
        if not os.path.exists(p): print('NO CLOTH', p); continue
        d = np.load(p); o = O[part]; mesh_of(o); P, t0 = d['p'], float(d['t0']); assert P.shape[1] == len(o.data.vertices), (P.shape, len(o.data.vertices)); out = []
        for t in TT: x = min(max((t - t0) * RATE, 0), len(P) - 1.001); i = int(x); out.append(P[i] * (1 - x + i) + P[i + 1] * (x - i))
        pc = p.replace('.npz', '.pc2'); Q = np.array(out, '<f4')
        with open(pc, 'wb') as f: f.write(struct.pack('<12siiffi', b'POINTCACHE2\0', 1, Q.shape[1], 0.0, 1.0, len(Q))); f.write(Q.tobytes())
        m = o.modifiers.new('cloth', 'MESH_CACHE'); m.cache_format = 'PC2'; m.filepath = pc; m.frame_start = -1; m.interpolation = 'LINEAR'; (lambda m: (setattr(m, 'strength', .007), setattr(m, 'mid_level', 0)))(o.modifiers.new('over', 'DISPLACE')) if part == 'shirt' else None; m = o.modifiers.new('thick', 'SOLIDIFY'); m.thickness = .0022; m.offset = -1; m = o.modifiers.new('sub', 'SUBSURF'); m.levels = 0; m.render_levels = 1
def main():
    HERE = os.path.dirname(os.path.abspath(__file__)).replace('\\', '/'); src = open(HERE + '/film.py', encoding='utf-8').read(); SHOT = sys.argv[sys.argv.index('--') + 1]; sys.argv = sys.argv[:sys.argv.index('--') + 1] + [SHOT, 'tall', '64', '64', '1', '0', HERE]; os.environ['BARE'] = '1'
    a = src.index('INV = moves.SHOTS[SHOT]'); b = src.index('BALL = [moves.ball'); G = {'__file__': HERE + '/film.py', '__name__': 'film'}; exec(compile(src[:a], 'film', 'exec'), G); import bpy; moves = G['moves']; T = moves.SHOTS[SHOT]['t']
    t0, t1 = T[0] - .05, T[-1] + .05; n = int(math.ceil((t1 - t0) * RATE)) + 2; pre = int(PRE * RATE); body = src[a:b].replace("T = INV['t']; n = len(T); TT = [2 * T[0] - T[1]] + T + [2 * T[-1] - T[-2]]", 'T = TT = GIVEN; n = len(T)'); assert 'GIVEN' in body
    real = moves.people; k_ = lambda t: moves.sm((t - t0 + PRE) / (PRE * .55))
    def people(shot, J, size, t):   # from standing with the arms a little out, into the movement
        k = k_(t)
        if k >= 1: return real(shot, J, size, t)
        out = []
        for q, P in real(shot, J, size, t):
            A = (np.array(P['p'][0]) * (1, 1, 0) + (0, 0, J[q][0][2] * 1.0), [turned[q]] * 19); pose = (np.array(P['p'][0]), [np.array(r) for r in P['R']]); out.append((q, moves.person(J[q], moves.blend(J[q], A, pose, k), size[q])))
        return out
    turned = {}
    G['FIRST'] = lambda J, size: [turned.__setitem__(q, (lambda y: moves.rot(moves.Z, -math.degrees(math.atan2(y[0], y[1]))))(np.array(P['R'][0]) @ np.array([0, 1., 0]))) for q, P in real(SHOT, J, size, t0)]   # they stand facing the way they will go
    body = body.replace('SH = dict(', 'FIRST(JN, SIZE); SH = dict('); assert 'FIRST' in body
    moves.people = people; G['GIVEN'] = [t0 + (i - pre) / RATE for i in range(pre + n)]; exec(compile(body, 'film', 'exec'), G); s = bpy.context.scene; names, CAST = G['names'], G['CAST']; s.render.fps = RATE; s.frame_start, s.frame_end = -1, pre + n - 2
    from people import WB, BASE, mesh, cut
    REST, WTS = {}, {}; WHO = [q for q in zip(names, CAST) if os.environ.get('ONLY', q[0]) == q[0]]   # ONLY=defender: just one player
    for name, (rig, O, I) in WHO:
        LK = G['LOOKS'][name]; import people as pp; full = pp.man(LK['race'], LK['muscle'], LK['lean'], LK.get('extra', {}), LK['curl']); w = pp.world(full); bf = [f for f, g in zip(BASE[2], BASE[4]) if g == 'body']; w[:, 2] -= w[[i for f in bf for i in f], 2].min(); bt = [f for f, g in zip(BASE[3], BASE[4]) if g == 'body']
        j = I['j']; hide = lambda f: w[f].mean(0)[2] > j['neck'][2] + .06 or w[f].mean(0)[2] < I['hem'] - .2 or WB[f][:, [8, 12]].sum() > 2
        bod = mesh(name + 'body', (*cut(w, bf, bt, WB, [not hide(f) for f in bf]), BASE[1])); bod.parent = rig; m = bod.modifiers.new('a', 'ARMATURE'); m.object = rig; c = bod.modifiers.new('c', 'COLLISION'); bod.collision.thickness_outer = .004; bod.collision.thickness_inner = .03; bod.collision.cloth_friction = 6; bod.collision.damping = .3
        for part in PARTS:
            o = O[part]; mesh_of(o); co = G['points'](o.data); REST[name, part], WTS[name, part] = co, G['weightsof'](o.data); m = o.modifiers.new('a', 'ARMATURE'); m.object = rig
            if part == 'shirt':
                nk = np.array([j['neck'][0], j['neck'][1] + .01]); r = np.hypot(co[:, 0] - nk[0], co[:, 1] - nk[1]); pin = np.clip((.125 - r) / .035, 0, 1) * np.clip((co[:, 2] - j['neck'][2] + .11) / .04, 0, 1)
                for S in 'LR': a_, d_ = j['arm' + S], j['fore' + S] - j['arm' + S]; u_ = (co - a_) @ d_ / (d_ @ d_); ra = np.linalg.norm(co - a_ - u_[:, None] * d_, axis=1); pin = np.maximum(pin, np.where((ra < .15) & (co[:, 0] * (-1 if S == 'L' else 1) > 0), .30 * np.clip(u_ / .1, 0, 1) * np.clip((.55 - u_) / .25, .12, 1), 0))   # the sleeves stay on the arms
                if name == 'defender': pin = np.maximum(pin, .30)   # the slide would pull the shirt off
            else: top = co[:, 2].max(); pin = np.maximum(np.clip((co[:, 2] - top + .075) / .035, 0, 1), .35)   # they cannot ride up
            g = o.vertex_groups.new(name='pin')
            for i in np.nonzero(pin > 0)[0]: g.add([int(i)], float(pin[i]), 'REPLACE')
            c = o.modifiers.new('cloth', 'CLOTH'); q = c.settings; q.quality = 4; q.mass = .16; q.air_damping = 1.2; q.tension_stiffness = q.compression_stiffness = 14; q.shear_stiffness = 5; q.bending_stiffness = .12 if part == 'shirt' else .3; q.tension_damping = q.compression_damping = 5; q.shear_damping = 4; q.bending_damping = .4; q.vertex_group_mass = 'pin'; q.pin_stiffness = 1 if part == 'shirt' else 4; q.shrink_min = -.02; k = c.collision_settings; k.use_collision = True; k.distance_min = .004 if part == 'shorts' else .006; k.collision_quality = 2; k.use_self_collision = False; c.point_cache.frame_start = -1; c.point_cache.frame_end = pre + n; print(name, part, len(co), 'points', int((pin > 0).sum()), 'held', flush=True)
    SLIP = {}; K = {(a, b): [] for a, _ in WHO for b in PARTS}; os.makedirs(G['LAB'] + 'work/epic/cloth', exist_ok=True)
    for f in range(-1, pre + n - 1):
        s.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        if f < pre - 1: continue
        for name, (rig, O, I) in WHO:   # has the cloth slipped off? how far it is, on average, from where the body alone would carry it
            for part in PARTS: P = G['SH']['f'][f + 1][names.index(name)]; want = G['bend'](REST[name, part], WTS[name, part], I['J'], P) * P['size']; SLIP[name, part] = max(SLIP.get((name, part), 0), float(np.linalg.norm(G['points'](O[part].evaluated_get(dg).data) @ np.array(rig.matrix_world.to_3x3()).T + np.array(rig.matrix_world.translation) - want, axis=1).mean()))
        for name, (rig, O, I) in WHO:
            for part in PARTS: K[name, part].append(G['points'](O[part].evaluated_get(dg).data).astype(np.float32))
    for (a, b), v in K.items(): np.savez(G['LAB'] + f'work/epic/cloth/{SHOT}-{a}-{b}.npz', p=np.array(v), t0=t0); q = np.array(v); print('CLOTH', SHOT, a, b, q.shape, 'fastest', round(float(np.linalg.norm(np.diff(q, axis=0), axis=2).max() * RATE), 1), 'm/s', 'away from the body, on average', round(SLIP[a, b], 3), flush=True)
if __name__ == '__main__' : sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); main()
