"""blender -b --factory-startup --python encode.py -- wide|tall OUT.mp4 CRF : joins the shots and writes the film with Blender's own encoder"""
import bpy, sys, glob, os
A = sys.argv[sys.argv.index('--') + 1:]; d = os.path.abspath(os.path.dirname(__file__) + '/../../../local/3d/work') + '/' + A[0]
s = bpy.context.scene; W, H = (1280, 720) if A[0] == 'wide' else (720, 1140)
s.render.resolution_x, s.render.resolution_y, s.render.fps = W, H, 24; s.view_settings.view_transform = 'Standard'
q = s.sequence_editor_create(); at = 1
for k in ('run', 'hit', 'net', 'joy'):
    F = sorted(glob.glob(f'{d}/{k}-*.png')); st = q.strips.new_image(k, F[0], 1, at)
    for f in F[1:]: st.elements.append(os.path.basename(f))
    st.frame_final_duration = len(F); at += len(F); print(k, len(F))
s.frame_start, s.frame_end = 1, at - 1
i = s.render.image_settings
if hasattr(i, 'media_type'): i.media_type = 'VIDEO'
i.file_format = 'FFMPEG'; f = s.render.ffmpeg; f.format = 'MPEG4'; f.codec = 'H264'; f.constant_rate_factor = 'CUSTOM' if len(A) > 2 and A[2].isdigit() else A[2]
if A[2].isdigit(): f.custom_constant_rate_factor = int(A[2])
f.ffmpeg_preset = 'BEST'; f.gopsize = 48; f.audio_codec = 'NONE'
s.render.use_file_extension = False; s.render.filepath = os.path.abspath(A[1]); bpy.ops.render.render(animation=True); print('SIZE', os.path.getsize(A[1]))
