"""The balls in the sky of the Atlas: python tools/scenes/globes.py

Jupiter as pale as the Moon by day and its moon Europa, both for the sky of the painting by the sea; and Luyten's Star with the planet to which the music
flies. Each is a ball on which something is written at every place, seen from far away and lit from one side. It needs Python with NumPy, and Pillow to save
the pictures, and takes a few seconds.

    python tools/scenes/globes.py                  all of them into site/img
    python tools/scenes/globes.py folder           into that folder, for trying things out"""
import os
import sys

import numpy as np
from PIL import Image

TO = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'site', 'img')
INTO = sys.argv[1] if len(sys.argv) > 1 else TO
LATTICE = (np.random.default_rng(1610).random((512, 512)) * 2 - 1).astype(np.float32)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def noise(u, v, seed=0):
    """soft chance on a plane, -1 to 1; the plane begins anew after 512"""
    u, v = u + seed * 37.7, v + seed * 71.3
    i, j = np.floor(u).astype(int), np.floor(v).astype(int)
    f, g = u - i, v - j
    f, g = f * f * (3 - 2 * f), g * g * (3 - 2 * g)
    at = lambda a, b: LATTICE[a & 511, b & 511]
    return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g


def mix(stops, t):
    """colours along a scale: [(place, colour), ...]"""
    at = [p for p, _ in stops]
    return np.stack([np.interp(t, at, [int(c[k:k + 2], 16) for _, c in stops]) for k in (1, 3, 5)], -1)


def ball(wide, rim=0.):
    """a square picture of a ball, `wide` pixels: x to the right and y up from the middle, 1 at its edge; how far each place lies towards us; how much of it is covered. rim: room round it"""
    n = wide * 3
    x, y = np.meshgrid((np.arange(n) + .5) / n * 2 - 1, 1 - (np.arange(n) + .5) / n * 2)
    x, y = x * (1 + rim), y * (1 + rim)
    r = np.hypot(x, y)
    return x, y, np.sqrt(np.clip(1 - r * r, 0, 1)), np.clip((1 - r) * n / 2 / (1 + rim) + .5, 0, 1)


def save(colour, cover, name, small=.5):
    h, w = colour.shape[0] // 3, colour.shape[1] // 3
    three = lambda m: m.reshape(h, 3, w, 3, -1).mean((1, 3))
    a = three(cover[..., None])
    c = three(colour * cover[..., None]) / np.maximum(a, 1e-3) if a.min() < 1 else three(colour)
    p = Image.fromarray(np.clip(np.dstack([c, a * 255]) + np.random.default_rng(2).random((h, w, 1)) - .5, 0, 255).round().astype(np.uint8), 'RGBA')
    p = p if a.min() < 1 else p.convert('RGB')
    for name, much in ((name, 1), (name + '-small', small)):
        q = p if much == 1 else p.resize((round(w * much), round(h * much)), Image.LANCZOS)
        file = os.path.join(INTO, name + '.avif')
        q.save(file, quality=62, speed=4)
        print(f'{name}: {q.width} x {q.height}, {os.path.getsize(file) / 1024:.0f} KB', flush=True)


def turned(x, y, z, lean, tip):
    """the places on the ball as its own north sees them: it leans to the left and tips towards us, in degrees"""
    c, s, d, t = np.cos(np.radians(lean)), np.sin(np.radians(lean)), np.cos(np.radians(tip)), np.sin(np.radians(tip))
    x, y = x * c + y * s, -x * s + y * c
    return x, y * d + z * t, -y * t + z * d


# ---------- Jupiter by day: one sees of it only what the Sun lights, whiter than the sky where it has clouds and hardly darker where it has belts. BELTS: how dark it is
# at which latitude
BELTS = [(78, .52), (66, .40), (58, .55), (50, .34), (44, .52), (38, .22), (30, .12), (24.5, .30), (19, .86), (13, .98), (8.5, .74), (6, .18), (1, .08), (-3, .16), (-6.5, .30), (-9.5, .80), (-14, .92), (-18.5, .72), (-21.5, .30), (-27, .16),
         (-33, .40), (-38, .30), (-44, .52), (-52, .40), (-60, .54), (-70, .46), (-80, .56)]


def jupiter():
    x, y, z, cover = ball(800)
    e, n, o = turned(x, y, z, -24, -19)
    lat, lon = np.degrees(np.arcsin(np.clip(n, -1, 1))), np.degrees(np.arctan2(e, o))
    # the Great Red Spot: round it all that the wind carries is wound up
    u, v = (lon + 31) / 11.5, (lat + 21) / 6.2
    d = np.hypot(u, v)
    inside = np.exp(-d ** 3.2)
    turn = 5.2 * np.exp(-d * d * .75)
    lon2, lat2 = lon + 11.5 * (u * (np.cos(turn) - 1) - v * np.sin(turn)), lat + 6.2 * (v * (np.cos(turn) - 1) + u * np.sin(turn))
    # the wind blows along the belts, to the east in one and to the west in the next: at their edges it makes curls
    shear = np.sin(np.radians(lat2) * 22)
    a = noise(lon2 / 9 + shear * 1.2, lat2 / 3.2, 1) + .5 * noise(lon2 / 4 - shear, lat2 / 1.5, 2)
    b = noise(lon2 / 16 + 1.3 * a, lat2 / 2.0 + .7 * a, 3) + .55 * noise(lon2 / 6 + 1.6 * a, lat2 / .9 + a, 4) + .30 * noise(lon2 / 2.6 + 2 * a, lat2 / .45, 5)
    at = lat2 + 1.35 * a * smooth(75, 30, np.abs(lat2)) + .9 * b
    belts = np.interp(-at, [-l for l, _ in BELTS], [m for _, m in BELTS])
    tone = belts * (.86 + .22 * b) + .10 * b
    hollow = np.exp(-((d - 1.35) / .33) ** 2)           # the pale bay round the spot
    tone = tone * (1 - .62 * hollow) + .03
    tone = np.clip(tone * (1 - inside) + inside * (.60 + .16 * b + .12 * np.exp(-((d - .72) / .2) ** 2)), 0, 1)
    warm = np.clip(.30 * belts + .85 * inside, 0, 1)
    own = mix([(0, '#fbfcfb'), (.35, '#e6eef0'), (.7, '#b9cdd6'), (1, '#9db5c1')], tone) * (1 - warm[..., None]) + mix([(0, '#fdfbf8'), (.5, '#dcd9d8'), (1, '#b7b1b3')], tone) * warm[..., None]
    # its light comes from the upper left, as in the painting; on the other side it goes into the sky, and so does the whole of its edge, a little
    day = smooth(-.30, .66, x * -.50 + y * .58 + z * .64)
    save(own * (.93 + .07 * day[..., None]), cover * day * (.30 + .60 * smooth(1.0, .90, np.hypot(x, y))), 'jupiter')


# ---------- Europa: ice, and in it cracks that are longer than the Atlantic and as fine as a hair. n: the axis of the circle of which a crack is a part, k: how far that runs
# from the middle, much: how well one sees it
CRACKS = [((.80, .52, .30), .30, .60), ((.84, .44, .32), .36, .42), ((-.34, .90, .28), -.22, .55), ((.50, .80, -.33), .05, .34), ((-.80, .50, .33), .42, .40)]


def ice():
    x, y, z, cover = ball(264)
    p = np.stack([x, y, z], -1)
    rough = noise(x * 5 + 3 * z, y * 5, 6) + .6 * noise(x * 11, y * 11 + 4 * z, 7) + .4 * noise(x * 23, y * 23, 8)
    colour = mix([(0, '#e3e6e6'), (.5, '#f3f3f0'), (1, '#fefefc')], .55 + .30 * rough)
    for n, k, much in CRACKS:
        n = np.array(n) / np.linalg.norm(n)
        off = p @ n - k + .02 * noise(x * 3, y * 3, 9 + k * 10) + .006 * noise(x * 14, y * 14, 5)
        line = np.exp(-(off / .0085) ** 2) * much * (.7 + .4 * rough) * smooth(.12, .5, z)
        colour = colour + (np.array([158, 132, 122]) - colour) * np.clip(line, 0, 1)[..., None]
    day = x * -.60 + y * .56 + z * .57
    much = smooth(-.16, .74, day)
    colour = colour * (.84 + .16 * much[..., None]) * (np.array([.88, .95, 1]) + (np.array([1, 1, 1]) - np.array([.88, .95, 1])) * much[..., None])
    save(colour, cover * (.06 + .94 * much), 'europa-moon')


# ---------- a small red star, so near that one sees it as a ball: in haze, with a few cooler spots
def star():
    rim = .62
    x, y, z, cover = ball(460, rim)
    r = np.hypot(x, y)
    grain = noise(x * 9 + 2 * z, y * 9, 10) * .5 + noise(x * 21, y * 21 + 3 * z, 11) * .35 + noise(x * 44, y * 44, 12) * .25
    spots = 0
    for sx, sy, big in ((-.34, -.28, .13), (-.18, -.40, .07), (.30, .22, .09), (.05, -.62, .06)):
        spots = np.maximum(spots, smooth(1.25, .55, np.hypot((x - sx) / big, (y - sy) / big / .7) + .35 * grain))
    colour = mix([(0, '#eebfae'), (.3, '#f2cdbf'), (.7, '#f9e4da'), (1, '#fff5ef')], z ** .75 * .95 + .07 * grain - .17 * spots)
    # its edge is lost in the haze, and the haze is brightest close to it
    much = .90 * smooth(1.05, .90, r) + (1 - .90 * smooth(1.05, .90, r)) * (.74 * np.exp(-np.maximum(r - .94, 0) / .20) * smooth(1 + rim, 1.0, r))
    colour = colour + (mix([(.9, '#f6dbd0'), (1 + rim, '#e6d0cc')], r) - colour) * smooth(.93, 1.02, r)[..., None]
    save(colour, much, 'luyten')


# ---------- its planet, a little larger than the Earth: a crescent, with clouds
def planet():
    x, y, z, cover = ball(120)
    e, n, o = turned(x, y, z, 18, 0)
    clouds = smooth(-.1, .7, noise(e * 3 + n * n * 5, n * 7, 13) + .5 * noise(e * 8, n * 15, 14))
    day = smooth(-.05, .30, x * .76 + y * .56 - z * .36)[..., None]
    colour = mix([(0, '#e8eef2'), (1, '#ffffff')], clouds) * day + mix([(0, '#66768b'), (1, '#74839a')], clouds) * (1 - day)
    save(colour, cover * (.58 + .42 * day[..., 0]), 'gj273b')


if __name__ == '__main__':
    for what in (jupiter, ice, star, planet):
        what()
