"""The small 3D objects that stand on the Home stadium, one for every rule, rendered with the graphics card.
blender -b --factory-startup --python pins.py -- OUT_FOLDER SIZE SAMPLES [names]   then: pack.py-style sheet with -- sheet OUT_FOLDER FILE.webp CELL"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import cta
from cta import *
import lib
NAMES = 'goal corner penalty offside fouls freekick kickoff throwin players referee inout var goalkick'.split()
RED, WINE, WHITE = '#c20d2b', '#5a0a20', '#ffffff'
def puck(r=1.0):
    cyl((0, 0, -.14), r, .28, mat('soil', '#4a0819', .4, coat=.6), bev=.06); cyl((0, 0, .02), r * .97, .1, mat('turf', '#149a3c', .8, sheen=.4, bump=.6, bscale=30), bev=.04)
LZ = .078
def mark(x0, y0, x1, y1, w=.1):
    a, b = Vector((x0, y0, LZ)), Vector((x1, y1, LZ)); d = (b - a).normalized(); q = Vector((-d.y, d.x, 0)) * w / 2; mesh('l', [a + q, a - q, b - q, b + q], [(0, 1, 2, 3)], mat('ln', WHITE, .6, emit=.3), False)
def curve(r, a, b, w=.1, x=0, y=0):
    V = []; F = []
    for i in range(61):
        t = math.radians(a + (b - a) * i / 60)
        for k in (-w / 2, w / 2): V.append((x + (r + k) * math.cos(t), y + (r + k) * math.sin(t), LZ))
    for i in range(60): F.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    mesh('c', V, F, mat('ln', WHITE, .6, emit=.3), False)
ISO = ((3.4, -8, 5.2), (0, 0, .3), 2.5)
def p_goal(): goal((0, .35, .05), 2.1, 1.35, .8); ball((.3, -.45, .33), .33, (.4, .2, .1), WINE); return (2.6, -8.5, 3.4), (0, .2, .62), 2.5
def p_corner():
    puck(.95); curve(.55, 0, 90, x=-.55, y=-.5); mark(-.55, -.5, .7, -.5); mark(-.55, -.5, -.55, .72); v, f = capsule((-.55, -.5, 0), (-.55, -.5, 1.75), .045, .045); mesh('pole', v, f, mat('pole', '#f4f1f2', .2, coat=1))
    o = wave(.95, .62, mat('a', RED, .5), mat('b', WHITE, .5), n=60, amp=.07); o.location = (-.52, -.5, 1.72); o.rotation_euler = (math.radians(90), 0, 0); ball((.2, -.05, .36), .29, (.3, .5, .1), WINE); return (2.2, -8, 4), (0, 0, .62), 2.65
def p_penalty(): puck(); curve(.8, 20, 160); cyl((0, -.1, .07), .3, .02, mat('spot', WHITE, .6, emit=.3), bev=0); ball((0, -.1, .55), .48, (.5, .3, .2), WINE); return (1.6, -8, 4.2), (0, 0, .28), 2.35
def p_offside():
    v, f = capsule((-.72, 0, -1.15), (-.5, 0, 1.15), .06, .06); mesh('pole', v, f, mat('pole', '#f4f1f2', .2, coat=1)); v, f = capsule((-.725, 0, -1.2), (-.675, 0, -.66), .1, .1); mesh('grip', v, f, mat('grip', '#2a0612', .5))
    w = wave(1.5, 1.08, mat('red', RED, .5, coat=.15), mat('white', WHITE, .5, coat=.15), n=110, amp=.15); w.location = (-.53, 0, 1.12); w.rotation_euler = (math.radians(90), math.radians(6), 0); return (1.1, -9, 1.5), (.12, 0, 0), 2.6
def p_fouls():
    rbox((.1, 0, 0), (1.15, .07, 1.62), .035, mat('card', '#d00f28', .28, coat=.9), rot=(0, 13, 0)); return (2.6, -8.6, 1.6), (.1, 0, 0), 2.2
def p_freekick():
    puck(); ball((-.32, -.25, .47), .4, (.5, .3, .2), WINE); c = mat('can', WHITE, .2, coat=1); x, y = .48, .12
    cyl((x, y, .6), .24, 1.0, c, bev=.05); cyl((x, y, .62), .245, .46, mat('band', RED, .3, coat=1), bev=.005); cyl((x, y, 1.15), .15, .12, mat('neck', '#e8e4e6', .15, metal=1), bev=.03); cyl((x, y, 1.27), .1, .16, c, bev=.03)
    V, F = [], []; union('foam', [ell((.85 * math.cos(t), .85 * math.sin(t), .1), (.09, .09, .07)) for t in np.linspace(-2.9, -.3, 26)], mat('foam', WHITE, .9, emit=.1), .02, 3); return (2, -8, 4.2), (0, 0, .45), 2.45
def p_kickoff(): puck(); curve(.72, 0, 360); mark(-.96, 0, .96, 0); ball((0, 0, .5), .43, (.6, .1, .4), WINE); return (1.6, -8, 4.6), (0, 0, .22), 2.35
def p_throwin():
    ball((0, 0, .42), .62, (.5, .35, .2), WINE); sk = mat('sk', '#b97a55', .5, sub=.1); sl = mat('sl', WHITE, .5, sheen=.3); cf = mat('cf', RED, .4)
    for q in (-1, 1):
        P = [ell((q * .68, -.05, .2), (.15, .24, .27)), capsule((q * .72, 0, .05), (q * .58, .02, -.55), .13, .12)] + [capsule((q * .7, y, .3), (q * .6, y - .03, .78), .07, .055) for y in (-.2, -.06, .08, .21)] + [capsule((q * .66, -.24, .18), (q * .36, -.55, .36), .075, .06)]
        union('hand', P, sk, .018, 5); v, f = capsule((q * .59, .02, -.5), (q * .42, .05, -1.05), .19, .23); mesh('sleeve', v, f, sl); v, f = capsule((q * .6, .02, -.47), (q * .588, .02, -.52), .2, .2); mesh('cuff', v, f, cf)
    return (.8, -9, 1.6), (0, 0, .0), 2.35
def p_players():
    k = mat('k', '#1d0810', .3, coat=.9); rbox((0, 0, .22), (2.05, .2, 1.15), .12, k); rbox((0, -.1, .22), (1.86, .03, .96), .05, mat('sc', '#0a0306', .25, coat=1)); rbox((0, 0, -.58), (.9, .14, .12), .05, k); rbox((-.38, 0, -.44), (.1, .12, .3), .03, k); rbox((.38, 0, -.44), (.1, .12, .3), .03, k)
    for x, t, c in ((-.47, '9', '#ff2a3c'), (.47, '10', '#35ff7c')): text(t, .95, (x, -.125, .21), (90, 0, 0), mat('n' + t, c, .5, emit=2.2), .006)
    return (1.5, -9, 1.7), (0, 0, .02), 2.3
def p_referee():
    m = mat('body', WHITE, .16, coat=1); k = mat('slot', '#3a0512', .35); red = mat('ring', '#b3123a', .25, coat=1); cyl((-.25, 0, 0), .62, .64, m, (90, 0, 0), .1); rbox((.5, 0, .36), (1.3, .52, .42), .1, m); rbox((-.02, 0, .6), (.36, .38, .12), .02, k)
    cyl((-.25, -.325, 0), .41, .04, red, (90, 0, 0), .012); cyl((-.25, -.35, 0), .3, .035, m, (90, 0, 0), .012); torus((-.97, 0, .16), .17, .045, mat('metal', '#f0eef0', .15, metal=1), (90, 0, 0)); return (2.3, -9, 2.8), (.03, 0, .03), 2.35
def p_inout(): puck(); mark(-.1, -.96, -.1, .96, .13); ball((.48, -.1, .42), .36, (.5, .3, .2), WINE); mesh('ar', [(-.78, -.1 - .07, LZ), (-.42, -.17, LZ), (-.42, -.3, LZ), (-.2, -.1, LZ), (-.42, .1, LZ), (-.42, -.03, LZ), (-.78, -.03, LZ)], [tuple(range(7))], mat('arr', WHITE, .6, emit=.3), False); return (1.6, -8, 4.8), (0, 0, .2), 2.35
def p_var():
    k = mat('k', '#1d0810', .3, coat=.9); rbox((0, 0, .2), (2.05, .18, 1.3), .08, k); rbox((0, -.095, .2), (1.86, .02, 1.11), .01, mat('sc', '#0d7a32', .4, emit=.5, coat=.6)); w = mat('w', WHITE, .5, emit=1.3); text('VAR', .74, (0, -.115, .2), (90, 0, 0), w, .008)
    rbox((0, .02, -.62), (.2, .12, .45), .03, k); rbox((0, 0, -.86), (.95, .6, .09), .04, k); return (2, -8.8, 1.9), (0, 0, -.02), 2.4
def p_goalkick():
    m = mat('glove', WHITE, .45, coat=.2); red = mat('pad', RED, .45, coat=.2); P = [ell((0, 0, 0), (.5, .2, .52))]
    F = [((-.34, .2), (-.52, .95), .125), ((-.12, .3), (-.17, 1.16), .135), ((.12, .3), (.2, 1.14), .135), ((.34, .2), (.53, .92), .125), ((.38, -.1), (.88, .32), .135)]; union('glove', P + [capsule((a[0], 0, a[1]), (b[0], -.03, b[1]), r * 1.12, r) for a, b, r in F], m, .02, 5)
    for a, b, r in F: a, b = Vector((a[0], 0, a[1])), Vector((b[0], -.03, b[1])); v, f = capsule(a + (b - a) * .42 + Vector((0, -.075, 0)), a + (b - a) * .95 + Vector((0, -.07, 0)), r * .78, r * .72); mesh('p', v, f, red)
    v, f = ell((0, -.13, -.02), (.36, .12, .36)); mesh('palm', v, f, red); cyl((0, 0, -.62), .36, .34, mat('cuff', '#8f1236', .4, coat=.4), bev=.08); return (1.2, -9, 1.6), (.08, 0, .2), 2.4
if __name__ == '__main__':
    A = sys.argv[sys.argv.index('--') + 1:]
    if A[0] == 'sheet':
        C = int(A[3]); out = np.zeros((C, C * len(NAMES), 4), np.float32)
        for i, k in enumerate(NAMES):
            im = bpy.data.images.load(os.path.abspath(f'{A[1]}/pin-{k}.png')); W, H = im.size; a = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(H, W, 4); z = W // C; a[..., :3] *= a[..., 3:]; a = a[:z * C, :z * C].reshape(C, z, C, z, 4).mean((1, 3)); a[..., :3] /= np.maximum(a[..., 3:], 1e-4); out[:, i * C:(i + 1) * C] = a
        im = bpy.data.images.new('s', C * len(NAMES), C, alpha=True); im.pixels.foreach_set(out.ravel()); im.filepath_raw = os.path.abspath(A[2]); im.file_format = 'WEBP'; im.save(quality=86); print('SHEET', os.path.getsize(im.filepath_raw))
    else:
        lib.OUT = os.path.abspath(A[0]).replace('\\', '/') + '/'; os.makedirs(lib.OUT, exist_ok=True)
        for k in A[3:] or NAMES: ready(int(A[1]), int(A[2])); a, b, z = globals()['p_' + k](); cam(a, b, ortho=z); render('pin-' + k)
