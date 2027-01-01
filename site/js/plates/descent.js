/* Gradient descent on another planet. The planet is a landscape with one deep valley, one long and narrow one, two
   shallow ones and a few craters, cut into a blue disc as a map-maker shades his mountains: every contour line is
   white where the ground faces the sun and black where it turns away, and the more it does so, the heavier it is.
   Every light looks at the slope under its feet and at nothing else, takes a step straight downhill, as long as the
   slope is steep times the step size, and looks again. Where it ends depends on where it began; and a step size above
   2 / (the strongest curvature of a valley) is too long for that valley. Red says only that: the star of the valley,
   its mark on the rim and the last steps of the lights that jump from wall to wall in it. The scale of the step size
   lies in the white rim, black as far as the handle, with a star for each of the four limits. Forty seconds after the
   last touch it follows its own plan again.

   To change it: HILLS and CRATERS are the landscape, SCALE is the largest step size, PLAN the step sizes that are
   shown in turn, as parts of it, SET seconds for setting the handle, PACE seconds for a step, STEPS steps in a round,
   REST seconds at its end, LINES the height between two contour lines. */
import { INK, SOFT, LIGHT, HERS, AIR, RED, PI, TAU, FACE, clamp, mix, sides } from './kit.js';

// four valleys first, then five hills: [height, x, y, how wide along, how wide across, how it is turned]
const HILLS = [
  [-1, .34, -.28, .2, .17, .4],
  [-.75, -.42, .18, .42, .085, -.9],
  [-.62, .3, .46, .12, .11, 0],
  [-.47, -.3, -.52, .2, .16, .3],
  [.7, 0, .05, .2, .16, .5],
  [.5, .02, -.6, .16, .14, 0],
  [.62, .66, .12, .16, .22, .2],
  [.4, -.08, .62, .16, .14, 0],
  [.37, -.7, -.2, .15, .18, .3]
].map(([tall, x, y, l, m, t]) => ({
  tall,
  x,
  y,
  l,
  m,
  t,
  c: Math.cos(t) / l,
  s: Math.sin(t) / l,
  d: -Math.sin(t) / m,
  e: Math.cos(t) / m
}));
const CRATERS = [
  { x: .66, y: .2, size: .105 },
  { x: .07, y: -.74, size: .082 },
  { x: -.12, y: .63, size: .092 },
  { x: -.76, y: -.16, size: .076 }
];      // bowls with a raised rim
const SCALE = .13,
  PLAN = [.17, .3, .08, .55, .22],
  SET = 1,
  PACE = .36,
  STEPS = 34,
  REST = 3,
  LINES = .065,
  GRID = 130,
  BINS = 60,
  BEND = 1.25,
  OWN = 45,
  RIM = .105,
  WILD = .22;       // more of its steps than this turn back: the light is leaping
const chance = seed => () => {
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const soft = t => t * t * (3 - 2 * t);

// the height at a place and the slope there, both worked out exactly
function ground(x, y) {
  const p = x + .05 * Math.sin(4.1 * y + .6),
    q = y + .05 * Math.sin(3.7 * x + 2.1),
    r = Math.hypot(x, y),
    wall = Math.max(0, r - .9);
  let h = 0, a = 0, b = 0;
  for (const i of HILLS) {
    const m = i.c * (p - i.x) + i.s * (q - i.y), n = i.d * (p - i.x) + i.e * (q - i.y), z = m * m + n * n;
    if (z > 60) continue;
    const g = i.tall * Math.exp(-z / 2);
    h += g;
    a -= g * (m * i.c + n * i.d);
    b -= g * (m * i.s + n * i.e);
  }
  for (const i of CRATERS) {
    const m = (p - i.x) / i.size, n = (q - i.y) / i.size, z = m * m + n * n;
    if (z > 30) continue;
    const g = 5 * i.size * Math.exp(-z), f = g * (3 - 2 * z) / i.size;
    h += g * (z - .5);
    a += f * m;
    b += f * n;
  }
  const rise = r ? 1.1 + 8 * wall / r : 1.1;      // the planet's rim goes up, so that nobody falls off
  return [
    h + .55 * r * r + 4 * wall * wall,
    a + b * .185 * Math.cos(3.7 * x + 2.1) + rise * x,
    a * .205 * Math.cos(4.1 * y + .6) + b + rise * y
  ];
}
// the plane as it looks on a ball, and back
const lens = (x, y) => {
  const r = Math.hypot(x, y),
    z = r < 1e-6 ? BEND / Math.sin(BEND) : (r < 1 ? Math.sin(r * BEND) / Math.sin(BEND) : 1 + (r - 1) * .2) / r;
  return [x * z, y * z];
};
const flat = (x, y) => {
  const r = Math.hypot(x, y),
    z = r < 1e-6 ? Math.sin(BEND) / BEND : Math.asin(Math.min(1, r) * Math.sin(BEND)) / BEND / r;
  return [x * z, y * z];
};
// the way of a light, one step after the other. wild: how often it turned back on itself
function walk([x, y], size, steps = STEPS) {
  const P = [[x, y]];
  let wild = 0, u = 0, v = 0;
  for (let i = 0; i < steps && Math.hypot(x, y) < 1.3; i++) {
    const [, a, b] = ground(x, y);
    if (a * u + b * v < 0 && Math.hypot(a, b) * size > .02) wild++;
    x -= size * a;
    y -= size * b;
    u = a;
    v = b;
    P.push([x, y]);
  }
  P.wild = wild / P.length;
  return P;
}
// where a light is after so many steps, also between two of them
const now = (P, step) => {
  const n = Math.floor(step), t = soft(step - n), a = P[n], b = P[n + 1];
  return b ? [mix(a[0], b[0], t), mix(a[1], b[1], t)] : P[P.length - 1];
};
// what a hand does: 'pull', 'keys' for the arrow keys, or nothing. What moves without pulling is a mouse; a finger
// that sets out up or down only scrolls the page
function hand(s, p, [x, y]) {
  const pulls = x || y, moves = p && s.was && Math.hypot(p[0] - s.was[0], p[1] - s.was[1]) > 0;
  if (!p || !s.was) s.sure = 0;
  if (p && (!s.was || moves && !pulls)) { s.down = [p[0] - x, p[1] - y]; s.sure = s.was ? 1 : 0; }
  if (!pulls || !p && s.was) return '';
  if (!p || s.was && !moves) return 'keys';
  const a = Math.abs(p[0] - s.down[0]), b = Math.abs(p[1] - s.down[1]);
  if (!s.sure && a + b > 6) s.sure = a >= b ? 1 : -1;
  return s.sure > 0 ? 'pull' : '';
}

// the contour lines: every little square of a grid knows where a line crosses its sides, and these places are strung
// together
function contours() {
  const N = GRID + 1, at = i => (i / GRID * 2 - 1) * 1.02, H = new Float32Array(N * N), all = new Map(), lines = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = ground(at(i), at(j))[0];
  for (let j = 0; j < GRID; j++)
    for (let i = 0; i < GRID; i++) {
      const k = j * N + i, v = [H[k], H[k + 1], H[k + N + 1], H[k + N]];
      if (Math.hypot(at(i + .5), at(j + .5)) > 1.02) continue;
      for (let n = Math.ceil(Math.min(...v) / LINES); n * LINES <= Math.max(...v); n++) {
        const cut = [];
        if (!all.has(n)) all.set(n, new Map());
        const level = all.get(n);
        for (let e = 0; e < 4; e++) {
          const a = v[e] - n * LINES,
            b = v[(e + 1) % 4] - n * LINES,
            t = a / (a - b),
            side = [2 * k, 2 * k + 3, 2 * (k + N), 2 * k + 1][e];
          if (a < 0 === b < 0) continue;
          if (!level.has(side))
            level.set(side, {
              p: lens(...[[i + t, j], [i + 1, j + t], [i + 1 - t, j + 1], [i, j + 1 - t]][e].map(at)),
              to: [],
              up: [v[1] + v[2] - v[0] - v[3], v[2] + v[3] - v[0] - v[1]]
            });
          cut.push(level.get(side));
        }
        for (let e = 0; e + 1 < cut.length; e += 2) { cut[e].to.push(cut[e + 1]); cut[e + 1].to.push(cut[e]); }
      }
    }
  for (const [n, level] of all)
    for (const ends of [1, 2])
      for (const first of level.values())
        if (!first.done && first.to.length <= ends) {
          const P = [], up = first.up;
          let q = first;
          while (q) {
            q.done = true;
            P.push(q.p);
            q = q.to.find(z => !z.done);
          }
          if (P.length < 3) continue;
          if (ends > 1) P.push(P[0], P[1], P[2]);
          lines.push({ n, P, side: Math.sign((P[1][0] - P[0][0]) * up[1] - (P[1][1] - P[0][1]) * up[0]) || 1 });
        }
  return lines;
}

export default {
  ratio: 1.2,
  label: 'A planet drawn in contour lines. Small lights start on its hills and go downhill step by step, into '
    + 'different valleys; with long steps they jump from wall to wall.',
  hint: 'Set a light down and pull for longer steps, or move the handle on the rim',
  start() {
    // the contour lines are cut where they turn, and sorted by the direction in which the ground falls there: that is
    // what the light of the sun needs
    const paths = () => Array.from({ length: BINS }, () => new Path2D()),
      thin = paths(),
      bold = paths();
    for (const { n, P, side } of contours()) {
      const set = n % 5 ? thin : bold,
        last = P.length - 1,
        half = i => [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
      let had = -1, from = half(0);
      for (let i = 1; i < last; i++) {
        const [a, b] = [P[i - 1], P[i + 1]],
          down = Math.floor((Math.atan2(b[1] - a[1], b[0] - a[0]) / TAU - side / 4 + 2) * BINS) % BINS,
          to = half(i);
        if (down !== had) set[had = down].moveTo(...from);
        set[down].lineTo(from[0] / 4 + P[i][0] / 2 + to[0] / 4, from[1] / 4 + P[i][1] / 2 + to[1] / 4);
        set[down].lineTo(...to);
        from = to;
      }
    }
    // the bottoms of the four valleys, and the largest step size each of them can hold
    const deep = HILLS.slice(0, 4).map(({ x, y, l, m: w, t, tall }) => {
      const [a, b] = walk([x, y], .006, 900).pop(),
        e = 1e-4,
        [, p, q] = ground(a, b),
        [, r, s] = ground(a + e, b),
        [, , u] = ground(a, b + e),
        m = (r - p) / e,
        n = (u - q) / e;
      return { at: [a, b], l, w, t, tall, most: 2 / ((m + n) / 2 + Math.hypot((m - n) / 2, (s - q) / e)) };
    });
    return {
      lines: [...thin.map((path, i) => ({ path, i, more: 1 })), ...bold.map((path, i) => ({ path, i, more: 1.7 }))], sheets: null, shows: '',
      deep, mine: null, size: 0, pull: null, since: -99, was: null, down: null, sure: 0, key: '',
      ways: [], red: []
    };
  },

  draw(k, s, o) {
    const { c } = k, R = Math.min(o.w * .37, o.h * (o.small ? .4 : .43)), X = o.w / 2, Y = R * 1.12 + 6, u = R / 308;
    const see = ([x, y]) => { const [a, b] = lens(x, y); return [X + a * R, Y + b * R]; },
      back = ([x, y]) => flat((x - X) / R, (y - Y) / R),
      inside = p => Math.hypot(p[0] - X, p[1] - Y) < R;
    const round = SET + STEPS * PACE + REST,
      turn = Math.floor(o.time / round),
      part = o.time - turn * round,
      first = [.07 * Math.cos(turn * 2.4 + 2), .05 + .07 * Math.sin(turn * 2.4 + 2)],
      plan = n => PLAN[(n + PLAN.length) % PLAN.length];
    const gauge = (v, r) => {
        const a = PI * (.8 - .6 * v);
        return [X + Math.cos(a) * R * r, Y + Math.sin(a) * R * r];
      },
      dial = p => {
        const a = Math.atan2(p[1] - Y, p[0] - X);
        return clamp((.8 - (a < -PI / 2 ? a + TAU : a) / PI) / .6, .02, 1);
      };

    // a hand: where it touches down the red light starts, and how far it pulls is how long the steps are. Outside the
    // planet it moves the bead
    const [mx, my] = o.drag, p = o.pointer, spot = p || s.was, does = hand(s, p, o.drag);
    if (o.time - s.since > 40 && (s.mine || s.size) && !o.still) { s.mine = null; s.size = 0; }
    if (does) {
      s.since = o.time;
      if (does === 'keys') {
        s.size = clamp((s.size || plan(turn)) + mx / 500, .02, 1);
        if (my) { const [a, b] = see(s.mine || first); if (inside([a, b + my])) s.mine = back([a, b + my]); }
      } else {  // the arrow keys
        const from = s.pull?.from || s.down, far = Math.hypot(p[0] - from[0], p[1] - from[1]);
        s.pull ||= { from, on: inside(from) };
        if (!s.pull.on) s.size = dial(p);
        else { s.mine = back(from); if (far > 12) s.size = clamp(far / R / .9, .03, 1); }
      }
    } else if (o.tap && spot) {
      s.pull = null;
      s.since = o.time;
      if (inside(spot)) s.mine = back(spot); else s.size = dial(spot);
    } else if (!p || s.was && (p[0] !== s.was[0] || p[1] !== s.was[1])) s.pull = null;
    s.was = p;

    // the lights of this round: spread evenly over the high ground, and the red one of the visitor
    const size = s.size || plan(turn),
      long = size * SCALE,
      begin = s.mine || first,
      key = [turn, size, begin, o.small].join();
    if (key !== s.key) {
      const lot = chance(turn * 77 + 5), many = o.small ? 8 : 14, n = o.small ? 13 : 22, lean = lot() * TAU;
      s.key = key;
      s.ways = [];
      s.red = walk(begin, long, OWN);
      for (let i = 0; s.ways.length < many; i++) {
        const r = Math.sqrt((i + lot()) / n % 1) * .9,
          x = Math.cos(lean + i * 2.4) * r,
          y = Math.sin(lean + i * 2.4) * r;
        if (ground(x, y)[0] > .1 && CRATERS.every(i => Math.hypot(x - i.x, y - i.y) > i.size * 1.5))
          s.ways.push(walk([x, y], long));
      }
    }

    // the planet: a flat blue disc and its contour lines, white towards the sun, black on the other side
    const sun = -PI / 2 - .8 + (o.still ? 0 : .3 * Math.sin(o.time * .06)),
      sx = Math.cos(sun) * R,
      sy = Math.sin(sun) * R,
      fat = o.small ? .72 : 1,
      rim = R * (1 + RIM),
      zone = o.small ? 4.5 : 7;
    const pen = (width, colour = INK) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      },
      // a star with an edge, for what is light
      glint = (x, y, h, fill = LIGHT, width = 1.3, edge = INK) => {
        k.star(x, y, h, fill);
        c.lineJoin = 'miter';
        pen(width, edge);
        c.lineJoin = 'round';
      };
    k.disc(X, Y, rim, LIGHT, 0);
    k.disc(X, Y, R, HERS, 0);
    // the lines are thousands of short pieces, and they change as slowly as the sun goes. So they lie on a sheet of their own. A second one is
    // drawn meanwhile, a few lines in every picture, and takes its place when it is complete
    const sharp = c.getTransform().a, size0 = `${o.w} ${o.h} ${sharp}`, contour = (sheet, many) => {
      const { g } = sheet;
      if (!sheet.done) {
        sheet.sun = sun;
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, g.canvas.width, g.canvas.height);
        g.setTransform(R * sharp, 0, 0, R * sharp, X * sharp, Y * sharp);
        g.lineCap = 'butt';
        g.lineJoin = 'round';
      }
      for (const { path, i, more } of s.lines.slice(sheet.done, sheet.done + many)) {
        const l = Math.cos((i + .5) / BINS * TAU - sheet.sun), z = Math.abs(l);
        g.lineWidth = (.35 + (l > 0 ? 1.25 : 1.6) * z ** 1.3) * more * (.45 + .55 * u) / R;
        g.strokeStyle = l > 0 ? LIGHT : INK;
        g.stroke(path);
      }
      sheet.done += many;
    };
    if (s.shows !== size0) {
      s.shows = size0;
      s.sheets = [0, 1].map(() => ({ g: new OffscreenCanvas(Math.ceil(o.w * sharp), Math.ceil(o.h * sharp)).getContext('2d'), done: 0, sun: 0 }));
      contour(s.sheets[0], s.lines.length);
    } else if (s.sheets[1].done || Math.abs(sun - s.sheets[0].sun) > .012) {
      contour(s.sheets[1], 4);
      if (s.sheets[1].done >= s.lines.length) { s.sheets.reverse(); s.sheets[1].done = 0; }
    }
    c.save();
    c.beginPath();
    c.arc(X, Y, R, 0, TAU);
    c.clip();
    c.drawImage(s.sheets[0].g.canvas, 0, 0, o.w * sharp, o.h * sharp, 0, 0, o.w, o.h);
    c.restore();
    c.lineJoin = 'round';

    // the white rim that carries the planet, with a divided edge and the sun on it, and the scale of the step size: a
    // star where each valley loses its hold, and the handle
    const shown = s.size || o.still ? size : mix(plan(turn - 1), size, soft(clamp(part / SET, 0, 1))),
      low = 1 + .012 * fat,
      top = (rim - zone) / R,
      mid = (low + top) / 2;
    k.zebra(X, Y, rim - zone, rim, 36, { width: 0 });
    c.beginPath();
    for (let i = 0; i < 180; i++) {
      const a = i / 180 * TAU, l = R + (i % 5 ? 3 : 5.5) * (o.small ? .8 : 1);
      if (Math.abs(a - PI / 2) < PI * .32) continue;
      c.moveTo(X + Math.cos(a) * R, Y + Math.sin(a) * R);
      c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l);
    }
    pen(1 * fat);
    // the scale: as much of it as a step is long is black
    c.lineCap = 'butt';
    c.beginPath();
    c.arc(X, Y, R * mid, PI * .8, PI * (.8 - .6 * shown), true);
    pen(R * (top - 1));
    c.beginPath();
    for (let i = 0; i <= 50; i++) {
      c.moveTo(...gauge(i / 50, i % 5 ? mid : 1));
      c.lineTo(...gauge(i / 50, top));
    }
    pen(1.1 * fat);
    c.beginPath();
    for (let i = 0; i / 50 < shown; i++) {
      c.moveTo(...gauge(i / 50, i % 5 ? mid : 1));
      c.lineTo(...gauge(i / 50, top));
    }
    pen(1.1 * fat, LIGHT);
    k.ring(X, Y, R, { width: 2.4 * fat });
    k.ring(X, Y, rim - zone, { width: 1.3 * fat });
    k.ring(X, Y, rim, { width: 1.8 * fat });
    k.sun(X + sx * (1 + RIM / 2), Y + sy * (1 + RIM / 2), o.small ? 5 : 8.5, {
      rays: 16,
      turn: o.still ? 0 : o.time * .05
    });
    for (const d of s.deep) {
      const bad = long > d.most;
      k.line([gauge(d.most / SCALE, 1), gauge(d.most / SCALE, 1 + RIM + .012)], 1.6 * fat, bad ? RED : INK);
      const place = gauge(d.most / SCALE, 1 + RIM + (o.small ? .055 : .05));
      glint(...place, (bad ? 9 : 7) * u + (o.small ? 4 : 5), bad ? RED : INK, 1.6, AIR);
    }

    // a light leaves a thread behind, with a dot for every step; if it jumps about, only its last steps are strong
    const dots = (P, wide, colour) => {
      c.beginPath();
      for (const [x, y] of P) { c.moveTo(x, y); c.lineTo(x + .01, y); }
      c.lineCap = 'round';
      pen(wide, colour);
    };
    const trail = (P, step, wide, mine) => {
      const Q = [...P.slice(0, Math.floor(step) + 1), now(P, step)].map(see), leaps = P.wild > WILD;
      if (leaps) k.line(Q, .8 * fat, INK);
      const L = leaps ? Q.slice(-7) : Q, colour = leaps ? RED : INK;
      k.line(L, wide + 3.2 * fat, leaps || mine ? LIGHT : HERS);
      k.line(L, wide, colour);
      dots(L.slice(0, -1), wide + (2.2 + 1.4 * u) * fat, colour);
      return Q[Q.length - 1];
    };
    const step = o.still ? STEPS : Math.max(0, part - SET) / PACE,
      fade = o.still ? 1 : clamp(Math.min(part / SET, (round - part) / .9), 0, 1);
    for (const d of s.deep) if (long <= d.most) glint(...see(d.at), 8 * u + 4, INK, 2.4, HERS);
    c.globalAlpha = fade;
    const heads = s.ways.map(P => trail(P, step, 1.6 * fat));
    c.globalAlpha = 1;

    // the light of the visitor, on a black round: held while a hand pulls, then on its way, again and again. Under
    // a mouse a needle shows which way is down
    const held = s.mine && !o.still && o.time - s.since < .5,
      loop = Math.max(0, o.time - s.since - .5) / PACE % (OWN + 7);
    if (s.mine) k.line(s.red.map(see), .9 * fat, INK, [2, 3]);
    const mine = !s.mine ? fade : held || o.still ? 1 : clamp(Math.min(loop + .5, (OWN + 7 - loop) / 2), 0, 1);
    c.globalAlpha = mine;
    const end = trail(s.red, !s.mine ? step : held || o.still ? OWN : loop, 2.2 * fat, true),
      red = held ? see(s.mine) : end;
    c.globalAlpha = 1;
    for (const d of s.deep)
      if (long > d.most) {
        k.disc(...see(d.at), 9 * u + 5, LIGHT, 1.8 * fat);
        k.star(...see(d.at), 8 * u + 4, RED);
      }
    c.globalAlpha = fade;
    for (const q of heads) glint(...q, 7 * u + 4, LIGHT, 1.5 * fat);
    c.globalAlpha = mine;
    k.disc(...red, 9.5 * u + 5, INK, 2 * fat, LIGHT);
    k.star(...red, 8 * u + 4, LIGHT);
    c.globalAlpha = 1;
    if (s.pull?.on && p) {
      if (o.still || o.time - s.since < .9) {
        k.line([see(s.mine), p], 4.4 * fat, LIGHT);
        k.line([see(s.mine), p], 1.8 * fat, INK, [2, 5]);
        k.disc(...p, 6, LIGHT, 1.8);
      }
    } else if (p && inside(p)) {
      const [x, y] = back(p),
        [, a, b] = ground(x, y),
        g = Math.hypot(a, b) || 1,
        q = see([x - a / g * .01, y - b / g * .01]),
        d = Math.atan2(q[1] - p[1], q[0] - p[0]),
        l = 12 + 9 * Math.min(g, 5) * u;
      k.disc(...p, 3.6, LIGHT, 1.6);
      for (const [more, colour] of [[3, LIGHT], [0, INK]])
        k.taper(
          [[p[0] + Math.cos(d) * 5, p[1] + Math.sin(d) * 5], [p[0] + Math.cos(d) * l, p[1] + Math.sin(d) * l]],
          4 + more,
          .4 + more * .6,
          colour
        );
    }
    // the handle
    const bead = gauge(shown, mid), r = R * RIM * .5 + (o.small ? 1.5 : 1);
    k.line([gauge(shown, low - .05), gauge(shown, 1 + RIM + .035)], 2.4 * fat);
    k.disc(...bead, r, LIGHT, 2.4 * fat);
    k.ring(...bead, r * .52, { width: 1.4 * fat });
    k.dot(...bead, r * .2);

    // words: how many have found the deepest valley, the step size, and what it is too long for
    const say = { size: o.small ? 13 : 14, colour: SOFT, halo: false },
      number = { size: o.small ? 19 : 25, face: FACE, halo: false },
      home = s.deep[0].at,
      [hx, hy] = see(home),
      hr = 13 * u + 5,
      [L, W] = sides(o.w, o.small),
      H = o.h,
      ey = o.small ? 39 : 58,
      ex = W - (o.small ? 74 : 150),
      z = hr / Math.hypot(ex - hx, ey - hy);
    const here = [...s.ways.map(P => now(P, step)), now(s.red, s.mine ? OWN : step)].filter(([x, y]) =>
        Math.hypot(x - home[0], y - home[1]) < .06).length,
      bad = s.deep.filter(d => long > d.most).length;
    const out = [mix(hx, ex, z), mix(hy, ey, z)], edge = Math.hypot(ex - hx, ey - hy);
    let at = 1;
    while (at > 0 && Math.hypot(mix(hx, ex, at) - X, mix(hy, ey, at) - Y) > R - 4) at -= 4 / edge;
    k.ring(hx, hy, hr, { width: 5 * fat, colour: HERS });
    if (!k.mute) k.line([out, [mix(hx, ex, at), mix(hy, ey, at)]], 5 * fat, HERS);
    k.ring(hx, hy, hr, { width: 1.7 * fat });
    if (!k.mute) k.line([out, [ex, ey], [W, ey]], 1.7 * fat);
    k.text(`${here} of ${s.ways.length + 1}`, W, o.small ? 11 : 16, { ...number, align: 'right' });
    k.text(o.small ? 'deepest valley' : 'in the deepest valley', W, o.small ? 28 : 41, { ...say, align: 'right', halo: o.small });
    k.text((shown * SCALE).toFixed(3), L, H - (o.small ? 28 : 53), number);
    if (!o.small) k.text('step size', L, H - 29, say);
    if (!k.mute) k.star(L + 6, H - 9, 8, bad ? RED : INK);
    k.text(
      (o.small ? 'step size, ' : '')
        + (bad ? `too long for ${bad < 4 ? bad + ' of 4 valleys' : 'every valley'}` : 'short enough for all valleys'),
      L + 17,
      H - 9,
      say
    );
  }
};
