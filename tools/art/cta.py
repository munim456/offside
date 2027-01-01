"""The 3D pictures on the two Home buttons, rendered with the graphics card.
blender -b --factory-startup --python cta.py -- OUT_FOLDER SIZE SAMPLES [watch] [test]"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); A = sys.argv[sys.argv.index('--') + 1:]
from lib import *
import lib
src = open(HERE + '/props.py', encoding='utf-8').read(); exec(src[src.index('def rbox'):src.index('R={}')])
def ready(size, spp):
    s = reset(size, size, spp); pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.refresh_devices()
    for d in pr.devices: d.use = d.type == 'OPTIX'
    s.cycles.device = 'GPU'; s.cycles.denoising_use_gpu = True; s.cycles.max_bounces = 8; s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'; s.view_settings.exposure = 0
    # a dark room with bright panels gives crisp studio shine
    world('#4a2530', .5); area((3.8, -5, 6), (0, 0, 0), 2.2, 520, '#fff6f2'); area((-5.5, -3.5, 2.5), (0, 0, 0), 3, 170, '#ffd9e2'); area((-1, 5, 4.5), (0, 0, .3), 2.4, 620, '#ffffff'); area((.5, -7, -2.5), (0, 0, 0), 4, 40, '#ff6d8f')
def watch():
    ball((.1, -.35, -.42), .74, (.55, .3, .35), dark='#5a0a20', res=8)
    v, f = capsule((-.62, .35, -1.12), (-.3, .35, 1.2), .05, .05); mesh('pole', v, f, mat('pole', '#f4f1f2', .2, coat=1))
    w = wave(1.42, .98, mat('red', '#c20d2b', .5, coat=.15), mat('white', '#ffffff', .5, coat=.15), n=110, amp=.14); w.location = (-.315, .35, 1.16); w.rotation_euler = (math.radians(90), math.radians(8), 0)
    return (1.1, -9, 1.7), (.12, 0, .02), 2.62
def test():
    m = mat('body', '#ffffff', .16, coat=1); k = mat('slot', '#3a0512', .35); red = mat('ring', '#b3123a', .25, coat=1); metal = mat('metal', '#f0eef0', .15, metal=1)
    card = rbox((.42, .62, .28), (1.05, .05, 1.5), .03, mat('card', '#d00f28', .3, coat=.8), rot=(0, 17, 0))
    o0 = set(bpy.context.scene.objects)
    cyl((-.25, 0, 0), .62, .64, m, (90, 0, 0), .1); rbox((.5, 0, .36), (1.3, .52, .42), .1, m); rbox((-.02, 0, .6), (.36, .38, .12), .02, k)
    cyl((-.25, -.325, 0), .41, .04, red, (90, 0, 0), .012); cyl((-.25, -.35, 0), .3, .035, m, (90, 0, 0), .012); torus((-.97, 0, .16), .17, .045, metal, (90, 0, 0))
    P = [(-1.08 - .2 * math.sin(t * 1.5), .05 * t, .04 - .3 * t) for t in np.linspace(0, 3.1, 60)]; union('cord', [capsule(p, q, .05, .05, 14, 4) for p, q in zip(P, P[1:])], mat('cord', '#c8173f', .5), 0)
    r = link(bpy.data.objects.new('whistle', None))
    for o in list(bpy.context.scene.objects):
        if o not in o0 and o is not r: o.parent = r
    r.location = (.02, -.3, -.34); r.rotation_euler = (0, math.radians(-10), math.radians(-8)); return (2.3, -9, 2.6), (.02, 0, .0), 2.75
if __name__ == '__main__':
    lib.OUT = os.path.abspath(A[0]).replace('\\', '/') + '/'; os.makedirs(lib.OUT, exist_ok=True)
    for n in A[3:] or ['watch', 'test']:
        ready(int(A[1]), int(A[2])); a, b, z = globals()[n](); cam(a, b, ortho=z); render('cta-' + n)
