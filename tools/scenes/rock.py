"""The rock of 13 April 2029, for the Atlas: python tools/scenes/rock.py

Nobody has seen Apophis from near yet. Radar says that it is long, at least 450 metres, and that it may have two lobes, "something like a peanut". So
this is a rock that fits: a heap of rubble with a waist, craters of every size, boulders, and dust that has run together in the hollows. It is
worked out once and saved as a picture with a transparent ground: site/img/apophis.avif, and a small one for phones. It needs Python with NumPy,
and Pillow to save it, and takes about a minute.

    python tools/scenes/rock.py                  both pictures into site/img
    python tools/scenes/rock.py folder .4        a small one for trying things out, into that folder

The body is a net of points. From its middle a ray goes out to each of them, and says how far away the ground is there. Everything else is added to
that distance: lumps, dents, stones. Then the light: hard, from the left, and so low that every stone throws a shadow; and on the night side
a trace of the light of the Earth, which lies below."""
import os
import sys
import time

import numpy as np
from PIL import Image

TO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'site', 'img')
SIZE = float(sys.argv[2]) if len(sys.argv) > 2 else 1
ROWS, COLS = int(2400 * SIZE), int(2800 * SIZE)         # the net: along the body, and round it
WIDE, SMALL = int(1500 * SIZE), int(760 * SIZE)         # how many pixels the two pictures are wide
SUN = (-.86, -.22, .40)                                 # to the right, up, towards us: from the left, where it has just gone down behind the Earth
EARTH = (.30, -.94, -.12)
TURN = (-20, -10, 20)                                   # degrees: how it lies in the window, how much its left end comes towards us, and round its long side
luck = np.random.default_rng(99942)
began = time.time()


def say(what):
    print(f'{time.time() - began:5.1f} s  {what}', flush=True)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(v):
    v = np.asarray(v, np.float32)
    return v / np.maximum(np.sqrt((v * v).sum(-1, keepdims=True)), 1e-9)


# ---------- noise: random numbers on 64 x 64 x 64 places, and soft ways between them. -1 to 1. size: how far two places are from each other
LATTICE = (luck.random(64 ** 3) * 2 - 1).astype(np.float32)


def noise(p, size):
    q = p / size + 32.5
    low = np.floor(q)
    f = (q - low).astype(np.float32)
    f = f * f * (3 - 2 * f)
    i = low.astype(np.int32) & 63
    j = (i + 1) & 63
    x, y, z = f[..., 0], f[..., 1], f[..., 2]

    def edge(b, c):                                     # along x, for one of the four edges
        n = (b[..., 1] << 6) | c[..., 2]
        u, w = LATTICE[(i[..., 0] << 12) | n], LATTICE[(j[..., 0] << 12) | n]
        return u + (w - u) * x
    a, b = edge(i, i), edge(j, i)
    c, d = edge(i, j), edge(j, j)
    a, c = a + (b - a) * y, c + (d - c) * y
    return a + (c - a) * z


# ---------- the body without its details: two lobes that lean on each other. Large flat faces are cut off it, as such heaps have them
LOBES = [((-.56, .04, .00), (.54, .52, .48), 1.), ((.60, -.06, .02), (.46, .40, .41), 1.), ((.04, -.05, -.03), (.38, .32, .33), .80),
         ((-.98, -.12, .10), (.22, .27, .26), .50), ((.92, .12, -.08), (.22, .22, .25), .48)]
FACES = [((-.75, .62, .30), .70), ((-.45, -.10, .90), .58), ((.72, .66, .22), .66), ((.62, -.30, .74), .60), ((-.62, -.70, .42), .72), ((.98, -.08, .30), 1.02),
         ((-.97, .15, .30), 1.08)]


def body(d):
    """how far the ground is from the middle in the directions d"""
    def heap(r):
        p = d * r[..., None]
        return sum(w * np.exp(-1.4 * (((p - np.float32(c)) / np.float32(s)) ** 2).sum(-1)) for c, s, w in LOBES) - .5
    r = np.full(d.shape[:-1], 1.3, np.float32)
    for _ in range(24):                                 # inwards, until one stands in the heap
        r = np.where(heap(r) < 0, r - .05, r)
    lo, hi = r, r + .05
    for _ in range(11):
        m = (lo + hi) / 2
        lo, hi = np.where(heap(m) > 0, m, lo), np.where(heap(m) > 0, hi, m)
    out = np.exp(-20 * lo)
    for n, far in FACES:                                # the smallest of them, with soft edges
        c = d @ np.array(n) / np.linalg.norm(n)
        out += np.exp(-20 * np.where(c > .08, far / np.maximum(c, .08), 9))
    return -np.log(out) / 20


def finer(net, at, axis):
    """a coarse net at places between its lines, along one of its sides: a soft curve through its values"""
    m, i = np.moveaxis(net, axis, 0), np.clip(at.astype(int), 1, net.shape[axis] - 3)
    t = (at - i).astype(np.float32)[:, None]
    p, a, b, q = m[i - 1], m[i], m[i + 1], m[i + 2]
    return np.moveaxis(a + .5 * t * (b - p + t * (2 * p - 5 * a + 4 * b - q + t * (3 * (a - b) + q - p))), 0, axis)


def ways(a, v):
    return np.stack(np.broadcast_arrays(np.cos(a), np.sin(a) * np.cos(v), np.sin(a) * np.sin(v)), -1).astype(np.float32)


# its shape on a coarse net. On the fine one the rows lie close together where the ground is steep, seen from the middle
n = 220
A, V = np.linspace(0, np.pi, n), (np.arange(n + 4) - 2) / n * 2 * np.pi
coarse = body(ways(A[:, None], V[None, :])).astype(np.float32)
steps = np.sqrt((np.diff(ways(A[:, None], V[None, :]) * coarse[..., None], axis=0) ** 2).sum(-1))
way = np.concatenate([[0], np.cumsum(.4 * steps.mean(1) + .6 * steps.max(1))])
a, v = np.interp((np.arange(ROWS) + .5) / ROWS * way[-1], way, A), np.arange(COLS) / COLS * 2 * np.pi
ground = finer(finer(coarse, a / np.pi * (n - 1), 0), v / (2 * np.pi) * n + 2, 1)
P = ways(a[:, None], v[None, :]) * ground[..., None]    # the smooth body: how far two places are from each other is measured on it


def upright(q):
    """at every point of a net, the direction in which one stands upright there"""
    n = unit(np.cross((np.roll(q, -1, 1) - np.roll(q, 1, 1)), np.gradient(q, axis=0)))
    return n * np.sign((n * q).sum(-1).mean())


UP = upright(P)
AREA = np.hypot(P[..., 1], P[..., 2]).mean(1) * np.sqrt((np.gradient(P, axis=0) ** 2).sum(-1)).mean(1)      # how much ground belongs to a row
FEW = 16
net = P[::FEW, ::FEW]
say('the body')


def patch(i, j, reach):
    """the part of the net round one of its points, as far as `reach`"""
    near = ((net - P[i, j]) ** 2).sum(-1) < (reach + .018) ** 2
    near[i // FEW, j // FEW] = True
    rows, cols = np.nonzero(near.any(1))[0] * FEW, (np.nonzero(near.any(0))[0] * FEW - j + COLS // 2) % COLS + j - COLS // 2
    part = np.ix_(np.arange(max(0, rows[0] - FEW), min(ROWS, rows[-1] + FEW + 1)), np.arange(cols.min() - FEW, min(cols.max() + FEW, cols.min() - FEW + COLS)) % COLS)
    q = P[part] - P[i, j]
    return part, q, np.sqrt((q * q).sum(-1))


def places(many):
    """places on the ground, everywhere equally many"""
    return zip(luck.choice(ROWS, many, p=AREA / AREA.sum()), luck.integers(0, COLS, many))


# ---------- lumps, as large as a third of it and smaller
wave = {size: noise(P + size * 7, size) for size in (.62, .31, .15, .08, .035, .014)}
up = .060 * wave[.62] + .036 * wave[.31] + .018 * wave[.15]

# ---------- craters. A stone that hits a heap of rubble leaves a flat bowl with a low rim, and later ones wear it down
for k, (i, j) in enumerate(places(460)):
    big = .19 + .12 * luck.random() if k < 5 else .07 + .09 * luck.random() if k < 36 else .014 + .055 * luck.random() ** 2.2
    part, q, far = patch(i, j, big * 1.7)
    t = far / big * (1 + .17 * wave[.15 if big > .15 else .08 if big > .07 else .035 if big > .03 else .014][part])
    fresh = .45 + .55 * luck.random()
    up[part] += big * fresh * (np.where(t < 1, -.27 * (1 - t * t), 0) + .065 * np.exp(-((t - 1.02) / .24) ** 2)).astype(np.float32)
say('craters')

# ---------- dust runs down into the hollows and into the waist, and covers what is small
dust = smooth(.012, -.05, up + .030 * wave[.08] + .014 * wave[.035]) * .9
dust = np.maximum(dust, smooth(.17, .05, np.abs(P[..., 0] - .06) + .06 * wave[.15] + .02 * wave[.035]) * smooth(.05, -.02, up))

# ---------- gravel: only the upper halves of the noise, so that it lies there as stones and not as waves
for size, high in ((.046, .0085), (.021, .0060), (.0105, .0038), (.0055, .0022)):
    up += high * np.maximum(0, noise(P + size * 31, size) + .12) * (1 - .86 * dust)
say('dust and gravel')

# ---------- boulders: blocks with five to eight sides and a slanting top, half sunk into the ground. Many are small and few are large
for k, (i, j) in enumerate(places(4600)):
    big = min(.050, .0062 / (1 - luck.random() * .9975) ** .46)
    if luck.random() < dust[i, j] * (1.1 if big < .03 else .7):
        continue
    part, q, far = patch(i, j, big * 1.7)
    n = UP[i, j]
    e = unit(np.cross(n, (.3, .9, .2)))
    x, y = q @ e / big, q @ np.cross(n, e) / big
    sides, turn, long = luck.integers(5, 9), luck.random() * 6.3, .62 + .38 * luck.random()
    rough = wave[.035 if big > .03 else .014][part]
    m = .34 * rough + np.max([(x * np.cos(t) / long + y * np.sin(t)) / (.62 + .36 * luck.random()) for t in turn + np.arange(sides) / sides * 6.283 + luck.random(sides) * .5], 0)
    top = (.26 + .28 * luck.random()) * (1 + (luck.random() - .5) * .9 * x + (luck.random() - .5) * .9 * y)
    up[part] += (big * np.clip(np.minimum((1 - m) * 1.7, top * (1.1 - .5 * m * m)), 0, None) * (1 + .22 * rough)).astype(np.float32)
say('boulders')

# ---------- turned into the window: x to the right, y up, z towards us
tilt, yaw, roll = np.radians(TURN)
turn = np.array([[np.cos(tilt), -np.sin(tilt), 0], [np.sin(tilt), np.cos(tilt), 0], [0, 0, 1]]) @ np.array([[np.cos(yaw), 0, np.sin(yaw)], [0, 1, 0], [-np.sin(yaw), 0, np.cos(yaw)]]) \
    @ np.array([[1, 0, 0], [0, np.cos(roll), -np.sin(roll)], [0, np.sin(roll), np.cos(roll)]])
Q = (P + UP * up[..., None]) @ turn.T.astype(np.float32)
del UP
N = upright(Q)
say('turned')

def half(m, f, g):
    """the net, moved by a part of a step along both of its sides: so no hole is left between its points"""
    b = m[1:] * f + m[:-1] * (1 - f) if f else m[:-1]
    return b + (np.roll(b, -1, 1) - b) * g if g else b


FOUR = [(f, g) for f in (0, .5) for g in (0, .5)]


def closed(deep, wide):
    """how near the ground is in every place of a picture, without the small holes where no point fell: first everything grows, then it shrinks again"""
    deep = deep.reshape(-1, wide)
    for pick in (np.maximum, np.minimum):
        for side in (0, 1):
            for d in (1, 1, 2):
                deep = pick(deep, pick(np.roll(deep, d, side), np.roll(deep, -d, side)))
    return deep.ravel()


# ---------- shadows: the same net as the Sun sees it. What lies behind something else there is dark
sun, earth = unit(SUN), unit(EARTH)
right = unit(np.cross((0, 1, 0), sun))
above = np.cross(sun, right)
FINE, HALF = 760 * SIZE, int(1100 * SIZE)
s, x, y = Q @ sun, ((Q @ right) * FINE + HALF), ((Q @ above) * FINE + HALF)
front = np.full((2 * HALF) ** 2, -9, np.float32)
for f, g in FOUR:
    np.maximum.at(front, (half(y, f, g).astype(np.int32) * 2 * HALF + half(x, f, g).astype(np.int32)).ravel(), half(s, f, g).ravel())
front = closed(front, 2 * HALF)
# each point looks from a little above the ground, or it would lie in the shadow of its own neighbours
lift = Q + N * (1.6 / FINE)
s, x, y = lift @ sun, ((lift @ right) * FINE + HALF), ((lift @ above) * FINE + HALF)
del lift
bright = np.zeros((ROWS, COLS), np.float32)
for dx, dy in ((0, 0), (.8, .3), (-.3, .8), (-.8, -.3), (.3, -.8)):
    bright += s > front[(y + dy).astype(np.int32) * 2 * HALF + (x + dx).astype(np.int32)] - 1.6 / FINE
bright /= 5
del s, x, y, front
say('shadows')

# ---------- the light. Dust and broken stone throw it back in every direction, so that the edge of such a body is as bright as its middle
mu, eye = np.clip(N @ sun, 0, 1), np.clip(N[..., 2], .04, 1)
tone = 1 + .16 * wave[.31] + .16 * wave[.15] + .12 * wave[.08] + .12 * wave[.014] + .08 * dust
direct = bright * tone * (.50 * mu ** .85 + .62 * mu / (mu + eye))
back = np.clip(N @ earth, 0, 1) ** 1.2 * (.9 + .4 * tone)
del N, mu, eye
say('light')

# ---------- the picture, twice as large first
lo, hi = Q[..., :2].reshape(-1, 2).min(0), Q[..., :2].reshape(-1, 2).max(0)
k = 2 * (WIDE - 8) / (hi[0] - lo[0])
W, H = 2 * WIDE, 2 * int(np.ceil((hi[1] - lo[1]) * k / 2 + 8) // 2 * 2)
deep, sums = np.full(W * H, -9, np.float32), np.zeros((3, W * H))


for again in (0, 1):
    for f, g in FOUR:
        q = half(Q, f, g)
        at = (((hi[1] - q[..., 1]) * k + 8).astype(np.int32) * W + ((q[..., 0] - lo[0]) * k + 8).astype(np.int32)).ravel()
        z = q[..., 2].ravel()
        if not again:
            np.maximum.at(deep, at, z)
            continue
        seen = z > deep[at] - .010
        for i, what in enumerate((None, direct, back)):
            sums[i] += np.bincount(at[seen], None if what is None else half(what, f, g).ravel()[seen], W * H)
    if not again:
        deep = closed(deep, W)
    say('seen' if not again else 'drawn')
sums = sums.reshape(3, H, W)
for _ in range(3):                                      # where only something behind the ground was hit, its neighbours say what is there
    empty = (sums[0] == 0) & (deep.reshape(H, W) > -8)
    round_ = sum(np.roll(sums, (y, x), (1, 2)) for y in (-1, 0, 1) for x in (-1, 0, 1))
    sums = np.where(empty, round_, sums)
there = sums[0] > 0
direct, back = (np.where(there, sums[i] / np.maximum(sums[0], 1), 0) for i in (1, 2))
two = lambda m: m.reshape(H // 2, 2, W // 2, 2).mean((1, 3))
cover = two(there.astype(float))
direct, back = two(direct) / np.maximum(cover, .01), two(back) / np.maximum(cover, .01)

# ---------- the colours, from the night side to the brightest stone: slate, steel, sand
STEPS = np.array([[0, 13, 16, 22], [.05, 30, 33, 40], [.14, 66, 67, 71], [.30, 113, 110, 107], [.50, 160, 153, 144], [.74, 208, 199, 186], [1, 246, 240, 228]], float)
value = np.clip(.96 * direct, 0, 1.2) ** .96
value = np.where(value > .7, .7 + .3 * np.tanh((value - .7) / .3), value)
value += (luck.random(value.shape) - .5) * .022         # the grain of a camera
rgb = np.stack([np.interp(value, STEPS[:, 0], STEPS[:, i]) for i in (1, 2, 3)], -1) + back[..., None] * np.array([20, 26, 36])
picture = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), cover * 255]).round().astype(np.uint8), 'RGBA')
for name, wide in (('apophis', WIDE), ('apophis-small', SMALL)):
    file = os.path.join(sys.argv[1] if len(sys.argv) > 1 else TO, name + '.avif')
    p = picture if wide == WIDE else picture.resize((wide, round(picture.height * wide / WIDE)), Image.LANCZOS)
    p.save(file, quality=60, speed=6)
    say(f'{name}: {p.width} x {p.height}, {os.path.getsize(file) / 1024:.0f} KB')
