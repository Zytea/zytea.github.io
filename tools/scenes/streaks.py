"""Thin layers of cloud over the horizon of a morning: long, flat below, lit by a Sun that stands behind them (tools/ends.mjs).

    python -I tools/scenes/streaks.py         writes site/img/streaks.avif and streaks-small.avif
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'
S, W, H, SUN = 1.5, 2400, 630, 1130 * 1.5               # 1600 by 420 units, its lower edge is the horizon
rng = np.random.default_rng(4)
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
lin = lambda h: np.array([(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def noise1(n, scale, octaves=5, gain=.55):
    out, amp = np.zeros(n), 1.
    for o in range(octaves):
        v = gaussian_filter1d(rng.standard_normal(n), max(1, scale / 2 ** o), mode='wrap'); out += amp * v / v.std(); amp *= gain
    return out / out.std()
y, x = np.mgrid[0:H, 0:W].astype(float) + .5
up = (H - y) / S                                        # units over the horizon
thick, edge = np.zeros((H, W)), np.zeros((H, W))
# a bank: where it lies, how high it is, where it begins and ends, how dense
banks = [(14, 9, -80, 1700, .75), (27, 7, 150, 900, .7), (40, 10, 820, 1660, .62), (58, 12, -60, 620, .58), (74, 7, 980, 1420, .74), (96, 16, 700, 1290, .5),
         (112, 9, 60, 480, .5), (131, 6, 1050, 1610, .62), (158, 12, 1190, 1660, .42), (176, 8, 260, 760, .36), (214, 14, 830, 1240, .34), (246, 9, 1310, 1660, .3), (290, 16, 120, 640, .22), (330, 11, 900, 1500, .2)]
for at, high, a, b, much in banks:
    mid, long = (a + b) / 2, (b - a) / 2
    along = np.clip(1 - (np.abs(x[0] / S - mid) / long) ** 2.6, 0, None) ** .7
    top = high * along * np.clip(1 + .42 * noise1(W, 130 * S) + .2 * noise1(W, 22 * S, 4), .12, 2.4)
    low = high * .5 * along * np.clip(1 + .5 * noise1(W, 190 * S), .1, 2)
    base = at + 2.2 * noise1(W, 420 * S, 2)
    h = np.where(up > base, (up - base) / np.maximum(top, .4), (base - up) / np.maximum(low, .3))
    d = np.exp(-np.abs(h) ** 1.7 * 1.25) * much * np.minimum(1, along * 1.6)
    edge = np.maximum(edge, d * smooth(.1, 1.5, np.where(up > base, h, 0)))
    thick = 1 - (1 - thick) * (1 - d)
grainy = np.zeros((H, W))
for sx, sy, w in [(60, 3.4, .5), (24, 1.7, .32), (9, .9, .18)]:
    n = gaussian_filter(rng.standard_normal((H, W)), (sy * S, sx * S)); grainy += w * n / n.std()
thick = np.clip(thick * (1 + .34 * grainy), 0, 1)
d = np.hypot((x / S - SUN / S) / 1.25, up - 20)
warm, disc = np.exp(-(d / 330) ** 1.4), smooth(262, 236, d * 1.0)
c = lin('#a4a6b8')[None, None] * (1 - warm[..., None]) + lin('#c9b9b8')[None, None] * warm[..., None]
c = c + (edge * (.25 + 1.0 * warm))[..., None] * lin('#fff0dc') * .75 + (disc * .18)[..., None] * lin('#ffe9cf')
srgb = np.where(c <= .0031308, c * 12.92, 1.055 * np.clip(c, 0, 1) ** (1 / 2.4) - .055)
alpha = np.clip(thick * (.92 - .25 * smooth(150, 360, up)), 0, 1) * smooth(0, 3, up)
g = (rng.random((H, W)) - .5) / 255 * 1.4
full = Image.fromarray((np.dstack([np.clip(srgb + g[..., None], 0, 1), np.clip(alpha + g * (alpha > .01), 0, 1)]) * 255 + .5).astype('uint8'), 'RGBA')
full.save(f'{OUT}/streaks.avif', quality=72, speed=3)
full.resize((W // 2, H // 2), Image.LANCZOS).save(f'{OUT}/streaks-small.avif', quality=70, speed=3)
