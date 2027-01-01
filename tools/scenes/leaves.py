"""Afternoon on a wall under a tree: the shadow of the boughs, each smeared by the picture of the Sun, and the small suns that fall through the gaps of the crown.
   The leaves are those of site/js/shade.js.

    python -I tools/scenes/leaves.py         writes site/img/boughs.avif, suns.avif and the small ones
"""
import sys
import numpy as np, cv2
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; K = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5; W, H = 1600, 860; w, h = int(W * K), int(H * K)
r = np.random.default_rng(12)
def bez(p, q, a, b, n=9): t = np.linspace(0, 1, n)[1:, None]; return (1 - t) ** 3 * p + 3 * (1 - t) ** 2 * t * q + 3 * (1 - t) * t * t * a + t ** 3 * b
def leaf(x, y, a, l, wd, b, k):
    P = [(0, 0), (.04, .2), (.19, .46), (.41, .48), (.62, .5), (.76, .31), (.86, .14), (.9, .07), (.95, .025), (1.02, 0), (.95, -.03 * k), (.9, -.08 * k), (.85, -.15 * k), (.75, -.33 * k), (.62, -.5 * k), (.41, -.48 * k), (.19, -.46 * k), (.04, -.2 * k), (0, 0)]
    q = np.array(P, float); n = q[:, 1] * wd + b * q[:, 0] ** 2; c, s = np.cos(a), np.sin(a); q = np.stack([x + (q[:, 0] * c - n * s) * l, y + (q[:, 0] * s + n * c) * l], 1)
    return np.concatenate([bez(*q[i:i + 4]) for i in range(0, 18, 3)])
def grown(x, y, a, l, c, N, wild):
    out = [(x, y, a)]
    for i in range(N): px, py, pa = out[-1]; q = pa + c / N + (r.random() - .5) * wild; out.append((px + np.cos(q) * l / N, py + np.sin(q) * l / N, q))
    return np.array(out)
def on(p, t): f = min(max(t, 0), .9999) * (len(p) - 1); i = int(f); return p[i] + (p[i + 1] - p[i]) * (f - i)
def line(m, pts, wide): cv2.polylines(m, [np.round(np.asarray(pts)[:, :2] * K * 16).astype(np.int32)], False, 1.0, max(1, round(wide * K)), cv2.LINE_AA, 4)
def twig(m, x, y, a, l, c, n, s):
    p = grown(x, y, a, l, c, 12, .12); line(m, p, 2.6)
    for i in range(n):
        last = i == n - 1; t = 1 if last else .06 + .9 * i / (n - 1) + (r.random() - .5) * .05; px, py, pa = on(p, t); side = 1 if i % 2 else -1
        size = s * (.5 + .62 * np.sin(np.pi * (.14 + .66 * t))) * (.72 + .5 * r.random()); half = .22 + r.random() * .34 if r.random() < .3 else .66 + r.random() * .34
        turn = pa + (r.random() - .5) * .4 if last else pa + side * (.92 - .34 * t + (r.random() - .5) * .62); st = size * (.08 + .08 * r.random()); sx, sy = px + np.cos(turn) * st, py + np.sin(turn) * st
        line(m, [(px, py), (sx, sy)], 1.8)
        L = leaf(sx, sy, turn + (r.random() - .5) * .3, size * (.8 + .2 * r.random()), .56 * half, (r.random() - .5) * .3 + side * .07, .8 + r.random() * .3)
        cv2.fillPoly(m, [np.round(L * K * 16).astype(np.int32)], 1.0, cv2.LINE_AA, 4)
def bough(m, x, y, a, l, c, twigs, n, s, wide=6):
    p = grown(x, y, a, l, c, 16, .16); line(m, p, wide)
    for i in range(twigs):
        last = i == twigs - 1; t = 1 if last else .1 + .84 * i / (twigs - 1) + (r.random() - .5) * .05; q = on(p, t); side = 1 if i % 2 else -1; size = s * (.8 + .4 * r.random())
        twig(m, q[0], q[1], q[2] if last else q[2] + side * (.72 + (r.random() - .5) * .5), size * 3.2 * (.7 + .6 * r.random()) * (1 if last else 1.1 - .35 * t), (r.random() - .5) * 1.1 - side * .3, round(n * (.75 + r.random() * .5)), size)
def sun(rad): n = int(np.ceil(rad * K)) + 1; y, x = np.mgrid[-n:n + 1, -n:n + 1]; k = np.clip(rad * K + .5 - np.hypot(x, y), 0, 1); return (k / k.sum()).astype(np.float32)
D = np.pi / 180; light = np.ones((h, w), np.float32)
# the upper edge of the last window lies at y = 100
LAYERS = [(2.6, .62, [(1650, 90, 168 * D, 620, .34, 12, 8, 76, 7), (1660, 330, 196 * D, 330, -.35, 7, 7, 66, 5), (-40, 60, 16 * D, 500, .46, 10, 8, 74, 6), (-50, 330, 4 * D, 210, .5, 5, 6, 62, 5)]),
          (8, .5, [(1660, 210, 186 * D, 760, -.25, 13, 7, 96, 7), (420, -40, 52 * D, 560, -.4, 11, 7, 92, 7), (-60, 300, -4 * D, 420, .35, 8, 6, 90, 6), (900, -40, 64 * D, 380, .3, 8, 7, 88, 6)]),
          (20, .5, [(760, -80, 96 * D, 520, .5, 10, 7, 134, 10), (1700, 0, 152 * D, 900, .1, 14, 7, 138, 12), (-120, 0, 28 * D, 760, .1, 12, 7, 134, 12), (1720, 520, 196 * D, 460, .2, 8, 6, 124, 9), (-80, 560, -14 * D, 320, .2, 6, 6, 120, 9)])]
for rad, dark, boughs in LAYERS:
    m = np.zeros((h, w), np.float32)
    for b in boughs: bough(m, *b)
    light *= 1 - dark * np.clip(cv2.filter2D(m, -1, sun(rad), borderType=cv2.BORDER_REPLICATE), 0, 1)
y = (np.arange(h) + .5)[:, None] / K; x = (np.arange(w) + .5)[None] / K
def smooth(p, q, v): t = np.clip((v - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
# the crown itself keeps most of the light off, more so at the sides. Downwards it lets go, where the words of the foot are
crown = .34 * (1 - smooth(120, 720, y)) * (.8 + .2 * np.abs(x / W * 2 - 1))
light = (1 - (1 - light) * (1 - .9 * smooth(560, 830, y))) * (1 - crown)
shade = (1 - light) * smooth(-6, 250, y)          # it begins softly, for above it is only air
def save(name, rgb, a):
    Image.fromarray(np.dstack([np.full((h, w), v, np.uint8) for v in rgb] + [(np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)]), 'RGBA').save(f'{OUT}/{name}.avif', quality=52, speed=4)
save('boughs', (0x18, 0x25, 0x2c), shade)
# the small suns that have not gathered: a few, under the edge of the crown
s = np.zeros((h, w), np.float32)
for rad, n, k in ((12, 60, .34), (18, 30, .46), (24, 10, .56)):
    p = np.zeros((h, w), np.float32); got = 0
    while got < n:
        px, py = r.random() * W, 110 + r.random() * 640
        if 236 < py < 452 and 30 < px < 1570: continue                                              # there is the word
        if r.random() > np.exp(-((py - 350) / 190) ** 2): continue
        p[int(py * K) % h, int(px * K)] += (.35 + .65 * r.random()); got += 1
    kern = sun(rad); kern = kern / kern.max(); s += k * cv2.GaussianBlur(cv2.filter2D(p, -1, kern, borderType=cv2.BORDER_CONSTANT), (0, 0), 1.6 * K)
s = np.clip(1 - np.exp(-1.25 * s), 0, 1) * .92
s *= smooth(30, 190, y)
save('suns', (0xff, 0xf6, 0xe0), s)
for n in ('boughs', 'suns'): i = Image.open(f'{OUT}/{n}.avif'); i.resize((w // 2, h // 2), Image.LANCZOS).save(f'{OUT}/{n}-small.avif', quality=48, speed=4)
t = smooth(0, 820, y); g = np.array([0x5a, 0x69, 0x6e]) * (1 - t)[..., None] + np.array([0xc3, 0xcd, 0xc9]) * t[..., None]; g = np.broadcast_to(g, (h, w, 3)).copy()
g = g * (1 - shade[..., None]) + np.array([0x18, 0x25, 0x2c]) * shade[..., None]; g = g * (1 - s[..., None]) + np.array([255, 246, 224]) * s[..., None]
Image.fromarray(g.clip(0, 255).astype(np.uint8)).resize((1300, 699), Image.LANCZOS).save('.cache/leaves-look.png')
