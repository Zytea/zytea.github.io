"""A calm sea at first light, for the way back to the front page (tools/ends.mjs). Every pixel looks along its line to the water, the water
is a sum of small waves, and what it sees there is the sky above: ivory at the horizon, grey blue higher up, and the Sun.

    python -I tools/scenes/sea.py             writes site/img/sea.avif and sea-small.avif
"""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'
S, W, H = 1.5, 2400, 495                                # 1600 units wide and 330 high; the upper edge is the horizon
SUN, EYE, F = 1130 * S, 2.1, 1500 * S                   # where the Sun stands, how high the eye is over the water, how long the lens
FINE = 3                                                # so many rows are worked out for one
lin = lambda h: np.array([(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

SKY = [(0, '#f6ebdf'), (.035, '#e6dcd9'), (.09, '#c9c6cf'), (.2, '#a3a8bb'), (.45, '#7e889f'), (1.6, '#66718b')]
def sky(up, side):
    """the light from a direction: up and side in radians, side from the Sun"""
    up = np.abs(up)
    out = np.stack([np.interp(up, [a for a, _ in SKY], [lin(c)[k] for _, c in SKY]) for k in range(3)], -1)
    d = np.hypot(side, (up - .012))
    disc = 1 - smooth(.150, .168, d)
    out = out * (1 - disc[..., None]) + disc[..., None] * lin('#fffaf0') * 1.5
    return out + (.42 * np.exp(-(d / .15) ** 1.5))[..., None] * lin('#ffe6c4')

rng = np.random.default_rng(11)
waves = []                                              # length, direction, height of slope, phase
for L, much in [(9, .010), (5, .013), (3, .017), (1.8, .022), (1.1, .026), (.62, .03), (.36, .03), (.2, .028)]:
    for _ in range(9):
        a = rng.normal(.35, .62) + np.pi / 2; l = L * np.exp(rng.normal(0, .22)); k = 2 * np.pi / l
        waves.append((k * np.cos(a), k * np.sin(a), l, much * rng.uniform(.5, 1.3), rng.uniform(0, 2 * np.pi)))

acc = np.zeros((H, W, 3))
for sub in range(FINE):
    y = (np.arange(H) + (sub + .5) / FINE)[:, None] + .35; x = np.arange(W)[None, :] + .5
    z = EYE * F / y; X = (x - SUN) * z / F; Z = np.broadcast_to(z, (H, W))
    foot = z * z / (EYE * F) / FINE                      # how long a piece of water one row sees
    sx, sz, lost = np.zeros((H, W)), np.zeros((H, W)), np.zeros((H, 1))
    gust = .62 + .5 * np.sin(X * .11 + 1.3 * np.sin(Z * .035)) * np.sin(Z * .06 + 1.7 + .7 * np.sin(X * .05))
    for kx, kz, l, much, ph in waves:
        keep = np.exp(-(foot * abs(kz) / 2.6) ** 2 - (z / F * abs(kx) / 2.6) ** 2)
        lost = lost + (much ** 2 / 2) * (1 - keep ** 2)
        p = np.cos(kx * X + kz * Z + ph) * much * keep / np.hypot(kx, kz)
        sx += p * kx; sz += p * kz
    sx, sz = sx * gust, sz * gust
    vx, vy = (x - SUN) / F, -y / F
    n = np.sqrt(1 + vx ** 2 + vy ** 2); vx, vy, vz = vx / n, vy / n, 1 / n
    m = np.sqrt(1 + sx ** 2 + sz ** 2); nx, ny, nz = -sx / m, 1 / m, -sz / m
    d = vx * nx + vy * ny + vz * nz
    rx, ry, rz = vx - 2 * d * nx, vy - 2 * d * ny, vz - 2 * d * nz
    rough = np.sqrt(lost) * 2 * .72                      # what is too small to be seen makes the picture in the water longer
    c = np.zeros((H, W, 3))
    for q, w in [(-1.6, .11), (-.8, .22), (0, .34), (.8, .22), (1.6, .11)]:
        c += w * sky(np.arcsin(np.clip(ry, -1, 1)) + q * rough, np.arctan2(rx, rz))
    look = np.clip(-d, 0, 1); fresnel = .02 + .98 * (1 - look) ** 5
    fresnel = np.clip(fresnel * 1.25, 0, 1)
    c = c * fresnel[..., None] + (1 - fresnel[..., None]) * lin('#5b6780')
    acc += c / FINE
yy = (np.arange(H) + .5)[:, None]
side = (np.arange(W)[None, :] - SUN) / S
# haze lies over the far water, and close to us it is bright
haze = np.exp(-yy / (9 * S)) * .7
acc = acc * (1 - haze[..., None]) + haze[..., None] * (lin('#ece4e0') + (.35 * np.exp(-(side / 230) ** 2))[..., None] * lin('#ffe8cc'))
rgb = 1 - np.exp(-1.35 * np.clip(acc, 0, None))
rgb = rgb / (1 - np.exp(-1.35 * 1.12))
srgb = np.where(rgb <= .0031308, rgb * 12.92, 1.055 * np.clip(rgb, 0, 1) ** (1 / 2.4) - .055)
alpha = np.broadcast_to(1 - smooth(H * .34, H * .98, yy), (H, W))
grain = (np.random.default_rng(1).random((H, W, 1)) - .5) / 255 * 1.6
full = Image.fromarray((np.dstack([np.clip(srgb + grain, 0, 1), alpha]) * 255 + .5).astype('uint8'), 'RGBA')
full.save(f'{OUT}/sea.avif', quality=62, speed=3)
full.resize((W // 2, H // 2), Image.LANCZOS).save(f'{OUT}/sea-small.avif', quality=60, speed=3)
