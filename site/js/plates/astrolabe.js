/* The sky folded flat: an astrolabe that works. A fixed plate for one latitude, the turning net of stars (the rete)
   over it, a rule, and 24 hours round the rim. What is fixed is drawn in ink, what turns is brass.

   The fold    a stereographic projection from the south pole of the sky on to the plane of the equator: a star with
               declination d lands tan(45 - d/2) from the middle, and every circle in the sky stays a circle on the
               brass. The plate ends at the tropic of Capricorn
   The plate   PHI, 35 degrees north. South is at the top and east on the left, as on every astrolabe: the sky seen
               from outside. Heights above the horizon every 5 and 10 degrees, directions every 15; under the horizon
               the twelve hours of the night and, dashed, where dusk ends and dawn begins, 18 degrees down
   The stars   J2000 positions and magnitudes, as in sky.js. Add one by adding a line to STARS: its pointer grows out
               of the ring that is named last
   The time    the place of the Sun (the approximate formula of the US Naval Observatory, good to a minute of arc),
               so the rule shows the time by the Sun, as a sundial would. It begins today at dusk and runs SPEED
               degrees in a second; every whole turn is one day more */
import { BRASS, INK, PAPER, PI, RED, SOFT, TAU, FACE, SONG, mod, sides, smooth } from './kit.js';

const { sin, cos, tan, atan2, asin, acos, hypot, min, max, abs, floor, round, exp } = Math,
  D = PI / 180,
  PHI = 35 * D,
  EPS = 23.44 * D,
  SPEED = 1.1,
  BELT = 7 * D,
  CAP = tan(PI / 4 + EPS / 2);
const STARS = `
  Sirius|天狼|6.7525|-16.716|-1.5|rim
  Arcturus|大角|14.261|19.182|0|equ
  Vega|织女一|18.6156|38.784|0|pol
  Capella|五车二|5.2782|45.998|.1|inn
  Rigel|参宿七|5.2423|-8.202|.1|rim
  Procyon|南河三|7.655|5.225|.3|ecl
  Betelgeuse|参宿四|5.9195|7.407|.4|ecl
  Altair|河鼓二|19.8464|8.868|.8|equ
  Aldebaran|毕宿五|4.5987|16.509|.9|ecl
  Spica|角宿一|13.4199|-11.161|1|ecl
  Deneb|天津四|20.6905|45.28|1.3|pol
  Regulus|轩辕十四|10.1395|11.967|1.4|ecl
  Castor|北河二|7.5767|31.888|1.6|inn
  Dubhe|天枢|11.0621|61.751|1.8|pol
  Alkaid|摇光|13.7923|49.313|1.9|pol
  Alphard|星宿一|9.4598|-8.659|2|rim
  Diphda|土司空|.7265|-17.987|2|rim
  Rasalhague|侯|17.5822|12.56|2.1|equ
  Algol|大陵五|3.1361|40.956|2.1|inn
  Markab|室宿一|23.0794|15.205|2.5|equ`.trim().split(/\n\s*/).map(t => {
  const [name, han, ra, dec, mag, on] = t.split('|');
  return { name, han, ra: ra * 15 * D, dec: dec * D, mag: +mag, on };
});
const SIGNS = ('Aries 白羊,Taurus 金牛,Gemini 双子,Cancer 巨蟹,Leo 狮子,Virgo 室女,Libra 天秤,Scorpio 天蝎,'
  + 'Sagittarius 人马,Capricorn 摩羯,Aquarius 宝瓶,Pisces 双鱼').split(',').map(t => t.split(' ')),
  MONTHS = 'January,February,March,April,May,June,July,August,September,October,November,December'.split(',');
const GLYPHS = [
  'M-7-3C-9-9-1-10 0 8C1-10 9-9 7-3',
  'M-7-9C-5-1 5-1 7-9M5 3A5 5 0 1 1-5 3A5 5 0 1 1 5 3',
  'M-7-8Q0-5 7-8M-7 8Q0 5 7 8M-3-6.6V6.6M3-6.6V6.6',
  'M-2-3A2.6 2.6 0 1 1-7.2-3A2.6 2.6 0 1 1-2-3M-7-4.5C-4-9 4-8 8-4M2 3A2.6 2.6 0 1 1 7.2 3A2.6 2.6 0 1 1 2 3M7 4.5C4 9-4 8-8 4',
  'M-2.6 3.5A2.7 2.7 0 1 1-8 3.5A2.7 2.7 0 1 1-2.6 3.5C-3 0-6-3-4-6.5C-1-10 6-8 4-2C3 1 1 4 2 7C3 9.5 6 9 7.5 6.5',
  'M-9-6Q-7-7-6.6-4V6M-6.6-4Q-4-9-2.6-4V6M-2.6-4Q0-9 1.4-4V4Q1.6 8 6 9M1.4-3Q6-7 6.6-2Q6.6 4-1 8.6',
  'M-8 7H8M-8 3H-3C-7-2-4-7.5 0-7.5C4-7.5 7-2 3 3H8',
  'M-9-6Q-7-7-6.6-4V6M-6.6-4Q-4-9-2.6-4V6M-2.6-4Q0-9 1.4-4V4Q1.6 7 4.6 7H8.4M6 4.4L8.6 7L6 9.6',
  'M-7 7L7-7M.5-7H7V-.5M-6-1.5L1.5 6',
  'M-9-6Q-6-7-5.6-3V4M-5.6-3Q-3-8-1-4Q0 0 .4 4Q0 9-4 8.6M.4 3A3.4 3.4 0 1 1 3.6 7Q1.4 6.6 .4 3',
  'M-8-2L-4.6-5L-1.4-2L2-5L5.2-2L8-4.6M-8 4.4L-4.6 1.4L-1.4 4.4L2 1.4L5.2 4.4L8 1.8',
  'M-6-8Q1 0-6 8M6-8Q-1 0 6 8M-7 0H7'
];
const LIGHT = [
  [0, '255,252,243,.97'], [.1, '236,218,180,.95'], [.2, '212,183,128,.9'], [.34, '245,234,208,.95'],
  [.5, '255,252,243,.97'], [.62, '229,208,166,.94'], [.72, '212,183,128,.9'], [.86, '245,234,208,.95'],
  [1, '255,252,243,.97']
];      // how turned brass shines, once round
const SEATS = [[1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1], [0, -1], [0, 1]],
  PLAIN = '500 SIZEpx ' + FACE,
  HAN = '600 SIZEpx ' + SONG;

const ease = smooth, grey = a => `rgba(20,26,51,${a})`;
// how far from the middle a declination lands; 1 is the edge of the plate
const far = dec => tan(PI / 4 - dec / 2) / CAP;
const onNet = (ra, dec) => [-far(dec) * sin(ra), -far(dec) * cos(ra)];
const fromEcliptic = (lon, lat = 0) => {
  const x = cos(lat) * cos(lon), y = cos(lat) * sin(lon), z = sin(lat);
  return [atan2(y * cos(EPS) - z * sin(EPS), x), asin(y * sin(EPS) + z * cos(EPS))];
};
// above the horizon, for an hour angle H
const height = (H, dec) => asin(sin(PHI) * sin(dec) + cos(PHI) * cos(dec) * cos(H));
// the degree of the zodiac that comes up in the east: the ascendant of the astrologers
const rising = lst => mod(atan2(cos(lst), -(sin(lst) * cos(EPS) + tan(PHI) * sin(EPS))), TAU);
const ringAt = lat => {
  const a = far(lat - EPS), b = far(lat + EPS);
  return [(a - b) / 2, (a + b) / 2];
};      // the circle of one ecliptic latitude: where its middle is, and how wide
const RINGS = { rim: [0, .972], ecl: ringAt(0), inn: ringAt(BELT), equ: [0, far(0) - .018], pol: [0, .125] };
const sunAt = ms => {
  const d = ms / 864e5 - 10957.5, g = (357.529 + .98560028 * d) * D;
  return mod(280.459 + .98564736 * d + 1.915 * sin(g) + .02 * sin(2 * g), 360) * D;
};
const almu = h => {
  const s = (sin(PHI) + sin(h)) * CAP, y = cos(PHI) / s, r = cos(h) / s;
  return [y, r, y + r < 1 ? PI : acos((y * y + r * r - 1) / (2 * y * r))];
};      // the circle of one height: how far up its middle is, how wide it is, and how much of it lies on the plate
const shine = (c, turn, x, y) => {
  if (!c.createConicGradient) return 'rgba(240,226,196,.95)';
  const g = c.createConicGradient(turn - .9, x, y);
  LIGHT.forEach(([a, v]) => g.addColorStop(a, `rgba(${v})`));
  return g;
};

// everything that never changes its shape, as paths in pixels round the middle
function build(w, small) {
  const Ro = w * .422,
    R = Ro - (small ? 30 : 18 + .03 * w),
    P = () => new Path2D(),
    S = v => v * R,
    m = { Ro, R, cx: w / 2, cy: w * .56 },
    px = 1 / R;
  const lines = (p, pts) => pts.forEach(([x, y], i) => i ? p.lineTo(S(x), S(y)) : p.moveTo(S(x), S(y))),
    ring = (p, x, r) => { p.moveTo(S(x + r), 0); p.arc(S(x), 0, S(r), 0, TAU); };
  // the plate
  const level = (p, h) => {
    const [y, r, g] = almu(h * D);
    p.moveTo(S(r * sin(g)), S(-y + r * cos(g)));
    p.arc(0, S(-y), S(r), PI / 2 - g, PI / 2 + g);
    return p;
  };
  m.fine = P();
  m.main = P();
  m.dirs = P();
  m.night = P();
  m.sky = P();
  m.horizon = level(P(), 0);
  m.dusk = level(P(), -18);
  m.shore = [.8, 1.9, 3.3].map(h => level(P(), h));
  for (let h = 5; h < 90; h += 5) level(h % 10 ? m.fine : m.main, h);
  for (let a = 0; a < 360; a += 15) {
    const pts = [];
    for (let h = 0; h <= (a % 45 ? 80 : 88); h += .5) {
      const d = asin(sin(h * D) * sin(PHI) + cos(h * D) * cos(PHI) * cos(a * D)),
        H = atan2(-sin(a * D) * cos(h * D), sin(h * D) * cos(PHI) - cos(h * D) * sin(PHI) * cos(a * D)),
        r = far(d);
      if (r <= 1 && (!pts.length || h % 4 === 0)) pts.push([r * sin(H), -r * cos(H)]);
    }
    lines(m.dirs, pts);
  }
  {
    const [y, r, g] = almu(0), q = atan2(-y + r * cos(g), -r * sin(g));
    m.sky.arc(0, S(-y), S(r), PI / 2 - g, PI / 2 + g);
    m.sky.arc(0, 0, R, q, -PI - q);
    m.zenith = S(-far(PHI));
    m.north = S(r - y);
  }
  for (let i = 1; i < 12; i++)
    lines(
      m.night,
      Array.from(
        { length: 13 },
        (_, j) => {
          const d = EPS * (1 - j / 6), H0 = acos(-tan(PHI) * tan(d)), H = H0 + (TAU - 2 * H0) * i / 12;
          return [far(d) * sin(H), -far(d) * cos(H)];
        }
      )
    );
  // the rim: hours in steps of ten minutes inside, a track of degrees outside
  m.ticks = P();
  m.hours = P();
  const mark = (p, a, from, to) => { p.moveTo(from * sin(a), -from * cos(a)); p.lineTo(to * sin(a), -to * cos(a)); };
  for (let i = 0; i < 144; i++)
    mark(
      i % 6 ? m.ticks : m.hours,
      i * 2.5 * D,
      R + 2.5,
      R + 2.5 + (small ? i % 6 ? i % 3 ? 1.6 : 2.2 : 3.2 : i % 6 ? i % 3 ? 4 : 6.5 : 10)
    );
  for (let i = 0; i < 360; i += small ? 5 : 1) mark(i % 15 ? m.ticks : m.hours, i * D, Ro, Ro - 3.5);
  // the net: one sheet of metal with holes
  m.scale = P();
  m.signs = P();
  m.metal = P();
  m.fins = P();
  m.folds = P();
  m.rings = P();
  m.gleam = P();
  const [e0, r0] = RINGS.ecl,
    [e1, r1] = RINGS.inn,
    bar = (x0, y0, x1, y1) => { lines(m.metal, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]); m.metal.closePath(); };
  for (let l = 0; l < 360; l += small ? 10 : 2) {
    const b = l % 30 ? l % 10 ? 1.1 : 2 : BELT / D;
    lines(l % 30 ? m.scale : m.signs, [onNet(...fromEcliptic(l * D)), onNet(...fromEcliptic(l * D, b * D))]);
  }
  bar(-far(EPS), -.006, -.125, .006);
  bar(.125, -.006, e1 + r1, .006);
  bar(-.006, -far(0), .006, -.125);
  bar(-.006, .125, .006, far(0));
  m.metal.moveTo(0, S(-far(0)));
  m.metal.arc(0, 0, S(far(0)), -PI / 2, PI / 2);
  m.metal.arc(0, 0, S(far(0) - .018), PI / 2, -PI / 2, true);
  m.metal.closePath();
  for (const [x, r] of [[e0, r0], [e1, r1], [0, 1], [0, .972], [0, .125], [0, .098]]) ring(m.rings, x, r);
  for (const [x, r] of [[e0, r0 - 1.7 * px], [e1, r1 + 1.7 * px], [0, 1 - 1.7 * px], [0, .125 - 1.5 * px]])
    ring(m.gleam, x, r);
  // a pointer peels off its ring: both of its edges leave along the ring, one a little later, and they meet in the
  // star. It is folded along the middle, and one half shines
  m.stars = STARS.map(t => {
    const [x, y] = onNet(t.ra, t.dec),
      [cx, r] = RINGS[t.on],
      a = atan2(y, x - cx),
      gap = abs(hypot(x - cx, y) - r),
      edge = b => {
        const ax = cx + r * cos(b),
          ay = r * sin(b),
          tx = -sin(b),
          ty = cos(b),
          d = hypot(x - ax, y - ay),
          k = d / (2 * max(.45, ((x - ax) * tx + (y - ay) * ty) / d));
        return [S(ax), S(ay), S(ax + tx * k), S(ay + ty * k)];
      };
    const lead = max(.04, gap * 1.45 / r),
      p = edge(a - lead),
      q = edge(a - lead + min(lead * .5, (.022 + .18 * gap) / r)),
      e = p.map((v, i) => (v + q[i]) / 2),
      leaf = (g, q) => {
        g.moveTo(p[0], p[1]);
        g.quadraticCurveTo(p[2], p[3], S(x), S(y));
        g.quadraticCurveTo(q[2], q[3], q[0], q[1]);
        g.closePath();
      };
    leaf(m.fins, q);
    leaf(m.folds, e);
    const spine = [.12, .24, .36, .48, .6, .72, .84, 1].map(v => [x, y].map((tip, n) =>
      // eight places along it, so that words can keep clear of it
      (1 - v) ** 2 * e[n] + 2 * v * (1 - v) * e[n + 2] + v * v * S(tip)));
    return { ...t, spine, r: far(t.dec), size: (small ? 3.6 : 5.2) + max(0, 2.2 - t.mag) * (small ? .9 : 1.7) };
  });
  m.glyphs = GLYPHS.map((g, i) => {
    const a = onNet(...fromEcliptic((i * 30 + 15) * D, BELT * .06)),
      b = onNet(...fromEcliptic((i * 30 + 15) * D, BELT)),
      n = hypot(b[0] - a[0], b[1] - a[1]);
    return {
      p: new Path2D(g),
      x: S((a[0] + b[0]) / 2),
      y: S((a[1] + b[1]) / 2),
      turn: atan2(b[1] - a[1], b[0] - a[0]) - PI / 2,
      k: S(n) * .66 / 20
    };
  });
  // words on the plate: text, place, slope and half its length
  const word = (a, b, x, y, turn = 0) => {
      const text = small ? a : `${a} ${b}`, half = (a.length * 3.8 + (small ? 0 : b.length * 6 + 2)) / R;
      return [text, x + (turn ? 0 : Math.sign(x) * half), y, turn, half];
    },
    along = (h, g) => {
      const [y, r] = almu(h * D), q = r + 13 / R;
      return [q * sin(g * D), q * cos(g * D) - y, -g * D];
    };
  m.words = [
    word('east', '东', -.672, 11 / R),
    word('west', '西', .672, 11 / R),
    word('north', '北', 0, m.north / R + 14 / R)
  ];
  if (w > 659)
    m.words.push(
      word('overhead', '天顶', 0, m.zenith / R - 13 / R),
      word('horizon', '地平', ...along(0, -21)),
      word('horizon', '地平', ...along(0, 21)),
      word('dawn begins', '晨', ...along(-18, -14.5)),
      word('dusk ends', '昏', ...along(-18, 14.5))
    );
  // the throne it hangs from: pointed arches, one inside the other. Each leaves the rim along the rim and climbs the
  // middle line
  m.throne = P();
  m.arches = P();
  m.hook = P();
  m.eye = P();
  const u = Ro / 100, T = (x, y) => [x * u, -Ro - y * u], n = small ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const v = 1 - i / n, a = 23 * (.38 + .62 * v) * D, x = 100 * sin(a), y = 100 * cos(a) - 100, h = 15.4 * v + .4;
    for (const s of [-1, 1]) {
      const p = i ? m.arches : m.throne;
      p.moveTo(...T(s * x, y));
      p.bezierCurveTo(...T(s * x * .2, y + .8 * x * tan(a)), ...T(0, h * .4), ...T(0, h));
    }
  }
  for (const [y, r, p] of [[23.1, 5.2, m.hook], [23.1, 3.9, m.hook], [17.6, 1.8, m.eye]]) {
    p.moveTo(r * u, -Ro - y * u);
    p.arc(0, -Ro - y * u, r * u, 0, TAU);
  }
  m.hang = -Ro - 23.1 * u;
  return m;
}

export default {
  ratio: 1,
  label: 'A working astrolabe for 35 degrees north: a net of twenty named stars and the ring of the zodiac turns '
    + 'over the lines of the horizon, and a rule through the Sun shows the hour',
  hint: 'Drag to turn the sky',
  start: () => ({ turn: 0, spin: 0, idle: 0, count: 0, names: {}, words: [], shown: [], wide: {} }),
  draw(k, s, o) {
    const { c } = k,
      { w, h, small } = o,
      [dx, dy] = o.drag,
      size = small ? 12 : max(12.5, w * .0135),
      faint = w < 560 ? 1.5 : w < 700 ? 1.95 : 9,
      both = w > 639;      // faint: stars weaker than this have no name; both: also in Chinese
    const font = (f, size) => { c.font = f.replace('SIZE', size); }, glide = o.dt ? 1 - exp(-o.dt * 9) : 1;
    if (s.w !== w) { s.w = w; s.m = build(w, small); }
    if (!s.from) {
      s.from = Date.now();
      const [ra, dec] = fromEcliptic(sunAt(s.from)),
        H = acos((sin(-12 * D) - sin(PHI) * sin(dec)) / (cos(PHI) * cos(dec)));
      s.lst = ra + H;
      s.clock = .5 + H / TAU;
    }      // today, when the Sun is 12 degrees down
    const m = s.m, { R, Ro, cx, cy } = m;
    // the hand takes the net and turns it: the place under the finger follows the finger. A pull straight out from
    // the middle would do nothing, so it counts as one along the top, or along the bottom if it began there
    if (dx || dy) {
      const p = o.pointer, x = p ? p[0] - cx : -R * .7, y = p ? p[1] - cy : -R * .7, r = max(hypot(x, y), R * .2);
      if (!s.side || s.idle > .2 || abs(y) > r * .4) s.side = y > 0 ? 1 : -1;
      const a = (x * dy - y * dx - s.side * x * (x * dx + y * dy) / R * max(0, .8 - abs(y) / r)) / r / r;
      s.turn += a;
      s.spin = o.dt ? s.spin * .5 + a / o.dt * .5 : 0;
      s.idle = 0;
    } else {
      s.idle += o.dt;
      if (o.still) s.spin = 0;
      if (s.idle > .03) s.turn += s.spin * o.dt;
      s.spin *= exp(-o.dt * 3);
    }
    // lst: how far the sky has turned. H: how far the Sun is past noon. asc: the degree that rises
    const on = o.time * SPEED * D + s.turn,
      lst = s.lst + on,
      days = on / TAU / 1.0027379,
      [sunRa, sunDec] = fromEcliptic(sunAt(s.from + days * 864e5)),
      H = lst - sunRa,
      hour = mod(12 + H / D / 15, 24),
      dark = 1 - ease(-14 * D, 3 * D, height(H, sunDec)),
      asc = rising(lst),
      cl = cos(lst),
      sl = sin(lst);
    const pen = (p, width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        p ? c.stroke(p) : c.stroke();
      },
      circle = (r, width, colour) => {
        c.beginPath();
        c.arc(0, 0, r, 0, TAU);
        pen(0, width, colour);
      };
    // how blue the sky is, q from the zenith, and the same colour for behind a name. Beside the sky it is paper
    const [hy, hr] = almu(0),
      veil = q => .03 + .06 * q * q + dark * (.04 + .4 * q * q),
      halo = (x, y) => {
        const sky = hypot(x, y) < R && hypot(x, y + hy * R) < hr * R,
          v = sky ? veil(hypot(x, y - m.zenith) / R / 1.3) : 0;
        return `rgba(${247 - 204 * v | 0},${249 - 170 * v | 0},${253 - 55 * v | 0},.86)`;
      };

    c.save();
    c.translate(cx, cy);
    c.lineCap = c.lineJoin = 'round';
    // the plate, and the sky on it: deep towards the horizon, blue by night
    c.beginPath();
    c.arc(0, 0, Ro, 0, TAU);
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fill();
    const sky = c.createRadialGradient(0, m.zenith, 0, 0, m.zenith, R * 1.3);
    for (const q of [0, .25, .5, .75, 1]) sky.addColorStop(q, `rgba(43,79,198,${veil(q).toFixed(3)})`);
    c.fillStyle = sky;
    c.fill(m.sky);
    pen(m.night, .7, grey(.2));
    c.setLineDash([2, 4]);
    pen(m.dusk, .9, grey(.5));
    c.setLineDash([]);
    pen(m.dirs, .6, grey(.24));
    if (!small) pen(m.fine, .5, grey(.16));
    pen(m.main, .8, grey(.34));
    if (!small) m.shore.forEach((p, i) => pen(p, .7, grey(.5 - i * .12)));
    circle(R * far(0), .8, grey(.4));
    circle(R * far(EPS), .8, grey(.4));
    c.beginPath();
    c.moveTo(0, -R);
    c.lineTo(0, R);
    c.moveTo(-R, 0);
    c.lineTo(R, 0);
    pen(0, .7, grey(.28));
    pen(m.horizon, 7, 'rgba(43,79,198,.12)');
    pen(m.horizon, 1.8, INK);
    // the rim and the throne
    circle(Ro, 1.2, INK);
    circle(Ro - 3.5, .6, INK);
    circle(R + 2.5, .7, INK);
    pen(m.ticks, .6, INK);
    pen(m.hours, 1.1, INK);
    pen(m.arches, .7, grey(.6));
    pen(m.throne, 1.1, INK);
    c.fillStyle = m.gold ||= shine(c, 0, 0, m.hang);
    c.fill(m.hook, 'evenodd');
    pen(m.hook, .9, BRASS);
    c.fillStyle = PAPER;
    c.fill(m.eye);
    pen(m.eye, .9, BRASS);
    const now = round(hour) || 24,
      hours = weight => font(PLAIN.replace('500', weight), small ? 12 : max(13, w * .0145)),
      numeral = i => {
        const a = (i - 12) * 15 * D, r = R + (small ? 16.2 : (Ro - R) * .6);
        c.fillText(i, r * sin(a), .5 - r * cos(a));
      };
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = INK;
    hours(450);
    for (let i = 1; i <= 24; i++) if (i !== now) numeral(i);
    // the words on the plate: each one fades before the brass or the rule covers it, and comes back when they have
    // passed
    const said = [],
      [e0, r0] = RINGS.ecl,
      [e1, r1] = RINGS.inn,
      turned = ([x, y]) => [x * cl - y * sl, x * sl + y * cl],
      pins = m.stars.flatMap(t => t.spine.map(turned));
    const clear = (x, y) => { // how far a place is from the nearest metal
      const X = x * cl + y * sl,
        Y = y * cl - x * sl,
        belt = max(hypot(X - e0, Y) - r0, r1 - hypot(X - e1, Y)),
        hoop = X > 0 ? abs(hypot(X, Y) - far(0)) : 1,
        bars = min(X > -far(EPS) ? abs(Y) : 1, abs(Y) < far(0) ? abs(X) : 1),
        rule = x * sin(H) - y * cos(H) > -.36 ? abs(x * cos(H) + y * sin(H)) : 1,
        least = min(belt, hoop, bars, rule);
      let pin = .01;
      if (least > .02) for (const [a, b] of pins) pin = min(pin, (a / R - x) ** 2 + (b / R - y) ** 2);
      return min(least, pin ** .5 - .012);
    };
    m.words.forEach(([text, x, y, turn, half], i) => {
      const room = min(...[-1, -.5, 0, .5, 1].map(v => clear(x + v * half * cos(turn), y + v * half * sin(turn)))),
        was = s.words[i] || 0,
        there = room > (was > .5 ? .03 : .045),
        seen = s.words[i] = was + (there - was) * glide,
        a = half * R,
        b = 6 + a * abs(sin(turn));
      if (seen > .03) {
        c.globalAlpha = seen;
        k.text(text, x * R, y * R, { size: 12, align: 'center', colour: SOFT, turn });
        c.globalAlpha = 1;
      }
      if (there || seen > .2) said.push([x * R - a, y * R - b, x * R + a, y * R + b, 5]);
    });
    // the net
    c.rotate(lst);
    const gold = c.fillStyle = shine(c, -lst, R * e0, 0);
    pen(m.fins, 1.6, BRASS);
    c.fill(m.fins);
    c.fillStyle = 'rgba(255,255,255,.5)';
    c.fill(m.folds);
    pen(m.folds, .5, BRASS);
    c.fillStyle = gold;
    pen(m.metal, 1.6, BRASS);
    c.fill(m.metal);
    c.fill(m.rings, 'evenodd');
    pen(m.gleam, 1, 'rgba(255,255,255,.75)');
    pen(m.rings, 1, BRASS);
    pen(m.scale, .6, BRASS);
    pen(m.signs, 1, BRASS);
    for (const g of m.glyphs) {
      c.save();
      c.translate(g.x, g.y);
      c.rotate(g.turn);
      c.scale(g.k, g.k);
      pen(g.p, 1.15 / g.k, INK);
      c.restore();
    }
    if (!small) {
      k.dot(R * e0, 0, 3.4, PAPER);
      c.beginPath();
      c.arc(R * e0, 0, 3.4, 0, TAU);
      pen(0, .9, BRASS);
    }
    // the rule, from the middle through the Sun to the hour
    c.rotate(H - lst);
    const sr = far(sunDec) * R;
    c.beginPath();
    c.moveTo(0, -R - 2);
    c.lineTo(2.6, -R * .95);
    c.lineTo(2.6, R * .3);
    c.lineTo(0, R * .36);
    c.lineTo(-2.6, R * .3);
    c.lineTo(-2.6, -R * .95);
    c.closePath();
    c.fillStyle = 'rgba(247,249,252,.88)';
    c.fill();
    pen(0, .9, INK);
    const z = small ? 4.6 : 6.5, tip = small ? 8 : min(17, (Ro - R) * .6 - 8.5);
    k.glow(0, -sr, z * 4.3, '255,206,110', .8);
    k.dot(0, -sr, z, PAPER);
    c.beginPath();
    c.arc(0, -sr, z, 0, TAU);
    pen(0, 1.2, BRASS);
    k.dot(0, -sr, z * .32, BRASS);
    c.beginPath();
    c.moveTo(0, -R - tip);
    c.lineTo(tip * .19, -max(sr + z, R - 1));
    c.lineTo(-tip * .19, -max(sr + z, R - 1));
    c.closePath();
    c.fillStyle = RED;
    c.fill();
    c.rotate(-H);
    const hub = small ? 6 : 9;
    k.dot(0, 0, hub, PAPER);
    circle(hub, 1, INK);
    circle(hub * .55, .8, BRASS);
    k.dot(0, 0, hub * .2, INK);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    hours(750);
    numeral(now);      // the hour of now lies over the glow of the Sun
    // the stars
    for (const t of m.stars) {
      const a = lst - t.ra;
      t.alt = height(a, t.dec);
      t.up = ease(-1 * D, 5 * D, t.alt);
      t.x = t.r * R * sin(a);
      t.y = -t.r * R * cos(a);
      if (t.up > .02)
        k.glow(t.x, t.y, t.size * 2.7, '255,228,168', t.up * (.4 + .42 * dark + .12 * sin(o.time * 1.7 + t.ra * 9)));
      c.globalAlpha = .32 + .68 * t.up;
      k.star(t.x, t.y, t.size, INK);
      c.globalAlpha = 1;
    }
    const [ra, dec] = fromEcliptic(asc), ax = far(dec) * R * sin(lst - ra), ay = -far(dec) * R * cos(lst - ra);
    k.glow(ax, ay, small ? 9 : 14, '247,249,252', .95);
    k.star(ax, ay, small ? 6 : 9, RED);
    // their names: each looks for a seat where it covers no other name, no star, no sign and not the Sun (bad), and
    // as little metal as it can (cost); in Chinese as well if there is room. The star near the pointer also tells its
    // height
    const box = (x, y, a, b) => [x - a, y - b, x + a, y + b],
      hit = (a, b) => max(0, min(a[2], b[2]) - max(a[0], b[0])) * max(0, min(a[3], b[3]) - max(a[1], b[1])),
      middle = [turned([e0 * R, 0]), turned([e1 * R, 0])],
      O = [0, 0],
      [left, right] = sides(w, small);
    const others = m.stars.filter(t => t.up > .3).map(t => [t, box(t.x, t.y, small ? 10 : 24, small ? 9 : 11)]),
      solid = [
        box(sr * sin(H), -sr * cos(H), 9, 9),
        box(0, 0, 11, 11),
        box(ax, ay, 7, 9),
        ...said,
        ...m.glyphs.map(g => box(...turned([g.x, g.y]), 9, 9))
      ];
    const crosses = (p, [x, y], from, [X, Y], to) => hypot(
        max(p[0] - X, 0, X - p[2]),
        max(p[1] - Y, 0, Y - p[3])
      ) < to * R
      // does a ring between two circles go through the box p
      && hypot(max(x - p[0], p[2] - x), max(y - p[1], p[3] - y)) > from * R;
    const bars = [[cl, sl, -far(EPS), e1 + r1], [-sl, cl, -far(0), far(0)], [sin(H), -cos(H), -.36, 1, 45]],
      metal = (p, pins) => {
        const x = (p[0] + p[2]) / 2, y = (p[1] + p[3]) / 2, a = (p[2] - p[0]) / 2, b = (p[3] - p[1]) / 2;
        let v = crosses(p, middle[1], r1, middle[0], r0) * 80 + crosses(p, O, .098, O, .125) * 50
          + (x * cl + y * sl > 0 && crosses(p, O, far(0) - .018, O, far(0))) * 30
          + crosses(p, [0, -hy * R], hr - .004, [0, -hy * R], hr + .004) * 24;
        for (const [X, Y, from, to, much = 30] of bars) {
          const at = x * X + y * Y, l = a * abs(X) + b * abs(Y);
          if (abs(x * Y - y * X) < a * abs(Y) + b * abs(X) && at + l > from * R && at - l < to * R) v += much;
        }
        for (const [X, Y] of pins) if (X > p[0] && X < p[2] && Y > p[1] && Y < p[3]) v += 14;
        return v;
      };
    const near = o.pointer
      && m.stars.reduce(
        (b, t) => {
          const d = hypot(o.pointer[0] - cx - t.x, o.pointer[1] - cy - t.y);
          return d < b[1] ? [t, d] : b;
        },
        [null, 22]
      )[0];
    const seat = (t, long, last) => {
      let at, least = 1e9;
      const close = pins.filter(([x, y]) => abs(x - t.x) < long + 40 && abs(y - t.y) < 40);
      SEATS.forEach(([a, b], i) => {
        const want = t.x + (a ? a > 0 ? t.size * .5 + 6 : -t.size * .5 - 6 - long : -long / 2),
          x = max(left - cx, min(right - cx - long, want)),
          y = t.y + b * (a ? 11 : t.size + 9),
          p = [x - 4, y - 8, x + long + 4, y + 8];
        // at the edge of the picture a name beside its star would be pushed on to it, one above or below would not
        let bad = a ? abs(x - want) * 30 : 0, cost = i * 4 - (last === i ? 70 : 0);
        for (const z of solid) bad += hit(p, z) * (z[4] || 1);
        for (const [n, z] of others) if (n !== t) bad += hit(p, z) * 1.2;
        for (const X of [p[0], p[2]]) if (hypot(X, y) > R * .955) bad += 400;
        if (bad + cost > least) return;
        const cut = metal(p, close), free = bad < 130 && cut < 75 - t.mag * 22;
        cost += bad + cut + !free * 1e3;
        if (cost < least) { least = cost; at = { cost, cut, i, long, x: x - t.x, y: y - t.y, free }; }
      });
      return at;
    };
    const face = small ? PLAIN.replace(' Expanded', '') : PLAIN,
      wide = (f, text) => { font(f, size); return c.measureText(text).width; },
      state = [lst, near, w, wide(face, 'Sagittarius')],
      moved = state.some((v, i) => v !== s.was?.[i]);
    if (state[3] !== s.was?.[3]) s.wide = {};      // the lengths are kept until the font arrives
    c.textBaseline = 'middle';
    c.textAlign = 'left';
    c.lineWidth = size * .32;
    c.fillStyle = INK;
    s.count++;
    s.was = state;
    const shown = s.shown;
    s.shown = [];
    (near ? [near, ...m.stars.filter(t => t !== near)] : m.stars).forEach((t, n) => {
      const own = t === near, z = s.names[t.name] ||= { seen: 0 }, up = own || t.up > .3 && t.mag <= faint;
      if (!up && z.seen < .03) {
        z.seen = 0;
        z.i = null;
        return;
      }
      const tall = own ? ` ${abs(round(t.alt / D))}° ${t.alt < 0 ? 'below' : 'high'}` : '',
        name = s.wide[t.name] ||= wide(face, t.name),
        extra = s.wide[t.han] ||= wide(HAN, t.han) + 4;
      // the search is dear, so each name goes looking in every fourth picture only
      if (up && (z.i == null || moved && (own || z.own || !o.dt || (s.count + n) % 4 === 0))) {
        const long = name + (tall ? wide(face, tall) : 0), last = z.i == null ? -1 : z.at.i;
        z.own = own;
        z.at = seat(t, long, last);
        z.more = 0;
        if (own || both && t.mag < .85) {
          const more = seat(t, long + extra, last);
          if (own || more.cut < 40 && more.cost < z.at.cost + (z.han > .5 ? 24 : 8)) { z.at = more; z.more = 1; }
        }
      }
      const { at } = z, free = own || up && at.free;
      // to change its seat a name fades and comes back there
      if (z.i !== at.i && (z.seen < .08 || glide === 1)) Object.assign(z, { i: at.i, x: at.x, y: at.y, han: z.more });
      const place = v => [t.x + v.x - 4, t.y + v.y - 8, t.x + v.x + at.long + 4, t.y + v.y + 8, 5],
        stays = z.i === at.i
          && free
          && (own || glide === 1 || z.seen > .3 || !shown.some(([n, p]) => n !== t && hit(p, place(at))));
      if (stays) {
        z.x += (at.x - z.x) * glide;
        z.y += (at.y - z.y) * glide;
        z.han += (z.more - z.han) * glide;
      }
      z.seen += (stays - z.seen) * glide;      // a name waits until the one that makes room for it is gone
      for (const v of [free && at, !stays && z.seen > .2 && z]) if (v) solid.push(place(v));
      if (z.seen > .3) s.shown.push([t, place(z)]);
      const x = t.x + z.x,
        y = t.y + z.y,
        say = (text, x, seen) => {
          if (seen < .03) return;
          c.globalAlpha = seen;
          c.strokeText(text, x, y);
          c.fillText(text, x, y);
        },
        seen = own ? 1 : z.seen * (.5 + .5 * t.up);
      c.strokeStyle = halo(x + name / 2, y);
      font(face, size);
      say(t.name, x, seen);
      if (own) say(tall, x + name + extra, seen);
      if (z.han > .03) { font(HAN, size); say(t.han, x + name + 4, seen * z.han); }
    });
    c.globalAlpha = 1;
    c.restore();
    // what it reads
    const two = n => String(floor(n)).padStart(2, '0'),
      day = new Date(s.from),
      y = small ? 20 : w * .052,
      line = y + (small ? 20 : w * .031),
      soft = { size, colour: SOFT, halo: false };
    day.setDate(day.getDate() + round(s.clock + days - hour / 24));
    const month = MONTHS[day.getMonth()], [sign, han] = SIGNS[floor(asc / 30 / D)];
    font(PLAIN, size);
    const long = c.measureText(`${sign} rises`).width,
      rise = right - long - 18 > cx + Ro * .21 ? `${sign} rises` : sign;
    k.text(`${two(hour)}:${two(hour % 1 * 60)}`, left, y, { size: small ? 21 : w * .037, weight: 350, halo: false });
    k.ring(left + 5.5, line, 4.6, { width: 1.1, colour: BRASS });
    k.dot(left + 5.5, line, 1.5, BRASS);
    k.text(
      `${w < 600 ? '' : 'by the Sun, '}${day.getDate()} ${small ? month.slice(0, 3) : month}`,
      left + 15,
      line,
      soft
    );
    if (!small) k.text('for 35° north', left, h - 18, soft);
    k.text(han, right, y, { size: small ? 17 : w * .029, align: 'right', han: true, halo: false });
    font(PLAIN, size);
    k.star(right - c.measureText(rise).width - 9, line, 6.5, RED);
    k.text(rise, right, line, { ...soft, align: 'right' });
  }
};
