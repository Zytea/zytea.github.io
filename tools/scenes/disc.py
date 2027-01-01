"""A record as wide as the ring of a planet, seen a little from above. Its grooves are even circles, so light lies on them in wedges, as on every record.
   The camera is the same in tools/record.mjs: the middle is at 0 0, one unit is a pixel there, the eye is D away and looks down by EL.

    python -I tools/scenes/disc.py         writes site/img/far-record.avif and far-record-small.avif
"""
import sys
import numpy as np
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; K = float(sys.argv[2]) if len(sys.argv) > 2 else 1.3
W, H, CX, CY, D, EL = 2300, 900, 1150, 372, 3600, np.radians(21)
def smooth(p, q, x): t = np.clip((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
unsrgb = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
lin = lambda h: unsrgb(np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
w, h = int(W * K), int(H * K); y, x = np.mgrid[0:h, 0:w].astype(float); x = (x + .5) / K - CX; y = (y + .5) / K - CY
E = np.array([0, D * np.sin(EL), D * np.cos(EL)]); n = -E / D; up = np.array([0, np.cos(EL), -np.sin(EL)])
d = np.stack([x, up[1] * -y + n[1] * D, up[2] * -y + n[2] * D])                      # the ray through every pixel
def plane(level):                                                                      # where it meets the plane at that height: how far from the axis, and where round it (0 is in front)
    t = (level - E[1]) / np.minimum(d[1], -1e-6); X, Z = E[0] + d[0] * t, E[2] + d[2] * t; return np.hypot(X, Z), np.arctan2(X, Z)
r, a = plane(0); foot = np.hypot(*np.gradient(r)); foot = np.clip(foot, .2, 40)
R_LABEL, R_WAX, R_BAND, R_END, R = 172, 232, 612, 936, 962
rng = np.random.default_rng(8)
# the grooves: a value for every groove, summed up, so that the mean over the width of a pixel can be read off exactly
N = 1000 * 8; rr = (np.arange(N) + .5) / 8; per = np.repeat(rng.normal(0, 1, N // 14 + 1), 14)[:N]; from_slow = lambda s: np.interp(rr, np.arange(0, 1001, s), rng.normal(0, 1, 1000 // s + 1))
loud = .62 + .24 * from_slow(9) + .2 * from_slow(37)
gaps = np.zeros(N)
for g in (301, 372, 431, 502, 566): gaps += np.exp(-((rr - g) / 2.3) ** 4)
def mean(f):
    c = np.concatenate([[0], np.cumsum(f)]) / 8; e = np.arange(N + 1) / 8
    return (np.interp(r + foot * .6, e, c) - np.interp(r - foot * .6, e, c)) / (foot * 1.2)
grain, level, gap = mean(per * .5 * (1 - gaps)), mean(loud * (1 - gaps)), mean(gaps)
wander = (np.interp(r, np.arange(0, 1001, 11), rng.normal(0, 1, 91)) * .022 * (1 - .55 * smooth(600, 630, r)))
def wedge(at, wide): return np.exp(-(np.sin(a - np.radians(at) - wander) / wide) ** 2) * (np.cos(a - np.radians(at)) > -2)
cool = 1.0 * wedge(-52, .15) + .34 * wedge(-52, .5) + .20 * wedge(-14, .10); warm = .56 * wedge(64, .11) + .13 * wedge(64, .40); back = .5 * wedge(20, .07)
grooved = smooth(R_WAX - 2, R_WAX + 2, r) * (1 - smooth(R_BAND - 2, R_BAND + 2, r)); band = smooth(R_BAND - 1.5, R_BAND + 1.5, r) * (1 - smooth(R_END - 1.5, R_END + 1.5, r))
wax = smooth(R_LABEL - 1, R_LABEL + 1, r) * (1 - smooth(R_WAX - 2, R_WAX + 2, r)); edge = smooth(R_END - 1.5, R_END + 1.5, r); label = 1 - smooth(R_LABEL - 1, R_LABEL + 1, r)
near = np.clip(np.cos(a), -1, 1); lift = .5 - .5 * near                                    # 1 at the far side, where the mist lies
def col(base, k, c1, c2, c3): return base + (k * cool)[..., None] * c1 + (k * warm)[..., None] * c2 + (k * back)[..., None] * c3
C1, C2, C3 = lin('#a9c0e2'), lin('#ead6bf'), lin('#dfe8f6'); base = lin('#0e131d')
c = col(base * (.8 + .5 * level + .55 * grain)[..., None], np.clip(level + .62 * grain, .05, 2) * .60, C1, C2, C3) * grooved[..., None]
c += (gap * grooved)[..., None] * (lin('#06080d') * .3 + (cool + warm)[..., None] * lin('#6d7f9d') * .35)
c += col(lin('#121826') * 1.0, .20 + .05 * grain, C1, C2, C3) * band[..., None]
c += col(lin('#0c1018'), .8, C1, C2, C3) * wax[..., None]
rim_line = np.exp(-((r - R + 5) / np.maximum(2.2, foot)) ** 2)
c += (col(lin('#1b2332'), .5, C1, C2, C3) + (rim_line * (.3 + .5 * cool + .6 * warm))[..., None] * lin('#dbe5f4')) * edge[..., None]
for q, k in ((R_BAND, .30), (R_END, .30), (R_WAX, .22), (R_LABEL + 6, .3)): c += (np.exp(-((r - q) / np.maximum(1.0, foot * .8)) ** 2) * k * (.35 + cool + warm))[..., None] * lin('#cfdcf0')
# the label is the light in the middle
glow = np.exp(-(r / 420) ** 2); inner = 1 - .42 * smooth(30, R_LABEL, r)
print_ = np.exp(-((r - 158) / np.maximum(.9, foot * .7)) ** 2) + np.exp(-((r - 150) / np.maximum(.9, foot * .7)) ** 2) * .6 + np.exp(-((r - 66) / np.maximum(.9, foot * .7)) ** 2)
lab = lin('#f2dfc2')[None, None] * (inner * .82)[..., None] * (1 - .55 * np.clip(print_, 0, 1))[..., None]; hole = 1 - smooth(6, 8.5, r); lab = lab * (1 - hole[..., None]) + lin('#0b0e15') * hole[..., None]
c = c * (1 - label[..., None]) + lab * label[..., None]
c += (glow * (1 - label) * (.05 + .17 * level * grooved + .40 * wax))[..., None] * lin('#f6dcc0')
c = c * (1 - .30 * lift)[..., None] + (.30 * lift)[..., None] * lin('#2c394e')
# the thickness of it, with the rows of dots that show on a turntable whether the speed is right
r2, a2 = plane(-17); wall = (r2 < R) & (r >= R - .5); t = np.clip((r - R) / np.maximum(r - r2, 1e-3), 0, 1)
dots = (np.cos(a2 * 300) > .1) * (np.abs(t - .5) < .2)
side = lin('#0a0d14') + (.10 + .55 * np.exp(-((a2 + .75) / .3) ** 2) + .4 * np.exp(-((a2 - .95) / .22) ** 2))[..., None] * lin('#8fa4c4') * .5 + (dots * (.10 + .5 * np.exp(-((a2 + .75) / .4) ** 2)))[..., None] * lin('#dbe5f4') * .5
inside = 1 - smooth(R - .7 * foot.clip(0, 4), R + .7 * foot.clip(0, 4), r); alpha = np.maximum(inside, wall.astype(float))
c = c * inside[..., None] + side * (1 - inside)[..., None]
alpha *= smooth(-CX, -CX + 60, x) * smooth(W - CX, W - CX - 60, x)
c += rng.normal(0, .0012, c.shape)
pic = Image.fromarray((np.clip(np.dstack([srgb(c), alpha]), 0, 1) * 255 + .5).astype('uint8'), 'RGBA')
pic.save(f'{OUT}/far-record.avif', quality=56, speed=4); pic.resize((w // 2, h // 2), Image.LANCZOS).save(f'{OUT}/far-record-small.avif', quality=54, speed=4)
bg = Image.new('RGBA', pic.size, '#1a2130'); bg.alpha_composite(pic); bg.convert('RGB').resize((1700, round(1700 * h / w)), Image.LANCZOS).save('.cache/disc-look.png')
