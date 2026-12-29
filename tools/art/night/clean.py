"""blender -b --factory-startup --python clean.py -- FOLDER OUT.mp4 QUALITY : the four-shot night film again, from the same pictures.
The slow parts run faster (some pictures are left out, so each one stays sharp), shots melt into each other, the end melts into the start, and every picture is sharpened"""
import bpy, sys, glob, os, shutil, numpy as np
A = sys.argv[sys.argv.index('--') + 1:]; D = os.path.abspath(A[0]); tmp = D + '/clean'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; PICK = dict(run=range(46), hit=(0, 3, 6, 9, 11, 13, 15, 17, 19, 21, 24, 27, 30, 33, 36, 39, 42, 45, 48), net=range(0, 46, 2), joy=range(62)); CUT, LOOP = 3, 12; ease = lambda u: u * u * (3 - 2 * u)
def px(p):
    im = bpy.data.images.load(p); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); z = tuple(im.size); bpy.data.images.remove(im); return a.reshape(z[1], z[0], 4)[:, :, :3]
lin = lambda a: a ** 2.2; gam = lambda a: np.clip(a, 0, 1) ** (1 / 2.2)
def soft(a):
    for ax in (0, 1): p = np.pad(a, [(2, 2) if i == ax else (0, 0) for i in range(3)], 'edge'); t = lambda k: np.take(p, range(k, k + a.shape[ax]), ax); a = (t(0) + 4 * t(1) + 6 * t(2) + 4 * t(3) + t(4)) / 16
    return a
def shot(k): F = sorted(glob.glob(f'{D}/{k}-*.png')); return [F[i] for i in PICK[k]]
def get(p):   # one picture, sharpened, with a limit so no bright edges appear
    a = px(p); d = a - soft(a); return np.clip(a + np.clip(.6 * d, -.06, .06), 0, 1)
plan = []   # each entry: (picture, other picture or None, how much of the other)
for k in PICK:
    G = shot(k)
    if plan:
        for i in range(CUT): plan[-CUT + i] = (plan[-CUT + i][0], G[i], ease((i + 1) / (CUT + 1)))
        G = G[CUT:]
    plan += [(g, None, 0) for g in G]
for i in range(LOOP): plan[-LOOP + i] = (plan[-LOOP + i][0], plan[i][0], ease((i + 1) / (LOOP + 1)))
plan = plan[LOOP:]
for n, (g, h, u) in enumerate(plan):
    a = get(g)
    if h: a = gam(lin(a) * (1 - u) + lin(get(h)) * u)
    H, W = a.shape[:2]; im = bpy.data.images.new('m', W, H); im.pixels.foreach_set(np.dstack([a, np.ones((H, W, 1), np.float32)]).astype(np.float32).ravel()); im.filepath_raw = f'{tmp}/c-{n:03d}.png'; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)
r = s.render; r.resolution_x, r.resolution_y, r.fps = W, H, 24; q = s.sequence_editor_create(); print('ORDER', [os.path.basename(p[0]) for p in plan[:1] + plan[-1:]])
for n in range(len(plan)): st = q.strips.new_image(str(n), f'{tmp}/c-{n:03d}.png', 1, n + 1); st.frame_final_duration = 1
s.frame_start, s.frame_end = 1, len(plan); i = r.image_settings
if hasattr(i, 'media_type'): i.media_type = 'VIDEO'
i.file_format = 'FFMPEG'; f = r.ffmpeg; f.format = 'MPEG4'; f.codec = 'H264'; f.constant_rate_factor = 'CUSTOM'; f.custom_constant_rate_factor = int(A[2]); f.ffmpeg_preset = 'BEST'; f.gopsize = 48; f.audio_codec = 'NONE'
r.use_file_extension = False; r.filepath = os.path.abspath(A[1]); bpy.ops.render.render(animation=True); print('FILM', len(plan), 'pictures', os.path.getsize(A[1]))
