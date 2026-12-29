/* A mobile of star names that keeps itself level: a search tree that balances itself (an AVL tree, really computed
   below). The names wait as balls on the brass ring. One after the other rolls up to the star at the top, comes down
   the thread and asks its way: earlier in the alphabet goes left, later goes right, until a place is free. The needle
   under each beam shows how many levels one side hangs deeper than the other. One is allowed. At two it turns red,
   and that part is hung anew: the deep side comes up, the other goes down, and the alphabet still runs from left to
   right. The Moon behind it is the real one. To change it: NAMES must be in alphabetical order; BRIGHT and COLOUR are
   the magnitude and the colour of the real stars (white, blue, gold, orange, red). ORDER is the order of arrival by
   first letter, BEGIN how many hang there at the start; HOLD and BACK are the seconds for which the end stays and
   then runs back. */
import { INK, SOFT, BRASS, RED, PI, TAU, FACE, kit, clamp, mix, sides, smooth } from './kit.js';

const NAMES = ('Altair Bellatrix Capella Deneb Electra Fomalhaut Hadar Izar Mira Nunki Polaris Rigel Sirius '
  + 'Tarazed Vega').split(' ');
const BRIGHT = [.8, 1.6, .1, 1.3, 3.7, 1.2, .6, 2.4, 3, 2, 2, .1, -1.5, 2.7, 0],
  COLOUR = 'wbgwbwborbgbwow',
  ORDER = 'TSIERPDVANCHBFM',
  BEGIN = 8,
  HOLD = 11,
  BACK = 7;
const TINT = {
  w: ['#b4c5e4', '#5f76aa'],
  b: ['#6484d6', '#1d2f70'],
  g: ['#e3bf74', '#8a6226'],
  o: ['#d99a58', '#7d4620'],
  r: ['#d2604a', '#701d17']
};
const METAL = [
    [0, '#fffcf3'], [.12, '#dcc18c'], [.27, '#b48d50'], [.42, '#efdfba'], [.55, '#fffcf3'], [.7, '#c49e5e'],
    [.86, '#ecd9b0'], [1, '#fffcf3']
  ],
  LIGHT = '255,200,100',
  GOLD = '#7d5e28';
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
  soft = x => smooth(0, 1, x),
  stops = (g, list) => {
    for (const [q, v] of list) g.addColorStop(q, v);
    return g;
  };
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

// the Moon in its brass ring, painted once on a sheet of its own. The light comes from the upper left
function moon(k, X, Y, R, rail) {
  const c = k.c;
  let n = 11;
  const rnd = () => (n = n * 16807 % 2147483647) / 2147483647,
    at = ([north, east]) => [cos(north * PI / 180) * sin(east * PI / 180), -sin(north * PI / 180)],
    px = z => z[2] / 3474 * R;
  const ground = z => {
    const [x, y] = at(z), a = atan2(y, x);
    c.translate(X + x * R, Y + y * R);
    c.rotate(a);
    c.scale(sqrt(1 - x * x - y * y), 1);
    c.rotate(-a);
  };  // near the edge of a ball everything looks flat
  k.dot(
    X,
    Y,
    R,
    stops(c.createRadialGradient(X - R * .2, Y - R * .35, R * .1, X, Y, R), [
      [0, '#fff'],
      [.6, '#f1f5fb'],
      [1, '#cbd8ec']
    ])
  );
  c.save();
  c.clip();
  for (const z of SEAS)
    for (let i = 0; i < 6; i++) {  // a sea is a few pools that run into each other
      const r = px(z) * (i ? .5 + .4 * rnd() : 1.08),
        a = i * 1.26 + rnd(),
        d = i && px(z) * .68,
        blue = i ? .075 : .13;
      c.save();
      ground(z);
      c.translate(cos(a) * d, sin(a) * d);
      c.fillStyle = stops(
        c.createRadialGradient(0, 0, 0, 0, 0, r),
        [[0, blue], [.7, blue * .8], [1, 0]].map(([q, v]) => [q, `rgba(98,130,202,${v})`])
      );
      c.fillRect(-r, -r, 2 * r, 2 * r);
      c.restore();
    }
  const [x, y] = at(CRATERS[0]).map((v, i) => [X, Y][i] + v * R);
  for (let i = 0; i < 22; i++) {  // the bright rays of Tycho
    const a = i * 2.4 + rnd() * .3, p = r => [x + cos(a) * r * R, y + sin(a) * r * R];
    k.taper([p(.032), p(.2 + .9 * rnd() ** 1.6)], R * (.006 + .008 * rnd()), .3, 'rgba(255,255,255,.5)');
  }
  const pits = [
    ...CRATERS,
    ...Array.from({ length: 150 }, () => [15 - 100 * rnd() ** 1.25, 150 * rnd() - 75, 14 + 34 * rnd() ** 2])
  ];  // the small ones are strewn by chance
  // every crater has a dark wall and a bright one
  for (const [side, deep, colour] of [[-2.3, .42, 'rgba(56,80,150,.27)'], [.84, .24, 'rgba(255,255,255,.9)']]) {
    c.beginPath();
    for (const z of pits) {
      const r = px(z), p = (a, q) => [cos(a) * r * q, sin(a) * r * q];
      c.save();
      ground(z);
      c.moveTo(...p(side - 1.4, 1));
      c.arc(0, 0, r, side - 1.4, side + 1.4);
      c.quadraticCurveTo(...p(side, 1.83 - 2 * deep), ...p(side - 1.4, 1));
      c.restore();
    }
    c.fillStyle = colour;
    c.fill();
  }
  c.restore();
  c.beginPath();
  for (let i = 0; i < 22; i++) {
    const r = R * (.975 - i * .0165), l = 1.25 - i * .05;
    c.moveTo(X + cos(.85 - l) * r, Y + sin(.85 - l) * r);
    c.arc(X, Y, r, .85 - l, .85 + l);
  }
  c.lineWidth = .55;
  c.strokeStyle = 'rgba(43,72,150,.22)';
  c.stroke();
  k.ring(X, Y, R, { width: rail, colour: stops(c.createConicGradient(.6, X, Y), METAL) });
  for (const q of [-.5, .5]) k.ring(X, Y, R + rail * q, { width: .8, colour: '#8a6a30' });
}

export default {
  ratio: 1.24,
  label: 'A mobile of fifteen star names in alphabetical order, hanging in front of the Moon in a brass ring. New '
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
      R = w * .372,
      Y = R + 20 * u + 4,
      on = (z, r = R) => [X + sin(z) * r, Y - cos(z) * r],
      hook = on(0);
    const { F, at, end } = s, size = (small ? 12 : 13) * big, says = i => w < 490 ? NAMES[i][0] : NAMES[i];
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
      moon(kit(g), X, Y, R, 6.5 * t);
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
    const hung = all.filter(i => P[i] && i !== hidden).reverse(),
      hold = (p, i) => {
        const j = p.above[i];
        return j < 0 ? hook : p.L[j] === i ? [P[j].xl, P[j].yl] : [P[j].xr, P[j].yr];
      };
    const thread = (p, i, alpha) => {
      if (alpha > .02) {
        c.globalAlpha = alpha;
        k.line([hold(p, i), [P[i].x, P[i].y]], .9);
        c.globalAlpha = 1;
      }
    };
    for (const i of hung)
      if (up == null || a.above[i] === b.above[i]) thread(b, i, 1);
      else { thread(a, i, 1 - soft(e * 2.4 - .5)); thread(b, i, soft(e * 2.4 - .9)); }
    for (const i of hung) {
      // the beam: a crescent of brass, thick where it is held and thin at both ends
      const p = P[i],
        wide = (4.3 - .65 * p.d) * t,
        ends = [[p.xl, p.yl], [p.xr, p.yr]],
        n = .45 * t,
        m = (wide + n) * .55;
      if (p.open < .02) continue;
      c.beginPath();
      for (const [x, y] of ends) {
        const q = (x + p.x) / 2, z = p.y - (x - p.x) / 2 * p.m;
        c.moveTo(p.x, p.y - wide);
        c.quadraticCurveTo(q, z - m, x, y - n);
        c.lineTo(x, y + n);
        c.quadraticCurveTo(q, z + m, p.x, p.y + wide);
        c.closePath();
      }
      c.fillStyle = stops(c.createLinearGradient(p.xl, 0, p.xr + .01, 0), METAL);
      c.fill();
      c.lineWidth = .8;
      c.strokeStyle = GOLD;
      c.stroke();
      for (const [x, y] of ends) {
        k.dot(x, y, 2.5 * t, '#fffdf4');
        k.ring(x, y, 2.5 * t, { width: .9, colour: GOLD });
      }
      // the needle, and its scale from two on the left to two on the right
      const r = 31 * t, to = (n, r) => [p.x + sin(n * .24) * r, p.y + cos(n * .24) * r];
      c.globalAlpha = p.open;
      k.ring(p.x, p.y, r, { from: PI / 2 - .54, to: PI / 2 + .54, width: .7, colour: SOFT });
      c.beginPath();
      for (let n = -2; n <= 2; n++) { c.moveTo(...to(n, r)); c.lineTo(...to(n, r + (n ? 4 : 6) * t)); }
      c.lineWidth = .8;
      c.strokeStyle = INK;
      c.stroke();
      k.taper([[p.x, p.y], to(leans[i], r + 3 * t)], 2.4 * t, .5, abs(leans[i]) > 1.4 ? RED : GOLD);
      c.globalAlpha = 1;
    }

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
      c.globalAlpha = fade;
      for (const [q, colour] of [[14, `rgba(${LIGHT},.16)`], [7, `rgba(${LIGHT},.42)`], [3, '#ffe9b8'], [1.3, BRASS]])
        k.line(G, q * t, colour);
      k.glow(...bead, 34 * t, LIGHT, .9);
      c.globalAlpha = 1;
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
    k.glow(...hook, min(34 * t, hook[1] + 3), LIGHT, .8);
    k.star(...hook, 17 * t, BRASS);
    // a star: the brighter the real one, the bigger the ball
    const ball = (x, y, i) => {
      const r = (7.4 + (4 - BRIGHT[i]) * .95) * t, [m, d] = TINT[COLOUR[i]];
      k.dot(
        x,
        y,
        r,
        stops(c.createRadialGradient(x - r * .36, y - r * .44, r * .05, x, y, r * 1.04), [
          [0, '#fff'], [.13, '#fff'], [.6, m], [1, d]
        ])
      );
      c.beginPath();
      for (const [q, l] of [[.86, .9], [.7, 1.05], [.54, 1.25]]) {
        c.moveTo(x + cos(.75 - l) * r * q, y + sin(.75 - l) * r * q);
        c.arc(x, y, r * q, .75 - l, .75 + l);
      }
      c.lineWidth = .6;
      c.strokeStyle = 'rgba(16,22,58,.4)';
      c.stroke();
      k.ring(x, y, r, { width: .7, colour: d });
      return r;
    };
    // those who wait on the ring, and the one that rolls up to the star. A letter steps back when a hanging name
    // comes near
    const first = floor(count(S)) + (f.kind !== 'roll'), roll = f.kind === 'roll' ? soft(e) : 0;
    for (let n = first; n < N; n++) {
      const lead = roll && n === first,
        z = lead ? mix(3.5, TAU, roll) : 3.5 - (n - first - roll) * .21,
        [x, y] = on(z, R - 20 * t),
        room = min(99, ...hung.map(i => hypot(P[i].x - x, P[i].y + 12 * t + size - y)));
      ball(...on(z), queue[n]);
      if (!lead) {
        c.globalAlpha = soft((room - 14 * big) / 6);
        k.text(NAMES[queue[n]][0], x, y, { size: 12 * big, colour: SOFT, align: 'center', halo: false });
        c.globalAlpha = 1;
      }
    }
    // those who hang. A name stands below its ball; as soon as something hangs from it, above its beam: on the right
    // or, if it covers less there, on the left
    c.font = `600 ${size}px ${FACE}`;
    c.textBaseline = 'middle';
    const long = NAMES.map((_, i) => c.measureText(says(i)).width), labels = [], taken = [], high = [];
    for (const i of hung) {
      const p = P[i], bad = i === f.x ? soft((abs(leans[i]) - 1) * 1.4) * (f.kind === 'warn' ? soft(e * 2) : 1) : 0;
      if (bad) k.glow(p.x, p.y, 42 * t, '255,110,80', .55 * bad);
      const r = ball(p.x, p.y, i);
      if (bad) k.ring(p.x, p.y, r + 5 * t, { width: 1, colour: `rgba(200,36,43,${bad})` });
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
      c.lineWidth = size * .36;
      c.strokeStyle = 'rgba(236,242,251,.8)';
      c.strokeText(says(i), x, y);
      c.fillStyle = i === find || i === hidden ? GOLD : INK;
      c.fillText(says(i), x, y);
    }
    c.globalAlpha = 1;

    // in the corners: how many names there are, and how many questions it takes to find one
    const levels = Math.round(up != null ? mix(a.levels, b.levels, g) : hidden >= 0 ? a.levels : b.levels),
      [left, right] = sides(w, small),
      note = { size, colour: SOFT, halo: false },
      number = { size: small ? 20 : 30 * big, weight: 300, halo: false },
      y1 = small ? 9 : 12 * big,
      y2 = small ? 26 : 38 * big;
    k.text('names', left, y1, note);
    k.text(String(b.on.length - (hidden >= 0)), left, y2, number);
    k.text(find >= 0 ? `questions ${small ? 'for' : 'to find'} ${says(find)}` : 'questions at most', right, y1, {
      ...note,
      align: 'right'
    });
    k.text(String(find >= 0 ? ask(b, find).length : levels), right, y2, {
      ...number,
      align: 'right',
      colour: find < 0 && levels > 4 ? RED : INK
    });
  }
};
