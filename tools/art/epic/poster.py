# blender -b --factory-startup --python poster.py -- FOLDER : the still pictures shown until the film is ready, from FOLDER/tall and FOLDER/wide
import bpy, sys
D = sys.argv[-1]; s = bpy.context.scene; s.view_settings.view_transform = 'Standard'
for k in ('tall', 'wide'): i = bpy.data.images.load(f'{D}/{k}/joy-050.png'); r = s.render.image_settings; r.file_format = 'WEBP'; r.quality = 80; r.color_mode = 'RGB'; i.scale(*((1920, 720) if k == 'wide' else (1080, 1148))); i.save_render(f'{D}/hero-{k}.webp', scene=s)
