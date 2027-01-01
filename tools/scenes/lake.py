"""A frozen lake at night, for the part Writing of the front page (tools/front.mjs). Above the far shore everything is open: there hangs the
aurora, which a script draws, and its light lies on the ice. The picture has 1600 by 620 units, the far shore lies at 130, and somebody
with a lamp stands on the near one, with the feet at 1180, 262.

    python -I tools/scenes/lake.py         writes site/img/lake.avif and lake-small.avif
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, zoom
OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; S = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
W, H = 1600, 620; T = 2 * S; w, h = int(W * T), int(H * T)          # twice as fine, for the trees
lin1 = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
lin = lambda c: np.array([lin1(int(c[i:i + 2], 16) / 255) for i in (1, 3, 5)], np.float32)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
r = np.random.default_rng(61)
def cloth(scales, seed, octaves=5, gain=.5):
    q = np.random.default_rng(seed); k = 4; hh, ww = h // k, w // k; out, amp = np.zeros((hh, ww), np.float32), 1.
    for o in range(octaves):
        s = [max(.8, v * T / k / 2 ** o) for v in scales]; n = gaussian_filter(q.standard_normal((hh, ww)).astype(np.float32), s, mode='wrap'); out += amp * n / n.std(); amp *= gain
    out = zoom(out / out.std(), [h / hh, w / ww], order=1)[:h, :w]; return out
u, v = ((np.arange(w) + .5) / T).astype(np.float32), ((np.arange(h) + .5) / T).astype(np.float32); V, U = v[:, None], u[None, :]
def rough(parts): return sum(a * (lambda n: n / n.std())(gaussian_filter1d(r.standard_normal(w), s * T, mode='wrap')) for s, a in parts).astype(np.float32)
def firs(mask, top, n, high, keep, deep, sink=0):
    for _ in range(n):
        at = r.uniform(-14, 1614)
        if r.random() > keep(at): continue
        tall = r.uniform(*high) * r.uniform(.7, 1.12); foot = np.interp(at, u, top) + r.uniform(-1, deep); wide = tall * r.uniform(.15, .23)
        x0, x1, y0, y1 = max(0, int((at - wide - 2) * T)), min(w, int((at + wide + 2) * T)), max(0, int((foot - tall - 1) * T)), min(h, int((foot + 3) * T))
        if x1 <= x0 or y1 <= y0: continue
        t = np.clip((v[y0:y1, None] - (foot - tall)) / tall, 0, 1); saw = (t * (4 + tall / 4.5) + r.random()) % 1
        half = wide * t ** .9 * (.50 + .50 * saw) * (1 + .16 * np.sin(at * 7 + t * 31)) + .22
        end = (v[y0:y1, None] < foot + 3) if not sink else smooth(3, -sink, v[y0:y1, None] - foot + sink * .8 * np.abs((u[x0:x1][None, :] - at) / wide) ** 1.5 + 1.2 * np.sin(u[x0:x1][None, :] * 1.7 + at))
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], smooth(.30, -.30, np.abs(u[x0:x1][None, :] - at) - half) * (t > 0) * end)
    return mask
rgb, al = np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32)
def lay(c, m):
    global rgb, al
    m = np.clip(m, 0, 1).astype(np.float32); k = m + al * (1 - m); rgb = np.where(k[..., None] > 0, (c * m[..., None] + rgb * (al * (1 - m))[..., None]) / np.maximum(k, 1e-6)[..., None], c).astype(np.float32); al = k
LINE = 130.
# two chains of hills in the mist, and a wood along the far shore
mist = cloth((9, 90), 5)
for base, hi, scale, dark, pale in [(66, 13, 150, '#27334a', '#4e5f78'), (92, 9, 95, '#1e293b', '#46566d')]:
    top = base + rough([(scale, hi), (scale / 5, hi * .22), (9, .8), (3, .35)])
    d = np.clip((V - gaussian_filter1d(top, 20 * T)[None]) / 52, 0, 1) ** 1.1 * np.clip(.86 + .14 * mist, 0, 1.2); c = lin(dark) * (1 - d[..., None]) + lin(pale) * d[..., None]
    lay(c + (np.exp(-np.clip(V - top[None], 0, None) / 1.1) * .10)[..., None] * lin('#a9cfc4'), smooth(-.5, .5, V - top[None]) * (V < LINE))
wood = LINE - 6 + rough([(120, 2.6), (30, 1.2)]); m = firs(smooth(-.5, .5, V - wood[None]) * (V < LINE), wood, 1500, (6, 17), lambda a: .25 + .75 * np.sin(a / 83 + .7) ** 2, 5)
lay(np.broadcast_to(lin('#141d2b') + smooth(LINE - 12, LINE, V)[..., None] * (lin('#2f3d52') - lin('#141d2b')) * .5, (h, w, 3)), m * (V < LINE))
# the ice. It is dark glass near us and a mirror far away: the shore upside down in it, softer the nearer it comes
L = int(LINE * T); up_c, up_a = rgb[:L][::-1].copy(), al[:L][::-1].copy(); n = min(L, h - L)
soft = gaussian_filter(up_c * up_a[..., None], (2.2 * T, 1.2 * T, 0)), gaussian_filter(up_a, (2.2 * T, 1.2 * T)); k = np.zeros((h, w), np.float32); kc = np.zeros((h, w, 3), np.float32)
k[L:L + n] = soft[1][:n]; kc[L:L + n] = soft[0][:n] / np.maximum(soft[1][:n], 1e-4)[..., None]
deep = np.clip((V - LINE) / 330, 0, 1); below = (V >= LINE)
lay(np.broadcast_to(lin('#16202f'), (h, w, 3)), below * (.34 + .5 * deep))
lay(kc * .86, k * .62 * (1 - smooth(0, 92, V - LINE)))
# snow that the wind has left on it, in long strips that are wider the nearer they lie; cracks, and a thin light along the far shore
dist = np.clip(V - LINE, .5, None); q = np.random.default_rng(9); strips = np.zeros((h, w), np.float32)
base = cloth((7, 150), 33, 6, .6); rows = np.clip((30000 / (dist + 30)) % (H - 2), 0, H - 2); xs = ((U - 800) * 150 / (dist + 30) + 800 + 26 * np.sin(rows / 17)) % (W - 2)
strips = base[(np.broadcast_to(rows, (h, w)) * T).astype(int), (np.broadcast_to(xs, (h, w)) * T).astype(int)]
strips = gaussian_filter(strips, (.5 * T, 2.4 * T)); snow = smooth(.1, 1.7, strips) * smooth(3, 30, dist) * below
lay(np.broadcast_to(lin('#8fa3b8'), (h, w, 3)), snow * .30)
cr = np.zeros((h, w), np.float32)
for _ in range(46):
    y0 = LINE + 6 + 250 * q.random() ** 1.7; x0 = q.random() * 1600; ln = (60 + 340 * q.random()) * (y0 - LINE + 30) / 160; m_ = int(ln * T); a = (q.random() - .5) * .10; p = np.cumsum(q.standard_normal(m_)) * .012
    xx = ((x0 + np.arange(m_) / T) * T).astype(int); yy = ((y0 + a * np.arange(m_) / T + p) * T).astype(int); ok = (xx >= 0) & (xx < w) & (yy > L + 3) & (yy < h); fade = np.sin(np.pi * np.arange(m_) / m_)
    np.maximum.at(cr, (yy[ok], xx[ok]), (fade * (.3 + .7 * q.random()))[ok])
lay(np.broadcast_to(lin('#c7d6e2'), (h, w, 3)), gaussian_filter(cr, (.42 * T, .8 * T)) * .62)
lay(np.broadcast_to(lin('#b9cfd4'), (h, w, 3)), np.exp(-((V - LINE - .6) / 1.3) ** 2) * (.30 + .18 * np.clip(mist, -1, 1)))
lay(np.broadcast_to(lin('#6d8291'), (h, w, 3)), np.exp(-((V - LINE + 3) / 11) ** 2) * np.clip(.24 + .16 * mist, 0, .5))
# the near shore: snow, a low hill at the right
KX, KY = 1180., 262.
near = 418 - 158 * smooth(560, 1300, u) - 52 * smooth(1180, 1640, u) + 16 * np.exp(-((u - 420) / 260) ** 2) + rough([(110, 5), (30, 1.8), (7, .5)])
near += (KY - np.interp(KX, u, near)) * np.exp(-((u - KX) / 120) ** 2)
drift = cloth((20, 120), 71, 5, .55); lift = np.gradient(gaussian_filter(drift, (1.6 * T, 4 * T)), axis=0); lift = lift / lift.std()
d = np.clip((V - near[None]) / (560 - near[None]), 0, 1); body = lin('#47586c') * (1 - d[..., None]) ** 1.5 + lin('#0d111a') * (1 - (1 - d[..., None]) ** 1.5)
body = body * (1 + (.11 * lift * (1 - d))[..., None]); body = body + (np.exp(-np.clip(V - near[None], 0, None) / 7) * .085)[..., None] * lin('#b5e0d2')
lamp = np.exp(-(((U - KX - 24) / 74) ** 2 + ((V - KY - 9) / 17) ** 2)) + .22 * np.exp(-(((U - KX - 20) / 170) ** 2 + ((V - KY - 18) / 44) ** 2)); body = body + (lamp * (.34 + .07 * lift))[..., None] * lin('#ffd3a0')
m = smooth(-.5, .5, V - near[None]); m = np.maximum(m, smooth(-.3, .3, V - (near[None] - np.abs(gaussian_filter1d(r.standard_normal(w), .35 * T)) / .5 * .5)))
lay(body.astype(np.float32), m)
# a few firs close by, at the right, and thin dry grass
m = firs(np.zeros((h, w), np.float32), near, 190, (46, 178), lambda a: float(smooth(1395, 1640, a)) ** 1.4, 46, 9); lay(np.broadcast_to(lin('#0d131d'), (h, w, 3)), m)
rim = np.clip(m - np.roll(m, int(1.1 * T), 1), 0, 1); lay(np.broadcast_to(lin('#7fa39f'), (h, w, 3)), rim * .22)
stalks = np.zeros((h, w), np.float32)
for _ in range(210):
    at = r.choice([r.uniform(620, 1120), r.uniform(1240, 1480), r.uniform(-10, 420)]); tall = r.uniform(5, 17); bend = r.uniform(-.5, .9); foot = np.interp(at, u, near) + 2; t = np.linspace(0, 1, int(tall * T * 1.4))
    xx, yy = ((at + bend * tall * .5 * t ** 2) * T).astype(int), ((foot - tall * t) * T).astype(int); ok = (xx >= 0) & (xx < w); stalks[yy[ok], xx[ok]] = 1
lay(np.broadcast_to(lin('#1a2432'), (h, w, 3)), np.clip(gaussian_filter(stalks, .36 * T) * 2.6, 0, 1) * .8)
# down into the dark, in which the next picture begins
dark = smooth(452, 606, V); rgb = rgb * (1 - dark[..., None]) + lin('#0b0d13') * dark[..., None]; al = np.maximum(al, dark * below)
g = (r.random((h, w, 1)) - .5) / 255 * 1.6
im = Image.fromarray((np.dstack([np.clip(srgb(rgb) + g, 0, 1), np.clip(al, 0, 1)]) * 255 + .5).astype('uint8'), 'RGBA').resize((int(W * S), int(H * S)), Image.LANCZOS)
im.save(f'{OUT}/lake.avif', quality=60, speed=4); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{OUT}/lake-small.avif', quality=58, speed=4)
look = Image.new('RGBA', im.size, '#2b4a50'); look.alpha_composite(im); look.convert('RGB').resize((1300, 504), Image.LANCZOS).save('.cache/lake-look.png')
