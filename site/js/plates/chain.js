/* A Markov chain as a small planetary system. Five planets are the five pages of the web that the notes rank; a red
   light flies from one to the next, and where it goes is really drawn by lot with the chances in P. When it arrives,
   every way on lights up; when it leaves, only the one it takes.

     sheaf of threads   a way: as wide as its chance, and narrow where it leads
     fine rings         one for every visit; together they cover as much ground as the share of all visits
     divided ring       the share in the long run, computed without any walking
     the numbers        how many visits are counted, at most the last 480, and how many of a hundred are not where the
                        divided rings say they belong
   Everything stands on one blue plate that lies before us. The five planets have white plates of their own, and the
   side that they turn to the light is white, too.

   Pull a planet: the nearer two joined planets are, the more often the light goes that way. What was counted under
   the old chances is forgotten then, all but the last LEAST visits.
   Point at a planet, or tap it, to read its chances.

   To change it: LINKS says which planet sends the light to which (row to column, any weights), SEATS who sits where
   on the circle, STEP how many seconds one jump takes, WARM how many jumps are over before the visitor arrives, PULL
   how much nearness counts (smaller is stronger). Everything is worked out on a plane where the circle has radius 1;
   FLAT and LEAN are how that plane lies before us, SIZE is how far the rings of a share of 1 would reach. */
import { FACE, HERS, INK, LIGHT, RED, SOFT, PI, TAU, smooth, clamp, ink, mix, sides } from './kit.js';

const NAMES = 'ABCDE',
  LINKS = [[0, 1, 1, 0, 0], [1, 0, 0, 1, 0], [0, 0, 0, 1, 1], [1, 1, 1, 0, 0], [0, 1, 0, 0, 0]],
  SEATS = [0, 1, 3, 4, 2];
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
  TALL = Math.hypot(Math.sin(LEAN), FLAT * Math.cos(LEAN)),
  ids = [0, 1, 2, 3, 4];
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
    + 'and every visit lays one more fine ring around a planet. Divided rings show how far they will reach in the '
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
      HORIZON = o.small ? 1.6 : 1.5,
      R = 416 / HORIZON * u,
      ROCK = [.3, .17, .43],
      turn = ROCK[0] + (ROCK[2] - ROCK[0]) * Math.sin(o.time * .09),
      at = s.at,
      fat = o.small ? .72 : 1,
      size = o.small ? 13 : Math.max(13.5, o.w * .0195);
    // from the plane to the picture and back, for any turn of the plate; see and back are for the turn it has now
    const seen = t => p => {
        const [x, y] = spin(p, t), [a, b] = spin([x, y * FLAT], LEAN);
        return [X + a * R, Y + b * R];
      },
      backs = t => ([x, y]) => {
        const [a, b] = spin([(x - X) / R, (y - Y) / R], -LEAN);
        return spin([a, b / FLAT], -t);
      },
      see = seen(turn),
      back = backs(turn);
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

    // the blue plate: it has a thickness, a divided rim, and fine circles to find one's way; and a star over the place
    // where every planet was at first
    const zone = o.small ? 4.5 : 7, wide = R * HORIZON, field = wide - zone * 2.3;
    c.save();
    c.translate(X, Y);
    c.rotate(LEAN);
    c.beginPath();
    c.ellipse(0, (o.small ? 5 : 9) * (1 - .25 * FLAT), wide, wide * FLAT, 0, 0, TAU);
    c.fillStyle = INK;
    c.fill();
    k.zebra(0, 0, wide - zone, wide, 45, { flat: FLAT, width: 1.2 * fat });
    c.beginPath();
    c.ellipse(0, 0, wide - zone, (wide - zone) * FLAT, 0, 0, TAU);
    c.fillStyle = LIGHT;
    c.fill();
    c.beginPath();
    c.ellipse(0, 0, field, field * FLAT, 0, 0, TAU);
    c.fillStyle = HERS;
    c.fill();
    for (let r = .25; r * R < field; r += .25) k.ring(0, 0, r * R, { flat: FLAT, width: .8 * fat, colour: ink(.26) });
    c.beginPath();
    for (let i = 0; i < 36; i++) {
      const C = Math.cos(i * TAU / 36), S = Math.sin(i * TAU / 36), r = i % 9 ? i % 3 ? .75 : .25 : 0;
      c.moveTo(C * r * R, S * r * R * FLAT);
      c.lineTo(C * field, S * field * FLAT);
    }
    c.lineWidth = .8 * fat;
    c.strokeStyle = ink(.26);
    c.stroke();
    c.beginPath();
    for (let i = 0; i < 180; i++) {
      const C = Math.cos(i * TAU / 180), S = Math.sin(i * TAU / 180), r = field + (i % 5 ? .5 : 1) * zone;
      c.moveTo(C * field, S * field * FLAT);
      c.lineTo(C * r, S * r * FLAT);
    }
    c.lineWidth = .9 * fat;
    c.strokeStyle = INK;
    c.stroke();
    k.ring(0, 0, wide, { flat: FLAT, width: 1.8 * fat });
    k.ring(0, 0, wide - zone, { flat: FLAT, width: 1.2 * fat });
    k.ring(0, 0, field, { flat: FLAT, width: 2.4 * fat });
    c.restore();
    for (const p of home) k.star(...see(p.map(v => v * (HORIZON + .045))), 6 + 3 * u);

    // the threads: all ways on from here are white while the light is about to choose, then only the one it takes
    const full = 15 * Math.sqrt(u), gone = 1 - soft((part - PASS) / .15), before = way[end - 2], sheaves = [];
    for (const i of ids)
      for (const j of ids)
        if (s.P[i][j]) {
          const p = s.P[i][j],
            m = bend(i, j),
            a = towards(at[i], m),
            z = towards(at[j], m),
            side = towards(at[i], at[j]) + PI / 2,
            many = Math.max(1, Math.round(full * p)),
            lit = i === asked ? 1
              : i === here ? fresh * (j === next ? 1 : gone)
              : i === before && j === here ? 1 - fresh
              : 0;
          const thread = e => {      // the outer threads end sooner, so that every sheaf has a point
            const w = e * p * .1,
              t = 1 - .16 * e * e,
              A = from(at[i], a + w / ring[i], ring[i]),
              M = from(m, side, w * 1.4),
              Z = from(at[j], z - w * .5 / ring[j], ring[j]),
              mid = [0, 1].map(n => A[n] + (M[n] - A[n]) * t);
            return [A, mid, mid.map((v, n) => v + (M[n] + (Z[n] - M[n]) * t - v) * t)].map(see);
          };
          sheaves.push({ thread, many, lit });
        }
    for (const { thread, many, lit } of sheaves.sort((a, b) => a.lit - b.lit)) {
      if (lit > .02) {      // it opens and closes like a blade
        const l = thread(-1.12 * lit), r = thread(1.12 * lit), tip = thread(0)[2];
        c.beginPath();
        c.moveTo(...l[0]);
        c.quadraticCurveTo(...l[1], ...l[2]);
        c.lineTo(...tip);
        c.lineTo(...r[2]);
        c.quadraticCurveTo(...r[1], ...r[0]);
        c.closePath();
        c.fillStyle = LIGHT;
        c.fill();
        c.lineJoin = 'round';
        c.lineWidth = 1.6 * fat;
        c.strokeStyle = INK;
        c.stroke();
      }
      c.beginPath();
      for (let q = 0; q < many; q++) {
        const [A, M, Z] = thread((q + .5) / many * 2 - 1);
        c.moveTo(...A);
        c.quadraticCurveTo(...M, ...Z);
      }
      c.lineWidth = 1 * fat;
      c.strokeStyle = INK;
      c.stroke();
    }

    // plates, shadows and planets, the far ones first
    for (const i of [...ids].sort((a, b) => spin(at[a], turn)[1] - spin(at[b], turn)[1])) {
      const [x, y] = see(at[i]),
        D = disc[i] * R,
        B = ring[i] * R,
        b = BALL * R,
        outer = Math.max(D, B),
        gap = far(at[i], L),
        n = visits[i].length,
        thick = (o.small ? 3.4 : 5.6) * (.6 + .4 * u);
      lay(at[i], () => {
        k.disc(0, 0, Math.max(D, B + thick / 2), LIGHT, 0);
        // one ring for every visit, as long as there is room; then one for every second, fourth ...
        const tight = Math.log2(Math.max(1, 3 * n * D / (D * D - (low * R) ** 2) / FLAT)),
          step = 2 ** Math.floor(tight),
          thin = 1 - tight % 1,
          paths = [new Path2D(), new Path2D()];
        visits[i].forEach((v, q) => {
          const m = s.nth[v],
            r = Math.sqrt((low * R) ** 2 + (D * D - (low * R) ** 2) * (q + .5) / Math.max(1, count[i]));
          if (m % step || r > D) return;
          const path = paths[m % (step * 2) ? 1 : 0];
          path.moveTo(r, 0);
          path.arc(0, 0, r, 0, TAU);
        });
        paths.forEach((path, odd) => {
          c.lineWidth = (odd ? 1.1 * thin : 1.1) * fat;
          c.strokeStyle = INK;
          c.stroke(path);
        });
        // the shadow of the planet, away from the light: black, with a half shadow of strokes on both sides
        const w = Math.min(outer * .8, b * (1 + .55 * outer / (gap * R + b))), e = Math.asin(w / outer), dark = .55;
        c.save();
        c.rotate(towards(L, at[i]) + turn);
        c.beginPath();
        c.moveTo(0, -b * .96);
        c.arc(0, 0, outer, -e * dark, e * dark);
        c.lineTo(0, b * .96);
        c.fillStyle = INK;
        c.fill();
        c.beginPath();
        for (let q = 1; q < 6; q++)
          for (const f of [-1, 1]) {
            const v = f * mix(dark, 1, q / 5);
            c.moveTo(0, b * f * .96);
            c.lineTo(outer * Math.cos(e * v), outer * Math.sin(e * v));
          }
        c.lineWidth = 1.1 * fat;
        c.strokeStyle = INK;
        c.stroke();
        c.restore();
        k.ring(0, 0, D, { width: 1.8 * fat });
        if (i === here && part < .8) k.ring(0, 0, D, { width: 4.4 * fat * (1 - part / .8), colour: RED });      // the newest visit
        k.zebra(0, 0, B - thick / 2, B + thick / 2, Math.round(B * .28), { width: 1.1 * fat });
      });
      k.disc(x, y, b + 1.6 * fat, LIGHT, 0);
      k.globe(x, y, b, LIGHT, [light[0] - x, light[1] - y], 1.8 * fat);
    }

    // who they are and what they get in the long run. A name has twelve seats round its plate. It takes the one where
    // it hits nothing and covers the fewest threads, however the plate rocks, and keeps it until something comes into
    // its way; then it closes here and opens there
    const tags = s.tags ||= [],
      twelve = Array.from({ length: 12 }, (_, n) => n),
      W = size * (o.small ? .6 : 2.3),      // a small drawing has room for the letter alone
      H = size * .7,
      wing = i => Math.max(ring[i], disc[i]),
      seat = (i, n, eye) => {
        const [x, y] = eye(at[i]), a = n * TAU / 12 - PI / 2, r = wing(i) * R;
        return [x + Math.cos(a) * (r + W + size * .6), y + Math.sin(a) * (r * TALL + H * 2)];
      },
      // what it hits there when the plate is turned by t: the rim and the other plates, and the other names
      bumps = (i, n, t) => {
        const [x, y] = seat(i, n, seen(t)),
          corners = [[-W, -H], [W, -H], [-W, H], [W, H]].map(([a, b]) => backs(t)([x + a, y + b]));
        return (corners.some(p => Math.hypot(...p) * R > field - 3) ? 1 : 0)
          + ids.filter(j => j !== i && corners.some(p => far(p, at[j]) < wing(j) + .04)).length;
      },
      meets = (i, n, t) => {
        const [x, y] = seat(i, n, seen(t));
        return ids.filter(j => {
          if (j === i || !tags[j]) return false;
          const [a, b] = seat(j, tags[j].n, seen(t));
          return Math.abs(a - x) < W * 2 && Math.abs(b - y) < H * 2;
        }).length;
      },
      hits = (i, n) => bumps(i, n, turn) + meets(i, n, turn),
      lost = ids.filter(i => !tags[i] || hits(i, tags[i].n) && twelve.some(n => !hits(i, n)));
    ids.forEach(i => {
      if (tags[i]) tags[i].a = o.dt ? clamp(tags[i].a + (lost.includes(i) ? -1 : 1) * o.dt * 6, 0, 1) : 1;
    });
    const going = lost.filter(i => !tags[i] || !o.dt || !tags[i].a);
    if (going.length) {
      const lanes = ids.flatMap(i => ids.flatMap(j => s.P[i][j] ? twelve.map(q => flight(i, j, (q + 1) / 13)) : [])),
        under = ROCK.map(t => lanes.map(seen(t))),
        own = ids.map(i => going.includes(i) ? twelve.map(n => 400 * bumps(i, n, turn) + sum(ROCK.map((t, q) => {
          const [x, y] = seat(i, n, seen(t));
          return 40 * bumps(i, n, t) + under[q].filter(([a, b]) => Math.abs(a - x) < W && Math.abs(b - y) < H).length;
        }))) : []),
        price = (i, n) => own[i][n] + 400 * meets(i, n, turn) + 40 * sum(ROCK.map(t => meets(i, n, t)));
      let least = Infinity, found = [];
      for (const first of going) {      // everybody may choose first once; the best of these rounds counts
        const order = [first, ...going.filter(i => i !== first)];
        for (const i of going) tags[i] = null;
        for (let round = 0; round < 3; round++)
          for (const i of order) {
            const all = twelve.map(n => price(i, n));
            tags[i] = { n: all.indexOf(Math.min(...all)), a: o.dt && s.named ? 0 : 1 };
          }
        const all = sum(going.map(i => price(i, tags[i].n)));
        if (all < least) { least = all; found = going.map(i => tags[i]); }
      }
      going.forEach((i, q) => { tags[i] = found[q]; });
      s.named = true;
    }
    const names = ids.map(i => [...seat(i, tags[i].n, see), tags[i].a]);

    // the chances of the planet under the hand, each on its way, wherever no name is in the way
    if (asked >= 0)
      for (const j of ids) {
        if (!s.P[asked][j]) continue;
        const seat = [.5, .4, .6, .3, .7].map(t => see(flight(asked, j, t))).find(([x, y]) =>
          names.every(([X, Y]) => Math.abs(x - X) > size * 4 || Math.abs(y - Y) > size * 1.4));
        if (seat) k.text(percent(s.P[asked][j]), ...seat, { size, weight: 700, align: 'center', halo: LIGHT });
      }

    // the light and its tail, which gets thinner behind it
    const tail = Array.from({ length: 49 }, (_, i) => see(place(i * .02)));
    k.taper(tail, (o.small ? 5 : 8.5), .6, LIGHT);
    k.taper(tail, (o.small ? 2.6 : 4.6), .2, RED);
    k.star(...light, 14 + 8 * u, LIGHT);
    k.star(...light, 10 + 6 * u, RED);

    names.forEach(([x, y, a], i) => {
      c.save();
      if (a < 1) {      // it opens and closes from its middle, so that no line ever runs through the letters
        c.beginPath();
        c.rect(x - size * 2.8 * a, y - size * 1.2, size * 5.6 * a, size * 2);
        c.clip();
      }
      if (o.small) k.text(NAMES[i], x, y, { size: size * 1.08, weight: 600, align: 'center', face: FACE, halo: HERS });
      else {
        k.text(NAMES[i], x - size * .8, y, { size: size * 1.08, weight: 600, align: 'right', face: FACE, halo: HERS });
        k.text(percent(s.pi[i]), x - size * .4, y, { size, halo: HERS });
      }
      c.restore();
    });

    // the numbers
    const [left, right] = sides(o.w, o.small),
      big = o.small ? 20 : o.w * .035,
      row = o.small ? 18 : o.w * .031,
      top = o.small ? 13 : o.w * .03;
    k.text(String(Math.round(all)), left, top, { size: big, face: FACE, halo: false });
    k.text('visits', left, top + row, { size, colour: SOFT, halo: false });
    const low1 = o.h - (o.small ? 9 : 13);
    k.text(percent(astray), right, low1 - row * .94, { size: big, face: FACE, align: 'right', halo: false });
    k.text('out of place', right, low1, { size, colour: SOFT, align: 'right', halo: false });
  }
};
