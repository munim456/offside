import bpy,sys
W=sys.argv[-1];s=bpy.context.scene;s.view_settings.view_transform='Standard'
for k,f in(('wide','joy-050'),('tall','hit-014')):
    i=bpy.data.images.load(f'{W}/{k}/{f}.png');r=s.render.image_settings;r.file_format='WEBP';r.quality=80;r.color_mode='RGB';i.save_render(f'{W}/hero-{k}.webp',scene=s)
