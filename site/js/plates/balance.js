/* A mobile of star names that keeps itself level: a search tree that balances itself (an AVL tree, really computed
   below). The names wait as balls on the rim of the Moon. One after the other rolls up to the star at the top, comes
   down the thread and asks its way: earlier in the alphabet goes left, later goes right, until a place is free. The
   needle under each beam shows how many levels one side hangs deeper than the other. One is allowed. At two it turns
   red with its beam, and that part is hung anew: the deep side comes up, the other goes down, and the alphabet still
   runs from left to right.

   The Moon behind it is the real one, cut into a blue disc like an old map: its seas are ruled in lines, every crater
   has a black wall and a white one, and the rays of Tycho are white. The balls are black and white like its phases:
   the cooler a star, the darker its ball.

   To change it: NAMES must be in alphabetical order; BRIGHT and COLOUR are the magnitude and the colour of the real
   stars (white, blue, gold, orange, red). ORDER is the order of arrival by first letter, BEGIN how many hang there at
   the start; HOLD and BACK are the seconds for which the end stays and then runs back. */
import {
  INK, SOFT, LIGHT, HERS, AIR, RED, PI, TAU, FACE, kit, clamp, font as letters, ink, mix, sides, smooth
} from './kit.js';

const NAMES = ('Altair Bellatrix Capella Deneb Electra Fomalhaut Hadar Izar Mira Nunki Polaris Rigel Sirius '
  + 'Tarazed Vega').split(' ');
const BRIGHT = [.8, 1.6, .1, 1.3, 3.7, 1.2, .6, 2.4, 3, 2, 2, .1, -1.5, 2.7, 0],
  COLOUR = 'wbgwbwborbgbwow',
  ORDER = 'TSIERPDVANCHBFM',
  BEGIN = 8,
  HOLD = 11,
  BACK = 7;
// how much of a ball is dark
const SHADE = { b: 0, w: .2, g: .5, o: .76, r: 1 };
// the seas of the Moon and its great craters, Tycho first: degrees north, degrees east, kilometres across. (The last
// two seas are one ocean, which is no circle)
const SEAS = [
  [33, -16, 1145], [28, 18, 674], [9, 31, 876], [17, 59, 556], [-8, 51, 840], [-15, 35, 340], [-21, -17, 715],
  [-24, -39, 420], [22, -56, 1300], [-1, -46, 950]
];
const CRATERS = [
  [-43, -11, 85], [10, -20, 93], [8, -38, 32], [52, -9, 101], [-58, -14, 231], [-9, -2, 154], [-9, 61, 132],
  [-11, 26, 100], [-25, 60, 177], [-5, -69, 235], [24, -47, 40], [-44, -55, 212], [-50, -6, 194], [-50, -22, 145],
  [-45, 41, 201], [-33, 54, 75], [-42, 14, 114], [-41, 6, 126], [-33, 1, 136], [-18, -2, 97], [-13, -3, 111],
  [-18, -40, 111], [32, 30, 95], [47, 44, 88], [50, 17, 88], [30, -4, 81], [14, -11, 59], [-11, 4, 131],
  [-18, 24, 99], [-13, 24, 98], [-21, 33, 121], [-6, 5, 150], [-71, -6, 114], [-30, 32, 88], [-30, -14, 101],
  [-53, 39, 89]
];
const { sin, cos, sqrt, min, max, hypot, abs, sign, floor, exp, atan, atan2 } = Math,
  soft = x => smooth(0, 1, x);
const N = NAMES.length, all = NAMES.map((_, i) => i), queue = [...ORDER].map(l => NAMES.findIndex(n => n[0] === l));

// the tree: for every name the one that hangs on its left and on its right, -1 for nobody. An empty place has height
// -1, as in the notes
const copy = t => ({ root: t.root, L: [...t.L], R: [...t.R] }),
  above = (t, i) => all.find(j => t.L[j] === i || t.R[j] === i) ?? -1;
const height = (t, i) => i < 0 ? -1 : 1 + max(height(t, t.L[i]), height(t, t.R[i]));
// the name on side A of x goes up, x goes down on side B, and what hung between the two changes hands
const turn = (t, x, A, B) => {
  const n = copy(t), y = t[A][x], p = above(t, x);
  n[A][x] = t[B][y];
  n[B][y] = x;
  if (p < 0) n.root = y; else n[t.L[p] === x ? 'L' : 'R'][p] = y;
  return n;
};
// what the drawing wants to know about a tree. on: who hangs there, from left to right. lean: how many levels the
// left side is deeper than the right one
function pose(t) {
  const on = [];
  (function walk(i) {
    if (i < 0) return;
    walk(t.L[i]);
    on.push(i);
    walk(t.R[i]);
  })(t.root);
  return {
    ...t,
    on,
    above: all.map(i => above(t, i)),
    lean: all.map(i => height(t, t.L[i]) - height(t, t.R[i])),
    levels: 1 + height(t, t.root)
  };
}
// everybody a name meets on its way down
function ask(t, key) {
  const way = [];
  let i = t.root;
  while (i >= 0 && i !== key) { way.push(i); i = key < i ? t.L[i] : t.R[i]; }
  return i < 0 ? way : [...way, i];
}

// the whole story as a film: every scene leads from pose a to pose b
function film() {
  const F = [], at = [];
  let t = pose({ root: -1, L: Array(N).fill(-1), R: Array(N).fill(-1) }), start = 0;
  const scene = (kind, took, b, more) => {
    F.push({ kind, took, a: t, b, start, ...more });
    start += took;
    t = b;
  };
  for (const key of queue) {
    const met = ask(t, key), n = copy(t), last = met.at(-1), way = [...met, key];
    at.push(start);
    if (met.length) n[key < last ? 'L' : 'R'][last] = key; else n.root = key;
    scene('roll', 1.1, t, { key });
    scene('fall', .5 + .55 * way.length, { ...pose(n), lean: t.lean }, { key, way });
    scene('join', 1, pose(n), { key, way });
    // only the names it has met can have lost their balance: ask them from the bottom up
    const x = met.findLast(i => abs(t.lean[i]) > 1);
    if (x != null) {
      const [A, B] = t.lean[x] > 0 ? ['L', 'R'] : ['R', 'L'], y = t[A][x];
      scene('warn', .5, t, { x });
      // bent inwards: straighten it first
      if (t.lean[y] * t.lean[x] < 0) scene('turn', 1.2, pose(turn(t, y, B, A)), { x, down: y, up: t[B][y] });
      scene('turn', 1.4, pose(turn(t, x, A, B)), { x, down: x, up: t[A][x] });
    }
    scene('rest', .7, t);
  }
  return { F, at: [...at, start], end: start };
}

// the Moon in its rim, engraved once on a sheet of its own. The light comes from the upper left
function moon(k, X, Y, R, rim, fat) {
  const c = k.c;
  let n = 11;
  const rnd = () => (n = n * 16807 % 2147483647) / 2147483647,
    px = z => z[2] / 3474 * R;
  // a round thing on a ball is seen as an oval near the edge: its middle, how flat it is, how it leans, and where a
  // point beside its middle comes to lie
  const seat = ([north, east]) => {
    const x = cos(north * PI / 180) * sin(east * PI / 180),
      y = -sin(north * PI / 180),
      a = atan2(y, x),
      flat = max(.12, sqrt(1 - x * x - y * y)),
      C = cos(a),
      S = sin(a);
    return {
      x: X + x * R,
      y: Y + y * R,
      a,
      flat,
      to(u, v) {
        const p = (u * C + v * S) * flat, q = v * C - u * S;
        return [X + x * R + p * C - q * S, Y + y * R + p * S + q * C];
      }
    };
  };
  const pen = (width, colour = INK) => {
    c.lineWidth = width;
    c.strokeStyle = colour;
    c.stroke();
  };
  k.disc(X, Y, R + rim, LIGHT, 0);
  k.disc(X, Y, R, HERS, 0);
  c.save();
  c.beginPath();
  c.arc(X, Y, R, 0, TAU);
  c.clip();
  // the seas: a sea is a few pools that run into each other. One coast round all of them, and lines for the water
  const water = new Path2D(), coast = new Path2D();
  for (const z of SEAS) {
    const g = seat(z);
    for (let i = 0; i < 6; i++) {
      const r = px(z) * (i ? .36 + .3 * rnd() : .84),
        a = i * 1.26 + rnd(),
        [x, y] = g.to(...(i ? [cos(a) * px(z) * .66, sin(a) * px(z) * .66] : [0, 0]));
      for (const [path, more] of [[water, 0], [coast, 1.3 * fat]]) {
        path.moveTo(x + cos(g.a) * (r * g.flat + more), y + sin(g.a) * (r * g.flat + more));
        path.ellipse(x, y, r * g.flat + more, r + more, g.a, 0, TAU);
      }
    }
  }
  c.fillStyle = INK;
  c.fill(coast);
  c.fillStyle = HERS;
  c.fill(water);
  c.save();
  c.clip(water);
  c.beginPath();
  for (let y = -R, d = R * .0205; y < R; y += d) { c.moveTo(X - R, Y + y); c.lineTo(X + R, Y + y); }
  pen(.9 * fat, ink(.62));
  c.restore();
  const T = seat(CRATERS[0]);
  for (let i = 0; i < 26; i++) {  // the bright rays of Tycho
    const a = i * 2.4 + rnd() * .3, p = r => [T.x + cos(a) * r * R, T.y + sin(a) * r * R];
    k.taper([p(.036), p(.16 + .8 * rnd() ** 1.7)], R * (.008 + .007 * rnd()), .4, LIGHT);
  }
  const pits = [
    ...CRATERS,
    ...Array.from({ length: 170 }, () => [15 - 100 * rnd() ** 1.25, 150 * rnd() - 75, 14 + 34 * rnd() ** 2])
  ];  // the small ones are strewn by chance
  // every crater has a dark wall and a bright one
  const walls = [new Path2D(), new Path2D(), new Path2D(), new Path2D()];
  for (const z of pits) {
    const g = seat(z), r = px(z);
    walls[0].moveTo(...g.to(cos(-g.a) * r, sin(-g.a) * r));
    for (let i = 0; i <= 24; i++)
      walls[0][i ? 'lineTo' : 'moveTo'](...g.to(cos(i / 24 * TAU) * r, sin(i / 24 * TAU) * r));
    for (const [path, side, deep] of [[walls[1], -2.3, r > 3 ? .5 : .8], [walls[2], .84, r > 3 ? .34 : .6]]) {
      for (let i = 0; i <= 14; i++) {
        const b = side + mix(-1.5, 1.5, i / 14);
        path[i ? 'lineTo' : 'moveTo'](...g.to(cos(b) * r, sin(b) * r));
      }
      for (let i = 13; i > 0; i--) {
        const b = side + mix(-1.5, 1.5, i / 14), q = r * (1 - deep * cos((i / 14 - .5) * PI));
        path.lineTo(...g.to(cos(b) * q, sin(b) * q));
      }
      path.closePath();
    }
    if (r > 5) { walls[3].moveTo(g.x + r * .13, g.y); walls[3].arc(g.x, g.y, r * .13, 0, TAU); }
  }
  c.fillStyle = HERS;
  c.fill(walls[0]);
  c.fillStyle = LIGHT;
  c.fill(walls[2]);
  c.fillStyle = INK;
  c.fill(walls[1]);
  c.fill(walls[3]);
  c.lineWidth = 1 * fat;
  c.strokeStyle = INK;
  c.stroke(walls[0]);
  c.restore();
  // the rim: white, with a scale of two degrees and a divided edge
  const zone = 7 * fat;
  k.zebra(X, Y, R + rim - zone, R + rim, 36, { width: 0 });
  c.beginPath();
  for (let i = 0; i < 180; i++) {
    const a = i * PI / 90, l = R + (i % 5 ? 3 : 5) * fat;
    c.moveTo(X + cos(a) * R, Y + sin(a) * R);
    c.lineTo(X + cos(a) * l, Y + sin(a) * l);
  }
  pen(1 * fat);
  k.ring(X, Y, R, { width: 2.4 * fat });
  k.ring(X, Y, R + rim - zone, { width: 1.3 * fat });
  k.ring(X, Y, R + rim, { width: 1.8 * fat });
}

export default {
  ratio: 1.24,
  label: 'A mobile of fifteen star names in alphabetical order, hanging in front of an engraved Moon. New '
    + 'names come down one by one, and when one side hangs too deep, that part is hung anew until the mobile is '
    + 'level again.',
  hint: 'Tap for the next name, drag to turn back time, rest on a star to find it',
  start() {
    const f = film();
    return {
      ...f,
      clock: f.at[BEGIN] + .5,
      mark: 0,
      rush: null,
      ready: false,
      busy: 0,
      side: Array(N).fill(0),
      size: ''
    };
  },
  draw(k, s, o) {
    const c = k.c,
      { w, h, small, still, time: T } = o,
      u = w / 860,
      t = max(u, .6),
      big = clamp(w / 900, 1, 1.5),
      X = w / 2,
      fat = small ? .72 : 1,
      rim = small ? 11 : 19 * big,
      R = w * .389 - rim,
      Y = R + rim + 10 * u + 5,
      on = (z, r = R + rim * .4) => [X + sin(z) * r, Y - cos(z) * r],
      hook = on(0);
    const { F, at, end } = s, size = (small ? 13 : 14) * big, says = i => w < 490 ? NAMES[i][0] : NAMES[i];
    if (!s.ready) { s.ready = true; if (still) s.clock = end; }
    // where in the story are we: it plays, rests at the end, runs back to BEGIN and plays again
    const from = at[BEGIN],
      round = end + HOLD + BACK,
      past = x => x < round ? x : from + (x - from) % (round - from),
      told = x => x < end ? x : x < end + HOLD ? end : mix(end, from, soft((x - end - HOLD) / BACK));
    const count = S => {
      let i = 0;
      while (i < N - 1 && at[i + 1] <= S) i++;
      return i + clamp((S - at[i]) / (at[i + 1] - at[i]), 0, 1);
    };  // how many names have started by then
    const when = q => { const i = clamp(floor(q), 0, N - 1); return mix(at[i], at[i + 1], clamp(q - i, 0, 1)); };
    let S = told(past(s.clock + T - s.mark));
    const put = x => {
      s.clock = S = x;
      s.mark = T;
      s.rush = null;
    };
    if (s.rush) {
      const x = (T - s.rush.at) / 2;
      S = mix(s.rush.a, s.rush.b, soft(x));
      if (x >= 1) put(s.rush.b);
    }
    s.busy = o.drag[0] ? 9 : max(0, s.busy - 1);
    if (o.drag[0]) put(when(clamp(count(S) + o.drag[0] / (w * .06), 0, N)));
    else if (o.tap) {
      const to = floor(count(s.rush ? s.rush.b : S) + .02) + 1;
      s.rush = { a: S, b: at[to > N ? 1 : to] - .01, at: T };
      if (still) put(s.rush.b);
    }  // after the last name the mobile starts anew
    let f = F[0];
    for (const g of F) if (g.start <= S) f = g;
    const e = clamp((S - f.start) / f.took, 0, 1),
      { a, b, up, down } = f,
      hidden = f.kind === 'fall' ? f.key : -1,
      g = soft(f.kind === 'fall' ? e * 2 : e),
      sharp = c.getTransform().a;
    if (s.size !== `${w} ${h} ${sharp}`) {
      s.size = `${w} ${h} ${sharp}`;
      s.sheet = new OffscreenCanvas(Math.ceil(w * sharp), Math.ceil(h * sharp));
      const g = s.sheet.getContext('2d');
      g.scale(sharp, sharp);
      moon(kit(g), X, Y, R, rim, fat);
    }
    c.drawImage(s.sheet, 0, 0, w * sharp, h * sharp, 0, 0, w, h);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    // how the beams lean. After a name has joined, they swing for a moment
    const swing = f.kind === 'join' ? 1 - exp(-4.5 * e) * cos(9 * e) : g,
      leans = all.map(i => mix(a.lean[i], b.lean[i], swing)),
      tilt = i => .125 * atan(leans[i] * 1.1) + (still ? 0 : .012 * sin(T * .8 + i * 2.1));
    // where everything hangs in one pose: the alphabet runs from left to right, and every name hangs one step below
    // the beam that holds it
    const step = min(w * .17, (2 * R - 178 * u - 18) / (mix(max(a.levels, 3.7), max(b.levels, 3.7), g) - 1)),
      hang = p => {
        const n = p.on.length,
          r0 = p.on.indexOf(p.root),
          slot = min(w * .463 / max(r0, n - 1 - r0, 1), w * .1),
          x = [],
          P = [];
        p.on.forEach((i, r) => { x[i] = X + (r - r0) * slot; });
        (function put(i, y, d) {
          if (i < 0) return;
          const next = [p.L[i], p.R[i]], open = +(max(...next) >= 0);
          const [[xl, yl], [xr, yr]] = next.map((j, n) => {
            const z = j >= 0 ? x[j] : x[i] + (n - .5) * .9 * slot * open, q = z - x[i];
            return [z, y - q * tilt(i) + .17 * abs(q) / (1 + abs(q) / (260 * u))];
          });
          P[i] = { x: x[i], y, d, m: tilt(i), open, xl, yl, xr, yr };
          put(next[0], yl + step * .88, d + 1);
          put(next[1], yr + step * .88, d + 1);
        })(p.root, Y - R + 62 * u + 4, 0);
        return P;
      };
    const A = hang(a),
      B = a === b ? A : hang(b),
      P = all.map(i => {
        const p = A[i] || B[i], z = B[i] || A[i];
        if (!p || p === z) return p;
        const m = {};
        for (const key in p) m[key] = mix(p[key], z[key], g);
        return m;
      });
    if (up != null) {
      const q = P[down].x - P[up].x, bow = sign(q) * min(30 * u, abs(q) * .45) * sin(PI * g);
      P[up].x -= bow;
      P[down].x += bow;
    }  // the two that change places go around each other
    // the threads. While a part is hung anew, a name lets go of one beam and is taken by another
    const wrong = i => i === f.x ? soft((abs(leans[i]) - 1) * 1.4) * (f.kind === 'warn' ? soft(e * 2) : 1) : 0;
    const hung = all.filter(i => P[i] && i !== hidden).reverse(),
      hold = (p, i) => {
        const j = p.above[i];
        return j < 0 ? hook : p.L[j] === i ? [P[j].xl, P[j].yl] : [P[j].xr, P[j].yr];
      };
    // a clear space round what hangs has the colour of what lies behind it: blue on the Moon, white on the rim
    const inside = f => {
      c.save();
      c.beginPath();
      c.arc(X, Y, R - 1, 0, TAU);
      c.clip();
      f();
      c.restore();
    };
    const thread = (p, i, alpha) => {
      if (alpha > .02) {
        c.globalAlpha = alpha;
        k.line([hold(p, i), [P[i].x, P[i].y]], 4.4 * fat, LIGHT);
        inside(() => k.line([hold(p, i), [P[i].x, P[i].y]], 4.6 * fat, HERS));
        k.line([hold(p, i), [P[i].x, P[i].y]], 1.5 * fat);
        c.globalAlpha = 1;
      }
    };
    for (const i of hung)
      if (up == null || a.above[i] === b.above[i]) thread(b, i, 1);
      else { thread(a, i, 1 - soft(e * 2.4 - .5)); thread(b, i, soft(e * 2.4 - .9)); }
    for (const i of hung) {
      // the beam: a black crescent, thick where it is held and thin at both ends. The one that is out of balance is red
      const p = P[i],
        bad = wrong(i),
        wide = max(2.6, 6.4 - .8 * p.d) * t,
        ends = [[p.xl, p.yl], [p.xr, p.yr]],
        n = .7 * t,
        m = (wide + n) * .55;
      if (p.open < .02) continue;
      const beam = new Path2D();
      for (const [x, y] of ends) {
        const q = (x + p.x) / 2, z = p.y - (x - p.x) / 2 * p.m;
        beam.moveTo(p.x, p.y - wide);
        beam.quadraticCurveTo(q, z - m, x, y - n);
        beam.lineTo(x, y + n);
        beam.quadraticCurveTo(q, z + m, p.x, p.y + wide);
        beam.closePath();
      }
      c.lineWidth = 4 * fat;
      c.strokeStyle = LIGHT;
      c.stroke(beam);
      inside(() => { c.strokeStyle = HERS; c.stroke(beam); });
      c.fillStyle = INK;
      c.fill(beam);
      if (bad) {
        c.globalAlpha = bad;
        c.fillStyle = RED;
        c.fill(beam);
        c.globalAlpha = 1;
      }
      for (const [x, y] of ends) k.disc(x, y, 3 * t, LIGHT, 1.5 * fat);
      // the needle, and its scale from two on the left to two on the right, on a white plate
      const r = 36 * t, r1 = 24 * t, to = (n, r) => [p.x + sin(n * .24) * r, p.y + cos(n * .24) * r];
      c.globalAlpha = p.open;
      c.beginPath();
      c.arc(p.x, p.y, r, PI / 2 - .6, PI / 2 + .6);
      c.arc(p.x, p.y, r1, PI / 2 + .6, PI / 2 - .6, true);
      c.closePath();
      c.fillStyle = LIGHT;
      c.fill();
      c.lineWidth = 1.3 * fat;
      c.strokeStyle = INK;
      c.stroke();
      c.beginPath();
      for (let n = -2; n <= 2; n++) { c.moveTo(...to(n, r)); c.lineTo(...to(n, r - (n ? 5 : 8) * t)); }
      c.lineWidth = 1.1 * fat;
      c.stroke();
      k.taper([[p.x, p.y], to(leans[i], r + 1 * t)], 4.6 * t, 1.6, abs(leans[i]) > 1.4 ? RED : INK);
      c.globalAlpha = 1;
    }

    // a star with an edge, for what is light
    const glint = (x, y, h) => {
      k.star(x, y, h, LIGHT);
      c.lineWidth = 1.5 * fat;
      c.strokeStyle = INK;
      c.stroke();
    };
    // light runs down to a name: with the newest one on its way, to the one that is pointed at, and to a few in turn
    // while all is at rest
    const shine = (way, part, fade) => {
      const L = [hook], D = [0];
      way.forEach((i, n) => {
        const p = P[i];
        if (n) L.push(hold(b, i));
        L.push([p.x, p.y]);
        if (n === way.length - 1) return;
        const [x, y] = hold(b, way[n + 1]);
        for (const q of [.2, .4, .6, .8])
          // along the curve of the beam
          L.push([mix(p.x, x, q), (1 - q) ** 2 * p.y + 2 * q * (1 - q) * (p.y - (x - p.x) * p.m * .5) + q * q * y]);
      });
      L.forEach((p, i) => { if (i) D.push(D[i - 1] + hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1])); });
      const l = clamp(part, 0, 1) * D.at(-1);
      let i = 1;
      while (i < D.length - 1 && D[i] < l) i++;
      const m = (l - D[i - 1]) / (D[i] - D[i - 1] || 1),
        bead = [mix(L[i - 1][0], L[i][0], m), mix(L[i - 1][1], L[i][1], m)],
        G = [...L.slice(0, i), bead];
      if (fade > .05) {          // it goes out by getting thinner
        k.line(G, (6.4 * t + 1) * fade);
        k.line(G, (3.6 * t + .4) * fade, LIGHT);
        glint(...bead, (11 * t + 1) * fade);
      }
      return bead;
    };
    const away = i => hypot(P[i].x - o.pointer[0], P[i].y - o.pointer[1]),
      near = o.pointer && up == null && !s.busy && hung.length
        ? hung.reduce((i, j) => away(j) < away(i) ? j : i)
        : -1;
    const rest = past(s.clock + T - s.mark) - end,
      calm = still ? S >= end : !s.rush && rest > .8 && rest < HOLD - .2,
      inTurn = calm ? [8, 4, 10, 2][still ? 0 : floor((rest - .8) / 2.5) % 4] : -1,
      v = (rest - .8) / 2.5 % 1;
    const find = near >= 0 && away(near) < 34 * t + 12 ? near : inTurn,
      sure = find === near || still,
      bead = f.way && (hidden >= 0 || find < 0)
        ? shine(f.way, hidden < 0 ? 1 : soft(e) * .4 + e * .6, hidden < 0 ? 1 - soft(e * 1.3) : 1)
        : null;
    if (find >= 0) shine(ask(b, find), sure ? 1 : v * 1.8, sure ? 1 : 1 - soft(v * 6 - 5));
    k.disc(...hook, 12 * t, LIGHT, 2 * fat);
    k.star(...hook, 12 * t);
    // a star: the brighter the real one, the bigger the ball, and the cooler, the darker
    const ball = (x, y, i, more = 1) => {
      const r = (10 + (4 - BRIGHT[i]) * 1.2) * t * more, dark = SHADE[COLOUR[i]], a = .85, v = 1 - 2 * dark;
      k.disc(x, y, r, LIGHT, 4.4 * fat, hypot(x - X, y - Y) < R - r ? HERS : LIGHT);
      k.dot(x, y, r, LIGHT);
      if (dark) {
        c.beginPath();
        c.arc(x, y, r, a - PI / 2, a + PI / 2);
        c.ellipse(x, y, r, r * abs(v), a - PI / 2, v < 0 ? -PI : PI, 0, v >= 0);
        c.fillStyle = INK;
        c.fill();
      }
      k.ring(x, y, r, { width: 1.8 * fat });
      return r;
    };
    // those who wait on the rim, and the one that rolls up to the star. A letter steps back when a hanging name
    // comes near
    const first = floor(count(S)) + (f.kind !== 'roll'), roll = f.kind === 'roll' ? soft(e) : 0;
    for (let n = first; n < N; n++) {
      const lead = roll && n === first,
        z = lead ? mix(3.5, TAU, roll) : 3.5 - (n - first - roll) * .21,
        [x, y] = on(z, R - 13 * t - 3),
        room = min(99, ...hung.map(i => hypot(P[i].x - x, P[i].y + 12 * t + size - y)));
      ball(...on(z), queue[n], .8);
      if (!lead) {
        c.globalAlpha = soft((room - 14 * big) / 6);
        k.text(NAMES[queue[n]][0], x, y, { size: 13 * big, weight: 600, align: 'center', halo: HERS });
        c.globalAlpha = 1;
      }
    }
    // those who hang. A name stands below its ball; as soon as something hangs from it, above its beam: on the right
    // or, if it covers less there, on the left
    c.font = letters(size, 600);
    c.textBaseline = 'middle';
    const long = NAMES.map((_, i) => c.measureText(says(i)).width), labels = [], taken = [], high = [];
    for (const i of hung) {
      const p = P[i], bad = wrong(i);
      const r = ball(p.x, p.y, i);
      if (bad) {
        c.globalAlpha = bad;
        k.ring(p.x, p.y, r + 4 * t, { width: 5 * t, colour: LIGHT });
        k.ring(p.x, p.y, r + 4 * t, { width: 2.6 * t, colour: RED });
        c.globalAlpha = 1;
      }
      const x = clamp(p.x - long[i] / 2, 2, w - long[i] - 2), y = p.y + r + size * .95;
      high[i] = p.y - r - size * .55;
      labels.push([i, x, y, soft(1 - 2 * p.open)]);
      taken.push([p.x - r - 3, p.y, 2 * r + 6, i, .5]);
      if (p.open < .5) taken.push([x, y, long[i], i, 1]);
    }
    for (const i of hung)
      if (P[i].open >= .5) {
        const p = P[i],
          y = high[i],
          right = p.x + 9 * t,
          left = p.x - 9 * t - long[i],
          pace = o.dt * 5 || 1,
          shown = soft(2 * p.open - 1);
        const covers = (x, room) => x < 1 || x + long[i] > w - 1
          ? 1e3
          : taken.reduce(
            (n, [a, b, l, j, z]) =>
              j === i || abs(b - y) > size * 1.2 ? n : n + z * max(0, min(a + l, x + long[i]) - max(a, x) + room),
            0
          );
        const to = +(covers(right, s.side[i] > .5 ? 12 : 4) > covers(left, 4)),
          q = s.side[i] += clamp(to - s.side[i], -pace, pace);
        taken.push([to ? left : right, y, long[i], i, 1]);
        labels.push([i, right, y, shown * soft(1 - 2 * q)], [i, left, y, shown * soft(2 * q - 1)]);
      }
    let guest;
    if (hidden >= 0) {
      const r = ball(...bead, hidden),
        l = long[hidden],
        v = max(soft(e * 8 - 7), soft((15 * t + l + 9 - bead[0]) / 12));
      labels.push(
        guest = [hidden, max(2, bead[0] - mix(15 * t + l, l / 2, v)), bead[1] + mix(20 * t, r + size * .95, v), 1]
      );
    }
    // the name that comes down walks at the side of its ball, and those it passes step back
    for (const [i, x, y, alpha] of labels) {
      const gap = guest && i !== hidden
        ? hypot(max(x - guest[1] - long[hidden], guest[1] - x - long[i], 0), max(abs(y - guest[2]) - size * .8, 0))
        : 99;
      c.globalAlpha = alpha * soft(gap / 8 - .1);
      if (c.globalAlpha < .02) continue;
      c.lineWidth = size * (small ? .7 : .4);
      c.strokeStyle = [x, x + long[i]].some(q => hypot(q - X, y - Y) > R) ? AIR : HERS;
      c.strokeText(says(i), x, y);
      c.fillStyle = INK;
      c.fillText(says(i), x, y);
    }
    c.globalAlpha = 1;

    // in the corners: how many names there are, and how many questions it takes to find one
    const levels = Math.round(up != null ? mix(a.levels, b.levels, g) : hidden >= 0 ? a.levels : b.levels),
      [left, right] = sides(w, small),
      note = { size, colour: SOFT, halo: small },                      // on a phone it touches the rim
      number = { size: small ? 21 : 27 * big, face: FACE, halo: false },
      y1 = small ? 12 : 17 * big,
      y2 = small ? 31 : 42 * big;
    k.text(String(b.on.length - (hidden >= 0)), left, y1, number);
    k.text('names', left, y2, note);
    k.text(String(find >= 0 ? ask(b, find).length : levels), right, y1, { ...number, align: 'right' });
    const lead = w < 400 ? '' : 'questions ';                    // the smallest screens have room for one word there
    k.text(find >= 0 ? `${lead}to find ${says(find)}` : lead ? 'questions at most' : 'questions', right, y2, {
      ...note,
      align: 'right'
    });
  }
};
