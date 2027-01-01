/* A star chart on which light looks for the quickest way to every star.
   The stars are scattered by a seeded generator and joined to their near neighbours. From the red star Dijkstra's
   algorithm really runs: of all stars that have heard of the light, the one with the earliest arrival comes next, and
   passes it on. The ink that follows the light is the tree of quickest ways; a line is as strong as the number of
   stars that get their light through it.
   Off the lines light is slower: every star that is reached sends out a ring, and the edge of all rings together is
   the shore you see. The round of the sky is white, and what the light has reached is blue. One line is left behind
   in the blue every hour, every sixth is white. The rim is the clock, 24 hours round, one field for every hour,
   with a stroke for every star at the moment it was reached. Red is where the light comes from, and the one way that
   is being shown.
   To change it: STARS and SEED make the sky, PACE is how many hours pass in a second, ROUND how many seconds the
   light stays with one star, SLOW how much slower light is off the lines (below 1.61 it would sometimes overtake the
   light on them), WIPE how many seconds it takes to clear the sky for a new start. */
import { clamp, ink, mix, sides, smooth, FACE, HERS, INK, LIGHT, RED, SOFT, PI, TAU } from './kit.js';

const STARS = 78, SEED = 11, PACE = 2.1, ROUND = 22, SLOW = 1.65, WIPE = 1.3;
const { cos, sin, hypot, min, max, floor, exp, atan2, acos } = Math, soft = x => smooth(0, 1, x);
const part = (a, b, from, to) => [
  [mix(a[0], b[0], from), mix(a[1], b[1], from)],
  [mix(a[0], b[0], to), mix(a[1], b[1], to)]
];
function chance(n) {
  return () => {
    n = n + 0x6D2B79F5 | 0;
    let t = Math.imul(n ^ n >>> 15, 1 | n);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function sky() {
  const rnd = chance(SEED), P = [], roads = [], near = [], dust = [], gap = (a, b) => hypot(a[0] - b[0], a[1] - b[1]);
  const spot = edge => {
    const a = rnd() * TAU, r = edge * Math.sqrt(rnd());
    return [r * cos(a), r * sin(a)];
  };
  // each new star is the loneliest of a few tries: scattered, but never on top of each other
  while (P.length < STARS) {
    let best, most = -1;
    for (let i = 0; i < 5; i++) {
      const p = spot(.9), d = min(9, ...P.map(q => gap(p, q)));
      if (d > most) { most = d; best = p; }
    }
    P.push(best);
    near.push([]);
  }
  // two stars are joined when no third star lies in the circle between them
  P.forEach((p, i) => {
    for (let j = i + 1; j < STARS; j++) {
      const q = P[j], d = gap(p, q);
      if (!P.some((r, n) => n !== i && n !== j && gap(p, r) ** 2 + gap(q, r) ** 2 < d * d)) roads.push([i, j, d]);
    }
  });
  roads.forEach(([i, j, d]) => { near[i].push([j, d]); near[j].push([i, d]); });
  while (dust.length < 1500) {
    const [x, y] = spot(1), z = (hypot(x + .55, y - 1.25) - 1.36) / (.12 + .05 * sin(x * 5));
    if (rnd() < .035 + exp(-z * z)) dust.push([x, y, .3 + rnd() ** 5 * .7]);
  }  // a milky way
  return {
    P,
    roads,
    near,
    dust,
    mag: P.map((_, i) => i % 13 === 0 ? 13 : i % 5 === 0 ? 8 : rnd() < .4 ? 2.2 : 1.4),
    way: P.map(p => P.map(q => [gap(p, q), atan2(q[1] - p[1], q[0] - p[0])]))
  };
}

// Dijkstra's algorithm. The stars that wait stand in a plain list, which is quick enough for so few
function run(near, from) {
  const at = Array(STARS).fill(Infinity),
    via = Array(STARS).fill(-1),
    load = Array(STARS).fill(1),
    order = [],
    wait = new Set(at.keys());
  at[from] = 0;
  while (wait.size) {
    let u = -1;
    for (const v of wait) if (u < 0 || at[v] < at[u]) u = v;
    wait.delete(u);
    order.push(u);
    for (const [v, d] of near[u]) if (at[u] + d < at[v]) { at[v] = at[u] + d; via[v] = u; }
  }
  for (let i = STARS - 1; i > 0; i--) load[via[order[i]]] += load[order[i]];
  return { from, at, via, load, order, end: at[order[STARS - 1]], gone: Array(STARS).fill(Infinity) };
}

// the coast at one moment: of every ring only the part that lies in no other ring, as [star, radius, from, to]. gone:
// since when a ring is covered for good
function coast(s, r, t) {
  const L = [], pace = SLOW * s.hours, m = r.order.filter(i => r.at[i] < t);
  for (const i of m) {
    if (r.gone[i] <= t) continue;
    const a = (t - r.at[i]) / pace, cut = [], before = L.length;
    let e = 0;
    for (const j of m) {
      if (j === i) continue;
      const b = (t - r.at[j]) / pace, [d, turn] = s.way[i][j];
      if (d >= a + b) continue;  // no ring is ever inside a single other one: nobody is overtaken
      const z = acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), f = (turn - z + TAU) % TAU;
      if (f + 2 * z > TAU) cut.push([f, TAU], [0, f + 2 * z - TAU]); else cut.push([f, f + 2 * z]);
    }
    cut.push([TAU, TAU]);
    cut.sort((x, y) => x[0] - y[0]);
    for (const [f, g] of cut) { if (f > e) L.push([i, a, e, f]); e = max(e, g); }
    if (L.length === before) r.gone[i] = t;
  }
  return L;
}

// the moment at which there is light in the last corner of the dish
const filled = (s, r) => max(
  ...Array.from(
    { length: 126 },
    (_, i) => min(...s.P.map(([x, y], j) => r.at[j] + SLOW * s.hours * hypot(x - cos(i * .05), y - sin(i * .05))))
  )
);

export default {
  ratio: 1.14,
  label: 'A round star chart with a clock of 24 hours as its rim. Light spreads from one star along thin lines to all '
    + 'the others, and the quickest way to each of them stays drawn in ink.',
  hint: 'Tap a star to start there, rest on one to see the way',
  start() {
    const map = sky(), all = map.P.map((_, i) => run(map.near, i)), hours = 23.4 / max(...all.map(r => r.end));
    map.roads.forEach(r => { r[2] *= hours; });
    map.near.forEach(n => n.forEach(r => { r[1] *= hours; }));
    for (const r of all) { r.at = r.at.map(d => d * hours); r.end *= hours; }
    const far = all.map(r => r.from).sort((a, b) => all[b].end - all[a].end),
      tour = [2, 30, 9, 52, 17, 41, 5, 64].map(i => far[i % STARS]);
    return {
      ...map, all, hours, tour, n: 0, since: 0, from: tour[0], old: null, hand: null, goal: -1, seen: -99, pull: 0,
      quick: false, size: '', lines: 0
    };
  },
  draw(k, s, o) {
    const c = k.c,
      { w, h, small } = o,
      size = small ? 13 : max(13.5, w * .0195),
      fat = small ? .72 : 1,
      zone = small ? 4.5 : 7,
      edge = min(w, h) / 2 - 2,
      band = small ? 21 : max(26, edge * .1),
      R = edge - band,
      X = w / 2,
      Y = h / 2,
      u = clamp(R / 350, .6, 1.5);
    const far = R / s.hours,
      P = s.P.map(([x, y]) => [X + x * R, Y + y * R]),
      sharp = c.getTransform().a,
      turn = t => t / 24 * TAU - PI / 2;
    const spoke = (p, a, r, q) => {
        p.moveTo(X + cos(a) * r, Y + sin(a) * r);
        p.lineTo(X + cos(a) * q, Y + sin(a) * q);
      },
      pen = (g, path, width, colour) => {
        g.lineWidth = width;
        g.strokeStyle = colour;
        g.stroke(path);
      };
    const inside = g => {
      g.beginPath();
      g.arc(X, Y, R, 0, TAU);
      g.clip();
    };
    const clear = g => { // an empty sheet, on which only the round of the sky can be drawn
      g.restore();
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w * sharp + 1, h * sharp + 1);
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      inside(g);
    };
    // what never changes is drawn once: the net of the sky, dust, all roads. It lies on the white and on the blue
    if (s.size !== `${w} ${h} ${sharp}`) {
      s.size = `${w} ${h} ${sharp}`;
      s.lines = 0;
      s.old = null;
      s.sheets = [0, 1, 2].map(() => new OffscreenCanvas(Math.ceil(w * sharp), Math.ceil(h * sharp)).getContext(
        '2d'
      ));
      const g = s.sheets[2],
        net = new Path2D(),
        dust = new Path2D(),
        roads = new Path2D(),
        lean = 50 * PI / 180,
        S = sin(lean),
        C = cos(lean);
      clear(g);
      for (let a = -60; a < 80; a += 15) {
        const q = a * PI / 180, r = cos(q) / (S + sin(q)) * R;
        net.moveTo(X + Math.abs(r), Y - C / (S + sin(q)) * R);
        net.arc(X, Y - C / (S + sin(q)) * R, Math.abs(r), 0, TAU);
      }  // circles around the pole of the sky
      for (let i = 1; i < 12; i++) {
        const x = R / C / Math.tan(i * PI / 12), r = hypot(x, R / C), y = Y + R * S / C;
        net.moveTo(X + x + r, y);
        net.arc(X + x, y, r, 0, TAU);
      }
      net.moveTo(X, Y - R);
      net.lineTo(X, Y + R);  // and lines through it
      for (const [x, y, r] of s.dust) {
        const q = r * (small ? .62 : .86);
        dust.moveTo(X + x * R + q, Y + y * R);
        dust.arc(X + x * R, Y + y * R, q, 0, TAU);
      }
      for (const [i, j, d] of s.roads) {
        const q = 5.5 * u / (d * far);
        if (q < .5) {
          const [a, b] = part(P[i], P[j], q, 1 - q);
          roads.moveTo(...a);
          roads.lineTo(...b);
        }
      }
      pen(g, net, .8 * fat, ink(.2));
      g.fillStyle = INK;
      g.fill(dust);
      pen(g, roads, 1 * fat, ink(.62));
      clear(s.sheets[0]);
    }
    const lightOf = () => o.still || s.quick ? 99 : (o.time - s.since) * PACE;
    const begin = (i, quick) => { // a new start gets the sheet of the one before last
      s.sheets.unshift(...s.sheets.splice(1, 1));
      clear(s.sheets[0]);
      s.old = quick ? null : { from: s.from, at: o.time, light: lightOf() };
      Object.assign(s, { from: i, since: o.time, quick, lines: 0, goal: -1 });
    };
    // whoever taps a star starts there, whoever drags carries the start along, whoever points asks for the way
    const nearest = ([x, y]) => {
        let b = 0, m = 1e9;
        P.forEach((p, i) => {
          const d = hypot(p[0] - x, p[1] - y);
          if (d < m) { m = d; b = i; }
        });
        return b;
      },
      pull = hypot(...o.drag);
    s.pull = pull ? s.pull + pull : s.pull * .9;
    if (pull && s.pull > 7) { // a finger is never quite still
      const [a, b] = s.hand || P[s.from],
        r = o.pointer || [clamp(a + o.drag[0], X - R, X + R), clamp(b + o.drag[1], Y - R, Y + R)],
        i = nearest(r);
      s.hand = o.pointer ? null : r;
      s.goal = -1;
      s.seen = o.time;
      if (i !== s.from) begin(i, true);
    } else if (o.tap && o.pointer) {
      begin(nearest(o.pointer), !!o.still);
      s.seen = o.time;
      s.hand = null;
    } else if (o.pointer && hypot(o.pointer[0] - X, o.pointer[1] - Y) < edge) {
      const i = nearest(o.pointer);
      s.goal = i === s.from ? -1 : i;
      s.seen = o.time;
    } else if (o.time - s.seen > 5) s.goal = -1;
    while (o.time - s.since >= ROUND && o.time - s.seen > 5) {
      const t = max(s.since + ROUND, o.time - ROUND + .001);
      begin(s.tour[++s.n % s.tour.length], false);
      s.since = t;
      s.old.at = t;
    }
    const T = o.time - s.since,
      way = s.all[s.from],
      whole = r => r.full ??= filled(s, r),
      full = whole(way),
      { at, via, order } = way,
      light = lightOf(),
      open = light < full,
      done = light >= way.end,
      rest = s.quick ? T - .6 : T - way.end / PACE,
      [sx, sy] = P[s.from];
    const rings = (r, t) => {
      const p = new Path2D();
      for (const i of r.order)
        if (r.at[i] < t) {
          const q = (t - r.at[i]) / SLOW * far;
          p.moveTo(P[i][0] + q, P[i][1]);
          p.arc(...P[i], q, 0, TAU);
        }
      return p;
    };
    const arcs = L => {
      const p = new Path2D();
      for (const [i, r, a, b] of L) {
        p.moveTo(P[i][0] + r * R * cos(a), P[i][1] + r * R * sin(a));
        p.arc(...P[i], r * R, a, b);
      }
      return p;
    };

    // the sky, white, and blue as far as the light has come. The print of the start before is wiped off from the new
    // star outwards
    const [now, last, net] = s.sheets,
      lay = g => c.drawImage(g.canvas, 0, 0, w * sharp, h * sharp, 0, 0, w, h),
      sea = (r, t) => {
        c.fillStyle = HERS;
        if (t >= whole(r)) { c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill(); } else c.fill(rings(r, t));
      },
      gone = s.old ? soft((o.time - s.old.at) / WIPE) : 1,
      before = gone < 1 && s.old,
      wiped = gone * 2.02 * R,
      outside = draw => {
        c.save();
        c.beginPath();
        c.rect(0, 0, w, h);
        c.arc(sx, sy, wiped, 0, TAU, true);
        c.clip();
        draw();
        c.restore();
      };
    let work = s.quick && o.dt ? 5 : 99;
    while (s.lines + 1 <= min(light, full) && work--) {
      const t = ++s.lines;
      pen(now, arcs(coast(s, way, t)), (t % 6 ? .9 : 2) * fat, t % 6 ? ink(.6) : LIGHT);
    }
    c.lineCap = c.lineJoin = 'round';
    k.disc(X, Y, R, LIGHT, 0);
    c.save();
    inside(c);
    if (before) outside(() => sea(s.all[before.from], before.light));
    sea(way, light);
    lay(net);
    if (before) outside(() => lay(last));
    lay(now);
    if (open && light > 0) { // the newest shore, with two white lines in the shallow water behind it
      for (const [back, width] of small ? [[.3, 1]] : [[.5, 1.1], [.24, 1.5]])
        if (light > back) pen(c, arcs(coast(s, way, light - back)), width, LIGHT);
      pen(c, arcs(coast(s, way, light)), 2.4 * fat, INK);
    }
    if (before) k.ring(sx, sy, wiped, { width: 1.6 * fat });
    c.restore();

    // the tree of quickest ways, inked as far as the light has come. f: how wide a stroke is where it starts, g where
    // it ends
    const stroke = ([ax, ay], [bx, by], f, g) => {
      const l = hypot(bx - ax, by - ay) || 1, x = -(by - ay) / l / 2, y = (bx - ax) / l / 2;
      c.moveTo(ax + x * f, ay + y * f);
      c.lineTo(bx + x * g, by + y * g);
      c.lineTo(bx - x * g, by - y * g);
      c.lineTo(ax - x * f, ay - y * f);
      c.closePath();
    };
    const tree = (r, upto) => {
      c.beginPath();
      for (let i = 1; i < STARS; i++) {
        const v = r.order[i],
          p = r.via[v],
          d = r.at[v] - r.at[p],
          e = min(1, (upto - r.at[p]) / d);
        if (e <= 0) continue;
        const f = (1.5 + 6 * (r.load[v] / STARS) ** .72) * (small ? .62 : max(u, .8));
        stroke(...part(P[p], P[v], 0, e), f, f * (1 - .4 * e));
      }
      c.fillStyle = INK;
      c.fill();
    };
    if (before) outside(() => tree(s.all[before.from], before.light));
    tree(way, light);

    // light on its way along every line, from both ends, until the two meet
    if (!done) {
      const Z = [];
      c.beginPath();
      for (const [i, j, d] of s.roads)
        for (const [a, b] of [[i, j], [j, i]]) {
          const x = light - at[a];
          if (x <= 0 || x >= d || light > (at[a] + at[b] + d) / 2) continue;
          const [t, z] = part(P[a], P[b], max(0, x / d - 26 * u / (d * far)), x / d);
          stroke(t, z, 0, 2.6 * u);
          Z.push(z);
        }
      c.fillStyle = INK;
      c.fill();
      for (const z of Z) k.disc(...z, small ? 1.8 : 2.8, LIGHT, 1.4 * fat);
    }

    // the way to one star: the one that is pointed at or, when all is drawn, a few far ones in turn
    const p = rest / 3.2 % 1,
      auto = s.goal < 0,
      goal = s.goal >= 0 ? s.goal
        : o.still ? order[STARS - 1]
        : done && rest > 0 && !pull ? order[floor((STARS - 1) * (1 - .22 * (floor(rest / 3.2) % 4)))]
        : -1,
      seen = auto && !o.still ? 1 - soft((p - .88) * 8) : 1;
    if (goal >= 0) {
      const W = [], L = [0], grow = auto && !o.still ? soft(p * 3.5) : 1;
      let q = goal;
      while (q >= 0) { W.unshift(P[q]); q = via[q]; }
      W.forEach((b, i) => { if (i) L.push(L[i - 1] + hypot(b[0] - W[i - 1][0], b[1] - W[i - 1][1])); });
      const all = L.at(-1),
        along = x => {
          let i = 1;
          while (i < L.length - 1 && L[i] < x) i++;
          return part(W[i - 1], W[i], 0, clamp((x - L[i - 1]) / (L[i] - L[i - 1]), 0, 1))[1];
        },
        G = [...W.filter((_, i) => L[i] < all * grow), along(all * grow)];
      c.globalAlpha = seen;
      for (const [q, colour] of [[small ? 6 : 9, LIGHT], [small ? 2.8 : 4.4, RED]]) k.line(G, q, colour);
      c.globalAlpha = 1;
    }

    // the stars: black dots as long as they wait, a white round with an ink edge once the light is there. One that has
    // just been reached sends out a ring
    P.forEach(([x, y], i) => {
      if (i === s.from) return;
      const fresh = light - at[i],
        lit = fresh >= 0 || before && s.all[before.from].at[i] <= before.light && hypot(x - sx, y - sy) > wiped,
        big = s.mag[i] > 5,
        m = s.mag[i] * u * (o.still ? 1 : 1 + .07 * sin(o.time * 1.7 + i * 7));
      if (fresh >= 0 && fresh < 1.6)
        k.ring(x, y, (5 + 13 * soft(fresh / 1.6)) * max(u, .7), { width: 2.4 * (1 - fresh / 1.6) * fat, colour: LIGHT });
      if (lit) k.disc(x, y, big ? (s.mag[i] > 9 ? 8.6 : 6.4) * (small ? .66 : 1) : small ? 2.2 : 3.5, LIGHT, 1.5 * fat);
      if (big) k.star(x, y, lit ? min(m, s.mag[i] > 9 ? 7 : 5) : m, INK); else if (!lit) k.dot(x, y, small ? 1.5 : 2.4, INK);
    });
    if (goal >= 0 && !o.still) {      // light runs along the way that is shown
      const W = [];
      let q = goal;
      while (q >= 0) { W.unshift(P[q]); q = via[q]; }
      const L = W.map((b, i) => i ? hypot(b[0] - W[i - 1][0], b[1] - W[i - 1][1]) : 0), all = L.reduce((a, b) => a + b, 0);
      let x = o.time * .4 % 1 * all * (auto ? soft(p * 3.5) : 1), i = 1;
      while (i < W.length - 1 && x > L[i]) x -= L[i++];
      if (W.length > 1) {
        c.globalAlpha = seen;
        k.disc(...part(W[i - 1], W[i], 0, clamp(x / L[i], 0, 1))[1], small ? 3 : 4.6, LIGHT, 1.6 * fat);
        c.globalAlpha = 1;
      }
    }
    k.disc(sx, sy, small ? 9 : 14.5, LIGHT, 1.8 * fat);
    k.star(sx, sy, small ? 8.8 : 14.2, RED);

    // the rim: a clock of 24 hours, one field for each, a stroke for every star, and a small sun that keeps the time
    const ends = turn(min(light, way.end)), marks = new Path2D(), fine = new Path2D(), hours = new Path2D();
    for (const v of order) if (at[v] <= light) spoke(marks, turn(at[v]), R, R - (small ? 5 : 8.5));
    pen(c, marks, 1.6 * fat, INK);
    c.beginPath();
    c.arc(X, Y, edge, 0, TAU);
    c.arc(X, Y, R, 0, TAU, true);
    c.fillStyle = LIGHT;
    c.fill();
    k.zebra(X, Y, edge - zone, edge, 12, { turn: turn(0), width: 1.2 * fat });
    k.ring(X, Y, edge, { width: 1.8 * fat });
    for (let i = 0; i < 24 * (small ? 4 : 12); i++) {
      const n = small ? 4 : 12;
      spoke(i % n ? fine : hours, turn(i / n), R, R + (small ? 2.8 : i % n ? i % (n / 2) ? 2.6 : 4 : 6));
    }
    pen(c, fine, .9 * fat, INK);
    pen(c, hours, 1.6 * fat, INK);
    k.ring(X, Y, R, { width: 2.4 * fat });
    if (light > 0) k.ring(X, Y, R + 1.6 * fat, { width: 5 * fat, from: turn(0), to: ends });
    const mid = R + (band - zone) * .6;
    for (let i = 0; i < 24; i += R > 220 ? 1 : small ? 3 : 2)
      k.text(String(i), X + cos(turn(i)) * mid, Y + sin(turn(i)) * mid, {
        size: small ? 12.5 : size,
        colour: INK,
        weight: i % 6 ? 500 : 700,
        align: 'center',
        halo: false,
        turn: turn(i) + (i > 6 && i < 18 ? -PI / 2 : PI / 2)
      });
    const inset = R - (small ? 4.5 : 7);      // the sun and the red star hang inside the line, clear of the numerals
    k.sun(X + cos(ends) * inset, Y + sin(ends) * inset, small ? 4 : 6, { rays: 12, turn: ends });

    // in the corner: how many stars have light. At a star: when it got there
    const [left] = sides(w, small), top = small ? 13 : w * .03, count = order.filter(i => at[i] <= light).length;
    k.text(String(count), left, top, { size: small ? 20 : w * .035, face: FACE, halo: false });
    k.text(small ? 'reached' : count === 1 ? 'star reached' : 'stars reached', left, top + (small ? 18 : w * .031),
      { size, colour: SOFT, halo: small });
    if (goal < 0) return;
    const [gx, gy] = P[goal],
      [px, py] = P[via[goal]],
      when = `${at[goal].toFixed(1)} h`,
      l = hypot(gx - px, gy - py),
      long = when.length * size * .3 + 4,
      hour = turn(at[goal]),
      ring = small ? 8 : 12.5,
      busy = [...P];
    // the hour stands where it covers no star and no part of the way, on the far side if it can
    for (let i = goal; via[i] >= 0; i = via[i]) for (const f of [.2, .4, .6, .8]) busy.push(part(P[i], P[via[i]], 0, f)[1]);
    let tx = gx, ty = gy, least = 1e9;
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16,
        qx = gx + cos(a) * (long + ring + 6),
        qy = gy + sin(a) * (ring + size),
        cost = busy.filter(([x, y]) => Math.abs(x - qx) < long + 7 && Math.abs(y - qy) < size * .7 + 5).length
          + (hypot(Math.abs(qx - X) + long, Math.abs(qy - Y) + size * .6) > R - 10 ? 50 : 0)
          - .6 * (cos(a) * (gx - px) + sin(a) * (gy - py)) / l;
      if (cost < least) { least = cost; tx = qx; ty = qy; }
    }
    c.globalAlpha = auto && !o.still ? soft(p * 4 - .6) * seen : 1;
    k.ring(gx, gy, ring, { width: 5 * fat, colour: LIGHT });
    k.ring(gx, gy, ring, { width: 2.4 * fat, colour: RED });
    k.star(X + cos(hour) * inset, Y + sin(hour) * inset, small ? 9 : 14.5, LIGHT);
    k.star(X + cos(hour) * inset, Y + sin(hour) * inset, small ? 7 : 11, RED);
    k.text(when, tx, ty, { size: size * 1.08, weight: 700, align: 'center', halo: light > at[goal] ? HERS : LIGHT });
    c.globalAlpha = 1;
  }
};
