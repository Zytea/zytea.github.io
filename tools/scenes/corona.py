"""The Sun of 2 August 2027 behind the Moon, for the Atlas: python tools/scenes/corona.py

What one sees round the dark Moon is thin gas that is held by the magnetic field of the Sun. So every point of the picture is followed back along a line of
that field to the place on the edge of the Sun where the line begins; what stands there, threads of all sizes and a few long streamers, decides how bright it
is. Near the equator the lines are arches, at the poles they open like the hairs of a brush. The second picture is the Moon: its night side in the light of
the full Earth, with the seas where they are. Both hang as they do over the Strait of Gibraltar at 08:49 UTC: the axis of the Sun leans by 69 degrees to
the left there, that of the Moon by about 50. It needs Python with NumPy, and Pillow to save the pictures, and takes about half a minute.

    python tools/scenes/corona.py                  both pictures into site/img
    python tools/scenes/corona.py folder .5        small ones for trying things out, into that folder

All measures of the picture are those of the page, a frame of 1600 by 860."""
import os
import sys
import time

import numpy as np
from PIL import Image

TO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'site', 'img')
INTO, SIZE = sys.argv[1] if len(sys.argv) > 1 else TO, float(sys.argv[2]) if len(sys.argv) > 2 else 1
FULL, SMALL = 1.5, .75                                  # how many pixels a unit of the frame has in the two pictures
X, Y, R = 1086, 352, 146                                # where the Sun stands on the frame, and how large it is (SUN in tools/days.mjs)
BOX = 300, 0, 1600, 700                                 # what is drawn of the corona: left, top, right, bottom
AXIS, NORTH = np.radians(69), np.radians(50)            # how much the axis of the Sun leans to the left, and that of the Moon
began = time.time()


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def mix(stops, u):
    """colours along a scale: [(place, colour), ...]"""
    at = [p for p, _ in stops]
    return np.stack([np.interp(u, at, [int(c[i:i + 2], 16) for _, c in stops]) for i in (1, 3, 5)], -1)


def save(rgba, name):
    p = Image.fromarray(np.clip(rgba, 0, 255).round().astype(np.uint8), 'RGBA')
    for name, much in ((name, 1), (name + '-small', SMALL / FULL)):
        q = p if much == 1 else p.resize((round(p.width * much), round(p.height * much)), Image.LANCZOS)
        file = os.path.join(INTO, name + '.avif')
        q.save(file, quality=60, speed=5)
        print(f'{time.time() - began:5.1f} s  {name}: {q.width} x {q.height}, {os.path.getsize(file) / 1024:.0f} KB', flush=True)


def places(left, top, right, bottom, k):
    """every point of a part of the frame, measured from the middle of the Sun in radii: to the right, and up"""
    w, h = round((right - left) * k / 2) * 2, round((bottom - top) * k / 2) * 2
    x, y = np.meshgrid(left + (np.arange(w) + .5) / k, top + (np.arange(h) + .5) / k)
    return ((x - X) / R).astype(np.float32), ((Y - y) / R).astype(np.float32)


def noise(v, often, seed):
    """soft chance along a line, 0 to 1"""
    n, u = np.random.default_rng(seed).random(4096).astype(np.float32), v * often + 400
    i = np.floor(u).astype(np.int32)
    f = u - i
    f = f * f * (3 - 2 * f)
    return n[i & 4095] * (1 - f) + n[(i + 1) & 4095] * f


def corona():
    k = FULL * 2 * SIZE                                 # drawn twice as large first
    x, y = places(*BOX, k)
    across, up = x * np.cos(AXIS) + y * np.sin(AXIS), -x * np.sin(AXIS) + y * np.cos(AXIS)
    far, turn = np.maximum(np.hypot(across, up), 1), np.arctan2(across, up)          # how far out, and the angle from the north pole
    pole = np.abs(turn)
    south = pole > np.pi / 2
    pole = np.where(south, np.pi - pole, pole)          # the angle from the nearer pole
    side = (turn < 0) * 9.7
    foot = np.arcsin(np.clip(np.sin(pole) * (.56 + .44 * np.exp(-(far - 1) / .72)), 0, 1))                        # where its line stands on the edge of the Sun

    def threads(v):
        out, total = 0, 0
        for i, (often, much) in enumerate(((7, 1.), (17, .8), (41, .62), (96, .46), (210, .3))):
            out = out + much * np.clip(1.5 - (far - 1) * (.10 + .06 * i), .25, 1) * (noise(v + .012 * noise(np.log(far), 3, 60 + i), often, 20 + i) - .5)      # the finest ones end first
            total += much
        return out / total
    arch = smooth(np.radians(38), np.radians(78), pole)                              # both ends of an arch have the same thread, the open lines have each their own
    thread = (threads(foot + side) * arch * np.exp(-(far - 1) / 2.2) + threads(foot + side + south * 19.4) * (1 - arch)) / np.sqrt(arch ** 2 + (1 - arch) ** 2)
    shine = (.9 * far ** -2.3 + 1.6 * far ** -7 + 1.3 * far ** -17) * (.50 + .50 * np.sin(np.clip(pole * 1.12, 0, np.pi / 2)) ** 1.5) * np.clip(1 + 2.3 * thread, .1, 3)
    # the long streamers: at which angle from the north pole, how wide at their foot, how soon they fade, how bright
    for at, wide, fades, much in ((58, .32, 1.1, .56), (92, .30, .95, .62), (127, .22, 1.25, .40), (-50, .26, 1.1, .50), (-84, .34, .90, .70), (-121, .26, 1.1, .50), (14, .10, 2., .10), (-163, .12, 2., .12)):
        a = np.radians(at)
        off = np.angle(np.exp(1j * (turn - a - .05 * np.sin(a) * (far - 1))))
        shine += much * far ** -fades * np.exp(-(np.abs(off) / (wide * (.20 + .80 * np.exp(-(far - 1) / .62)))) ** 1.7) * np.clip(1 + 1.5 * thread, .2, 2.4)
    much = (1 - np.exp(-1.32 * np.maximum(shine, 0) ** .86)) * np.clip((5.4 - far) / 3, 0, 1) ** .8
    much = np.clip(much * 1.10 - .035, 0, 1)
    much *= smooth(-2.42, -1.35, y) * .9 + .1 * smooth(-2.38, -2.0, y)               # in the light over the horizon it is lost
    colour = mix([(0, '#aeb9d0'), (.45, '#d3d8e4'), (.8, '#f3f1ef'), (1, '#fffdf9')], much)
    # two or three small clouds of glowing hydrogen stand at the edge
    round_ = np.arctan2(x, y)
    for at, high, wide in ((64, .034, .046), (74, .018, .024), (-128, .022, .030)):
        off, h = np.angle(np.exp(1j * (round_ - np.radians(at)))) / wide, np.clip((np.hypot(x, y) - .996) / high, 0, 3)
        rose = (.9 * np.exp(-off ** 2 - h ** 2))[..., None]
        colour = colour * (1 - rose) + np.array([255, 116, 96]) * rose
        much = np.maximum(much, rose[..., 0])
    h, w = much.shape
    two = lambda m: m.reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3))
    a = two(much)
    save(np.dstack([two(colour * much[..., None]) / np.maximum(a, 1e-3), a * 255 + np.random.default_rng(1).random(a.shape) - .5]), 'corona')


# the seas of the Moon: how far north and east they lie, how large they are (all in degrees), how dark, and how much longer than high
SEAS = [(33, -16, 17, 1, 1.05), (28, 18, 10.5, 1, 1), (8, 31, 13, 1, 1.15), (17, 59, 7.5, .9, 1.25), (-8, 51, 11, .8, .8), (-15, 35, 5.5, .8, 1), (-24, -39, 6.5, 1, 1), (-21, -16, 11, .8, 1.1), (20, -56, 16, .95, .85), (2, -45, 14, .9, 1.1),
        (-10, -23, 7, .8, 1), (7, -30, 8, .6, 1), (13, 4, 4, .7, 1.2), (56, 0, 5, .7, 7), (57, -32, 5, .6, 4), (3, 14, 6, .5, 1.4), (42, 30, 5, .5, 1.6)]
RAYS = [(-43, -11, 1.), (10, -20, .8), (8, -38, .5), (24, -47, .7)]                  # Tycho, Copernicus, Kepler, Aristarchus


def moon():
    k, r = FULL * 2 * SIZE, 1.012                       # it is a little larger than the Sun that day
    x, y = places(X - 150, Y - 150, X + 150, Y + 150, k)
    x, y = x / r, y / r
    far = np.hypot(x, y)
    e, n = x * np.cos(NORTH) + y * np.sin(NORTH), -x * np.sin(NORTH) + y * np.cos(NORTH)      # the way it hangs
    z = np.sqrt(np.clip(1 - e * e - n * n, 0, 1))
    here = np.stack([e, n, z], -1)
    luck = np.random.default_rng(4)
    waves = []
    for size in (.42, .2, .1, .05, .025):               # soft spots of all sizes on the ball
        way = luck.normal(size=(22, 3)) / size
        waves.append(sum(np.cos(here @ v + luck.random() * 6.28) for v in way) / 5.5)
    rough = waves[0] * .42 + waves[1] * .40 + waves[2] * .34 + waves[3] * .24 + waves[4] * .14
    dark = np.zeros_like(far)
    for north, east, big, much, long in SEAS:
        a, b, s = np.radians(north), np.radians(east), np.sin(np.radians(big))
        at = np.array([np.cos(a) * np.sin(b), np.sin(a), np.cos(a) * np.cos(b)])
        to_e, to_n = np.array([np.cos(b), 0, -np.sin(b)]), np.array([-np.sin(a) * np.sin(b), np.cos(a), -np.sin(a) * np.cos(b)])
        d = np.hypot((here @ to_e) / long, here @ to_n) / s
        dark = np.maximum(dark, much * smooth(1.42, .62, d + .30 * rough) * (here @ at > 0))
    pale = 0
    for north, east, much in RAYS:
        a, b = np.radians(north), np.radians(east)
        at = np.array([np.cos(a) * np.sin(b), np.sin(a), np.cos(a) * np.cos(b)])
        away = np.arccos(np.clip(here @ at, -1, 1))
        round_ = np.arctan2(here @ np.cross(at, (0, 1, 0)), here @ np.cross(np.cross(at, (0, 1, 0)), at))
        pale = pale + much * (np.exp(-(away / .05) ** 2) + np.exp(-away / .30) * (.25 + 1.1 * noise(round_ * 5 + 40, 1, 7) ** 3 + .7 * noise(round_ * 17 + 90, 1, 8) ** 4))
    light = .47 - .15 * dark * (1 - .25 * waves[2]) + .10 * pale + .035 * rough + .02 * waves[4]
    light = light * (.62 + .38 * z ** .6) * (1.06 - .16 * (y - x * .4))
    colour = mix([(0, '#0f121b'), (.25, '#161b28'), (.5, '#222a3b'), (.8, '#354056')], light)
    h, w = far.shape
    two = lambda m: m.reshape(h // 2, 2, w // 2, 2, -1).mean((1, 3))
    save(np.dstack([two(colour) + (luck.random((h // 2, w // 2, 1)) - .5) * 2.4, two(np.clip((1 - far) * R * k + .5, 0, 1)) * 255]), 'dark-moon')


if __name__ == '__main__':
    corona()
    moon()
