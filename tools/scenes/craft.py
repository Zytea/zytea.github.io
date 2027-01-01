"""Things that people have built, for the Atlas: python tools/scenes/craft.py lander, people, dragonfly or dish

The lander on Mars with the rocket and its smoke, three people under the eclipse, Dragonfly over Titan, and the great dish in Norway. Each is written down as
a formula that says for every place in space how far it is from there to the nearest part of it: boxes, rods, round plates. A ray that wants to know where it
meets the thing may always go on by just that far. Then the light is worked out: the Sun with its shadows, the sky, and how little of both comes into the
corners. The ground is transparent, and so is what the haze has taken. It needs Python with NumPy, and Pillow to save the pictures; each takes less than a
minute.

    python tools/scenes/craft.py lander              its pictures into site/img
    python tools/scenes/craft.py lander folder .4    small ones for trying things out, into that folder

All measures of the picture are those of the page, a frame of 1600 by 860. All measures of the things are metres: x to the right, y up, z towards us."""
import os
import sys
import time
from concurrent.futures import ThreadPoolExecutor

import numpy as np
from PIL import Image, ImageFilter

TO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'site', 'img')
WHAT, INTO, SIZE = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else TO, float(sys.argv[3]) if len(sys.argv) > 3 else 1
FULL, SMALL, TWICE = 2.5, 1.25, 2                       # how many pixels a unit of the frame has in the two pictures, and how many rays a pixel has each way
began, HANDS = time.time(), ThreadPoolExecutor(4)


def say(what):
    print(f'{time.time() - began:5.1f} s  {what}', flush=True)


def light(colour):
    """a colour of the page as amounts of light"""
    c = np.array([int(colour[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4).astype(np.float32)


def seen(c):
    """and back"""
    c = np.clip(c, 0, 1)
    return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def unit(v):
    v = np.asarray(v, np.float32)
    return v / np.sqrt((v * v).sum(-1, keepdims=True))


def long(v):
    return np.sqrt((v * v).sum(-1))


# ---------- the parts that things are built of: how far it is from the places p to them. Below 0: inside
def box(p, at, half, soft=0.):
    q = np.abs(p - np.float32(at)) - (np.float32(half) - soft)
    return long(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - soft


def rod(p, a, b, r, end=None):
    """from a to b, r thick; end: how thick it is at b"""
    a, b = np.float32(a), np.float32(b)
    t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
    return long(p - a - t[..., None] * (b - a)) - (r if end is None else r + (end - r) * t)


def drum(p, a, b, r, soft=0.):
    """a round block from a to b with flat ends"""
    a, b = np.float32(a), np.float32(b)
    h = np.sqrt((b - a) @ (b - a))
    n = (b - a) / h
    q = p - (a + b) / 2
    y = q @ n
    x, y = long(q - y[..., None] * n) - r + soft, np.abs(y) - h / 2 + soft
    return np.minimum(np.maximum(x, y), 0) + np.hypot(np.maximum(x, 0), np.maximum(y, 0)) - soft


def bowl(p, at, to, r, deep, thick):
    """a round dish that looks to `to`: a piece of a hollow ball, r wide and deep"""
    n, q = unit(to), p - np.float32(at)
    big = (r * r + deep * deep) / (2 * deep)            # the ball it is cut out of; its middle lies before the dish
    y = q @ n
    x, y = long(q - y[..., None] * n), y - big
    return np.where(x * (big - deep) > -y * r, np.hypot(x - r, y + big - deep), np.abs(np.hypot(x, y) - big)) - thick


def melt(a, b, k=.05):
    """two parts that grow into each other, as in a body"""
    t = np.clip(.5 + .5 * (b - a) / k, 0, 1)
    return b + (a - b) * t - k * t * (1 - t)


def turned(p, at, axis, angle):
    """the places p as a part sees them that is turned round an axis through `at`"""
    n, q, c, s = unit(axis), p - np.float32(at), np.float32(np.cos(np.radians(-angle))), np.float32(np.sin(np.radians(-angle)))
    return q * c + np.cross(n, q) * s + (q @ n)[..., None] * n * (1 - c) + np.float32(at)


class Thing:
    """at: where its zero point lies on the frame, unit: how many units of the frame one metre has, box: what is drawn of the frame, left, top, right, bottom.
    look: from which side one sees it, as the direction from us to the thing. far: how far away the camera is, in metres. falls: the colour of its shadow
    on level ground, how dark that is, and after how many metres it has gone"""
    look, far, reach, sun, sunlight, above, below, falls = (0, -.1, -1), 95., 6., (-.5, .3, -.6), 3., '#b9b1bd', '#6d6166', None

    def parts(self, p):
        """a list of (what it is made of, how far it is)"""
        raise NotImplementedError

    def paint(self, p, of):
        """what is drawn on its parts, such as the joints between plates: how much lighter or darker they are there"""
        return np.ones(len(p), np.float32)

    def near(self, p):
        d = None
        for _, e in self.parts(p):
            d = e if d is None else np.minimum(d, e)
        return d

    def march(self, p, way, steps, most):
        """along the rays until they meet something. The answer: how far that is, and infinitely far where there is nothing"""
        t = np.zeros(len(p), np.float32)
        going = np.arange(len(p))
        out = np.full(len(p), np.inf, np.float32)
        for _ in range(steps):
            d = self.near(p[going] + t[going, None] * way[going])
            met = d < .0012 + t[going] * 1e-5
            out[going[met]] = t[going[met]]
            t[going] += d * .92
            going = going[~met & (t[going] < most)]
            if not len(going):
                break
        return out

    def free(self, p, first, soft, most):
        """how much of the Sun one sees from there: 0 to 1. What comes close to a part lies in the soft edge of its shadow"""
        sun, out, t = unit(self.sun), np.ones(len(p), np.float32), np.full(len(p), first, np.float32)
        going = np.arange(len(p))
        for _ in range(70):
            d = self.near(p[going] + t[going, None] * sun)
            out[going] = np.minimum(out[going], np.clip(.5 + .5 * d / t[going] * soft, 0, 1))
            t[going] += np.maximum(np.abs(d), .02)
            going = going[(out[going] > .01) & (t[going] < most)]
            if not len(going):
                break
        return smooth(0, 1, out)

    def shade(self, p, way, n, of, far):
        sun, up = unit(self.sun), n[:, 1]
        lit = np.nonzero(n @ sun > 0)[0]
        free = np.zeros(len(p), np.float32)
        free[lit] = self.free(p[lit] + n[lit] * .02, .04, 40, 2.2 * self.reach)
        corner = 1.
        for k in range(1, 5):                           # in the corners less light comes in
            e = .05 * k ** 1.7
            corner = corner - np.clip(e - self.near(p + n * e), 0, e) / e * .5 / k ** .6
        corner = np.clip(corner, .06, 1)
        half = unit(sun - way)
        own, shine, sharp = (np.array([self.STUFF[k][i] if i else light(self.STUFF[k][0]) for k in range(len(self.STUFF))], np.float32)[of] for i in range(3))
        own = own * self.paint(p, of)[:, None]
        glow = np.clip((n * half).sum(-1), 0, 1) ** sharp * shine
        edge = (1 - np.clip(-(n * way).sum(-1), 0, 1)) ** 4
        sky = light(self.below) + (light(self.above) - light(self.below)) * (.5 + .5 * up)[:, None]
        return own * ((np.clip(n @ sun, 0, 1) * free)[:, None] * light(self.WARM) * self.sunlight + sky * corner[:, None]) \
            + (glow * free * (n @ sun > 0))[:, None] * light(self.WARM) * self.sunlight + (edge * corner * (.12 + .5 * shine))[:, None] * sky

    STUFF, WARM = [], '#ffeedd'

    def picture(self):
        """the thing alone: colours and cover, as amounts of light"""
        left, top, right, bottom = self.box
        k = FULL * TWICE * SIZE
        w, h = round((right - left) * k / 2) * 2, round((bottom - top) * k / 2) * 2
        x, y = np.meshgrid(left + (np.arange(w) + .5) / k - self.at[0], self.at[1] - top - (np.arange(h) + .5) / k)
        n = unit(self.look)
        r = unit(np.cross(n, (0, 1, 0)))
        u = np.cross(r, n)
        aim = (x[..., None] * r + y[..., None] * u).reshape(-1, 3).astype(np.float32) / self.unit
        eye = -n * self.far
        way = unit(aim - eye)
        t0 = self.far - self.reach
        near = np.nonzero(long(aim) < self.reach * 1.5)[0] if not self.falls else np.arange(w * h)

        def some(i):
            out = np.zeros((len(i), 4), np.float32)
            t = self.march(eye + way[i] * t0, way[i], 90, 2 * self.reach) + t0
            hit = np.isfinite(t)
            if self.falls and not hit.all():
                colour, much, end = self.falls
                v = way[i][~hit]
                p = eye - v * (eye[1] / np.minimum(v[:, 1:2], -1e-3))
                dark = np.zeros(len(p), np.float32)
                close = np.nonzero(long(p) < end)[0]
                away = long(p[close])
                under = 1.
                for k in (.12, .3, .7):                 # close to a foot, and under the thing, it is dark in any light
                    under = under * np.clip(.35 + .65 * self.near(p[close] + np.float32([0, k, 0])) / k, 0, 1)
                dark[close] = (1 - self.free(p[close], .03, 22, end * 1.2) * under) * (1 - smooth(.25, 1, away / end)) * much
                out[~hit] = np.concatenate([light(colour) * dark[:, None], dark[:, None]], 1)
            if hit.any():
                v, t = way[i][hit], t[hit]
                p = eye + v * t[:, None]
                e = .004
                m = sum(np.float32(s) * self.near(p + np.float32(s) * e)[:, None] for s in ((1, -1, -1), (-1, -1, 1), (-1, 1, -1), (1, 1, 1)))
                all_ = self.parts(p)
                of = np.array([a for a, _ in all_])[np.argmin(np.stack([d for _, d in all_]), 0)]
                out[hit] = np.concatenate([self.shade(p, v, unit(m), of, t), np.ones((len(t), 1), np.float32)], 1)
            return out
        rgba = np.zeros((w * h, 4), np.float32)
        parts = np.array_split(near, max(1, len(near) // 60000))
        for i, part in zip(parts, HANDS.map(some, parts)):
            rgba[i] = part
        say(f'{w} x {h} rays')
        return rgba.reshape(h // TWICE, TWICE, w // TWICE, TWICE, 4).mean((1, 3))

    def save(self, rgba, name):
        """rgba: amounts of light, already multiplied with the cover"""
        a = np.clip(rgba[..., 3:], 0, 1)
        c = seen(rgba[..., :3] / np.maximum(a, 1e-4))
        p = Image.fromarray((np.clip(np.dstack([c, a]), 0, 1) * 255).round().astype(np.uint8), 'RGBA')
        for name, much in ((name, 1), (name + '-small', SMALL / FULL)):
            q = p if much == 1 else p.resize((round(p.width * much), round(p.height * much)), Image.LANCZOS)
            file = os.path.join(INTO, name + '.avif')
            q.save(file, quality=64, speed=4)
            say(f'{name}: {q.width} x {q.height}, {os.path.getsize(file) / 1024:.0f} KB')


# ---------- the lander on Mars, just after its rocket has left. The Sun stands behind it, low and a little to the left: it is dark on our side, its edges
# shine, and its shadow comes towards us. The camera is the one of tools/scenes/land.py: 12 metres high, 78 metres away
class Lander(Thing):
    at, unit, box, look, far, reach = (110, 62), 17.66, (0, 0, 300, 190), (0, -.153, -1), 79.3, 4.6
    sun, sunlight, above, below, falls = (-.103, .085, -.995), 5.5, '#aeb4c2', '#54494f', ('#231c22', .72, 30.)
    STUFF = [('#b9b2ad', .25, 40), ('#94805f', .5, 18), ('#3b4252', .9, 60), ('#5a5660', .3, 30), ('#e9e4de', .2, 20)]      # painted metal, foil, cells, dark metal, white

    def parts(self, p):
        q = turned(p, (0, 0, 0), (0, 1, 0), 28)
        x, y, z = q[..., 0], q[..., 1], q[..., 2]
        m = np.stack([np.abs(x), y, np.abs(z)], -1)     # it is the same on all four sides
        eight = np.maximum(np.maximum(m[..., 0], m[..., 2]), (m[..., 0] + m[..., 2]) * .7071)
        body = np.maximum(eight - 1.28, np.abs(y - 1.42) - .36)
        deck = np.maximum(eight - 1.40, np.abs(y - 1.83) - .05)
        legs = np.minimum(np.minimum(rod(m, (1.0, 1.55, 1.0), (1.86, .10, 1.86), .055), rod(m, (1.25, 1.12, .45), (1.55, .62, 1.55), .035)), rod(m, (.45, 1.12, 1.25), (1.55, .62, 1.55), .035))
        feet = drum(m, (1.86, 0, 1.86), (1.86, .07, 1.86), .30, .02)
        w = turned(np.stack([np.abs(x), y, z], -1), (1.5, 1.86, 0), (0, 0, 1), 17)
        wing = np.minimum(box(w, (2.62, 1.86, 0), (.98, .018, .86)), box(w, (1.55, 1.86, 0), (.16, .03, .05)))
        ribs = np.minimum(np.minimum(box(w, (2.62, 1.845, .84), (.98, .03, .022)), box(w, (2.62, 1.845, -.84), (.98, .03, .022))), np.minimum(box(w, (1.66, 1.845, 0), (.022, .03, .86)), box(w, (3.58, 1.845, 0), (.022, .03, .86))))
        stand = np.minimum(np.abs(drum(q, (0, 1.86, 0), (0, 2.30, 0), .46)) - .03, rod(m, (.36, 1.86, .36), (.30, 2.42, .30), .035))
        mast = np.minimum(rod(q, (-.92, 1.86, .30), (-.92, 2.95, .30), .035), drum(q, (-.92, 2.95, .30), (-.80, 3.06, .42), .06))
        dish = bowl(q, (-.90, 3.02, .34), (-.55, .70, .45), .42, .10, .035)
        arm = np.minimum(rod(q, (.95, 1.75, .85), (1.45, 1.30, 1.45), .035), rod(q, (1.45, 1.30, 1.45), (1.30, .30, 2.05), .03))
        boxes = np.minimum(box(q, (.72, 2.02, .55), (.26, .16, .2), .02), box(q, (-.30, 1.98, -.72), (.30, .12, .18), .02))
        ramp = np.minimum(rod(q, (-.32, 1.62, 1.30), (-.32, .03, 3.35), .04), rod(q, (.32, 1.62, 1.30), (.32, .03, 3.35), .04))
        return [(1, body), (0, deck), (3, legs), (0, feet), (2, wing), (4, ribs), (3, stand), (3, mast), (4, dish), (3, arm), (0, boxes), (3, ramp)]

    def pictures(self):
        self.save(self.picture(), 'lander')
        Rocket().pictures()
        smoke(self)


class Rocket(Thing):
    """2.6 metres high, with the piece of Mars in its nose"""
    at, unit, box, look, far, reach = (9, 48), 17.66, (0, 0, 18, 50), (0, -.03, -1), 79.3, 3.2
    sun, sunlight, above, below = (-.75, .12, -.6), 5.5, '#aeb4c2', '#54494f'
    STUFF = [('#ddd6cf', .3, 30), ('#4b4650', .4, 30)]

    def parts(self, p):
        y = p[..., 1]
        r = np.interp(y, [.3, 1.75, 1.95, 2.3, 2.5, 2.6], [.24, .24, .20, .19, .10, .0]).astype(np.float32)
        return [(0, np.maximum(long(p[..., ::2]) - r, np.abs(y - 1.45) - 1.15) * .8), (1, np.minimum(drum(p, (0, .02, 0), (0, .3, 0), .13), np.abs(y - 1.72) + np.maximum(long(p[..., ::2]) - .25, 0)))]

    def pictures(self):
        self.save(self.picture(), 'rocket')


class People(Thing):
    """Three who look up, on the hill above Tarifa, 82 metres away. One sees their backs: before them stands the dark Sun"""
    at, unit, box, look, far, reach = (30, 37), 16.9, (0, 0, 60, 42), (-.14, -.03, -1), 82., 2.6
    sun, sunlight, above, below, WARM = (-.35, .62, -.7), 1.1, '#4c546c', '#7d6b72', '#e6ebf4'
    STUFF = [('#59617a', .1, 12), ('#343949', .1, 12), ('#a98a7c', .1, 12), ('#2c272b', .3, 20), ('#a7a5ad', .1, 12), ('#6d5a60', .1, 12)]      # a coat, trousers, skin, hair, a light jacket, a dark red one

    @staticmethod
    def one(p, at, tall, turn, coat, arms, hair=0.):
        """a standing person who has laid the head back. arms: where the elbows and the hands are, right and left"""
        q = turned(p, at, (0, 1, 0), turn) - np.float32(at)
        q, k = q / tall * 1.75, tall / 1.75
        m = np.stack([np.abs(q[..., 0]), q[..., 1], q[..., 2]], -1)
        flat = q * np.float32([1, 1, 1.45])
        legs = melt(rod(m, (.085, .92, 0), (.10, .5, .015), .083, .062), rod(m, (.10, .5, .015), (.115, .08, 0), .062, .045), .03)
        shoes = rod(m, (.115, .045, .02), (.135, .04, -.17), .048)
        body = melt(melt(rod(flat, (0, .98, 0), (0, 1.36, .01), .155, .17), rod(m, (0, 1.43, .0), (.165, 1.40, .0), .075), .08), rod(flat, (0, .98, 0), (0, .70, 0), .16, .185), .06)
        for (ex, ey, ez), (hx, hy, hz) in arms:
            side = .19 if ex > 0 else -.19
            body = melt(body, np.minimum(rod(q, (side, 1.40, 0), (ex, ey, ez), .054, .046), rod(q, (ex, ey, ez), (hx, hy, hz), .046, .034)), .04)
        head = melt(rod(q, (0, 1.44, .0), (0, 1.56, .035), .052), rod(q, (0, 1.64, .06), (0, 1.68, -.005), .098, .085), .03)
        cap = rod(q, (0, 1.655, .085), (0, 1.70, .03), .098, .092)
        if hair:
            cap = melt(cap, rod(q, (0, 1.62, .11), (0, 1.62 - hair, .13), .085, .06), .05)
        return [(1, np.minimum(legs, shoes) * k), (coat, body * k), (2, head * k), (3, cap * k)]

    def parts(self, p):
        down = [((.27, 1.12, .05), (.20, .90, -.10)), ((-.27, 1.12, .05), (-.20, .90, -.10))]
        points = [((.27, 1.12, .05), (.25, .86, -.02)), ((-.40, 1.52, -.12), (-.55, 1.80, -.32))]
        holds = [((-.25, 1.18, .02), (-.36, 1.36, -.02)), ((.24, 1.14, .02), (.22, .92, -.06))]
        return self.one(p, (-.92, 0, .1), 1.81, 14, 0, down) + self.one(p, (.18, 0, 0), 1.68, 6, 4, points, .26) + self.one(p, (.78, -.03, .06), 1.16, 12, 5, holds, .12)

    def pictures(self):
        self.save(self.picture(), 'people')


# ---------- Dragonfly over Titan, far away before a bright cloud. The evening light of the painting comes from the upper left and from behind it: so it is a
# dark shape with a warm edge, and its lower part goes into the haze. It is nearly four metres long, and its eight rotors measure 1.35 m
class Dragonfly(Thing):
    at, unit, box, look, far, reach = (90, 66), 35., (0, 0, 180, 112), (.05, .16, -1), 120., 2.9
    sun, sunlight, above, below, WARM = (-.62, .52, -.42), 5.2, '#59607c', '#4a4350', '#ffc48c'
    STUFF = [('#4e4c5e', .25, 24), ('#2e2d3b', .4, 30), ('#8c8794', .3, 30), ('#23222e', .5, 40)]       # the body, dark metal, the antenna, glass
    TILT = [((0, 1, 0), 32), ((0, 0, 1), 7), ((1, 0, 0), -6)]                     # the nose looks to the left and towards us, and down

    def own(self, p):
        """the places p in the measures of the craft: x to its tail, y up, z to its right"""
        for axis, angle in self.TILT:
            p = turned(p, (0, 0, 0), axis, angle)
        return p

    def parts(self, p):
        q = self.own(p)
        x, y, z = q[..., 0], q[..., 1], q[..., 2]
        m, s = np.stack([x, y, np.abs(z)], -1), np.stack([np.abs(x), y, np.abs(z)], -1)
        body = np.maximum(box(q, (.0, .02, 0), (1.42, .40, .54), .15), (-x * .55 - y * .20 - 0.72) * .85)
        nose = np.minimum(drum(m, (-1.30, .06, .17), (-1.44, .05, .17), .085), drum(q, (-1.12, -.24, 0), (-1.30, -.30, 0), .10))
        out = drum(q, (1.38, .02, 0), (2.16, .20, 0), .23, .05)
        back = turned(q, (1.38, .02, 0), (0, 0, 1), -13) - np.float32([1.38, .02, 0])
        a = np.arctan2(back[..., 2], back[..., 1])
        a = (a + np.pi / 8) % (np.pi / 4) - np.pi / 8
        r = np.hypot(back[..., 1], back[..., 2])
        fins = box(np.stack([back[..., 0], r * np.cos(a), r * np.sin(a)], -1), (.42, .32, 0), (.30, .13, .012))
        arms = np.minimum(rod(s, (.78, .28, .42), (1.28, .36, 1.36), .058, .044), rod(s, (.78, -.12, .48), (1.12, .30, 1.06), .028))
        pods = np.minimum(drum(s, (1.28, .02, 1.36), (1.28, .70, 1.36), .088, .03), drum(s, (1.28, -.06, 1.36), (1.28, .80, 1.36), .03))
        skids = np.minimum(np.minimum(rod(m, (-1.05, -.93, .86), (1.42, -.93, .86), .042), rod(m, (-1.05, -.93, .86), (-1.48, -.74, .86), .042)), np.minimum(np.minimum(rod(m, (-.85, -.25, .45), (-.92, -.93, .86), .034), rod(m, (.80, -.25, .45), (.86, -.93, .86), .034)), np.minimum(rod(m, (-.35, -.25, .48), (-.90, -.90, .85), .022), rod(m, (.30, -.25, .48), (.84, -.90, .85), .022))))
        mast = rod(q, (.42, .40, 0), (.42, .74, 0), .05)
        dish = bowl(q, (.40, .72, 0), (-.30, 1, .10), .50, .07, .022)
        return [(0, body), (3, nose), (1, np.minimum(out, fins)), (1, np.minimum(arms, pods)), (1, np.minimum(skids, mast)), (2, dish)]

    def picture(self):
        """and its rotors: so fast that one only sees where they are"""
        rgba = super().picture()
        left, top, right, bottom = self.box
        k = FULL * SIZE
        h, w = rgba.shape[:2]
        x, y = np.meshgrid(left + (np.arange(w) + .5) / k - self.at[0], self.at[1] - top - (np.arange(h) + .5) / k)
        n = unit(self.look)
        r = unit(np.cross(n, (0, 1, 0)))
        o = self.own((x[..., None] * r + y[..., None] * np.cross(r, n)).reshape(-1, 3).astype(np.float32) / self.unit)
        v = self.own(np.float32([n]))[0] - self.own(np.float32([[0, 0, 0]]))[0]
        for i, (cx, cy, cz) in enumerate([(sx * 1.28, sy, sz * 1.36) for sx in (1, -1) for sz in (-1, 1) for sy in (.80, -.04)]):
            t = (cy - o[:, 1]) / v[1]
            px, pz = o[:, 0] + t * v[0] - cx, o[:, 2] + t * v[2] - cz
            far, turn = np.hypot(px, pz) / .675, np.arctan2(pz, px)
            blade = np.clip(np.cos(2 * turn + i * 1.9), 0, 1) ** 5
            much = (smooth(1.03, .97, far) * (.13 + .34 * blade * smooth(.08, .5, far)) + .22 * np.exp(-((far - .985) / .022) ** 2)).reshape(h, w)[..., None]
            tone = (light('#5b586a') + (light('#ffd2a2') - light('#5b586a')) * (.25 + .75 * blade * (px < .1))[:, None]).reshape(h, w, 3)
            rgba = np.concatenate([tone * much, much], -1) + rgba * (1 - much)
        down = smooth(.1, -1.15, y / self.unit)[..., None]                       # the haze: all of it is a little pale, and below it is nearly gone
        c, a = rgba[..., :3], rgba[..., 3:]
        c = c + (light('#7d6a72') * a - c) * (.16 + .5 * down)
        return np.concatenate([c, a], -1) * (1 - .55 * down)

    def pictures(self):
        self.save(self.picture(), 'dragonfly')


# ---------- the dish near Tromsø from which the music was sent: 32 metres wide, seen from the side and a little from the front, with the pale light of an
# October morning before it. Only its upper part is in the picture. It looks up to the right, to where the star is
class Dish(Thing):
    TO, MIDDLE, WIDE, DEEP = unit((.66, .72, .22)), np.float32([0, 0, 0]), 16., 4.6      # where it looks, the bottom of its bowl, how wide and how deep that is
    at, unit, box, look, far, reach = (205, 218), 11.2, (0, 0, 440, 330), (-.20, .02, -1), 260., 24.
    sun, sunlight, above, below, WARM = (.80, .22, -.42), 1.45, '#aab6c8', '#7f8ba0', '#ffeee0'
    STUFF = [('#d9dde2', .10, 14), ('#8d98a8', .2, 20), ('#6a7688', .2, 20), ('#c8ced6', .15, 20)]      # the plates, steel, dark steel, painted walls

    def seen_from(self, p):
        """the places p as the dish has them: along its axis from the bottom of the bowl, across it, and the angle round it"""
        q = p - self.MIDDLE
        y = q @ self.TO
        u = unit(np.cross(self.TO, (0, 1, 0)))
        a, b = q @ u, q @ np.cross(u, self.TO)
        return y, np.hypot(a, b), np.arctan2(b, a)

    def parts(self, p):
        y, r, a = self.seen_from(p)
        plates = bowl(p, self.MIDDLE, self.TO, self.WIDE, self.DEEP, .10)
        # behind the plates 24 ribs run out from the hub, tied to each other by rings
        n = 24
        t = (a + np.pi / n) % (2 * np.pi / n) - np.pi / n
        rib = np.stack([r * np.cos(t), y, r * np.sin(t)], -1)
        big = (self.WIDE ** 2 + self.DEEP ** 2) / (2 * self.DEEP)
        back = lambda R: big - np.sqrt(big * big - R * R)
        ribs = np.minimum(np.minimum(rod(rib, (3.2, -2.9, 0), (10.5, back(10.5) - 1.25, 0), .13), rod(rib, (10.5, back(10.5) - 1.25, 0), (15.8, back(15.8) - .12, 0), .10)), rod(rib, (3.2, -.5, 0), (3.2, -2.9, 0), .12))
        for R0, R1 in ((3.2, 5.6), (8.0, 5.6), (8.0, 10.5), (13.0, 10.5)):
            low = lambda R: np.interp(R, [3.2, 10.5, 15.8], [-2.9, back(10.5) - 1.25, back(15.8) - .12])
            ribs = np.minimum(ribs, rod(rib, (R0, back(R0) - .1, 0), (R1, low(R1), 0), .07))
        rings = 99.
        for R in (5.6, 10.5, 14.4):
            rings = np.minimum(rings, np.hypot(r - R, y - np.interp(R, [3.2, 10.5, 15.8], [-2.9, back(10.5) - 1.25, back(15.8) - .12])) - .11)
        hub = drum(p, self.MIDDLE - self.TO * 3.4, self.MIDDLE - self.TO * .4, 3.3, .1)
        rim = np.hypot(r - self.WIDE, y - self.DEEP) - .16
        # four legs carry the small reflector, which throws the waves from the horn into the bowl
        m = (a + np.pi / 4) % (np.pi / 2) - np.pi / 4
        leg = np.stack([r * np.cos(m), y, r * np.sin(m)], -1)
        legs = rod(leg, (11.6, back(11.6), 0), (1.5, 12.4, 0), .14)
        small = np.minimum(bowl(p, self.MIDDLE + self.TO * 12.9, -self.TO, 2.2, .5, .08), drum(p, self.MIDDLE + self.TO * 12.9, self.MIDDLE + self.TO * 14.0, 1.0, .1))
        horn = drum(p, self.MIDDLE, self.MIDDLE + self.TO * 3.6, .8, .1)
        # what it stands on: a fork, and under it a house that turns with it
        side = np.stack([p[..., 0], p[..., 1], np.abs(p[..., 2])], -1)
        fork = np.minimum(np.minimum(rod(side, (-2.4, -2.6, 4.2), (-6.0, -13., 4.6), .55), rod(side, (-2.4, -2.6, 4.2), (2.6, -13., 4.6), .55)), np.minimum(rod(side, (-4.4, -8.4, 4.4), (.5, -8.4, 4.4), .3), rod(side, (-2.4, -2.6, 0), (-2.4, -2.6, 4.8), .8)))
        wheel = np.maximum(np.abs(np.hypot(p[..., 0] + 2.4, p[..., 1] + 2.6) - 7.6) - .35, np.abs(p[..., 2]) - .4)
        wheel = np.maximum(wheel, (p[..., 0] + 2.4) * .72 + (p[..., 1] + 2.6) * .69 - 1.5)
        house = box(p, (-1.6, -16.4, 0), (6.2, 3.6, 6.4), .15)
        return [(0, plates), (1, np.minimum(np.minimum(ribs, rings), rim)), (2, np.minimum(hub, wheel)), (1, np.minimum(legs, small)), (3, np.minimum(fork, house)), (2, horn)]

    def paint(self, p, of):
        y, r, a = self.seen_from(p)
        joint = 1.
        for R in (3.4, 6.2, 9.0, 11.6, 14.0):
            joint = joint - .16 * np.exp(-((r - R) / .07) ** 2)
        many = np.where(r > 9, 48, np.where(r > 3.4, 24, 12))
        t = np.abs((a * many / (2 * np.pi) + .5) % 1 - .5) * 2 * np.pi * r / many
        joint = joint - .16 * np.exp(-(t / .07) ** 2)
        plate = np.sin(np.floor(a * many / (2 * np.pi)) * 12.9898 + np.floor(np.interp(r, [0, 3.4, 6.2, 9, 11.6, 14, 16], range(7))) * 78.233) * 43758.5453
        return np.where(of == 0, joint * (.95 + .06 * (plate - np.floor(plate))), 1.).astype(np.float32)

    def picture(self):
        """in the morning mist: the lower, the thicker"""
        rgba = super().picture()
        h = rgba.shape[0]
        y = (np.arange(h) + .5) / h * (self.box[3] - self.box[1])
        mist = (.10 + .62 * smooth(150, 325, y))[:, None, None]
        c, a = rgba[..., :3], rgba[..., 3:]
        c = c + (light('#dcdfe6') * a - c) * mist
        return np.concatenate([c, a], -1) * (1 - smooth(262, 326, y))[:, None, None]

    def pictures(self):
        self.save(self.picture(), 'dish')


def smoke(self):
    """What the rocket has left behind: thin and bright where it was a moment ago, and lower down old, wide and torn by the wind. The curve is RISES in
    tools/days.mjs and has the timing of its movement in site/css/atlas.css, so that the light always stands at the end of it"""
    (x0, y0), (x1, y1), (a, b, c, d) = (1326, 700), (1450, 136), (.55, 0, .9, .55)
    left, top, right, bottom = 1240, 130, 1470, 712
    k = FULL / 2 * TWICE * SIZE
    w, h = round((right - left) * k / 2) * 2, round((bottom - top) * k / 2) * 2
    X, Y = np.meshgrid(left + (np.arange(w) + .5) / k, top + (np.arange(h) + .5) / k)
    t = np.linspace(0, 1, 2000)
    cx = (1 - t) ** 3 * x0 + 3 * (1 - t) ** 2 * t * (x0 + (x1 - x0) * b) + 3 * (1 - t) * t * t * (x0 + (x1 - x0) * d) + t ** 3 * x1
    cy = (1 - t) ** 3 * y0 + 3 * (1 - t) ** 2 * t * (y0 + (y1 - y0) * a) + 3 * (1 - t) * t * t * (y0 + (y1 - y0) * c) + t ** 3 * y1
    age = np.clip((Y - y1) / (y0 - y1), 0, 1)           # 0 where it has just been, 1 on the ground
    luck = np.random.default_rng(3).random((8, 4096)) * 2 - 1

    def wave(k, v):                                     # soft chance along a line, -1 to 1
        i = np.floor(v).astype(int)
        f = v - i
        f = f * f * (3 - 2 * f)
        return luck[k][i & 4095] * (1 - f) + luck[k][(i + 1) & 4095] * f
    wide = 1.15 + 1.2 * age ** .5 + 19 * age ** 2.1
    drift = age ** 2 * (16 * wave(0, Y / 150 + 9) + 7 * wave(1, Y / 52 + 40))
    s = (X - np.interp(-Y, -cy, cx) - drift) / wide
    torn = s + age ** 1.3 * (.55 * wave(2, Y / 24 + 5) + .35 * wave(3, Y / 10 + s * 1.6 + 70))
    cloud = np.exp(-torn ** 2 * 1.7) * (1 + age * (.55 * wave(4, Y / 15 + s * 2.2 + 30) + .35 * wave(5, Y / 6 + s * 3.1 + 90)))
    much = cloud * np.interp(age, [0, .02, .3, .7, .93, 1], [.0, 1, .92, .46, .24, .0])
    shine = np.clip(.5 - .42 * s, 0, 1) * age           # its left side is turned to the Sun
    colour = light('#dfe3ea') + (light('#fffaf3') - light('#dfe3ea')) * np.clip(1 - age * 1.5 + shine, 0, 1)[..., None]
    rgba = np.dstack([colour * np.clip(much, 0, 1)[..., None], np.clip(much, 0, 1)]).reshape(h // TWICE, TWICE, w // TWICE, TWICE, 4).mean((1, 3))
    self.save(rgba, 'smoke')


if __name__ == '__main__':
    {'lander': Lander, 'people': People, 'dragonfly': Dragonfly, 'dish': Dish}[WHAT]().pictures()
    say('done')
