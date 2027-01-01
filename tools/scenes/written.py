"""A word trodden into the snow at night, for the way to the texts (tools/ends.mjs). The snow is a height field on a plain seen from a hill;
two lights fall on it: the open sky from behind, low, and the lamp of the one who has walked the word. There is a wide form in one row and a tall one in two, and both also as they were before.

    node tools/scenes/lists.mjs && python -I tools/scenes/written.py wide && python -I tools/scenes/written.py tall
                          writes site/img/written.avif, unwritten.avif, written-tall.avif, unwritten-tall.avif and the small ones
"""
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates, zoom

FORM = sys.argv[1]; OUT = sys.argv[2] if len(sys.argv) > 2 else 'site/img'; S = float(sys.argv[3]) if len(sys.argv) > 3 else 1.5
WIDE = FORM == 'wide'
UW, UH, YH = (1600, 660, 76) if WIDE else (800, 860, 76)  # size in units, and the height of the horizon
W, H = int(UW * S), int(UH * S); rng = np.random.default_rng(3)
lin1 = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
lin = lambda h: np.array([lin1(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cloth(shape, scales, seed, octaves=6, gain=.55):
    r, out, amp = np.random.default_rng(seed), np.zeros(shape), 1.
    for o in range(octaves):
        s = [max(.8, v / 2 ** o) for v in scales]; k = [max(1, int(v / 3)) for v in s]; small = tuple(max(8, n // q + 2) for n, q in zip(shape, k))
        n = gaussian_filter(r.standard_normal(small), [a / q for a, q in zip(s, k)], mode='wrap'); n /= n.std()
        out += amp * zoom(n, [shape[0] / small[0], shape[1] / small[1]], order=1)[:shape[0], :shape[1]]; amp *= gain
    return (out - out.mean()) / out.std()

y, x = np.mgrid[0:H, 0:W].astype(float); x = (x + .5) / S; y = (y + .5) / S
# the plain: a camera 5.4 m above the snow, looking at the horizon. X to the right, Z away, in metres
F, HIGH, XC = (1100 if WIDE else 900), 5.4, UW / 2
dy = np.maximum(y - YH, 1.2); Z = HIGH * F / dy; X = (x - XC) * Z / F
def to_screen(X, Z): return XC + F * X / Z, YH + HIGH * F / Z

# the word as lines on the screen, so that it looks straight from here
words = json.load(open('.cache/words.json')); lines, joints = [], []
def lay(word, left, top, k, tall):
    first = len(lines)
    for l in words[word]['lines']: lines.append([(left + a * k, top + b * k * tall) for a, b in l])
    return lines[first:]
if WIDE: lay('WRITING', 62, 214, 1368 / words['WRITING']['w'], 1.36); END = (1470, 392)
else: lay('WRI', 52, 236, 24.6, 1.22); lay('TING', 52, 420, 24.6, 1.22); END = (708, 566)
weight = lambda yy: (9 + 11.5 * smooth(150, 420, yy)) if WIDE else (11 + 11 * smooth(200, 560, yy))
d = np.full((H, W), 1e3)
for l in lines:
    for (ax, ay), (bx, by) in zip(l, l[1:]):
        m = 34; box = (slice(max(0, int((min(ay, by) - m) * S)), int((max(ay, by) + m) * S)), slice(max(0, int((min(ax, bx) - m) * S)), int((max(ax, bx) + m) * S)))
        px, py = x[box] - ax, y[box] - ay; vx, vy = bx - ax, by - ay; t = np.clip((px * vx + py * vy) / (vx * vx + vy * vy), 0, 1)
        d[box] = np.minimum(d[box], np.hypot(px - t * vx, py - t * vy))
# snow: long low waves, ripples across the wind, crumbs
G = 26.; tz, tx = (2, 92), (-46, 46); shape = (int((tz[1] - tz[0]) * G), int((tx[1] - tx[0]) * G))
def ground(t, X, Z): return map_coordinates(t, [np.clip((Z - tz[0]) * G, 0, shape[0] - 1), np.clip((X - tx[0]) * G, 0, shape[1] - 1)], order=1, mode='nearest')
waves, ripples, crumbs = cloth(shape, (3.4 * G, 5 * G), 5, 3, .4), cloth(shape, (.5 * G, .8 * G), 6, 4, .6), cloth(shape, (.1 * G, .1 * G), 7, 2)
near = np.clip(18 / Z, .12, 1.5)                          # far away there are no crumbs to be seen
base = .13 * ground(waves, X, Z) + .0062 * ground(ripples, X, Z) * np.clip(near, 0, 1) + .0021 * ground(crumbs, X, Z) * np.clip(near, 0, 1) ** 2
edge = .6 * cloth((H, W), (16 * S, 26 * S), 9, 5, .62) + .5 * cloth((H, W), (2.6 * S, 4 * S), 19, 3, .6); wgt = weight(y); r = d - wgt / 2 - edge * wgt * .062
inside = smooth(1.2, -wgt * .20, r)
deep = .34 * inside * (1 + .07 * edge) - .046 * np.exp(-((r - 2.6) / 3.0) ** 2) * np.clip(1 + .75 * edge, 0, 2.4)   # what was in the way lies at the sides
# single steps: inside the word, from letter to letter, and from the edge of the picture to its beginning
prints = np.zeros((H, W))
def step(px, py, ax, ay, side, depth):
    k = weight(py) / 20; n = np.hypot(ax, ay) or 1; ax, ay = ax / n, ay / n; px, py = px - ay * side * 3.4 * k, py + ax * side * 2.2 * k; m = 12
    box = (slice(max(0, int((py - m) * S)), max(0, int((py + m) * S))), slice(max(0, int((px - m) * S)), max(0, int((px + m) * S))))
    if not prints[box].size: return
    u, v = x[box] - px, y[box] - py; a, b = u * ax + v * ay, -u * ay + v * ax
    prints[box] = np.maximum(prints[box], depth * smooth(1.25, .55, np.hypot(a / (5.6 * k * (abs(ax) + .55 * abs(ay))), b / (2.7 * k))))
def walk(a, b, depth, every=15):
    n = max(1, int(np.hypot(b[0] - a[0], (b[1] - a[1]) * 1.4) / (every * weight((a[1] + b[1]) / 2) / 20)))
    for i in range(n + 1): step(a[0] + (b[0] - a[0]) * i / n + rng.normal(0, .5), a[1] + (b[1] - a[1]) * i / n + rng.normal(0, .3), b[0] - a[0], b[1] - a[1], 1 if i % 2 else -1, depth)
for l in lines:
    for a, b in zip(l, l[1:]): walk(a, b, .10)
start = lines[0][0]; walk((-20, start[1] + (46 if WIDE else 60)), start, .13); walk(lines[-1][-1], END, .13)
for a, b in zip(lines, lines[1:]):
    if np.hypot(a[-1][0] - b[0][0], a[-1][1] - b[0][1]) > 3: walk(a[-1], b[0], .05, 19)
h = base - deep - prints * (1 - .0 * inside)
h = gaussian_filter(h, .55 * S)

gx, gy = np.gradient(h, axis=1) * S, np.gradient(h, axis=0) * S
Zy = -HIGH * F / dy ** 2; hX = gx / (Z / F); hZ = (gy - hX * (x - XC) / F * Zy) / Zy
lim = 2.2; hX, hZ = np.clip(hX, -lim, lim), np.clip(hZ, -lim, lim); n = np.stack([-hX, -hZ, np.ones_like(hX)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
jit = rng.random((H, W))
def shadow(lx, lz, rise, far, count=24):
    """how much of a light gets past the walls: lx, lz is the way to it on the ground, rise how steeply it stands"""
    open_ = np.ones((H, W))
    for i in range(count):
        t = (i + jit) * far / count + .015
        X2, Z2 = X + lx * t, np.maximum(Z + lz * t, 1); sx, sy = to_screen(X2, Z2)
        h2 = map_coordinates(h, [sy * S - .5, sx * S - .5], order=1, mode='nearest')
        open_ = np.minimum(open_, smooth(.05, -.02, h2 - h - rise * t))
    return gaussian_filter(open_, .5 * S)
moon = np.array([-.62, .70, .36]); moon /= np.linalg.norm(moon); flat = np.hypot(moon[0], moon[1])
m = np.clip((n * moon).sum(-1), 0, None) * shadow(moon[0] / flat, moon[1] / flat, moon[2] / flat, 1.7)
floor_ = smooth(-1, -wgt * .3, r); m *= 1 - .66 * floor_                       # strokes that run across are as deep in shade as the others
# the lamp in her hand, 1.05 m above the snow
lZ = HIGH * F / (END[1] - YH); lX = (END[0] - XC) * lZ / F + .36; vX, vZ, vY = lX - X, lZ - Z, 1.05 - h; dist = np.sqrt(vX ** 2 + vZ ** 2 + vY ** 2); plain = np.maximum(np.hypot(vX, vZ), .05)
lamp = np.clip((n[..., 0] * vX + n[..., 1] * vZ + n[..., 2] * vY) / dist, 0, None) * shadow(vX / plain, vZ / plain, vY / plain, 1.5) * 1 / (.55 + .50 * dist ** 1.32)
cave = np.clip(1 - .62 * inside * (1 - .4 * smooth(-wgt / 2, 0, r)) - 1.6 * prints, .2, 1)              # less of the open sky reaches the ground of it
haze = np.exp(-dy / 78)[..., None]
snow = lambda with_lamp: (lin('#2f3d56') * .62 * cave[..., None] + lin('#ced9ea') * .98 * m[..., None] * (.42 + .58 * np.exp(-dy / 230))[..., None] + (lin('#ffcf95') * 1.75 * lamp[..., None] if with_lamp else 0))
spark = (rng.random((H, W)) < .0011 / (1.5 / S) ** 2 * np.clip(near, .1, 1)) * rng.random((H, W)) * (dy > 40)
def paint(with_lamp):
    c = snow(with_lamp) + (gaussian_filter(spark, .45) * 2.4 * (.35 * m + (2.5 * lamp if with_lamp else 0)))[..., None] * lin('#ffffff')
    return c * (1 - .78 * haze) + .78 * haze * lin('#94a2b9')
# hoarfrost on the trees along the horizon, in two rows with mist between them
def firs(count, tall, seed, foot, keep):
    """firs along the horizon: a stem, and branches that get longer downwards. Worked out four times as fine and made small again"""
    r_, q, h_ = np.random.default_rng(seed), 3, int((YH + 8) * S); big = np.zeros((h_ * q, W * q)); T = S * q
    v, u = np.mgrid[0:h_ * q, 0:W * q].astype(float); v, u = (v + .5) / T, (u[0] + .5) / T
    for _ in range(count):
        at = r_.uniform(-10, UW + 10)
        if r_.random() > keep(at): continue
        high = r_.uniform(*tall); wide = high * r_.uniform(.14, .22); base_ = foot + r_.uniform(-.8, .8)
        x0, x1, y0, y1 = max(0, int((at - wide - 1) * T)), min(W * q, int((at + wide + 1) * T)), max(0, int((base_ - high - 1) * T)), min(h_ * q, int((base_ + 1) * T))
        if x1 <= x0 or y1 <= y0: continue
        t = np.clip((v[y0:y1, x0:x1] - (base_ - high)) / high, 0, 1); saw = (t * (4 + high / 4) + r_.random()) % 1
        half = wide * t ** .9 * (.45 + .55 * saw) * (1 + .16 * np.sin(at * 7 + t * 31)) + .2
        big[y0:y1, x0:x1] = np.maximum(big[y0:y1, x0:x1], smooth(.3, -.3, np.abs(u[x0:x1][None, :] - at) - half) * (t > 0) * (v[y0:y1, x0:x1] < base_))
    out = np.zeros((H, W)); out[:h_] = big.reshape(h_, q, W, q).mean((1, 3)); return out
def save(name, c, alpha, q):
    g = (rng.random((H, W, 1)) - .5) / 255 * 1.6
    im = Image.fromarray((np.dstack([np.clip(srgb(c) + g, 0, 1), np.clip(alpha, 0, 1)]) * 255 + .5).astype('uint8'), 'RGBA')
    im.save(f'{OUT}/{name}.avif', quality=q, speed=4); im.resize((W // 2, H // 2), Image.LANCZOS).save(f'{OUT}/{name}-small.avif', quality=q - 2, speed=4); return im
far, nearer = firs(int(UW / 2.1), (6, 17), 61, YH + 1, lambda a: .45 + .55 * np.sin(a / 73) ** 2), firs(int(UW / 5), (17, 40), 62, YH + 4, lambda a: max(0, np.sin(a / 118 + 1.1)) ** 3)
under = smooth(YH - .6, YH + .6, y); down = smooth(368, 580, y) if WIDE else smooth(585, 770, y)
def whole(with_lamp):
    c = paint(with_lamp); c = c * (1 - down[..., None]) + down[..., None] * lin('#131822')
    mist = np.exp(-((y - YH) / 40) ** 2) * .74; a = np.maximum(under, mist * smooth(0, 60, y)); c = np.where(under[..., None] > 0, c, lin('#94a2b9'))
    for t, col in ((far, '#7787a2'), (nearer, '#4a5a76')):
        shade = lin(col) * (.72 + .5 * smooth(YH - 40, YH, y))[..., None]; k = t[..., None] * .8; a2 = np.clip(t * .8 + a * (1 - t * .8), 0, 1); c = (shade * k + c * a[..., None] * (1 - k)) / np.maximum(a2, 1e-6)[..., None]; a = a2
    return c, a
tag = '' if WIDE else '-tall'
c, a = whole(True); im = save('written' + tag, c, a, 60)
h0 = h
if WIDE or True:
    # the same plain before anybody has walked over it
    h = gaussian_filter(base, .55 * S); gx, gy = np.gradient(h, axis=1) * S, np.gradient(h, axis=0) * S; hX = np.clip(gx / (Z / F), -lim, lim); hZ = np.clip((gy - gx / (Z / F) * (x - XC) / F * Zy) / Zy, -lim, lim)
    n = np.stack([-hX, -hZ, np.ones_like(hX)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); m = np.clip((n * moon).sum(-1), 0, None) * shadow(moon[0] / flat, moon[1] / flat, moon[2] / flat, 1.7, 8); cave = np.ones((H, W)); rng = np.random.default_rng(3)
    c, a = whole(False); save('unwritten' + tag, c, a, 58)
bg = Image.new('RGBA', im.size, '#2a3850'); bg.alpha_composite(im); bg.convert('RGB').resize((UW, UH), Image.LANCZOS).save(f'.cache/written{tag}-look.png')
