"""The worlds of the page Now: python tools/scenes/worlds.py

One for every picture that is named there, and each is what one could make of a title without showing the picture: a giant with a storm, a moon with the route of a tour on it, a
giant whose upright ring has a mark for every minute, a sea under clouds, a world with a mast into its sky, and one that is a fossil. All of them are balls on which something is
worked out at every place, lit from the upper left like everything on that page.

They have no colours of their own. The red, green and blue of these files say something else: green is how light a place is, from the deepest shadow to the brightest haze, and red
less green is how much of the spark lies on it. The page turns that into the greys of the picture and its one loud colour (tools/now.mjs), so that a new line in content/now.md has
a world at once.

Every picture is worked out in strips, a few at a time, so it needs little memory. It needs Python with NumPy, SciPy and Pillow, and takes about four minutes.

    python tools/scenes/worlds.py                       all of them into site/img
    python tools/scenes/worlds.py folder 200 moon sea   some of them into that folder, 200 pixels from the middle to the edge, for trying things out"""
import os
import sys
import time
from multiprocessing import Pool

import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates

TO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'site', 'img')
INTO = sys.argv[1] if len(sys.argv) > 1 else TO
R = int(sys.argv[2]) if len(sys.argv) > 2 else 660
FINE, HIGH, F = 2, 128, np.float32
LATTICE = np.random.default_rng(1610).random((64, 64, 64)).astype(F) * 2 - 1


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(*v):
    v = np.array(v, float)
    return v / np.linalg.norm(v)


def dot(p, v):
    return p[0] * v[0] + p[1] * v[1] + p[2] * v[2]


def noise(p, often=1., seed=0):
    """soft chance in space, about -1 to 1. p: three arrays"""
    q = [c * often + seed * k for c, k in zip(p, (17.17, 29.31, 41.7))]
    q = [np.floor(c) + (lambda f: f * f * (3 - 2 * f))(c - np.floor(c)) for c in q]
    return map_coordinates(LATTICE, q, order=1, mode='grid-wrap', prefilter=False).astype(F)


def rough(p, often, octaves, seed=0, gain=.5, ridged=False):
    """the same, with finer and finer grain laid on it"""
    out, much, all_ = 0, 1., 0.
    for k in range(octaves):
        n = noise(p, often * 2.03 ** k, seed + k * 3)
        out = out + much * (1 - 2 * np.abs(n) if ridged else n)
        all_ += much * (1 if ridged else .55)
        much *= gain
    return out / all_


def line(t, often, octaves, seed, gain=.6):
    """soft chance along a line"""
    return rough([t, np.full_like(t, .37), np.full_like(t, .61)], often, octaves, seed, gain)


def turned(p, lean, tip, spin=0.):
    """the places of a ball as its own north sees them: it leans to the left, tips towards us and is turned, in degrees"""
    (x, y, z), a, b, c = p, *np.radians((lean, tip, spin))
    x, y = x * np.cos(a) + y * np.sin(a), -x * np.sin(a) + y * np.cos(a)
    y, z = y * np.cos(b) + z * np.sin(b), -y * np.sin(b) + z * np.cos(b)
    return [x * np.cos(c) + z * np.sin(c), y, -x * np.sin(c) + z * np.cos(c)]


def wide(room):
    return int(round(R * room)) * 2 * FINE


class Strip:
    """some rows of a square picture. A ball of the radius 1 is in its middle, and from there to the edge it is `room`. Two rows more than asked for stand above and below, so that
    the relief knows what goes on there"""

    def __init__(self, room, first):
        n = self.n = wide(room)
        self.first, self.many = first, min(HIGH, n - first)
        self.room, self.k = room, n / 2 / room                                     # k: pixels for 1
        i, j = np.arange(first - 2, first + self.many + 2), np.arange(n)
        self.x, self.y = [c.astype(F) for c in np.meshgrid(((j + .5) / n * 2 - 1) * room, (1 - (i + .5) / n * 2) * room)]
        self.r = np.hypot(self.x, self.y)
        self.on = self.r < 1 + 2 / self.k
        self.cover = np.clip((1 - self.r) * self.k + .5, 0, 1)
        r = np.minimum(self.r[self.on], .99999)
        s = r / np.maximum(self.r[self.on], 1e-6)
        self.p = [self.x[self.on] * s, self.y[self.on] * s, np.sqrt(1 - r * r)]    # the places of the ball that one sees
        self.tone, self.spark, self.solid = [np.zeros_like(self.x) for _ in range(3)]

    def rows(self, high, low):
        """between which rows of this strip these two heights lie"""
        return [int(np.clip((self.room - v) * self.k - self.first + 2, 0, len(self.x))) for v in (high, low)]

    def columns(self, left, right):
        return [int(np.clip((self.room + v) * self.k, 0, self.n)) for v in (left, right)]

    def whole(self, v, else_=0.):
        out = np.full_like(self.x, else_)
        out[self.on] = v
        return out

    def relief(self, h, light):
        """how much light falls on every place of a ball with these heights"""
        q = [self.whole(c * (1 + h)) for c in self.p]
        dx, dy = [np.gradient(c, axis=1) for c in q], [-np.gradient(c, axis=0) for c in q]
        n = [dx[1] * dy[2] - dx[2] * dy[1], dx[2] * dy[0] - dx[0] * dy[2], dx[0] * dy[1] - dx[1] * dy[0]]
        return (dot(n, light) / (np.sqrt(sum(c * c for c in n)) + 1e-9))[self.on]

    def melt(self, up, least=.30, from_=.24, to=-.85):
        """how much of the ball is there at all: its night sinks into the haze of the sky behind it. up: how high the light stands"""
        return self.cover * self.whole(1 - (1 - least) * smooth(from_, to, up), least)

    def lay(self, tone, cover, spark=0.):
        """something in front of all that is there already"""
        keep = 1 - cover
        self.tone = self.tone * keep + tone * cover
        self.spark = self.spark * keep + spark * cover
        self.solid = self.solid * keep + cover

    def glow(self, much):
        """light added to it"""
        much = np.clip(much, 0, 1)
        self.tone = self.tone + (1 - self.tone) * much
        self.solid = self.solid + (1 - self.solid) * much

    def ember(self, x, y, size):
        """a small light in the colour of the spark, with a glow round it"""
        d = np.hypot(self.x - x, self.y - y) / size
        s = np.clip(np.exp(-(d / .9) ** 2) + .42 * np.exp(-d / 2.4), 0, 1)
        self.solid = self.solid + (1 - self.solid) * s
        self.spark = self.spark * (1 - s) + s
        self.tone = np.maximum(self.tone * (1 - s), np.exp(-(d / .5) ** 2))
        self.spark = np.minimum(self.spark, 1 - self.tone)

    def stroke(self, points, size, tone, spark=0., much=1.):
        """a thin line through these points, as wide everywhere"""
        far, pad, any_ = np.full_like(self.x, 9), size * 2 + 3 / self.k, False
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            (i0, i1), (j0, j1) = self.rows(max(y0, y1) + pad, min(y0, y1) - pad), self.columns(min(x0, x1) - pad, max(x0, x1) + pad)
            if i1 <= i0 or j1 <= j0:
                continue
            x, y, a, b = self.x[i0:i1, j0:j1] - x0, self.y[i0:i1, j0:j1] - y0, x1 - x0, y1 - y0
            t = np.clip((x * a + y * b) / max(a * a + b * b, 1e-9), 0, 1)
            far[i0:i1, j0:j1] = np.minimum(far[i0:i1, j0:j1], np.hypot(x - t * a, y - t * b))
            any_ = True
        if any_:
            self.lay(tone, np.clip((size / 2 - far) * self.k + .5, 0, 1) * much, spark)

    def air(self, light, inside=.5, outside=.5, thick=.035):
        """the haze along the side that is lit: a thin bright line on the edge, and a glow on both sides of it"""
        side = (self.x * light[0] + self.y * light[1]) / np.maximum(self.r, 1e-6) / np.hypot(light[0], light[1])
        lit = smooth(-.42, .8, side * .9 + light[2] * .35)
        out = np.where(self.r >= 1, np.exp(-(self.r - 1) / thick) + .3 * np.exp(-(self.r - 1) / (thick * 4.5)), 0) * lit * outside
        z = np.sqrt(np.clip(1 - self.r ** 2, 0, 1))
        into = np.where(self.r < 1, (1 - z) ** 5 * .9 + (1 - z) ** 1.7 * .18, 0) * lit * inside
        edge = np.exp(-(np.abs(self.r - .997) * self.k / (FINE * 1.1)) ** 2) * lit ** 2 * .8 * inside
        self.glow((out + into + edge) * smooth(self.room, self.room - .07, self.r))

    def done(self):
        n = self.n // FINE
        return [m[2:-2].reshape(self.many // FINE, FINE, n, FINE).mean((1, 3)) for m in (self.tone, self.spark, self.solid)]


def save(name, tone, spark, cover, small=.42):
    n, any_ = len(tone), np.random.default_rng(2)
    tone, spark = [np.clip(m / np.maximum(cover, 1e-4), 0, 1) for m in (tone, spark)]
    tone = np.clip(tone + any_.normal(0, .009, (n, n)) * (cover > .4) * (spark < .05), 0, 1 - spark)
    tone = np.where(cover > 2e-4, tone, 1)                                         # where nothing is, there is haze, or a dark line would run along every edge
    rgba = np.stack([tone + spark, tone, tone, cover], -1) * 255 + (any_.random((n, n, 1)) - .5) * .6
    p = Image.fromarray(np.clip(rgba, 0, 255).round().astype(np.uint8), 'RGBA')
    for name, much in ((name, 1), (name + '-small', small)):
        q = p if much == 1 else p.resize((round(n * much), round(n * much)), Image.LANCZOS)
        file = os.path.join(INTO, name + '.avif')
        q.save(file, quality=60, speed=4, subsampling='4:4:4')
        print(f'{name}: {q.width} x {q.height}, {os.path.getsize(file) / 1024:.0f} KB', flush=True)


# ---------- a giant: fifty belts, a storm in the colour of the spark, and white ovals among them
OVALS = [(-15.5, -27, 16.0, 7.6, 1), (33, 14, 5.2, 2.3, 0), (31.4, -38, 3.6, 1.7, 0)] + [(-37.5 + (k % 2) * .7, 46 - k * 13.5, 3.5 - (k % 3) * .5, 2.0 - (k % 3) * .28, 0) for k in range(8)]


def giant(s):
    light = unit(-.60, .52, .62)
    p = turned(s.p, 17, 13)
    lat, lon = np.degrees(np.arcsin(np.clip(p[1], -1, 1))), np.degrees(np.arctan2(p[0], p[2]))
    bend = rough([p[0], p[1] * 4.2, p[2]], 2.1, 5, 3, .56)                         # what the winds draw out along the belts
    at, stir, marks = lat.copy(), np.zeros_like(lat), np.zeros_like(lat)
    for a, o, w, h, storm in OVALS:
        u, v = (lon - o) * np.cos(np.radians(a)) / w, (lat - a) / h
        d = np.hypot(u, v)
        at = a + (at - a) * smooth(.15, 2.3, d)                                    # the belts give way to it
        if not storm:
            marks += smooth(1.0, .55, d) * .5 - smooth(1.5, 1.1, d) * smooth(.9, 1.1, d) * .3
            continue
        stir += np.exp(-((u + 2.7) / 2.3) ** 2 - (v / 1.15) ** 2)                  # and behind it all is stirred up
        turn = 9.5 * (1 - np.clip(d, 0, 1)) ** .8
        whirl = rough([u * np.cos(turn) - v * np.sin(turn), u * np.sin(turn) + v * np.cos(turn), np.full_like(u, 3.3)], 2.6, 5, 9, .62)
        red = smooth(1.0, .84, d + .07 * whirl) * np.clip(.82 + .55 * whirl, .40, 1) * (.70 + .30 * smooth(.05, .45, d))
        pale = smooth(1.0, .84, d) * np.clip(.34 - .8 * whirl, 0, 1) * .22
        marks += smooth(1.36, 1.10, d) * smooth(.92, 1.05, d) * .62 - smooth(1.7, 1.4, d) * smooth(1.2, 1.4, d) * .22
    wind = [p[0] + .16 * bend, p[1] + .05 * bend, p[2] - .16 * bend]
    curl = rough([wind[0], wind[1] * 3.2, wind[2]], 6.5, 5, 21, .58)
    b = np.radians(at + bend * (2.1 + 5.2 * stir) + curl * (.75 + 2.5 * stir))
    belts = .60 + .52 * line(b, 5.2, 1, 5) + .30 * line(b, 13.5, 1, 8) + .22 * line(b, 31, 1, 12) + .15 * line(b, 74, 2, 15)
    belts = np.clip(belts + .10 * rough([wind[0] * 1.2, np.sin(b) * 11, wind[2] * 1.2], 7, 4, 33, .6) + marks, .04, 1.05) * (1 - .30 * smooth(52, 84, np.abs(lat)))
    up = dot(s.p, light)
    lit = smooth(-.10, .98, up) ** 1.05
    red = red * smooth(.05, .5, lit)
    tone = .045 + lit * (.13 + .80 * belts) * (.80 + .20 * s.p[2])
    s.lay(s.whole(np.clip(tone * (1 - red * .92) + pale * lit, 0, 1)), s.melt(up), s.whole(red * .94))
    s.air(light, .55, .55, .03)


# ---------- a moon: two thousand craters, plains, rays, and the route of a tour with its stops. The bus is where it is getting dark
STOPS = [(-.70, .34), (-.36, .52), (-.18, .16), (-.47, -.13), (-.20, -.40), (.13, -.10), (.41, -.33)]


def plain(p):
    return smooth(.02, .30, rough([p[0] + .1 * noise(p, 3, 5), p[1], p[2]], 1.35, 5, 44, .5) + .10)


def craters():
    """where they are and how large, the largest first; and the young ones, which have thrown bright dust round them"""
    any_, n = np.random.default_rng(12), 2600
    size = np.sort(np.clip(.0062 * (any_.random(n) + .0012) ** -.46, .006, .17))[::-1]
    at = any_.normal(size=(n * 3, 3))
    at = (at / np.linalg.norm(at, axis=1)[:, None])
    at = at[at[:, 2] > -.12][:n]
    keep = (size > .03) | (any_.random(n) > .55 * plain([at[:, k].astype(F) for k in range(3)]))      # the plains are younger, and have fewer
    young = [k for k in range(n) if .028 < size[k] < .062 and at[k, 2] > .45 and any_.random() < .20][:4]
    return at[keep], size[keep], [(unit(-.38, -.42, .82), .050)] + [(at[k], size[k]) for k in young]


def way(points, n=400):
    """a soft way through these points, and how far one has gone on it at each of its places"""
    P, out = [points[0], *points, points[-1]], []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for t in np.linspace(0, 1, n // (len(points) - 1), endpoint=False):
            out.append([.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - v) * t * t + (3 * q - p - 3 * r + v) * t ** 3) for p, q, r, v in zip(a, b, c, d)])
    out = np.array(out + [points[-1]])
    return out, np.r_[0, np.cumsum(np.hypot(*np.diff(out, axis=0).T))]


def moon(s):
    light, p = unit(-.74, .47, .42), s.p
    sea = plain(p)
    h = rough(p, 2.2, 6, 2, .5) * .010 + rough(p, 14, 4, 7, .55) * .0022 - sea * .006
    index = np.full(s.x.shape, -1, np.int64)
    index[s.on] = np.arange(len(h))
    at, size, young = craters()
    for c, w in zip(at, size):
        far = w * 2.6
        (i0, i1), (j0, j1) = s.rows(c[1] + far, c[1] - far), s.columns(c[0] - far, c[0] + far)
        if i1 <= i0 or c[2] < 0 and np.hypot(c[0], c[1]) < 1 - far:
            continue
        near = index[i0:i1, j0:j1].ravel()
        near = near[near >= 0]
        if not len(near):
            continue
        d = np.sqrt(sum((q[near] - v) ** 2 for q, v in zip(p, c))) / w
        deep, flat = (w * .20, 0.) if w < .05 else (w * .12, .45)                  # the large ones have a level floor, and the largest a peak
        bowl = deep * .42 * np.where(d < 1.02, np.exp(-((d - 1) / .17) ** 2), np.exp(-np.maximum(d - 1, 0) / .32)) - deep * (1 - smooth(flat, 1, d))
        if w > .075:
            bowl += deep * .5 * np.exp(-(d / .16) ** 2)
        h[near] = h[near] * (1 - .82 * smooth(1.12, .8, d)) + bowl
        if w > .02:
            sea[near] *= 1 - .5 * smooth(1.1, .7, d)
    bright = np.zeros_like(h)
    for c, w in young:
        away = np.sqrt(sum((q - v) ** 2 for q, v in zip(p, c))) / w
        e = unit(*np.cross((0, 1, 0), c))
        a = np.arctan2(dot(p, np.cross(c, e)), dot(p, e))
        rays = smooth(.1, .75, rough([np.cos(a) * 3, np.sin(a) * 3, away * .05], 2.4, 3, int(w * 1e4) % 90, .7))
        bright += (rays * .34 * np.exp(-away / 7.5) + .32 * np.exp(-(away / 1.7) ** 2)) * (away > .8)
    fall, up = s.relief(h, light), dot(p, light)
    ground = np.clip(.74 - .36 * sea + bright + .10 * rough(p, 9, 4, 71, .6), .1, 1.1)
    lit = np.clip(fall, 0, 1) ** .78 * smooth(-.04, .12, up)
    s.lay(s.whole(np.clip(.035 + ground * (lit * 1.02 + .02), 0, 1)), s.melt(up, .26, .10, -.80))
    s.air(light, .22, .20, .012)
    # the route: a dot for every little while, a ring at every stop
    places, gone = way(STOPS)
    for t in np.arange(0, gone[-1], .0235):
        x, y = np.interp(t, gone, places[:, 0]), np.interp(t, gone, places[:, 1])
        s.lay(.02, np.clip((.0062 - np.hypot(s.x - x, s.y - y)) * s.k + .5, 0, 1), .98)
    for x, y in STOPS[:-1]:
        s.lay(.02, np.clip((.0036 - np.abs(np.hypot(s.x - x, s.y - y) - .026)) * s.k + .5, 0, 1), .98)
    s.ember(*STOPS[-1], .020)


# ---------- a giant whose ring stands upright, larger than the window: a mark for every minute on its edge, and one thin ring in the colour of the spark
def dense(r):
    d = .62 + .34 * line(r, 26, 2, 5) + .26 * line(r, 95, 2, 9) + .16 * line(r, 260, 1, 13)
    d = d * smooth(1.215, 1.25, r) * smooth(1.468, 1.462, r) * (.45 + .55 * smooth(1.215, 1.30, r))
    return np.clip(d * (1 - .93 * smooth(1.352, 1.355, r) * smooth(1.372, 1.369, r)) * (1 - .8 * smooth(1.438, 1.439, r) * smooth(1.444, 1.443, r)), 0, 1)


def ring(s):
    light, tip, roll = unit(-.55, .40, .73), np.radians(17), np.radians(75)
    w = np.array([-np.sin(roll) * np.cos(tip), np.cos(roll) * np.cos(tip), np.sin(tip)])       # across the ring, along the long axis of what one sees of it, and towards us
    e = np.array([np.cos(roll), np.sin(roll), 0.])
    f = np.cross(w, e)
    # the ball: calm belts that lie as the ring lies, and the shadow of the ring on it
    p = s.p
    lat = np.arcsin(np.clip(dot(p, w), -1, 1))
    bend = rough([dot(p, e), lat * 5, dot(p, f)], 1.7, 4, 6, .5)
    belts = np.clip(.72 + .26 * line(lat + bend * .022, 7, 2, 4) + .13 * line(lat + bend * .014, 34, 2, 8), .1, 1)
    up = dot(p, light)
    t = -dot(p, w) / (w @ light)
    far = np.sqrt(sum((q + t * l) ** 2 for q, l in zip(p, light)))
    lit = smooth(-.10, 1.0, up) * (1 - .74 * np.where(t > 0, dense(far), 0))
    s.lay(s.whole(np.clip(.05 + lit * (.18 + .80 * belts) * (.8 + .2 * p[2]), 0, 1)), s.melt(up, .34))
    s.air(light, .5, .5, .035)
    # the ring: the ball hides what lies behind it, and its shadow falls on what the light would reach through it
    z = -(w[0] * s.x + w[1] * s.y) / w[2]
    r = np.sqrt(s.x ** 2 + s.y ** 2 + z ** 2)
    along = s.x * light[0] + s.y * light[1] + z * light[2]
    dark = np.where(along < 0, smooth(1.015, .985, np.sqrt(np.maximum(r * r - along * along, 0))), 0)
    seen = 1 - np.where(z > 0, 0, 1) * s.cover
    tone = np.clip(.60 + .52 * line(r, 30, 2, 17) + .30 * line(r, 120, 2, 23), .10, 1) * (1 - .90 * dark) + .03
    s.lay(np.clip(tone, 0, 1), np.clip(dense(r) * 1.1, 0, .97) * seen)
    a = np.degrees(np.arctan2(s.x * f[0] + s.y * f[1] + z * f[2], s.x * e[0] + s.y * e[1])) % 360
    for step, r0, size in ((6, 1.500, .0085), (30, 1.480, .016)):
        off = np.abs((a + step / 2) % step - step / 2) * np.pi / 180 * r
        s.lay(np.where(dark > .5, .3, .10), smooth(size, size * .55, off) * smooth(r0, r0 + .003, r) * smooth(1.538, 1.534, r) * seen)
    s.lay(.03, smooth(.0064, .0046, np.abs(r - 1.362)) * seen * (1 - .8 * dark), .97)   # one thin ring stands alone in the gap


# ---------- a sea under clouds, and in it the light of its sun
WHIRLS = [((-.52, .06, .85), .40, 3.1), ((.40, -.36, .84), .50, -3.4), ((.26, .58, .77), .36, 2.7), ((-.20, -.66, .72), .34, -2.8), ((.80, .10, .58), .34, 2.6)]


def sea(s):
    light = unit(-.50, .46, .73)
    p = turned(s.p, 20, 8, 30)
    q, eye = [c.copy() for c in p], np.zeros_like(p[0])
    for c, size, much in WHIRLS:
        c = unit(*c)
        d = np.sqrt(sum((a - b) ** 2 for a, b in zip(p, c))) / size
        a = much * np.exp(-(d * 1.35) ** 1.25)
        across = [c[1] * q[2] - c[2] * q[1], c[2] * q[0] - c[0] * q[2], c[0] * q[1] - c[1] * q[0]]
        q = [k * np.cos(a) + v * np.sin(a) + b * dot(q, c) * (1 - np.cos(a)) for k, v, b in zip(q, across, c)]
        eye = np.maximum(eye, np.exp(-(d / .50) ** 2) * .42 - np.exp(-(d / .055) ** 2) * .95)
    q = [k + .13 * v for k, v in zip(q, [rough(q, 2.1, 3, k, .5) for k in (3, 8, 13)])]
    lots = rough([q[0], q[1] * 1.5, q[2]], 2.0, 7, 20, .56) * .86 + rough([q[0], q[1] * 1.9, q[2]], 8.5, 5, 41, .60) * .20 + eye + .04 + .20 * np.sin(np.arcsin(np.clip(p[1], -1, 1)) * 5.2 + .7)
    cloud, thin = smooth(-.03, .50, lots) ** .9, smooth(-.42, .3, lots) * .16
    fall, up = s.relief(np.clip(lots, -.1, 1.1) * .020, light), dot(s.p, light)
    white = np.clip(.50 + .48 * np.clip(fall / np.maximum(up, .12), .25, 1.5) ** 1.7, .30, 1.02)
    tone = .035 + smooth(-.12, .92, up) * ((.17 + .07 * noise(p, 1.2, 9) + thin) * (1 - cloud) + cloud * white) * (.86 + .14 * s.p[2])
    # the light of its sun on the water: white in the middle, round that the colour of the spark, and further out only a breath of it. The clouds nearby are warm as well
    away = np.sqrt(np.maximum(2 - 2 * dot(s.p, unit(light[0], light[1], light[2] + 1)), 0))
    broad = np.clip(np.exp(-(away / .215) ** 1.35) * (1 + .20 * rough(p, 120, 3, 3, .7)), 0, 1)
    open_ = (1 - cloud) ** 1.4
    core = smooth(.46, .92, broad) * open_
    amber = np.clip(broad / .52, 0, 1) ** 1.25 * .92 * open_ * (1 - core) + .26 * broad ** .7 * cloud
    s.lay(s.whole(np.clip(tone * (1 - core) + core * .98, 0, 1)), s.melt(up, .30), s.whole(amber))
    s.air(light, .66, .7, .042)


# ---------- a world whose people have built a mast into the sky: land and sea, a ring road above the equator, lamps along everything they have made
LEAN, TIP, FOOT, REACH = 34, 17, 9, 1.42


def country(p):
    return rough([c + .12 * noise(p, 4, 3) for c in p], 1.55, 7, 61, .53)


def towns(light):
    """the lamps of the dark side: along the coasts, in crowds"""
    any_ = np.random.default_rng(5)
    x, y = (any_.random((2, 32000)) * 2 - 1).astype(F)
    on = x * x + y * y < .998
    q = [x[on], y[on], np.sqrt(1 - x[on] ** 2 - y[on] ** 2)]
    p = turned(q, LEAN, TIP)
    land = country(p)
    much = smooth(.10, -.10, dot(q, light)) * smooth(-.01, .05, land) * (.12 + smooth(-.05, .5, rough(p, 3.4, 3, 77, .6))) * (.35 + .65 * smooth(.16, .02, land))
    lit = any_.random(len(much)) < much
    return q[0][lit], q[1][lit], any_.random(int(lit.sum())) ** 2 * .9 + .25


def over(g, r):
    """a place above the equator: how far round, 0 is at the right edge and 90 in front, and how far from the middle"""
    a, b, g = np.radians((LEAN, TIP, g))
    side, front = np.array([np.cos(a), np.sin(a), 0]), np.array([np.sin(a) * np.sin(b), -np.cos(a) * np.sin(b), np.cos(b)])
    return r * (np.cos(g) * side + np.sin(g) * front)


def mast(s):
    light = unit(-.66, .50, .56)
    p = turned(s.p, LEAN, TIP)
    land = country(p)
    dry = smooth(-.01, .05, land)
    fall, up = s.relief(np.maximum(land, 0) * .030 + rough(p, 11, 5, 23, .55, True) * .0035 * dry, light), dot(s.p, light)
    lit = smooth(-.10, .85, up) * np.clip(fall / np.maximum(up, .1), .25, 1.6) ** .8
    veil = smooth(.12, .62, rough([p[0] + .2 * noise(p, 2, 9), p[1] * 2.6, p[2]], 2.4, 6, 90, .58)) * .62
    ground = np.where(dry > .5, .46 + .26 * rough(p, 6, 4, 12, .6) + .25 * smooth(.25, .6, land), .20 + .10 * smooth(-.16, 0, land))
    s.lay(s.whole(np.clip(.04 + lit * (ground * (1 - veil) + veil * .98) * (.84 + .16 * s.p[2]), 0, 1)), s.melt(up, .62, .1, -.95))
    size = s.k * .0024
    pad = int(size * 30)
    lamps = np.zeros((len(s.x) + 2 * pad, s.n), F)
    x, y, much = towns(light)
    i, j = ((s.room - y) * s.k).astype(int) - s.first + 2 + pad, ((s.room + x) * s.k).astype(int)
    in_ = (i >= 0) & (i < len(lamps))
    np.add.at(lamps, (i[in_], j[in_]), much[in_])
    lamps = (gaussian_filter(lamps, size) * .9 + gaussian_filter(lamps, size * 7) * 4)[pad:-pad] * 2 * np.pi * size * size
    s.glow(np.clip(lamps * 1.5, 0, .97) * s.cover)
    s.air(light, .6, .6, .034)
    # the ring road on its posts, as far as the ball does not hide it
    parts = [[]]
    for q in (over(g, 1.075) for g in np.arange(-180, 181, 1.5)):
        if q[2] > 0 or np.hypot(q[0], q[1]) > 1:
            parts[-1].append(q[:2])
        elif parts[-1]:
            parts.append([])
    for part in parts:
        s.stroke(part, .0100, .06)
        s.stroke(part, .0034, .92, 0, .85)
    for g in np.arange(0, 360, 7.5):
        if over(g, 1.075)[2] > .02:
            s.stroke([over(g, 1.)[:2], over(g, 1.075)[:2]], .0028, .85, 0, .6)
    # the mast stands on the equator, near the edge that is dark, and goes far out
    foot, top = over(FOOT, 1.)[:2], over(FOOT, REACH)[:2]
    long = np.hypot(*(top - foot))
    n = (top - foot) / long
    P = lambda t, o: foot + n * t + np.array([-n[1], n[0]]) * o
    half = lambda t: .020 * (1 - t / long) + .0055
    for o in (-1, 1):
        s.stroke([P(t, o * half(t)) for t in np.linspace(0, long, 40)], .0042, .10)
    ties = np.linspace(0, long, 34)
    for k, (t, u) in enumerate(zip(ties, ties[1:])):
        o = 1 if k % 2 else -1
        s.stroke([P(t, o * half(t)), P(u, -o * half(u))], .0026, .12)
    s.stroke([P(0, 0), P(long, 0)], .0022, .97)
    for t, w, h in ((.985, .062, .014), (.72, .034, .009), (.42, .030, .008)):
        s.stroke([P(t * long, -w), P(t * long, w)], h, .10)
        s.stroke([P(t * long + h * .32, -w * .96), P(t * long + h * .32, w * .96)], h * .22, .90)
    for t in (.985, .72, .42, .20):
        s.ember(*P(t * long, 0), .0105)
    for o in (-.062, .062):
        s.ember(*P(.985 * long, o), .0075)


# ---------- a fossil: the shell of an ammonite as large as a world, and a small moon in the colour of the spark
def fossil(s):
    light, c = unit(-.70, .56, .44), unit(.10, -.06, 1)
    p, e = s.p, unit(*np.cross((0, 1, 0), c))
    turn = np.arctan2(dot(p, np.cross(c, e)), dot(p, e))
    worn = rough(p, 3.1, 5, 14, .55)
    far = np.maximum(np.arccos(np.clip(dot(p, c), -1, 1)) * (1 + .018 * worn), 1e-4)
    t = np.log(far / 1.72) / np.log(2.15) + turn / (2 * np.pi)                      # each whorl is 2.15 times as wide as the one inside it
    across = t - np.floor(t)                                                       # how far one is from its inner edge to its outer one
    ribs = np.cos(38 * turn + 5.2 * (across - .5) ** 2 + 2.4 * across + 1.2 * noise(p, 2.4, 3))
    ribs = np.sign(ribs) * np.abs(ribs) ** .8
    tube = np.sqrt(np.clip(1 - (2 * across - 1) ** 2, 0, 1)) ** .8
    h = far * (.105 * tube + .017 * ribs * smooth(.02, .3, across) * smooth(1.0, .80, across) + .012 * np.exp(-((across - .97) / .05) ** 2)) * smooth(.018, .07, far)
    crack = smooth(.055, .0, np.abs(rough(p, 1.9, 5, 66, .55))) * smooth(.12, .5, rough(p, 1.1, 2, 31, .5) + .25)
    fall, up = s.relief(h - crack * .010 + rough(p, 9, 5, 8, .6) * .0032 + worn * .004, light), dot(p, light)
    ground = np.clip(.72 + .14 * worn + .12 * rough(p, 17, 4, 9, .62) - .34 * crack - .16 * np.exp(-(across / .055) ** 2), .1, 1)
    s.lay(s.whole(np.clip(.030 + ground * np.clip(fall, 0, 1) ** 1.12 * smooth(-.14, .30, up) * .92, 0, 1)), s.melt(up, .48, .1, -.90))
    s.air(light, .5, .5, .026)
    x, y, r = .97, .60, .082
    d = np.hypot(s.x - x, s.y - y) / r
    m = smooth(-.12, .9, ((s.x - x) * light[0] + (s.y - y) * light[1]) / r + np.sqrt(np.clip(1 - d * d, 0, 1)) * light[2])
    m = m * (.86 + .14 * noise([s.x.ravel(), s.y.ravel(), np.zeros(s.x.size, F)], 38, 4).reshape(s.x.shape))
    hot = smooth(.72, 1.0, m) * .34
    s.lay(hot + .02, np.clip((1 - d) * r * s.k + .5, 0, 1), np.clip(m, 0, 1) * (1 - hot) * .94)


ALL = {'giant': (giant, 1.14), 'moon': (moon, 1.10), 'ring': (ring, 1.62), 'sea': (sea, 1.12), 'mast': (mast, 1.50), 'fossil': (fossil, 1.26)}       # each with its room


def strip(job):
    name, first = job
    draw, room = ALL[name]
    s = Strip(room, first)
    draw(s)
    return s.done()


if __name__ == '__main__':
    with Pool(2) as many:
        for name in sys.argv[3:] or ALL:
            begun = time.time()
            save('world-' + name, *[np.concatenate(m) for m in zip(*many.map(strip, [(name, k) for k in range(0, wide(ALL[name][1]), HIGH)], 1))])
            print(f'{name}: {time.time() - begun:.0f} s', flush=True)
