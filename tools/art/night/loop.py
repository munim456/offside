"""blender -b --factory-startup --python loop.py -- FOLDER OUT.mp4 QUALITY [MIX] [PICTURES A SECOND] : joins the pictures of the one-take film.
The last MIX pictures melt into the first MIX, and the film starts after them, so it can repeat without a visible join"""
import bpy, sys, glob, os, numpy as np
A = sys.argv[sys.argv.index('--') + 1:]; F = sorted(glob.glob(os.path.abspath(A[0]) + '/*-[0-9][0-9][0-9].png')); K = int(A[3]) if len(A) > 3 else 12; N = len(F)
s = bpy.context.scene; s.view_settings.view_transform = 'Standard'; r = s.render; i = r.image_settings; tmp = os.path.abspath(A[0]) + '/loop'; os.makedirs(tmp, exist_ok=True)
def px(p):
    im = bpy.data.images.load(p); a = np.empty(im.size[0] * im.size[1] * 4, np.float32); im.pixels.foreach_get(a); z = tuple(im.size); bpy.data.images.remove(im); return a, z
L = F[K:N - K]
for k in range(K):
    a, z = px(F[N - K + k]); b, _ = px(F[k]); u = (k + 1) / (K + 1); u = u * u * (3 - 2 * u); im = bpy.data.images.new('m', *z); im.pixels.foreach_set(a * (1 - u) + b * u); im.filepath_raw = f'{tmp}/mix-{k:03d}.png'; im.file_format = 'PNG'; im.save(); bpy.data.images.remove(im); L.append(f'{tmp}/mix-{k:03d}.png')
r.resolution_x, r.resolution_y, r.fps = *z, int(A[4]) if len(A) > 4 else 24; q = s.sequence_editor_create()
for n, p in enumerate(L): st = q.strips.new_image(str(n), p, 1, n + 1); st.frame_final_duration = 1
s.frame_start, s.frame_end = 1, len(L)
if hasattr(i, 'media_type'): i.media_type = 'VIDEO'
i.file_format = 'FFMPEG'; f = r.ffmpeg; f.format = 'MPEG4'; f.codec = 'H264'; f.constant_rate_factor = 'CUSTOM'; f.custom_constant_rate_factor = int(A[2]); f.ffmpeg_preset = 'BEST'; f.gopsize = 48; f.audio_codec = 'NONE'
r.use_file_extension = False; r.filepath = os.path.abspath(A[1]); bpy.ops.render.render(animation=True); print('FILM', len(L), 'pictures', os.path.getsize(A[1]))
