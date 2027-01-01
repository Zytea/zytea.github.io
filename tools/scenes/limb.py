"""The rim of the Earth a few minutes before sunrise. Nothing in it is a photograph: the air is worked out in layers over the curve, the clouds
and the towns below are noise, all of it seen from 400 km up. There are three of it:

    wide, tall    the way from the repos to the Atlas (tools/ends.mjs), for wide windows and for upright ones. The name of the page lies there
                  too. Its towns are a picture of their own, only the light, so that they can come on while one scrolls
    corner        the Earth at the foot of the painting on the front page (tools/front.mjs), without a name

    node tools/scenes/lists.mjs; python -I tools/scenes/limb.py [folder] [wide|tall|corner] [pixels to a unit]

writes limb.avif, limb-word.avif, limb-tall.avif, limb-tall-word.avif or limb-corner.avif, and a small one of each.
"""
import json, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; KIND = sys.argv[2] if len(sys.argv) > 2 else 'wide'; TALL = KIND == 'tall'; S = float(sys.argv[3]) if len(sys.argv) > 3 else 2
# the picture; the curve: how large, and where its highest point is; where the Sun will come up; how strong the perspective is.
# WORD: its middle, its width at the foot, and how far below the rim its head and its foot are. DARK: where the lights end, for the words of the foot.
# ROWS: the part of the picture that holds the name, tools/ends.mjs and site/css/ends.css know it too
# THICK: how high the air stands, the nearer we are the less. Q: how far the light of the Sun runs along the rim
W, H, R, CX, TOP, SUN, F, THICK, Q, WORD, DARK, ROWS = {
    'wide': (1600, 760, 3700, 930, 210, 1245, 1331, 1, 1, (792, 1450, 116, 284), (300, 392), (300, 620)),
    'tall': (800, 1000, 2050, 430, 210, 640, 980, .8, .62, (400, 722, 96, 232), (300, 400), (280, 500)),
    'corner': (1040, 372, 1661, 912, 144, 624, 900, .5, .56, None, (900, 999), None)}[KIND]
APART, NARROW = 1.15, .36                               # how much farther apart the letters stand than in print, and how much smaller they get towards the rim (1: as in truth)
UP, EARTH = 400., 6371.                                 # how high we fly, in kilometres
w, h = int(W * S), int(H * S); f4 = np.float32
def noise(shape, scale, seed, octaves=5, gain=.55):
    """soft noise from 0 to 1, scale: (down, across) in pixels"""
    rng, out, amp, total = np.random.default_rng(seed), np.zeros(shape, f4), 1., 0.
    for o in range(octaves):
        n = gaussian_filter(rng.standard_normal(shape).astype(f4), (max(.6, scale[0] / 2 ** o), max(.6, scale[1] / 2 ** o)), mode='wrap')
        out += amp * n / n.std(); total += amp ** 2; amp *= gain
    return np.clip(.5 + out / np.sqrt(total) / 5, 0, 1)
def smooth(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
lin = lambda c: np.array([(lambda v: v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4)(int(c[i:i + 2], 16) / 255) for i in (1, 3, 5)], f4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)

y, x = np.mgrid[0:h, 0:w].astype(f4); x = (x + .5) / S; y = (y + .5) / S                     # all in units of the page
far = np.hypot(x - CX, y - (TOP + R)); KM = R / EARTH; high = (far - R) / KM                  # height over the ground at the rim, in kilometres (below 0: ground)
side = x - SUN
near = np.exp(-(side / (210 * Q)) ** 2); wide = np.exp(-(np.abs(side) / np.where(side < 0, 620 * Q, 420 * Q)) ** 1.35); wider = np.exp(-(np.abs(side) / np.where(side < 0, 1050 * Q, 700 * Q)) ** 1.6)

# the air, from the ground up: dust and red light low down, a pale layer, then blue that gets thin
light = np.zeros((h, w, 3), f4)
def layer(colour, at, below, above, much):
    v = np.where(high * THICK < at, (high * THICK - at) / below, (high * THICK - at) / above); light[...] += (np.exp(-v ** 2) * much)[..., None] * lin(colour)
layer('#ff9a5c', 6, 5, 9, 1.15 * wide ** 1.5); layer('#ffe2c2', 11, 6, 9, 1.6 * near + .42 * wide); layer('#f3f1f4', 17, 7, 13, .62 * wide + .10 * wider)
layer('#9fc0e6', 27, 12, 26, .62 * wide + .20 * wider); layer('#5f86bd', 40, 22, 62, .30 * wide + .13 * wider); layer('#6c7ea6', 60, 50, 150, .085 * wide + .035 * wider)
layer('#aebfb4', 94, 5, 5, .030 + .012 * wider)          # the air glows by itself in a thin layer, 94 km up
# the light that comes before the Sun itself: it stands behind the rim, hardly any of it falls on the ground
r = np.hypot((x - SUN) / 1.5, y - (TOP + (R - np.sqrt(R ** 2 - (SUN - CX) ** 2)))); above = smooth(-14, 5, high)[..., None]
light += (.95 * np.exp(-(r / 14) ** 1.3) + .26 * np.exp(-(r / 56) ** 1.1) + .05 * np.exp(-(r / 150) ** 1.2))[..., None] * lin('#ffe9d0') * (.03 + .97 * above)
light *= smooth(4, 90, y)[..., None]                       # the upper edge of the picture must not be seen

# the ground. A look so far below the rim meets the ball so far away: (east, north) in kilometres from the point below us
DIP = np.arccos(EARTH / (EARTH + UP)); down = np.maximum(R - far, 0)
def reach(p): a = DIP + np.arctan(p / F); b = (EARTH + UP) * np.sin(a); d = b - np.sqrt(np.maximum(b * b - (2 * EARTH * UP + UP * UP), 0)); return EARTH * np.arcsin(np.clip(d * np.cos(a) / EARTH, 0, 1)), d
ground, _ = reach(down); turn = np.arctan2(x - CX, TOP + R - y) / np.sin(DIP); east, north = ground * np.sin(turn), ground * np.cos(turn)
MW, MH, KX, KY = 1500, 1200, 2.4, 2.                      # the map: so many points, so many kilometres to each
def on(m, px, py): return map_coordinates(m, [np.mod(py / KY, MH - 1), np.mod(px / KX + MW / 2, MW - 1)], order=1, mode='wrap').astype(f4)
bend, sway = noise((MH, MW), (120, 120), 3, 3, .5) - .5, noise((MH, MW), (120, 120), 4, 3, .5) - .5
u, v = east + 300 * on(bend, east, north), north + 190 * on(sway, east, north)                  # the wind has drawn the clouds out
cloud, fine, wisp = on(noise((MH, MW), (30, 46), 5, 7, .64), u, v), on(noise((MH, MW), (7, 15), 8, 6, .68), u, v), on(noise((MH, MW), (110, 170), 12, 3, .5), east, north)
c = (smooth(.50, .86, cloud * .60 + fine * .40) * smooth(.36, .62, wisp)) ** 1.15 * (1 - .72 * smooth(DARK[0], DARK[1] + 90, down))
thin = np.exp(-ground * 0 - down / 150)                   # the light of the rim runs out over the ground
base = np.zeros((h, w, 3), f4) + lin('#141b27')
base += (np.exp(-down / (17 * Q)) * (.10 * wider + .30 * wide))[..., None] * lin('#8fb0d8')
base += (c * np.exp(-down / (120 * Q)) * (.10 + .55 * wide + .16 * wider))[..., None] * lin('#8ba0c0')
base += (c * np.exp(-down / (15 * Q)) * (.75 * near + .42 * wide ** 2))[..., None] * lin('#ffc79c')
base += (c * .044)[..., None] * lin('#a9bbd6')              # the Moon stands behind us
base += (smooth(.42, .6, wisp) * .010)[..., None] * lin('#6f86aa')

# towns: every one a cluster, and lines of lights along the roads between them
rng = np.random.default_rng(23)
def spot(ex, p):                                         # ex: units to the right of the middle of the curve, p: units below the rim -> the picture
    a = ex / R; return CX + (R - p) * np.sin(a), TOP + R - (R - p) * np.cos(a)
def flat(p): return .16 + .84 * np.sin(DIP + np.arctan(p / F))    # how much a circle on the ground is pressed flat
def put(dots, px, py, v):
    fx, fy = px * S - .5, py * S - .5; ix, iy = np.floor(fx).astype(int), np.floor(fy).astype(int); fx = fx - ix; fy = fy - iy; m = (ix >= 0) & (ix < w - 1) & (iy >= 0) & (iy < h - 1); ix, iy, fx, fy, v = ix[m], iy[m], fx[m], fy[m], np.broadcast_to(v, m.shape)[m]
    for ax, ay, k in ((0, 0, (1 - fx) * (1 - fy)), (1, 0, fx * (1 - fy)), (0, 1, (1 - fx) * fy), (1, 1, fx * fy)): np.add.at(dots, (iy + ay, ix + ax), (v * k).astype(f4))
def town(dots, ex, p, big, n, core=1.):
    """a middle, and streets that lead out of it"""
    n = int(n); k = .35 + .75 * min(p / 260, 1.2); arms = rng.uniform(0, 2 * np.pi, 5); q = np.abs(rng.standard_normal(n)) ** 1.7 * big * k; a = np.where(rng.random(n) < .45, arms[rng.integers(0, 5, n)] + rng.normal(0, .09, n), rng.uniform(0, 2 * np.pi, n))
    X, Y = spot(ex, p); put(dots, X + q * np.cos(a), Y + q * np.sin(a) * flat(p), rng.uniform(.2, 1, n) ** 2 * 1.5 * core)
def road(dots, a, b, n, much, stray=.7, bow=0., aside=0.):
    n = int(n); t = rng.uniform(0, 1, n); p = a[1] + (b[1] - a[1]) * t + bow * np.sin(np.pi * t); X, Y = spot(a[0] + (b[0] - a[0]) * t, p); sq = flat(p); dx, dy = spot(b[0], b[1])[0] - spot(a[0], a[1])[0], (spot(b[0], b[1])[1] - spot(a[0], a[1])[1]); l = np.hypot(dx, dy) + 1e-6
    put(dots, X + rng.normal(0, stray, n) - dy / l * aside, Y + (rng.normal(0, stray, n)) * sq + dx / l * aside * sq, rng.uniform(.1, .55, n) ** 1.5 * much)
def shine(dots): return gaussian_filter(dots, .36 * S) * .48 * S ** 2 * .6 + gaussian_filter(dots, 1.5 * S) * .49 * S ** 2 + gaussian_filter(dots, 8 * S) * .84 * S ** 2

# the name: a road along every line of a letter, towns on it, and a city where two lines meet
name = np.zeros((h, w), f4); Z = 1
if WORD:
    word = json.load(open('.cache/words.json'))['ATLAS']; XM, WIDE, P0, P1 = WORD; wl = word['w']
    LINES, move = [], 0.
    for l in word['lines']:                                  # a little more room between the letters than in print
        l = np.array(l, float)
        if l[0][1] != 2 and LINES: move += APART if not (abs(l[:, 0].min() - LAST) < .01) else 0
        LINES.append(l + [move, 0]); LAST = l[:, 0].min()
    wl = max(l[:, 0].max() for l in LINES)
    def lies(q):
        v = 1 - q[1] / 4; p = P1 * (P0 / P1) ** v; k = reach(P1)[1] / reach(p)[1]; k = 1 - (1 - k) * NARROW; return ((q[0] / wl - .5) * WIDE * k + XM - CX, p)      # the farther, the smaller, though less than in truth
    Z = WIDE / 1430; wave = noise((1, 4096), (1, 26), 77, 3, .6)[0]; at = 0
    for l in LINES:
        for i in range(len(l) - 1):
            a, b = lies(l[i]), lies(l[i + 1]); long = np.hypot(b[0] - a[0], (b[1] - a[1]) * 1.2); steps = max(3, int(long / (11 * Z)))
            parts = [lies(l[i] + (l[i + 1] - l[i]) * t) for t in np.linspace(0, 1, steps + 1)]
            for j, (q0, q1) in enumerate(zip(parts, parts[1:])):
                at += 9; busy = .45 + 1.1 * smooth(.38, .66, wave[at % 4096])
                road(name, q0, q1, 34 * Z + 6, 2.1, .6 * Z + .2); road(name, q0, q1, (38 * Z + 5) * busy, 1.6, 3.6 * Z, 0, 1.5 * Z); road(name, q0, q1, (32 * Z + 5) * busy, 1.15, 7.2 * Z)
                for side_ in (-1, 1): road(name, q0, q1, 12 * Z * smooth(.42, .6, wave[(at * 3 + 900 * side_) % 4096]), 1.5, .4, 0, side_ * 5.4 * Z)
            for q in parts[1:-1]:
                if rng.random() < .62: town(name, q[0] + rng.normal(0, 2.4 * Z), q[1] + rng.normal(0, 1.6 * Z), (4 + 8.5 * rng.random() ** 2) * Z, (20 + 95 * rng.random() ** 2.4) * (.5 + .5 * Z), 1.1)
        for q in (lies(p) for p in l): town(name, q[0], q[1], 13.5 * Z, 240 * (.5 + .5 * Z), 1.2)
# and the towns of everybody else: fewer where the name lies
dots = np.zeros((h, w), f4); clear = gaussian_filter((name > 0).astype(f4), 19 * S * Z); clear /= max(clear.max(), 1e-6)
towns = []
for _ in range(400):
    ex, p, big = rng.uniform(-CX - 20, W - CX + 20), 6 + rng.random() ** 1.25 * (DARK[1] - 20), min(rng.pareto(1.9) * .8 + .12, 2.6); X, Y = spot(ex, p)
    if 0 <= X < W and Y < H and rng.random() < (1 - 1.9 * clear[min(h - 1, int(Y * S)), min(w - 1, max(0, int(X * S)))]) * (.5 if TALL else 1): towns.append((ex, p, big))
towns = towns[:{'wide': 135, 'tall': 60, 'corner': 74}[KIND]]
for ex, p, big in towns: town(dots, ex, p, (6 + 10 * big) * ({'wide': 1, 'tall': .8, 'corner': .7}[KIND]), 8 + 62 * big, .54)
for i, (ex, p, _) in enumerate(towns):
    order = sorted(range(len(towns)), key=lambda j: abs(towns[j][0] - ex) + abs(towns[j][1] - p) * 2.6)
    for j in order[1:3]: road(dots, towns[i], towns[j], abs(towns[j][0] - ex) / 6 + 7, .62, .8, rng.uniform(-9, 9))
seen, dawn, fade = 1 - .82 * c, np.clip(1 - .9 * near * np.exp(-down / 120) - .45 * wide * np.exp(-down / 120), 0, 1), 1 - smooth(DARK[0], DARK[1], down)     # clouds lie over them, they go out where the day comes, and none stands where the words of the foot are
base += (shine(dots) * seen * dawn * (.03 + .97 * fade))[..., None] * lin('#ffdcae') * .85

solid = smooth(-.9, .9, -high * KM * S)                   # one pixel wide edge
air = 1 - np.exp(-1.15 * light)                           # it never gets whiter than white
rgb = air + (1 - air) * base * solid[..., None]; ends = 1 - smooth(H - 150, H - 4, y); ends = smooth(0, 72, x) if KIND == 'corner' else ends; alpha = np.maximum(solid * ends, air.max(-1) * ends)          # below it lies the plain colour of the night
rgb = np.where(solid[..., None] > .999, rgb, rgb / np.maximum(np.maximum(solid, air.max(-1)), 1e-4)[..., None]); grain = (np.random.default_rng(1).random((h, w, 1)) - .5) / 255 * 1.6                     # no bands in the soft parts
def save(pic, name, q):
    pic.save(f'{OUT}/{name}.avif', quality=q, speed=3); pic.resize((pic.width // 2, pic.height // 2), Image.LANCZOS).save(f'{OUT}/{name}-small.avif', quality=q - 14, speed=3)
full = Image.fromarray((np.dstack([np.clip(srgb(rgb) + grain, 0, 1), np.clip(alpha + grain[..., 0] * .8 * (alpha < .995), 0, 1)]) * 255 + .5).astype('uint8'), 'RGBA')
# only the light of the name: warm at its edge, nearly white in the middle of a town
g = shine(name) * (1 - .30 * c) * .95; a = 1 - np.exp(-1.25 * g); hot = smooth(.9, 3.2, g)[..., None]; col = lin('#ffcf92') * (1 - hot) + lin('#fff6e6') * hot
lamps = Image.fromarray((np.dstack([srgb(col), a]) * 255 + .5).astype('uint8'), 'RGBA')
kind = {'wide': 'limb', 'tall': 'limb-tall', 'corner': 'limb-corner'}[KIND]
if len(sys.argv) > 4:                                    # a look at both, before the night
    sky = Image.new('RGBA', full.size, '#1c2536'); sky.alpha_composite(full); sky.alpha_composite(lamps) if WORD else None; sky.convert('RGB').save(sys.argv[4])
else:
    save(full, kind, 60)
    if WORD: save(lamps.crop((0, int(ROWS[0] * S), w, int(ROWS[1] * S))), kind + '-word', 60)
