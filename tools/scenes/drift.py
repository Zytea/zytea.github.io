"""The snow in front of her on the page Now (tools/now.mjs): two drifts, one behind the other, with long waves, ripples from the wind, crumbs,
dust that blows off their crests, and dry grass that looks out. A light stands low behind them at the left, as the star on that page does.

    python -I tools/scenes/drift.py [folder] [wide|tall] [pixels to a unit]

writes drift.avif or drift-tall.avif, and a small one of each. The picture has no colour of its own, because the page has another one at every
time of day: grey is the snow as it lies there, brighter is light on it, darker is shade (background-blend-mode in site/css/now.css), and how
much there is of it says the alpha channel.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, gaussian_filter1d, zoom
from scipy.interpolate import PchipInterpolator

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; TALL = len(sys.argv) > 2 and sys.argv[2] == 'tall'; S = float(sys.argv[3]) if len(sys.argv) > 3 else 2
# size in units, the crests of both drifts, where the light stands, how far it reaches, and where the grass grows (x, drift, how many blades, how high)
W, H, CRESTS, SUN, FAR, GRASS = (
    (390, 250, [[(0, 46), (62, 34), (128, 22), (190, 27), (262, 42), (326, 62), (390, 60)], [(0, 104), (74, 90), (146, 88), (216, 104), (292, 120), (346, 120), (390, 112)]], (12, 20), 300,
     [(356, 0, 7, 30), (344, 0, 4, 20)]) if TALL else
    (1600, 180, [[(0, 108), (180, 98), (350, 120), (520, 116), (700, 104), (830, 84), (960, 80), (1130, 86), (1290, 116), (1430, 114), (1520, 104), (1600, 98)],
                 [(0, 140), (150, 147), (300, 156), (470, 143), (640, 127), (780, 119), (910, 124), (1090, 136), (1230, 156), (1390, 151), (1500, 140), (1600, 130)]], (76, -30), 820,
     [(1322, 0, 10, 40), (1352, 0, 6, 27), (1500, 1, 11, 42), (1528, 1, 6, 26), (556, 0, 5, 20), (1206, 1, 5, 18)]))
w, h = int(W * S), int(H * S); rng = np.random.default_rng(8)
y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = (x + .5) / S; y = (y + .5) / S
def smooth(a, b, v): t = np.clip((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def cloth(scale, seed, octaves=5, gain=.55, shape=(1500, 1500 if TALL else 5400)):
    r, out, amp = np.random.default_rng(seed), np.zeros(shape, np.float32), 1.
    for o in range(octaves):
        s = [max(.8, v / 2 ** o) for v in scale]; k = [max(1, int(v / 3)) for v in s]; small = [max(8, n // q + 2) for n, q in zip(shape, k)]
        n = gaussian_filter(r.standard_normal(small).astype(np.float32), [a / q for a, q in zip(s, k)], mode='wrap'); n /= n.std()
        out += amp * zoom(n, [shape[0] / small[0], shape[1] / small[1]], order=3)[:shape[0], :shape[1]]; amp *= gain
    return (out - out.mean()) / out.std()
def at(t, u, v):                                     # a place on a piece of cloth: u along, v towards us
    a, b = np.clip(v, 0, t.shape[0] - 2), np.clip(u, 0, t.shape[1] - 2); i, j = a.astype(int), b.astype(int); p, q = a - i, b - j
    return (t[i, j] * (1 - q) + t[i, j + 1] * q) * (1 - p) + (t[i + 1, j] * (1 - q) + t[i + 1, j + 1] * q) * p
line = lambda seed, scale: (lambda n: (n - n.mean()) / n.std())(gaussian_filter1d(np.random.default_rng(seed).standard_normal(w), scale * S, mode='wrap'))
G = 2 if TALL else 1.6                               # steps of the cloth to a unit

tone = np.full((h, w), .5, np.float32); alpha = np.zeros((h, w), np.float32); X = x[0]
for i, points in enumerate(CRESTS):
    broad = PchipInterpolator(*zip(*points))(X); c = broad + line(20 + i, 34) * .8 + line(30 + i, 9) * .4 + line(40 + i, 2.4) * .22
    slope = gaussian_filter1d(np.gradient(broad) * S, 30 * S); d = y - c[None]; deep = np.maximum(d, 0); near = 1.25 if i else 1
    # the way over the drift towards us. Behind the crest one looks along the snow, so much of it stands close together there
    v = 40 + G * (6.4 * deep ** .72 + 1.5 * deep) / near; u = (750 if TALL else 2700) + (x - W / 2) * G * (1.6 - .5 * smooth(0, 90, deep)) / near
    snow = 7.4 * cloth((40 * G, 66 * G), 5 + i, 3, .44) + .40 * cloth((3.4 * G, 12 * G), 15 + i, 4, .5) + .07 * cloth((.9 * G, 1.2 * G), 25 + i, 2)
    hu, hv = np.gradient(gaussian_filter(snow, .5), axis=1) * G, np.gradient(gaussian_filter(snow, .5), axis=0) * G
    # light and sky on the snow itself, and only then seen from here
    way = np.hypot(x - SUN[0], (y - SUN[1]) * 1.5); close = np.exp(-way / FAR)
    lit = (.74 * hu + .52 * hv + .30) / np.sqrt(1 + hu * hu + hv * hv) - .30
    t = .5 + at(lit, u, v) * (.17 + .44 * close) * smooth(-2, 22, deep) - slope[None] * (.10 + .55 * close) * (1 - .5 * smooth(0, 60, deep))
    # behind the crest the light comes through: a bright line that is broader where the drift is thin, and shade below it
    t += np.exp(-deep / np.clip(1.6 + .7 * at(cloth((8, 50), 80 + i, 3), u * .7, v * 0 + 300), .7, 4)) * (.12 + .30 * close) + np.exp(-deep / 9) * (.03 + .10 * close) - .085 * smooth(8, 58, deep) * (1 - .75 * i)
    # single crystals that shine
    spark = (rng.random((h, w)) > .99962) & (deep > 3); t = t + gaussian_filter(spark.astype(np.float32), .6) * 1.5 * (.16 + close)
    inside = smooth(-.8, .8, d * S / 1.7)
    # dust over the crest, blown to the right
    blown = smooth(-.1, 1.8, at(cloth((3, 70), 70 + i, 3), u * .8 + d * 2.2, v * 0 + 200 - d * 1.1)) * (d < 0)
    dust = np.exp(-np.maximum(-d, 0) / (2.4 + 3.4 * np.clip(line(60 + i, 70), 0, 2))[None]) * blown * (.20 + .5 * close)
    t = np.where(d < 0, .5 + .10 + .30 * close, t)
    if i: tone -= .11 * np.exp(-np.maximum(-d, 0) / 12) * (d < 0) * alpha        # the first one lies in the shade of the second
    a = np.maximum(inside, dust); tone = tone * (1 - a) + t * a; alpha = 1 - (1 - alpha) * (1 - a)
    # dry grass
    for gx0, on, many, high in GRASS:
        if on != i: continue
        K = 4; lo, hi = max(0, int((gx0 - 46) * S)), min(w, int((gx0 + 66) * S)); im = Image.new('L', ((hi - lo) * K, h * K)); pen = ImageDraw.Draw(im); edge = Image.new('L', im.size); pen2 = ImageDraw.Draw(edge)
        for _ in range(many):
            bx = gx0 + rng.normal(0, high * .13); foot = float(np.interp(bx, X, c)) + rng.uniform(.6, 3); tall = high * rng.uniform(.42, 1); lean = rng.normal(.42, .2) * tall
            P = [(bx + lean * q ** 2.1, foot - tall * q * (1 - .22 * q * q * abs(lean) / tall)) for q in np.linspace(0, 1, 16)]; put = lambda px, py: ((px * S - lo) * K, py * S * K)
            for A, B, q in zip(P, P[1:], np.linspace(1, .3, 15)):
                pen.line([put(*A), put(*B)], fill=225, width=max(1, round(.78 * q * S * K))); pen2.line([put(A[0] - .22 * q, A[1]), put(B[0] - .22 * q, B[1])], fill=210, width=max(1, round(.3 * q * S * K)))
            if tall > high * .62:                    # an ear of small grains at the end
                for q in np.linspace(.80, 1, 9):
                    px, py = np.interp(q, np.linspace(0, 1, 16), [p[0] for p in P]), np.interp(q, np.linspace(0, 1, 16), [p[1] for p in P])
                    for side in (-1, 1): r = .5 * (1.35 - q) * 1.9; cx, cy = put(px + side * r * .9, py - r); pen.ellipse([cx - r * .62 * S * K, cy - r * 1.5 * S * K, cx + r * .62 * S * K, cy + r * 1.5 * S * K], fill=215)
        g, l = [np.asarray(m.resize((hi - lo, h), Image.LANCZOS)).astype(np.float32) / 255 for m in (im, edge)]; s = np.s_[:, lo:hi]
        tone[s] = tone[s] * (1 - g) + .20 * g; tone[s] = tone[s] * (1 - l * .7) + (.36 + .40 * close[s]) * l * .7; alpha[s] = 1 - (1 - alpha[s]) * (1 - np.maximum(g, l * .7))
# below, it is the plain snow of the page
end = 1 - smooth(H - (90 if TALL else 40), H - 1, y); tone = .5 + (tone - .5) * end
tone = np.clip(tone, .05, .96); cool = tone - .5
rgb = np.stack([tone + np.minimum(cool, 0) * .10, tone, tone - np.minimum(cool, 0) * .24], -1)
rgb = np.clip(rgb + rng.normal(0, .005, (h, w, 1)), 0, 1)
im = Image.fromarray((np.dstack([rgb, alpha]) * 255 + .5).astype(np.uint8), 'RGBA'); name = 'drift-tall' if TALL else 'drift'
im.save(f'{OUT}/{name}.avif', quality=52, speed=3); im.resize((w // 2, h // 2), Image.LANCZOS).save(f'{OUT}/{name}-small.avif', quality=50, speed=3)
print(name, im.size)
