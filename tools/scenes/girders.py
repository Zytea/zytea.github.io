"""The way from Now to the repos (tools/ends.mjs): their name as a frame of girders, high above the clouds, in the first light. It is still
   being built. The first letters have their skin already, the last ones are bare, and the last piece of the S hangs on a crane: it is a
   picture of its own, for the page lets it down while one scrolls. Far away is the station that the repos build.

    node tools/scenes/lists.mjs; python -I tools/scenes/girders.py [folder] [wide|tall] [pixels to a unit]

   writes girders.avif, girders-piece.avif (wide) or girders-tall.avif, girders-tall-piece.avif, and small ones of the first. The camera
   stands once more in tools/ends.mjs, for the things that the page adds.
"""
import json, sys
from multiprocessing import Pool
import numpy as np
from PIL import Image

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; KIND = sys.argv[2] if len(sys.argv) > 2 else 'wide'; S = float(sys.argv[3]) if len(sys.argv) > 3 else 2; FINE = int(sys.argv[4]) if len(sys.argv) > 4 else 3
K = S * FINE; TALL = KIND == 'tall'
# the picture, the eye (F: how strong the perspective is, HZ: the horizon), and how the row of letters stands: where it begins, and how much it goes away from us
W, H, F, CX, HZ, TURN, X0, EYE, Z0 = (800, 1240, 1000, 400, 690, np.radians(18.8), -11.3, 5.2, 33.3) if TALL else (1600, 860, 1500, 800, 300, np.radians(31.9), -12.75, 6.1, 27.8)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def smooth(p, q, x): t = np.clip((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
lin = lambda h: np.array([(lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)])
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
def hash1(*a): s = np.sin(sum(x * k for x, k in zip(a, (127.1, 311.7, 74.7)))) * 43758.5453; return s - np.floor(s)
c, s = np.cos(TURN), np.sin(TURN)
# u: along the row, v: up, w: out of the row towards us. x to the right, y up, z away from us
def at(u, v, w=0): return np.array([X0 + u * c + w * s, v - EYE, Z0 + u * s - w * c])

rods, sheets = [], []                                   # (a, b, radius, tone), (four corners, tone)
STEEL, THIN, SKIN, DECK, FAR, LAMP = .20, .15, .62, .46, .5, 9
def rod(a, b, r=.036, tone=THIN): rods.append((a, b, r, tone))
def boom(p, q, bays, chord=.06, thin=.03, tone=STEEL, sides=(0, 1, 2, 3)):
    """a girder with four edges from the square p (four corners) to the square q"""
    p, q = np.array(p), np.array(q); k = np.linspace(0, 1, bays + 1)[:, None, None]; f = p * (1 - k) + q * k
    for i in range(4): rod(p[i], q[i], chord, tone)
    for j in range(bays + 1):
        for i in range(4): rod(f[j, i], f[j, (i + 1) % 4], thin * 1.15)
        if j < bays:
            for i in sides: a, b = (i, (i + 1) % 4) if (j + i) % 2 else ((i + 1) % 4, i); rod(f[j, a], f[j + 1, b], thin)
def letters(name, u0, v0, skin, missing=(), only=None):
    word = json.load(open('.cache/girders.json'))[name]; D = .92; last = len(word['paths'])
    for n, P in enumerate(word['paths']):
        P = np.array(P, float); m = len(P) // 2; one, two = P[:m], P[m:][::-1]
        for i in range(m - 1):
            if (n - last, i) in missing or (only and (n - last, i) not in only): continue
            a0, a1, b0, b1 = one[i], one[i + 1], two[i], two[i + 1]; bays = max(1, round(np.linalg.norm((a1 + b1 - a0 - b0) / 2) / .84)); put = lambda q, w: at(u0 + q[0], v0 + 4 - q[1], w)
            boom([put(a0, 0), put(b0, 0), put(b0, -D), put(a0, -D)], [put(a1, 0), put(b1, 0), put(b1, -D), put(a1, -D)], bays, .07, .034, sides=(0, 2))
            for j in range(bays):
                x = (P[:, 0].mean() + (a0[0] + a1[0]) / 2) / 2
                if hash1(n, i, j) > skin(x): continue
                k0, k1 = j / bays, (j + 1) / bays; A0, A1, B0, B1 = a0 + (a1 - a0) * k0, a0 + (a1 - a0) * k1, b0 + (b1 - b0) * k0, b0 + (b1 - b0) * k1; tone = SKIN * (.86 + .28 * hash1(j + 3, n, i))
                sheets.append(([put(A0, .05), put(A1, .05), put(B1, .05), put(B0, .05)], tone)); sheets.append(([put(A0, .05), put(A1, .05), put(A1, -D), put(A0, -D)], tone)); sheets.append(([put(B0, .05), put(B1, .05), put(B1, -D), put(B0, -D)], tone))
square = lambda u, v, w, a, b: [at(u - a, v, w - b), at(u + a, v, w - b), at(u + a, v, w + b), at(u - a, v, w + b)]
def deck(v, lo, hi, lamps=4):
    """the beam under a row of letters, and beside it a way with a rail"""
    for a in range(lo, hi, 10): boom([at(a, v - .5, 0), at(a, v - .5, -.92), at(a, v - 1.5, -.92), at(a, v - 1.5, 0)], [at(a + 10, v - .5, 0), at(a + 10, v - .5, -.92), at(a + 10, v - 1.5, -.92), at(a + 10, v - 1.5, 0)], 10, .062, .032, sides=(1, 3))
    for a in range(lo, hi): sheets.append(([at(a, v - .52, .06), at(a + 1, v - .52, .06), at(a + 1, v - .52, 1.5), at(a, v - .52, 1.5)], DECK)); sheets.append(([at(a, v - .52, 1.5), at(a + 1, v - .52, 1.5), at(a + 1, v - .74, 1.5), at(a, v - .74, 1.5)], STEEL)); rod(at(a, v - .6, 1.5), at(a, v + .22, 1.5), .026)
    for z, r in ((.22, .03), (-.16, .018)): rod(at(lo, v + z, 1.5), at(hi, v + z, 1.5), r)
    for a in range(lo + 2, hi, lamps): rod(at(a, v + .3, 1.5), at(a, v + .3, 1.5), .075, LAMP); rod(at(a, v - 1.5, 0), at(a, v - .74, 1.45), .03)
def crane(u, w, foot, top, reach, nearer, back):
    """its mast, and its arm to the left, which comes nearer to us"""
    boom(square(u, foot, w, .55, .55), square(u, top + .8, w, .55, .55), round(top - foot), .06, .03)
    tip = lambda d, z, e: at(u + d, z, w - d * nearer + e)
    boom([tip(-.1, top, -.5), tip(-.1, top, .5), tip(-.1, top + 1, .1), tip(-.1, top + 1, -.1)], [tip(-reach, top, -.3), tip(-reach, top, .3), tip(-reach, top + .5, .1), tip(-reach, top + .5, -.1)], reach + 1, .045, .024)
    boom([tip(.1, top, -.5), tip(.1, top, .5), tip(.1, top + 1, .1), tip(.1, top + 1, -.1)], [tip(back, top, -.4), tip(back, top, .4), tip(back, top + .8, .1), tip(back, top + .8, -.1)], back, .045, .024)
    rod(at(u, top + 3, w), tip(-reach * .8, top + .55, 0), .02); rod(at(u, top + 3, w), tip(back * .95, top + .8, 0), .02); rod(at(u, top + 1, w), at(u, top + 3, w), .05)
    sheets.append(([tip(back - 1.8, top, .1), tip(back - .2, top, .1), tip(back - .2, top - 1.4, .1), tip(back - 1.8, top - 1.4, .1)], STEEL))
def wheel(x, y, size, near, built):
    """the station, seen from far away: x, y and size in units of the picture. near: the farther, the more of it the air swallows"""
    mid = np.array([(x - CX) / F * near, (HZ - y) / F * near, near]); R = size / F * near; e, r = np.radians(15) - np.arctan((HZ - y) / F), np.radians(-7); n = 26; T = .064; step = 2 * np.pi / n
    def on(t, rad, up=0):
        p = np.array([np.cos(t) * rad, -np.sin(t) * rad * np.sin(e) + up * np.cos(e), np.sin(t) * rad * np.cos(e) + up * np.sin(e)]); return mid + R * np.array([p[0] * np.cos(r) - p[1] * np.sin(r), p[0] * np.sin(r) + p[1] * np.cos(r), p[2]])
    tube = lambda t, q, k=T: on(t, 1 + k * np.cos(q), k * np.sin(q))
    for i in range(n):
        a = np.radians(168) + i * step
        if i < built:
            for m in range(6): rod(on(a + m * step / 6, 1), on(a + (m + 1) * step / 6, 1), T * R, FAR * (.96 + .3 * hash1(i, 2)))
            for t in (a, a + step):
                for k in range(16): rod(tube(t, k * np.pi / 8, T * 1.03), tube(t, (k + 1) * np.pi / 8, T * 1.03), .009 * R, .12)
            for m in range(5): t = a + step * (m + .7) / 6; rod(tube(t, 2.2), tube(t + .02, 2.2), .008 * R, .05)
        else:
            for k in range(6): q = k * np.pi / 3; rod(tube(a, q), tube(a + step, q), .0035 * R, FAR * .7)
            for m in (0, 1 / 3, 2 / 3):
                for k in range(12): t = a + m * step; rod(tube(t, k * np.pi / 6), tube(t, (k + 1) * np.pi / 6), .0042 * R, FAR * .7)
    for k in range(6): t = np.radians(-104) + k * np.pi / 3; rod(on(t, .07), on(t, .95), .011 * R, FAR * .8)
    rod(on(0, 0, -.13), on(0, 0, .1), .07 * R, FAR)
    rod(on(0, 0, .1), on(0, 0, .4), .012 * R, FAR * .8); rod(on(0, 0, -.2), on(0, 0, -.44), .012 * R, FAR * .8)
PIECE = {(-1, 4)}                                       # the last stroke of the S
def build(piece=False):
    rods.clear(); sheets.clear(); name, skin = ('POS', lambda x: .56 - x / 40) if TALL else ('REPOS', lambda x: 1.2 - x / 30)
    if piece: return letters(name, 0, 0, lambda x: 0, only=PIECE)
    letters(name, 0, 0, skin, PIECE); deck(0, -14 if TALL else -24, 46 if TALL else 76)
    if TALL:
        letters('RE', 1.5, 7.4, lambda x: 1.2 - x / 30); deck(7.4, -14, 46)
        for u in (-1.2, 8.7, 18.6, 28.5): boom(square(u, 5.9, -.46, .42, .42), square(u, -.5, -.46, .42, .42), 6, .06, .032)
        for u in (2, 13.5, 25): boom(square(u, -1.5, -.46, .7, .5), square(u, -17, -.46, 1.9, 1.7), 9, .07, .034)
        crane(30, -4, -16, 18.5, 12, .636, 3); wheel(292, 214, 168, 92, 11)
    else:
        for u in (4.5, 17, 29.5, 42, 54.5): boom(square(u, -1.5, -.46, .7, .5), square(u, -17, -.46, 1.9, 1.7), 9, .07, .034)
        crane(52, -5, -16, 11.4, 19, .368, 5); wheel(566, 214, 186, 92, 11)

# the Sun has just come up, beyond the right edge of the picture and a little before the letters: their faces are bright, their sides dark. GLOW: where the
# haze is lit by it (x, y, how far), --gx and --gy of .far-glow in site/css/ends.css are the same place
SUN, GLOW = (unit(np.array([.66, .28, -.52])), (850, 770, 350)) if TALL else (unit(np.array([.80, .24, -.22])), (1690, 430, 560))
LIGHT, LATE, HIGH, LOW, HAZE = lin('#f8eeea') * 3.4, lin('#ffdcb8') * 3.4, lin('#7f93b8') * .26, lin('#aebcd4') * .20, lin('#f4dccb'); AIR = [(-.2, '#5d6b85'), (.28, '#7c8aa3'), (.52, '#a3b0c4'), (.80, '#c6cfdb'), (1.2, '#ccd4df')]
def band(job):
    y0, y1, piece = job; build(piece); w = int(W * K); zb = np.full((y1 - y0, w), np.inf, 'f4'); nb = np.zeros((y1 - y0, w, 3), 'f4'); tone = np.zeros((y1 - y0, w), 'f4'); high = np.zeros((y1 - y0, w), 'f4')
    flat = lambda p: (np.array([CX + F * p[0] / p[2], HZ - F * p[1] / p[2]]) * K, p[2])
    for a, b, r, t in rods:
        if min(a[2], b[2]) < 6:                          # what is behind us
            if max(a[2], b[2]) < 6: continue
            if a[2] < 6: a = b + (a - b) * (b[2] - 6) / (b[2] - a[2])
            else: b = a + (b - a) * (a[2] - 6) / (a[2] - b[2])
        (pa, za), (pb, zb_) = flat(a), flat(b); ra, rb = max(r * F * K / za, .7), max(r * F * K / zb_, .7); R = max(ra, rb)
        x0, x1 = int(max(0, min(pa[0], pb[0]) - R)), int(min(w, max(pa[0], pb[0]) + R + 2)); v0, v1 = int(max(y0, min(pa[1], pb[1]) - R)), int(min(y1, max(pa[1], pb[1]) + R + 2))
        if x0 >= x1 or v0 >= v1: continue
        d = pb - pa; l2 = max(d @ d, 1e-6)
        # long rods in pieces, so that the boxes stay small
        parts = max(1, int(min(x1 - x0, v1 - v0) / 160)); 
        for part in range(parts):
            q0, q1 = pa + d * part / parts, pa + d * (part + 1) / parts; X0_, X1_ = int(max(0, min(q0[0], q1[0]) - R)), int(min(w, max(q0[0], q1[0]) + R + 2)); V0_, V1_ = int(max(y0, min(q0[1], q1[1]) - R)), int(min(y1, max(q0[1], q1[1]) + R + 2))
            if X0_ >= X1_ or V0_ >= V1_: continue
            y, x = np.mgrid[V0_:V1_, X0_:X1_]; px, py = x + .5 - pa[0], y + .5 - pa[1]; k = np.clip((px * d[0] + py * d[1]) / l2, 0, 1); ox, oy = px - k * d[0], py - k * d[1]; rr = ra + (rb - ra) * k; q = (ox * ox + oy * oy) / (rr * rr); inside = q < 1
            if not inside.any(): continue
            up = np.sqrt(np.maximum(1 - q, 0)); z = 1 / ((1 - k) / za + k / zb_) - up * r; sl = (slice(V0_ - y0, V1_ - y0), slice(X0_, X1_)); m = inside & (z < zb[sl])
            zb[sl][m] = z[m]; nb[sl][m] = np.stack([ox / rr, -oy / rr, -up], -1)[m]; tone[sl][m] = t; high[sl][m] = (a[1] + (b[1] - a[1]) * k)[m] + EYE
    for P, t in sheets:
        P = np.array(P); 
        if P[:, 2].min() < 6: continue
        q = np.array([flat(p)[0] for p in P]); n = unit(np.cross(P[1] - P[0], P[3] - P[0])); n = -n if n @ P.mean(0) > 0 else n
        x0, x1, v0, v1 = int(max(0, q[:, 0].min())), int(min(w, q[:, 0].max() + 2)), int(max(y0, q[:, 1].min())), int(min(y1, q[:, 1].max() + 2))
        if x0 >= x1 or v0 >= v1: continue
        y, x = np.mgrid[v0:v1, x0:x1]; x = x + .5; y = y + .5; e = []
        for i in range(4): a, b = q[i], q[(i + 1) % 4]; e.append(((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0])) / max(np.linalg.norm(b - a), 1e-6))
        e = np.stack(e); e = e if e.mean() > 0 else -e; edge = e.min(0); inside = edge > 0
        if not inside.any(): continue
        # the plane: n.p = h, along the ray p = z * (X, Y, 1)
        h = n @ P[0]; rx, ry = (x / K - CX) / F, (HZ - y / K) / F; den = n[0] * rx + n[1] * ry + n[2]; z = h / np.where(np.abs(den) < 1e-6, 1e-6, den); sl = (slice(v0 - y0, v1 - y0), slice(x0, x1)); m = inside & (z < zb[sl]) & (z > 0)
        near = F * K / z; line = np.clip(edge / near / .035, 0, 1)         # a joint at the border of each sheet
        zb[sl][m] = z[m]; nb[sl][m] = n; tone[sl][m] = (t * (.42 + .58 * line))[m]; high[sl][m] = (ry * z)[m] + EYE
    # light, warmer and stronger towards the Sun
    k = (np.arange(w) + .5) / w; ray = (LIGHT * (1 - k)[:, None] + LATE * k[:, None])[None]; hit = np.isfinite(zb); n = nb; dif = np.clip(n @ SUN, 0, 1); up = n[..., 1]; lamp = tone > 1
    col = tone[..., None] * (ray * dif[..., None] * .62 + HIGH * (.5 + .5 * up)[..., None] + LOW * (.5 - .5 * up)[..., None]) * (.82 + .40 * k)[None, :, None] * (.80 + .20 * smooth(-1.2, 4.6, high))[..., None] * lin('#c9d4e8') / lin('#c9d4e8').max()
    v = np.zeros_like(n); v[..., 2] = 1; half = unit(SUN - np.array([0, 0, 1.])); col += (np.clip(n @ half, 0, 1) ** 26 * .55)[..., None] * LIGHT * .3
    col = np.where(lamp[..., None], lin('#ffe6b8') * 1.5, col); z = np.where(hit, zb, 1e3); far = (1 - np.exp(-np.maximum(z - 25, 0) / 62))[..., None]; low = smooth(-2, -10, high)[..., None] * .85
    rows = (np.arange(y0, y1) + .5) / K / H; ks = [k for k, _ in AIR]; cs = np.array([lin(q) for _, q in AIR]); air = np.stack([np.interp(rows, ks, cs[:, i]) for i in range(3)], -1)[:, None, :]
    g = (.86 * np.exp(-(((np.arange(w) + .5) / K - GLOW[0]) ** 2 + ((np.arange(y0, y1) + .5) / K - GLOW[1])[:, None] ** 2) / GLOW[2] ** 2))[..., None]; air = air * (1 - g) + HAZE * g
    col = col * (1 - far) + air * far; col = col * (1 - low) + air * low; a = hit * (1 - smooth(-4, -12.5, high))
    f = FINE; hh, ww = (y1 - y0) // f, w // f; a4 = a[:hh * f, :ww * f].reshape(hh, f, ww, f).mean((1, 3)); c4 = (np.clip(col, 0, 1.2) * a[..., None])[:hh * f, :ww * f].reshape(hh, f, ww, f, 3).mean((1, 3)) / np.maximum(a4, 1e-4)[..., None]
    return y0, c4.astype('f4'), a4.astype('f4')

def picture(piece):
    h = int(H * S); n = 28
    with Pool(7) as pool: parts = sorted(pool.imap_unordered(band, [(i * h // n * FINE, (i + 1) * h // n * FINE, piece) for i in range(n)]), key=lambda q: q[0])
    c4, a4 = np.concatenate([p[1] for p in parts]), np.concatenate([p[2] for p in parts]); c4 = srgb(c4) + (np.random.default_rng(3).random(c4.shape[:2] + (1,)) - .5) / 255 * 2
    return Image.fromarray((np.clip(np.dstack([c4, a4]), 0, 1) * 255 + .5).astype('uint8'), 'RGBA')
if __name__ == '__main__':
    name = 'girders' + ('-tall' if TALL else ''); pic = picture(False); one = picture(True); box = one.getbbox(); u = S * 2; box = [int(np.floor(box[0] / u) * u), int(np.floor(box[1] / u) * u), int(np.ceil(box[2] / u) * u), int(np.ceil(box[3] / u) * u)]
    pic.save(f'{OUT}/{name}.avif', quality=50, speed=4); pic.resize((pic.width // 2, pic.height // 2), Image.LANCZOS).save(f'{OUT}/{name}-small.avif', quality=50, speed=4); one.crop(box).save(f'{OUT}/{name}-piece.avif', quality=62, speed=4)
    print(name, 'the piece stands at', [round(v / S, 1) for v in (box[0], box[1], box[2] - box[0], box[3] - box[1])])
    if len(sys.argv) > 5:                                # a look at it, before a sky
        g = (np.arange(pic.height) + .5) / pic.height; ks = [0, .3, .55, .8, 1]; cs = np.array([[0x3a, 0x46, 0x5c], [0x5e, 0x6c, 0x86], [0x8f, 0x9d, 0xb4], [0xbf, 0xc9, 0xd7], [0xcd, 0xd5, 0xe0]])
        bg = Image.fromarray(np.repeat(np.stack([np.interp(g, ks, cs[:, i]) for i in range(3)], -1)[:, None, :], pic.width, 1).astype('uint8')).convert('RGBA'); bg.alpha_composite(pic); bg.alpha_composite(one) if 'piece' in sys.argv[5] else None; bg.convert('RGB').save(sys.argv[5])
