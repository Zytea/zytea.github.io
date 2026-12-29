/* Islands that fly apart: the 24 nebulae of Edwin Hubble's table of 1929 as islands on one round sea chart, and his
   diagram in the quarter of it where none of them lies far out. Both have the same middle, we, and the same scale of
   distance. A line in the quarter is the hand of a clock: distance divided by speed is the time since everything was
   in one place, so the steeper the line, the younger the universe.

   TABLE    name | constellation | distance in million parsecs | speed in km/s, both as printed (PNAS 15, 168, table
            1) | right ascension | declination | type (2 to 6: spirals, from tightly to loosely wound; 9: irregular;
            0: a ball) | how narrow it looks | which way it leans | how long it looks, in minutes of arc (Third
            Reference Catalogue of Bright Galaxies, 1991)
   SUN      the Sun's own motion as Hubble found it from these 24. It is taken out of the speeds, as in his figure 1
   POLE     the middle of the star chart that gives the directions, in the southern sky: around it the 24 cover each
            other least
   HIS      km/s for every million parsecs: his round number. OURS: a round number for today
   LIFT     how high on the chart one km/s stands, in million parsecs. TRIP: how far one km/s gets in 200 million
            years: the arrows
   RIM      the constellations at the edge: each name stands where its islands are, seen from here
   TOUR     what is shown by itself, one after the other: from which island one looks, and at which

   Speeds stay as they are, so in time every distance grows by the same factor s.a: 0 is the start, 1 is today. From
   another island everything is worked out again in space, as if each nebula moved straight away from us; only that
   part of its motion can be measured. */
import { INK, SOFT, BRASS, RED, BLUE, PI, TAU, FACE, SONG, mod, mix, sides, smooth } from './kit.js';

const { sin, cos, tan, atan, atan2, hypot, min, max, abs, sqrt, exp, log, floor, sign, round } = Math,
  D = PI / 180,
  HIS = 500,
  OURS = 70,
  AGE = 977.8,
  LY = 1 / 3.2616,
  REACH = 2.3,
  LIFT = .0008,
  TRIP = .0002045,
  SUN = [-65, 226, -195],
  POLE = [31, -44],
  STOP = 5.6;
const ease = smooth,
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  grey = a => `rgba(20,26,51,${a})`,
  list = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  chance = i => mod(sin(i * 127.1 + 3.7) * 43758.5453, 1);
const eye = (ra, dec) => [cos(dec * D) * cos(ra * D), cos(dec * D) * sin(ra * D), sin(dec * D)],
  compass = (ra, dec) => [
    [-sin(ra * D), cos(ra * D), 0],
    [-sin(dec * D) * cos(ra * D), -sin(dec * D) * sin(ra * D), cos(dec * D)]
  ],
  P = eye(...POLE),
  [EAST, NORTH] = compass(...POLE);      // the direction to a place in the sky, and what is east and north there
const TABLE = `
  Milky Way|Milky Way 银河|0|0|0|0|4|.9|20|500
  Small Magellanic Cloud|Tucana 杜鹃|.032|170|13.2|-72.8|9|.59|45|316
  Large Magellanic Cloud|Dorado 剑鱼|.034|290|80.9|-69.8|9|.85|170|646
  NGC 6822|Sagittarius 人马|.214|-130|296.2|-14.8|9|.87|0|15.5
  M33|Triangulum 三角|.263|-70|23.5|30.7|6|.59|23|70.8
  M32|Andromeda 仙女|.275|-185|10.7|40.9|0|.74|170|8.7
  M31|Andromeda 仙女|.275|-220|10.7|41.3|3|.32|35|190
  M101|Ursa Major 大熊|.45|200|210.8|54.3|6|.93|0|28.8
  M94|Canes Venatici 猎犬|.5|290|192.7|41.1|2|.81|105|11.2
  M51|Canes Venatici 猎犬|.5|270|202.5|47.2|4|.62|163|11.2
  NGC 4449|Canes Venatici 猎犬|.63|200|187|44.1|9|.71|45|6.2
  NGC 4214|Canes Venatici 猎犬|.8|300|183.9|36.3|9|.78|0|8.5
  M81|Ursa Major 大熊|.9|-30|148.9|69.1|2|.52|157|26.9
  M66|Leo 狮子|.9|650|170.1|13|3|.46|173|9.1
  M64|Coma 后发|.9|150|194.2|21.7|2|.54|115|10
  M83|Hydra 长蛇|.9|500|204.3|-29.9|5|.89|0|12.9
  M77|Cetus 鲸鱼|1|920|40.7|0|3|.85|70|7.1
  M63|Canes Venatici 猎犬|1.1|450|199|42|4|.58|105|12.6
  NGC 7331|Pegasus 飞马|1.1|500|339.3|34.4|3|.35|171|10.5
  M106|Canes Venatici 猎犬|1.4|500|184.7|47.3|4|.39|150|18.6
  NGC 4151|Canes Venatici 猎犬|1.7|960|182.6|39.4|2|.71|50|6.3
  M85|Coma 后发|2|500|186.4|18.2|0|.78|0|7.1
  M49|Virgo 室女|2|850|187.4|8|0|.81|155|10.2
  M87|Virgo 室女|2|800|187.7|12.4|0|.79|0|8.3
  M60|Virgo 室女|2|1090|190.9|11.5|0|.81|105|7.4`.trim().split(/\n\s*/).map((t, i) => {
  const [name, sky, ...n] = t.split('|'),
    [r, v, ra, dec, type, flat, pa, long] = n.map(Number),
    e = eye(ra, dec),
    [east, north] = compass(ra, dec),
    speed = i ? v - dot(e, SUN) : 0;
  const axis = east.map((x, j) => x * sin(pa * D) + north[j] * cos(pa * D)),
    out = e.map((x, j) => x * dot(P, e) - P[j]),
    // its long axis, against the line that leads to it from the middle of the star chart
    side = [P[1] * e[2] - P[2] * e[1], P[2] * e[0] - P[0] * e[2], P[0] * e[1] - P[1] * e[0]];
  return {
    name,
    sky,
    at: e.map(x => x * r),
    go: e.map(x => x * speed),
    type,
    flat,
    lean: atan2(dot(axis, side), dot(axis, out)),
    size: i ? sqrt(long / 60 * D * max(r, .02) * 1000) : 2.6,
    room: r || 9,
    spin: i * 2.4
  };
});
const TOUR = [
  [0, 20], [0, 6], [0, 9], [23, 0], [23, 17], [0, 23], [0, 16], [0, 7], [15, 0], [15, 22], [0, 19], [0, 12], [0, 14],
  [0, 18]
];

// the chart from any place: where one stands, how one moves, and how the chart is turned. For an island it is turned
// so that the widest empty sector lies where the diagram is
const look = ({ at, go, turn }) => TABLE.map(g => {
  const d = g.at.map((x, i) => x - at[i]), r = hypot(...d), u = d.map(x => x / (r || 1));
  return { r, v: dot(g.go.map((x, i) => x - go[i]), u), q: turn - atan2(dot(u, NORTH), dot(u, EAST)) };
});
function stand(home) {
  const { at, go } = TABLE[home],
    L = look({ at, go, turn: 0 }),
    far = L.filter(p => p.r > .3).map(p => mod(p.q, TAU)).sort((a, b) => a - b);
  let gap = 0, turn = 0;
  far.forEach((x, i) => {
    const y = far[i + 1] ?? far[0] + TAU;
    if (y - x > gap) { gap = y - x; turn = PI / 4 - (x + y) / 2; }
  });
  return {
    at,
    go,
    turn,
    flee: L.filter(p => p.v > 0).length,
    zoom: min(1.2, (REACH - .07) / max(...L.map(p => p.r + max(0, p.v) * TRIP)))
  };
}
const HOME = stand(0);
look(HOME).forEach((p, i) => { TABLE[i].turn = TABLE[i].lean - p.q; });
const RIM = [...new Set(TABLE.map(g => g.sky))].map(sky => {
  const Q = look(HOME).filter((_, i) => i > 2 && TABLE[i].sky === sky).map(p => mod(p.q, TAU));
  return { sky, islands: Q.length, q: (min(...Q) + max(...Q)) / 2 };
}).filter(p => p.q > PI / 2 && p.q < TAU).sort((a, b) => a.q - b.q);      // none of them over the diagram

// what the islands are made of: two arms in fine dots, wound by the type, around a dense middle; a ball of dots; a
// loose handful
const dots = L => {
    const p = new Path2D();
    for (const [x, y, r] of L) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); }
    return p;
  },
  spot = (r, i) => { const a = chance(i + 50) * TAU; return [r * cos(a), r * sin(a)]; };
const spiral = T => {
  const p = tan((9 + 2.6 * T) * D),
    r0 = max(.14, exp(-2.1 * PI * p)),
    L = list(26, i => [...spot(r0 * .8 * sqrt(chance(i)), i), .036]);
  for (const [turn, n, soft, big] of [[0, 78, 1, 1], [PI, 78, 1, 1], [PI / 2, 24, 1.6, .6], [PI * 1.5, 24, 1.6, .6]])
    for (let i = 0; i < n; i++) {
      const t = (i + chance(i + turn)) / n,
        r = mix(r0, 1, t ** .9),
        a = turn + log(r) / p + (chance(i * 3 + turn) - .5) * .4 * soft,
        q = r + (chance(i * 7 + turn) - .5) * .07 * soft;
      L.push([q * cos(a), q * sin(a), (.05 - .028 * t) * big]);
    }
  return dots(L);
};
const FORMS = () => ({
  0: dots(list(90, i => { const r = chance(i) ** .75 * 1.05; return [...spot(r, i), .06 - .034 * r]; })),
  9: dots(list(46, i => [...spot(chance(i) ** .6, i * 1.3), .022 + .05 * chance(i + 7) ** 3])),
  ...Object.fromEntries([2, 3, 4, 5, 6].map(T => [T, spiral(T)]))
});

export default {
  ratio: .95,
  label: 'A round chart of the 24 nebulae that Hubble measured in 1929, each at its distance from us with an arrow '
    + 'for its speed, and in one quarter his diagram of speed against distance, whose line shows the age of the '
    + 'universe like the hand of a clock',
  hint: 'Drag inwards to turn back time, or tap an island to go there',
  start: () => ({ a: 1, push: 0, rest: 9, side: 1, hold: 1, home: 0, go: 1, from: HOME, to: HOME, n: 0, t: -1 }),
  draw(k, s, o) {
    const { c } = k,
      { w, h, small, time, dt, still } = o,
      [dx, dy] = o.drag,
      size = small ? 12 : max(12.5, w * .0135),
      R = w * (w < 340 ? .452 : small ? .468 : .445),
      band = small ? 18 : w * .034,
      sea = R - band,
      S0 = sea / REACH,
      cx = w / 2,
      cy = h - R - (small ? 9 : 20);
    s.form ||= FORMS();

    // the hand pulls the islands in or lets them out; after a while they sail on to today
    const X = o.pointer ? o.pointer[0] - cx : R, Y = o.pointer ? o.pointer[1] - cy : 0, far = hypot(X, Y) || 1;
    if (dx || dy) {
      if (s.rest > .2) { s.side = X < 0 ? -1 : 1; s.hold = min(REACH, max(.7, far / S0 / max(s.a, .2))); }
      const m = (dx * s.side * max(abs(X) / far, .6) + dy * Y / far) / S0 / s.hold;
      s.a += m;
      s.push = dt ? s.push * .6 + m / dt * .4 : 0;
      s.rest = 0;
      s.held = true;
    } else if (!still) {
      s.rest += dt;
      if (s.rest > .05) s.a += s.push * dt;
      s.push *= exp(-5 * dt);
      if (s.rest > 4) s.a += (1 - s.a) * (1 - exp(-dt * .5)) + sign(1 - s.a) * min(abs(1 - s.a), dt * .02);
    }
    if (!s.held) s.a = still ? 1 : 1 - (1 - min(1, time / 4.6)) ** 2.4;
    const a = s.a = min(1.1, max(0, s.a));

    // the place one looks from, or the flight to it, and every island as it stands from there
    s.go = still ? 1 : min(1, s.go + dt / 1.7);
    const f = ease(0, 1, s.go),
      way = (A, B) => A.map((x, i) => mix(x, B[i], f)),
      view = {
        at: way(s.from.at, s.to.at),
        go: way(s.from.go, s.to.go),
        turn: s.from.turn + (mod(s.to.turn - s.from.turn + PI, TAU) - PI) * f,
        zoom: mix(s.from.zoom, s.to.zoom, f)
      },
      fly = i => {
        if (i !== s.home) {
          s.from = view;
          s.to = stand(i);
          s.was = s.home;
          s.home = i;
          s.go = 0;
          s.t = 0;
        }
      };
    const S = S0 * view.zoom,
      us = s.home ? 1 - f : f,
      all = look(view).map((p, i) => {
        const g = TABLE[i],
          r = p.r * a * S,
          u = cos(p.q),
          n = -sin(p.q),
          full = (small ? 3.3 : w * (g.type ? .0123 : .007)) * g.size;
        return {
          ...p,
          g,
          i,
          u,
          n,
          x: r * u,
          y: r * n,
          l: (.3 + .7 * ease(0, .45, a)) * min(full, max(min(p.r, g.room) * S * .3, small ? 3 : 6))
            * ease(.04, .14, p.r)
        };
      }),
      isles = all.filter(p => p.r > .05 && p.i !== 1 && p.i !== 2);
    const under = d => isles.reduce(
      (b, p) => { const l = hypot(p.x - X, p.y - Y) - p.l * .6; return l < b[1] ? [p.i, l] : b; },
      [-1, d]
    )[0];
    if (s.mine && s.rest > 18) s.mine = false;
    if (s.t < 0) s.t = max(0, time - 2.6);
    const over = o.pointer && (still ? !dx && !dy : s.rest > .3) ? under(small ? 14 : 8) : -1;
    if (!still && over < 0 && time > 2.6 && s.go === 1) s.t += dt;
    if (s.t > STOP) {
      s.t = 0;
      s.n = (s.n + 1) % TOUR.length;
      if (!s.mine) fly(TOUR[s.n][0]);
    }
    const it = all[over >= 0 ? over : TOUR[s.n][1] === s.home ? 0 : TOUR[s.n][1]],
      shown = still || over >= 0,
      sweep = shown ? 1 : ease(.1, 1.7, s.t),
      rise = shown ? 1 : ease(1.6, 2.4, s.t),
      lit = (shown ? 1 : ease(0, .3, s.t) * (1 - ease(STOP - .5, STOP, s.t))) * ease(.2, .3, a);
    if (o.tap && o.pointer) {
      let i = under(small ? 18 : 14);
      if (i < 0 && far < sea * .2) i = s.home ? 0 : it.i;
      if (i >= 0) {
        s.mine = true;
        s.rest = 0;
        fly(i);
      }
    }
    c.save();
    c.translate(cx, cy);
    c.lineCap = c.lineJoin = 'round';
    const pen = (width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      },
      at = (r, q) => [r * cos(q), -r * sin(q)],
      from = (A, B) => { c.moveTo(...A); c.lineTo(...B); },
      tell = (t, x, y, q = {}) => k.text(t, x, y, { size, halo: false, ...q });
    // words on the rim, one after the other, with their middle at the angle q
    const apart = size * .42,
      mid = sea + band * .53,
      wide = words => words.map(t => {
        const han = !/[ -~]/.test(t);
        c.font = han ? `600 ${size}px ${SONG}` : `500 ${size}px ${FACE}`;
        return [t, han, c.measureText(t).width];
      }),
      half = L => L.reduce((n, p) => n + p[2] + apart, -apart) / 2;
    const edge = (words, q, colour) => {
      const low = sin(q) < -.01, L = wide(words);
      let x = -half(L);
      for (const [t, han, l] of L) {
        const b = q + (low ? 1 : -1) * (x + l / 2) / mid;
        tell(t, ...at(mid, b), { han, colour, align: 'center', turn: (low ? -PI : PI) / 2 - b });
        x += l + apart;
      }
    };
    // where two constellations would stand on each other they move apart. If there is no room for all of them, those
    // with the fewest islands go
    if (s.wide !== w) {
      s.wide = w;
      s.rim = RIM.map(p => {
        const words = p.sky.split(' ').slice(0, w < 580 ? -1 : 9);
        return { ...p, words, half: (half(wide(words)) + size * .4) / mid };
      });
      while (s.rim.reduce((n, p) => n + p.half, 0) > .78 * PI)
        s.rim.splice(s.rim.indexOf(s.rim.reduce((a, b) => b.islands < a.islands ? b : a)), 1);
      for (let n = 0; n < 99; n++)
        s.rim.forEach((p, i, L) => {
          const next = L[i + 1], over = next ? p.q + p.half + next.half - next.q : 0;
          if (over > 0) { p.q -= over / 2; next.q += over / 2; }
          p.q = max(PI / 2 + p.half, min(TAU - p.half, p.q));
        });
    }

    // the quarter with the diagram: distance to the right, speed upwards, the age of the universe round the rim
    const slope = H => atan(H * LIFT / max(a, 1e-4)),
      aged = T => atan(AGE * LIFT / T),
      paper = c.createRadialGradient(0, 0, 0, 0, 0, sea);
    paper.addColorStop(0, 'rgba(255,255,255,.95)');
    paper.addColorStop(1, 'rgba(250,251,254,.7)');
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, sea, -PI / 2, 0);
    c.closePath();
    c.fillStyle = paper;
    c.fill();
    c.beginPath();
    for (const T of [.25, .5, 1, 2, 3, 5, 10]) from(at(sea * .2, aged(T)), at(sea, aged(T)));
    pen(.5, grey(.13));
    // the sea: deeper towards the rim, a ring for every million light years, and the course of every island
    const blue = c.createRadialGradient(0, 0, sea * .1, 0, 0, sea);
    [[0, .03], [.5, .06], [.85, .13], [1, .21]].forEach(([t, v]) => blue.addColorStop(t, `rgba(43,79,198,${v})`));
    c.beginPath();
    c.moveTo(0, 0);
    c.arc(0, 0, sea, 0, PI * 1.5);
    c.closePath();
    c.fillStyle = blue;
    c.fill();
    const mile = LY * S, rings = floor((sea - 3) / mile);
    c.beginPath();
    for (let n = 1; n <= rings; n++) { c.moveTo(n * mile, 0); c.arc(0, 0, n * mile, 0, PI * 1.5); }
    pen(.6, grey(.2));
    c.beginPath();
    for (const p of isles) from([18 * p.u, 18 * p.n], [sea * p.u, sea * p.n]);
    pen(.5, grey(.14));
    c.beginPath();
    for (const p of isles) if (p.r * a * S > 18) from([18 * p.u, 18 * p.n], [p.x, p.y]);
    pen(.8, grey(.3));
    // shallow water round every island; where two lie close together they share one shore
    const shore = (d, colour) => {
      c.beginPath();
      for (const { x, y, l, g } of isles)
        if (l > 1) {
          const b = l + d, e = l * mix(g.flat, 1, .12) + d;
          c.moveTo(x + b * cos(g.turn), y + b * sin(g.turn));
          c.ellipse(x, y, b, e, g.turn, 0, TAU);
        }
      c.fillStyle = colour;
      c.fill();
    };
    for (const [d, line, water] of small
      ? [[4.6, '#9fb0d6', '#e8eef9'], [2, '#8497c4', '#f5f8fd']]
      : [
        [17, '#bfcbe6', '#e1e9f7'], [10.5, '#a9b8dc', '#e8eef9'], [5.5, '#8fa1cd', '#eff3fb'],
        [2, '#7389be', '#f7f9fd']
      ]) { shore(d, line); shore(d - .7, water); }

    c.beginPath();
    from([0, 0], [sea, 0]);
    from([0, 0], [0, -sea]);
    pen(1, INK);
    c.beginPath();
    for (let n = 1; n <= rings; n++) from([n * mile, -4], [n * mile, 4]);
    for (let v = 100; v <= 1500 && v * LIFT * S < sea - 6; v += 100)
      from([0, -v * LIFT * S], [v % 500 ? 4 : 8, -v * LIFT * S]);
    pen(.8, INK);
    // the rim
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.arc(0, 0, sea, 0, TAU, true);
    c.fillStyle = 'rgba(255,255,255,.72)';
    c.fill();
    for (const [r, b] of [[R, 1.2], [R - 3.5, .6], [sea, 1.1]]) {
      c.beginPath();
      c.arc(0, 0, r, 0, TAU);
      pen(b, INK);
    }
    c.beginPath();
    for (let i = 90; i <= 360; i += small ? 5 : 2) from(at(sea, i * D), at(sea + (i % 10 ? 3 : 5.5), i * D));
    for (let T = 1; T <= 200; T += T < 20 ? 1 : T < 50 ? 5 : T < 100 ? 10 : 50)
      from(at(sea, aged(T / 10)), at(sea + (T % 10 ? 3 : 5.5), aged(T / 10)));
    from([0, -sea], [0, -R]);
    from([sea, 0], [R, 0]);
    pen(.7, INK);
    if (us > .5) {
      c.globalAlpha = ease(.5, 1, us);
      for (const { sky, words, q } of s.rim) edge(words, q, lit > .3 && sky === it.g.sky ? INK : SOFT);
    }
    if (us < .5) {
      c.globalAlpha = ease(.5, 0, us);
      edge(['seen', 'from', ...TABLE[s.home || s.was].name.split(' ')], -112.5 * D, INK);
    }
    c.globalAlpha = 1;
    for (const [T, t, wide] of [
      [.25, '¼', 660], [.5, '½', 760], [1, '1', 0], [2, '2', 0], [3, '3', 560], [5, '5', 0], [10, '10', 760]
    ])
      if (w >= wide) tell(t, ...at(sea + band * .5, aged(T)), { align: 'center', weight: 600 });
    edge(['billion', 'years'], (w < 660 ? 62 : 47.5) * D, SOFT);
    if (w >= 660) { edge(['million', 'light', 'years'], -11.4 * D, SOFT); edge(['km/s'], 85.5 * D, SOFT); }

    // both hands, and a star for every island
    {
      const q = slope(HIS), b = small ? 1.5 : 2.4, tip = sea - 1, z = small ? 3.4 : 5.4, e = tip - (small ? 15 : 27);
      c.save();
      c.rotate(-q);
      c.beginPath();
      c.moveTo(-sea * .06, 0);
      c.quadraticCurveTo(0, -b * 1.5, e - z, -.5);
      c.lineTo(e - z, .5);
      c.quadraticCurveTo(0, b * 1.5, -sea * .06, 0);
      c.closePath();
      c.fillStyle = BRASS;
      c.fill();
      c.beginPath();
      c.arc(e, 0, z, 0, TAU);
      pen(1.5, BRASS);
      c.beginPath();
      c.moveTo(e + z, -1.4);
      c.lineTo(tip, 0);
      c.lineTo(e + z, 1.4);
      c.closePath();
      c.fill();
      k.line([[sea * .03, 0], [e - z - 2, 0]], .7, 'rgba(255,246,222,.75)');
      c.restore();
    }
    {
      const q = slope(OURS);
      k.line([at(-sea * .05, q), at(sea - 1, q)], small ? 1 : 1.2, RED);
      k.star(...at(sea, q), small ? 5 : 8, RED);
      if (w > 560 && a > .8) {
        for (const [t, H, r, colour, side] of [['1929', HIS, .27, '#7d5f2b', -1], ['today', OURS, .675, RED, 1]]) {
          const q = slope(H);
          c.globalAlpha = ease(.8, .95, a) * (1 - lit * (1 - ease(16, 34, abs(it.r * a * S - sea * r * cos(q)))));
          tell(t, ...at(sea * r, q + side * size * .9 / sea / r), { turn: -q, colour, align: 'center' });
        }
        c.globalAlpha = 1;
      }
    }
    for (const p of all) if (p.r > .02) k.star(p.r * a * S, -p.v * LIFT * S, small ? 3.6 : 5.6, p.v < 0 ? BLUE : INK);

    // the islands, dark on light as on the glass negatives, and how far each one gets in 200 million years
    const tint = (rgb, L) => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1.2);
        L.forEach(([t, v]) => g.addColorStop(t, `rgba(${rgb},${v})`));
        return g;
      },
      cool = tint('43,66,150', [[0, .5], [.22, .26], [.6, .1], [1, 0]]),
      warm = tint('160,116,44', [[0, .85], [.25, .5], [.6, .2], [1, 0]]);
    for (const { g, i, x, y, l } of isles) {
      c.save();
      c.translate(x, y);
      c.rotate(g.turn);
      c.scale(l, l * g.flat);
      c.beginPath();
      c.arc(0, 0, 1.2, 0, TAU);
      c.fillStyle = g.type ? cool : warm;
      c.fill();
      c.rotate(g.spin + (still ? 0 : time * .08));
      c.fillStyle = g.type ? INK : '#6d5220';
      c.fill(s.form[g.type]);
      c.restore();
      if (g.type && g.type < 9) k.dot(x, y, max(.8, l * .09));
      if (!i) k.star(x, y, small ? 7 : 11, RED);
    }
    const moves = isles.filter(p => abs(p.v) * TRIP * S > 3 && p.l > 2);
    c.beginPath();
    for (const p of moves) {
      const d = p.v * TRIP * S, b = (p.l + 3) * sign(d);
      from([p.x + b * p.u, p.y + b * p.n], [p.x + (b + d) * p.u, p.y + (b + d) * p.n]);
    }
    pen(.9, INK);
    for (const [colour, side] of [[RED, 1], [BLUE, -1]]) {
      c.beginPath();
      for (const p of moves)
        if (sign(p.v) === side) {
          const u = p.u * side,
            n = p.n * side,
            z = small ? 5 : 7.5,
            d = p.l + 4 + abs(p.v) * TRIP * S,
            x = p.x + d * u,
            y = p.y + d * n;
          c.moveTo(x, y);
          c.lineTo(x - u * z - n * z * .28, y - n * z + u * z * .28);
          c.lineTo(x - u * z + n * z * .28, y - n * z - u * z * .28);
          c.closePath();
        }
      c.fillStyle = colour;
      c.fill();
    }

    // the thread: from the island round to the scale of distance, and up to the star that stands for it in the
    // diagram
    if (lit > .01 && it.r > .05) {
      const r = it.r * a * S,
        turn = mod(-it.q, TAU),
        end = turn * (1 - sweep),
        y = -it.v * LIFT * S * rise,
        trace = () => {
          c.beginPath();
          c.arc(0, 0, r, turn, end, true);
          if (rise > 0) c.lineTo(r, y);
        };
      c.globalAlpha = lit;
      for (const [b, colour] of [
        [small ? 5 : 8, 'rgba(255,190,90,.2)'],
        [small ? 2.6 : 4, 'rgba(255,184,76,.38)'],
        [small ? 1.1 : 1.5, '#b98427']
      ]) { trace(); pen(b, colour); }
      const [hx, hy] = rise > 0 ? [r, y] : [r * cos(end), r * sin(end)];
      k.glow(hx, hy, small ? 12 : 20, '255,196,104', .95);
      k.star(hx, hy, small ? 5 : 8, rise === 1 ? it.v < 0 ? BLUE : INK : '#b98427');
      k.ring(it.x, it.y, it.l + (small ? 4 : 7), { width: 1.1, colour: '#b98427' });
      c.globalAlpha = 1;
    }

    // in the middle: whoever looks
    if (a < .5) {
      const v = ease(.5, 0, a);
      k.glow(0, 0, sea * .62, '255,196,104', .5 * v);
      k.glow(0, 0, sea * .2, '255,238,200', v);
    }
    const rose = small ? 8 : 14;
    c.beginPath();
    c.arc(0, 0, rose * .8, 0, TAU);
    c.fillStyle = '#fbfcfe';
    c.fill();
    pen(.7, INK);
    c.save();
    c.rotate(PI / 4);
    k.star(0, 0, rose * .95, BRASS);
    c.restore();
    k.star(0, 0, rose * 1.4, us > .5 ? RED : INK);
    if (!small) {
      for (const v of [500, 1000]) if (v * LIFT * S < sea * .9) tell(`${v}`, 13, -v * LIFT * S, { colour: SOFT });
      for (let n = 1; n <= rings; n++) tell(`${n}`, n * mile, 15, { colour: SOFT, align: 'center', halo: true });
    }
    c.restore();

    // what the chart says
    const big = small ? 21 : w * .037,
      [L, E] = sides(w, small),
      T = small ? 16 : w * .057,
      row = small ? 19 : max(19, w * .03),
      gap = small ? 16 : max(17, row * .75),
      low = h - (small ? 11 : w * .018),
      age = (AGE / OURS * a).toFixed(1),
      his = (AGE / HIS * a).toFixed(1),
      key = (y, colour, ring) => {
        k.line([[L, y], [L + 12, y]], 1.4, colour);
        if (ring) k.ring(L + 6, y, 2.6, { width: 1.3, colour });
      },
      note = (t, x, y, q) => tell(t, x, y, { colour: SOFT, ...q });
    tell(age, L, T, { size: big, weight: 350 });
    if (!small) {
      c.font = `350 ${big}px ${FACE}`;
      tell('billion years', L + c.measureText(age).width + big * .3, T + big * .13, {
        size: max(12.5, w * .019),
        weight: 400
      });
    }
    key(T + row, RED);
    note(small ? 'billion years' : 'since everything was in one place', L + 18, T + row);
    const y1 = small ? low : T + row + gap;
    key(y1, BRASS, true);
    note(w < 680 ? `1929: ${his}` : `${his} by Hubble’s own line of 1929`, L + 18, y1, { colour: '#7d5f2b' });
    const [latin, han] = [it.g.sky.replace(/ [^ -~]+/, ''), it.g.sky.replace(/[ -~]+/, '')], one = ease(.2, .1, a);
    if (one) {
      c.globalAlpha = one;
      tell('同在一处', E, T, { size: small ? 17 : w * .029, han: true, align: 'right' });
      tell(small ? 'all in one' : 'everything in one place', E, T + row, { align: 'right', weight: 600 });
    }
    c.globalAlpha = max(lit, .001);
    tell(han, E, T, { size: small ? 17 : w * .029, han: true, align: 'right' });
    tell(w < 580 || !it.i ? it.g.name : `${it.g.name} in ${latin}`, E, T + row, { align: 'right', weight: 600 });
    if (w >= 680)
      note(
        `${(it.r * a / LY).toFixed(1)} million light years, `
          + `${it.v < 0 ? 'coming' : 'leaving'} at ${round(abs(it.v) / 10) * 10} km/s`,
        E,
        T + row + gap,
        { align: 'right' }
      );
    c.globalAlpha = 1;
    const up = low - gap, from1 = s.home ? TABLE[s.home].name : 'us';
    k.star(L + 6, up, small ? 6 : 7, RED);
    note('we', L + 18, up);
    c.font = `500 ${size}px ${FACE}`;
    note('我们', L + 18 + c.measureText('we ').width, up, { han: true });
    if (small) note(`${s.to.flee} of 24 flee`, E, low, { align: 'right' });
    else {
      note('arrows: 200 million years of travel', L, low);
      tell(`${s.to.flee} of 24`, E, up, { align: 'right', weight: 600 });
      note(`fly away from ${from1}`, E, low, { align: 'right' });
    }
  }
};
