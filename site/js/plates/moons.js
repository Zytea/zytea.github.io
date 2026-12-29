/* A year of moons: the sky round the Earth, seen from high above its north pole. The Earth is in the middle and the
   Sun below, so it is day at the bottom and night at the top. Every day of the coming thirteen months (fewer where it
   is narrow) is one small Moon on a string that winds inwards, one turn for one month of the Moon. It stands in its
   true direction from the Earth, so all new Moons meet below and all full ones above, and it looks as it does from
   the northern half of the Earth. The hand runs through the day in question to the ring of the constellations, and
   where it ends, there stands the Moon. Seen from the Earth the Sun wanders along that ring once in a year; here the
   Sun stays below and the ring turns. The numbers: Sun, Moon and stars come from ../sky.js; its new and full Moons of
   2026 to 2028 are at most 24 minutes away from the table of the US Naval Observatory. The dates in the corner and
   the eclipses follow Jean Meeus, Astronomical Algorithms, chapters 49 and 54: at most 2 minutes from that table, and
   the same eclipses as in NASA's lists from 2021 to 2050, but without those in the half-shadow. The Chinese months
   follow the rule of that calendar and agree with the Hong Kong Observatory on every day from 2026 to 2050. A day
   begins at midnight in UTC+8. Seas and craters lie where the gazetteer of the International Astronomical Union has
   them; rows of circles make the long seas, noise makes the coasts rough. To change it: `measure` says how many
   months there are and how large everything is, SKY and DAWN colour the sky, `behind` draws the marks of the special
   days. */
import { MONTHS, ZONE, chance, clock, fourStar, wrap } from '../draw.js';
import { bodies, constellations, house, sunAt } from '../sky.js';
import { BRASS, FACE, INK, PI, RED, SOFT, SONG, TAU, clamp, kit, mix, mod, sides, smooth } from './kit.js';
const { sin, cos, atan2, hypot, min, max, abs, floor, round, ceil, sqrt, exp } = Math,
  D = PI / 180,
  DAY = 864e5,
  MONTH = 29.530589,
  STEPS = 120;
const SEASONS = [
  ['spring equinox', '春分'], ['summer solstice', '夏至'], ['autumn equinox', '秋分'], ['winter solstice', '冬至']
];
const METAL = [
  [0, '#fffcf3'], [.12, '#dcc18c'], [.27, '#b48d50'], [.42, '#efdfba'], [.55, '#fffcf3'], [.7, '#c49e5e'],
  [.86, '#ecd9b0'], [1, '#fffcf3']
];
const SKY = [
  [0, '#f4f7fd'], [.2, '#eff3fc'], [.36, '#e2eafa'], [.5, '#c6d3f3'], [.66, '#9fb2e6'], [.83, '#788ed2'],
  [1, '#536ab3']
];  // from the Sun up to midnight
const DAWN = [
  [0, 'rgba(255,226,160,1)'], [.12, 'rgba(255,234,188,.8)'], [.34, 'rgba(255,243,222,.4)'],
  [.7, 'rgba(255,248,240,.12)'], [1, 'rgba(255,250,246,0)']
];  // the light round the Sun
const list = t => t.trim().split(/\s+/).map(q => q.split(',').map(Number)),
  stops = (g, all) => {
    for (const [q, v] of all) g.addColorStop(q, v);
    return g;
  };
const keep = f => {
  const all = new Map();
  return i => {
    let v = all.get(i);
    if (v === undefined) all.set(i, v = f(i));
    return v;
  };
};

// ---------- the calendar. Days are counted from 1970, turns of the Moon from the new Moon of 6 January 2000; half a
// turn more is a full Moon
const night = keep(i => {
  const ms = i * DAY - ZONE, b = bodies(ms), e = 12.190749 * (ms / DAY - 10957.5) - 62.15;
  return { turn: (e + mod(b.phase - e + 180, 360) - 180) / 360, moon: b[1].lon, sun: b[0].lon };
});
const dayAt = ms => floor((ms + ZONE) / DAY),
  turnAt = ms => { const i = dayAt(ms); return mix(night(i).turn, night(i + 1).turn, (ms + ZONE) / DAY - i); },
  msAt = turn => {
    let ms = (10962.6 + turn * MONTH) * DAY;
    for (let i = 0; i < 4; i++) ms += (turn - turnAt(ms)) * MONTH * DAY;
    return ms;
  };
const WAVES = list(`
  -40667,0,1,0 17272,1,0,0 1611,0,2,0 1041,0,0,2 737,-1,1,0 -515,1,1,0 208,2,0,0 -111,0,1,-2 -57,0,1,2 56,1,2,0
  -42,0,3,0 42,1,0,2 38,1,0,-2 -24,-1,2,0`);
// new or full Moon number k: when it is, and whether there is an eclipse
const meet = keep(k => {
  const T = k / 1236.85,
    S = a => sin(a * D),
    C = a => cos(a * D),
    E = 1 - .002516 * T,
    M = 2.5534 + 29.1053567 * k,
    A = 201.5643 + 385.81693528 * k + .0107582 * T * T,
    O = 124.7746 - 1.56375588 * k,
    F = 160.7108 + 390.67050284 * k - .0016118 * T * T,
    f = F - .02665 * S(O);
  const ms = (
        10962.59766 + 29.530588861 * k + .00015437 * T * T - .00017 * S(O)
        + WAVES.reduce((n, [q, m, a, b]) => n + q * E ** abs(m) * S(m * M + a * A + b * F), 0) / 1e5
      )
      * DAY
    - 7e4;
  const P = .207 * E * S(M) + .0024 * E * S(2 * M) - .0392 * S(A) + .0116 * S(2 * A) - .0073 * E * S(A + M)
      + .0067 * E * S(A - M) + .0118 * S(2 * f),
    Q = 5.2207 - .0048 * E * C(M) + .002 * E * C(2 * M) - .3299 * C(A) - .006 * E * C(A + M) + .0041 * E * C(A - M);
  const side = (P * C(f) + Q * S(f)) * (1 - .0048 * abs(C(f))),
    g = abs(side),
    u = .0059 + .0046 * E * C(M) - .0182 * C(A) + .0004 * C(2 * A) - .0005 * C(M + A),
    is = (kind, han, size, sun) => ({ ms, eclipse: { kind, han, size, sun, side } });
  if (k % 1) {
    const size = (1.0128 - u - g) / .545;
    return size <= 0 ? { ms } : size < 1 ? is('partial', '月偏食', size) : is('total', '月全食', size);
  }
  if (g > .9972 + abs(u))
    return g > 1.5433 + u ? { ms } : is('partial', '日偏食', (1.5433 + u - g) / (.5461 + 2 * u), true);
  return u < 0 ? is('total', '日全食', 1.03, true)
    : u < .00464 * sqrt(1 - g * g) ? is('hybrid', '日全环食', 1.01, true)
    : is('annular', '日环食', .94, true);
});
// The month in which the Sun passes the winter solstice is the eleventh. If thirteen months lie between two of these,
// the first one in which the Sun enters no new sign is the extra one
const start = k => dayAt(meet(k).ms),
  sign = k => floor(sunAt(start(k) * DAY - ZONE) / (30 * D)),
  eleventh = k => sign(k) < 9 && sign(k + 1) === 9;
const lunar = keep(i => {
  let k = ceil(night(i).turn), a, b, extra = 1e9;
  while (start(k) > i) k--;
  a = k;
  b = k + 1;
  while (!eleventh(a)) a--;
  while (!eleventh(b)) b++;
  if (b - a > 12) {
    extra = a + 1;
    while (sign(extra) !== sign(extra + 1)) extra++;
  }
  const m = (k - a - (k >= extra) + 10) % 12,
    d = i - start(k) + 1,
    day = d % 10 ? '初十廿'[floor(d / 10)] + '一二三四五六七八九'[d % 10 - 1] : ['初十', '二十', '三十'][d / 10 - 1];
  return { m, d, extra: k === extra, text: (k === extra ? '闰' : '') + '正二三四五六七八九十冬腊'[m] + '月' + day };
});
// a Moon stands for one moment of its day: near noon, but the first and the last days of a month make room for its
// name
const dayOf = keep(i => {
  const a = night(i),
    b = night(i + 1),
    e = new Date(i * DAY),
    date = e.getUTCDate(),
    left = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth() + 1, 0)).getUTCDate() - date,
    f = .5 + .38 * (exp((1 - date) / 1.6) - exp(-left / 1.6)),
    turn = mix(a.turn, b.turn, f);
  const k = round(a.turn + b.turn) / 2,
    here = start(k) === i,
    q = floor(b.sun / (PI / 2)),
    season = q !== floor(a.sun / (PI / 2)) && SEASONS[q],
    feast = here && !(k % 1) && lunar(i).m === 0 && ['lunar new year', '春节'],
    eclipse = here && meet(k).eclipse;
  return {
    i,
    turn,
    ms: (i + f) * DAY - ZONE,
    lit: (1 - cos(turn * TAU)) / 2,
    month: date === 1 && MONTHS[e.getUTCMonth()],
    season,
    feast,
    eclipse,
    events: [eclipse && [eclipse.kind + ' eclipse', eclipse.han], feast, season].filter(Boolean)
  };
});

// ---------- the face of the Moon. Seas: latitude, longitude, width in degrees, how dark. Pits, the craters:
// latitude, longitude, width in 10 km. Rays: the bright young craters
const SEAS = list(`
  35,-15,38,10 27,18,22,10 18,24,9,9 8,31,28,11 -5,28,8,8 1,44,8,9 16,59,17,12 -8,54,21,10 0,51,9,9 -15,35,11,11
  -21,-17,23,10 -24,-39,14,11 -11,-22,13,10 -11,-32,11,8 8,-31,18,9 13,4,9,6 12,-8,11,6 2,1,9,5 37,31,13,6
  45,-32,8,9 20,-55,28,10 5,-51,28,10 34,-57,22,10 46,-55,15,8 -6,-42,18,9 15,-42,16,9 30,-40,14,9 57,-36,9,7
  58,-27,9,7 58,-18,9,7 58,-9,9,7 58,0,9,7 58,9,9,7 56,18,9,7 54,26,9,6 7,69,8,6 13,87,11,6 -2,87,12,6 57,81,7,6
  -32,-28,8,7 52,-9,3.4,10 -5,-68,6,10`);
const PITS = list(`
  -59,-15,23 -33,-6,23 -44,-55,21 -45,41,20 -25,61,18 65,4,17 -50,-6,16 62,-42,15 -9,-2,15 -50,-22,15 -5,5,14
  -16,62,14 59,53,14 -36,60,14 -33,1,13 -44,-35,13 -9,61,13 -11,4,13 28,55,13 -41,6,13 -28,-1,13 39,60,12 -40,-4,12
  -21,33,12 -10,-42,12 -42,14,12 -26,-2,12 -55,33,11 -18,-40,11 -13,-3,11 -60,-28,11 -43,-21,10 52,-9,10 -30,-14,10
  -18,24,10 -11,26,10 -13,24,10 -24,17,10 -18,-2,10 32,30,10`);
const RAYS = list('-43,-11,1 10,-20,.8 8,-38,.6 24,-47,.7 16,47,.4 -9,61,.3'),
  RAMP = [[0, 34, 54, 134], [.18, 66, 94, 180], [.42, 124, 143, 190], [.74, 208, 218, 236], [1, 255, 252, 243]];
const TONES = Uint32Array.from(
  { length: 256 },
  (_, i) => {
    const v = i / 235;
    let k = 1;
    while (k < 4 && v > RAMP[k][0]) k++;
    const a = RAMP[k - 1], b = RAMP[k], t = min(1, (v - a[0]) / (b[0] - a[0])), m = j => round(mix(a[j], b[j], t));
    return m(3) << 16 | m(2) << 8 | m(1);
  }
);
const grain = Float32Array.from({ length: 4096 }, chance(11)),
  spot = (lat, lon) => [cos(lat * D) * sin(lon * D), sin(lat * D), cos(lat * D) * cos(lon * D)];
function noise(x, y) {
  const i = floor(x),
    j = floor(y),
    u = x - i,
    v = y - j,
    p = u * u * (3 - 2 * u),
    a = i & 63,
    b = i + 1 & 63,
    m = (j & 63) << 6,
    n = (j + 1 & 63) << 6;
  return mix(mix(grain[m | a], grain[m | b], p), mix(grain[n | a], grain[n | b], p), v * v * (3 - 2 * v)) - .5;
}
// all of it that does not depend on the light, for a Moon n pixels across in a picture that is `wide`. A small one is
// brighter and has no craters
function face(n, wide = n) {
  const R = n / 2 - 1,
    fine = R > 20,
    f = { n, count: 0, at: new Uint32Array(n * n) },
    slope = new Float32Array(n * n),
    deep = fine ? .4 : .3;
  for (const q of 'xzaehk') f[q] = new Float32Array(n * n);
  const seas = Float32Array.from(SEAS.flatMap(([a, b, w, k]) => [
      ...spot(a, b),
      1 / (4 * sin(w * D / 4) ** 2),
      k / 10
    ])),
    rays = Float32Array.from(RAYS.flatMap(([a, b, k]) => [...spot(a, b), fine ? k : k * .4]));
  if (fine)
    for (const [lat, lon, d] of PITS) {
      const [X, Y, Z] = spot(lat, lon), q = d * 5 / 1737.4, far = q * 1.7 * R, cx = n / 2 + X * R, cy = n / 2 - Y * R;
      for (let j = max(0, floor(cy - far)); j < min(n, cy + far); j++)
        for (let i = max(0, floor(cx - far)); i < min(n, cx + far); i++) {
          const x = (i + .5 - n / 2) / R,
            y = (n / 2 - j - .5) / R,
            zz = 1 - x * x - y * y,
            l = zz < .02 ? 9 : hypot(x - X, y - Y, sqrt(zz) - Z) + 1e-6,
            t = l / q;
          if (t < 1.7) slope[j * n + i] -= (t < 1 ? t * t * (1 - t) * 5 : -.4 * sin(PI * (t - 1) / .7)) * (x - X) / l;
        }
    }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      let x = (i + .5 - n / 2) / R, y = (n / 2 - j - .5) / R, sea = 0;
      const r = sqrt(x * x + y * y), edge = min(1, (1 - r) * R + .5);
      if (edge <= 0) continue;
      if (r > .995) { x *= .995 / r; y *= .995 / r; }
      const z = sqrt(1 - x * x - y * y),
        a = noise(x * 5 + 9, y * 5),
        b = noise(x * 11, y * 11 + 5),
        e = fine ? noise(x * 25 + 3, y * 25) : 0,
        u = x + .12 * a + .07 * b + .03 * e,
        v = y + .12 * noise(x * 5 + 30, y * 5 + 7) + .07 * noise(x * 11 + 50, y * 11 + 17) - .03 * e;
      for (let q = 0; q < seas.length; q += 5) {
        const t = ((u - seas[q]) ** 2 + (v - seas[q + 1]) ** 2 + (z - seas[q + 2]) ** 2) * seas[q + 3];
        if (t < 3) { const k = seas[q + 4] / (1 + t * t * t); sea = max(sea, 1.12 * k) + .06 * k; }
      }
      const mare = smooth(.24, .84, sea + .2 * a + .2 * b + .2 * e) * (.5 + .4 * min(1.2, sea) + .4 * a),
        m = f.count++;
      let tone = (fine ? .9 : .97) + .1 * b + .1 * e - .06 * r * r - mare * (deep + .1 * b);
      for (let q = 0; q < rays.length; q += 4) {
        const d = 1 - x * rays[q] - y * rays[q + 1] - z * rays[q + 2];
        if (d < .06) tone += rays[q + 3] * (.3 * exp(-d / .0012) + .12 * exp(-d / .012));
        if (!q && d < .9) {
          const w = atan2(y - rays[1], x - rays[0]), l = 7 * sqrt(d);
          tone += rays[3]
            * (
              max(0, noise(w * 7 + 40, l) + .6 * noise(w * 17 + 9, l + 8)) * .4 * exp(-d / .3) * smooth(0, .01, d)
              + .1 * exp(-d / .06)
            );
        }
      }
      f.at[m] = j * wide + i;
      f.x[m] = x;
      f.z[m] = z;
      f.k[m] = .36 * (1 - z) ** 3;
      f.e[m] = edge * 255;
      f.a[m] = min(1.08, tone) * (1 - (fine ? .4 : .22) * smooth(1 - 1.6 / R, 1 - .2 / R, r));
      f.h[m] = slope[j * n + i] * (1 - .3 * mare) + (fine ? (e - noise(x * 25 + 3.6, y * 25)) * .5 * (1 - mare) : 0);
    }
  return f;
}
// The Sun shines on it. The dark side gets a little light from the Earth, most of it at new Moon, and one sees the
// sky through it: the smaller `glass`, the better
function light({ count, at, x, z, a, e, h, k }, turn, out, glass, from = 0) {
  const s = sin(turn * TAU), c = cos(turn * TAU), earth = .14 + .2 * max(0, c);
  for (let i = 0; i < count; i++) {
    const m = x[i] * s - z[i] * c,
      l = m + h[i] * s * .1,
      q = l > 0 ? min(1, l / (l + z[i]) * 4.2) : 0,
      day = q * q * (3 - 2 * q),
      v = max(day * (.8 + .2 * z[i]), .03 + earth * max(0, -m)) * a[i],
      g = min(1, glass + k[i]);
    out[from + at[i]] = TONES[min(255, v * 235 | 0)] | e[i] * (g + (1 - g) * day) << 24;
  }
}

// ---------- the parts of the drawing
const SIGNS = [];
for (let a = 288; a < 3888; a++) {
  const name = house(a / 10 * D), last = SIGNS.at(-1);
  if (last?.name === name) last.to = a / 3600;
  else SIGNS.push({ ...constellations.find(q => q.name === name), from: a / 3600, to: a / 3600 });
}
const canvas = (w, h = w) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// what a constellation is called on the ring, r from the middle: in English with the Chinese name beside it. Where
// there is no room for both it is the English one, a little smaller if it must be, and where even that is too long,
// the Chinese one. t: where its middle is, x: how far from there a word stands
function called({ name, han, from, to }, letters, r) {
  const pencil = canvas(1).getContext('2d'),
    space = (to - from) * TAU * r - 3,
    word = (text, face, size = letters) => {
      const font = pencil.font = `600 ${size}px ${face}`;
      return { text, font, wide: pencil.measureText(text).width };
    },
    en = word(name, FACE),
    zh = word(han, SONG),
    fits = min(1, space / en.wide),
    words = en.wide + zh.wide + 8 < space ? [en, zh] : fits > .88 ? [word(name, FACE, letters * fits)] : [zh],
    long = words.reduce((n, q) => n + q.wide + 5, -5);
  let x = -long / 2;
  return {
    name,
    t: (from + to) / 2,
    long,
    words: words.map(q => { x += q.wide + 5; return { ...q, x: x - 5 - q.wide / 2 }; })
  };
}
// N months; the string goes from R0 in to `hole`; a full turn takes `gap` at the rim, and less and less towards the
// middle
function measure(s, w, h, dpr, small) {
  const N = small ? 9 : w < 540 ? 11 : 13,
    rim = w / 2 - (small ? 5 : 6),
    band = small ? 19 : max(20, .029 * w),
    R = rim - band,
    R0 = R - max(small ? 17 : 24, .037 * w),
    hole = small ? .14 * w : max(90, .158 * w),
    hub = hole - (small ? 6 : 9),
    Q = small ? .6 : .52,
    gap = 2 * (R0 - hole) / (N * (1 + Q)),
    bend = gap * (1 - Q) / (2 * N);
  const size = small ? 12 : max(12.5, w * .0148),
    room = sqrt(hub * hub - 900) + hub - 26 - 3.95 * size,
    hero = small ? .1 * w : min(.088 * w, room / 2),
    letters = small ? 12 : max(12, w * .0136),
    at = (t, r) => [w / 2 + r * sin(t * TAU), h / 2 + r * cos(t * TAU)],
    signs = SIGNS.map(z => called(z, letters, R + band / 2 - 1.5)),
    taken = signs.flatMap(({ t, long }) => Array.from({ length: 13 }, (_, i) =>
      [...at(t + (i / 12 - .5) * long / R / TAU, R + band / 2), letters * .65])),       // no star behind a name
    stars = new Path2D(),
    edges = SIGNS.map(z => z.from).filter(t => {
      const [x, y] = at(t, R + band / 2);
      return taken.every(q => hypot(q[0] - x, q[1] - y) > 13);
    });
  for (const { lon, lat, mag } of SIGNS.flatMap(z => z.stars).sort((a, b) => a.mag - b.mag)) {
    const v = clamp((4.6 - mag) / 3.6, .15, 1) * (small ? 2.4 : 3.2) + 1.5,
      [x, y] = at(lon / TAU, R + band / 2 - 1.5 + lat / D / 20 * (band / 2 - 5));
    if (abs(lat) < 20.5 * D && taken.every(q => hypot(q[0] - x, q[1] - y) > q[2] + v)) {
      fourStar(stars, x - w / 2, y - h / 2, v, v);
      taken.push([x, y, v]);
    }
  }
  const n = ceil(.82 * gap * dpr) + 2,
    big = ceil(2 * hero * min(dpr, 1.5)) + 2,
    f = face(n, n * 12),
    atlas = canvas(n * 12, n * 10),
    img = new ImageData(n * 12, n * 10),
    out = new Uint32Array(img.data.buffer),
    halo = canvas(64),
    g = halo.getContext('2d');
  for (let i = 0; i < STEPS; i++) light(f, i / STEPS, out, .52, floor(i / 12) * n * n * 12 + i % 12 * n);
  atlas.getContext('2d').putImageData(img, 0, 0);
  g.fillStyle = stops(g.createRadialGradient(32, 32, 0, 32, 32, 32), [
    [0, 'rgba(238,244,255,.95)'],
    [.35, 'rgba(238,244,255,.5)'],
    [1, 'rgba(238,244,255,0)']
  ]);
  g.fillRect(0, 0, 64, 64);
  Object.assign(s, {
    w,
    h,
    dpr,
    N,
    rim,
    band,
    R,
    R0,
    hole,
    hub,
    gap,
    hero,
    size,
    n,
    atlas,
    halo,
    signs,
    stars,
    edges,
    at,
    rise: small ? 0 : hub - 14 - hero - (room - 2 * hero) / 2,
    big: canvas(big),
    face: face(big),
    img: new ImageData(big, big),
    shown: 9,
    sheets: {},
    strung: '',
    letters,
    rho: n => R0 - gap * n + (n > 0 ? bend * n * n : 0),
    room: n => gap - 2 * bend * max(0, n)
  });
}
// a layer that is drawn again only when its key changes
function sheet(s, name, key, draw) {
  const q = s.sheets[name] ||= { c: canvas(round(s.w * s.dpr), round(s.h * s.dpr)) };
  if (q.key !== key) {
    const g = q.c.getContext('2d');
    g.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    g.clearRect(0, 0, s.w, s.h);
    g.lineCap = g.lineJoin = 'round';
    draw(g);
    q.key = key;
  }
  return q.c;
}
function moon(g, s, turn, x, y, r) {
  const n = s.n, q = round(mod(turn, 1) * STEPS) % STEPS, R = r * n / (n - 2);
  g.drawImage(s.atlas, q % 12 * n, floor(q / 12) * n, n, n, x - R, y - R, 2 * R, 2 * R);
}
function shine(g, s, x, y, r, strength) {
  if (strength > .02) {
    g.globalAlpha = min(1, strength);
    g.drawImage(s.halo, x - r, y - r, 2 * r, 2 * r);
    g.globalAlpha = 1;
  }
}
const rays = (g, x, y, r, n, reach, width, from = 1.26, free = 2) => {
  g.beginPath();
  for (let j = 0; j < n; j++) {
    const u = sin(j * TAU / n), v = cos(j * TAU / n), b = r * reach[j % 2 ? 0 : j % 4 ? 1 : 2];
    if (v < free) g.moveTo(x + from * r * u, y + from * r * v), g.lineTo(x + b * u, y + b * v);
  }
  g.lineWidth = width;
  g.strokeStyle = BRASS;
  g.stroke();
};
// what stands behind the Moon of a special day: a brass star at an equinox or a solstice, a red one at the lunar new
// year, the Sun itself at an eclipse of the Sun
function behind(g, d, x, y, r, large) {
  const { size, side, kind, sun } = d.eclipse || {},
    part = kind === 'partial',
    R = r * (part ? 1 : size > 1 ? .965 : 1.075),
    off = part ? 2 * r * (1 - size) : 0,
    X = x - off * .8,
    Y = y + off * .6 * (side > 0 ? 1 : -1),
    disc = (x, y, r, colour) => {
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fillStyle = colour;
      g.fill();
    };
  if (sun)
    large ? rays(g, X, Y, r, 72, [1.19, 1.21, 1.25], .8, 1.165, .6) : rays(g, X, Y, R, 16, [1.55, 1.55, 1.8], .7);
  if (!large && (d.season || d.feast)) {
    g.beginPath();
    fourStar(g, x, y, 2.1 * r, 2.1 * r);
    g.fillStyle = d.feast ? RED : '#f6e3b8';
    g.fill();
    g.lineWidth = .8;
    g.strokeStyle = d.feast ? RED : BRASS;
    g.stroke();
    disc(x, y, r - .5, '#a9b8e6');
  }
  if (sun) {
    disc(X, Y, R + (large ? 0 : .7), '#ffdc86');
    g.lineWidth = .6;
    g.strokeStyle = BRASS;
    g.stroke();
    disc(x, y, r - .5, '#5b6ea9');
  }
}
// at an eclipse of the Moon the shadow of the Earth lies on it: 2.6 times as wide as the Moon, soft at its edge, and
// as deep in as it gets
function shadow(g, { eclipse: e }, x, y, r) {
  if (!e || e.sun) return;
  const Y = y + max(0, 3.6 - 2 * e.size) * r * (e.side > 0 ? 1 : -1);
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = stops(g.createRadialGradient(x, Y, 0, x, Y, 2.8 * r), [
    [0, '#a5573d'], [.75, '#c07252'], [.89, '#cf8a6c'], [1, '#fff']
  ]);
  g.fill();
  g.restore();
}
// what never moves: the sky, bright round the Sun and full of stars at midnight, and the ring of brass and enamel,
// with a tick for every day since the new Moon
function dial(g, { w, h, rim, R, band, at }) {
  const X = w / 2,
    Y = h / 2,
    luck = chance(23),
    from = r => g.createRadialGradient(X, Y + R, 0, X, Y + R, r),
    disc = r => { g.beginPath(); g.arc(X, Y, r, 0, TAU); },
    hair = (r, width, colour) => {
      disc(r);
      g.lineWidth = width;
      g.strokeStyle = colour;
      g.stroke();
    };
  disc(R);
  for (const paint of [
    stops(from(2 * R), SKY),
    stops(g.createRadialGradient(X, Y + .15 * R, R * .85, X, Y + .15 * R, R * 1.15), [
      [0, 'rgba(36,56,130,0)'],
      [1, 'rgba(36,56,130,.24)']
    ]),
    stops(from(.8 * R), DAWN)
  ]) { g.fillStyle = paint; g.fill(); }
  g.fillStyle = '#fff';
  for (let i = 0; i < w / 2.4; i++) {
    const a = luck() * TAU, r = sqrt(luck()) * (R - 6), x = X + cos(a) * r, y = Y + sin(a) * r, z = .35 + .6 * luck();
    g.globalAlpha = smooth(-.35, .9, (Y - y) / R) * (.3 + .7 * luck());
    g.beginPath();
    luck() > .92 ? fourStar(g, x, y, 5 * z, 3 * z) : g.arc(x, y, z, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;
  hair(R + band / 2, band, 'rgba(252,253,255,.86)');
  hair(rim - 1.6, 3.2, stops(g.createConicGradient(.6, X, Y), METAL));
  hair(rim, .6, '#8a6a30');
  hair(rim - 3.4, .6, '#8a6a30');
  hair(R, .9, INK);
  g.beginPath();
  for (let d = 0; d < 30; d++) { g.moveTo(...at(d / MONTH, R)); g.lineTo(...at(d / MONTH, R - (d % 5 ? 4 : 7.5))); }
  g.lineWidth = .8;
  g.stroke();
}

// ---------- the string. Every day gets its place, and the first of a month its name, if there is room for it between
// two Moons
function thread(s, g, front, today, T0) {
  const { N, at, rho, room, gap, letters } = s,
    place = s.place = t => at(t, rho(t - front) + (t === today ? .1 * gap * smooth(.6, 0, t - front) : 0));
  s.days = [];
  s.months = [];
  g.font = `500 ${letters}px ${FACE}`;
  for (let i = dayAt(msAt(front - .62));; i++) {
    const d = dayOf(i), turn = i === T0 ? today : d.turn;
    if (!(turn - front < N)) break;
    s.days.push({ ...d, turn, r: room(turn - front) * .4, q: place(turn), named: false });
  }
  for (const d of s.days) {
    const t = night(d.i).turn, n = t - front;
    if (!d.month || n < 0) continue;
    const q = place(t),
      l = rho(n),
      W = g.measureText(d.month).width / 2 + 3.5,
      far = p => hypot(p[0] - q[0], p[1] - q[1]),
      free = s.days.every(e => !e.events.length || far(e.q) > 1.5 * e.r + letters * .45)
        && s.months.every(m => !m.half || far(m.q) > letters * 1.15);
    d.named = free
      && n > .03
      && n < N - .3
      && (d.turn - dayOf(d.i - 1).turn) * TAU * l - 2 * d.r > 2 * W - 3
      && room(n) - d.r > letters * .53;
    s.months.push({
      name: d.month,
      t,
      q,
      l,
      half: d.named ? W / l / TAU : 0,
      tick: d.named ? 3 : min(5, room(n) * .32)
    });
  }
}
// round the day in question everything makes room
const aside = ([X, Y], { x, y, r, reach }) => {
  const ex = X - x,
    ey = Y - y,
    l = hypot(ex, ey),
    m = l > reach || l < .01 ? 0 : r * (1 - l / reach) ** 2 * min(1, l / r) / l;
  return [X + ex * m, Y + ey * m];
};
function strand(g, s, front, T0, lens, all) {
  const u = kit(g),
    { N, h, R, rho } = s,
    off = q => lens ? hypot(q[0] - lens.x, q[1] - lens.y) / lens.reach : 1,
    to = q => lens ? aside(q, lens) : q,
    size = d => d.r * (d.i === T0 ? 1.4 : min(1, .84 + .16 * off(d.q))),
    near = s.days.filter(d => all || off(d.q) < 2.3);
  g.beginPath();
  for (let i = 1; i < near.length; i++) {
    const a = near[i - 1], b = near[i];
    if (b.i !== a.i + 1 || b.named || a.turn < front - .001) continue;
    const cut = d => ((lens?.i === d.i ? lens.r + 2 : size(d)) + 1.6) / TAU / rho(d.turn - front),
      A = a.turn + cut(a),
      B = b.turn - cut(b);
    if (B > A) for (let j = 0; j < 5; j++) g[j ? 'lineTo' : 'moveTo'](...to(s.place(mix(A, B, j / 4))));
  }
  g.lineWidth = .8;
  g.strokeStyle = stops(g.createLinearGradient(0, h / 2 - R, 0, h / 2 + R), [
    [0, 'rgba(255,255,255,.85)'], [.36, 'rgba(255,255,255,.75)'], [.5, 'rgba(80,96,150,.6)'],
    [.62, 'rgba(20,26,51,.5)'], [1, 'rgba(20,26,51,.5)']
  ]);
  g.stroke();
  const those = near.filter(d => d.turn - front > -.001 && d.i !== lens?.i).map(d => [
    d,
    ...to(d.q),
    size(d),
    smooth(N, N - .4, d.turn - front)
  ]);
  for (const [d, x, y, r, seen] of those)
    shine(g, s, x, y, r * 2.4, seen * (d.eclipse?.sun ? 1 : smooth(.7, 1, d.lit) * .8));
  for (const [d, x, y, r, seen] of those) {
    g.globalAlpha = seen;
    if (d.events.length) behind(g, d, x, y, r);
    moon(g, s, d.turn, x, y, r);
    shadow(g, d, x, y, r);
    if (d.i === T0) u.ring(x, y, r + 2.2, { width: 1.3, colour: RED });
  }
  g.globalAlpha = 1;
  for (const d of near)
    if (d.turn < front && d.i !== T0) {
      const tone = cos(d.turn * TAU) < 0 ? '255,255,255' : '60,72,120';
      u.ring(...to(d.q), d.r, { width: .8, colour: `rgba(${tone},${.7 * smooth(-.62, -.02, d.turn - front)})` });
    }
}
const along = (g, [x, y], t, text, above = cos(t * TAU) < 0) => {
  g.save();
  g.translate(x, y + .5);
  g.rotate((above ? .5 - t : -t) * TAU);
  g.fillText(text, 0, 0);
  g.restore();
};
function names(g, s, lens) {
  const to = (t, r) => aside(s.at(t, r), lens), { h, R, months } = s;
  g.font = `500 ${s.letters}px ${FACE}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = .9;
  for (const dark of [false, true]) {                                // white at night, blue by day
    const those = months.filter(m => m.q[1] < h / 2 - .5 * R === dark);
    g.beginPath();
    for (const { t, l, half, tick } of those)
      for (const e of half ? [t - half, t + half] : [t]) {
        g.moveTo(...to(e, l - tick));
        g.lineTo(...to(e, l + tick));
      }
    g.strokeStyle = g.fillStyle = dark ? '#fff' : INK;
    g.stroke();
    for (const { name, t, l, half } of those)
      if (half) {
        const gaps = [-1, -.5, 0, .5, 1].map(e => to(t + e * half, l));
        g.globalAlpha = smooth(
          2,
          5,
          min(...gaps.map(([x, y]) => hypot(x - lens.x, y - lens.y))) - lens.r - s.letters / 2
        );
        along(g, gaps[2], t, name);
      }
    g.globalAlpha = 1;
  }
}
// the constellations on the ring, and the Sun
function belt(g, s, sun, here, tone) {
  const { w, h, R, band, at } = s, mid = R + band / 2 - 1.5, u = kit(g), [x, y] = at(0, mid), q = band * .21;
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(sun);
  g.fillStyle = '#2b3a72';
  g.fill(s.stars);
  g.restore();
  g.beginPath();
  for (const e of s.edges) {
    const t = e - sun / TAU;
    g.moveTo(...at(t, R));
    g.lineTo(...at(t, R + band - 4));
  }
  g.lineWidth = .7;
  g.strokeStyle = 'rgba(20,26,51,.4)';
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const z of s.signs) {
    const from = z.t - sun / TAU, above = cos(from * TAU) < 0;
    g.fillStyle = z.name === here ? tone : SOFT;
    for (const { text, font, wide, x } of z.words) {
      const t = from + (above ? -x : x) / mid / TAU;
      g.globalAlpha = smooth(8, 16, abs(wrap(t * TAU)) * mid - wide / 2);    // it makes room for the Sun
      g.font = font;
      along(g, at(t, mid), t, text, above);
    }
  }
  g.globalAlpha = 1;
  u.dot(
    x,
    y,
    band * .46,
    stops(g.createRadialGradient(x, y, band * .34, x, y, band * .46), [[0, '#fcfdff'], [1, 'rgba(252,253,255,0)']])
  );
  u.glow(x, y, band * .62, '255,206,110', .9);
  rays(g, x, y, q, 24, [1.6, 1.85, 2.15], .7);
  u.dot(x, y, q, stops(g.createRadialGradient(x, y, 0, x, y, q), [[0, '#fffdf2'], [.55, '#ffe08a'], [1, '#f0b84a']]));
  u.ring(x, y, q, { width: .6, colour: BRASS });
}

export default {
  label: 'A year of moons. Every day of the coming months is one small Moon with its true phase, on a string that '
    + 'winds inwards round the Earth, one turn for every month of the Moon. The Sun stands below, so the new Moons '
    + 'meet at the bottom in daylight and the full Moons at the top in the night. A hand runs from the large Moon '
    + 'in the middle through the same Moon on the string to the constellation where it stands.',
  ratio: 1,
  hint: 'Drag round the middle to turn time, tap a Moon for its date',
  start() {
    const i = dayAt(Date.now());
    for (let d = -20; d < 420; d++) dayOf(i + d);
    return {
      w: 0, front: NaN, chosen: null, idle: 0, spin: 0, pull: 0, last: null, hold: null, turn: NaN, len: 0, sun: NaN
    };
  },  // the calendar of the year is worked out before the first picture
  draw(k, s, o) {
    const { c } = k,
      { w, h, small, pointer: p } = o,
      dpr = c.getTransform?.().a || 1,
      lay = q => {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.drawImage(q, 0, 0);
        c.restore();
      },
      now = Date.now(),
      T0 = dayAt(now),
      today = turnAt(now),
      ease = q => o.dt ? 1 - exp(-o.dt * q) : 1;
    if (s.w !== w || s.h !== h || s.dpr !== dpr) measure(s, w, h, dpr, small);
    const { N, R, hole, hub, rise, gap, hero, size, at, rho, room } = s,
      [dx, dy] = o.drag,
      X = w / 2,
      Y = h / 2,
      px = p ? p[0] - X : 0,
      py = p ? p[1] - Y : 0,
      far = hypot(px, py),
      held = dx || dy;
    let day = null;
    // the hand goes round with yours; pulling in or out goes on by months. Without a pointer, by keys, 16 px are one
    // day or one month
    if (held) {
      let by = dx / 16 / MONTH + dy / 16;
      if (p && s.last && (p[0] !== s.last[0] || p[1] !== s.last[1])) {
        by = (py * dx - px * dy) / max(far, hole) ** 2 / TAU;
        s.spin = o.dt ? mix(s.spin, by / o.dt, .4) : 0;
        s.pull -= (px * dx + py * dy) / max(far, 1) / room(s.n1);
        const months = Math.trunc(s.pull);
        s.pull -= months;
        by += months;
      }
      s.chosen = msAt(turnAt(s.ms ?? now) + by);
      s.idle = 0;
      s.hold = p;
    } else {
      s.idle += o.dt;
      s.pull = 0;
      if (s.chosen !== null && abs(s.spin) > .004) {
        s.chosen = msAt(turnAt(s.chosen) + s.spin * o.dt);
        s.spin *= exp(-o.dt * 1.8);
      }
      if (!p || s.hold && hypot(p[0] - s.hold[0], p[1] - s.hold[1]) > 8) s.hold = null;
      if (p && !s.hold) {
        let best = gap * .8, t = null;
        for (let q = floor(s.front - .7) + mod(atan2(px, py) / TAU, 1); q < s.front + N; q++) {
          const l = abs(rho(q - s.front) - far);
          if (q > s.front - .03 && l < best) { best = l; t = q; }
        }
        if (t !== null) day = dayOf(dayAt(msAt(t)));
      }
      if (o.tap) { s.chosen = far < hole ? null : day ? day.ms : s.chosen; s.idle = s.spin = 0; } else if (
        s.idle > 20 && !o.still
      )
        s.chosen = null;
    }
    s.last = p && [...p];
    s.ms = day ? day.ms : s.chosen ?? now;
    day = dayOf(dayAt(s.ms));
    const isNow = day.i === T0,
      turn = isNow ? today : turnAt(s.ms),
      own = s.chosen === null ? today : turnAt(s.chosen),
      goal = own < today ? own : max(today, own - N + .6);
    s.front = held || !(abs(goal - s.front) > 1e-4) ? goal : s.front + (goal - s.front) * ease(5);
    const front = s.front,
      n1 = s.n1 = turn - front,
      len = rho(n1) + .1 * gap * smooth(.6, 0, n1),
      a = wrap((turn - s.turn) * TAU) / TAU;
    s.len = s.len && abs(len - s.len) > .05 ? s.len + (len - s.len) * ease(12) : len;
    s.turn = held || !(abs(a) > 1e-4) ? turn : s.turn + a * ease(12);
    const sun = sunAt(s.ms), turned = wrap(sun - s.sun);
    s.sun = held || !(abs(turned) > 1e-4) ? sun : s.sun + turned * ease(6);
    const f = (s.ms + ZONE) / DAY - day.i,
      here = house(night(day.i).moon + f * wrap(night(day.i + 1).moon - night(day.i).moon));
    c.font = `500 ${s.letters}px ${FACE}`;
    const [x, y] = at(s.turn, s.len),
      r = max(small ? 8 : 9, room(n1) * .72),
      lens = { x, y, r, reach: r * 3.8, i: day.i },
      tone = isNow ? RED : BRASS,
      { lit } = bodies(s.ms),
      hy = Y - rise,
      dark = day.eclipse?.sun,
      key = [front.toFixed(4), T0, c.measureText('March').width].join(),
      moved = s.strung !== key;
    if (moved) { s.strung = key; thread(s, c, front, today, T0); }
    c.imageSmoothingQuality = 'high';
    c.lineCap = c.lineJoin = 'round';
    lay(sheet(s, 'dial', '', g => dial(g, s)));
    belt(c, s, s.sun, here, tone);
    const words = s.months.filter(m => m.half && abs(wrap((m.t - s.turn) * TAU)) < m.half * TAU + 2 / m.l)
        .map(m => m.l)
        .reverse(),
      hand = (a, b) => {
        for (const l of [...words, 1e4]) {
          const e = min(b, l - .62 * s.letters);
          if (e > a + 1) k.line([at(s.turn, a), at(s.turn, e)], 1.2, tone);
          a = max(a, l + .62 * s.letters);
        }
      };  // it leaves out the names that it would cross
    k.ring(X, Y, hub, { width: .8, colour: BRASS });
    hand(hub, s.len - r - 3);
    if (R - s.len - r > 5) hand(s.len + r + 3, R);
    {
      const q = small ? 5 : 8, e = .3 * q / R / TAU;
      k.path([at(s.turn, R), at(s.turn + e, R - q), at(s.turn - e, R - q)], true);
    }
    c.fillStyle = tone;
    c.fill();
    const pulses = o.still || !c.createConicGradient
      ? []
      : [0, 1].map(j => N + .3 - mod(o.time / 15 + j * (N + 1) / 2 + .4, N + 1)).filter(q => q > 0);
    // time itself: two golden lights that run along the string towards today
    for (const q of pulses) {
      const seen = smooth(0, .2, q) * smooth(N, N - 1, q), m = dayAt(msAt(front + q));
      let on = false;
      c.strokeStyle = stops(c.createConicGradient(PI / 2 - (front + q + .37) * TAU, X, Y), [
        [0, 'rgba(255,214,140,0)'],
        [.37, `rgba(255,214,140,${seen})`],
        [.375, 'rgba(255,214,140,0)']
      ]);
      c.beginPath();
      for (let j = 0; j < 44; j++) {
        const t = front + min(N, q + j * .0085), free = s.months.every(m => abs(t - m.t) >= m.half);
        if (free) c[on ? 'lineTo' : 'moveTo'](...aside(s.place(t), lens));
        on = free;
      }
      c.lineWidth = 5;
      c.globalAlpha = .3;
      c.stroke();
      c.lineWidth = 1.6;
      c.globalAlpha = 1;
      c.stroke();
      for (let i = m - 3; i < m + 5; i++) {
        const d = dayOf(i),
          n = d.turn - front,
          v = max(0, 1 - abs(n - q) / .12) ** 2 * smooth(0, .2, q) * smooth(N, N - 1, n);
        if (v > .02 && i !== day.i && i !== T0 && n > 0)
          shine(c, s, ...aside(s.place(d.turn), lens), room(n) * 1.4, v);
      }
    }
    k.glow(X, hy, hero * 1.7, dark ? '255,250,232' : '244,248,255', dark ? 1 : .4 + .6 * lit);
    if (dark) shine(c, s, x, y, r * 2.6, 1);
    const within = (r, out, draw) => {
      c.save();
      c.beginPath();
      if (out) c.rect(0, 0, w, h);
      c.arc(x, y, r, 0, TAU, out);
      c.clip();
      draw();
      c.restore();
    };
    if (moved) strand(c, s, front, T0, lens, true);
    else {
      const layer = sheet(s, 'strand', key, g => strand(g, s, front, T0));
      within(lens.reach - .35, true, () => lay(layer));
      within(lens.reach, false, () => strand(c, s, front, T0, lens));
    }
    names(c, s, lens);
    if (abs(mod(s.turn, 1) - s.shown) > 3e-4) {
      s.shown = mod(s.turn, 1);
      light(s.face, s.shown, new Uint32Array(s.img.data.buffer), .9);
      s.big.getContext('2d').putImageData(s.img, 0, 0);
    }
    for (const [mx, my, mr, away] of [[x, y, r, 3], [X, hy, hero, small ? 2.5 : 4]]) {
      const R = mr * s.face.n / (s.face.n - 2);
      k.ring(mx, my, (dark ? 1.075 : 1) * mr + away, { width: 1.4, colour: tone });
      behind(c, day, mx, my, mr, mr === hero);
      c.drawImage(s.big, mx - R, my - R, 2 * R, 2 * R);
      shadow(c, day, mx, my, mr);
    }
    if (isNow && !o.still) {
      const v = mod(o.time / 5, 1);
      k.ring(x, y, r + 3 + 11 * v, { width: 1, colour: `rgba(200,36,43,${.45 * (1 - v) ** 2})` });
    }
    const event = day.events[0]?.[0],
      where = event || 'in ' + here,
      share = day.eclipse && !dark ? 'full Moon' : round(lit * 100) + '% lit',
      date = clock(s.ms).date,
      L = lunar(day.i),
      special = day.events.map(e => e[1]).join(' '),
      base = hy + hero + 6 + size,
      [left, right] = sides(w, small),
      write = (t, x, y, more) => k.text(t, x, y, { size, halo: false, ...more });
    if (small) {
      write(w < 340 ? clock(s.ms).day : date, left, 12, { weight: 600 });
      write(share, right, 12, { align: 'right' });
      write(special || SIGNS.find(z => z.name === here).han, left, h - 28, { han: true });
      write(where, left, h - 12);
      write(L.text, right, h - 28, { han: true, align: 'right' });
      write('Chinese date', right, h - 12, { colour: SOFT, align: 'right' });
      return;
    }
    write(date, X, base, { size: size * 1.2, weight: 560, align: 'center' });
    write(where, X, base + size * 1.6, { colour: SOFT, align: 'center' });
    write(share, X, base + size * 2.95, { colour: SOFT, align: 'center' });
    const next = q => {
        let k = ceil(turn - q - .05) + q;
        if (start(k) < day.i) k++;
        return meet(k).ms;
      },
      soon = [[0, 'new', '朔'], [.5, 'full', '望']].map(([q, text, han]) => [next(q), q, text, han]).sort((a, b) => a[0]
        - b[0]);
    soon.forEach(([ms, q, text, han], i) => {
      const y = 13 + i * (w < 540 ? 18 : 22);
      moon(c, s, q, left + 7, y, 6.5);
      c.font = `500 ${size}px ${FACE}`;
      const l = c.measureText(text + ' ').width;
      write(text, left + 23, y);
      write(han, left + 23 + l, y, { han: true });
      write(clock(ms).day, left + 29 + l + size, y);
    });
    write(`${L.text} ${special}`.trim(), right, 13, { size: size * 1.2, han: true, align: 'right' });
    if (w < 540) return;
    write(
      `day ${L.d}${L.extra ? ', extra month' : ' of month ' + (L.m + 1)}`,
      right,
      15 + size * 1.5,
      { colour: SOFT, align: 'right' }
    );
    const red = s.days.some(d => d.eclipse && !d.eclipse.sun && d.turn > front && d.turn < front + N - .4),
      sample = (d, x, y, text, colour = '#5a6da8') => {
        const first = x < X;
        if (d.eclipse) shine(c, s, x, y, 13, 1);
        behind(c, d, x, y, 5);
        k.dot(x, y, 4.5, colour);
        write(text, x + (first ? 16 : -16), y + .5, { colour: SOFT, align: first ? 'left' : 'right' });
      };
    sample({ feast: true }, left + 11, h - 36, 'lunar new year');
    sample({ season: true }, left + 11, h - 14, 'solstice, equinox');
    sample({ eclipse: { sun: true, size: 1.03, side: 1 } }, right - 11, h - (red ? 36 : 14), 'solar eclipse');
    if (red) sample({}, right - 11, h - 14, 'lunar eclipse', '#b06a50');
  }
};
