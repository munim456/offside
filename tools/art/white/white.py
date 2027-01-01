"""blender -b --factory-startup --python white.py -- pictures IN_FOLDER OUT_FOLDER   |   film FRAMES_FOLDER OUT_FOLDER
Turns everything yellow in the finished pictures white and keeps the light and shade. Skin, grass and the real yellow card stay as they are."""
import bpy, sys, glob, os, numpy as np
A = sys.argv[sys.argv.index('--') + 1:]
step = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# hue where yellow starts (in full at the second number) and where it ends, for pictures with people
PEOPLE = (31, 37, 60, 70, .2, .38)
THINGS = (13, 20, 62, 74, .12, .25)   # no skin in the picture: orange shine counts as yellow too
METAL = {'trophy', 'time'}   # silver keeps the deep shine of the metal
KIND = dict(kit=THINGS, officials=THINGS, referee=THINGS, time=THINGS, trophy=THINGS, var=THINGS)
SKIP = {'fouls', 'redcard', 'cloth', 'man-a', 'man-b', 'man-c', 'balls', 'ballp', 'field'}
def white(c, k=PEOPLE, metal=False):
    mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-6; r, g, b = c[..., 0], c[..., 1], c[..., 2]
    h = np.where(mx == r, ((g - b) / d) % 6, np.where(mx == g, (b - r) / d + 2, (r - g) / d + 4)) * 60; s = d / (mx + 1e-6)
    w = step(h, k[0], k[1]) * (1 - step(h, k[2], k[3])) * step(s, k[4], k[5]); w = w[..., None]
    v = np.clip(mx * 1.02, 0, 1)[..., None] * np.array([.975, .97, .98], np.float32)
    if metal: y = (c @ np.array([.3, .59, .11], np.float32))[..., None]; v = np.clip(.12 + 1.02 * y ** 1.25 + .25 * np.clip(y - .75, 0, 1), 0, 1) * np.array([.97, .975, 1], np.float32)
    return c * (1 - w) + v * w
def near(m, r):
    """how much of the square around each pixel is in the mask"""
    p = np.pad(m.astype(np.float64), ((r + 1, r), (r + 1, r)), mode='edge').cumsum(0).cumsum(1); n = 2 * r + 1; return ((p[n:, n:] - p[:-n, n:] - p[n:, :-n] + p[:-n, :-n]) / n / n).astype(np.float32)
def film(c):
    """the Home film: a whole area of skin keeps its dim brown shadows, and the small spots in the crowd and the bright cream cloth turn white"""
    mx, mn = c.max(-1), c.min(-1); d = mx - mn + 1e-6; h = np.where(mx == c[..., 0], (c[..., 1] - c[..., 2]) / d * 60, 999); s = d / (mx + 1e-6)
    core = near((h > 6) & (h < 34) & (s > .25) & (mx > .08) & (mx < .93), 9) > .93; skin = step(near(core, 17), .004, .03)   # solid skin, and a little around it
    lo = np.minimum(24 + 9 * skin, 33 - 9 * step(mx, .5, .88)); k = .09 * step(mx, .82, .92); return white(c, (lo, lo + 5, 62, 74, .13 - k, .27 - 1.7 * k))
def load(p):
    im = bpy.data.images.load(p); W, H = im.size; a = np.empty(W * H * 4, np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(H, W, 4)
def save(a, p, kind, q=90):
    H, W = a.shape[:2]; im = bpy.data.images.new('o', W, H, alpha=True); im.alpha_mode = 'STRAIGHT'; im.pixels.foreach_set(a.astype(np.float32).ravel()); im.filepath_raw = p; im.file_format = kind; im.save(quality=q); bpy.data.images.remove(im)
if __name__ == '__main__':
    mode, src, out = A[0], os.path.abspath(A[1]), os.path.abspath(A[2]); os.makedirs(out, exist_ok=True)
    if mode == 'film':
        for p in sorted(glob.glob(src + '/c-*.png')): a = load(p); a[..., :3] = film(a[..., :3]); save(a, out + '/' + os.path.basename(p), 'PNG')
    else:
        for p in sorted(glob.glob(src + '/*.webp')):
            n = os.path.basename(p)[:-5]
            if n in SKIP or (len(A) > 3 and n not in A[3:]): continue
            a = load(p); c = white(a[..., :3], KIND.get(n, PEOPLE), n in METAL)
            if n == 'time':   # the brown shade on the metal rim
                c = np.where(a[..., :3].max(-1, keepdims=True) < .55, white(a[..., :3], (4, 10, 62, 74, .12, .25), True), c)
            if n == 'see-offside':   # the see-through red area on the grass stays red: below the stands only bright yellow changes
                low = int(a.shape[0] * .53); c[:low] = np.where(a[:low, :, :3].max(-1, keepdims=True) > .62, white(a[:low, :, :3], (36, 41, 60, 70, .3, .45)), a[:low, :, :3])
            if n == 'big-chain':   # the chain is now silver, a little darker so it shows on the white shirt
                m = step(np.abs(a[..., :3] - load(src + '/big-kit.webp')[..., :3]).max(-1), .05, .15)[..., None]; c = c * (1 - .5 * m)
            a[..., :3] = c; save(a, out + '/' + n + '.webp', 'WEBP', 88); print('DONE', n, os.path.getsize(p), os.path.getsize(out + '/' + n + '.webp'))
