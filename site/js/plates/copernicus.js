/* The Sun in the middle, and why Mars turns back. We look over the plane of the planets towards the stars, in true
   perspective: parallel lines meet there in one point, and the stars are so far away that every line of sight ends in
   such a point. So the line from the Earth through Mars reaches the sky exactly where Mars is seen on that day.

     PLANETS  the orbits as JPL tabulates them for 1800 to 2050 (ssd.jpl.nasa.gov/planets/approx_pos.html): half the
              length in distances of the Earth, how oval, how tilted, the place on the first day of 2000, the near
              end, the crossing point, degrees in a century. Then the size of the ball (for the eye only), its colour
              and its year
     SKY      the brighter stars of the zodiac: longitude and latitude along the path of the Sun and magnitude, all
              times ten; the lines between them
     PACE     seconds from one overtaking to the next (780 days). The clock runs slower near the overtaking, faster on
              the far side
     STEP     days between two points of the path in the sky. At every second point, on a phone at every fourth, the
              line of sight stays as a thread and fades within ten months
     SIGNS    the name of each figure, where it stands, and how far the figure hangs below the path of the Sun

   Red are the weeks in which the Earth overtakes: on both circles, in the threads and in the sky. The threads cross
   then, and that is the whole secret. Brass is the scale of the sky, the day itself, when the Sun, the Earth and Mars
   stand in one line, and the small extra circles that Copernicus still needed for even motion: half as wide as the
   orbit is oval, turned twice as fast. The dark tails are the way of the last 88 days, one year of Mercury. It begins
   with the overtaking that is nearest to today. */
import { INK, SOFT, BRASS, RED, BLUE, STEEL, PI, TAU, FACE, SONG, clamp, mix, mod, sides, smooth } from './kit.js';

const { sin, cos, tan, atan2, hypot, min, max, abs, floor, ceil, round, exp, sqrt, tanh } = Math,
  D = PI / 180,
  PACE = 36,
  CYCLE = 779.94,
  PULL = 1.2,
  STEP = 3;      // PULL: days for every pixel of the hand
const keep = (f, size) => {
  const K = [];
  return j => {
    const i = mod(j, size), o = K[i];
    return o && o.j === j ? o.v : (K[i] = { j, v: f(j) }).v;
  };
};      // a wheel of days: places that the next picture needs again
const PLANETS = [
  [
    'Mercury', '水星', .38709927, .20563593, 7.00497902, 252.2503235, 77.45779628, 48.33076593, 149472.67411175, 3,
    STEEL, '88 days'
  ],
  [
    'Venus', '金星', .72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, 58517.81538729, 5,
    '#d3bd86', '225 days'
  ],
  ['Earth', '地球', 1.00000261, .01671123, 0, 100.46457166, 102.93768193, 0, 35999.37244981, 7, BLUE, '1 year'],
  [
    'Mars', '火星', 1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 19140.30268499, 5.6,
    '#cf5b48', '687 days'
  ],
  [
    'Jupiter', '木星', 5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 3034.74612775, 8.5,
    '#c4a679', '11.9 years'
  ],
  [
    'Saturn', '土星', 9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 1222.49362201, 7.5,
    '#c9b88c', '29.4 years'
  ]
].map(([name, han, a, e, i, L, w, n, rate, size, colour, year]) => {
  const o = (w - n) * D, N = n * D, I = i * D, b = a * sqrt(1 - e * e), M = d => (L - w + rate * d / 36525) * D;
  const P = [cos(o) * cos(N) - sin(o) * sin(N) * cos(I), cos(o) * sin(N) + sin(o) * cos(N) * cos(I), sin(o) * sin(I)],
    Q = [-sin(o) * cos(N) - cos(o) * sin(N) * cos(I), -sin(o) * sin(N) + cos(o) * cos(N) * cos(I), cos(o) * sin(I)];
  const on = E => {
    const x = a * (cos(E) - e), y = b * sin(E);
    return [P[0] * x + Q[0] * y, P[1] * x + Q[1] * y, P[2] * x + Q[2] * y];
  };
  const step = a < .5 ? 1.25 : a > 5 ? 11 : 3,
    E = d => {
      const m = M(d);
      let E = m + e * sin(m);
      for (let j = 0; j < 5; j++) E -= (E - e * sin(E) - m) / (1 - e * cos(E));
      return E;
    };
  return {
    name,
    han,
    a,
    e,
    w: w * D,
    size,
    colour,
    year,
    step,
    on,
    M,
    E,
    ring: Array.from({ length: 121 }, (_, j) => on(j * TAU / 120)),
    at: d => on(E(d)),
    was: keep(j => on(E(j * step)), 128)
  };
});
const [, , EARTH, MARS] = PLANETS;
const SKY = `Aries|白羊|377,100,20;340,85,26;332,72,39;482,105,36;508,18,44|4-3,3-0,0-1,1-2
Taurus|金牛|698,-55,9;826,54,17;848,-22,30;685,-26,35;669,-40,38;658,-57,37;680,-58,34;606,-80,35;600,40,29|0-2,0-6,6-5,5-4,4-3,3-1,5-7,4-8
Gemini|双子|1102,101,16;1132,67,11;991,-67,19;999,21,30;953,-8,29;934,-9,33;1085,-2,35;1050,-20,40;1088,-56,36;1054,78,44|0-9,9-3,3-4,4-5,1-6,6-7,7-2,6-8,0-1
Cancer|巨蟹|1336,-51,43;1287,1,39;1275,32,47;1263,104,40|0-1,1-2,2-3
Leo|狮子|1498,5,14;1479,49,35;1496,88,20;1476,119,34;1414,123,39;1407,97,30;1613,143,26;1634,97,33;1716,123,21|0-1,1-2,2-3,3-4,4-5,2-6,6-8,8-7,7-0,6-7
Virgo|室女|2038,-21,10;1902,28,27;1899,162,28;1915,86,34;2021,86,34;1772,7,36;1848,14,39;2138,72,41;2201,97,39|0-1,1-3,3-2,1-6,6-5,3-4,4-0,4-7,7-8
Libra|天秤|2251,3,27;2294,85,26;2351,44,39;2307,-76,33|0-1,1-2,0-3,0-2
Scorpius|天蝎|2498,-46,10;2432,10,26;2426,-20,23;2430,-55,29;2478,-40,29;2515,-61,28|1-2,2-3,2-4,4-0,0-5
Ophiuchus|蛇夫|2580,72,24;2492,114,26;2423,172,27;2614,-18,33|2-1,1-0,0-3
Sagittarius|人马|2824,-35,20;2836,-72,26;2746,-65,27;2763,-21,28;2802,-39,32;2848,-51,33;2713,-70,30;2863,14,29|2-3,3-4,4-0,0-5,5-1,4-1,2-6,2-4,0-7
Capricornus|摩羯|3039,69,36;3040,46,31;3072,-70,41;3080,-90,41;3169,-70,37;3235,-26,29;3218,-26,37;3138,-6,41|0-1,1-2,2-3,3-4,4-5,5-6,6-7,7-1
Aquarius|宝瓶|3234,86,29;3334,107,29;3367,82,38;3389,89,37;3404,81,40;3416,-4,37;3389,-82,33;3117,81,38;3333,27,42|7-0,0-1,1-2,2-3,3-4,4-5,5-6,1-8
Pisces|双鱼|268,54,36;3486,90,45;3515,73,37;3576,72,41;26,64,40;142,22,44;175,11,43;231,-31,48;277,-16,43;264,155,47;3529,44,49|1-2,2-10,2-3,3-4,4-5,5-6,6-7,8-0,0-9`.split(
  '\n'
).map(l => {
  const [name, han, stars, lines] = l.split('|');
  return {
    name,
    han,
    stars: stars.split(';').map(s => {
      const [a, b, m] = s.split(',').map(Number);
      return [a / 10 * D, b / 10 * D, m / 10];
    }),
    lines: lines.split(',').map(p => p.split('-').map(Number))
  };
});
const SIGNS = ('Aries 白羊 40 0,Taurus 金牛 70 5.8,Gemini 双子 104 6.7,Cancer 巨蟹 125 0,Leo 狮子 156 0,Virgo 室女 197 0,'
  + 'Libra 天秤 221 0,Scorpius 天蝎 247 6.1,Sagittarius 人马 279 7.2,Capricornus 摩羯 313 0,Aquarius 宝瓶 333 0,'
  + 'Pisces 双鱼 6 0').split(',').map(t => t.split(' '));

const wrap = a => mod(a + PI, TAU) - PI,
  HAN = /[\u4e00-\u9fff]/,
  grey = a => `rgba(20,26,51,${a})`,
  red = a => `rgba(200,36,43,${a})`,
  gold = a => `rgba(160,124,60,${a})`,
  blue = a => `rgba(43,79,198,${a})`,
  DARK = '#7e602a',
  AIR = 'rgba(245,248,252,.85)',
  ICE = 'rgba(234,239,250,.85)';
const EPOCH = 946728e6,
  day = (y, m, d = 1) => (Date.UTC(y, m, d) - EPOCH) / 864e5,
  lonOf = p => atan2(p[1], p[0]),
  MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const asDate = t => {
  const x = new Date(t * 864e5 + EPOCH);
  return `${x.getUTCDate()} ${MONTHS[x.getUTCMonth()]} ${x.getUTCFullYear()}`;
};
// where Mars is seen on a day: longitude, latitude, then the places of the Earth and of Mars. trace(j): the same for
// every third day
const seen = d => {
    const e = EARTH.at(d), m = MARS.at(d), v = [m[0] - e[0], m[1] - e[1], m[2] - e[2]];
    return [atan2(v[1], v[0]), atan2(v[2], hypot(v[0], v[1])), e, m];
  },
  trace = keep(j => seen(j * STEP), 256),
  FIRSTS = Array.from({ length: 12 }, (_, i) => EARTH.at(day(2027, i)));
// one overtaking: the day on which the Earth passes, and the days on which Mars stands still before and after it
const speed = d => wrap(seen(d + .5)[0] - seen(d - .5)[0]),
  meets = {},
  meet = n => meets[n] ||= (() => {
    let t = day(2027, 1, 20) + n * CYCLE;
    for (let i = 0; i < 9; i++) t -= wrap(lonOf(EARTH.at(t)) - lonOf(MARS.at(t))) / D / .4615;
    const halt = s => {
      let a = t, b = t + s * 70;
      for (let i = 0; i < 14; i++) { const m = (a + b) / 2; speed(m) < 0 ? a = m : b = m; }
      return a;
    };
    const o = { t, lon: lonOf(MARS.at(t)), top: seen(t), from: halt(-1), to: halt(1) };
    o.way = end => Array.from({ length: 41 }, (_, i) => seen(o.from + (end - o.from) * i / 40));
    o.all = o.way(o.to);
    return o;
  })();

export default {
  ratio: 1.12,
  hint: 'Drag to turn the years',
  label: 'The planets on their circles round the Sun, and the line of sight from the Earth through Mars to the '
    + 'stars: whenever the Earth overtakes Mars, the end of that line draws a loop in the sky',
  start: () => ({ v: null, push: 0, rest: 0, wide: {}, seat: {} }),
  draw(k, s, { w, h, time, dt, drag, held, still, small }) {
    const c = k.c, u = w / 860, F = small ? 12 : 13, lean = w < 660, [left, right] = sides(w, small);
    // the day: v counts the overtakings. A hand turns it, and lets it run on a little
    const slow = v => 1 - .55 * cos(TAU * v);
    if (s.v === null)
      s.v = round(((Date.now() - EPOCH) / 864e5 - meet(0).t) / CYCLE) + (still ? .165 : time / PACE - .14);
    else if (!still && !held) s.v += dt / PACE;
    if (drag[0]) {
      const m = drag[0] * PULL / CYCLE / slow(s.v);
      s.v += m;
      s.push = dt ? clamp(s.push * .5 + m / dt * .5, -.3, .3) : 0;
      s.rest = 0;
    } else {
      s.rest += dt;
      if (held && s.rest > .08) s.push = 0;
      if (s.rest > .05) s.v += s.push * dt;
      s.push *= exp(-3 * dt);
    }
    const n0 = floor(s.v),
      x0 = s.v - n0,
      A0 = meet(n0),
      B0 = meet(n0 + 1),
      q0 = x0 - .55 * sin(TAU * x0) / TAU,
      d = A0.t + (B0.t - A0.t) * q0,
      near = q0 < .5 ? A0 : B0,
      both = [A0, B0].filter(m => d >= m.from),
      back = d > near.from && d < near.to;
    // the eye looks to where Mars is, but turns more evenly
    const to = seen(d),
      turn = mod(B0.lon - A0.lon, TAU) + TAU,
      aim = wrap(to[0] - A0.lon - turn * q0 * q0 * (3 - 2 * q0)) / D + 26,
      az = to[0] - (aim < 34 ? aim : 34 + 7 * tanh((aim - 34) / 7)) * D;
    const f = w * .5,
      D0 = 3.4,
      cx = w / 2,
      yh = h * .195,
      H = (h * .94 - yh) * (D0 - MARS.a * (1 - MARS.e ** 2) / (1 - MARS.e * cos(az - MARS.w))) / f,
      qx = -.35,
      ca = cos(az),
      sa = sin(az);
    const put = p => {
      const y = D0 + p[0] * ca + p[1] * sa, l = qx - p[0] * sa + p[1] * ca;
      return [cx - f * l / y, yh + f * (H - p[2]) / y, y];
    };
    const sky = (lon, lat) => {
      const a = wrap(lon - az), q = cos(a);
      return q < .3 ? null : [cx - f * tan(a), yh - f * tan(lat) / q];
    };
    const swell = (P, wide, colour) => {
      if (P.length < 2) return;
      const A = [], B = [];
      P.forEach((p, i) => {
        const a = P[max(0, i - 1)],
          b = P[min(P.length - 1, i + 1)],
          m = wide(i, p) / 2 / (hypot(b[0] - a[0], b[1] - a[1]) || 1),
          x = (a[1] - b[1]) * m,
          y = (b[0] - a[0]) * m;
        A.push([p[0] + x, p[1] + y]);
        B.push([p[0] - x, p[1] - y]);
      });
      k.path([...A, ...B.reverse()], true);
      c.fillStyle = colour;
      c.fill();
    };
    const stroke = (width, colour) => {
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.lineCap = 'round';
      c.stroke();
    };
    // words: a list of pieces, those in Chinese letters are found by themselves. halo: the colour of the paper behind
    // them
    const font = (t, size) => HAN.test(t) ? `600 ${size}px ${SONG}` : `500 ${size}px ${FACE}`;
    if (!dt || !(s.n = (s.n || 0) + 1 & 31)) {
      c.font = font('Sun', 13);
      const trial = c.measureText('Sun').width;
      if (trial !== s.trial) { s.trial = trial; s.wide = {}; }
    }     // the letters may arrive late: then measure again
    const wide = (t, size) => {
        if (size > 13) t = '30 Nov 2040';
        return s.wide[size + t] ||= (c.font = font(t, size), c.measureText(t).width);
      },
      length = (parts, size) => parts.reduce((n, t) => n + wide(t, size) + 5, -5);
    const say = (parts, x, y, { align = 'left', colour = INK, size = F, turn = 0, halo = AIR } = {}) => {
      const W = length(parts, size);
      let o = align === 'right' ? -W : align === 'center' ? -W / 2 : 0;
      if (!turn) x = clamp(x + o, left, right - W) - o;
      c.save();
      c.translate(x, y);
      if (turn) c.rotate(turn);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = size * .4;
      c.strokeStyle = halo;
      c.fillStyle = colour;
      for (const t of parts) {
        c.font = font(t, size);
        if (halo) c.strokeText(t, o, 0);
        c.fillText(t, o, 0);
        o += wide(t, size) + 5;
      }
      c.restore();
    };

    // the sky: a haze, the figures of the zodiac, the brass scale of degrees
    const haze = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    [.19, .08, 0].forEach((v, i) => haze.addColorStop(i / 2, blue(v)));
    c.save();
    c.translate(w * .37, yh);
    c.scale(w * .5, yh * 1.05);
    c.fillStyle = haze;
    c.fillRect(-1, -1, 2, 1);
    c.scale(1, .5);
    c.fillRect(-1, 0, 2, 1);
    c.restore();
    const figures = SKY.map(g => ({ g, P: g.stars.map(q => sky(q[0], q[1])) })).filter(({ P }) => P.some(p => p
      && p[0] > 0
      && p[0] < w));
    c.beginPath();
    for (const { g, P } of figures)
      for (const [a, b] of g.lines) if (P[a] && P[b]) { c.moveTo(P[a][0], P[a][1]); c.lineTo(P[b][0], P[b][1]); }
    stroke(.7, grey(.24));
    for (const { g, P } of figures)
      P.forEach((p, i) => p
        && p[0] > 0
        && p[0] < w
        && k.star(p[0], p[1], (5 - g.stars[i][2]) * (small ? 1.5 : 2.2) + 1.5, INK));
    const deep = small ? 9 : 13, a0 = az / D;
    c.beginPath();
    for (let i = ceil(a0 - 45); i < a0 + 45; i++) {
      const x = cx - f * tan(i * D - az), j = mod(i, 360);
      c.moveTo(x, yh);
      c.lineTo(x, yh + deep * (j % 10 ? j % 5 ? .28 : .5 : .8));
    }
    stroke(.8, BRASS);
    k.line([[0, yh], [w, yh]], 1.1, BRASS);
    k.line([[0, yh + deep], [w, yh + deep]], .5, BRASS);

    // the plane: twelve spokes that run to the ring of stars, the circles, and a mark on the circle of the Earth for
    // the first of every month
    c.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * D;
      let on = 0;
      for (let r = 1.8; r < 900; r *= 1.35) {
        const p = put([r * cos(a), r * sin(a), 0]);
        if (p[2] < .5) { on = 0; continue; }
        on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]);
        on = 1;
      }
    }
    c.setLineDash([1, 5]);
    stroke(.7, grey(.26));
    c.setLineDash([]);
    const body = PLANETS.map(p => {
      const E = p.E(d),
        R = p.ring.map(put),
        n = R.length - 1,
        i0 = R.findIndex((q, i) => q[2] > .5 && !(R[(i + n - 1) % n][2] > .5)),
        P = i0 < 0 ? R : [];
      if (i0 >= 0) for (let i = i0; R[i % n][2] > .5; i++) P.push(R[i % n]);
      return { p, E, P, q: put(p.on(E)), r: p.size * (small ? .72 : 1) };
    });
    for (const { p, P } of body)
      swell(P, (i, q) => clamp(3 / q[2], .5, 1.2), grey(p === EARTH || p === MARS ? .55 : .34));
    c.beginPath();
    for (const p of FIRSTS) {
      const a = put([p[0] * .96, p[1] * .96, 0]), b = put([p[0] * 1.04, p[1] * 1.04, 0]);
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
    }
    stroke(.8, grey(.7));

    // the threads: blue while Mars moves on, red while the Earth overtakes
    const J = floor(d / STEP), gap = small ? 4 : 2, shades = {};
    for (let j = J - J % gap; j > J - 100; j -= gap) {
      const t = j * STEP,
        m = t > A0.from && t < A0.to ? A0 : t > B0.from && t < B0.to ? B0 : null,
        a = m ? .42 * (1 - smooth(120, 290, d - m.to)) : .27 * (1 - (d - t) / 300);
      if (a < .01) continue;
      const g = trace(j), z = sky(g[0], g[1]);
      if (z) (shades[(m ? red : blue)(round(a * 60) / 60)] ||= []).push([put(g[2]), z]);
    }
    for (const [colour, L] of Object.entries(shades)) {
      c.beginPath();
      for (const [a, b] of L) { c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      stroke(.6, colour);
    }
    // the day of overtaking, when the Sun, the Earth and Mars stand in one line
    const sun = put([0, 0, 0]);
    let mark = null;
    for (const m of both) {
      const g = (1 - smooth(60, 330, d - m.to)) * smooth(m.t - 4, m.t, d) * (1 - smooth(85, 130, d - m.t)),
        z = sky(m.top[0], m.top[1]);
      if (z && g > 0) {
        const l = small ? -1.12 : -1.52;
        mark = [put([l * cos(m.lon), l * sin(m.lon), 0]), g, m.t];
        k.line([mark[0], sun, put(m.top[2]), z], .9, gold(g), [7, 3, 1, 3]);
      }
    }
    // the tails, and the weeks of overtaking in red on both circles
    for (const b of body) {
      const { p, q } = b, j = floor(d / p.step), T = b.T = [q];
      for (let i = +(d / p.step - j < .02); i <= 88 / p.step; i++) {
        const o = put(p.was(j - i));
        if (o[2] < .4) break;
        T.push(o);
      }
      if (T.length > 2) k.taper(T, 2.6, .3, INK);
    }
    const red1 = both.map(m => ({
      m,
      a: 1 - smooth(60, 330, d - m.to),
      L: d < m.to ? m.way(d) : m.all,
      q: (min(d, m.to) - m.from) / (m.to - m.from)
    })).filter(r => r.a > 0);
    for (const { a, L, q } of red1)
      for (const n of [2, 3]) swell(L.map(v => put(v[n])), i => .6 + 3 * sin(PI * i / 40 * q), red(a));
    // the path of Mars among the stars
    const tip = sky(to[0], to[1]),
      way = (a, b) => {
        const P = [];
        for (let j = a; j <= b; j++) {
          const v = trace(j), p = sky(v[0], v[1]);
          if (p) P.push(p);
        }
        return P;
      };
    k.line(way(J + 1, J + 75), .8, red(.45), [2, 4]);
    for (let i = 0; i < 9; i++) {
      const P = way(J - i * 14 - 14, J - i * 14);
      if (!i && tip) P.push(tip);
      if (P.length > 1) k.line(P, 1.1, red((1 - i / 9) ** .8));
    }
    for (const { m, L, q } of red1)
      swell(
        L.map(v => sky(v[0], v[1])).filter(Boolean),
        i => 1 + 2.6 * sin(PI * i / 40 * q),
        red(1 - smooth(150, 420, d - m.to))
      );
    // the line of sight
    if (tip) {
      const L = [body[2].q, tip];
      k.line(L, 10, 'rgba(255,190,110,.16)');
      k.line(L, 4.5, 'rgba(255,200,130,.42)');
      k.line(L, 1.5, RED);
      k.glow(tip[0], tip[1], 26 * u + 8, '255,190,120', .85);
      k.star(tip[0], tip[1], small ? 10 : 14, RED);
    }

    // everything runs out into the paper
    c.globalCompositeOperation = 'destination-out';
    for (const [x, y, a, b] of [[0, 0, w * .07, 0], [w, 0, -w * .07, 0], [0, h, 0, -h * .05]]) {
      const edge = c.createLinearGradient(x, y, x + a, y + b);
      edge.addColorStop(0, '#000');
      edge.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = edge;
      c.fillRect(x, y, a || w, b || h);
    }
    c.globalCompositeOperation = 'source-over';

    // the Sun and the planets
    const rs = small ? 6 : 10.5;
    k.glow(sun[0], sun[1], 115 * u + 10, '255,206,120', .7);
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + (still ? 0 : time * .06), r = rs * (i % 2 ? 1.75 : 2.3), q = rs * 1.25;
      c.moveTo(sun[0] + q * cos(a - .05), sun[1] + q * sin(a - .05));
      c.lineTo(sun[0] + r * cos(a), sun[1] + r * sin(a));
      c.lineTo(sun[0] + q * cos(a + .05), sun[1] + q * sin(a + .05));
    }
    c.fillStyle = BRASS;
    c.fill();
    const ball = c.createRadialGradient(sun[0] - rs * .3, sun[1] - rs * .35, rs * .1, sun[0], sun[1], rs * 1.05);
    ball.addColorStop(0, '#fffdf4');
    ball.addColorStop(.45, '#fde6a8');
    ball.addColorStop(1, '#dc9f3a');
    k.dot(sun[0], sun[1], rs, ball);
    k.ring(sun[0], sun[1], rs, { width: .9, colour: BRASS });
    for (const { p, E, q, r } of [...body].sort((a, b) => b.q[2] - a.q[2])) {
      if (q[2] < .5) continue;
      c.globalAlpha = smooth(6, 46, min(q[0], w - q[0]));
      if (p.a > 1.2) {
        const P = p.on(E), g = p.w + PI + 2 * p.M(d), x = p.a * p.e / 2, L = [];
        for (let i = 0; i <= 28; i++)
          L.push(put([P[0] + x * (cos(g) + cos(i * TAU / 28)), P[1] + x * (sin(g) + sin(i * TAU / 28)), P[2]]));
        const o = put([P[0] + x * cos(g), P[1] + x * sin(g), P[2]]);
        k.line(L, .9, BRASS);
        k.line([o, q], .8, BRASS);
        k.dot(o[0], o[1], 1.3, BRASS);
      }
      const belt = (from, to) =>
        p.a > 9 && k.ring(q[0], q[1], r * 2, { flat: .35, turn: -.2, width: .9, colour: SOFT, from, to });
      belt(PI, TAU);
      k.globe(q[0], q[1], r, p.colour, [sun[0] - q[0], sun[1] - q[1]]);
      belt(0, PI);
      c.globalAlpha = 1;
    }

    // names. Those of the sky fade at the edges and where two would touch; those of the far planets run along their
    // circles, and make way for the ball and for the names of the sky
    const edge = (x, m) => smooth(m, m + 36, min(x, w - x)),
      clear = (x, y, half) => tip
        ? smooth(
          half + 3,
          half + 24,
          abs(tip[0] + (body[2].q[0] - tip[0]) * (y - tip[1]) / (body[2].q[1] - tip[1]) - x)
        )
        : 1,
      shown = (a, f) => {
        if (a > .02) {
          c.globalAlpha = a;
          f();
          c.globalAlpha = 1;
        }
      };
    if (!lean)
      for (let i = ceil(a0 / 10 - 4.5) * 10; i < a0 + 45; i += 10) {
        const x = cx - f * tan(i * D - az), t = mod(i, 360) + '°', half = wide(t, 12) / 2;
        let free = clear(x, yh + 24, half);
        for (const { g, P } of figures)
          P.forEach((p, j) => {
            if (p) {
              const r = (5 - g.stars[j][2]) * 2.2 + 1.5;
              free = min(free, smooth(0, 3, max(abs(p[0] - x) - half - 1 - r * .4, abs(p[1] - yh - 24) - r - 7)));
            }
          });
        shown(edge(x, 26) * free, () => say([t], x, yh + 24, { size: 12, align: 'center', colour: DARK, halo: ICE }));
      }
    const row = SIGNS.map(([en, han, l, low]) => {
      const p = sky(l * D, 0), t = lean ? [en] : [en, han], half = length(t, 12) / 2;
      return {
        t,
        half,
        y: max(yh + (small ? 18 : lean ? 24 : 43), (sky(l * D, -low * D)?.[1] ?? 0) + 13),
        a: p ? edge(p[0], small ? 14 : 48) : 0,
        x: p ? clamp(p[0], half + 6, w - half - 6) : 0,
        out: p ? abs(p[0] - w / 2) : w
      };
    });
    for (const g of row)
      shown(
        g.a * clear(g.x, g.y, g.half)
          * min(
            ...row.map(o => o === g
              ? 1
              : 1
                - (1 - smooth(2, 14, abs(o.x - g.x) - o.half - g.half)) * (1 - smooth(0, 14, o.out - g.out))
                  * min(1, o.a * 3))
          ),
        () => say(g.t, g.x, g.y, { align: 'center', size: 12, colour: DARK, halo: ICE })
      );
    const taken = [[sun[0] - rs * 2, sun[1] - rs * 2, sun[0] + rs * 2, sun[1] + rs * 2]],
      block = ({ q, r }) => taken.push([q[0] - r, q[1] - r, q[0] + r, q[1] + r]);
    for (const { p, P, q, r } of body) {
      if (p.a < 5) continue;
      const X = w * (p.a < 9 ? .86 : small ? .15 : .8),
        i = P.findIndex((e, i) => i > 1 && P[i + 1] && e[2] > D0 && (e[0] - X) * (P[i - 1][0] - X) <= 0);
      if (i < 0) continue;
      const A = P[i - 1],
        B = P[i],
        f = (X - A[0]) / (B[0] - A[0] || 1),
        lie = j => atan2(P[j - 1][1] - P[j + 1][1], P[j - 1][0] - P[j + 1][0]),
        turn = lie(i - 1) * (1 - f) + lie(i) * f,
        t = [p.name, p.han, p.year].slice(0, small ? 1 : lean ? 2 : 3),
        half = length(t, 12) / 2;
      const o = 10 + (r + 3) * (q[2] > .5 ? 1 - smooth(half, half + 40, abs(q[0] - X)) : 0),
        x = X - o * sin(turn),
        y = A[1] + (B[1] - A[1]) * f + o * cos(turn),
        a = half * cos(turn) + 6,
        b = half * abs(sin(turn)) + 7,
        free = min(...row.map(g =>
          1 - g.a * (1 - smooth(0, 16, max(abs(g.x - x) - g.half - a, abs(g.y - y) - 7 - b)))));
      shown(free, () => say(t, x, y, { align: 'center', turn, size: 12, colour: SOFT }));
      taken.push([x - a, y - b, x + a, y + b]);
    }
    const low = h - (small ? 16 : lean ? 24 : 36),
      tall = small ? 14 : lean ? 18 : 25,
      up = low - tall * .5 - 13;
    say([asDate(d)], left, up, { size: tall, halo: 0 });
    say(back ? ['Mars runs back', '逆行'] : ['Mars moves on', '顺行'], left, low, { colour: back ? RED : SOFT, halo: 0 });
    taken.push([0, up - tall * .6, left + wide('30 Nov 2040', tall) + 6, h]);
    if (mark) {
      const [[x, y], g, t] = mark,
        words = [w < 780 ? 'overtaking' : 'The Earth overtakes Mars', asDate(t)],
        W = max(...words.map(o => length([o], 12))),
        l = small ? right - W : clamp(x + 13, 6, w - W - 6),
        b = small ? low : min(y, h - 13) - clamp(x + 13 - l, 0, 13) + 3;
      shown(g, () => {
        k.star(x, y, small ? 4 : 6, BRASS);
        words.forEach((
          o,
          i
        ) => say([o], small ? right : l, b - (1 - i) * (small ? low - up : 16), {
          align: small ? 'right' : 'left',
          colour: DARK,
          size: 12,
          halo: 0
        }));
      });
      if (g > .1) taken.push([l - 4, b - 25, l + W + 4, b + 10]);
    }
    // the near ones: each takes a free seat beside its ball, off its own tail, and keeps it as long as it stays free;
    // then it fades and comes back at the next one
    const A = body[2].q,
      B = tip || A,
      cut = R => {
        const g = (x, y) => (B[0] - A[0]) * (y - A[1]) > (B[1] - A[1]) * (x - A[0]),
          n = g(R[0], R[1]) + g(R[2], R[1]) + g(R[0], R[3]) + g(R[2], R[3]);
        return n % 4
          && min(A[0], B[0]) < R[2]
          && max(A[0], B[0]) > R[0]
          && min(A[1], B[1]) < R[3]
          && max(A[1], B[1]) > R[1];
      };
    const name = (id, parts, [x, y], r, first, colour = INK, full = 1, tail = []) => {
      const W = length(parts, F),
        S = [[-r - W, 4], [r, 4], [-W / 2, r + 8], [-W / 2, -r - 8], [-r - W, -11], [r, -11]],
        o = s.seat[id] ||= { i: first, a: 1 };
      let R;
      const free = i => {
        const [a, b] = S[i], R = [x + a - 3, y + b - 9, x + a + W + 3, y + b + 9];
        return R[0] > 2
          && R[2] < w - 2
          && !taken.some(t => t[0] < R[2] && t[2] > R[0] && t[1] < R[3] && t[3] > R[1])
          && !cut(R)
          && !tail.some(t => t[0] > R[0] && t[0] < R[2] && t[1] > R[1] && t[1] < R[3])
          && (R.i = i, R);
      };
      for (const i of [o.i, first, 4 + first, 1 - first, 5 - first, 2, 3, 0, 1]) if (S[i] && (R = free(i))) break;
      const stay = R && R.i === o.i;
      o.a = dt ? o.a + (!!stay - o.a) * (1 - exp(-(stay ? 8 : 14) * dt)) : +!!stay;
      if (R && !stay && o.a < .08) { o.i = R.i; if (!dt) o.a = 1; }
      if (R && R.i === o.i) taken.push(R);
      const X = x + S[o.i][0],
        Y = y + S[o.i][1],
        g = clamp(1.1 - hypot(X + W / 2 - sun[0], Y - sun[1]) / (115 * u + 10), 0, 1),
        halo = `rgba(${round(mix(245, 252, g))},${round(mix(248, 232, g))},${round(mix(252, 192, g))},.8)`;
      shown(o.a * full, () => say(parts, X, Y, { colour, halo }));
    };
    body.slice(small ? 2 : 1).forEach(block);
    name('sun', ['Sun', '太阳'], sun, rs * 2.3 + 3, 2);
    if (!small) block(body[0]);
    // Mercury has its name only while the clock is slow: on the far side it whirls too fast to be read
    for (const i of small ? [2, 3] : [2, 3, 1, 0]) {
      const { p, q, r, T } = body[i], x = q[0] - sun[0], y = q[1] - sun[1];
      name(
        p.name,
        [p.name, p.han],
        q,
        r + (p === MARS ? 13 : 8),
        y > 1.4 * abs(x) ? 2 : x < 0 ? 0 : 1,
        i > 1 ? INK : SOFT,
        i || still ? 1 : 1 - smooth(.9, 1.3, slow(s.v)),
        i > 1 ? T.slice(1, T.length * .6) : []
      );
    }
  }
};
