/* A universe with an age. A round piece of space, followed from the first moment on: at every moment the horn is as
   wide as that piece was then, so its outline is the expansion itself. Nothing in it is drawn by eye; the outline is
   integrated from Friedmann's equation.

     MATTER, HUBBLE   the share of matter today, and the rate of expansion today in km/s for every million parsecs
                      (Planck 2018 results VI, arXiv 1807.06209). LIGHT: the share of radiation, which follows from
                      its temperature WARM. The rest is dark energy
     TELL             what happened, and when, in billion years. First light: ESA, Planck and the cosmic microwave
                      background. First stars: NASA, What were the first stars like. The Sun: 4.6 billion years ago
                      (NASA, Sun: Facts)
     TIMES            what one says of the time that began then; the names in TELL stand on the horn already
     births           how many stars were born while the universe had the size a (Madau and Dickinson 2014, arXiv
                      1403.0007, equation 15)
     STEP             every ring of the horn is by this part wider than the one before. FLAT: how much we look into
                      it. UP: how it leans

   Along the horn the drawing does not measure years but how far light has come since the beginning, with 1 for today.
   That gives the crowded beginning room, and all of the endless future fits before the point END. The golden thread
   is the oldest light on its way to us: on the scale of the drawing it runs as far around the horn as it runs along
   it. The brass dashes are the same universe without dark energy. The horn is engraved up to the red ring and only
   hinted at beyond it. The window shows the same piece of space from the front and always at one size; its spots, in
   which the islands of stars form later, are strewn by chance.

   In the state: x is where the red ring stands (1 is today), push its speed after a drag, goal where a tap sent it,
   wait how long it still rests, in seconds, way whether time runs forwards or back. */
import { INK, SOFT, BRASS, RED, PI, TAU, FACE, SONG, clamp, mix, sides, smooth } from './kit.js';

const { sin, cos, min, max, abs, sqrt, exp, log, asin, atan2, hypot, floor } = Math,
  FIRST = .012,
  WIDE = 2.3,
  STEP = .05,
  UP = atan2(3, 4),
  CU = cos(UP),
  SU = sin(UP),
  FLAT = .36;
const MATTER = .315,
  HUBBLE = 67.4,
  WARM = 2.7255,
  LIGHT = 4.183e-5 * (WARM / 2.7255) ** 4 / (HUBBLE / 100) ** 2,
  DARK = 1 - MATTER - LIGHT,
  UNIT = 977.792 / HUBBLE;      // UNIT: billion years
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const ease = smooth, chance = i => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - floor(v); };
const comma = n => String(n).replace(/\B(?=(\d{3})+$)/g, ','), two = v => comma(+v.toPrecision(2));

// the history: how much the size grows for every step of light; the size without dark energy; and rows of [place,
// size, billion years]
const speed = a => sqrt(LIGHT + MATTER * a + DARK * a ** 4),
  alone = t => (1.5 * sqrt(MATTER) * t / UNIT) ** (2 / 3),
  ROWS = [];
for (let l = -17, x = 0, t = 0, was = 0, old = 0; l < 7.5; l += .004) {
  const a = exp(l), g = a / speed(a);
  if (old) { x += (g + was) * .002; t += (g * a + was * old) * .002; }
  ROWS.push([x, a, t * UNIT]);
  was = g;
  old = a;
}
const find = (col, v) => {       // the row in which the column col has the value v
  let lo = 0, hi = ROWS.length - 1;
  while (hi - lo > 1) { const m = lo + hi >> 1; ROWS[m][col] < v ? lo = m : hi = m; }
  const p = ROWS[lo], q = ROWS[hi], f = clamp((v - p[col]) / (q[col] - p[col]), 0, 1);
  return p.map((n, i) => n + f * (q[i] - n));
};
const NOW = find(1, 1)[0];
for (const r of ROWS) r[0] /= NOW;
const END = ROWS.at(-1)[0], AGE = find(1, 1)[2], LAST = find(1, 1.7)[0], RIM = find(1, WIDE)[0];

const RINGS = list(floor(log(WIDE / .012) / STEP), i => find(1, WIDE * exp(-i * STEP))).reverse(),
  OUTLINE = list(130, i => find(0, mix(.012, RIM, i / 129)));
const EMPTY = list(40, i => {
    const [x, a, t] = find(0, mix(.88, 1.235, i / 39)), e = alone(t);
    return [x, e, 2 / 3 * e / t * a * NOW * UNIT];
  }),
  YEARS = [...list(9, i => (i + 1) / 10), ...list(20, i => i + 1)].map(t => [...find(2, t), t]);
const TELL = [
  ['First light', '第一缕光', .00038, '380,000 years'],
  ['First stars', '第一批恒星', .2, '100 to 400 million years'],
  ['The Sun', '太阳诞生', AGE - 4.6, `${(AGE - 4.6).toFixed(1)} billion years`],
  ['Today', '今天', AGE]
].map(([en, han, t, when]) => ({ en, han, when, at: find(2, t) }));
const DAWN = TELL[0].at[0],
  THREAD = list(170, i => find(0, mix(DAWN, 1, i / 169))),
  TIMES = [
    [0, '炽热的雾', 'glowing fog'],
    [.00034, '雾散了', 'the fog clears'],
    [.003, '黑暗时代', 'the dark ages'],
    [.1, '宇宙黎明', 'cosmic dawn'],
    [.5, '星系成长', 'galaxies grow'],
    [2.5, '恒星形成高峰', 'star birth at its height'],
    [5.5, '新生恒星渐少', 'fewer new stars'],
    [7.7, '加速膨胀', 'the growth speeds up'],
    [9.2, '太阳与地球', 'Sun and Earth'],
    [13.7, '此时此地', 'here and now'],
    [13.9, '将来', 'the future']
  ];

// the islands of stars: where they lie in the piece of space, how large, born when. stars: the share of today's stars
// that shone by then
const births = a => a > 1 / 24 ? a ** -1.7 / (1 + (1 / a / 2.9) ** 5.6) : 0, BORN = [0];
for (let i = 1; i <= 400; i++) BORN.push(BORN[i - 1] + births(find(0, i / 400)[1]));
const stars = x => BORN[min(x * 400 | 0, 400)] / BORN[400],
  ISLES = list(64, i => {
    const r = sqrt((i + .5) / 64) * .93, q = i * 2.39996 + chance(i) * .9;
    return {
      u: r * cos(q),
      v: r * sin(q),
      size: i % 9 === 4 ? .11 + .07 * chance(i)
        : i % 9 === 7 ? .06 + .03 * chance(i)
        : .012 + .018 * chance(i + 9) ** 2,
      from: .1 + 1.5 * chance(i + 40) ** 2,
      flat: .3 + .65 * chance(i + 20),
      turn: chance(i + 30) * TAU
    };
  });
const spiral = (n, p = new Path2D()) => {
  p.arc(0, 0, .12, 0, TAU);
  for (const turn of [0, PI])
    for (let i = 0; i < n; i++) {
      const t = ((i + chance(i)) / n) ** .9,
        r = .1 + .9 * t,
        q = turn + log(r) / .42 + (chance(i * 3 + turn) - .5) * mix(.3, .75, t),
        e = r + (chance(i * 7 + turn) - .5) * .1,
        b = mix(.09, .034, t);
      p.rect(e * cos(q) - b / 2, e * sin(q) - b / 2, b, b);
    }
  return p;
};

export default {
  ratio: 1.12,
  label: 'The history of the universe as a horn of thin rings that grows wider and wider, with the first light, the '
    + 'first stars, the birth of the Sun and today. A red ring can be moved through time, and a round window shows '
    + 'what space looked like then',
  hint: 'Drag the red ring through time, or tap where it should go',
  start: () => ({ x: 0, push: 0, goal: 0, wait: 0, way: 1 }),
  draw(k, s, { w, h, time, dt, drag, pointer, tap, still, small }) {
    const { c } = k,
      size = small ? 12 : max(12.5, w * .0135),
      x0 = w * (small ? .1 : .09),
      y0 = h - w * (small ? .15 : .135),
      L = w * .7,
      R = w * .165;

    // the hand moves the ring along the horn. By itself time runs on, rests today, turns back in the far future and
    // begins again
    const m = (drag[0] * 1.1 - drag[1] * .2) / L,
      [hx, hy] = pointer ? [pointer[0] - x0, pointer[1] - y0] : [0, 0],
      hand = hx > 0 && abs(hx * SU + hy * CU) < R * 1.4 ? clamp((hx * CU - hy * SU) / L, FIRST, LAST) : 0;
    if (!s.x) { s.x = still || time > 4.9 ? 1 : FIRST; s.wait = s.x === 1 ? 8 : .4; }
    if (tap && hand) s.goal = hand;
    if (m || s.goal) { s.wait = 8; s.way = 1; }
    if (m) {
      s.x += m;
      s.push = dt ? s.push * .6 + m / dt * .4 : 0;
      s.goal = 0;
    } else if (s.goal) {
      s.x = still ? s.goal : mix(s.goal, s.x, exp(-dt * 6));
      if (abs(s.goal - s.x) < .002) s.goal = 0;
    } else if (!still) {
      s.push *= exp(-5 * dt);
      s.x += s.push * dt;
      if (s.wait > 0) s.wait -= dt;
      else if (s.way < 0) {
        s.x -= dt * mix(.12, .7, ease(FIRST, .4, s.x) * ease(LAST, 1, s.x));
        if (s.x <= FIRST) { s.way = 1; s.wait = 1; }
      } else if (s.x < 1) {
        s.x += dt * (mix(.02, .08, ease(.021, .05, s.x)) + .2 * ease(.16, .42, s.x));
        if (s.x >= 1) { s.x = 1; s.wait = 9; }
      } else if ((s.x += dt * .05) >= LAST) { s.way = -1; s.wait = 3; }
    }
    s.x = clamp(s.x, FIRST, LAST);

    // lean: how far the outline of the horn lies before the middle of a ring. spot: a point on a ring. side: the
    // outline above (1) or below (-1). out: on the canvas
    const [x, a, t] = find(0, s.x),
      r = a * R,
      heat = WARM / a,
      X = x => x * L,
      lean = a => min(1, speed(a) * NOW * R / L * FLAT),
      q = asin(lean(a));
    const spot = (x, a, q) => [X(x) - a * R * FLAT * sin(q), -a * R * cos(q)],
      side = (up, [x, a], l = lean(a)) => [X(x) - a * R * FLAT * l, -up * a * R * sqrt(1 - l * l)];
    const out = (x, y) => [x0 + x * CU + y * SU, y0 - x * SU + y * CU],
      past = OUTLINE.filter(p => p[0] <= x),
      edges = [1, -1].map(up => [[0, 0], ...past.map(p => side(up, p))]);
    const pen = (width, colour, dash = [], path) => {
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.setLineDash(dash);
      path ? c.stroke(path) : c.stroke();
      c.setLineDash([]);
    };
    const line = L => L.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)),
      draw = (L, ...q) => {
        c.beginPath();
        line(L);
        pen(...q);
      };
    const glass = (g, L) => {
        for (const [q, rgb, o] of L) g.addColorStop(q, `rgba(${rgb},${o})`);
        return g;
      },
      round = (x, y, r, L, u = 0, v = 0) => glass(c.createRadialGradient(x + u, y + v, 0, x, y, r), L);
    const tell = (t, x, y, q) => k.text(t, x, y, { size, halo: false, ...q }),
      wide = (t, z = size, b = 600, face = FACE) => {
        c.font = `${b} ${z}px ${face}`;
        return c.measureText(t).width;
      };

    // every ring once for this width: seen from outside, thicker in the shade; its far side, seen from inside; and a
    // shorter one between two, for the shade
    if (s.w !== w) {
      const arc = (x, a, m0, m1, thin, thick) => {
        const p = new Path2D(),
          r = a * R,
          d = min((thick - thin) / 2, r * FLAT * .3),
          b = min(d + thin, r * FLAT * .5);
        if (m1 - m0 > .05) {
          p.ellipse(X(x), 0, r * FLAT, r, 0, m0, m1);
          p.ellipse(X(x) - d * .3, -d, r * FLAT - b, r - b, 0, m1, m0, true);
          p.closePath();
        }
        return p;
      };
      s.w = w;
      s.spirals = [spiral(36), spiral(80)];
      s.mist = round(0, 0, 1.2, [[0, '43,66,150', .5], [.35, '43,66,150', .18], [1, '43,66,150', 0]]);
      s.rings = RINGS.map(([x, a]) => {
        const m = PI / 2 + asin(lean(a)),
          [x2, a2] = find(1, a * exp(STEP / 2)),
          m2 = PI / 2 + asin(lean(a2)),
          far = new Path2D(),
          room = clamp((x2 - x) * L / 4.6, .3, 1);
        far.ellipse(X(x), 0, a * R * FLAT, a * R, 0, -m, m);
        return {
          x,
          a,
          far,
          near: arc(x, a, m, TAU - m, .35, (small ? 1 : 1.5) * room),
          shade: arc(x2, a2, m2, min(m2 + .95, PI), .1, (small ? .7 : 1.1) * room)
        };
      });
    }
    c.save();
    c.translate(x0, y0);
    c.rotate(-UP);
    c.lineCap = c.lineJoin = 'round';
    // the beginning, the way that lies ahead, and the horn as it will be
    k.glow(0, 0, w * .088, '255,200,120', .34);
    k.glow(0, 0, w * .06, '255,186,88', .42);
    c.beginPath();
    for (let i = 0; i < 32; i++) {
      const a = i / 32 * TAU, l = w * (i % 4 ? .017 + .013 * chance(i) : .042);
      line([[w * .012 * cos(a), w * .012 * sin(a)], [l * cos(a), l * sin(a)]]);
    }
    pen(.6, 'rgba(160,110,40,.5)');
    k.glow(0, 0, w * .034, '255,246,222', 1);
    draw([[X(x) + r * FLAT, 0], [X(END) - size, 0]], .7, 'rgba(20,26,51,.4)', [9, 3, 1.5, 3]);
    for (const g of s.rings)
      if (g.x > x) {
        const v = 1 - ease(1.2, WIDE, g.a);
        c.lineWidth = .6;
        c.strokeStyle = `rgba(43,79,198,${.3 * v})`;
        c.stroke(g.far);
        c.fillStyle = `rgba(43,79,198,${.42 * v})`;
        c.fill(g.near);
      }
    // up to the ring: the skin and its engraving, amber at first, then ink
    c.beginPath();
    line(edges[0]);
    c.ellipse(X(x), 0, r * FLAT, r, 0, PI * 1.5 - q, PI / 2 + q, true);
    for (const p of edges[1].toReversed()) c.lineTo(...p);
    c.closePath();
    c.fillStyle = glass(c.createLinearGradient(0, -r, 0, r), [
      [0, '255,255,255', .95], [.4, '240,244,252', .85], [.66, '196,209,238', .8], [1, '120,140,202', .85]
    ]);
    c.fill();
    for (const g of s.rings)
      if (g.x <= x) {
        const o = ease(.06, .34, g.x), rgb = [[178, 20], [112, 26], [34, 51]].map(([a, b]) => mix(a, b, o) | 0);
        c.fillStyle = `rgba(${rgb},.9)`;
        c.fill(g.near);
        c.fillStyle = `rgba(${rgb},.6)`;
        c.fill(g.shade);
      }
    for (const L of edges)
      draw(
        L,
        .9,
        glass(c.createLinearGradient(0, 0, X(.34), 0), [
          [0, '178,112,34', 0], [.12, '178,112,34', 1], [.3, '150,98,38', 1], [1, '20,26,51', 1]
        ])
      );

    // the oldest light on its way to us, as far as it has come, dashed where it runs behind the horn; and a grain of
    // light that runs along it
    const turn = still ? .42 : .42 + sin(time * .16) * .3,
      wound = p => turn + (1 - p) * L / R,
      [back, front] = [new Path2D(), new Path2D()];
    let on;
    for (const [p, e] of [...THREAD.filter(p => p[0] < x), ...(x <= 1 ? [[x, a]] : [])]) {
      const q = wound(p), way = sin(q) > lean(e) ? front : back, P = spot(p, e, q);
      if (way !== on) {
        on?.lineTo(...P);
        way.moveTo(...P);
        on = way;
      } else way.lineTo(...P);
    }
    pen(small ? 1 : 1.3, 'rgba(214,150,50,.9)', [2.5, 3.5], back);
    for (const [b, colour] of small
      ? [[5, 'rgba(255,190,90,.22)'], [2.6, 'rgba(255,184,76,.42)'], [1.1, '#b98427']]
      : [[8, 'rgba(255,190,90,.22)'], [4, 'rgba(255,184,76,.42)'], [1.5, '#b98427']])
      pen(b, colour, [], front);
    const p = mix(DAWN, 1, time * .1 % 1), [, b] = find(0, p);
    if (!still && p < min(x, 1) && sin(wound(p)) > lean(b)) {
      const P = spot(p, b, wound(p));
      k.glow(...P, small ? 7 : 12, '255,236,190', .95 * ease(1, .9, p));
      k.dot(...P, small ? 1.1 : 1.6, '#fffaf0');
    }

    // the face of the moment: the piece of space itself, with its islands of stars; space grows, they do not
    const grown = stars(x) ** .4,
      seen = p => ease(p.from, p.from * 1.4, t),
      isle = (p, b) => {
        c.rotate(p.turn);
        c.scale(b, b * p.flat);
        c.fillStyle = s.mist;
        c.beginPath();
        c.arc(0, 0, 1.2, 0, TAU);
        c.fill();
        c.rotate(p.turn * 3 + (still ? 0 : time * .06));
        c.fillStyle = INK;
        c.fill(s.spirals[+(b > 8)]);
      };
    c.beginPath();
    c.ellipse(X(x), 0, r * FLAT, r, 0, 0, TAU);
    c.fillStyle = round(
      X(x),
      0,
      r * 1.05,
      [[0, '255,255,255', .97], [.7, '240,244,252', .94], [1, '206,217,241', .92]],
      -r * .1,
      -r * .3
    );
    c.fill();
    if (r > 8)
      for (const [i, p] of ISLES.entries())
        if (t > p.from && (r > R * .45 || i % 3 === 1)) {
          const b = p.size * R * .8 * grown * seen(p) * min(1, r / R * 1.4), px = X(x) + p.u * r * FLAT, py = p.v * r;
          if (b > 4) {
            c.save();
            c.translate(px, py);
            c.scale(FLAT * 1.25, 1);
            isle(p, b);
            c.restore();
          } else k.dot(px, py, clamp(b * .45, .5, small ? .9 : 1.3) * min(1, .5 + r / R), 'rgba(20,26,51,.75)');
        }
    const ring = (x, a, colour, width, dash) => k.ring(X(x), 0, a * R * FLAT, {
      flat: 1 / FLAT,
      colour,
      width,
      dash
    });
    if (x > .8) ring(x, alone(t), `rgba(160,124,60,${ease(.8, .92, x)})`, 1.2, [5, 4]);
    for (const up of [1, -1])
      draw(EMPTY.filter(p => p[0] >= x).map(p => side(up, p, min(1, p[2] * R / L * FLAT))), 1.2, BRASS, [5, 4]);
    if (hand && !m) ring(hand, find(0, hand)[1], 'rgba(200,36,43,.4)', 1);
    ring(x, a, RED, small ? 1.4 : 1.8);
    const us = x <= 1 ? spot(x, a, wound(x)) : spot(1, 1, wound(1));
    k.glow(...us, small ? 9 : 15, '255,196,104', .95);
    k.star(...us, small ? 5 : 8, x < 1 ? '#b98427' : RED);
    c.restore();

    // the window: the same piece of space seen from the front, always at one size. Glowing fog, embers, night, the
    // first stars, islands
    const [E, right] = sides(w, small),
      W = w * .118,
      W2 = W + (small ? 3 : 5),
      wx = right - W2 - 5,
      wy = h - W2 - (small ? 5 : 14),
      [px, py] = out(X(x), r),
      d = hypot(wx - px, wy - py) || 1,
      warm = ease(500, 2500, heat),
      dark = ease(4.2e-4, 7e-4, t) * (1 - ease(.16, 1.5, t));
    const hot = (a, b, lo, hi) => mix(a, b, ease(lo, hi, heat)) | 0,
      disc = (L, ...q) => {
        c.beginPath();
        c.arc(wx, wy, W, 0, TAU);
        c.fillStyle = round(wx, wy, W, L, ...q);
        c.fill();
      };
    draw([[px, py], [wx - (wx - px) / d * W, wy - (wy - py) / d * W]], .7, RED);
    disc([[0, '255,255,255', .95], [1, '214,224,244', .9]], -W * .3, -W * .35);
    if (dark > .01) disc([[0, '66,84,150', dark * .9], [.6, '46,60,122', dark * .92], [1, '26,36,86', dark * .95]]);
    if (warm > .01)
      disc([
        [0, `255,${hot(150, 236, 1200, 3200)},${hot(80, 190, 1500, 3800)}`, warm],
        [1, `${hot(214, 246, 1200, 3e3)},${hot(92, 186, 1200, 3400)},${hot(48, 104, 1500, 4e3)}`, warm]
      ]);
    c.save();
    c.beginPath();
    c.arc(wx, wy, W, 0, TAU);
    c.clip();
    for (const [i, p] of ISLES.entries()) {
      const x = wx + p.u * W,
        y = wy + p.v * W,
        up = seen(p),
        b = W * p.size * min(1.5, 1 / a) * grown * up,
        l = chance(i + 70);
      if (warm > .02)
        for (let n = 0; n < 3; n++) {
          const q = n * 2.1, e = chance(i + 50 * n), lit = (i + n) % 2;
          k.glow(
            wx + (p.u * cos(q) - p.v * sin(q)) * W,
            wy + (p.u * sin(q) + p.v * cos(q)) * W,
            W * (.045 + .1 * e * e),
            lit ? '255,252,238' : '198,112,44',
            (lit ? .6 : .42) * warm * mix(.3, 1, ease(2.6e-4, 4.2e-4, t))
          );
        }
      if (dark > .5) k.glow(x, y, W * (.08 + .22 * p.size ** .3), '104,132,220', .4 * dark * ease(.002, .09, t));
      if (!up) continue;
      if (dark > .03) {
        c.globalCompositeOperation = 'lighter';
        k.glow(x, y, W * (.07 + .07 * l), '190,128,44', .9 * dark * up);
        c.globalCompositeOperation = 'source-over';
        k.star(x, y, W * (.045 + .07 * l) * dark * up, '#fff3d2');
      }
      if (b < 3)
        k.dot(
          x,
          y,
          clamp(b * .5, .5, small ? 1 : 1.5) * (1 - dark * .8),
          `rgba(20,26,51,${.4 + .55 * chance(i + 90)})`
        );
      else {
        c.save();
        c.translate(x, y);
        isle(p, b);
        c.restore();
      }
    }
    c.restore();
    k.ring(wx, wy, W, { colour: RED, width: small ? 1.4 : 1.8 });
    k.ring(wx, wy, W2, { width: .6 });
    c.beginPath();
    for (let i = 0; i < 72; i += small ? 2 : 1) {
      const q = i / 72 * TAU, l = W2 + (i % 6 ? 2.5 : 4.5);
      line([[wx + W2 * cos(q), wy + W2 * sin(q)], [wx + l * cos(q), wy + l * sin(q)]]);
    }
    pen(.6, INK);

    // the years below the horn
    c.beginPath();
    for (const p of YEARS) {
      const [u, v] = side(-1, p), l = p[3] % 5 && p[3] !== 1 ? small ? 3 : 4 : small ? 5 : 8;
      line([out(u, v + 2), out(u, v + 2 + l)]);
    }
    pen(.8, INK);
    for (const T of small ? [1, 3, 5, 10, 20] : [1, 2, 3, 5, 10, 20])
      if (T < 15 || x < 1.02) {
        const [u, v] = side(-1, find(2, T)), [px, py] = out(u, v + (small ? 15 : 20));
        T > 1 || small
          ? tell(T, px, py, { align: 'center', halo: x < .6 })
          : tell('1 billion years', px - 6, py, { halo: x < .6 });
      }
    // what happened above it; faint as long as it has not happened yet
    const name = ({ en, han, when, at }, x, y, right, brief, since = at[0]) => {
        const align = right ? 'right' : 'left', bold = { align, weight: 600 };
        c.globalAlpha = mix(.38, 1, ease(since - .02, since, s.x + .002));
        if (when && !brief) { tell(when, x, y, { align, colour: SOFT }); y -= size * 1.42; }
        if (w < 560) tell(en, x, y, bold);
        else {
          tell(en, right ? x - wide(han, size, 600, SONG) - size * .5 : x, y, bold);
          tell(han, right ? x : x + wide(en) + size * .5, y, { align, han: true });
        }
        c.globalAlpha = 1;
      },
      [light, first, ...later] = TELL;
    small ? name(light, x0 + w * .08, y0 + w * .045, false, true) : name(light, E, h - w * .04);
    {
      const [u, v] = side(1, first.at),
        [p, q] = [.1, .4].map(t => side(1, find(2, t))),
        Q = out(u, v - (small ? 13 : w < 720 ? 54 : 42));
      draw(
        [
          out(p[0], p[1] - 3), out(p[0], p[1] - 6), out(u, v - 6), Q, out(u, v - 6), out(q[0], q[1] - 6),
          out(q[0], q[1] - 3)
        ],
        .7,
        SOFT
      );
      name(first, E, Q[1] - size * .9, false, w < 720, find(2, .1)[0]);
    }
    for (const it of small ? later.slice(0, 1) : later) {
      const [u, v] = side(1, it.at), Q = out(u, v - (small ? 13 : 26));
      draw([out(u, v - 3), Q], .7, SOFT);
      name(it, Q[0] - 5, Q[1] - (small ? 2 : 4), true, small);
    }
    tell('∞', ...out(X(END), 0), { size: max(15, w * .024), align: 'center', colour: SOFT });
    {
      const p = EMPTY.at(-1),
        P = out(...side(1, p, min(1, p[2] * R / L * FLAT))),
        words = small ? 'no dark energy' : 'without dark energy',
        l = wide(words, size, 500),
        tx = min(P[0] + (small ? 18 : w * .022), w - l - 3),
        ty = P[1] - (small ? 10 : w * .026);
      tell(words, tx, ty, { colour: '#7d5f2b', halo: true });
      if (w > 600) tell('若无暗能量', tx + l + 6, ty, { colour: '#7d5f2b', han: true, halo: true });
    }
    // the numbers, and what one calls this time
    const big = small ? 21 : w * .037,
      T = small ? 16 : w * .057,
      row = small ? 18 : max(17, w * .027),
      [n, unit] = t < .000995 ? [two(t * 1e9), 'years']
        : t < .995 ? [two(t * 1e3), 'million years']
        : [t.toFixed(1), 'billion years'];
    tell(n, E, T, { size: big, weight: 350 });
    tell(unit, E + wide(n, big, 350) + big * .3, T + big * .13, {
      size: small ? 12 : max(12.5, w * .019),
      weight: 400
    });
    tell(
      abs(a - 1) < .004 ? 'as large as today'
        : a < .1 ? `${two(1 / a)} times smaller${small ? '' : ' than today'}`
        : a < 1 ? `${(a * 100).toFixed(0)}% of today’s size`
        : `${a.toFixed(2)} ${small ? '× today’s size' : 'times as large as today'}`,
      E,
      T + row * 1.15,
      { colour: SOFT }
    );
    tell(
      `${small ? '' : 'background '}light at ${heat < 10 ? heat.toFixed(1) : two(heat)} K`,
      E,
      T + row * 2.15,
      { colour: SOFT }
    );
    const [, han, en] = TIMES.findLast(p => p[0] <= t), nx = wx - W - w * .035, ny = wy + W;
    if (small) { tell(han, E, h - 10, { size: 13, han: true }); tell(en, E + han.length * 13 + 6, h - 10); } else {
      tell(han, nx, ny - size * 1.75, { size: w * .029, han: true, align: 'right' });
      tell(en, nx, ny, { align: 'right', weight: 600 });
    }
  }
};
