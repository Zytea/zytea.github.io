"""The land in the Atlas: python tools/scenes/land.py mars, strait or fjord

Three worlds of the Atlas stand on ground: Mars in the evening, the Strait of Gibraltar under the eclipse, and the fjord in Norway from which the music
was sent. None of them is a photograph and none is drawn by hand. Each is a formula that says how high the ground is at every place; for every point of the
picture a ray goes out from the camera until it meets that ground, and then it is worked out how much light falls there and how much air lies in between.
It needs Python with NumPy, and Pillow to save the pictures, and takes one to four minutes for each land.

    python tools/scenes/land.py mars             its pictures into site/img
    python tools/scenes/land.py mars folder .4   small ones for trying things out, into that folder

All measures of the picture are those of the page: a frame of 1600 by 860 (--f in site/css/atlas.css). All measures of the land are metres."""
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image

TO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'site', 'img')
WHAT, INTO, SIZE = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else TO, float(sys.argv[3]) if len(sys.argv) > 3 else 1
FULL, SMALL, TWICE = 2, 1, 2                            # how many pixels a unit of the frame has in the two pictures, and how many rays a pixel has each way
F = 1385                                                # how strongly the camera enlarges: a thing 1 m wide and 1385 m away is one unit wide
K = FULL * TWICE * SIZE                                 # rays for each unit of the frame
began, HANDS = time.time(), ThreadPoolExecutor(4)


def say(what):
    print(f'{time.time() - began:5.1f} s  {what}', flush=True)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def light(colour):
    """a colour of the page as amounts of light"""
    c = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(np.float32)


def seen(c):
    """and back"""
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


# ---------- noise: random numbers on 512 x 512 places, and soft ways between them. -1 to 1. size: how far two places are from each other
LATTICE = (np.random.default_rng(2031).random(512 * 512) * 2 - 1).astype(np.float32)


def noise(x, z, size, seed=0):
    turn = .6 + seed * 1.13                             # each one lies at another angle, so that nobody sees the net
    c, s = np.float32(np.cos(turn) / size), np.float32(np.sin(turn) / size)
    u, v = x * c - z * s + np.float32(137.3 * seed + 7000), x * s + z * c + np.float32(91.7 * seed + 9000)
    i, j = np.floor(u), np.floor(v)
    f, g = u - i, v - j
    f, g = f * f * f * (f * (f * 6 - 15) + 10), g * g * g * (g * (g * 6 - 15) + 10)
    i, j = i.astype(np.int32) & 511, (j.astype(np.int32) & 511) << 9
    k, m = (i + 1) & 511, (j + 512) & 261632
    a, b = LATTICE[i | j], LATTICE[i | m]
    a, b = a + (LATTICE[k | j] - a) * f, b + (LATTICE[k | m] - b) * f
    return a + (b - a) * g


class Land:
    """eye: how high the camera stands. level: at which height of the frame things lie that are as high as the camera. ways: so many steps into the distance
    from here to there. box: which part of the frame is drawn, left, top, right, bottom"""
    eye, level, middle, box, ways = 12., 530., 800., (0, 360, 1600, 860), ()

    def __init__(self):
        left, top, right, bottom = self.box
        self.X, self.Y = left + (np.arange(round((right - left) * K)) + .5) / K, top + (np.arange(round((bottom - top) * K)) + .5) / K
        self.aside = ((self.X - self.middle) / F).astype(np.float32)
        self.z = np.concatenate([np.geomspace(a, b, max(60, int(n * min(1, SIZE * 1.6))), endpoint=False) for a, b, n in self.ways]).astype(np.float32)
        # the ground on a net that lies as the picture does: for each column of it, all the steps into the distance
        self.high = np.concatenate(list(HANDS.map(lambda z: self.ground(self.aside * z[:, None], np.repeat(z[:, None], len(self.X), 1)).astype(np.float32), np.array_split(self.z, len(self.z) // 60))))
        say(f'the ground, {len(self.z)} x {len(self.X)} places')
        # and how steep it is there: to the right, and away from us
        self.right = np.gradient(self.high, axis=1) / (np.gradient(self.aside) * self.z[:, None])
        self.back = np.gradient(self.high, axis=0) / np.gradient(self.z)[:, None] - self.aside * self.right

    def ground(self, x, z):
        raise NotImplementedError

    def at(self, x, z):
        """how high it is at any place that the camera could see, read from the net"""
        c = np.clip((x / z * F + self.middle - self.box[0]) * K - .5, 0, len(self.X) - 1.001)
        s = np.clip(np.interp(z, self.z, np.arange(len(self.z), dtype=np.float32)), 0, len(self.z) - 1.001)
        i, j = s.astype(np.int32), c.astype(np.int32)
        f, g = (s - i).astype(np.float32), (c - j).astype(np.float32)
        n, flat = len(self.X), self.high.ravel()
        k = i * n + j
        a, b = flat[k], flat[k + n]
        return a + (flat[k + 1] - a) * g + (b + (flat[k + n + 1] - b) * g - a - (flat[k + 1] - a) * g) * f

    def shadow(self, x, z, h, sun, reach, many, soft):
        """how much of the Sun one sees from there: 0 to 1"""
        flat = np.hypot(sun[0], sun[2])
        free = np.full(x.shape, 9., np.float32)
        for t in np.geomspace(*reach, many).astype(np.float32):
            free = np.minimum(free, (h + t * np.float32(sun[1] / flat) - self.at(x + t * np.float32(sun[0] / flat), z + t * np.float32(sun[2] / flat))) / t)
        return smooth(-soft * .4, soft, free)

    def open(self, x, z, h, reach):
        """how much of the sky one sees from there: 0 to 1"""
        out = 0
        for r in reach:
            for k in range(5):
                a = k * 1.2566 + r
                out = out + np.clip((self.at(x + r * np.cos(a), z + r * np.sin(a)) - h) / r, 0, 1.2)
        return 1 / (1 + .64 * out / len(reach))

    def draw(self, name, near=0, far=1e9, lamps=()):
        """what lies between two distances, in strips of columns so that it needs little memory. lamps: small lights on it, [x, y, size, colour, how bright]"""
        use = np.nonzero((self.z >= near) & (self.z < far))[0]

        def strip_of(cols):
            z = self.z[use][:, None]
            H = self.high[np.ix_(use, cols)]
            up = self.level - F * (H - self.eye) / z
            top = np.minimum.accumulate(up, 0)
            hit = np.stack([np.searchsorted(-top[:, c], -self.Y) for c in range(len(cols))], 1)
            row, col = np.nonzero(hit < len(use))
            i = np.maximum(hit[row, col], 1)
            y = self.Y[row].astype(np.float32)
            a, b = up[i - 1, col], up[i, col]           # between two steps the ground is straight
            t = np.clip((a - y) / np.maximum(a - b, 1e-4), 0, 1).astype(np.float32)
            t = np.where(hit[row, col] < 1, 0, t)
            far_ = z[i - 1, 0] + (z[i, 0] - z[i - 1, 0]) * t
            j, c = use[i], cols[col]
            slope = [m[j - 1, c] + (m[j, c] - m[j - 1, c]) * t for m in (self.right, self.back)]
            n = np.stack([-slope[0], np.ones_like(t), -slope[1]], -1)
            n /= np.sqrt((n * n).sum(-1, keepdims=True))
            strip, deep = np.zeros((len(self.Y), len(cols), 4), np.float32), np.full((len(self.Y), len(cols)), 1e6, np.float32)
            deep[row, col] = far_
            # what lies close above a place is much farther away: it is on an edge, and there the light comes over it
            edge = sum(smooth(1.12, 1.5, deep[np.maximum(row - max(1, round(d * K)), 0), col] / far_) for d in (.5, 1.1, 1.9)) / 3
            strip[row, col, 3] = 1
            strip[row, col, :3] = self.light(self.aside[c] * far_, far_, self.eye + (self.level - y) * far_ / F, n, edge, self.X[c].astype(np.float32), y)
            return strip
        rgba = np.concatenate(list(HANDS.map(strip_of, np.array_split(np.arange(len(self.X)), max(1, len(self.X) // 400)))), 1)
        h, w = rgba.shape[0] // TWICE, rgba.shape[1] // TWICE
        rgba = rgba[:h * TWICE, :w * TWICE].reshape(h, TWICE, w, TWICE, 4).mean((1, 3))
        cover = rgba[..., 3:]
        colour = seen(rgba[..., :3] / np.maximum(cover, 1e-4))
        for x, y, size, tone, much in lamps:
            x, y, size = (x - self.box[0]) * K / TWICE, (y - self.box[1]) * K / TWICE, max(.55, size * K / TWICE)
            i, j = np.mgrid[max(0, int(y - 5 * size)):min(h, int(y + 5 * size) + 2), max(0, int(x - 5 * size)):min(w, int(x + 5 * size) + 2)]
            d = ((j + .5 - x) ** 2 + (i + .5 - y) ** 2) / size ** 2
            glow = (much * (np.exp(-d) + .12 * np.exp(-d / 6)))[..., None]
            colour[i, j] += (np.array([int(tone[k:k + 2], 16) / 255 for k in (1, 3, 5)]) - colour[i, j]) * np.clip(glow, 0, 1)
        colour += (np.random.default_rng(5).random((h, w, 1)) - .5) * .012           # the grain of a camera; it also keeps the haze from falling into steps
        self.save(np.dstack([colour, cover]), name)

    def save(self, rgba, name):
        p = Image.fromarray((np.clip(rgba, 0, 1) * 255).round().astype(np.uint8), 'RGBA')
        for name, much in ((name, 1), (name + '-small', SMALL / FULL)):
            q = p if much == 1 else p.resize((round(p.width * much), round(p.height * much)), Image.LANCZOS)
            file = os.path.join(INTO, name + '.avif')
            q.save(file, quality=58, speed=5)
            say(f'{name}: {q.width} x {q.height}, {os.path.getsize(file) / 1024:.0f} KB')


# ---------- Mars in the evening. Plateaus of hard layers with rubble at their feet, dunes, ripples, stones. The Sun stands low before us
class Mars(Land):
    ways = (30, 2400, 2000), (2400, 5600, 900), (5600, 30000, 1300)
    sun = np.array([368 / F, .085, 1.], np.float32) / np.float32(np.linalg.norm([368 / F, .085, 1.]))
    # where a plateau stands (metres to the right, metres away), how wide and how deep it is, how high, how it is turned
    NEAR = [(-1780, 4050, 760, 330, 66, .12), (-760, 4300, 560, 300, 58, -.16), (150, 4150, 480, 260, 50, .1), (2150, 4500, 560, 330, 72, .3)]
    # the great wall on the left, behind the year. Then the valley in which the Sun goes down, with low tables far out in it; and the other side
    TABLES = [(-3700, 7900, 1700, 850, 742, .1), (-380, 8700, 1720, 800, 725, -.08), (2250, 15500, 330, 300, 360, 0), (4600, 25000, 2300, 1500, 620, .1), (5300, 9200, 1750, 900, 640, .3), (6300, 15200, 1500, 1100, 930, .1),
              (-6400, 12500, 1900, 1200, 960, 0), (-7600, 21000, 3200, 1600, 1350, 0)]
    STONES = [(-26.5, 58, 1.5), (-20.6, 71, .8), (15.2, 54, 1.0), (31.4, 60, 1.75), (9.2, 66, .62), (-4.2, 61, .7), (-10.5, 88, .8), (-2, 108, 1.1), (-34, 96, 1.3), (17.5, 132, 1.5), (-21, 150, 1.4), (66, 118, 1.6)]

    def ground(self, x, z):
        h = (5.5 * noise(x, z, 900, 1) + 1.7 * noise(x, z, 210, 2)) * smooth(20, 400, z)
        far = z * z / (F * self.eye * K)                # how deep one ray's piece of level ground is
        if z.max() > 2400:
            # how far one is inside a plateau, in metres: its outline is torn by the noise, first in large bays and then in buttresses and gullies
            torn = 170 * noise(x, z, 620, 3) + 92 * noise(x, z, 240, 4) + 44 * noise(x, z, 92, 5) + 20 * noise(x, z, 37, 6) * smooth(16000, 7000, z) + 7 * noise(x, z, 15, 7) * smooth(7000, 4000, z)
            top = .10 * noise(x, z, 520, 19) + .035 * noise(x, z, 110, 20)
            for cx, cz, a, b, high, turn in self.NEAR + self.TABLES:
                if abs(z.mean() - cz) > 1.8 * max(a, b) + 900:
                    continue
                c, s = np.cos(turn), np.sin(turn)
                u, v = ((x - cx) * c - (z - cz) * s) / a, ((x - cx) * s + (z - cz) * c) / b
                u, v = u * u, v * v
                inside = (1 - np.sqrt(np.sqrt(u * u + v * v + .8 * u * v))) * min(a, b) + torn * (.45 + .55 * high / 400)
                h = np.maximum(h, self.table(inside, high * (1 + top * (1 + 180 / high))))
        if z.min() < 2600:
            # sand: long dunes, and ripples on them. They run across the wind and are steeper on one side
            bend = 9 * noise(x, z, 60, 8) + 3 * noise(x, z, 23, 9)
            h = h + 1.5 * smooth(-.35, .5, noise(x, z, 170, 10)) * self.crest((.34 * x + z + bend * 2.2) / 34) * smooth(40, 14, far) * smooth(20, 60, z)
            h = h + .16 * smooth(-.5, .4, noise(x, z, 44, 12)) * self.crest((-.22 * x + z + bend * .9 + .8 * noise(x, z, 7, 11)) / 2.6) * smooth(2.4, .7, far)
            h = h + self.stones(x, z, far)
        return h

    @staticmethod
    def crest(t):
        """sand in the wind: a slow rise and a steep fall"""
        t = t - np.floor(t)
        return np.where(t < .72, smooth(0, .72, t) ** 1.4, 1 - smooth(.72, 1, t))

    @staticmethod
    def table(inside, high):
        """how high it is so far inside a plateau: rubble at 32 degrees, a wall, a second and a third layer that is hard, and a cap"""
        return high * np.interp(inside / high, [-1.25, -.72, -.34, -.325, -.12, -.105, .0, .035, .5, 3], [-.03, .10, .325, .40, .52, .60, .655, .96, 1.0, 1.02]).astype(np.float32) - 6

    def stones(self, x, z, far):
        out = 0
        for k, (cell, most, rare) in enumerate(((11., 1.0, .62), (4.6, .46, .5), (2.1, .22, .42), (1.1, .10, .3))):
            i, j = np.floor(x / cell), np.floor(z / cell)
            a, b, c, d = (LATTICE[((i * p + j * q + r).astype(np.int64) * 7919) & 262143] for p, q, r in ((3, 131, 7), (17, 59, 101), (29, 83, 211), (41, 23, 307)))
            r = most * (.22 + .78 * np.abs(c) ** 2.2)       # many are small, few are large
            u, v = (x / cell - i - .5 - .25 * a) * cell / r, (z / cell - j - .5 - .25 * b) * cell / r
            out = np.maximum(out, r * self.stone(u, v, a * 9, .55 + .35 * np.abs(b)) * (d > rare) * smooth(4 * cell, 1.0 * cell, far))
        for k, (cx, cz, r) in enumerate(self.STONES):   # and a few large ones
            if z.min() < cz + 3 and z.max() > cz - 3:
                u, v = (x - cx) / r, (z - cz) / r
                out = np.maximum(out, r * self.stone(u * (1 + .10 * noise(x, z, r * .8, 21)), v + .10 * noise(x, z, r * .6, 22), k * 2.3, .80) * (1 + .07 * noise(x, z, r * .35, 23)))
        return out

    @staticmethod
    def stone(u, v, turn, high):
        """a broken stone, 1 wide: flat sides that lean inwards, each at its own angle, and a top that slants"""
        low = high * (1 + .30 * u * np.cos(turn * 2.1) + .26 * v)
        for t in range(6):
            w = turn + t * 1.0472 + .35 * np.sin(turn * 3.7 + t * 2.9)
            low = np.minimum(low, (1 - (u * np.cos(w) + v * np.sin(w)) * (1.08 + .24 * np.sin(turn * 1.9 + t * 4.1))) * (1.05 + .55 * np.sin(turn + t * 1.7) ** 2))
        return np.maximum(low, 0)

    def light(self, x, z, h, n, edge, X, Y):
        lit = self.shadow(x, z, h + .03 + z * .0006, self.sun, (.3, 6000), 42, .02)
        sky = self.open(x, z, h, (.7, 4, 40, 180))
        # what lies there: dust on what is level, bare rock in layers where it is steep
        rock = smooth(.05, .26, 1 - n[:, 1])
        layer = .5 + .5 * noise(h * 6 + 40 * noise(x, z, 300, 14), x * .02 + z * .02, 34, 15) + .3 * noise(h * 6, x * .05, 9, 16)
        dust = light('#b7a197') * (1 + .10 * noise(x, z, 26, 17) + .10 * noise(x, z, 3.2, 18) + .12 * noise(x, z, 300, 24))[:, None]
        own = dust + (light('#776876') * (.42 + .95 * layer)[:, None] - dust) * rock[:, None]
        # light: the Sun, warm where it falls, and the sky, which is cooler. Dust shines when one looks towards the Sun
        toward = np.clip(n @ self.sun, 0, 1)
        before = np.exp(-(((X - 1168) / 430) ** 2))
        turned = np.clip(.42 * n[:, 0] + .22 * n[:, 2] + .30, 0, 1) ** 1.6
        c = own * ((toward * lit * (4.0 + 2.2 * before))[:, None] * light('#ffeedd') + (sky ** 1.3 * (.17 + .19 * n[:, 1]))[:, None] * light('#aca8c4') + (sky * turned * (1 - .75 * smooth(.8, 1, n[:, 1])) * 1.5)[:, None] * light('#c4cad6'))
        c = c + own * ((1 - n[:, 1]) * smooth(3000, 1500, z) * (.42 + .16 * noise(x * 3 + h * 5, z * 3 - h * 4, .8, 25)))[:, None] * light('#b09d97')          # and light from the ground on what stands on it
        c = c + (edge * (.10 + .42 * np.exp(-((X - 1168) / 420) ** 2)))[:, None] * light('#fff1e2')
        # the air: dust in it, thicker near the ground. Towards the Sun it is bright and blue, away from it warm and dull
        glow = np.exp(-np.hypot((X - 1168) / 600, (Y - 478) / 300) ** 1.5)[:, None]
        air = light('#9f929e') * (1 - glow) + light('#c6d8ea') * glow
        thick = 1 - np.exp(-(z / 17000) ** 1.15 * (1.1 - .3 * smooth(0, 700, h)) - 1.1 * smooth(900, 4000, z) * np.exp(-np.maximum(h + 4, 0) / 16) - .55 * smooth(5000, 7000, z) * np.exp(-np.maximum(h, 0) / 130))
        c = c + (air - c) * thick[:, None]
        return c * (1 - .42 * smooth(620, 0, X) * smooth(500, 640, Y) - .22 * smooth(640, 860, Y))[:, None]

    def pictures(self):
        self.draw('mars-far', near=5600)
        self.draw('mars-near', far=5600)



# ---------- the Strait of Gibraltar on the morning of the eclipse, from a hill above Tarifa. We look east, to where the Sun stands: on the left the Rock,
# on the right the mountain of Moses in Africa, between them the sea. The same land twice: in the last light of the thin Sun, and in the shadow of the Moon,
# when the light comes from the horizon all round and from the corona
class Strait(Land):
    eye, level, box = 330., 693., (0, 600, 1600, 860)
    ways = (34, 420, 900), (420, 9000, 1500), (9000, 72000, 1100)
    CURVED = 1.49e7                                     # the Earth is round: at a distance z things stand z * z / CURVED lower
    # hills: where they stand, how wide and how deep they are, how high
    HILLS = [(-1650, 2500, 1250, 560, 300), (-420, 2900, 760, 520, 205), (-2900, 4300, 1700, 900, 372), (-900, 4700, 1000, 640, 236), (330, 5000, 700, 420, 118),
             (-5600, 8600, 2300, 1300, 700), (-2700, 9000, 1500, 900, 330), (-5200, 13800, 2600, 1500, 640), (-9200, 19500, 4200, 2200, 1060), (-6100, 24000, 1900, 800, 200)]
    AFRICA = [(9050, 21000, 1250, 1050, 880), (11200, 21400, 1700, 1500, 700), (7700, 22600, 1300, 900, 430), (13600, 19500, 2300, 1500, 590), (16500, 27500, 5200, 2600, 1050), (9800, 30500, 3000, 1500, 760), (7250, 29500, 620, 420, 215), (12100, 17600, 2500, 700, 230)]

    def ground(self, x, z):
        far = z * z / (F * self.eye * K) * .06          # how large one ray's piece of land is
        h = np.full(x.shape, -30., np.float32)
        if z.min() < 460:
            # our own hill: nearly level, and then it falls away. Low bushes, and grass
            own = self.eye - 6.9 + .010 * x - .9 * (np.maximum(z - 66, 0) / 25) ** 2 + 1.15 * noise(x, z, 58, 1) + .5 * noise(x, z, 17, 2)
            bush = smooth(.12, .55, noise(x, z, 7.5, 3) + .45 * noise(x, z, 2.6, 4)) * (.55 + .5 * noise(x, z, 1.1, 5))
            own = own + .62 * np.maximum(bush, 0) + .16 * np.abs(noise(x, z, .55, 6)) + .10 * np.abs(noise(x, z, .22, 7)) + .10 * noise(x, z, 4, 8)
            h = np.maximum(h, own)
        if z.max() > 420:
            lift = np.zeros_like(h)
            for hills in (self.HILLS, self.AFRICA):
                for cx, cz, a, b, high in hills:
                    if abs(z.mean() - cz) > 2.6 * b + 700:
                        continue
                    lift = np.maximum(lift, high * np.exp(-np.abs((x - cx) / a) ** 1.7 - np.abs((z - cz) / b) ** 1.7))
            sharp = lambda size, seed: 1 - 2 * np.abs(noise(x, z, size, seed))
            wild = np.clip(lift / 300, .35, 1.25)
            torn = .30 * noise(x, z, 1500, 11) + wild * (.20 * sharp(820, 12) + .105 * sharp(360, 13) + .05 * sharp(150, 14)) + .018 * noise(x, z, 60, 15) * smooth(16000, 8000, z)
            up = lift * (.93 + torn) - 26               # what is lower than the sea is sea
            up = up + smooth(4, 40, up) * smooth(9500, 5000, z) * (2.6 * np.maximum(noise(x, z, 19, 16), 0) + 2.2 * np.maximum(noise(x, z, 9, 17), 0))            # trees and bushes
            h = np.maximum(h, up)
            if z.max() > 24500 and z.min() < 28500:     # the Rock: a wall on the left, a long ridge, and steps down to the lighthouse
                u, v = (x + 3560) / 1330, (z - 26300) / 420
                back = np.interp(u, [-1.06, -1.0, -.93, -.62, -.30, .02, .24, .42, .62, .70, .92, 1.0, 1.05], [-.1, .30, .92, .98, .90, 1., .93, .74, .42, .30, .24, .10, -.1])
                rock = 432 * (back + .03 * noise(x, z, 240, 18) + .018 * noise(x, z, 90, 19)) * np.clip(1.12 - np.abs(v) ** 1.25, -.2, 1)
                h = np.maximum(h, rock)
        return np.maximum(h, 0) - z * z / self.CURVED

    def light(self, x, z, h, n, edge, X, Y):
        h = h + z * z / self.CURVED
        sun = np.array([(1086 - 800) / F, .80, 1.], np.float32) / np.float32(np.linalg.norm([(1086 - 800) / F, .80, 1.]))
        lit = self.shadow(x, z, h - z * z / self.CURVED + .05 + z * .0008, sun, (.4, 2500), 26, .03)
        sky = self.open(x, z, h - z * z / self.CURVED, (.6, 5, 60, 500))
        steep = smooth(.10, .34, 1 - n[:, 1])
        spots = .5 + .5 * noise(x, z, 140, 20) + .4 * noise(x, z, 34, 21) * smooth(14000, 6000, z)
        own = light('#6c6c68') * (.72 + .5 * spots)[:, None]
        own = own + (light('#a59d94') - own) * (steep * .75 + smooth(.75, 1.15, spots) * .35 * smooth(300, 900, z))[:, None]
        toward, round_ = np.clip(n @ sun, 0, 1), np.sqrt(np.clip(1 - n[:, 1] ** 2, 0, 1))
        below = np.exp(-((X - 1086) / 520) ** 2)
        if self.day:                                    # a thin Sun, high before us
            c = own * ((toward * lit * 2.5)[:, None] * light('#fff1de') + (sky ** 1.2 * (.36 + .30 * n[:, 1]))[:, None] * light('#c2cede'))
            c = c + (edge * (.12 + .20 * below))[:, None] * light('#fff4e4')
            air = light('#ccd2da') * (1 - .55 * below)[:, None] + light('#ece4dc') * (.55 * below)[:, None]
            deep, bright = light('#7e93a6'), light('#d9dcdf')
        else:                                           # the light of the horizon comes from all sides, that of the corona from above
            c = own * ((toward * lit * .30)[:, None] * light('#dfe6f2') + (sky ** 1.3 * (.05 + .36 * round_))[:, None] * light('#c8adae') + (sky * n[:, 1] * .13)[:, None] * light('#7f89a8'))
            c = c + (edge * (.05 + .13 * below))[:, None] * light('#ffe7d2')
            air = light('#827789') * (1 - .6 * below)[:, None] + light('#c4a69b') * (.6 * below)[:, None]
            deep, bright = light('#30364b'), light('#bda5a2')
        # the sea: it shows the sky above the horizon, and the farther the brighter. In it stands the long light of the Sun, broken by the waves
        down = Y - 706
        wide = 7 + .40 * down
        wave = noise(X / wide * 5, Y * 5.2, 5, 22) + .6 * noise(X / wide * 5, Y * 5.2, 2.1, 23) + .35 * noise(X, Y * 6, 90, 24)
        level = np.exp(-np.maximum(down, 0) / 26) * .92
        sea = deep + (bright - deep) * np.clip(level + .10 * wave, 0, 1)[:, None]
        path = np.exp(-((X - 1086 - 5 * noise(X * 0, Y * 3, 9, 25)) / (26 + 1.15 * down)) ** 2)
        spark = path * (smooth(-.25, .95, wave) * (1.5 if self.day else .85) + (.42 if self.day else .20))
        sea = sea + spark[:, None] * light('#fffaf0' if self.day else '#e9ecf4')
        wet = (h < .3)[:, None]
        c = np.where(wet, sea, c)
        thick = 1 - np.exp(-(z / 21000) ** 1.05 * (1.25 - .45 * smooth(0, 900, h)) - .20 * smooth(700, 5000, z) * np.exp(-h / 90))
        c = c + (air - c) * np.where(wet[:, 0], .25 * thick, thick)[:, None]
        return c * (1 - (.30 if self.day else .52) * smooth(748, 860, Y))[:, None]

    def lamps(self):
        """the street lamps think that it is evening: small towns on both coasts"""
        any_, out = np.random.default_rng(8), []
        for cx, cz, wide, many in ((-1500, 3600, 700, 9), (250, 5000, 420, 16), (-2650, 26000, 1000, 12), (-5400, 23500, 1500, 16), (10600, 17900, 2200, 26), (7300, 29000, 700, 14), (13600, 17800, 1500, 16)):
            for _ in range(many):
                x, z = cx + wide * any_.normal() * .8, cz + any_.normal() * 260
                h = float(self.at(np.array([x], np.float32), np.array([z], np.float32))[0])
                X, Y = 800 + F * x / z, self.level + F * (self.eye - h) / z - .6
                if 2 < h + z * z / self.CURVED < 170 and 0 < X < 1600:
                    before = self.high[self.z < z - 40, int((X - self.box[0]) * K)]
                    if (self.level - F * (before - self.eye) / self.z[self.z < z - 40]).min() > Y - .4:
                        out.append((X, Y, .62 + .3 * any_.random(), '#ffd3a0', .45 + .5 * any_.random()))
        say(f'{len(out)} lamps')
        return out

    def pictures(self):
        self.day = True
        self.draw('strait-day')
        self.day = False
        self.draw('strait', lamps=self.lamps())


# ---------- the mountains round the fjord near Tromsø, from where the music was sent, on a morning in October: the first snow, and a low Sun from the right
class Fjord(Land):
    eye, level, box = 60., 806., (0, 600, 1600, 860)
    ways = (1000, 5200, 300), (5200, 34000, 1700)
    # where a mountain stands, how wide and how deep it is, how high
    PEAKS = [(-7700, 14200, 2500, 2100, 1120), (-3900, 13200, 1700, 1900, 1010), (-1650, 15800, 1500, 1700, 1290), (150, 12600, 1250, 1500, 830), (1900, 17800, 1700, 1900, 1390), (3900, 14000, 1500, 1800, 900), (6400, 16800, 1900, 1900, 1240),
             (8700, 14200, 1700, 1700, 860), (-5600, 24500, 3200, 2300, 1500), (400, 27500, 3600, 2400, 1420), (5200, 27000, 3300, 2400, 1560), (12200, 25500, 3600, 2500, 1480), (-12500, 23000, 3600, 2500, 1430)]

    def ground(self, x, z):
        lift = np.full(x.shape, 0., np.float32)
        for cx, cz, a, b, high in self.PEAKS:
            if abs(z.mean() - cz) < 2.4 * b + 600:
                r = np.hypot((x - cx) / a, (z - cz) / b)
                lift = np.maximum(lift, high * np.exp(-1.25 * r ** 1.35))           # a peak is a point, and its sides are hollow
        wander = 260 * noise(x, z, 900, 1), 260 * noise(x, z, 900, 2)
        sharp = lambda size, seed: 1 - 2.1 * np.abs(noise(x + wander[0], z + wander[1], size, seed))
        much = np.clip(lift / 520, 0, 1.5)
        torn = .34 * sharp(1500, 3) + .20 * sharp(640, 4) + .115 * sharp(280, 5) + .060 * sharp(125, 6) + .030 * sharp(56, 7) * smooth(24000, 9000, z)
        shore = 26 + 60 * noise(x, z, 2600, 8)
        return np.maximum(lift * .86 + much * 330 * torn - 70 + shore * .4, 0).astype(np.float32)

    def light(self, x, z, h, n, edge, X, Y):
        sun = np.array([.84, .20, -.50], np.float32) / np.float32(np.linalg.norm([.84, .20, -.50]))
        lit = self.shadow(x, z, h + 2 + z * .0008, sun, (40, 9000), 30, .03)
        sky = self.open(x, z, h, (60, 300, 1100))
        # snow stays where it is not too steep, and lower down there is less of it
        rough = noise(x, z, 210, 9) + .6 * noise(x, z, 70, 10)
        snow = smooth(.80, .62, 1.35 * (1 - n[:, 1]) + .34 + .11 * rough + .30 * smooth(330, 40, h))
        own = light('#6f7b8e') * (1 + .16 * rough)[:, None]
        own = own + (light('#edf0f5') - own) * snow[:, None]
        c = own * ((np.clip(n @ sun, 0, 1) * lit * 1.75)[:, None] * light('#ffeadb') + (sky * (.40 + .22 * n[:, 1]))[:, None] * light('#aebad2'))
        air = light('#ccd3de') + (light('#dfe0e6') - light('#ccd3de')) * smooth(1300, 100, X)[:, None]
        wet = (h < .5)[:, None]
        c = np.where(wet, air * .93, c)
        thick = 1 - np.exp(-(z / 27000) ** 1.1 * (1.25 - .5 * smooth(0, 1200, h)) - 1.5 * np.exp(-h / 150))
        return c + (air - c) * thick[:, None]

    def pictures(self):
        self.draw('fjord')


if __name__ == '__main__':
    {'mars': Mars, 'strait': Strait, 'fjord': Fjord}[WHAT]().pictures()
    say('done')
