/* The sky as a whole ball round the earth (浑天): the bronze sky of Zhang Heng (张衡, 78 to 139), which dripping water
   turned. Exact parallel projection, seen from the south-east.

   LODGES     the 28 lodges (二十八宿), one in each line: name, what the name means, how wide it is in du (Han shu 21;
              the circle has 365 1/4 du), how its stars are joined, and then for every star right ascension, distance
              from the pole (degrees) and magnitude. The stars are those of the Yale Bright Star Catalogue, turned
              back by precession to the year 120. The figures are those of the Chinese sky in Stellarium, by
              Karrie Berglund and Sun Shuwei (CC BY-SA 4.0), some of them simplified. Two of them are no lodges: the
              Big Dipper and the star that was called the Emperor. The widths are what Han astronomers measured, the
              stars are where they really were: 20 of the 28 first stars meet their mark on the ring within one du
   LAT        how high the pole stands over Luoyang.  SLANT: how far the ecliptic runs from the equator, 24 du (Jin
              shu 11)
   FROM       where we stand, counted from the south to the east.  BEAT: seconds from drop to drop. Every drop turns
              the sky by one ke, a hundredth of a day
   lights     the real Sun and the real Moon, from the first terms of the series in Meeus, "Astronomical Algorithms",
              chapters 25 and 47

   It begins with today and with the hour on the clock of whoever looks. One turn of the sky, by itself or by hand, is
   one day: the Sun creeps on, the Moon moves on, and the plant beside it opens or drops a pod. The lodges that rise,
   stand highest and set are called out as in the closed room of Zhang Heng. */
import { INK, SOFT, BRASS, RED, PI, TAU, FACE, clamp, mod, sides } from './kit.js';

const LODGES = [
  ['角', 'Horn', 12, '01', 177.1, 90.9, 1, 179.8, 80.4, 3],
  ['亢', 'Neck', 9, '3012', 188.9, 90.5, 4, 189.9, 86.3, 4, 193.2, 82.8, 5, 190.2, 93.7, 5],
  ['氐', 'Root', 15, '0123', 197.6, 97.0, 3, 202.4, 101.3, 5, 208.5, 96.9, 4, 204.7, 91.0, 3],
  ['房', 'Room', 5, '2103', 212.6, 108.9, 3, 213.4, 105.5, 2, 215.1, 102.8, 3, 211.6, 111.9, 4],
  ['心', 'Heart', 5, '012', 217.9, 109.1, 3, 219.7, 110.2, 1, 220.9, 112.2, 3],
  [
    '尾', 'Tail', 18, '012345678', 223.1, 118.7, 2, 222.7, 122.5, 3, 222.3, 126.8, 4, 226.0, 128.3, 3, 231.9, 129.1,
    2, 235.0, 126.7, 3, 234.1, 125.4, 2, 232.6, 123.2, 2, 231.8, 123.2, 3
  ],
  ['箕', 'Basket', 11, '0123', 241.7, 118.0, 3, 245.5, 118.1, 3, 245.2, 122.7, 2, 243.0, 124.7, 3],
  [
    '斗', 'Dipper', 26.25, '012345', 245.7, 109.2, 4, 248.2, 114.1, 3, 252.1, 116.4, 3, 254.6, 116.1, 2, 257.2, 118.0,
    3, 255.6, 120.0, 3
  ],
  [
    '牛', 'Ox', 8, '210 03453', 278.3, 108.7, 3, 278.0, 106.3, 4, 276.6, 106.2, 6, 279.3, 112.3, 5, 279.8, 112.8, 7,
    279.7, 112.0, 5
  ],
  ['女', 'Girl', 12, '0123', 286.0, 104.5, 4, 287.3, 104.2, 5, 287.5, 100.9, 6, 286.7, 100.1, 4],
  ['虚', 'Emptiness', 10, '01', 297.6, 102.3, 3, 295.2, 91.1, 4],
  ['危', 'Rooftop', 17, '012', 306.9, 98.2, 3, 308.8, 91.9, 4, 302.8, 87.4, 2],
  ['室', 'Encampment', 16, '01', 323.0, 84.2, 2, 323.8, 71.4, 2],
  ['壁', 'Wall', 9, '01', 339.6, 85.1, 3, 338.9, 71.2, 2],
  [
    '奎', 'Legs', 16, '0123456789abcdef0', 350.2, 77.0, 4, 347.8, 76.2, 4, 348.4, 72.7, 7, 345.8, 71.1, 4, 346.0,
    69.6, 3, 345.5, 66.7, 4, 348.4, 59.4, 5, 349.9, 61.9, 4, 352.9, 64.8, 2, 351.4, 68.6, 6, 353.4, 70.3, 5, 355.6,
    71.6, 5, 355.3, 73.1, 5, 354.0, 75.8, 5, 353.6, 79.3, 5, 352.2, 78.9, 5
  ],
  ['娄', 'Bond', 12, '012', 6.6, 76.4, 2, 3.8, 79.2, 3, 3.6, 80.7, 5],
  ['胃', 'Stomach', 14, '012', 14.8, 71.5, 5, 15.6, 69.9, 5, 16.3, 71.8, 4],
  ['昴', 'Hairy Head', 11, '10234', 29.6, 73.5, 4, 29.8, 73.3, 4, 29.9, 73.7, 4, 30.2, 73.5, 3, 30.6, 73.5, 4],
  [
    '毕', 'Net', 16, '0123654 37', 40.7, 77.0, 4, 40.1, 78.3, 4, 39.6, 78.8, 4, 39.1, 80.8, 4, 42.9, 79.4, 1, 41.2,
    80.2, 4, 40.7, 80.6, 4, 34.9, 84.6, 3
  ],
  ['觜', 'Turtle Beak', 2, '102', 58.3, 83.5, 4, 58.3, 83.9, 4, 58.9, 84.0, 4],
  [
    '参', 'Three Stars', 9, '30126 24 05', 61.8, 94.9, 2, 60.5, 94.4, 2, 59.3, 93.7, 2, 63.7, 85.1, 1, 56.5, 87.4, 2,
    64.9, 102.2, 2, 56.4, 102.2, 0
  ],
  [
    '井', 'Well', 33, '0123 4567 15 26', 67.6, 69.0, 3, 69.5, 71.0, 4, 72.4, 74.4, 2, 74.9, 77.5, 3, 72.1, 65.5, 3,
    74.7, 68.5, 5, 78.0, 69.1, 4, 82.3, 72.4, 4
  ],
  ['鬼', 'Ghost', 4, '0123', 100.4, 67.6, 5, 100.2, 65.3, 5, 102.7, 63.8, 5, 103.7, 67.0, 4],
  [
    '柳', 'Willow', 15, '12340 3567', 104.1, 79.6, 4, 104.7, 81.9, 4, 105.8, 81.6, 4, 106.7, 79.0, 4, 106.2, 78.5, 3,
    108.5, 78.7, 3, 111.3, 79.1, 5, 113.8, 81.5, 4
  ],
  [
    '星', 'Star', 7, '540123', 118.6, 91.9, 2, 118.2, 86.0, 5, 118.7, 84.4, 5, 120.6, 84.1, 4, 117.0, 93.0, 5, 117.2,
    95.5, 5
  ],
  ['张', 'Extended Net', 18, '30124', 125.3, 97.3, 4, 129.6, 94.2, 4, 133.8, 98.3, 4, 122.5, 97.1, 5, 136.8, 98.0, 5],
  [
    '翼', 'Wings', 18, '30129 04a 15678', 142.1, 99.0, 4, 148.0, 97.9, 4, 152.8, 98.3, 5, 139.4, 97.1, 3, 147.7, 99.0,
    5, 146.5, 95.1, 4, 151.1, 93.2, 5, 148.2, 92.6, 6, 147.5, 91.1, 5, 155.5, 97.0, 5, 145.3, 103.3, 4
  ],
  ['轸', 'Chariot', 17, '3210', 159.0, 102.3, 3, 160.3, 97.2, 3, 163.6, 96.1, 3, 164.8, 103.0, 3],
  [
    '北斗', 'Big Dipper', 0, '0123456', 129.2, 19.4, 2, 131.6, 24.7, 2, 149.7, 26.3, 2, 156.4, 22.7, 3, 170.1,
    23.6, 2, 180.3, 24.8, 2, 187.1, 30.7, 2
  ],
  ['帝', 'Emperor', 0, '', 235.8, 8.6, 2],
];
const RAD = PI / 180,
  DU = TAU / 365.25,
  KE = TAU / 100,
  BEAT = 1.6,
  LAT = 34.6 * RAD,
  SLANT = 24 * DU,
  FROM = 35 * RAD,
  FIRST = 177.1 * RAD,
  WORD = '#7c5d27',
  DAY = 864e5,
  BLUE = a => `rgba(43,79,198,${a})`,
  DARK = a => `rgba(20,26,51,${a})`;
let sum = 0;
export const HOUSES = LODGES.filter(l => l[2]).map(([han, name, wide]) => {
  const a = FIRST + sum * DU;
  sum += wide;
  return { han, name, wide, a, mid: a + wide / 2 * DU };
});
// every star of the list, made by star(right ascension, distance from the pole, magnitude, its lodge), and every
// line as the numbers of the two stars it joins
export function figures(star) {
  const stars = [], lines = [];
  for (const [of, , , join, ...v] of LODGES) {
    const first = stars.length;
    for (let i = 0; i < v.length; i += 3) stars.push(star(v[i] * RAD, v[i + 1] * RAD, v[i + 2], of));
    for (const part of join.split(' '))
      for (let i = 1; i < part.length; i++)
        lines.push([first + parseInt(part[i - 1], 16), first + parseInt(part[i], 16)]);
  }
  return [stars, lines];
}
const [STARS, LINES] = figures((a, d, m, of) => ({ of, a, s: Math.sin(d), c: Math.cos(d), m, x: 0, y: 0, z: 0 }));
// the Sun and the Moon n days after noon of 1 January 2000: how far along the ecliptic, and how far the Moon is from
// it, good to a fifth of a degree
const S = a => Math.sin(a * RAD),
  lights = n => {
    const M = 357.528 + .9856003 * n,
      m = 134.963 + 13.064993 * n,
      F = 93.272 + 13.22935 * n,
      D = 297.85 + 12.190749 * n;
    return [
      280.46 + .9856474 * n + 1.915 * S(M),
      218.316 + 13.176396 * n + 6.289 * S(m) + 1.274 * S(2 * D - m) + .658 * S(2 * D) + .214 * S(2 * m) - .186 * S(M),
      5.128 * S(F) + .281 * S(m + F) + .278 * S(m - F)
    ].map(a => a * RAD);
  };
const lodge = a => HOUSES.findLast(l => mod(l.a - FIRST, TAU) <= mod(a - FIRST, TAU));
// the day of the month as the Chinese calendar counts it: day 1 is the day, from midnight to midnight in China, in
// which the Moon is new
const count = n => {
  const day = Math.floor(n + 5 / 6);
  let q = day + .1666;
  for (const a of [0, PI, PI]) { const [sun, moon] = lights(q); q -= (mod(moon - sun + a, TAU) - a) / TAU * 29.53; }
  return day - Math.floor(q + 5 / 6) + 1;
};
// metal: colours from one end of a ring to the other, for the near half and for the far half
const dim = (a, b, c) => [
  [0, `rgba(${a},.96)`], [.07, `rgba(${b},.58)`], [.5, `rgba(${c},.4)`], [.93, `rgba(${b},.58)`],
  [1, `rgba(${a},.96)`]
];
const PAPER = [
    [[0, '#b4c3dc'], [.12, '#dfe7f3'], [.4, '#fbfcfe'], [.75, '#e9eff8'], [1, '#b4c3dc']],
    dim('180,195,220', '205,216,234', '240,244,251')
  ],
  GOLD = [
    [[0, '#c9a868'], [.12, '#ecd9ae'], [.42, '#fffaf0'], [.78, '#efdfba'], [1, '#c9a868']],
    dim('201,168,104', '222,198,150', '250,240,218')
  ];
const EDGE = [[[0, INK], [1, INK]], dim('20,26,51', '20,26,51', '20,26,51')],
  RIM = [[[0, WORD], [1, WORD]], dim('124,93,39', '124,93,39', '124,93,39')];

export default {
  ratio: 1.15,
  label: 'A Chinese armillary sphere: the sky as a whole ball round a small still earth, half of it above the '
    + 'horizon and half below, with the 28 lodges on the ring of the equator.',
  hint: 'Drag to turn the sky or to tilt it',
  start() {
    const now = new Date();
    return {
      n: (now - Date.UTC(2000, 0, 1, 12)) / DAY,
      hour: now.getHours() + now.getMinutes() / 60,
      turn: 0,
      rush: 0,
      up: 17 * RAD,
      pods: []
    };
  },

  draw(k, s, { w, h, time, dt, drag, still, small }) {
    const c = k.c, R = Math.min(w * .385, h * (small ? .385 : .4)), X = w / 2, Y = h * (small ? .51 : .5);
    if (drag[0]) {
      const d = -drag[0] / R / .82;
      s.turn += d;
      if (dt) s.rush += (d / dt - s.rush) * .4;
    } else { s.turn += s.rush * dt; s.rush *= Math.exp(-dt * 1.6); }
    s.up = clamp(s.up + drag[1] * .005, 0, .8);
    const beat = time / BEAT - .8 * Math.sin(time / BEAT * TAU) / TAU,
      spin = beat * KE + s.turn,
      n = s.n + spin / TAU,
      [lon, moon, lat] = lights(n),
      sunA = Math.atan2(Math.sin(lon) * Math.cos(SLANT), Math.cos(lon)),
      th = sunA + (s.hour - 12) / 12 * PI + spin,
      date = count(n);

    // directions on the screen: [right, down, towards us]
    const sa = Math.sin(FROM),
      ca = Math.cos(FROM),
      se = Math.sin(s.up),
      ce = Math.cos(s.up),
      eye = (x, y, z) => [x * ca + y * sa, x * se * sa - y * se * ca - z * ce, x * ce * sa - y * ce * ca + z * se];
    const east = eye(1, 0, 0),
      north = eye(0, 1, 0),
      zenith = eye(0, 0, 1),
      pole = eye(0, Math.cos(LAT), Math.sin(LAT)),
      noon = eye(0, -Math.sin(LAT), Math.cos(LAT)),
      west = eye(-1, 0, 0);
    const mix = (a, u, b, v) => [a[0] * u + b[0] * v, a[1] * u + b[1] * v, a[2] * u + b[2] * v],
      dir = H => mix(noon, Math.cos(H), west, Math.sin(H)),
      place = (p, r = 1) => [X + p[0] * R * r, Y + p[1] * R * r];
    // a ring lies in the plane of a and b, n is its axis. front: where its near half begins
    const hoop = (a, b, n) => ({ a, b, n, front: Math.atan2(b[2], a[2]) - PI / 2 }),
      equator = hoop(noon, west, pole),
      horizon = hoop(north, east, zenith),
      meridian = hoop(north, zenith, east),
      v90 = dir(th - PI / 2),
      ecliptic = hoop(
        dir(th),
        mix(v90, Math.cos(SLANT), pole, Math.sin(SLANT)),
        mix(pole, Math.cos(SLANT), v90, -Math.sin(SLANT))
      );
    // go: on to a point of the plane of a ring, up above it. run: along a ring. tick: a stroke across it
    const go = (g, x, y, up, first) => {
      const px = X + R * (x * g.a[0] + y * g.b[0] + up * g.n[0]),
        py = Y + R * (x * g.a[1] + y * g.b[1] + up * g.n[1]);
      if (first) c.moveTo(px, py); else c.lineTo(px, py);
    };
    const tick = (g, t, r1, u1, r2, u2) => {
      const x = Math.cos(t), y = Math.sin(t);
      go(g, x * r1, y * r1, u1, true);
      go(g, x * r2, y * r2, u2);
    };
    const run = (g, r, up, from, to, join, n = 44) => {
      const d = (to - from) / n, p = Math.cos(d), q = Math.sin(d);
      let x = Math.cos(from) * r, y = Math.sin(from) * r;
      for (let i = 0; i <= n; i++) {
        go(g, x, y, up, !i && !join);
        const next = x * p - y * q;
        y = x * q + y * p;
        x = next;
      }
    };
    const line = (width, style, alpha = 1) => {
        c.lineWidth = width;
        c.strokeStyle = style;
        c.globalAlpha = alpha;
        c.stroke();
        c.globalAlpha = 1;
      },
      wide = (s, size, weight = 500) => { c.font = `${weight} ${size}px ${FACE}`; return c.measureText(s).width; };
    const shine = (g, r, stops) => {
      const n = Math.hypot(g.n[0], g.n[1]) || 1,
        x = -g.n[1] / n * R * r,
        y = g.n[0] / n * R * r,
        l = c.createLinearGradient(X - x, Y - y, X + x, Y + y);
      for (const [t, v] of stops) l.addColorStop(t, v);
      return l;
    };
    const strip = (g, [r1, u1], [r2, u2], from, to, fill) => {
        c.beginPath();
        run(g, r1, u1, from, to);
        run(g, r2, u2, to, from, true);
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      },
      edge = (g, list, from, to, colour) => {
        for (const [r, u, width] of list) {
          c.beginPath();
          run(g, r, u, from, to);
          line(width, colour);
        }
      };
    // a circle on the ball itself, at the height up: the part of it on this side, or on the far side
    const girdle = (g, up, near) => {
      const r = Math.sqrt(1 - up * up),
        e = -up * g.n[2] / (r * Math.hypot(g.a[2], g.b[2])),
        half = Math.acos(clamp(e, -1, 1)),
        m = g.front + PI / 2;
      if (near ? half > 0 : half < PI)
        near ? run(g, r, up, m - half, m + half) : run(g, r, up, m + half, m + TAU - half);
    };
    const veil = [[.24, .28, .4], [1, .86, .4]].map(v => {
      const g = c.createRadialGradient(X, Y, 0, X, Y, R);
      [0, .86, 1].forEach((t, i) => g.addColorStop(t, DARK(v[i])));
      return g;
    });  // lines on the ball fade with the distance from us

    for (const st of STARS) {
      const H = th - st.a, p = Math.cos(H) * st.s, q = Math.sin(H) * st.s;
      st.x = X + R * (noon[0] * p + west[0] * q + pole[0] * st.c);
      st.y = Y + R * (noon[1] * p + west[1] * q + pole[1] * st.c);
      st.z = noon[2] * p + west[2] * q + pole[2] * st.c;
    }
    const spot = (a, b) => mix(
        mix(ecliptic.a, Math.cos(a) * Math.cos(b), ecliptic.b, Math.sin(a) * Math.cos(b)),
        1,
        ecliptic.n,
        Math.sin(b)
      ),
      sun = spot(lon, 0),
      pearl = spot(moon, lat);
    const top = lodge(th).han, thick = small ? .078 : .068;
    // each of these draws one half: near, or far
    const stars = near => {
      const f = near ? 1 : -1, style = veil[near ? 1 : 0];
      c.beginPath();
      for (const l of HOUSES) {
        const g = { a: pole, b: dir(th - l.a), n: pole };
        let m = Math.atan2(g.b[2], pole[2]);
        if (m < -PI / 2) m += TAU;
        const lo = clamp(m - PI / 2, LAT, PI - LAT), hi = clamp(m + PI / 2, LAT, PI - LAT);
        for (const [from, to] of near ? [[lo, hi]] : [[LAT, lo], [hi, PI - LAT]])
          if (to > from) run(g, 1, 0, from, to, false, 12);
      }
      line(.6, style, .3);
      c.beginPath();
      for (const up of [Math.cos(LAT), -Math.cos(LAT)]) girdle(equator, up, near);
      line(.7, style, .5);  // the stars inside the one never set, those inside the other never rise
      c.beginPath();
      for (const [a, b] of LINES)
        if (STARS[a].z * f > 0) { c.moveTo(STARS[a].x, STARS[a].y); c.lineTo(STARS[b].x, STARS[b].y); }
      line(small ? .7 : .9, style, .7);
      for (const st of STARS)
        if (st.z * f > 0)
          k.star(st.x, st.y, (small ? .62 : 1) * (1.9 + (6 - st.m) * .95), st.of === top ? RED : style);
      if (near) {
        c.beginPath();
        for (const [a, b] of LINES)
          if (STARS[a].of === top && STARS[a].z > 0) {
            c.moveTo(STARS[a].x, STARS[a].y);
            c.lineTo(STARS[b].x, STARS[b].y);
          }
        line(small ? .9 : 1.2, RED);
      }
    };
    const belt = near => {
      const i0 = near ? 0 : 1,
        from = equator.front + i0 * PI,
        to = from + PI,
        b = thick,
        colour = shine(equator, 1, EDGE[i0]),
        size = small ? 12.5 : 18.5,
        side = H => (Math.cos(H) * noon[2] + Math.sin(H) * west[2] > 0) === near;
      strip(equator, [1, b], [1, -b], from, to, shine(equator, 1, PAPER[i0]));
      edge(equator, [[1, b, 1.1], [1, -b, 1.1], [1, b - .008, .5], [1, -b + .017, .5]], from, to, colour);
      c.beginPath();
      for (let i = 0; i < 365; i += small ? 5 : 1) {
        const H = th - FIRST - i * DU;
        if (side(H)) tick(equator, H, 1, -b, 1, -b + (i % 5 ? .017 : .026));
      }
      line(.5, colour);
      c.beginPath();
      for (const l of HOUSES) if (side(th - l.a)) tick(equator, th - l.a, 1, -b, 1, b);
      line(1, colour);
      // the names are engraved: outside on the near half, inside on the far half
      for (const l of HOUSES) {
        const H = th - l.mid,
          p = dir(H),
          t = mix(noon, Math.sin(H), east, Math.cos(H)),
          f = near ? 1 : -1,
          wide = Math.hypot(t[0], t[1]),
          a = side(H) && clamp((l.wide * DU * R * wide - size) / 5 + .4, 0, 1) * clamp(wide * 3 - 1, 0, 1);
        if (a) {
          c.save();
          c.globalAlpha = a * (near ? 1 : .42);
          c.transform(t[0] * f, t[1] * f, -pole[0], -pole[1], ...place(mix(p, 1, pole, .006)));
          k.text(l.han, 0, 0, { han: true, size, align: 'center', halo: false });
          c.restore();
        }
      }
    };
    const road = near => {
      const i0 = near ? 0 : 1,
        from = ecliptic.front + i0 * PI,
        b = .021,
        r = .985,
        colour = shine(ecliptic, r, RIM[i0]);
      strip(ecliptic, [r, b], [r, -b], from, from + PI, shine(ecliptic, r, GOLD[i0]));
      edge(ecliptic, [[r, b, 1], [r, -b, 1]], from, from + PI, colour);
      c.beginPath();
      for (let i = 0; i < 360; i += 3) {
        const t = i * RAD;
        if ((Math.cos(t) * ecliptic.a[2] + Math.sin(t) * ecliptic.b[2] > 0) === near)
          tick(ecliptic, t, r, i % 15 ? -b + .014 : b, r, -b);
      }
      line(.5, colour);
      if (pearl[2] > 0 === near) {
        const r = small ? 4.2 : 7, e = sun[0] * pearl[0] + sun[1] * pearl[1] + sun[2] * pearl[2];
        c.save();
        c.globalAlpha = clamp(.8 + pearl[2] * 2, .5, 1);
        c.translate(...place(pearl, .985));
        k.glow(0, 0, r * 3.4, '255,255,255', .95);
        c.rotate(Math.atan2(sun[1] - e * pearl[1], sun[0] - e * pearl[0]));
        k.dot(0, 0, r, '#fffef8');
        c.beginPath();
        c.arc(0, 0, r, PI / 2, PI * 1.5);
        c.ellipse(0, 0, r * Math.abs(e), r, 0, PI * 1.5, PI / 2, e < 0);
        c.fillStyle = DARK(.72);
        c.fill();
        k.ring(0, 0, r, { width: .9 });
        c.restore();
      }
      if (sun[2] > 0 !== near) return;
      const [x, y] = place(sun, r), d = small ? 5 : 8, seen = clamp(.8 + sun[2] * 2, .55, 1);
      c.globalAlpha = seen;
      if (near) k.glow(x, y, R * .26, '255,200,104', .95);
      k.dot(x, y, d, '#fffaf0');
      k.ring(x, y, d, { width: 1.3, colour: BRASS });
      c.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = i / 16 * TAU, l = d * (i % 2 ? 1.6 : 2.05);
        c.moveTo(x + Math.cos(a) * d * 1.3, y + Math.sin(a) * d * 1.3);
        c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      }
      line(1, BRASS, seen);
    };
    const nest = near => {
      const i0 = near ? 0 : 1,
        m = meridian.front + i0 * PI,
        hz = horizon.front + i0 * PI,
        colour = shine(meridian, 1.12, EDGE[i0]),
        flat = shine(horizon, 1.14, EDGE[i0]),
        cut = [m];
      for (let a = Math.ceil(m / PI) * PI; a < m + PI; a += PI) cut.push(a);
      cut.push(m + PI);
      const frame = up => {
        for (let j = 1; j < cut.length; j++) {
          const from = cut[j - 1], to = cut[j];
          if (Math.sin((from + to) / 2) > 0 !== up) continue;
          strip(meridian, [1.075, 0], [1.155, 0], from, to, shine(meridian, 1.12, PAPER[i0]));
          edge(meridian, [[1.075, 0, 1.1], [1.155, 0, 1.1], [1.092, 0, .5], [1.148, 0, .5]], from, to, colour);
          c.beginPath();
          for (let i = Math.ceil(from / DU); i * DU < to; i++)
            tick(meridian, i * DU, 1.075, 0, i % 5 ? 1.092 : 1.104, 0);
          line(.5, colour);
        }
      };
      frame(false);
      strip(horizon, [1.075, 0], [1.2, 0], hz, hz + PI, shine(horizon, 1.14, PAPER[i0]));
      edge(
        horizon,
        [[1.075, 0, 1.1], [1.2, 0, 1.2], [1.095, 0, .5], [1.19, 0, .5], ...(near ? [[1.2, -.02, .8]] : [])],
        hz,
        hz + PI,
        flat
      );
      c.beginPath();
      for (let i = Math.ceil(hz / DU); i * DU < hz + PI; i++) tick(horizon, i * DU, 1.075, 0, 1.095, 0);
      for (let i = Math.ceil(hz / PI * 12 - .5); (i + .5) * PI / 12 < hz + PI; i++)
        tick(horizon, (i + .5) * PI / 12, 1.095, 0, 1.19, 0);
      line(.5, flat);
      frame(true);
    };

    // the shell of the egg, the far half of everything, and the lines that lead from the three calls to their places
    const size = small ? 12 : 13.5,
      e = small ? 10 : 14,
      shell = c.createRadialGradient(X - R * .25, Y - R * .3, R * .2, X, Y, R);
    shell.addColorStop(0, 'rgba(255,255,255,.55)');
    shell.addColorStop(.72, 'rgba(220,229,244,.12)');
    shell.addColorStop(1, 'rgba(120,146,200,.22)');
    k.dot(X, Y, R, shell);
    k.ring(X, Y, R, { width: .7, colour: DARK(.4) });
    if (sun[2] <= 0) {
      c.globalAlpha = clamp(.8 + sun[2] * 2, .55, 1);
      k.glow(...place(sun, .985), R * .26, '255,200,104', .95);
      c.globalAlpha = 1;
    }
    nest(false);
    belt(false);
    stars(false);
    road(false);

    // the water, and the earth that floats in the middle like a yolk. Every drop is a ring on the water
    const on = still ? 0 : mod(beat, 1), ball = R * .09;
    for (let i = 0; i < 9; i++) {
      const q = (i + on) / 9;
      k.ring(X, Y, (.1 + q ** 1.2 * .86) * R, {
        flat: se,
        width: .8,
        colour: BLUE(.5 * (1 - q) * Math.min(1, q * 9))
      });
    }
    k.line([place(pole, -1.115), place(pole, 1.115)], 1.4, BRASS);
    const yolk = c.createRadialGradient(X - ball * .4, Y - ball * .5, ball * .1, X, Y, ball * 1.05);
    yolk.addColorStop(0, '#fffdf4');
    yolk.addColorStop(.5, '#f3d389');
    yolk.addColorStop(1, '#c4953f');
    k.dot(X, Y, ball, yolk);
    k.ring(X, Y, ball, { width: 1, colour: WORD });
    k.ring(X, Y, ball, { flat: se, width: .8, colour: BLUE(.7), from: 0, to: PI });
    c.beginPath();
    for (let i = 1; i < 16; i++) girdle(horizon, -Math.sin(i / 16 * PI / 2), true);
    line(.7, BLUE(.3));

    // the names of the parts, each with a line that leads to it
    const tight = w < 640,
      tags = [],
      tag = (p, title, han, ox, oy, colour = INK) => {
        const m = ox > 0 ? 1 : -1,
          own = wide(title, size) + 6,
          all = own + (tight ? 0 : size * 2 + 3),
          x = m > 0 ? Math.min(p[0] + ox, w - e - all) : Math.max(p[0] + ox, e + all),
          y = p[1] + oy,
          over = (p[0] - x) * m > 0;
        k.line(
          [
            p,
            over
              ? [
                clamp(p[0], Math.min(x, x + all * m) + 8, Math.max(x, x + all * m) - 8),
                y + (oy < 0 ? 1 : -1) * (tight ? 19 : 11)
              ]
              : [x - 4 * m, y]
          ],
          .8,
          colour
        );
        tags.push(() => {
          const align = m > 0 ? 'left' : 'right';
          k.text(title, tight || m > 0 ? x : x - size * 2 - 9, y - (tight ? 7 : 0), { size, align, colour });
          k.text(han, tight || m < 0 ? x : x + own, y + (tight ? 9 : 0), {
            han: true,
            size: size + 1,
            align,
            colour
          });
        });
      };
    const far = (g, r, x, y) => {
      const t = Math.atan2(g.b[0] * x + g.b[1] * y, g.a[0] * x + g.a[1] * y);
      return place(mix(g.a, Math.cos(t), g.b, Math.sin(t)), r);
    };  // the point of a ring that lies farthest in one direction
    stars(true);
    road(true);
    belt(true);
    nest(true);
    if (!small) {  // a ring touches the rim of the ball where its near half begins: there its name stands
      const rim = (g, r, side) => {
          const p = mix(g.a, Math.cos(g.front), g.b, Math.sin(g.front));
          return place(p, p[0] * side > 0 ? r : -r);
        },
        gold = rim(ecliptic, .985, 1),
        end = rim(equator, 1, -1);
      tag(
        gold,
        'Ecliptic',
        '黄道',
        26,
        Math.min(h - w * .15 - 34, Math.max(gold[1] + 12, Y + R * (.66 * se + .12))) - gold[1],
        WORD
      );
      tag(end, 'Equator', '赤道', -22, tight ? Math.max(-30, 70 - end[1]) : -30);
      const west = far(horizon, 1.2, -.96, .28);
      tag(west, 'Horizon', '地平', -999, Y + R * se * .66 + 26 - west[1]);
      tag(far(meridian, 1.155, -.3, -.95), 'Meridian', '子午', -26, -8);
      const tip = place(pole, 1.115), high = clamp(122 - tip[1], 0, 40);
      tag(tip, 'North pole', '北极', 24 + high * .6, Math.max(-18, 104 - tip[1]), WORD);
    }
    for (const f of [1, -1]) {
      const p = place(pole, 1.115 * f);
      k.dot(...p, small ? 3 : 4.5, '#fffaf0');
      k.ring(...p, small ? 3 : 4.5, { width: 1.2, colour: BRASS });
    }
    for (const t of tags) t();

    // the calls from the closed room, and a red line across the equator at the place they speak of
    const [left, right] = sides(w, small), large = w * (small ? .045 : .034), gap = small ? 19 : w * .031;
    const say = (title, call, H, x, y, m, line = y + gap) => {
      const l = lodge(th - H),
        p = dir(H),
        n = wide(l.name, large, 350) + large * .28,
        r = wide(title, size, 500) + 6,
        X = m > 0 ? x : x - n - large * .92,
        Z = m > 0 ? x + 14 : x - r - size * 2 - 1;
      k.line([place(mix(p, 1, pole, -thick)), place(mix(p, 1, pole, thick))], small ? 1.3 : 1.7, RED);
      k.text(l.name, X, y, { size: large, weight: 350, halo: false });
      k.text(l.han, X + n, y, { size: large * .92, han: true, halo: false });
      k.star(Z - 8, line, 6, RED);
      k.text(title, Z, line, { size, colour: SOFT, halo: false });
      k.text(call, Z + r, line, { size: size + .5, colour: SOFT, han: true, halo: false });
    };
    const y = w * (small ? .045 : .05);
    say(small ? 'highest' : 'stands highest', '已中', 0, left, y, 1);
    say('rises', '始见', -PI / 2, right, y, -1);
    // on a phone the ring leaves room for a long name only at the very bottom, so there it stands under its call
    if (small) say('sets', '今没', PI / 2, left, h - 9, 1, h - 9 - gap);
    else say('sets', '今没', PI / 2, left, h - 18 - gap, 1);

    // the plant that the same wheels moved: it opens a pod every day until the Moon is full, and from the sixteenth
    // day on a pod falls every day
    const H = small ? 50 : w * .15,
      bx = right - H * .42,
      by = h - (small ? 8 : 18),
      stem = t => [bx + Math.sin(t * 2.6) * H * .06, by - t * H],
      P = [];
    for (let i = 0; i <= 12; i++) P.push(stem(i / 12 * .93));
    k.line([[bx - H * .5, by], [bx + H * .42, by]], .8, SOFT);
    k.taper(P, small ? 1.6 : 2.6, .7, WORD);
    for (let i = 0; i < 15; i++) {
      const t = .2 + .75 * i / 14,
        m = i === 14 ? 0 : i % 2 ? 1 : -1,
        l = H * (.27 - .12 * i / 14),
        a = m ? -PI / 2 + m * (1.05 - .3 * i / 14) : -PI / 2,
        [x, y] = stem(Math.min(t, .93)),
        tip = m ? [x + Math.cos(a) * l, y + Math.sin(a) * l] : [x, y - 2],
        up = +(date > i),
        down = +(date > i + 15),
        pod = s.pods[i] ||= [up, down],
        go = (v, to) => still ? to : v + clamp(to - v, -dt * 1.3, dt * 1.3);
      pod[0] = go(pod[0], up);
      pod[1] = up ? go(pod[1], down) : pod[0] ? pod[1] : 0;
      const [open, fall] = pod;
      if (m) {
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x + m * l * .5, y - l * .05, ...tip);
        line(small ? .6 : .9, WORD);
      }
      if (!open) { k.dot(...tip, small ? .8 : 1.3, WORD); continue; }
      const q = H * .058 * open,
        gx = tip[0] + ((bx + (i * 37 % 15 - 7) / 7 * H * .4) - tip[0]) * fall,
        gy = tip[1] + (by - 2 - tip[1]) * fall * fall;
      c.save();
      c.translate(gx, gy);
      c.rotate(a + (PI - a) * fall);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(q, -q * .95, q * 2.1, 0);
      c.quadraticCurveTo(q, q * .95, 0, 0);
      c.restore();
      c.fillStyle = fall === 1 ? 'rgba(160,124,60,.25)' : '#f6e3b2';
      c.fill();
      line(small ? .7 : .9, WORD, fall === 1 ? .55 : 1);
    }
    const day = `day ${date}`;
    if (small) k.text(day, bx - H * .5 - 4, by - 5, { size, align: 'right', halo: false });
    else {
      k.text(`${day} of the Moon`, bx - H * .5 - 8, by - 22, { size, align: 'right', halo: false });
      const x = bx - H * .5 - 8 - size * 2 - 8;
      k.text('calendar plant', x, by - 3, { size, align: 'right', colour: SOFT, halo: false });
      k.text('蓂荚', x + 6, by - 3, { size: size + .5, han: true, colour: SOFT, halo: false });
    }
  }
};
