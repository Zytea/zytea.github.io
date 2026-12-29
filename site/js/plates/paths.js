/* A star chart on which light looks for the quickest way to every star.
   The stars are scattered by a seeded generator and joined to their near neighbours. From the red star Dijkstra's
   algorithm really runs: of all stars that have heard of the light, the one with the earliest arrival comes next, and
   passes it on. The ink that follows the light is the tree of quickest ways; a line is as strong as the number of
   stars that get their light through it.
   Off the lines light is slower: every star that is reached sends out a ring, and the edge of all rings together is
   the coast you see. One blue line is left behind every hour, every sixth is darker. The brass rim is the clock, 24
   hours round, with a mark for every star at the moment it was reached. To change it: STARS and SEED make the sky,
   PACE is how many hours pass in a second, ROUND how many seconds the light stays with one star, SLOW how much slower
   light is off the lines (below 1.61 it would sometimes overtake the light on them). */
import { clamp, mix, sides, smooth, INK, SOFT, BRASS, RED, PI, TAU } from './kit.js';

const STARS = 78, SEED = 11, PACE = 2.1, ROUND = 22, SLOW = 1.65, LIGHT = '255,200,100';
const METAL = [
  [0, '#fffcf3'], [.12, '#dcc18c'], [.27, '#b48d50'], [.42, '#efdfba'], [.55, '#fffcf3'], [.7, '#c49e5e'],
  [.86, '#ecd9b0'], [1, '#fffcf3']
];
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
  label: 'A round star chart with a brass clock as its rim. Light spreads from one star along thin lines to all the '
    + 'others, and the quickest way to each of them stays drawn in ink.',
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
      big = clamp(w / 900, 1, 1.5),
      edge = min(w, h) / 2 - 2,
      band = max(17, edge * .054),
      R = edge - band,
      X = w / 2,
      Y = h / 2,
      u = clamp(R / 350, .6, 1.5);
    const far = R / s.hours,
      P = s.P.map(([x, y]) => [X + x * R, Y + y * R]),
      sharp = c.getTransform().a,
      turn = t => t / 24 * TAU - PI / 2,
      hoop = r => {
        const p = new Path2D();
        p.arc(X, Y, r, 0, TAU);
        return p;
      };
    const spoke = (p, a, r, q) => {
        p.moveTo(X + cos(a) * r, Y + sin(a) * r);
        p.lineTo(X + cos(a) * q, Y + sin(a) * q);
      },
      pen = (g, path, width, colour) => {
        g.lineWidth = width;
        g.strokeStyle = colour;
        g.stroke(path);
      };
    const clear = (g, chart) => { // an empty sheet, or one with the chart on it
      g.restore();
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, w * sharp + 1, h * sharp + 1);
      if (chart) g.drawImage(chart.canvas, 0, 0);
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      g.beginPath();
      g.arc(X, Y, R, 0, TAU);
      g.clip();
    };
    // what never changes is drawn once: the dish, the net of the sky, dust, all roads, the brass of the rim
    if (s.size !== `${w} ${h} ${sharp}`) {
      s.size = `${w} ${h} ${sharp}`;
      s.lines = 0;
      s.old = null;
      s.sheets = [0, 1, 2].map(() => new OffscreenCanvas(Math.ceil(w * sharp), Math.ceil(h * sharp)).getContext(
        '2d'
      ));
      const g = s.sheets[2],
        shade = g.createRadialGradient(X - R * .2, Y - R * .3, R * .1, X, Y, R),
        net = new Path2D(),
        dust = new Path2D(),
        roads = new Path2D(),
        lean = 50 * PI / 180,
        S = sin(lean),
        C = cos(lean);
      clear(g);
      shade.addColorStop(0, '#fff');
      shade.addColorStop(.65, '#eef3fa');
      shade.addColorStop(1, '#c9d6ea');
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h);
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
        const q = r * (.55 + .45 * u);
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
      pen(g, net, .6, 'rgba(20,26,51,.1)');
      g.fillStyle = 'rgba(20,26,51,.28)';
      g.fill(dust);
      pen(g, roads, .75, 'rgba(20,26,51,.3)');
      const metal = g.createConicGradient(.6, X, Y), fine = new Path2D();
      for (const [q, v] of METAL) metal.addColorStop(q, v);
      for (let i = 0; i < 144; i++) spoke(fine, turn(i / 6), R, R + (i % 6 ? i % 3 ? 2 : 3 : 5) * max(u, .8));
      g.restore();
      g.save();
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      const rim = [
        [hoop(R + band / 2), band, metal],
        [hoop(R), 1.1, '#7d5e28'],
        [hoop(edge), .8, '#8a6a30'],
        [hoop(edge - 2.6 * big), .5, 'rgba(93,68,24,.6)'],
        [fine, .7, '#5d4418']
      ];
      for (const line of rim) pen(g, ...line);
      clear(s.sheets[0], g);
    }
    const begin = (i, quick) => { // a new start gets the sheet of the one before last
      s.sheets.unshift(...s.sheets.splice(1, 1));
      clear(s.sheets[0], s.sheets[2]);
      s.old = quick ? null : { from: s.from, at: o.time };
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
      full = way.full ??= filled(s, way),
      { at, via, order } = way,
      light = o.still || s.quick ? 99 : T * PACE,
      open = light < full,
      done = light >= way.end,
      rest = s.quick ? T - .6 : T - way.end / PACE,
      [sx, sy] = P[s.from];
    const rings = (t, who = order) => {
      const p = new Path2D();
      for (const i of who)
        if (at[i] < t) {
          const r = (t - at[i]) / SLOW * far;
          p.moveTo(P[i][0] + r, P[i][1]);
          p.arc(...P[i], r, 0, TAU);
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

    // the chart, and on it the hours that are over: each is drawn once. The sheet of the start before fades away
    const [now, last] = s.sheets,
      lay = (g, alpha) => {
        c.globalAlpha = alpha;
        c.drawImage(g.canvas, 0, 0, w * sharp, h * sharp, 0, 0, w, h);
        c.globalAlpha = 1;
      };
    let work = s.quick && o.dt ? 5 : 99;
    while (s.lines + 1 <= min(light, full) && work--) {
      const t = ++s.lines;
      now.fillStyle = 'rgba(52,84,180,.019)';
      now.fill(rings(t));
      pen(now, arcs(coast(s, way, t)), t % 6 ? .6 : 1.1, `rgba(43,72,160,${t % 6 ? .32 : .55})`);
    }
    const fade = s.old ? 1 - soft((o.time - s.old.at) / 1.6) : 0;
    lay(now, 1);
    if (fade > 0) lay(last, fade);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (open && light > 0) { // the newest coast, with light behind it
      const L = coast(s, way, light), line = arcs(L);
      c.save();
      c.beginPath();
      c.arc(X, Y, R, 0, TAU);
      c.clip();
      c.save();
      c.clip(rings(light, new Set(L.map(l => l[0]))));
      for (const [q, a] of [[54, .05], [34, .08], [19, .13], [9, .22]]) pen(c, line, q * u, `rgba(255,186,84,${a})`);
      c.restore();
      pen(c, line, 1.1, '#b07a1e');
      c.restore();
    }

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
    const tree = (r, upto, alpha) => {
      c.beginPath();
      for (let i = 1; i < STARS; i++) {
        const v = r.order[i],
          p = r.via[v],
          d = r.at[v] - r.at[p],
          q = 5.5 * u / (d * far),
          e = min(1 - q, (upto - r.at[p]) / d);
        if (e <= q) continue;
        const f = (.4 + 6.2 * (r.load[v] / STARS) ** .72) * u;
        stroke(...part(P[p], P[v], q, e), f, f * (1 - .5 * e));
      }
      c.globalAlpha = alpha;
      c.fillStyle = c.strokeStyle = INK;
      c.lineWidth = .5;
      c.fill();
      c.stroke();
      c.globalAlpha = 1;
    };
    if (fade > 0) tree(s.all[s.old.from], 99, fade);
    tree(way, light, 1);

    // light on its way along every line, from both ends, until the two meet
    if (!done) {
      const Z = [];
      c.beginPath();
      for (const [i, j, d] of s.roads)
        for (const [a, b] of [[i, j], [j, i]]) {
          const x = light - at[a];
          if (x <= 0 || x >= d || light > (at[a] + at[b] + d) / 2) continue;
          const [t, z] = part(P[a], P[b], max(0, x / d - 26 * u / (d * far)), x / d);
          stroke(t, z, 0, 2.4 * u);
          Z.push(z);
        }
      c.fillStyle = `rgba(${LIGHT},.95)`;
      c.fill();
      for (const [r, colour] of [[7, `rgba(${LIGHT},.16)`], [4, `rgba(${LIGHT},.4)`], [1.7, '#8a5f1c']]) {
        c.beginPath();
        for (const [x, y] of Z) { c.moveTo(x + r * u, y); c.arc(x, y, r * u, 0, TAU); }
        c.fillStyle = colour;
        c.fill();
      }
    }

    // the way to one star: the one that is pointed at or, when all is drawn, a few far ones in turn
    const p = rest / 3.2 % 1,
      auto = s.goal < 0,
      goal = s.goal >= 0 ? s.goal
        : o.still ? order[STARS - 1]
        : done && rest > 0 && !pull ? order[floor((STARS - 1) * (1 - .22 * (floor(rest / 3.2) % 4)))]
        : -1;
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
      c.globalAlpha = auto && !o.still ? 1 - soft((p - .88) * 8) : 1;
      for (const [q, colour] of [
        [15, `rgba(${LIGHT},.16)`], [8, `rgba(${LIGHT},.42)`], [3.6, '#ffe9b8'], [1.5, BRASS]
      ])
        k.line(G, q * u, colour);
      if (!o.still) {
        const [x, y] = along(o.time * .4 % 1 * all * grow);
        k.glow(x, y, 18 * u, LIGHT, .9);
        k.dot(x, y, 2 * u, '#fff');
      }
      c.globalAlpha = 1;
    }

    // the stars; one that has just been reached flares up
    P.forEach(([x, y], i) => {
      if (i === s.from) return;
      const fresh = light - at[i],
        m = s.mag[i] * u * (o.still ? 1 : 1 + .07 * sin(o.time * 1.7 + i * 7)),
        tone = fresh >= 0 ? INK : '#7f8aa5';
      if (fresh >= 0 && fresh < 3.5) k.glow(x, y, 23 * u, LIGHT, .95 * exp(-fresh * 1.4));
      if (m > 4 * u) k.star(x, y, m, tone); else k.dot(x, y, m, tone);
    });
    k.glow(sx, sy, 32 * u, '255,140,100', .5);
    k.ring(sx, sy, 9 * u, { width: .9, colour: RED });
    k.star(sx, sy, 17 * u, RED);

    // the rim: a clock of 24 hours, a mark for every star, and a small sun that keeps the time
    const ends = turn(min(light, way.end)), marks = new Path2D(), sun = [X + cos(ends) * R, Y + sin(ends) * R];
    for (const v of order) if (at[v] <= light) spoke(marks, turn(at[v]), R - 3 * u, R - 11 * u);
    pen(c, marks, 1, INK);
    for (let i = 0; i < 24; i += R > 270 ? 1 : small ? 6 : 3)
      k.text(String(i), X + cos(turn(i)) * (R + band * .6), Y + sin(turn(i)) * (R + band * .6), {
        size: 12 * big,
        colour: '#5d4418',
        align: 'center',
        halo: false,
        turn: turn(i) + PI / 2
      });
    k.glow(...sun, band * 1.4, '255,186,60', .95);
    k.dot(...sun, 5 * max(u, .8), '#fffdf4');
    k.ring(...sun, 5 * max(u, .8), { width: 1.1, colour: '#7d5e28' });

    // in the corner: how many stars have light. At a star: when it got there
    const [left] = sides(w, small);
    k.text('stars reached', left, small ? 9 : 12 * big, { size: small ? 12 : 13 * big, colour: SOFT, halo: false });
    k.text(String(order.filter(i => at[i] <= light).length), left, small ? 26 : 38 * big, {
      size: small ? 20 : 30 * big,
      weight: 300,
      halo: false
    });
    if (goal < 0) return;
    const [gx, gy] = P[goal],
      [px, py] = P[via[goal]],
      when = `${at[goal].toFixed(1)} h`,
      l = hypot(gx - px, gy - py),
      long = when.length * 4.4 * big + 5,
      hour = turn(at[goal]);
    let tx = gx + (gx - px) / l * (long + 13 * u), ty = gy + (gy - py) / l * 21 * max(u, .8);
    if (hypot(Math.abs(tx - X) + long, ty - Y) > R - 6) {
      tx = gx + (gx > X ? -1 : 1) * (long + 13 * u);
      ty = gy + (gy > Y ? -1 : 1) * 14;
    }
    c.globalAlpha = auto && !o.still ? soft(p * 4 - .6) * (1 - soft((p - .88) * 8)) : 1;
    k.ring(gx, gy, 8 * u, { width: 1.1, colour: BRASS });
    k.star(X + cos(hour) * (R - 7 * u), Y + sin(hour) * (R - 7 * u), 10 * u, BRASS);
    k.text(when, tx, ty, { size: 13 * big, weight: 600, colour: '#7d5e28', align: 'center' });
    c.globalAlpha = 1;
  }
};
