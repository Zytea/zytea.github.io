"""A clear night over the mountains, for the way to the Sky (tools/ends.mjs): the bright stars of the site's own catalogue where they really
stand, the Milky Way along its true line with the dark clouds in it, faint stars as thick as it is bright, and ridges in the mist.

    node tools/scenes/lists.mjs && python -I tools/scenes/night.py         writes site/img/night.avif, ridge.avif and the small ones
"""
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, zoom

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'
S = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
W, H = int(1600 * S), int(720 * S)                       # 1600 by 720 units
rng = np.random.default_rng(7)
lin1 = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
lin = lambda h: np.array([lin1(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cloth(shape, scales, seed, octaves=6, gain=.55, ridged=False):
    """noise with its own size in both directions; ridged makes threads of it"""
    r, out, amp = np.random.default_rng(seed), np.zeros(shape), 1.
    for o in range(octaves):
        s = [max(.8, v / 2 ** o) for v in scales]; k = [max(1, int(v / 3)) for v in s]; small = tuple(max(8, n // q + 2) for n, q in zip(shape, k))
        n = gaussian_filter(r.standard_normal(small), [a / q for a, q in zip(s, k)], mode='wrap'); n /= n.std()
        n = zoom(n, [shape[0] / small[0], shape[1] / small[1]], order=1)[:shape[0], :shape[1]]
        out += amp * ((1 - 2 * np.abs(n)) if ridged else n); amp *= gain
    return (out - out.mean()) / out.std()

# the camera. Any great circle is the horizon of some place at some hour, so the sky may be turned as the picture needs it, but not mirrored
def vec(a, d): return np.array([np.cos(d) * np.cos(a), np.cos(d) * np.sin(a), np.sin(d)])
POLE, CORE = vec(np.radians(192.85948), np.radians(27.12825)), vec(np.radians(266.405), np.radians(-28.936))
EAST = np.cross(POLE, CORE)                              # galactic longitude 90
def gal(l, b): l, b = np.radians(l), np.radians(b); return np.cos(b) * np.cos(l) * CORE + np.cos(b) * np.sin(l) * EAST + np.sin(b) * POLE
F, MX, MY = 900 * S, 1120 * S, 430 * S                   # the middle of the Milky Way comes to MX, MY
turn = np.radians(float(sys.argv[3]) if len(sys.argv) > 3 else 52)
look = gal(3, 0); along = EAST - EAST.dot(look) * look; along /= np.linalg.norm(along); pole = np.cross(look, along)
# along points up to the right; the pole is then a quarter turn clockwise from it, as it is for eyes inside the sphere
north = -pole if pole.dot(POLE) < 0 else pole
right = np.cos(turn) * along + np.sin(turn) * north; up = np.sin(turn) * along - np.cos(turn) * north
assert np.allclose(np.cross(look, up), right), 'mirrored'
y, x = np.mgrid[0:H, 0:W].astype(float) + .5
d = look[:, None, None] + right[:, None, None] * ((x - MX) / F) + up[:, None, None] * ((MY - y) / F); d /= np.linalg.norm(d, axis=0)
b = np.degrees(np.arcsin(np.tensordot(POLE, d, 1))); l = np.degrees(np.arctan2(np.tensordot(EAST, d, 1), np.tensordot(CORE, d, 1)))
sky_up = up; print('seen from latitude', round(np.degrees(np.arcsin(sky_up[2]))))

# clouds and threads are woven in the sky's own coordinates, so they follow the band
P = 14 * S / 1.5 * 1.4; TL, TB = (-100, 190), (-70, 70); shape = (int((TB[1] - TB[0]) * P), int((TL[1] - TL[0]) * P))
def of(t, warp=0): return map_coordinates(t, [(b - TB[0]) * P + warp, (l - TL[0]) * P + warp], order=1, mode='nearest')
big, mid_, fine = cloth(shape, (5 * P, 14 * P), 3, 5), cloth(shape, (2.2 * P, 4.5 * P), 4, 7, .64), cloth(shape, (1.0 * P, 1.9 * P), 11, 6, .72, True)
w = cloth(shape, (2.2 * P, 4 * P), 21, 4) * .42 * P
B, M, N = of(big), of(mid_), of(fine, map_coordinates(w, [(b - TB[0]) * P, (l - TL[0]) * P], order=1))
wide = 6.2 + 1.6 * np.exp(-((l - 76) / 18) ** 2)
disc = np.exp(-(np.abs(b - .4 - .8 * B) / (wide + 2.2 * (b > .4))) ** 1.3) * (.62 + .5 * np.exp(-((l - 10) / 40) ** 2))
bulge = 1.15 * np.exp(-(((l - 1.5) / 11.5) ** 2 + ((b + 2.2) / 6.8) ** 2)) + .55 * np.exp(-(((l - 1) / 22) ** 2 + ((b - 2) / 12) ** 2)) + .5 * np.exp(-(((l - 3) / 10) ** 2 + ((b - 8.4) / 3) ** 2))
stars = .55 * np.exp(-(((l - 27) / 5) ** 2 + ((b + 2.8) / 2.6) ** 2)) + .4 * np.exp(-(((l - 14) / 5) ** 2 + ((b + 2) / 2.4) ** 2)) + .35 * np.exp(-(((l - 48) / 11) ** 2 + ((b + 4) / 4) ** 2)) + .5 * np.exp(-(((l - 74) / 9) ** 2 + ((b - 1) / 4) ** 2))
band = (disc + bulge + stars) * np.clip(1 + .14 * M + .05 * N, .3, 2)
# the dark clouds that split it in two, thin threads at their edges
line = 1.5 + 2.2 * np.exp(-((l - 32) / 17) ** 2) - 1.0 * np.exp(-((l - 60) / 14) ** 2) + .8 * np.sin(np.radians(l * 9))
thick = 1.15 + 1.0 * np.exp(-((l - 30) / 13) ** 2) + .7 * np.exp(-((l - 2) / 9) ** 2)
tau = 2.3 * np.exp(-(np.abs(b - line - .75 * M) / thick) ** 1.6) * smooth(-40, -8, l) * (1 - smooth(82, 104, l))
tau += 1.2 * np.exp(-(((l + 1) / 8) ** 2 + ((b - 5.2 - .7 * M) / .9) ** 2)) + .9 * np.exp(-(((l - 15) / 11) ** 2 + ((b - 7 - 1.2 * M) / 1.0) ** 2)) + .5 * np.exp(-(((l - 8) / 7) ** 2 + ((b + 4.6 - M) / .8) ** 2))
tau = tau * np.clip(.82 + .46 * N + .30 * M, 0, 2.6) + .10 * np.clip(N + .6 * M, 0, 2) * np.exp(-(b / 9) ** 2)
band = band * np.exp(-tau)

light = np.zeros((H, W, 3)) + lin('#121a28')
low = smooth(60 * S, 640 * S, y)[..., None]
light = light * (1 - low) + low * lin('#33435c')
# the first pale light behind the mountains, and mist in it
glow = np.exp(-((y - 622 * S) / (150 * S)) ** 2) * (.20 + .80 * np.exp(-((x - 980 * S) / (560 * S)) ** 2))
light += (glow * .40)[..., None] * lin('#dccbc4')
glow = np.exp(-((y - 640 * S) / (60 * S)) ** 2) * (.35 + .65 * np.exp(-((x - 980 * S) / (640 * S)) ** 2)); light += (glow * .30)[..., None] * lin('#f3e4d6')
warm = np.exp(-(((l - 1) / 15) ** 2 + ((b + 1) / 11) ** 2))[..., None]; reach = 1 - .55 * smooth(420 * S, 640 * S, y)
light += (band * .245 * reach)[..., None] * (lin('#b9c9e2') * (1 - warm) + lin('#f0dcc6') * warm)
# faint stars, as many as there is light
dense = (gaussian_filter(band, 2 * S) * .042 + .0016) * (1.5 / S) ** 2
pick = rng.random((H, W)) < dense
faint = np.zeros((H, W)); faint[pick] = rng.pareto(2.1, pick.sum()) * .14 + .05; faint = np.minimum(faint, 1.8)
fall = 1 - .9 * smooth(360 * S, 610 * S, y)              # the air near the ground takes them away
light += ((gaussian_filter(faint, .42 * S) * 1.05 * S ** 2) * fall)[..., None] * lin('#e6edf8')
seen = 0
for ra, dec, mag, name, _ in json.load(open('.cache/stars.json')):
    v = vec(ra, dec); z = v.dot(look)
    if z < .2: continue
    px, py = MX + v.dot(right) / z * F, MY - v.dot(up) / z * F
    if not (4 < px < W - 4 and 4 < py < 640 * S): continue
    seen += 1; r = (.62 + 1.25 * np.clip((4.6 - mag) / 4.6, 0, 1.15) ** 1.5) * S / 1.5; a = np.clip(.5 + (4.4 - mag) * .28, .4, 1.6); g = int(60 * S)
    x0, x1, y0, y1 = max(0, int(px) - g), min(W, int(px) + g), max(0, int(py) - g), min(H, int(py) + g)
    q = np.hypot(x[y0:y1, x0:x1] - px, y[y0:y1, x0:x1] - py)
    s = a * smooth(r + .7, r - .7, q) * 1.3 + .22 * a * np.exp(-q / (2.6 * r)) + .035 * a * np.exp(-q / (11 * r))
    light[y0:y1, x0:x1] += (s * fall[y0:y1, x0:x1])[..., None] * lin('#f4f7fd')
print(seen, 'bright stars')

# ridges: the farther, the lighter, and mist stands between them
def ridge(base, high, scale, seed, rough=.5):
    r, out, amp = np.random.default_rng(seed), np.zeros(W), 1.
    for o in range(8):
        v = gaussian_filter1d(r.standard_normal(2 * W), max(.8 * S, scale * S / 2 ** o), mode='wrap')[:W]; out += amp * v / v.std(); amp *= rough
    return base * S - high * S * (out / out.std())
for base, high, scale, seed, dark, pale in [(566, 14, 150, 24, '#4b5b74', '#7c879a'), (600, 13, 120, 5, '#36465e', '#66748a'), (638, 12, 80, 8, '#253348', '#4b5b73')]:
    top = ridge(base, high, scale, seed); inside = smooth(-.6, .6, y - top[None, :])[..., None]
    down = np.clip((y - gaussian_filter1d(top, 26 * S)[None, :] + 2 * S) / (80 * S), 0, 1)[..., None] ** .8
    c = lin(dark) * (1 - down) + lin(pale) * down; c = c + (np.exp(-((x - 980 * S) / (520 * S)) ** 2)[..., None] * .35 * down) * lin('#cdb9b0')
    edge = (np.exp(-np.clip(y - top[None, :], 0, None) / (1.2 * S)) * .13)[..., None]
    light = light * (1 - inside) + inside * (c + edge * lin('#c2d0e4'))
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def save(name, rgb, alpha, quality):
    im = Image.fromarray((np.dstack([np.clip(rgb, 0, 1), np.clip(alpha, 0, 1)]) * 255 + .5).astype('uint8'), 'RGBA')
    return im
g = (rng.random((H, W, 1)) - .5) / 255 * 1.8
full = save('night', srgb(light) + g, smooth(0, 150 * S, y), 58)
full.save(f'{OUT}/night.avif', quality=58, speed=4); full.resize((W // 2, H // 2), Image.LANCZOS).save(f'{OUT}/night-small.avif', quality=56, speed=4)


# the ridge with the observatory and the ground near us. The dome is a drawing of its own behind it: it stands at x = 1000 on the height 70
HN = 340; h2, w2 = int(HN * S * 2), W * 2; T = 2 * S     # worked out twice as fine, for the trees
y, x = np.mgrid[0:h2, 0:w2].astype(float) + .5; u, v = x[0] / T, y / T
r1 = np.random.default_rng(40)
def rough(parts): return sum(a * (lambda n: n / n.std())(gaussian_filter1d(r1.standard_normal(w2), s * T, mode='wrap')) for s, a in parts)
def firs(mask, top, n, high, keep, deep):
    """a wood on a ridge: each tree is a stem with branches that get longer downwards"""
    for _ in range(n):
        at = r1.uniform(-12, 1612)
        if r1.random() > keep(at): continue
        tall = r1.uniform(*high) * r1.uniform(.7, 1.12); foot = np.interp(at, u, top) + r1.uniform(-1, deep); wide = tall * r1.uniform(.15, .23)
        x0, x1, y0, y1 = max(0, int((at - wide - 2) * T)), min(w2, int((at + wide + 2) * T)), max(0, int((foot - tall - 1) * T)), min(h2, int((foot + 3) * T))
        if x1 <= x0 or y1 <= y0: continue
        t = np.clip((v[y0:y1, x0:x1] - (foot - tall)) / tall, 0, 1); saw = (t * (4 + tall / 4.5) + r1.random()) % 1
        half = wide * t ** .9 * (.50 + .50 * saw) * (1 + .16 * np.sin(at * 7 + t * 31)) + .22
        mask[y0:y1, x0:x1] = np.maximum(mask[y0:y1, x0:x1], smooth(.30, -.30, np.abs(u[x0:x1][None, :] - at) - half) * (t > 0) * (v[y0:y1, x0:x1] < foot + 3))
    return mask
def over(under, a, c, m): m = np.clip(m, 0, 1)[..., None]; k = m + a[..., None] * (1 - m); return np.where(k > 0, (c * m + under * a[..., None] * (1 - m)) / np.maximum(k, 1e-6), c), k[..., 0]
away = np.abs(u - 1012); flat = smooth(196, 150, away)
hill = 70 + 74 * (1 - np.exp(-(np.clip(away - 150, 0, None) / 330) ** 1.35)) + 10 * smooth(1300, 1600, u) + rough([(46, 2.2), (15, 1.3), (5, .5)]) * (1 - flat)
hill = hill * (1 - flat) + 70 * flat + rough([(9, .25)])
m1 = firs(smooth(-.5, .5, v - hill[None, :]), hill, 900, (8, 17), lambda a: smooth(168, 250, abs(a - 1012)) * (.55 + .45 * np.sin(a / 61) ** 2), 26)
near = 176 - 44 * smooth(760, 150, u) + 26 * np.exp(-((u - 1010) / 240) ** 2) - 34 * smooth(1260, 1600, u) + rough([(70, 3), (18, 1.2), (5, .5)])
m2 = firs(smooth(-.5, .5, v - near[None, :]), near, 420, (22, 52), lambda a: np.clip(smooth(1330, 1480, a) + smooth(230, 60, a), 0, 1), 34)
grass = near[None, :] - np.abs(gaussian_filter1d(r1.standard_normal(w2), .35 * T)) / .5 * 1.6
m2 = np.maximum(m2, smooth(-.4, .4, v - grass))
drift = cloth((h2 // 6, w2 // 6), (16 * T / 6, 90 * T / 6), 31, 4, .5); drift = zoom(drift, [h2 / drift.shape[0], w2 / drift.shape[1]], order=1)[:h2, :w2]
far1 = np.clip((v - gaussian_filter1d(hill, 30 * T)[None, :] - 16 - 9 * drift) / 104, 0, 1)[..., None]
far1 = .82 * far1 ** 1.25 * (1 - .35 * smooth(520, 200, u)[None, :, None])
c1 = lin('#141d2b') * (1 - far1) + far1 * (lin('#66768f') * (1 - .5 * np.exp(-((u - 960) / 460) ** 2)[None, :, None]) + lin('#918c94') * .5 * np.exp(-((u - 960) / 460) ** 2)[None, :, None])
rim = np.clip(m1 - np.roll(m1, int(1.0 * T), 0), 0, 1); c1 = c1 + rim[..., None] * lin('#aebfd6') * .30
c2 = lin('#0e141e') + smooth(150, 330, v)[..., None] * (lin('#141b28') - lin('#0e141e')); rim = np.clip(m2 - np.roll(m2, int(1.0 * T), 0), 0, 1); c2 = c2 + rim[..., None] * lin('#9fb0c8') * .16
c, a = over(c1, m1, c2, m2); a = a * (1 - smooth(268, 336, v))
im = save('ridge', srgb(c), a, 60).resize((W, int(HN * S)), Image.LANCZOS)
im.save(f'{OUT}/ridge.avif', quality=62, speed=4); im.resize((W // 2, int(HN * S / 2)), Image.LANCZOS).save(f'{OUT}/ridge-small.avif', quality=58, speed=4)
print('near ground at 660:', round(float(np.interp(660, u, near)), 1), ' at 1010:', round(float(np.interp(1010, u, near)), 1))
