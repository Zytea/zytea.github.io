/* A year of moons: the sky round the Earth, seen from high above its north pole. The Earth is in the middle and the
   Sun below, so the lower half is day and white, the upper half night and blue. Every day of the coming thirteen months
   (fewer where it is narrow) is one small Moon on a string that winds inwards, one turn for one month of the Moon. It
   stands in its true direction from the Earth, so all new Moons meet below and all full ones above, and it looks as it
   does from the northern half of the Earth. The hand runs through the day in question to the ring of the constellations,
   and where it ends, there stands the Moon. Seen from the Earth the Sun wanders along that ring once in a year; here the
   Sun stays below and the ring turns.

   The numbers: Sun, Moon and stars come from ../sky.js; its new and full Moons of 2026 to 2028 are at most 24 minutes
   away from the table of the US Naval Observatory. The dates in the corner and the eclipses follow Jean Meeus,
   Astronomical Algorithms, chapters 49 and 54: at most 2 minutes from that table, and the same eclipses as in NASA's lists
   from 2021 to 2050, but without those in the half-shadow. The Chinese months follow the rule of that calendar and agree
   with the Hong Kong Observatory on every day from 2026 to 2050. A day begins at midnight in UTC+8. Seas and craters lie
   where the gazetteer of the International Astronomical Union has them.

   To change it: `measure` says how many months there are and how large everything is, `behind` draws the marks of the
   special days, `engraved` the large Moon: lines on one slope, the thicker the darker the place under them. */
import { MONTHS, ZONE, chance, clock, fourStar, wrap } from '../draw.js';
import { bodies, constellations, house, sunAt } from '../sky.js';
import { FACE, HERS, INK, LIGHT, PAGE, PI, RED, SOFT, SONG, TAU, clamp, ink, kit, mix, mod, sides, smooth } from './kit.js';
const { sin, cos, atan2, hypot, min, max, abs, floor, round, ceil, sqrt, exp } = Math, D = PI / 180, DAY = 864e5, MONTH = 29.530589;
const SEASONS = [
  ['spring equinox', '春分'], ['summer solstice', '夏至'], ['autumn equinox', '秋分'], ['winter solstice', '冬至']
];
const list = t => t.trim().split(/\s+/).map(q => q.split(',').map(Number));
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
const RAYS = list('-43,-11,1 10,-20,.8 8,-38,.6 24,-47,.7 16,47,.4 -9,61,.3');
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
// n by n places on it. a: how bright the ground is, h: how much it leans to the west, for the rims of the craters. It is
// worked out row by row, for a few milliseconds in every picture (more), so that the page never stands still for it
function face(n) {
  const R = n / 2 - 1, f = { n, a: new Float32Array(n * n).fill(.96), h: new Float32Array(n * n), done: 0 }, slope = new Float32Array(n * n);
  const seas = SEAS.map(([a, b, w, k]) => { const e = 1 / (4 * sin(w * D / 4) ** 2); return [...spot(a, b), e, k / 10, sqrt(3 / e)]; }),
    rays = RAYS.map(([a, b, k]) => [...spot(a, b), k]);
  for (const [lat, lon, d] of PITS) {
    const [X, Y, Z] = spot(lat, lon), q = d * 5 / 1737.4, far = q * 1.7 * R, cx = n / 2 + X * R, cy = n / 2 - Y * R;
    for (let j = max(0, floor(cy - far)); j < min(n, cy + far); j++)
      for (let i = max(0, floor(cx - far)); i < min(n, cx + far); i++) {
        const x = (i + .5 - n / 2) / R, y = (n / 2 - j - .5) / R, zz = 1 - x * x - y * y,
          l = zz < .02 ? 9 : hypot(x - X, y - Y, sqrt(zz) - Z) + 1e-6, t = l / q;
        if (t < 1.7) slope[j * n + i] -= (t < 1 ? t * t * (1 - t) * 5 : -.4 * sin(PI * (t - 1) / .7)) * (x - X) / l;
      }
  }
  const row = j => {
    const y = (n / 2 - j - .5) / R, near = seas.filter(q => abs(q[1] - y) < q[5] + .12);
    for (let i = 0; i < n; i++) {
      const x = (i + .5 - n / 2) / R, zz = 1 - x * x - y * y;
      if (zz < 0) continue;
      const z = sqrt(zz), a = noise(x * 5 + 9, y * 5), b = noise(x * 11, y * 11 + 5), e = noise(x * 25 + 3, y * 25),
        u = x + .12 * a + .07 * b + .03 * e, v = y + .12 * noise(x * 5 + 30, y * 5 + 7) + .07 * noise(x * 11 + 50, y * 11 + 17) - .03 * e;
      let sea = 0;
      for (const [X, Y, Z, w, dark, far] of near) {
        if (abs(u - X) > far) continue;
        const t = ((u - X) ** 2 + (v - Y) ** 2 + (z - Z) ** 2) * w;
        if (t < 3) { const k = dark / (1 + t * t * t); sea = max(sea, 1.12 * k) + .06 * k; }
      }
      const mare = smooth(.24, .84, sea + .2 * a + .2 * b + .2 * e) * (.5 + .4 * min(1.2, sea) + .4 * a), m = j * n + i;
      let tone = .96 + .12 * b + .1 * e - mare * (.62 + .1 * b);
      for (const [X, Y, Z, k] of rays) {
        const d = 1 - x * X - y * Y - z * Z;
        if (d < .06) tone += k * (.3 * exp(-d / .0012) + .14 * exp(-d / .012));
      }
      f.a[m] = tone;
      f.h[m] = slope[m] * (1 - .3 * mare) + (e - noise(x * 25 + 3.6, y * 25)) * .5 * (1 - mare);
    }
  };
  f.more = ms => { for (const end = performance.now() + ms; f.done < n && performance.now() < end;) row(f.done++); };
  return f;
}
// the part of a Moon that the Sun shines on. turn: 0 new, .5 full
function shone(g, turn, x, y, r) {
  const c = cos(turn * TAU), waxing = mod(turn, 1) < .5;
  g.beginPath();
  g.arc(x, y, r, -PI / 2, PI / 2, !waxing);
  g.ellipse(x, y, abs(c) * r, r, 0, PI / 2, -PI / 2, c > 0 === waxing);
}
const disc = (g, x, y, r, colour) => {
  g.beginPath();
  g.arc(x, y, max(r, 0), 0, TAU);
  g.fillStyle = colour;
  g.fill();
};
function moon(g, turn, x, y, r, width = .9) {
  disc(g, x, y, r, INK);
  shone(g, turn, x, y, r - width);
  g.fillStyle = LIGHT;
  g.fill();
}
function engraved(g, { n, a, h }, turn, X, Y, r) {
  const s = sin(turn * TAU), c = cos(turn * TAU), gap = max(2.3, r / 34), R = n / 2 - 1;
  moon(g, turn, X, Y, r, 1.4);
  g.save();
  shone(g, turn, X, Y, r - .5);
  g.clip();
  g.beginPath();
  for (let q = gap / 2 - r; q < r; q += gap) {
    const half = sqrt(r * r - q * q);
    let run = [];
    const end = () => {
      if (run.length > 1) {
        run.forEach(([x, y, w], i) => g[i ? 'lineTo' : 'moveTo'](x + .8 * w, y + .6 * w));
        for (const [x, y, w] of run.reverse()) g.lineTo(x - .8 * w, y - .6 * w);
        g.closePath();
      }
      run = [];
    };
    for (let t = -half; t <= half; t += 1.5) {
      const x = q * .8 + t * .6, y = q * .6 - t * .8, u = x / r, z = sqrt(max(0, 1 - u * u - (y / r) ** 2)),
        m = clamp(round(y / r * R + n / 2 - .5), 0, n - 1) * n + clamp(round(u * R + n / 2 - .5), 0, n - 1),
        high = u * s - z * c + h[m] * s * .1, sun = high > 0 ? min(1, high / (high + z) * 4.2) : 0,
        w = clamp(1.04 - sun * sun * (3 - 2 * sun) * (.84 + .16 * z) * a[m], 0, 1) * gap * .56;
      if (w > .13) run.push([X + x, Y + y, w]); else end();
    }
    end();
  }
  g.fillStyle = INK;
  g.fill();
  g.restore();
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
    rim = w / 2 - (small ? 3 : 4),
    band = small ? 22 : max(25, .034 * w),
    R = rim - band,
    R0 = R - max(small ? 16 : 24, .035 * w),
    hole = small ? .16 * w : max(96, .165 * w),
    hub = hole - (small ? 6 : 9),
    Q = small ? .6 : .52,
    gap = 2 * (R0 - hole) / (N * (1 + Q)),
    bend = gap * (1 - Q) / (2 * N);
  const size = small ? 14 : max(14.5, w * .0165),
    room = sqrt(hub * hub - 900) + hub - 26 - 3.95 * size,
    hero = small ? .115 * w : min(.092 * w, room / 2),
    letters = small ? 12.5 : max(14, w * .0155),
    at = (t, r) => [w / 2 + r * sin(t * TAU), h / 2 + r * cos(t * TAU)],
    mid = R + band / 2 - 2,
    signs = SIGNS.map(z => called(z, letters, mid)),
    taken = signs.flatMap(({ t, long }) => Array.from({ length: 13 }, (_, i) =>
      [...at(t + (i / 12 - .5) * long / R / TAU, mid), letters * .65])),       // no star behind a name
    stars = new Path2D(),
    edges = SIGNS.map(z => z.from).filter(t => {
      const [x, y] = at(t, mid);
      return taken.every(q => hypot(q[0] - x, q[1] - y) > 13);
    });
  for (const { lon, lat, mag } of SIGNS.flatMap(z => z.stars).sort((a, b) => a.mag - b.mag)) {
    const v = clamp((4.6 - mag) / 3.6, .15, 1) * (small ? 2.6 : 3.8) + 1.7,
      [x, y] = at(lon / TAU, mid + lat / D / 20 * (band / 2 - 7));
    if (abs(lat) < 20.5 * D && taken.every(q => hypot(q[0] - x, q[1] - y) > q[2] + v)) {
      fourStar(stars, x - w / 2, y - h / 2, v * 1.25, v * .5);
      taken.push([x, y, v]);
    }
  }
  Object.assign(s, {
    w, h, dpr, N, rim, band, R, R0, hole, hub, gap, hero, size, signs, stars, edges, at, mid, letters,
    rise: small ? 0 : hub - 14 - hero - (room - 2 * hero) / 2,
    face: s.face || face(260),
    sheets: {},
    strung: '',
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
/* What marks a special day: a white star behind the Moon at an equinox or a solstice, a black one at the lunar new year, and
   at an eclipse of the Sun the Sun itself with its rays. At an eclipse of the Moon the shadow of the Earth lies on it, 2.6
   times as wide as the Moon, as deep in as it gets */
function behind(g, d, x, y, r, large) {
  const { size, side, kind, sun } = d.eclipse || {};
  if (!large && (d.season || d.feast)) {
    g.beginPath();
    fourStar(g, x, y, 2.5 * r, 1.75 * r);
    g.fillStyle = d.feast ? INK : LIGHT;
    g.fill();
    g.lineWidth = 1;
    g.strokeStyle = INK;
    g.stroke();
  }
  if (!sun) return;
  const part = kind === 'partial', R = r * (part ? 1 : size > 1 ? .965 : 1.075), off = part ? 2 * r * (1 - size) : 0,
    X = x - off * .8, Y = y + off * .6 * (side > 0 ? 1 : -1), n = large ? 36 : 12;
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU, l = R * (large ? i % 2 ? 1.14 : 1.24 : i % 2 ? 1.5 : 1.85), b = R * (large ? .035 : .16);
    g.moveTo(X + R * cos(a) - b * sin(a), Y + R * sin(a) + b * cos(a));
    g.lineTo(X + l * cos(a), Y + l * sin(a));
    g.lineTo(X + R * cos(a) + b * sin(a), Y + R * sin(a) - b * cos(a));
  }
  g.fillStyle = INK;
  g.fill();
  disc(g, X, Y, R + 1, INK);
  disc(g, X, Y, R, LIGHT);
}
function shadow(g, { eclipse: e }, x, y, r) {
  if (!e || e.sun) return;
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.clip();
  disc(g, x, y + max(0, 3.6 - 2 * e.size) * r * (e.side > 0 ? 1 : -1), 2.6 * r, INK);
  g.restore();
  g.beginPath();                                                       // so that it is not taken for a new Moon
  g.arc(x, y, r * .5, 0, TAU);
  g.lineWidth = max(1, r * .12);
  g.strokeStyle = LIGHT;
  g.stroke();
}
// what never moves: night above, day below, and the ring round them, with a tick for every day since the new Moon
function dial(g, { w, h, rim, R, at }) {
  const X = w / 2, Y = h / 2, hair = (r, width) => {
    g.beginPath();
    g.arc(X, Y, r, 0, TAU);
    g.lineWidth = width;
    g.strokeStyle = INK;
    g.stroke();
  };
  disc(g, X, Y, rim, LIGHT);
  g.beginPath();
  g.arc(X, Y, R, PI, TAU);
  g.fillStyle = HERS;
  g.fill();
  hair(rim, 2.4);
  hair(R, 1.6);
  g.beginPath();
  g.moveTo(X - R, Y);
  g.lineTo(X + R, Y);
  for (let d = 0; d < 30; d++) { g.moveTo(...at(d / MONTH, R)); g.lineTo(...at(d / MONTH, R - (d % 5 ? 4 : 8))); }
  g.lineWidth = 1;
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
  const { N, rho } = s,
    off = q => lens ? hypot(q[0] - lens.x, q[1] - lens.y) / lens.reach : 1,
    to = q => lens ? aside(q, lens) : q,
    size = d => d.r * (d.i === T0 ? 1.4 : min(1, .84 + .16 * off(d.q))),
    near = s.days.filter(d => all || off(d.q) < 2.3);
  g.beginPath();
  for (let i = 1; i < near.length; i++) {
    const a = near[i - 1], b = near[i];
    if (b.i !== a.i + 1 || b.named || a.turn < front - .001) continue;
    const cut = d => ((lens?.i === d.i ? lens.r + 2 : size(d)) + 1.6) / TAU / rho(d.turn - front), A = a.turn + cut(a), B = b.turn - cut(b);
    if (B > A) for (let j = 0; j < 5; j++) g[j ? 'lineTo' : 'moveTo'](...to(s.place(mix(A, B, j / 4))));
  }
  g.lineWidth = 1;
  g.strokeStyle = INK;
  g.stroke();
  for (const d of near) {
    const [x, y] = to(d.q), r = size(d);
    if (d.turn < front && d.i !== T0) {                                                  // days gone by
      g.beginPath();
      g.arc(x, y, d.r - .5, 0, TAU);
      g.lineWidth = 1;
      g.strokeStyle = ink(.7);
      if (d.turn - front > -.6) g.stroke();
    }
    if (!(d.turn - front > -.001) || d.i === lens?.i || d.turn - front > N - .05) continue;
    if (d.events.length) behind(g, d, x, y, r);
    moon(g, d.turn, x, y, r);
    shadow(g, d, x, y, r);
    if (d.i === T0) {
      g.beginPath();
      g.arc(x, y, r + 2.6, 0, TAU);
      g.lineWidth = 2;
      g.strokeStyle = RED;
      g.stroke();
    }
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
  const to = (t, r) => aside(s.at(t, r), lens);
  g.font = `500 ${s.letters}px ${FACE}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.strokeStyle = g.fillStyle = INK;
  g.lineWidth = 1;
  g.beginPath();
  for (const { t, l, half, tick } of s.months)
    for (const e of half ? [t - half, t + half] : [t]) {
      g.moveTo(...to(e, l - tick));
      g.lineTo(...to(e, l + tick));
    }
  g.stroke();
  for (const { name, t, l, half } of s.months) {
    if (!half) continue;
    const gaps = [-1, -.5, 0, .5, 1].map(e => to(t + e * half, l));
    if (min(...gaps.map(([x, y]) => hypot(x - lens.x, y - lens.y))) - lens.r - s.letters / 2 > 3) along(g, gaps[2], t, name);
  }
}
// the constellations on the ring, and the Sun
function belt(g, s, sun, here) {
  const { w, h, R, rim, band, at, mid } = s, k = kit(g), [x, y] = at(0, mid);
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(sun);
  g.fillStyle = INK;
  g.fill(s.stars);
  g.restore();
  g.beginPath();
  for (const e of s.edges) {
    const t = e - sun / TAU;
    g.moveTo(...at(t, R));
    g.lineTo(...at(t, rim));
  }
  g.lineWidth = 1;
  g.strokeStyle = INK;
  g.stroke();
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  for (const z of s.signs) {
    const from = z.t - sun / TAU, above = cos(from * TAU) < 0;
    g.fillStyle = z.name === here ? INK : SOFT;
    for (const { text, font, wide, x } of z.words) {
      const t = from + (above ? -x : x) / mid / TAU;
      if (abs(wrap(t * TAU)) * mid - wide / 2 < band * .8) continue;          // it makes room for the Sun
      g.font = z.name === here ? font : font.replace(/^\d+/, '500');
      along(g, at(t, mid), t, text, above);
    }
  }
  disc(g, x, y, band * .62, LIGHT);
  k.sun(x, y, band * .26, { rays: 16, long: .9 });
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
      r = max(small ? 8 : 10, room(n1) * .74),
      lens = { x, y, r, reach: r * 3.8, i: day.i },
      tone = isNow ? RED : INK,
      { lit } = bodies(s.ms),
      hy = Y - rise,
      key = [front.toFixed(4), T0, c.measureText('March').width].join(),
      moved = s.strung !== key;
    if (moved) { s.strung = key; thread(s, c, front, today, T0); }
    c.lineCap = c.lineJoin = 'round';
    lay(sheet(s, 'dial', '', g => dial(g, s)));
    belt(c, s, s.sun, here);
    if (moved) strand(c, s, front, T0, lens, true);
    else {
      const layer = sheet(s, 'strand', key, g => strand(g, s, front, T0)), within = (r, out, draw) => {
        c.save();
        c.beginPath();
        if (out) c.rect(0, 0, w, h);
        c.arc(x, y, r, 0, TAU, out);
        c.clip();
        draw();
        c.restore();
      };
      within(lens.reach - .35, true, () => lay(layer));
      within(lens.reach, false, () => strand(c, s, front, T0, lens));
    }
    names(c, s, lens);
    // the hand leaves out the names that it would cross
    const words = s.months.filter(m => m.half && abs(wrap((m.t - s.turn) * TAU)) < m.half * TAU + 2 / m.l).map(m => m.l).reverse(),
      hand = (a, b) => {
        for (const l of [...words, 1e4]) {
          const e = min(b, l - .62 * s.letters);
          if (e > a + 1) k.line([at(s.turn, a), at(s.turn, e)], 2, tone);
          a = max(a, l + .62 * s.letters);
        }
      };
    k.disc(X, Y, hub, LIGHT, 1.6);
    hand(hub, s.len - r - 3);
    if (R - s.len - r > 5) hand(s.len + r + 3, R);
    {
      const q = small ? 7 : 11, e = .42 * q / R / TAU;
      k.path([at(s.turn, R), at(s.turn + e, R - q), at(s.turn - e, R - q)], true);
    }
    c.fillStyle = tone;
    c.fill();
    // the Moon of that day on the string, a little larger, and once more in the middle as an engraving
    k.disc(x, y, r + 4.5, LIGHT, 2, tone);
    behind(c, day, x, y, r);
    moon(c, s.turn, x, y, r);
    shadow(c, day, x, y, r);
    const large = day.eclipse?.sun ? hero * .82 : hero;                         // the rays need room above the date
    behind(c, day, X, hy, large, true);
    s.face.more(o.still ? 1e4 : 6);
    engraved(c, s.face, s.turn, X, hy, large);
    shadow(c, day, X, hy, large);
    const event = day.events[0]?.[0],
      where = event || 'in front of ' + here,
      share = day.eclipse && !day.eclipse.sun ? 'full Moon' : round(lit * 100) + '% lit',
      date = clock(s.ms).date,
      L = lunar(day.i),
      special = day.events.map(e => e[1]).join(' '),
      base = hy + hero + 6 + size,
      [left, right] = sides(w, small),
      write = (t, x, y, more) => k.text(t, x, y, { size, halo: false, ...more }),
      beside = (t, x, y, more) => write(t, x, y, { colour: PAGE, ...more });                // in the corners, where the page itself is
    if (small) {
      beside(w < 340 ? clock(s.ms).day : date, left, 12, { weight: 600 });
      beside(share, right, 12, { align: 'right' });
      beside(special || SIGNS.find(z => z.name === here).han, left, h - 28, { han: true });
      beside(where, left, h - 12);
      beside(L.text, right, h - 28, { han: true, align: 'right' });
      beside('Chinese date', right, h - 12, { align: 'right' });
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
      disc(c, left + 8, y, 9, LIGHT);
      moon(c, q, left + 8, y, 7.5);
      c.font = `500 ${size}px ${FACE}`;
      const l = c.measureText(text + ' ').width;
      beside(text, left + 23, y);
      beside(han, left + 23 + l, y, { han: true });
      beside(clock(ms).day, left + 29 + l + size, y);
    });
    beside(`${L.text} ${special}`.trim(), right, 13, { size: size * 1.2, han: true, align: 'right' });
    if (w < 540) return;
    beside(
      `day ${L.d}${L.extra ? ', extra month' : ' of month ' + (L.m + 1)}`,
      right,
      15 + size * 1.5,
      { align: 'right' }
    );
    const dark = s.days.some(d => d.eclipse && !d.eclipse.sun && d.turn > front && d.turn < front + N - .4),
      sample = (d, turn, x, y, text) => {
        const first = x < X;
        disc(c, x, y, 11.8, LIGHT);                                               // a coin of the ground on which it stands above
        behind(c, d, x, y, 4.3);
        moon(c, turn, x, y, 4.3);
        shadow(c, d, x, y, 4.3);
        beside(text, x + (first ? 18 : -18), y + .5, { align: first ? 'left' : 'right' });
      };
    sample({ feast: true }, 0, left + 13, h - 40, 'lunar new year');
    sample({ season: true }, .25, left + 13, h - 14, 'solstice, equinox');
    sample({ eclipse: { sun: true, size: 1.03, side: 1 } }, 0, right - 13, h - (dark ? 40 : 14), 'solar eclipse');
    if (dark) sample({ eclipse: { size: 1.2, side: 1 } }, .5, right - 13, h - 14, 'lunar eclipse');
  }
};
