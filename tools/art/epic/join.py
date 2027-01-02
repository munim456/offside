"""blender -b --factory-startup --python join.py -- FOLDER OUT.mp4 QUALITY SMALL_QUALITY : joins the pictures of the hero film, in full size (OUT-hd-..) and in half size (OUT-..) for slow internet.
Shots melt into each other, the end melts into the start so it repeats without a visible join, and every picture is sharpened a little"""
import bpy, sys, glob, os, shutil, numpy as np
A = sys.argv[sys.argv.index('--') + 1:]; D = os.path.abspath(A[0]); tmp = D + '/join'; shutil.rmtree(tmp, ignore_errors=True); os.makedirs(tmp)
s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; SHOTS = ('run', 'kick', 'net', 'joy'); CUT = dict(kick=8, net=3, joy=6); LOOP = 12; ease = lambda u: u * u * (3 - 2 * u)
def px(p):
    im = bpy.data.images.load(p); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); z = tuple(im.size); bpy.data.images.remove(im); return a.reshape(z[1], z[0], 4)[:, :, :3]
lin = lambda a: a ** 2.2; gam = lambda a: np.clip(a, 0, 1) ** (1 / 2.2)
def soft(a):
    for ax in (0, 1): p = np.pad(a, [(2, 2) if i == ax else (0, 0) for i in range(3)], 'edge'); t = lambda k: np.take(p, range(k, k + a.shape[ax]), ax); a = (t(0) + 4 * t(1) + 6 * t(2) + 4 * t(3) + t(4)) / 16
    return a
def get(p): a = px(p); d = a - soft(a); return np.clip(a + np.clip(.15 * d, -.02, .02), 0, 1)
plan = []   # each entry: (picture, other picture or None, how much of the other)
for k in SHOTS:
    G = sorted(glob.glob(f'{D}/{k}-*.png'))[1:-1]; c = CUT.get(k, 0)
    for i in range(c): plan[-c + i] = (plan[-c + i][0], G[i], ease((i + 1) / (c + 1)))
    plan += [(g, None, 0) for g in G[c:]]
for i in range(LOOP): plan[-LOOP + i] = (plan[-LOOP + i][0], plan[i][0], ease((i + 1) / (LOOP + 1)))
plan = plan[LOOP:]
for n, (g, h, u) in enumerate(plan):
    a = get(g)
    if h: a = gam(lin(a) * (1 - u) + lin(get(h)) * u)
    H, W = a.shape[:2]; h, w = H // 4 * 2, W // 4 * 2; b = gam(lin(a[:h * 2, :w * 2]).reshape(h, 2, w, 2, 3).mean((1, 3)))
    for k, q in (('hd', a), ('sm', b)): y, x = q.shape[:2]; im = bpy.data.images.new('m', x, y); im.pixels.foreach_set(np.dstack([q, np.ones((y, x, 1), np.float32)]).astype(np.float32).ravel()); im.filepath_raw = f'{tmp}/{k}-{n:03d}.png'; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im)
def film(k, W, H, out, crfs):
    s = bpy.data.scenes.new(k); s.view_settings.view_transform = 'Standard'; bpy.context.window.scene = s; r = s.render; r.resolution_x, r.resolution_y, r.fps = W, H, 24; q = s.sequence_editor_create()
    for n in range(len(plan)): st = q.strips.new_image(str(n), f'{tmp}/{k}-{n:03d}.png', 1, n + 1); st.frame_final_duration = 1
    s.frame_start, s.frame_end = 1, len(plan); i = r.image_settings
    if hasattr(i, 'media_type'): i.media_type = 'VIDEO'
    i.file_format = 'FFMPEG'; f = r.ffmpeg; f.format = 'MPEG4'; f.codec = 'H264'; f.constant_rate_factor = 'CUSTOM'; f.ffmpeg_preset = 'BEST'; f.gopsize = 72; f.audio_codec = 'NONE'; r.use_file_extension = False
    for crf in crfs.split(','):   # several qualities at once, to pick the best one that is still small
        f.custom_constant_rate_factor = int(crf); r.filepath = os.path.abspath(out).replace('.mp4', f'-{crf}.mp4'); bpy.ops.render.render(animation=True, scene=s.name); print('FILM', k, W, H, len(plan), 'pictures, quality', crf, os.path.getsize(r.filepath))
film('hd', W, H, A[1].replace('.mp4', '-hd.mp4'), A[2]); film('sm', w, h, A[1], A[3])
