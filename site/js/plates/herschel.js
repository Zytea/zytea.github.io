/* Counting stars to find a shape. Above, in ink, the Milky Way as William Herschel had it engraved in 1785; below, in
   brass, the Milky Way we know. He pointed his telescope along one great circle of the sky and counted the stars in
   its round field. If stars stand evenly everywhere, and the telescope sees the last of them, then the count S tells
   how far they reach: distance = cube root of (S / tan(7.5')^2) - 1, in distances of Sirius.

     GAGES    his own 129 counts, the ones he marked for this figure (Philosophical Transactions 75, 1785): right
              ascension in minutes of time, distance from the north pole in degrees, stars in a field a quarter of a
              degree wide. An i marks those that his engraving shows inside the outline, not on it
     ARMS     the spiral arms as Reid and others measured them in 2019 (arXiv 1910.03357, table 2). Angles in degrees
              round the centre, 0 towards the Sun and growing with the turning of the disc, radius in kiloparsec. The
              last two angles say how far the arm is carried on beyond the measured part
     SIRIUS   8.6 light years: with it, his figure and the real disc are drawn here at one scale
     R0       from the Sun to the centre, 8.18 kpc or 26,700 light years (GRAVITY Collaboration, 2019, arXiv
              1904.05721). RIM: the disc is 100,000 light years wide. Its bar is 5 kpc long on each side and turned by
              30 degrees (Wegg and others, 2015)
     PACE     seconds from one count to the next: a rest, and more time for a wide gap

   The large stars are the counts. The small ones only fill the shape evenly, as he believed; the strokes in the brass
   disc only shade its arms. */
import { INK, SOFT, BRASS, RED, PI, TAU, FACE, SONG, clamp, mix, mod, sides, smooth } from './kit.js';

const { sin, cos, tan, atan2, hypot, min, max, abs, floor, round, exp, sqrt, cbrt, log } = Math,
  D = PI / 180,
  SIRIUS = 8.6,
  KPC = 3261.6,
  R0 = 8.18,
  RIM = 50000 / KPC;
const GAGES = `
  9.9,113.3,4.1 12.9,113.3,3.2i 21.9,113.3,3.9 57.9,113.3,3.8 63.9,113.3,2.8i 136.4,110.9,4.2 143.3,113.1,4.2
  147.7,115.3,3i 169.5,110.9,6.1 216,113,4.9 248.5,114.9,4.2 256.6,112.8,6.2 266.6,112.8,8.8 273.5,114.9,8.1i
  327.8,110.7,17.7 333.3,115,13.5 344,116.7,11.5i 347.6,112.6,19.3 357.6,110.5,19.6 369.6,113.6,26 371.6,112.1,33
  387.2,94.6,132 399.1,99.1,50i 404.5,100.5,67 409.1,87.3,120 411.1,98.5,78i 414.1,111.2,45 417.1,100,34i
  417.6,98.8,83i 418.6,112.8,81 424,92,102 424.6,99,70 425.1,111.2,70 428.1,112.3,62i 432.1,100.1,118 435.6,98.2,112
  439,91.8,58 445.1,111.3,168 448.1,112.6,204 461.1,113.4,108 473.1,86.7,28.3 481.1,111.3,80 487.6,99,45
  491.1,99.4,24.2i 492.6,112.3,52i 502.1,111.5,35 520.1,111.2,22 526.6,91.4,20.3 537.4,66.3,8.3 545.6,91.4,13.8
  561,88.1,11.5 578.1,90.4,7.9 582.3,86.3,7.7 616.1,88.1,7.2 625.1,88.1,4.9 626,81.7,5.6 664.1,81.6,5.3
  676.9,81.6,3.1 713.7,81.7,6 725.1,79,2.2 750.7,79,3.4 766.9,81.7,4.6 768.3,79.1,3.9i 781.3,79.1,3.8 811.2,75.9,5.5
  835.7,58.2,7.4 870.1,66,8.8 873.4,58.1,8.9 891.2,58.2,9.2 893,60.7,4.4i 915.7,58.3,10 919.8,60.7,4.9i
  929.7,58.3,8.9i 942,58.2,13.1 960,58.2,12.2 973.9,58.4,14.2 992.9,58.4,15.6 995.7,63.1,16.5 1015.7,63.1,26.6
  1021.6,58.2,18.8 1023.4,66.4,35 1031.2,66.4,38 1033.4,63.4,32.8i 1048.5,68.4,42.2 1072.5,68.3,54 1111.6,62.6,76
  1114.8,71.9,78 1116.8,72.5,224 1120.8,71.8,236i 1123.3,72.1,368 1142.5,74.9,204 1153,75.3,58 1154,72.3,60
  1157,73.4,56 1158.4,78.2,196i 1161,78.8,472i 1167.6,72.6,424 1170.6,74.5,588 1171.5,92.6,62.2 1180.8,74.5,588
  1182.5,73.2,352i 1185.6,78,140 1186.3,73.2,352 1190.1,92.7,39.2 1194.2,78,120 1200.3,79,56i 1201.7,79.6,68
  1226,92.7,30.8 1237.6,97.1,26.6 1238,92.7,28.2 1249,92.7,27 1259,92.7,21.4i 1261.1,96.7,40 1271.7,96.2,25
  1280.3,96.7,24 1294.9,97.3,13.6i 1299.9,96.3,18 1303.4,109.9,11.5 1311.9,97.3,11.5 1314.4,109.9,12.8
  1322.9,109.9,7.4i 1327.4,109.9,8.9 1331.5,97.2,10.7 1338.5,97.2,9.1i 1340.6,110,8.3 1350.6,110,5i 1355.6,110,7.1
  1405.5,113.2,3.1 1426.9,113.3,4.2`;
const ARMS = [ // measured from, to; bend at, radius there, pitch before and after it; carried on from, to
  [5, 54, 18, 4.46, -1, 19.5, 5, 80],
  [0, 104, 23, 4.91, 14.1, 12.1, -230, 120],
  [2, 97, 24, 6.04, 17.1, 1, -145, 110],      // Norma, Scutum-Centaurus, Sagittarius-Carina
  [-8, 34, 9, 8.26, 11.4, 11.4, -8, 34],
  [-23, 115, 40, 8.87, 10.3, 8.7, -120, 215],
  [-16, 71, 18, 12.24, 3, 9.4, -80, 190]
];  // Local, Perseus, Outer
const PACE = i => .4 + RAYS[i].gap / 12;

const wrap = a => mod(a + 180, 360) - 180,
  DARK = '#7e602a',
  HAN = /[\u4e00-\u9fff]/,
  grey = a => `rgba(20,26,51,${a})`,
  gold = a => `rgba(160,124,60,${a})`,
  blue = a => `rgba(43,79,198,${a})`;
const chance = n => () => {
  n = n + 0x6D2B79F5 | 0;
  let t = Math.imul(n ^ n >>> 15, 1 | n);
  t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};

// the plane of his figure: its pole (right ascension 34.5 degrees, declination +55) looks at us, the north of the
// Milky Way is up
const vec = (a, d) => [cos(d * D) * cos(a * D), cos(d * D) * sin(a * D), sin(d * D)],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const POLE = vec(34.5, 55),
  NORTH = vec(186, 32),
  up = NORTH.map((v, i) => v - dot(NORTH, POLE) * POLE[i]),
  right = cross(up, POLE),
  FIELD = 1 / tan(7.5 / 60 * D);
const RAYS = GAGES.trim().split(/\s+/)
  .map(g => {
    const [ra, pd, n] = g.split(',').map(parseFloat),
      v = vec(ra / 4, 90 - pd),
      a = atan2(dot(v, up), dot(v, right)) / D,
      r = cbrt(FIELD * FIELD * n) - 1;
    return { n, a, r, x: r * cos(a * D), y: r * sin(a * D), inner: g.endsWith('i') };
  })
  .sort((a, b) => a.a - b.a);
const N = RAYS.length,
  next = i => (i + 1) % N,
  FIRST = RAYS.findIndex(r => r.n === 224),
  MOST = RAYS.findIndex(r => r.n === 588),
  EDGE = RAYS.filter(r => !r.inner),
  after = j => EDGE[(j + 1) % EDGE.length];
RAYS.forEach((r, i) => { r.i = i; r.gap = max(1e-3, mod(RAYS[next(i)].a - r.a, 360)); });

// a place on his circle: 12.3 is past count 12 by three tenths of the way. The telescope rests at the counts and
// hurries between them
const before = (L, a) => {
  let i = L.length - 1;
  for (let j = 0; j < L.length && L[j].a <= a; j++) i = j;
  return i;
};
const place = a => {
  a = wrap(a);
  const i = before(RAYS, a);
  return i + clamp(mod(a - RAYS[i].a, 360) / RAYS[i].gap, 0, .9999);
};
const angle = p => { const i = floor(p) % N; return wrap(RAYS[i].a + RAYS[i].gap * smooth(.08, .92, p % 1)); };
const walk = (p, t) => {
  for (let i, left;; p = floor(p) + 1, t -= left) {
    i = floor(p) % N;
    left = (1 - p % 1) * PACE(i);
    if (left > t) return (p + t / PACE(i)) % N;
  }
};
// how far it is to the edge of his figure in the direction a
const reach = a => {
  const j = before(EDGE, a), A = EDGE[j], B = after(j), l = cos(a * D) * (B.y - A.y) - sin(a * D) * (B.x - A.x);
  return abs(l) > .02 ? clamp((A.x * B.y - A.y * B.x) / l, min(A.r, B.r) * .5, max(A.r, B.r)) : A.r;
};
const inside = (x, y) => { const r = hypot(x, y); return r < 60 || r < reach(atan2(y, x) / D); };

// the small stars: a row along the edge, then rows that sway like the lines of an engraving. gap: how far they stand
// apart
const fill = gap => {
  const f = chance(7), S = [], own = RAYS.map(r => [r.x, r.y]);
  EDGE.forEach((p, j) => {
    const q = after(j), n = round(hypot(q.x - p.x, q.y - p.y) / gap);
    for (let i = 1; i < n; i++) S.push([mix(p.x, q.x, i / n), mix(p.y, q.y, i / n)]);
  });
  const rim = [...S, ...own], free = (x, y) => rim.every(q => abs(q[0] - x) + abs(q[1] - y) > gap * .95);
  for (let j = -130 / gap | 0; j * gap < 130; j++)
    for (let i = -510 / gap | 0; i * gap < 360; i++) {
      const X = (i + (j & 1) / 2) * gap,
        Y = j * gap * .87,
        x = X + 7 * sin(Y / 29 + 1) + (f() - .5) * gap * .3,
        y = Y + 9 * sin(X / 71) + 4 * sin(X / 33 + 2) + (f() - .5) * gap * .3;
      if (hypot(x, y) > 36 && inside(x, y) && free(x, y)) S.push([x, y]);
    }
  return S;
};

// the real one, seen from the side of the same pole (137.6 degrees of galactic longitude) and a little from above
const EYE = 137.6 * D,
  HIGH = 24 * D,
  arm = ([, , bend, r, less, more], b) => r * exp((bend - b) * D * tan((b < bend ? less : more) * D));
const seat = (R, b, z = 0) => {
    const x = R0 - R * cos(b * D), y = R * sin(b * D);
    return [-x * sin(EYE) + y * cos(EYE), (x * cos(EYE) + y * sin(EYE)) * sin(HIGH) - z * cos(HIGH)];
  },
  MID = seat(0, 0);
// short strokes along the turning of the disc, far and near, thin and dense; then dots for the bar
const HAIR = (() => {
  const f = chance(3),
    G = [[], [], [], [], []],
    bell = () => sqrt(-2 * log(1 - f())) * cos(TAU * f()),
    along = (R, b, l, off = 0) => [0, .5, 1].map(t => seat(R(b + l * t) + off, b + l * t));
  const add = (P, dense, n = (P[0][1] > MID[1]) + 2 * dense) => {
    if (P.every(p => ((p[0] - MID[0]) / RIM) ** 2 + ((p[1] - MID[1]) / RIM / sin(HIGH)) ** 2 < .95)) G[n].push(P);
  };
  for (const A of ARMS)
    for (let n = (A[7] - A[6]) * arm(A, (A[6] + A[7]) / 2) * .62; n > 0; n--) {
      const b = mix(A[6], A[7], f()), R = arm(A, b), off = bell() * (.3 + .036 * (R - R0));
      if (f() < 1.2 - R / 17)
        add(along(b => arm(A, b), b, mix(.1, R > 10 ? .55 : .8, f() ** 2) / R / D, off), abs(off) < .24);
    }
  for (let n = 1500; n--;) {
    const R = -2.6 * log((1 - f()) * (1 - f()));
    add(along(() => R, f() * 360, mix(.08, .5, f()) / R / D), 0);
  }
  for (let n = 1100; n--;) {
    const l = clamp(bell() * 2, -5, 5),
      m = bell() * .55,
      a = atan2(m, l) + 30 * D,
      p = seat(hypot(l, m), a / D, bell() * .4 * exp(-l * l / 5));
    add([p, p], 0, 4);
  }
  return G;
})();

// lines that stay the same are kept as ready paths
const path = f => {
    const p = new Path2D();
    f(p);
    return p;
  },
  trace = (p, L, close) => {
    L.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
    if (close) p.closePath();
  };
const spike = (p, x, y, m, l = m * .17) => trace(
  p,
  [
    [x, y - m], [x + l, y - l], [x + m * .62, y], [x + l, y + l], [x, y + m], [x - l, y + l], [x - m * .62, y],
    [x - l, y - l]
  ],
  true
);

export default {
  ratio: 1.2,
  hint: 'Drag to point the telescope',
  label: 'Above: the outline of the Milky Way as William Herschel found it in 1785 by counting stars in every '
    + 'direction. Below: the real Milky Way, with his outline as a small figure round the Sun',
  start: () => ({ p: FIRST, a: null, rest: 9, wide: {}, made: {} }),
  draw(k, s, { w, h, time, dt, drag, pointer, tap, held, still, small }) {
    const c = k.c,
      F = small ? 12 : 13,
      lean = w < 660,
      tight = w < 560,
      tiny = w < 300,
      pad = small ? 8 : tight ? 16 : 26,
      [left, right] = sides(w, small),
      T = small ? .55 : lean ? .75 : 1;
    const stroke = (width, colour, path) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.lineCap = c.lineJoin = 'round';
        path ? c.stroke(path) : c.stroke();
      },
      paint = (colour, path) => { c.fillStyle = colour; path ? c.fill(path) : c.fill(); };
    const font = (t, size) => HAN.test(t) ? `600 ${size}px ${SONG}` : `500 ${size}px ${FACE}`;
    if (!dt || !(s.n = (s.n || 0) + 1 & 31)) {
      c.font = font('Sun', 13);
      const trial = c.measureText('Sun').width;
      if (trial !== s.trial) { s.trial = trial; s.wide = {}; }
    }     // the letters may arrive late: then measure again
    const wide = (t, size) => s.wide[size + t] ||= (c.font = font(t, size), c.measureText(t).width),
      length = (parts, size = F) => parts.reduce((n, t) => n + wide(t, size) + 5, -5);
    // words: a list of pieces, those in Chinese letters are found by themselves. halo: the colour of the paper behind
    // them, only where lines run
    const say = (parts, x, y, { align = 'left', colour = INK, size = F, turn = 0, halo } = {}) => {
      const W = length(parts, size);
      let o = align === 'right' ? -W : align === 'center' ? -W / 2 : 0;
      if (!turn) x = clamp(x + o, left, right - W) - o;
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = size * .4;
      for (const t of parts) {
        c.font = font(t, size);
        if (halo) { c.strokeStyle = halo; c.strokeText(t, o, 0); }
        c.fillStyle = colour;
        c.fillText(t, o, 0);
        o += wide(t, size) + 5;
      }
      c.restore();
    };
    // the measures. X, Y: the Sun in his figure, u: one distance of Sirius there. mx, my: the centre of the real one,
    // U: one kiloparsec there, V: the same up and down; sx, sy: the Sun, one: one distance of Sirius
    const u = (w - 2 * pad) / 850,
      X = pad + 499 * u,
      Y = h * (tiny ? .36 : tight ? .345 : w < 800 ? .325 : .3),
      put = (x, y) => [X + x * u, Y - y * u];
    const U = (w - 2 * pad) / 2 / RIM,
      V = U * (tight ? .8 : 1),
      flat = sin(HIGH) * V / U,
      mx = w / 2,
      my = h - (tight ? 21 : 26) - RIM * flat * U;
    const sx = mx - MID[0] * U,
      sy = my - MID[1] * V,
      one = SIRIUS / KPC * U,
      little = (x, y) => [sx + x * one, sy - y * one * cos(HIGH)];
    // where the telescope looks: from count to count by itself, or where the hand points
    if (drag[0] || drag[1] || tap && pointer) {
      const p = pointer && [pointer[0] - X, Y - pointer[1]];
      s.p = place(p && hypot(...p) > 14 ? atan2(p[1], p[0]) / D : (s.a ?? angle(s.p)) - (drag[0] + drag[1]) * .36);
      s.rest = 0;
    } else if (s.a === null) s.p = still ? MOST : walk(s.p, time);
    else {
      s.rest = held ? 0 : s.rest + dt;
      if (!still && s.rest > 5) s.p = walk(s.p, dt * smooth(5, 7, s.rest));
    }
    const goal = angle(s.p),
      was = s.a ?? goal,
      a = s.a = s.a === null || !dt ? goal : wrap(s.a + wrap(goal - s.a) * (1 - exp(-14 * dt))),
      ca = cos(a * D),
      sa = sin(a * D);
    const now = place(a),
      i0 = floor(now),
      i1 = next(i0),
      t = now - i0,
      A = RAYS[i0],
      B = RAYS[i1],
      g = t < .5 ? A : B,
      gone = wrap(a - was);
    // how fresh the ink is at every count: 1 when the telescope has just been there, less with every second
    if (!s.ink) {
      s.ink = RAYS.map(() => 1);
      if (!still)
        for (let j = 0, i = i0, ago = t * PACE(i0); j < N; j++) {
          s.ink[i] = exp(-ago / 26);
          i = (i + N - 1) % N;
          ago += PACE(i);
        }
    }
    if (!still)
      RAYS.forEach((r, i) => {
        const e = wrap(r.a - was);
        s.ink[i] = gone * e > 0 && abs(e) <= abs(gone) ? 1 : s.ink[i] * exp(-dt / 26);
      });
    // what does not move is made once for every size
    if (s.made.w !== w) {
      const way = (A, from, to) => {
        const L = [];
        for (let b = from; b <= to; b += 3) {
          const R = arm(A, b), p = seat(R, b);
          if (R < RIM) L.push([sx + p[0] * U, sy + p[1] * V]);
        }
        return L;
      };
      const groups = RAYS.map(() => []), m = tight ? 1.55 : 2.4;
      for (const p of fill((tight ? 4.6 : lean ? 5.8 : 6.7) / u)) groups[floor(place(atan2(p[1], p[0]) / D))].push(p);
      s.made = {
        w,
        fields: [],
        arms: ARMS.map(A => way(A, A[0], A[1])),
        hair: HAIR.map(G => path(p => G.forEach(L => trace(p, L.map(q => [sx + q[0] * U, sy + q[1] * V]))))),
        stars: groups.map(G => G.length ? path(p => G.forEach(([x, y]) => spike(p, ...put(x, y), m))) : null),
        G: groups,
        marks: path(p => RAYS.forEach(r => spike(p, ...put(r.x, r.y), tight ? 2.8 : 4.6))),
        edge: path(p => trace(p, EDGE.map(r => put(r.x, r.y)), true)),
        little: path(p => trace(p, EDGE.map(r => little(r.x, r.y)), true))
      };
    }
    const M = s.made, P = RAYS.map(r => put(r.x, r.y));
    // light goes from the small figure to the large one
    const rays = [little(-497, 0), put(-497, -46), put(349, 0), little(349, 0)],
      lamp = c.createLinearGradient(0, sy, 0, Y + 60 * u);
    [0, .02, .085, .075, 0].forEach((v, i) => lamp.addColorStop(i / 4, blue(v)));
    k.path(rays, true);
    paint(lamp);
    // the real one: a soft light, the rim, strokes for the stars, brass where the arms are measured
    for (const [r, f, tone, strength] of [[RIM, flat, '255,222,158', .42], [6, .55, '255,206,120', .8]]) {
      c.save();
      c.translate(mx, my);
      c.scale(1, f);
      k.glow(0, 0, r * U, tone, strength);
      c.restore();
    }
    c.beginPath();
    for (let i = 0; i < 120; i++) {
      const x = cos(i * 3 * D) * RIM * U,
        y = sin(i * 3 * D) * RIM * U * flat,
        r = i % 10 ? i % 5 ? 1.012 : 1.02 : 1.035;
      c.moveTo(mx + x, my + y);
      c.lineTo(mx + x * r, my + y * r);
    }
    stroke(.7, gold(.8));
    for (const r of [10, 20, 30, 40]) k.ring(mx, my, r * 1000 / KPC * U, { flat, width: .5, colour: gold(.25) });
    k.ring(mx, my, RIM * U, { flat, width: .5, colour: BRASS });
    c.beginPath();
    c.ellipse(mx, my, RIM * U, RIM * U * flat, 0, 0, TAU);
    c.ellipse(mx, my - .8, RIM * U - .6, RIM * U * flat - .8, 0, TAU, 0, true);
    paint(BRASS);
    M.hair.forEach((p, i) => stroke([.45, .6, .5, .7, 1][i] * (tight ? .8 : 1), gold([.55, .6, .85, .95, .8][i]), p));
    for (const L of M.arms) {
      const n = L.length >> 1;
      k.taper(L.slice(n), 1.8, .4, BRASS);
      k.taper(L.slice(0, n + 1).reverse(), 1.8, .4, BRASS);
    }
    k.line(rays.slice(0, 2), .7, blue(.5), [1, 4]);
    k.line(rays.slice(2), .7, blue(.5), [1, 4]);
    // his figure: arcs at 100, 200, 300 and 400 times Sirius, then the stars
    paint('rgba(250,252,255,.9)', M.edge);
    c.save();
    c.clip(M.edge);
    c.beginPath();
    for (const r of [100, 200, 300, 400]) { c.moveTo(X + r * u, Y); c.arc(X, Y, r * u, 0, TAU); }
    stroke(.6, blue(.3));
    c.restore();
    M.stars.forEach((p, i) => p && paint(grey(still ? .85 : .36 + .6 * s.ink[i]), p));
    stroke(.5, grey(.2), M.edge);
    paint(INK, M.marks);
    // the sight line ends where it meets the edge, or at a count inside; the stars it meets light up
    const near = max(A.inner ? 1 - smooth(.1, .4, t) : 0, B.inner ? smooth(.6, .9, t) : 0),
      far = mix(reach(a), g.r, near),
      to = (r, m = 0) => put(r * ca - m * sa, r * sa + m * ca),
      mark = to(far);
    const beam = c.createLinearGradient(X, Y, ...mark);
    beam.addColorStop(0, 'rgba(255,196,96,.8)');
    beam.addColorStop(1, 'rgba(255,206,120,.2)');
    c.save();
    c.clip(M.edge);
    k.path([[X, Y], to(far, far * .03), to(far, -far * .03)], true);
    paint(beam);
    c.restore();
    k.line([[X, Y], mark], .9, RED);
    for (let j = -3; j < 4; j++)
      for (const [x, y] of M.G[mod(i0 + j, N)]) {
        const l = x * ca + y * sa;
        if (l > 0 && l < far && abs(y * ca - x * sa) < l * .03) k.star(...put(x, y), tight ? 2.6 : 4.2, INK);
      }
    if (!still)
      EDGE.forEach((r, j) => {
        const o = s.ink[r.i] ** 4, q = after(j);
        if (o > .05) k.line([P[r.i], P[q.i]], .6 + .9 * o, grey(o));
      });
    k.glow(...mark, tight ? 12 : 20, '255,190,120', .8);
    k.star(...mark, tight ? 8 : 12, RED);
    // the telescope on its divided circle, and the Sun
    k.ring(X, Y, 27 * T, { width: .9, colour: BRASS });
    c.beginPath();
    for (let i = 0; i < 36; i++) {
      const x = cos(i * 10 * D) * T, y = sin(i * 10 * D) * T, r = i % 3 ? 30 : 33;
      c.moveTo(X + 27 * x, Y + 27 * y);
      c.lineTo(X + r * x, Y + r * y);
    }
    stroke(.7, BRASS);
    const tube = c.createLinearGradient(0, -6, 0, 6);
    for (const [at, tone] of [[0, DARK], [.35, '#f6e6bf'], [.6, '#c39c54'], [1, '#6b4f20']])
      tube.addColorStop(at, tone);
    c.save();
    c.translate(X, Y);
    c.rotate(-a * D);
    c.scale(T, T);
    for (const [x, l, y, z] of [
      [-27, 7, 1.7, 1.7], [-20, 66, 3.1, 4.3], [-20, 3, 4.1, 4.1], [-6, 2, 4.2, 4.2], [18, 2, 4.7, 4.7],
      [40, 6, 5.3, 5.5]
    ]) {
      k.path([[x, -y], [x + l, -z], [x + l, z], [x, y]], true);
      paint(tube);
      stroke(.5, DARK);
    }
    c.restore();
    k.glow(X, Y, 16 * T, '255,206,120', .9);
    k.dot(X, Y, 4.6 * T, '#fde6a8');
    k.ring(X, Y, 4.6 * T, { width: .9, colour: BRASS });
    // the same figure where it belongs, and the way from there to the centre
    k.glow(sx, sy, 480 * one, '150,180,255', .5);
    paint('#fbfcfe', M.little);
    stroke(1, INK, M.little);
    k.line([[sx, sy], little(far * ca, far * sa)], .9, RED);
    k.dot(sx, sy, tight ? 1.6 : 2.2, BRASS);
    k.line([[sx, sy], [mx, my]], .8, INK, [1, 3]);
    k.star(mx, my, tight ? 6 : 10, DARK);
    // the round field with as many stars as he counted; between two counts one field fades into the next
    const fr = tiny ? 18 : small ? 24 : tight ? 30 : lean ? 40 : 54,
      fx = left + fr + 6,
      fy = (tight ? 8 : 22) + fr,
      tx = fx + fr + (tight ? 13 : 20),
      m = smooth(.3, .7, t);
    const sky = i => M.fields[i] ||= path(p => {
      const f = chance(i + 11);
      for (let n = round(RAYS[i].n); n--;) {
        const r = fr * .94 * sqrt(f()),
          b = TAU * f(),
          z = (tight ? .55 : .85) + (n % 7 ? 0 : .4),
          x = fx + r * cos(b),
          y = fy + r * sin(b);
        p.moveTo(x + z, y);
        p.arc(x, y, z, 0, TAU);
      }
    });
    k.dot(fx, fy, fr, 'rgba(255,255,255,.75)');
    if (m < 1) paint(grey(1 - m), sky(i0));
    if (m > 0) paint(grey(m), sky(i1));
    k.ring(fx, fy, fr, { width: 1.3, colour: BRASS });
    k.ring(fx, fy, fr + 5, { width: .6, colour: BRASS });
    c.beginPath();
    for (let i = 0; i < 60; i++) {
      const x = cos(i * 6 * D), y = sin(i * 6 * D), r = fr + (i % 5 ? 2.4 : 5);
      c.moveTo(fx + fr * x, fy + fr * y);
      c.lineTo(fx + r * x, fy + r * y);
    }
    stroke(.6, BRASS);
    say([`${g.n} stars`], tx, fy - (tiny ? 0 : tight ? 8 : 12), { size: small ? 14 : tight ? 16 : lean ? 19 : 25 });
    if (!tiny)
      say([`${round(g.r)} ${tight ? '×' : 'times as far as'} Sirius`], tx + 1, fy + (tight ? 10 : 15), {
        colour: SOFT
      });
    // words
    const sand = 'rgba(249,230,194,.8)', pale = 'rgba(241,241,238,.85)', snow = 'rgba(250,252,255,.9)';
    if (!small) say(['Herschel', '赫歇尔', '1785'], right, tight ? 22 : 34, { align: 'right' });
    if (!lean) {
      const y = h * .16, l = 1000 / SIRIUS * u, x = right - l, turn = atan2(sy - my, sx - mx);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + l, y);
      for (let i = 0; i <= 10; i++) { c.moveTo(x + l * i / 10, y); c.lineTo(x + l * i / 10, y - (i % 5 ? 3.5 : 7)); }
      stroke(.8, BRASS);
      say(['1,000 light years'], right, y + 15, { align: 'right', colour: DARK });
      say(['8 times the stars: twice as far'], right, 54, { align: 'right', colour: SOFT });
      say(w < 800 ? ['dust hid the rest'] : ['dust hid the rest', '尘埃'], sx + 420 * one, sy + 20, {
        colour: DARK,
        halo: pale
      });
      if (hypot(sx - mx, sy - my) > 138)
        say(['26,700 light years'], (sx + mx) / 2 + 11 * sin(turn), (sy + my) / 2 - 11 * cos(turn), {
          align: 'center',
          turn,
          size: 12,
          halo: sand
        });
    }
    if (!tight) {
      const [x, y] = put(-497, 4);
      say(['dust', '尘埃'], x, y, { colour: DARK });
      k.taper([[x + length(['dust', '尘埃']) + 8, y], put(-290, -10)], 1.8, .3, DARK);
    }
    const over = tight ? 1 - min(smooth(74, 64, a), smooth(0, 8, a)) : smooth(-.58, -.76, sa);
    c.globalAlpha = abs(2 * over - 1);
    say(
      tiny ? ['Sun'] : ['Sun', '太阳'],
      X + (tight ? 33 * T + 5 : 0),
      Y + (over < .5 ? 1 : -1) * (tight ? 14 : 47 * T),
      { align: tight ? 'left' : 'center', halo: snow }
    );
    c.globalAlpha = 1;
    say(['centre', '银心'], mx - (tight ? 8 : 14), my - 1, { align: 'right', colour: DARK, halo: sand });
    say([lean ? 'his figure' : 'his figure, to scale'], sx + 420 * one, sy + 1, { halo: pale });
    say(tiny ? ['银河系'] : [tight ? 'Milky Way' : 'The Milky Way today', '银河系'], left, h - (tight ? 7 : 12), {
      colour: DARK
    });
    say([tight ? '100,000 light years' : '100,000 light years wide'], right, h - (tight ? 7 : 12), {
      align: 'right',
      colour: DARK
    });
  }
};
