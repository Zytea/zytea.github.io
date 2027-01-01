"""The hull of the station that the repos are building, seen from close by, for the way from one repo to the next (tools/ends.mjs). It is the
   ring of the wheel on the wall (tools/wheel.mjs), a tube bent to a circle, with a round window in one of its modules. What one sees through
   the window is left open: there the cover of the next repo shines. On the far side the ring is not closed yet, only its ribs stand. The same
   hull is lit three times, by a morning, an evening and a night.

    python -I tools/scenes/hull.py         writes site/img/hull-day.avif, hull-evening.avif, hull-night.avif and the small ones
"""
import sys
from multiprocessing import Pool
import numpy as np
from PIL import Image
from scipy.ndimage import minimum_filter, zoom

OUT = sys.argv[1] if len(sys.argv) > 1 else 'site/img'; S = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5; FINE = int(sys.argv[3]) if len(sys.argv) > 3 else 2
W, H = 1600, 860                                        # the units of the picture; the camera is the same in tools/aboard.mjs
T, D, E, F, ROLL, MX, MY = .094, .4, np.radians(21), 1030, np.radians(-5), 880, 424
STEP = 2 * np.pi / 26; AT = np.radians(8.6); BUILT = np.radians(76)          # a full turn has 26 modules; where the round window is; so far to both sides it is built
C = np.array([0, -1 - D * np.cos(E), D * np.sin(E)]); FW = np.array([0, np.cos(E), -np.sin(E)]); UP = np.array([0, np.sin(E), np.cos(E)]); RT = np.array([1., 0, 0])
def smooth(p, q, x): t = np.clip((x - p) / (q - p), 0, 1); return t * t * (3 - 2 * t)
unsrgb = lambda c: np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
lin = lambda h: unsrgb(np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]))
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def hash2(*a): s = np.sin(sum(np.asarray(x, float) * k for x, k in zip(a, (127.1, 311.7, 74.7, 53.3)))) * 43758.5453; return s - np.floor(s)
def box(*d): d = np.stack(d, -1); return np.minimum(d.max(-1), 0) + np.linalg.norm(np.maximum(d, 0), axis=-1)

# the round window: a short tube that stands on the hull, where the hull is turned to the eye
A0 = np.array([np.sin(AT), -np.cos(AT), 0]); along = np.array([np.cos(AT), np.sin(AT), 0]); N0 = unit(C - A0); N0 = unit(N0 - along * (N0 @ along)); P0 = A0 + N0 * T
U0 = along; V0 = np.cross(U0, N0); V0 = V0 * np.sign(V0[2]); RI, RO, TOP, DEEP = .0535, .0635, .0055, -.012

angle = lambda p: np.arctan2(p[..., 0], -p[..., 1])     # along the ring: 0 is nearest to us, to the right it grows
def edge(t): return np.abs(((t - AT) / STEP) % 1 - .5) * -STEP + STEP / 2                                            # how far it is to the next joint of two modules
def tube(p):
    r = np.hypot(p[..., 0], p[..., 1]) - 1; e = edge(angle(p)); up = .024 * smooth(.0066, .0056, e) - .012 * smooth(.0098, .009, e) * smooth(.0056, .0066, e)
    return np.hypot(r, p[..., 2]) - T * (1 + up)
def port(p):
    q = p - P0; h = q @ N0; s = np.sqrt(np.maximum((q * q).sum(-1) - h * h, 0)); return box(np.abs(s - (RI + RO) / 2) - (RO - RI) / 2 + .0014, np.abs(h - (TOP - .022)) - .022 + .0014) - .0014
def hole(p): q = p - P0; h = q @ N0; return RI - np.sqrt(np.maximum((q * q).sum(-1) - h * h, 0))
def ribs(p):
    r = np.hypot(p[..., 0], p[..., 1]) - 1; t = angle(p); a = np.abs(np.hypot(r, p[..., 2]) - T * .97); third = STEP / 3; k = np.abs(((t - AT) / third) % 1 - .5) * -third + third / 2; ph = np.arctan2(p[..., 2], r); j = np.abs((ph / (np.pi / 5)) % 1 - .5) * -np.pi / 5 + np.pi / 10
    return np.minimum(np.hypot(a, k) - .0042, np.hypot(a, j * T) - .0026)
def hub(p):
    r = np.hypot(p[..., 0], p[..., 1]); z = p[..., 2]
    return np.minimum(np.minimum(box(r - .13, np.abs(z + .01) - .07), box(r - .02, np.abs(z - .1) - .26)), np.linalg.norm(p - np.array([0, 0, .2]), axis=-1) - .055)
SPOKES = np.radians([-62, -2, 58])
def spokes(p):
    out = np.full(p.shape[:-1], 9.)
    for a in SPOKES: d = np.array([np.sin(a), -np.cos(a), 0]); u = np.clip(p @ d, .1, .95); out = np.minimum(out, np.linalg.norm(p - d * u[..., None], axis=-1) - .016)
    return out
# masts on the hull: where they stand along the ring, how high they are
MASTS = [(np.radians(-9.2), .070), (np.radians(-10.6), .043), (np.radians(17.6), .058)]
def masts(p):
    out = np.full(p.shape[:-1], 9.)
    for a, l in MASTS:
        b = np.array([np.sin(a), -np.cos(a), T * .98]); q = p - b; u = np.clip(q[..., 2], 0, l); w = .0011 - .0006 * u / l
        out = np.minimum(out, np.linalg.norm(np.stack([q[..., 0], q[..., 1], q[..., 2] - u], -1), axis=-1) - w)
        for k, half in ((.62, .009), (.78, .006), (.93, .0035)): g = np.array([np.cos(a), np.sin(a), 0]); v = np.clip(q @ g, -half, half); out = np.minimum(out, np.linalg.norm(q - g * v[..., None] - np.array([0, 0, l * k]), axis=-1) - .0005)
        out = np.minimum(out, box(np.hypot(q[..., 0], q[..., 1]) - .004, np.abs(q[..., 2]) - .004))
    return out
def scene(p):
    n = p.shape[:-1]; out = np.full(n + (6,), 9.); t = np.abs(angle(p)); a = np.maximum(tube(p), (t - BUILT) * np.maximum(np.hypot(p[..., 0], p[..., 1]), .2)); near = p[..., 1] < -.55
    a = np.where((p - P0) @ N0 > -.05, np.maximum(a, hole(p)), a); out[..., 0] = a
    if near.any(): out[near, 1] = port(p[near]); out[near, 4] = masts(p[near])
    m = ~near
    if m.any(): out[m, 2] = hub(p[m]); out[m, 5] = np.maximum(ribs(p[m]), (BUILT - t[m]) * .5)
    out[..., 3] = spokes(p)
    return out
FIELDS = [tube, port, hub, spokes, masts, ribs]
def rays(x, y, K):
    x = (x + .5) / K - MX; y = MY - (y + .5) / K; c, s = np.cos(ROLL), np.sin(ROLL); a, b = x * c - y * s, x * s + y * c             # the camera is turned a little
    return unit(a[..., None] * RT + b[..., None] * UP + F * FW)
def march(n, t, K, steps, stop):
    kind = np.full(len(n), -1); close = np.full(len(n), 99.); live = np.flatnonzero(t < stop)
    for i in range(steps):
        if not len(live): break
        q = scene(C + n[live] * t[live, None]); m = q.min(-1); foot = t[live] / F / K; close[live] = np.minimum(close[live], m / foot); hit = m < foot * .3; kind[live[hit]] = q[hit].argmin(-1); t[live] += np.where(hit, 0, m * .93); live = live[~hit & (t[live] < stop)]
    return t, kind, close

COARSE = 4
def rough(job):
    y0, y1, w, K = job; y, x = np.mgrid[y0:y1, 0:w].astype(float); n = rays(x, y, K).reshape(-1, 3); t, kind, close = march(n, np.full(len(n), .02), K, 160, 3.4)
    return y0, np.where(kind >= 0, t, np.where(close < 3, t, 99.)).reshape(y.shape).astype('f4'), np.where(kind >= 0, 0, close).reshape(y.shape).astype('f4')
def tile(job):
    y0, y1, w, K, start = job; y, x = np.mgrid[y0:y1, 0:w].astype(float); n = rays(x, y, K).reshape(-1, 3); t, kind, close = march(n, start.reshape(-1).astype(float), K, 60, 3.4)
    p = C + n * t[:, None]; e = .0003; g = np.zeros_like(p); on = kind >= 0
    for j, f in enumerate(FIELDS):
        m = kind == j
        if m.any(): g[m] = unit(np.stack([f(p[m] + v) - f(p[m] - v) for v in np.eye(3) * e], -1))
    q = C - P0; tg = (DEEP - q @ N0) / (n @ N0); glass = (np.linalg.norm(C + n * tg[:, None] - P0 - N0 * DEEP, axis=-1) < RI) & (tg < np.where(on, t, 99))
    out = []; f = FINE; h = y1 - y0
    for L in LIGHTS.values():
        c, a = shade(p, n, g, t, kind, glass, L, K); c = np.clip(c, 0, 1.3).reshape(h, w, 3); a = np.clip(a, 0, 1).reshape(h, w); A = a.reshape(h // f, f, w // f, f).mean((1, 3))
        out.append((((c * a[..., None]).reshape(h // f, f, w // f, f, 3).mean((1, 3)) / np.maximum(A, 1e-4)[..., None]).astype('f4'), A.astype('f4')))
    return y0, out

def shade(p, v, n, t, kind, glass, L, K):
    th = angle(p); r = np.hypot(p[:, 0], p[:, 1]) - 1; ph = np.arctan2(p[:, 2], r); foot = t / F / K; hull = kind == 0
    eye = np.degrees(np.arctan2(C[2], np.hypot(C[0], C[1]) - 1)); lat = np.degrees(ph) - eye                          # height on the hull in degrees, 0 is turned to the eye
    m = (th - AT) / STEP + .5; mod = np.floor(m); u = m - mod; ring = edge(th); col = ring < .0062                   # which module, and where in it
    line = lambda d, w: np.clip(.5 + (w - np.abs(d)) / np.maximum(foot, 1e-6), 0, 1); spot = lambda d, w: np.clip(.5 + (w - d) / foot, 0, 1)
    albedo = np.full(len(p), .82); shine = np.full(len(p), .24); per = np.pi / 180 * T; body = ring > .012
    streak = sum(w * np.sin(th * a + ph * b + c) for w, a, b, c in ((.5, 9, 3.1, .4), (.3, 21, -5.3, 2), (.2, 43, 8.2, 4)))
    # plates in rows round the tube, their joints set off from row to row, some of them halved, some with a lid
    rowh = 20.; row = np.floor((lat + 10) / rowh); at = lat + 10 - row * rowh; dr = np.minimum(at, rowh - at) * per; cols = np.where(hash2(mod, row, 3) > .5, 3., 4.); cu = u * cols + np.floor(hash2(row, mod * 0 + 5) * 3) / 12; ci = np.floor(cu); f = cu - ci; dc = np.minimum(f, 1 - f) / cols * STEP
    albedo += (hash2(mod, row, ci) - .5) * .05 - .09 * (hash2(ci, mod, row) > .94) + .035 * (hash2(row, ci, mod) > .88); shine += (hash2(ci + 9, row, mod) - .5) * .16
    seam = np.maximum(.52 * line(dr, .00024), .46 * line(dc, .00022)); lip = .45 * line(dr - .0006, .00028)
    seam = np.maximum(seam, .26 * line(at * per - rowh / 2 * per, .00018) * (hash2(mod, row, ci, 7) > .62))
    ox = (f - .5) / cols * STEP; oy = (at - rowh / 2) * per; pick = hash2(mod, row, ci, 11); lid = np.maximum(np.abs(ox) - .0088, np.abs(oy) - .0046); seam = np.maximum(seam, .6 * line(lid, .0002) * (pick > .74)); albedo -= .05 * (lid < 0) * (pick > .87)
    for sx in (-1, 1): seam = np.maximum(seam, .7 * spot(np.hypot(ox - sx * .0074, oy), .00042) * (pick > .74))
    # rivets beside the joints
    ang = np.degrees(ph) / 2.2; seam = np.maximum(seam, .5 * spot(np.hypot(ring - .0136, (ang - np.round(ang)) * 2.2 * per), .00036)); seam = np.maximum(seam, .4 * line(ring - .0158, .0002))
    # a dark band, and rows of small windows in it and elsewhere
    band = smooth(foot / per, -foot / per, np.abs(lat - 50) - 3.6); albedo = albedo * (1 - band) + .36 * band
    glow = np.zeros(len(p)); dark = np.zeros(len(p))
    for w0, size, every, share in ((50, .0015, .0058, .75), (-47, .0019, .0088, .6), (64, .0011, .0046, .5), (-61, .0013, .0052, .5)):
        wy = (lat - w0) * per; k = np.floor(th / every); wx = (th / every - k - .5) * every; inside = spot(np.hypot(np.maximum(np.abs(wx) - size * .75, 0), np.maximum(np.abs(wy) - size * .25, 0)), size * .55) * (ring > .02) * (hash2(np.floor(k / 5), w0) < .8); lit = hash2(k, w0) < share * L['lit']
        glow = np.maximum(glow, inside * lit * (.6 + .4 * hash2(k, 3))); dark = np.maximum(dark, inside * ~lit)
    # rails to hold on to, with their posts and their shadow
    for w0 in (34, -33):
        dy = (lat - w0) * per; free = ring > .018; lip = np.maximum(lip, .85 * line(dy, .0005) * free); seam = np.maximum(seam, .42 * smooth(.0036, .0005, -dy) * (dy < -.0004) * free); post = np.abs(((u * 9) % 1) - .5) / 9 * STEP; seam = np.maximum(seam, .75 * spot(post, .0004) * (np.abs(dy + .0009) < .0012) * free)
    seam = np.where(col, .5 * line(ring - .0034, .00022), np.where(body, seam, .5 * smooth(.0108, .0066, ring))); lip, glow, dark, band = (np.where(body, z, 0) for z in (lip, glow, dark, band)); albedo = np.where(col, .84, albedo)
    # the short tube of the window: bolts on its face
    q = p - P0; hh = q @ N0; s = np.sqrt(np.maximum((q * q).sum(-1) - hh * hh, 0)); a = np.arctan2(q @ V0, q @ U0); isport = kind == 1; face = isport & (hh > TOP - .0008); k = 36
    bolt = np.hypot(s - (RI + RO) / 2, ((a / (2 * np.pi) * k) % 1 - .5) * 2 * np.pi / k * (RI + RO) / 2); albedo = np.where(isport, .88, albedo); seam = np.where(isport, np.maximum(.62 * spot(bolt, .0006), .4 * line(s - RI - .0021, .00018)) * face, seam)
    for j, tone in ((2, .62), (3, .66), (4, .5), (5, .56)): albedo = np.where(kind == j, tone, albedo)
    seam, lip, glow, dark = (np.where(hull | (isport if i == 0 else False), z, 0) for i, z in enumerate((seam, lip, glow, dark)))
    # darker where parts meet: beside a joint, round the window, inside of its tube
    ao = np.where(hull, (1 - .22 * smooth(.024, .009, ring) * (~col)) * (1 - .5 * smooth(RO + .017, RO, s) * (hh > -.05)), np.where(kind >= 2, .8, 1)); inner = isport & (s < RI + .001) & (hh < TOP - .001); ao = np.where(inner, .34 + .56 * smooth(-.016, TOP, hh), ao)
    # the light: the Sun (or the Moon), the sky above, the clouds below, and a second light that only grazes
    sun = np.clip((n @ L['at'] + L['wrap']) / (1 + L['wrap']), 0, 1) ** L['power']; up = n[:, 2]; hv = unit(L['at'] - v); spec = np.clip((n * hv).sum(-1), 0, 1) ** 40 * shine; graze = np.clip(1 + (n * v).sum(-1), 0, 1); refl = v - 2 * (v * n).sum(-1)[:, None] * n
    # the window's tube throws a shadow on the hull
    qs = q + L['at'] * (TOP - hh)[:, None] / max(L['at'] @ N0, .25); ss = np.sqrt(np.maximum((qs * qs).sum(-1) - (qs @ N0) ** 2, 0)); sun = sun * np.where(hull & (hh < TOP) & (hh > -.03), 1 - .55 * smooth(RO + .0035, RO - .0025, ss), 1)
    light = L['sun'] * sun[:, None] + L['high'] * smooth(-.9, 1, up)[:, None] + L['low'] * smooth(.75, -1, up)[:, None]
    c = albedo[:, None] * PAINT * light * (ao * np.where(hull, 1 + .07 * streak, 1))[:, None]; c = c * (1 - .66 * seam)[:, None] + (lip * .2)[:, None] * light; c += spec[:, None] * L['sun'] * 1.2
    e = smooth(-.25, .7, refl[:, 2])[:, None]; back = graze ** 3.4; c = c * (1 - .4 * back)[:, None] + (L['high'] * e + L['low'] * (1 - e)) * (.55 * back)[:, None]; c = c + (np.clip(n @ L['edge_at'], 0, 1) ** 2 * graze ** 1.3)[:, None] * L['edge'] * np.where(inner, .25, 1)[:, None]
    c = c * (1 - dark * .6)[:, None] + (dark * .4)[:, None] * L['high'] * .3; c = c * (1 - glow)[:, None] + glow[:, None] * L['lamp']
    # haze: what is farther away is paler
    far = 1 - np.exp(-np.maximum(t - .36, 0) * L['thick']); c = c * (1 - far)[:, None] + L['haze'] * far[:, None]
    alpha = (kind >= 0) * np.where(kind == 5, .74 * smooth(3.2, 1.2, t) + .1, 1.)
    # the glass: the shadow of its rim, and a soft gleam. Everything else in it is open
    q = C - P0; tg = (DEEP - q @ N0) / (v @ N0); pg = C + v * tg[:, None] - P0; gx, gy = pg @ U0 / RI, pg @ V0 / RI; bar = gx * .8 + gy * .6
    shadow = smooth(.7, 1.04, np.hypot(gx - .12 * L['side'], gy + .17)) * .66; gleam = (smooth(.05, 0, np.abs(bar - .5)) * .13 + smooth(.13, 0, np.abs(bar - .27)) * .08) * smooth(1., .75, np.hypot(gx, gy)); al = shadow + gleam * (1 - shadow)
    co = ((gleam * (1 - shadow))[:, None] + shadow[:, None] * L['deep']) / np.maximum(al, 1e-4)[:, None]
    return np.where(glass[:, None], co, c), np.where(glass, al, alpha)

PAINT = lin('#fcfcfd') / lin('#fcfcfd').max()
L = lambda *v: unit(np.array(v, float))
LIGHTS = {
    'day': dict(at=L(-.46, -.16, .87), wrap=.08, power=1.05, sun=lin('#fff6ec') * .92, high=lin('#a4b6d4') * .36, low=lin('#8b9dbe') * .34, edge=lin('#fffaf4') * .36, edge_at=L(.3, .3, .9), lamp=lin('#ffe3b0') * 1.1, lit=.45, haze=lin('#d3dbe7'), thick=.95, deep=lin('#1d2638'), side=-1),
    'evening': dict(at=L(.74, .42, .52), wrap=0, power=1.9, sun=lin('#ffb389') * 1.05, high=lin('#8299c2') * .30, low=lin('#5f7093') * .25, edge=lin('#ffc496') * 1.1, edge_at=L(.5, .5, .7), lamp=lin('#ffd9a0') * 1.15, lit=.95, haze=lin('#6b7890'), thick=.9, deep=lin('#141a28'), side=1),
    'night': dict(at=L(-.5, -.12, .86), wrap=.06, power=1.2, sun=lin('#cfdef8') * .29, high=lin('#4f658c') * .18, low=lin('#3b4964') * .16, edge=lin('#dfeaff') * .36, edge_at=L(-.2, .35, .9), lamp=lin('#ffd596') * 1.15, lit=1, haze=lin('#303c53'), thick=.9, deep=lin('#0b0f18'), side=-1),
}

if __name__ == '__main__':
    K = S * FINE; w, h = int(W * K), int(H * K); n = 7; k = K / COARSE; cw, ch = w // COARSE, h // COARSE
    with Pool(n) as pool:
        got = sorted(pool.imap_unordered(rough, [(i * ch // 40, (i + 1) * ch // 40, cw, k) for i in range(40)]), key=lambda q: q[0]); t0 = np.concatenate([q[1] for q in got])
        # the nearest thing in the neighbourhood is where the fine rays begin
        t0 = minimum_filter(t0, 5); t0 = np.where(t0 < 90, np.maximum(t0 - .06, .02), 99.).repeat(COARSE, 0).repeat(COARSE, 1); jobs = [(i * h // 86 // FINE * FINE, (i + 1) * h // 86 // FINE * FINE, w, K) for i in range(86)]
        parts = sorted(pool.imap_unordered(tile, [j + (t0[j[0]:j[1]],) for j in jobs]), key=lambda q: q[0])
    rng = np.random.default_rng(2)
    for i, name in enumerate(LIGHTS):
        c = np.concatenate([q[1][i][0] for q in parts]).astype(float); a = np.concatenate([q[1][i][1] for q in parts]).astype(float); c = srgb(c / (1 + .1 * c)) + (rng.random(c.shape[:2] + (1,)) - .5) / 255 * 2.2
        pic = Image.fromarray((np.clip(np.dstack([c, a]), 0, 1) * 255 + .5).astype('uint8'), 'RGBA'); pic.save(f'{OUT}/hull-{name}.avif', quality=62, speed=4); pic.resize((pic.width // 2, pic.height // 2), Image.LANCZOS).save(f'{OUT}/hull-{name}-small.avif', quality=60, speed=4)
        bg = Image.new('RGBA', pic.size, {'day': '#ccd4df', 'evening': '#4a566c', 'night': '#222d40'}[name]); bg.alpha_composite(pic); bg.convert('RGB').save(f'.cache/hull-{name}.png')
