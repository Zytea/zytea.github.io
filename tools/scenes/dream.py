"""She, made of the night: the outline and the light of a painting by Immeasurable (site/img/autumn.avif), filled with the Milky Way as it stands
in the sky (tools/ends.mjs, the way to her page).

    node tools/scenes/lists.mjs && python -I tools/scenes/dream.py         writes site/img/her-night.avif and her-night-small.avif
"""
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; HALF = len(sys.argv) > 2
im = Image.open('site/img/autumn.avif').convert('RGBA')
if HALF: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
W, H = im.size; S = W / 2200; a = np.asarray(im).astype(float) / 255; alpha, rgb = a[..., 3], a[..., :3]
lin1 = lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4
lin = lambda h: np.array([lin1(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
unsrgb = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def smooth(p, q, x): t = np.clip((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
def cloth(shape, scales, seed, octaves=6, gain=.55, ridged=False):
    r, out, amp = np.random.default_rng(seed), np.zeros(shape), 1.
    for o in range(octaves):
        s = [max(.8, v / 2 ** o) for v in scales]; k = [max(1, int(v / 3)) for v in s]; small = tuple(max(8, n // q + 2) for n, q in zip(shape, k))
        n = gaussian_filter(r.standard_normal(small), [p / q for p, q in zip(s, k)], mode='wrap'); n /= n.std()
        n = zoom(n, [shape[0] / small[0], shape[1] / small[1]], order=1)[:shape[0], :shape[1]]; out += amp * ((1 - 2 * np.abs(n)) if ridged else n); amp *= gain
    return (out - out.mean()) / out.std()
rng = np.random.default_rng(5); y, x = np.mgrid[0:H, 0:W].astype(float); x = (x + .5) / S; y = (y + .5) / S
def vec(a, d): return np.array([np.cos(d) * np.cos(a), np.cos(d) * np.sin(a), np.sin(d)])
POLE, CORE = vec(np.radians(192.85948), np.radians(27.12825)), vec(np.radians(266.405), np.radians(-28.936)); EAST = np.cross(POLE, CORE)
F, MX, MY, turn = 1500, 1130, 900, np.radians(-36)          # the middle of it lies behind her neck, and it runs down her hair to the right
look = CORE; along = EAST; north = -np.cross(look, along); north = north if north.dot(POLE) > 0 else -north
if not np.allclose(np.cross(look, np.sin(turn) * along - np.cos(turn) * north), np.cos(turn) * along + np.sin(turn) * north): raise SystemExit('mirrored')
right, up = np.cos(turn) * along + np.sin(turn) * north, np.sin(turn) * along - np.cos(turn) * north
d = look[:, None, None] + right[:, None, None] * ((x - MX) / F) + up[:, None, None] * ((MY - y) / F); d /= np.linalg.norm(d, axis=0)
b = np.degrees(np.arcsin(np.tensordot(POLE, d, 1))); l = np.degrees(np.arctan2(np.tensordot(EAST, d, 1), np.tensordot(CORE, d, 1)))
P = 18 * S; TL, TB = (-70, 90), (-60, 60); shape = (int((TB[1] - TB[0]) * P), int((TL[1] - TL[0]) * P))
def of(t, warp=0): return map_coordinates(t, [(b - TB[0]) * P + warp, (l - TL[0]) * P + warp], order=1, mode='nearest')
B, M = of(cloth(shape, (5 * P, 14 * P), 3, 5)), of(cloth(shape, (2.2 * P, 4.5 * P), 4, 7, .64)); w = of(cloth(shape, (2.2 * P, 4 * P), 21, 4)) * .42 * P; N = of(cloth(shape, (1.0 * P, 1.9 * P), 11, 6, .72, True), w)
wide = 6.6; disc = np.exp(-(np.abs(b - .4 - .8 * B) / (wide + 2.2 * (b > .4))) ** 1.3) * (.7 + .5 * np.exp(-((l - 6) / 30) ** 2))
bulge = 1.2 * np.exp(-(((l - 1.5) / 12) ** 2 + ((b + 2.2) / 6.8) ** 2)) + .55 * np.exp(-(((l - 1) / 22) ** 2 + ((b - 2) / 12) ** 2)) + .5 * np.exp(-(((l - 3) / 10) ** 2 + ((b - 8.4) / 3) ** 2))
stars = .55 * np.exp(-(((l - 27) / 5) ** 2 + ((b + 2.8) / 2.6) ** 2)) + .4 * np.exp(-(((l - 14) / 5) ** 2 + ((b + 2) / 2.4) ** 2)) + .35 * np.exp(-(((l - 48) / 11) ** 2 + ((b + 4) / 4) ** 2))
band = (disc + bulge + stars) * np.clip(1 + .14 * M + .05 * N, .3, 2)
line = 1.5 + 2.2 * np.exp(-((l - 32) / 17) ** 2) + .8 * np.sin(np.radians(l * 9)); thick = 1.15 + 1.0 * np.exp(-((l - 30) / 13) ** 2) + .7 * np.exp(-((l - 2) / 9) ** 2)
tau = 2.3 * np.exp(-(np.abs(b - line - .75 * M) / thick) ** 1.6) + 1.2 * np.exp(-(((l + 1) / 8) ** 2 + ((b - 5.2 - .7 * M) / .9) ** 2)) + .9 * np.exp(-(((l - 15) / 11) ** 2 + ((b - 7 - 1.2 * M) / 1.0) ** 2)) + .5 * np.exp(-(((l - 8) / 7) ** 2 + ((b + 4.6 - M) / .8) ** 2))
band *= np.exp(-tau * np.clip(.82 + .46 * N + .30 * M, 0, 2.6))
along_it = (x - MX) * np.cos(np.radians(36)) + (y - MY) * np.sin(np.radians(36)); band *= smooth(-560, -90, along_it)          # her face stays clear
# her own light: what is bright in the painting stays brighter than the rest, all of it in the colours of the night
own = (unsrgb(rgb) @ np.array([.2126, .7152, .0722])); skin = np.clip((rgb[..., 0] - rgb[..., 2]) * 3.2, 0, 1) * smooth(.25, .7, own)
night = lin('#131a29') * (1 - smooth(0, 1936, y))[..., None] + lin('#2b3449') * smooth(0, 1936, y)[..., None]
face = np.clip(gaussian_filter(skin, 3 * S), 0, 1); light = np.clip(own, 0, .8)
c = night + (light ** .9 * (.24 + .10 * face) + light ** 2.6 * .34 * face)[..., None] * lin('#a3b2d4') + (light ** 1.6 * (1 - face) * .20)[..., None] * lin('#cfe0ff')
calm = 1 - .72 * np.clip(gaussian_filter(skin, 14 * S) * 1.4, 0, 1)                                   # few stars on her face
warm = np.exp(-(((l - 1) / 16) ** 2 + ((b + 1) / 11) ** 2))[..., None]
c = c + (band * .27 * calm)[..., None] * (lin('#b9c9e8') * (1 - warm) + lin('#ffd9b4') * warm)
pick = rng.random((H, W)) < (gaussian_filter(band, 2 * S) * .024 + .0012) / S ** 2; f = np.zeros((H, W)); f[pick] = rng.pareto(2.0, pick.sum()) * .16 + .06; f = np.minimum(f, 2.2)
c = c + ((gaussian_filter(f, .8 * S) * 3.0 * S ** 2) * calm)[..., None] * lin('#eaf0fb')
for ra, dec, mag, name, _ in json.load(open('.cache/stars.json')):
    v = vec(ra, dec); z = v.dot(look)
    if z < .3: continue
    px, py = MX + v.dot(right) / z * F, MY - v.dot(up) / z * F
    if not (4 < px < 2196 and 4 < py < 1930): continue
    r = 1.7 + 3.0 * np.clip((4.6 - mag) / 4.6, 0, 1.15) ** 1.5; k = np.clip(.5 + (4.4 - mag) * .28, .4, 1.6); q = np.hypot(x - px, y - py)
    c = c + ((k * smooth(r + .9, r - .9, q) * 1.3 + .22 * k * np.exp(-q / (2.6 * r)) + .035 * k * np.exp(-q / (11 * r))) * calm)[..., None] * lin('#f4f7fd')
# the light of the morning behind her comes round the edges, and through single hairs
soft = gaussian_filter(alpha, 7 * S); rim = np.clip(alpha * (1 - soft) * 2.2, 0, 1) ** 1.35
c = c + rim[..., None] * lin('#cfc4dc') * .62
out = np.dstack([srgb(c), alpha]); pic = Image.fromarray((np.clip(out, 0, 1) * 255 + .5).astype('uint8'), 'RGBA')
pic.save(f'{OUT}/her-night.avif', quality=60, speed=4); pic.resize((W // 2, H // 2), Image.LANCZOS).save(f'{OUT}/her-night-small.avif', quality=58, speed=4)
bg = Image.new('RGBA', pic.size, '#cfc9d4'); bg.alpha_composite(pic); bg.convert('RGB').resize((1300, round(1300 * H / W)), Image.LANCZOS).save('.cache/dream-look.png')
