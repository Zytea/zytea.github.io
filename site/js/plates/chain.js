/* A Markov chain as a small planetary system. Five planets are the five pages of the web that the notes rank; a red
   light flies from one to the next, and where it goes is really drawn by lot with the chances in P. When it arrives,
   every way on lights up; when it leaves, only the one it takes.

     sheaf of threads   a way: as wide as its chance, and narrow where it leads
     fine rings         one for every visit, in the colour of the planet the light came from; together they cover as
                        much ground as the share of all visits
     brass ring         the share in the long run, computed without any walking
     the numbers        how many visits are counted, at most the last 480, and how many of a hundred are not where the
                        brass says they belong

   Pull a planet: the nearer two joined planets are, the more often the light goes that way. What was counted under
   the old chances is forgotten then, all but the last LEAST visits.
   Point at a planet, or tap it, to read its chances.

   To change it: LINKS says which planet sends the light to which (row to column, any weights), SEATS who sits where
   on the circle, STEP how many seconds one jump takes, WARM how many jumps are over before the visitor arrives, PULL
   how much nearness counts (smaller is stronger). Everything is worked out on a plane where the circle has radius 1;
   FLAT and LEAN are how that plane lies before us, SIZE is how far the rings of a share of 1 would reach. */
import { INK, SOFT, BRASS, RED, PI, TAU, smooth, clamp, sides } from './kit.js';

const NAMES = 'ABCDE',
  LINKS = [[0, 1, 1, 0, 0], [1, 0, 0, 1, 0], [0, 0, 0, 1, 1], [1, 1, 1, 0, 0], [0, 1, 0, 0, 0]],
  SEATS = [0, 1, 3, 4, 2],
  COATS = ['#6f8cc4', '#2b4fc6', '#93a9cc', '#3c4a72', '#7d74ba'];
const STEP = 1.25,
  WARM = 90,
  PULL = .42,
  FLAT = .6,
  LEAN = -.2,
  SIZE = .58,
  PASS = .5,
  NEAR = .8,
  BALL = .06,
  LEAST = 24,
  UP = Math.sqrt(1 - FLAT * FLAT),
  TALL = Math.hypot(Math.sin(LEAN), FLAT * Math.cos(LEAN)),
  ids = [0, 1, 2, 3, 4];
const METAL = [
  [0, '#fffcf3'], [.12, '#dcc18c'], [.27, '#b48d50'], [.42, '#efdfba'], [.55, '#fffcf3'], [.7, '#c49e5e'],
  [.86, '#ecd9b0'], [1, '#fffcf3']
];
const chance = seed => () => {
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const soft = t => smooth(0, 1, t),
  sum = v => v.reduce((a, b) => a + b, 0),
  far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
  towards = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const from = (p, a, r) => [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r],
  spin = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)],
  percent = v => Math.round(v * 100) + '%';
const home = ids.map(i => from([0, 0], SEATS[i] * TAU / 5 - PI / 2, 1));

// the chances, from where the planets are, and the share of time each planet gets in the long run: planets are taken
// out one by one until one is left
function weigh(s) {
  s.P = ids.map(i => {
    const row = ids.map(j => LINKS[i][j]
        && LINKS[i][j] * Math.exp((far(home[i], home[j]) - far(s.at[i], s.at[j])) / PULL)),
      all = sum(row);
    return row.map(v => v / all);
  });
  const Q = s.P.map(row => [...row]), pi = [1];
  for (let n = 4; n; n--) {
    const out = sum(Q[n].slice(0, n));
    for (let i = 0; i < n; i++) {
      Q[i][n] /= out;
      for (let j = 0; j < n; j++) Q[i][j] += Q[i][n] * Q[n][j];
    }
  }
  for (let n = 1; n < 5; n++) pi[n] = sum(pi.map((v, i) => v * Q[i][n]));
  s.pi = pi.map(v => v / sum(pi));
}
// the light arrives where it was going, that is one visit more, and the lot decides where it goes next. way: planet
// by planet, nth: which visit it was for that planet
function jump(s) {
  const row = s.P[s.way.at(-1)];
  let j = -1, r = s.lot();
  do r -= row[++j]; while (r >= 0 && j < 4);
  if (!row[j]) j = row.findIndex(v => v);
  s.way.push(j);
  s.nth.push(s.seen[j]++);
  s.jumps++;
  s.kept = Math.min(s.kept + 1, 480);
  if (s.way.length > 700) { s.way.splice(0, 200); s.nth.splice(0, 200); }
}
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

export default {
  ratio: 1.42,
  label: 'Five small planets joined by sheaves of fine threads. A red light flies from planet to planet by chance, '
    + 'and every visit lays one more fine ring around a planet. Brass rings show how far they will reach in the '
    + 'long run.',
  hint: 'Pull two joined planets closer together, and the light will go that way more often',
  start() {
    const s = {
      at: home.map(p => [...p]),
      way: [1, 0],
      nth: [0, 0],
      seen: [1, 1, 0, 0, 0],
      kept: 0,
      jumps: 0,
      lot: chance(11),
      held: -1,
      grip: null,
      asked: -1,
      last: 0,
      was: null,
      down: null,
      sure: 0,
      more: 0
    };
    weigh(s);
    for (let i = 0; i < WARM; i++) jump(s);
    return s;
  },

  draw(k, s, o) {
    const { c } = k,
      u = Math.min(o.w / 1.42, o.h) / 606,
      X = o.w / 2,
      Y = o.h / 2,
      HORIZON = o.small ? 1.6 : 1.45,
      R = 416 / HORIZON * u,
      turn = .3 + .13 * Math.sin(o.time * .09),
      at = s.at,
      size = o.small ? 12 : 13;
    const see = p => {
        const [x, y] = spin(p, turn), [a, b] = spin([x, y * FLAT], LEAN);
        return [X + a * R, Y + b * R];
      },
      back = ([x, y]) => {
        const [a, b] = spin([(x - X) / R, (y - Y) / R], -LEAN);
        return spin([a, b / FLAT], -turn);
      };
    const lay = (p, draw) => {
      c.save();
      c.translate(...see(p));
      c.rotate(LEAN);
      c.scale(1, FLAT);
      draw();
      c.restore();
    };     // lay: draws something that lies flat on the plane
    // a hand on a planet; the arrow keys move the one that was touched last
    const [mx, my] = o.drag,
      moved = Math.hypot(mx, my),
      does = hand(s, o.pointer, o.drag),
      nearest = a => ids.reduce((i, j) => far(see(at[j]), a) < far(see(at[i]), a) ? j : i);
    if (does) {
      if (does === 'keys') { s.held = -1; s.asked = s.last; } else if (s.held < 0) {
        s.held = s.last = nearest(s.down);
        const [x, y] = see(at[s.held]);
        s.grip = [x - s.down[0], y - s.down[1]];
      }
      const p = at[s.last], [x, y] = see(p);
      [p[0], p[1]] = back(does === 'keys' ? [x + mx, y + my] : [o.pointer[0] + s.grip[0], o.pointer[1] + s.grip[1]]);
      for (let round = 0; round < 3; round++) {
        for (const q of at) if (q !== p && far(p, q) < NEAR) [p[0], p[1]] = from(q, towards(q, p), NEAR);
        if (Math.hypot(...p) > 1.1) [p[0], p[1]] = from([0, 0], Math.atan2(p[1], p[0]), 1.1);
      }
      weigh(s);
      s.kept = Math.max(Math.min(LEAST, s.kept), s.kept - moved * .6);
      if (o.still) s.more += moved / 90;
    } else if (!o.pointer || s.was && far(o.pointer, s.was)) s.held = -1;
    const spot = o.pointer || s.was;
    if (o.tap && spot) {
      const i = nearest(spot);
      s.asked = far(see(at[i]), spot) < SIZE * Math.sqrt(s.pi[i]) * R * 1.15 && i !== s.asked ? i : -1;
      if (s.asked >= 0) s.last = i;
    }
    s.was = o.pointer;

    // the walk
    let now = o.time / STEP + s.more + .8;
    const late = s.jumps - WARM - Math.floor(now);
    if (late > 0) { s.more += late; now += late; }
    while (s.jumps - WARM < Math.floor(now)) jump(s);
    const part = now - Math.floor(now),
      fresh = soft(part / .3),
      { way } = s,
      end = way.length - 1,
      here = way[end - 1],
      next = way[end],
      kept = Math.round(s.kept),
      visits = ids.map(() => []);
    for (let n = end - kept; n < end; n++) visits[way[n]].push(n);
    const count = visits.map((v, i) => v.length - (i === here ? 1 - fresh : 0)),
      all = sum(count),
      low = BALL * 1.42,
      ring = s.pi.map(v => SIZE * Math.sqrt(v)),
      disc = count.map(v => Math.max(low * 1.1, SIZE * Math.sqrt(v / all))),
      astray = sum(count.map((v, i) => Math.abs(v / all - s.pi[i]))) / 2;
    let asked = s.held < 0 ? s.asked : s.held;
    if (s.held < 0 && o.pointer) {
      const i = nearest(o.pointer);
      if (far(see(at[i]), o.pointer) < ring[i] * R) asked = i;
    }

    // the way from planet i to j, always on the right hand side, so that there and back are two ways; and round a
    // planet, the shorter way unless it has to turn back
    const bend = (i, j) => [
      (at[i][0] + at[j][0]) / 2 - (at[j][1] - at[i][1]) * .2,
      (at[i][1] + at[j][1]) / 2 + (at[j][0] - at[i][0]) * .2
    ];
    const flight = (i, j, t) => {
      const m = bend(i, j),
        a = from(at[i], towards(at[i], m), ring[i]),
        b = from(at[j], towards(at[j], m), ring[j]),
        q = 1 - t;
      return [0, 1].map(n => q * q * a[n] + 2 * q * t * m[n] + t * t * b[n]);
    };
    const pass = (g, i, j, t) => {
      const a = towards(at[i], bend(g, i)),
        b = towards(at[i], bend(i, j)),
        d = Math.atan2(Math.sin(b - a), Math.cos(b - a)),
        close = BALL * 2;
      return from(
        at[i],
        a + (Math.abs(d) < 1.1 ? d - Math.sign(d || 1) * TAU : d) * soft(t),
        close + (ring[i] - close) * Math.abs(2 * t - 1) ** 3
      );
    };
    const place = back => {
      let t = part - back, m = end - 1;
      while (t < 0) { t++; m--; }
      const [g, i, j] = way.slice(m - 1, m + 2);
      return t < PASS ? pass(g, i, j, t / PASS) : flight(i, j, (t - PASS) / (1 - PASS));
    };
    const L = place(0), light = see(L);

    // the plane, with a graduated circle around it and a star over the place where every planet was at first; and the
    // light that lies on it
    lay([0, 0], () => {
      const g = c.createRadialGradient(0, 0, R * .5, 0, 0, R * HORIZON);
      g.addColorStop(0, 'rgba(43,79,198,0)');
      g.addColorStop(1, 'rgba(43,79,198,.09)');
      k.dot(0, 0, R * HORIZON, g);
      k.ring(0, 0, R * HORIZON, { width: .9, colour: 'rgba(20,26,51,.5)' });
      k.ring(0, 0, R * (HORIZON - .05), { width: .6, colour: 'rgba(20,26,51,.2)' });
    });
    c.beginPath();
    for (let i = 0; i < 240; i++) {
      const a = i / 240 * TAU;
      c.moveTo(...see(from([0, 0], a, HORIZON - (i % 12 ? .024 : .05))));
      c.lineTo(...see(from([0, 0], a, HORIZON)));
    }
    c.lineWidth = .7;
    c.strokeStyle = 'rgba(20,26,51,.4)';
    c.stroke();
    for (const p of home) k.star(...see(p.map(v => v * (HORIZON + .035))), 5 + 3 * u, BRASS);
    lay(L, () => k.glow(0, 0, R * .5, '255,206,120', .5));

    // the threads: all ways on from here while the light is about to choose, then only the one it takes
    const full = 13 * Math.sqrt(u), gone = 1 - soft((part - PASS) / .15), before = way[end - 2];
    for (const i of ids)
      for (const j of ids)
        if (s.P[i][j]) {
          const p = s.P[i][j],
            m = bend(i, j),
            a = towards(at[i], m),
            z = towards(at[j], m),
            b = see(from(at[j], z, ring[j])),
            side = towards(at[i], at[j]) + PI / 2,
            many = Math.max(1, full * p),
            lit = i === asked ? 1
              : i === here ? fresh * (j === next ? 1 : gone)
              : i === before && j === here ? 1 - fresh
              : 0,
            g = c.createLinearGradient(...see(from(at[i], a, ring[i])), ...b);
          for (const [t, a, b] of [[0, .52, .4], [.75, .34, .5], [1, .08, .3]])
            g.addColorStop(t, `rgba(20,26,51,${a + b * lit})`);
          c.beginPath();
          for (let q = 0; q < many; q++) { // the outer threads end sooner, so that every sheaf has a point
            const e = (q + .5) / many * 2 - 1,
              w = e * p * .09,
              t = 1 - .16 * e * e,
              A = from(at[i], a + w / ring[i], ring[i]),
              M = from(m, side, w * 1.4),
              Z = from(at[j], z - w * .5 / ring[j], ring[j]),
              mid = [0, 1].map(n => A[n] + (M[n] - A[n]) * t);
            c.moveTo(...see(A));
            c.quadraticCurveTo(...see(mid), ...see(mid.map((v, n) => v + (M[n] + (Z[n] - M[n]) * t - v) * t)));
          }
          c.lineWidth = .7 + .15 * lit;
          c.strokeStyle = g;
          c.stroke();
        }

    // rings, shadows and planets, the far ones first
    for (const i of [...ids].sort((a, b) => spin(at[a], turn)[1] - spin(at[b], turn)[1])) {
      const [x, y] = see(at[i]),
        D = disc[i] * R,
        B = ring[i] * R,
        b = BALL * R,
        outer = Math.max(D, B),
        gap = far(at[i], L),
        n = visits[i].length,
        thick = 3.4 * u + 1.2;
      lay(at[i], () => {
        k.dot(0, 0, outer, 'rgba(247,249,252,.72)');
        if (gap < ring[i] * 1.3) {
          const [lx, ly] = spin([L[0] - at[i][0], L[1] - at[i][1]], turn);
          c.save();
          c.beginPath();
          c.arc(0, 0, outer, 0, TAU);
          c.clip();
          k.glow(lx * R, ly * R, R * .34, '255,206,120', .8);
          c.restore();
        }
        // one ring for every visit, as long as there is room; then one for every second, fourth ...
        const tight = Math.log2(Math.max(1, 3.4 * n * D / (D * D - (low * R) ** 2) / FLAT)),
          step = 2 ** Math.floor(tight),
          thin = 1 - tight % 1,
          paths = {};
        visits[i].forEach((v, q) => {
          const m = s.nth[v],
            r = Math.sqrt((low * R) ** 2 + (D * D - (low * R) ** 2) * (q + .5) / Math.max(1, count[i]));
          if (m % step || r > D) return;
          const path = paths[way[v - 1] + (m % (step * 2) ? 'x' : '')] ||= new Path2D();
          path.moveTo(r, 0);
          path.arc(0, 0, r, 0, TAU);
        });
        for (const [key, path] of Object.entries(paths)) {
          c.globalAlpha = key[1] ? .75 * thin : .75;
          c.lineWidth = .9;
          c.strokeStyle = COATS[key[0]];
          c.stroke(path);
        }
        c.globalAlpha = 1;
        k.ring(0, 0, D, { width: 1 });
        if (i === here) k.ring(0, 0, D, { width: 2.4, colour: `rgba(240,174,64,${1 - part})` });
        const metal = c.createConicGradient(.4 + i, 0, 0);
        for (const [p, v] of METAL) metal.addColorStop(p, v);
        c.lineWidth = thick;
        c.strokeStyle = metal;
        c.beginPath();
        c.arc(0, 0, B, 0, TAU);
        c.stroke();
        for (const e of [-.5, .5]) k.ring(0, 0, B + e * thick, { width: .9, colour: '#8a6a30' });
        // the shadow of the planet, away from the light, engraved with fine strokes
        const w = Math.min(outer * .8, b * (1 + .8 * outer / (gap * R))),
          e = Math.asin(w / outer),
          dark = .5 + .5 / (1 + (gap / .5) ** 2),
          shade = v => {
            const g = c.createLinearGradient(b * .6, 0, outer, 0);
            g.addColorStop(0, `rgba(20,26,51,${dark * v})`);
            g.addColorStop(1, 'rgba(20,26,51,0)');
            return g;
          };
        c.rotate(towards(L, at[i]) + turn);
        c.fillStyle = shade(.3);
        for (const v of [.75, 1]) {
          c.beginPath();
          c.moveTo(0, -b * v);
          c.arc(0, 0, outer, -e * v, e * v);
          c.lineTo(0, b * v);
          c.fill();
        }
        c.beginPath();
        for (let v = -1; v <= 1; v += .2) {
          c.moveTo(0, b * v);
          c.lineTo(outer * Math.cos(e * v), outer * Math.sin(e * v));
        }
        c.lineWidth = .8;
        c.strokeStyle = shade(.85);
        c.stroke();
      });
      k.globe(x, y, b, COATS[i], [light[0] - x, light[1] - y]);
      c.save();
      c.translate(x, y);
      c.rotate(LEAN);
      c.beginPath();
      for (const f of [-.85, -.5, -.15, .2, .55, .9]) {
        const e = Math.acos(clamp(-Math.tan(f) * FLAT / UP, -1, 1)), r = Math.cos(f) * b, h = -Math.sin(f) * UP * b;
        c.moveTo(Math.cos(PI / 2 - e) * r, h + Math.sin(PI / 2 - e) * r * FLAT);
        c.ellipse(0, h, r, r * FLAT, 0, PI / 2 - e, PI / 2 + e);
      }
      c.lineWidth = .7;
      c.strokeStyle = 'rgba(20,26,51,.4)';
      c.stroke();
      c.restore();
    }

    // who they are and what they get in the long run, over or under the planet, wherever no other planet is in the
    // way
    const names = ids.map(i => {
      const [x, y] = see(at[i]),
        high = Math.max(ring[i], disc[i]) * R * TALL + size,
        free = up => ids.every(j => j === i || far(see(at[j]), [x, y + up * high]) > (ring[j] * TALL) * R + size),
        first = home[i][1] < 0 ? -1 : 1;
      return [clamp(x, 24, o.w - 42), y + high * (free(first) || !free(-first) ? first : -first)];
    });

    // the chances of the planet under the hand, each on its way, wherever no name is in the way
    if (asked >= 0)
      for (const j of ids) {
        if (!s.P[asked][j]) continue;
        const seat = [.5, .4, .6, .3, .7].map(t => see(flight(asked, j, t))).find(([x, y]) =>
          names.every(([X, Y]) => Math.abs(x - X - size) > size * 3.6 || Math.abs(y - Y) > size * 1.4));
        if (seat) k.text(percent(s.P[asked][j]), ...seat, { size, align: 'center' });
      }

    // the light and its tail
    const tail = Array.from({ length: 97 }, (_, i) => see(place(i * .01)));
    c.lineCap = 'butt';
    for (let i = 0; i < 24; i++) {
      k.path(tail.slice(i * 4, i * 4 + 5));
      c.lineWidth = 2.1 * (1 - i / 26);
      c.strokeStyle = `rgba(200,36,43,${(.95 * (1 - i / 24) ** 1.4).toFixed(3)})`;
      c.stroke();
    }
    k.glow(...light, 30 * u + 6, '255,196,110', .85);
    k.star(...light, 7 + 6 * u, RED);

    names.forEach(([x, y], i) => {
      k.text(NAMES[i], x - 5, y, { size, weight: 650, align: 'right' });
      k.text(percent(s.pi[i]), x, y, { size, colour: '#86642a' });
    });

    // the numbers
    const [left, right] = sides(o.w, o.small),
      tell = [
        [String(Math.round(all)), 'visits', left, 'left', INK],
        [percent(astray), 'out of place', right, 'right', '#86642a']
      ];
    tell.forEach(([value, name, x, align, colour], i) => {
      if (o.small) k.text(`${value} ${name}`, x, i ? o.h - 10 : 10, { size, align, colour, halo: false });
      else {
        const y = i ? o.h - 58 : 14;
        k.text(name, x, y, { size, align, colour: i ? colour : SOFT, halo: false });
        k.text(value, x, y + 25, { size: 28, weight: 300, align, colour, halo: false });
      }
    });
  }
};
