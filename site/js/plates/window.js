/* How TCP feels its way. "Here" sends messages through an iris to "there", and for every message an answer comes
   home in a wide arc. Nobody tells "here" how far the iris is open. It only decides how many messages may be under
   way at the same time, its window, and learns from what comes back. The globe has one line for each of them, so it
   breathes with the window. Around it runs a clock: one turn is one minute, and the hand writes the window onto the
   rim, bar by bar. The dotted line is what fits at most, a red star a message that got lost. Messages are white stars,
   answers small beads; a black bead tells of a gap.

   This is a real simulation, message by message, 25 steps a second, the same on every visit:
     the way    the iris lets one message after another through, ROOM of them in the time of one round trip. WAIT can
                stand in front of it, and whoever comes then falls.
     the start  every answer adds one to the window, so it doubles every round. Later every answer adds 1 / window, so
                it grows by one every round.
     a gap      three later messages were answered first: the missing one is sent again at once, and the window is
                halved. Until the third answer nothing new goes out.
     an answer  also stands for everything that arrived before, so a lost answer does no harm.
     silence    nothing came back for longer than the usual round plus four times its spread: the window is one again.
   In the first seconds the clock runs ahead, so that one sees the first minute at once.

   To change it: TRIP is the length of a round trip in seconds when nobody waits (longer is calmer), ROOM how far the
   iris is open at first, LEAST and MOST how far it can close and open. */
import { FACE, HERS, INK, LIGHT, RED, SOFT, PI, TAU, clamp, ink, mix, sides } from './kit.js';

const TRIP = 3, ROOM = 7, WAIT = 3, LEAST = 3, MOST = 14, LINES = 26, STEP = 1 / 25, SPAN = 60, AHEAD = 58, HURRY = 5;
// OUT: seconds from a shore to the iris, HOME: all the way back. GAP: between two that wait
const OUT = TRIP * .21, HOME = TRIP * .58, GAP = .055, GOLDEN = PI * (3 - Math.sqrt(5)),
  LEAVES = 11;       // the blades of the iris
const { cos, sin, abs, floor, round, min, max, hypot, sqrt } = Math;
const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  ease = (from, to, dt) => from + (to - from) * (1 - Math.exp(-dt * 3));

// ---- the conversation ----
const begin = room => ({
  clock: 0,
  room,
  window: 1,
  slow: Infinity,
  next: 0,
  calm: 0,
  halved: false,
  silent: false,
  // slow: from here on the window grows slowly. calm: what was sent before this message has been paid for
  spared: -9,
  open: [],
  lights: [],
  queue: [],
  work: 0,
  passed: -9,
  quiet: 0,
  mean: TRIP,
  spread: TRIP / 4,      // open: the messages without an answer
  line: Array(LINES).fill(0),
  lit: Array(LINES).fill(0),
  size: 1,
  lost: [],
  past: []      // line: is it in use? lit: how much of it one sees
});
// the messages that are under way, as far as "here" knows
const under = s => s.open.filter(m => !m.done && !m.missing);
function send(s) { // what is missing goes first
  let m = s.open.find(q => q.missing);
  const again = !!m, j = max(0, s.line.indexOf(0));
  if (!m) s.open.push(m = { n: s.next++ });
  Object.assign(m, {
    missing: false,
    later: 0,
    told: 0,
    light: { m, j, again, leg: 'out', t: 0, x: -1, sent: s.clock }
  });
  s.line[j] = 1;
  s.lights.push(m.light);
}
function lose(s, p) {
  p.leg === 'home' ? s.spared = s.clock : s.lost.push([s.clock, min(s.window, s.room + WAIT)]);
  s.queue = s.queue.filter(q => q !== p);
  Object.assign(p, { from: p.leg, fell: p.t, leg: 'lost', t: 0 });
}
function miss(s, m) { m.missing = true; s.line[m.light.j] = 0; }
function shrink(s, to) {
  s.slow = max(2, s.window / 2);
  s.window = to || s.slow;
  s.calm = s.next;
  s.halved = !to;
  s.silent = !!to;
}
function hear(s, p) {
  const d = s.clock - p.sent;
  s.spread += (abs(d - s.mean) - s.spread) / 4;
  s.mean += (d - s.mean) / 8;
  s.quiet = 0;
  s.silent = false;
  for (const m of s.open) if (m.there <= p.m.there && !m.done) { m.done = true; s.line[m.light.j] = 0; }
  for (const m of under(s))
    if (m.light.sent < p.sent && ++m.later === 3) {
      miss(s, m);
      if (m.n >= s.calm) shrink(s);
      send(s);
    }
  while (s.open[0]?.done) s.open.shift();
  if (p.again) s.halved = false;
  if (!s.halved && !under(s).some(m => m.later))
    s.window = min(LINES - 1, s.window + (s.window < s.slow ? 1 : 1 / s.window));
}
// where a light on its way out will be in dt seconds: -1 is here, 0 the iris, 1 there
const place = (s, p, dt) => p.leg === 'out' ? p.x + (1 - GAP * WAIT) * dt / OUT
  : p.leg === 'over' ? p.x + (1 + GAP) * dt / OUT
  : p.leg === 'wait' ? min(-GAP * (s.queue.indexOf(p) + 1), p.x + dt / OUT)
  : p.x;
function step(s) {
  s.clock += STEP;
  s.quiet += STEP;
  for (const p of s.lights) {
    p.x = place(s, p, STEP);
    p.t += STEP;
    if (p.leg === 'out' && p.t >= OUT) {
      if (s.queue.length < WAIT) { p.leg = 'wait'; s.queue.push(p); } else lose(s, p);
    } else if (p.leg === 'over' && p.t >= OUT) {
      p.leg = 'home';
      p.t = 0;
      p.m.there ??= s.clock;
      // alarm: one of the three answers that tell of a gap
      for (const m of s.open) if (m.n < p.m.n && !m.there && ++m.told <= 3) p.alarm = true;
    } else if (p.leg === 'home' && p.t >= HOME) { p.leg = 'gone'; hear(s, p); }
  }
  s.work = s.queue.length ? s.work + STEP * s.room / TRIP : 0;
  if (s.work >= 1) {
    Object.assign(s.queue.shift(), { leg: 'over', t: 0 });
    s.work--;
    s.passed = s.clock;
  }
  s.lights = s.lights.filter(p => p.leg !== 'gone' && !(p.leg === 'lost' && p.t > 2.4));
  if (s.open.length && s.quiet > max(TRIP * 1.5, s.mean + 4 * s.spread)) {
    for (const m of under(s)) miss(s, m);
    shrink(s, 1);
    s.quiet = 0;
  }
  const all = under(s);
  for (let n = floor(s.window) - all.length - max(0, ...all.map(m => m.later)); n > 0; n--) send(s);
  s.size = ease(s.size, s.window, STEP);
  s.lit = s.lit.map((v, j) => ease(v, s.line[j], STEP * 1.5));
  if (round(s.clock / STEP) % 5 === 0) {
    s.past.push([s.clock, s.window, s.room + WAIT]);
    while (s.past[0][0] < s.clock - SPAN + 2) s.past.shift();
    while (s.lost[0]?.[0] < s.clock - SPAN + 2) s.lost.shift();
  }
}

export default {
  ratio: 1.06,
  label: 'Two small worlds, here and there, with an iris between them. Lights go out through the iris, and '
    + 'their answers come home in wide arcs that form a globe. The globe grows line by line until a light is lost, '
    + 'and then it shrinks to half. A clock around it writes down one minute of this.',
  hint: 'Drag to open or close the iris, or tap a light to lose it',
  start: () => ({ net: begin(ROOM), room: ROOM, held: -9, met: false }),
  draw(k, s, o) {
    const { w, h, time, still, small } = o, { c } = k, wide = !small, pulled = o.drag[0] || o.drag[1];
    if (pulled) { s.room = clamp(s.room + (o.drag[0] - o.drag[1]) / w * 20, LEAST, MOST); s.held = time; }
    c.lineCap = c.lineJoin = 'round';
    const room = round(s.room),
      fits = room + WAIT,
      hurry = clamp(time / HURRY, 0, 1),
      t = still ? 62 : time + AHEAD * hurry * hurry * (3 - 2 * hurry);
    if (still && s.net.room !== room || t < s.net.clock - 1) s.net = begin(room);
    const net = s.net;
    net.room = room;
    if (t - net.clock > 120) net.clock = t - 120;
    while (net.clock + STEP <= t) step(net);
    // calm: while the clock runs ahead, the lights are only a shimmer
    const lag = t - net.clock, calm = min(1, 2.2 / (1 + AHEAD / HURRY * 6 * hurry * (1 - hurry)));
    // the clock: R its outer edge, B the ring from which the window grows outwards, tall: one message
    const R = small ? (h - 30) / 2 : min(h * .472, w * (w < 540 ? .42 : .44)),
      x0 = w / 2,
      y0 = small ? R + 4 : h * .488,
      fat = small ? .72 : 1,
      zone = small ? 4.5 : 7,
      size = small ? 13 : max(13.5, w * .0195),
      B = R * .71,
      tall = R * .0113,
      hand = t / SPAN * TAU - PI / 2,
      on = (r, a) => [x0 + cos(a) * r, y0 + sin(a) * r],
      when = q => q / SPAN * TAU - PI / 2;
    const stroke = (width, colour) => {
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.stroke();
    };

    // the view. X runs from here to there, and every line of the globe lies in a plane through this axis: it leaves
    // through the iris and comes home on the outside, both times on a part of a circle
    const D = B * .97,
      [cy, sy, cp, sp, cl, sl] = [.5, .2, -.14].flatMap(a => [cos(a), sin(a)]),
      turn = j => j * GOLDEN + (still ? 0 : time * .05),
      near = p => sin(turn(p.j ?? p)),
      E = .35,
      g = .068,
      open = g * sqrt(s.room) + .008;
    const see = (X, Y, Z) => {
      const x = X * cy + Z * sy, z = Z * cy - X * sy, y = Y * cp - z * sp, f = D * (1 + (z * cp + Y * sp) * .1);
      return [x0 + (x * cl + y * sl) * f, y0 - (y * cl - x * sl) * f];
    };
    const bow = (b, a, u) => {
        const r = (1 + b * b) / 2 / b, f = Math.asin(1 / r) * u, y = b - r + r * cos(f);
        return see(r * sin(f), y * cos(a), y * sin(a));
      },
      disc = (r, a) => see(0, r * cos(a), r * sin(a)),
      circle = r => list(97, i => disc(r, i / 96 * TAU));
    const high = q => .43 + .0225 * q,
      H = high(ease(net.size, net.window, lag)),
      out = (j, x) => bow(min(g * sqrt(j + .6), open * .97), turn(j), x),
      home = (j, u) => bow(H, turn(j), u),
      back = p => 1 - 2 * (p.leg === 'lost' ? p.fell : p.t + lag) / HOME;
    const spot = p => (p.from || p.leg) === 'home' ? home(p.j, back(p)) : out(p.j, place(net, p, lag));

    // a tap makes the nearest light fall. The workbench knows no taps: there it is a pointer that was not there
    // before
    const q = o.pointer, tap = o.tap ?? !(s.met || pulled);
    s.met = !!q;
    if (q && tap && !still) {
      const [p, d] = net.lights.filter(p => p.leg !== 'lost')
          .map(p => [p, hypot(spot(p)[0] - q[0], spot(p)[1] - q[1])])
          .sort((a, b) => a[1] - b[1])[0]
        || [];
      if (d < w * .13) lose(net, p);
    }

    // the clock: white, with a field for every second on its edge, and circles for 5, 10 and 15 messages
    k.disc(x0, y0, R, LIGHT, 0);
    k.zebra(x0, y0, R - zone, R, 30, { turn: -PI / 2, width: 1.2 * fat });
    k.ring(x0, y0, R, { width: 1.8 * fat });
    c.beginPath();
    for (let v = 5; v <= 15; v += 5) { c.moveTo(x0 + B + v * tall, y0); c.arc(x0, y0, B + v * tall, 0, TAU); }
    stroke(.9 * fat, ink(.36));
    c.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU - PI / 2;
      c.moveTo(...on(R - zone, a));
      c.lineTo(...on(R - zone - (i % 10 ? i % 5 ? 3 : 5.5 : 5.5) * fat, a));
    }
    stroke(1.1 * fat, INK);

    // one minute: a bar for every moment, as long as the window was wide; the older, the thinner. The hand writes
    const past = [...net.past, [t, net.window, fits]].filter(q => t - q[0] < SPAN * .965),
      ridge = past.map(q => on(B + q[1] * tall, when(q[0]))),
      every = small ? 3 : 2;
    for (let n = 0; n < 6; n++) {
      c.beginPath();
      for (const q of past)
        if (round(q[0] * 5) % every === 0 && min(5, floor((t - q[0]) / SPAN * 6)) === n) {
          c.moveTo(...on(B, when(q[0])));
          c.lineTo(...on(B + q[1] * tall, when(q[0])));
        }
      c.lineCap = 'butt';
      stroke((small ? 3 : 5) * (1 - n * .15), INK);
    }
    c.lineCap = 'round';
    k.line(past.map(q => on(B + q[2] * tall, when(q[0]))), 2 * fat, INK, [.6, 5 * fat]);
    k.line(ridge, 1.6 * fat, INK);
    k.disc(x0, y0, B, HERS, 0);
    for (let q = 1; q < 6; q++) k.ring(x0, y0, B * q / 6, { width: .8 * fat, colour: ink(.26) });
    c.beginPath();
    for (let i = 0; i < 60; i += small ? 2 : 1) {
      const a = i / 60 * TAU, r = i % 5 ? 4 / 6 : 1 / 6;
      c.moveTo(...on(B * r, a));
      c.lineTo(...on(B, a));
    }
    stroke(.8 * fat, ink(.26));
    k.ring(x0, y0, B, { width: 2.4 * fat });
    for (const [q, limit] of net.lost)
      if (t - q < SPAN * .965) {
        const p = on(B + limit * tall, when(q)), z = (small ? 9.5 : 17) * (1 - .35 * (t - q) / SPAN);
        k.star(...p, z + (small ? 4 : 6.5), LIGHT);
        k.star(...p, z, RED);
      }
    const tip = on(B + net.window * tall, hand);
    k.line([on(B, hand), on(R + 1, hand)], small ? 4 : 6, INK);
    k.line([on(B, hand), on(R + 1, hand)], small ? 1.8 : 2.8, LIGHT);
    k.disc(...tip, small ? 4.4 : 7, LIGHT, 2 * fat);
    k.star(...tip, small ? 3.8 : 6);
    for (let i = 1; i <= 6; i++) {      // the hand passes under the seconds
      const a = i * PI / 3 - PI / 2;
      k.text(String(i * 10), ...on(R - zone - (small ? 11 : 15.5), a), {
        size: small ? 12.5 : size, align: 'center', halo: LIGHT, turn: a + (i > 1 && i < 5 ? -PI / 2 : PI / 2)
      });
    }

    // the globe is drawn from behind to the front, with the lights where they belong. A new line starts strong
    const field = front => net.lit.forEach((v, j) => {
      const d = near(j);
      if (v < .02 || d > 0 !== front) return;
      const P = list(41, i => home(j, i / 20 - 1));
      k.line(P, (front ? 1.9 : 1.1) * fat * v, front ? INK : ink(.62));
    });
    const threads = (a, b) => net.lit.forEach((v, j) => {
      if (v > .02) k.line(list(7, i => out(j, mix(a, b, i / 6))), 1.2 * fat * v, INK);
    });
    const lights = test => {
      for (const p of net.lights)
        if (p.leg !== 'lost' && test(p)) {
          const answer = p.leg === 'home',
            at = answer ? back(p) : place(net, p, lag),
            P = list(7, i => answer ? home(p.j, min(1, at + i * .045)) : out(p.j, max(-1, at - i * .045))),
            z = (small ? .62 : 1) * calm;
          if (answer) {      // an answer: a bead, black when it tells of a gap
            k.taper(P, 4.4 * z, .4, INK);
            k.disc(...P[0], 4.2 * z, p.alarm ? INK : LIGHT, 1.6 * fat);
          } else {      // a message: a white star with a black shore; a second one round it when it is sent again
            k.taper(P, 6.4 * z, .6, INK);
            k.taper(P, 3.2 * z, .2, LIGHT);
            k.star(...P[0], 21 * z, INK);
            k.star(...P[0], 14.5 * z, LIGHT);
            if (p.again) k.ring(...P[0], 12 * z, { width: 1.6 * fat });
          }
        }
    };
    k.line(circle(high(s.room + WAIT)), 1.6 * fat, INK, [.6, 5 * fat]);
    field(false);
    lights(p => p.leg === 'home' && near(p) <= 0);
    threads(0, 1);
    lights(p => p.leg === 'over' && p.x > 0);

    // the iris: blades whose edges touch the opening, in a ring with a lever that shows how far it is open
    const wide1 = E * 1.13,
      lap = Math.acos(open / E),
      half = PI / LEAVES,
      corner = open / cos(half),
      spin = i => i / LEAVES * TAU,
      point = (r, a) => [r * cos(a), r * sin(a)],
      put = ([u, v]) => see(0, u, v),
      mouth = list(LEAVES, i => disc(corner, spin(i) + lap + half)),
      trace = (P, way) => { P.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); };
    c.beginPath();
    trace(circle(wide1));
    trace(mouth);
    c.fillStyle = LIGHT;
    c.fill('evenodd');
    const flash = Math.exp((net.passed - t) * 4) * calm;
    if (flash > .05) {      // one more has just gone through: a white lip in the opening, which shrinks
      c.save();
      k.path(mouth, true);
      c.clip();
      stroke((small ? 9 : 16) * flash + 3 * fat, INK);
      stroke((small ? 9 : 16) * flash, LIGHT);
      c.restore();
    }
    const edges = new Path2D(), shade = new Path2D();
    for (let i = 0; i < LEAVES; i++) {
      const from = point(E, spin(i)), to = point(corner, spin(i) + lap + half), first = point(corner, spin(i) + lap - half);
      edges.moveTo(...put(from));
      edges.lineTo(...put(to));
      for (let q = 1; q < (small ? 4 : 7); q++) {      // each blade lies in the shadow of the next
        const a = point(E, spin(i) - q * .062), b = [0, 1].map(n => mix(from[n], first[n], 1 - q * (small ? .24 : .135)));
        shade.moveTo(...put(a));
        shade.lineTo(...put(b));
      }
    }
    c.lineWidth = .9 * fat;
    c.strokeStyle = INK;
    c.stroke(shade);
    c.lineWidth = 1.8 * fat;
    c.stroke(edges);
    k.path(mouth, true);
    stroke(2.2 * fat, INK);
    const lever = v => mix(-1.15, 1.15, (v - LEAST) / (MOST - LEAST)), a0 = lever(s.room);
    c.beginPath();
    for (let v = LEAST; v <= MOST; v++) { c.moveTo(...disc(E * 1.02, lever(v))); c.lineTo(...disc(E * 1.09, lever(v))); }
    stroke(1.4 * fat, INK);
    k.path(circle(E), true);
    stroke(1.4 * fat, INK);
    k.path(circle(wide1), true);
    stroke(2.4 * fat, INK);
    k.line([disc(E, a0), disc(E * 1.36, a0)], small ? 4 : 6.4, INK);
    k.line([disc(E, a0), disc(E * 1.36, a0)], small ? 1.8 : 3, LIGHT);
    k.disc(...disc(E * 1.36, a0), small ? 3.4 : 5.6, LIGHT, 2 * fat);

    threads(-1, 0);
    lights(p => p.leg === 'out' || p.leg === 'wait' || p.leg === 'over' && p.x <= 0);
    k.line(circle(H), 1.6 * fat, INK);
    field(true);
    lights(p => p.leg === 'home' && near(p) > 0);
    net.lit.forEach((v, j) => { if (v > .1) k.disc(...home(j, 0), v * (small ? 1.8 : 2.8), LIGHT, 1.3 * fat); });
    for (const p of net.lights)
      if (p.leg === 'lost') {
        const [x, y] = spot(p), f = min(1, (p.t + lag) / 2.4), d = y + f * f * D * .6, z = (small ? .62 : 1) * sqrt(1 - f);
        k.star(x, d, 28 * z, LIGHT);
        k.star(x, d, 20 * z, RED);
      }

    // the two shores
    const F = see(-1, 0, 0), G = see(1, 0, 0), a = D * .092, b = D * .076;
    for (const [p, r] of [[F, a], [G, b]]) {
      k.disc(...p, r + (small ? 3 : 5), LIGHT, 1.6 * fat);
      k.globe(...p, r, LIGHT, [-.6, -.7], 1.6 * fat);
    }
    k.text('here', F[0] + a * (small ? 1.9 : .95), F[1] + a + (small ? 11 : 16), { align: 'center', size, weight: 600, halo: HERS });
    k.text('there', G[0] - b * (small ? 1.4 : .8), G[1] - b - (small ? 11 : 16), { align: 'center', size, weight: 600, halo: HERS });

    // what is going on, in words
    const spared = t - net.spared < 3,
      mood = spared ? 'a lost answer does no harm'
        : net.silent ? 'silence, so back to one'
        : net.halved ? 'one is missing, so only half'
        : net.window < net.slow ? 'doubling every round'
        : 'one more every round',
      n = floor(net.window),
      [L, M] = sides(w, small);
    if (!small) {
      const big = w * .035, y = h - 13, row = w * .029;
      k.text(String(n), L, y - row * 2.05, { size: big, face: FACE, halo: false });
      k.text(n === 1 ? 'message at a time' : 'messages at a time', L, y - row, { size, weight: 600, halo: false });
      k.text(mood, L, y, { size, colour: SOFT, halo: false });
      k.text(String(fits), M, y - row * 2.05, { size: big, face: FACE, halo: false, align: 'right' });
      k.text('fit at most', M, y - row, { size, weight: 600, align: 'right', halo: false });
      k.text(`${room} pass, ${WAIT} wait`, M, y, { size, colour: SOFT, align: 'right', halo: false });
    } else
      k.text(
        time - s.held < 2.5 && pulled ? `room for ${room}, ${WAIT} more can wait`
          : spared ? mood
          : `${n} at a time, ${mood}`,
        L,
        h - 9,
        { size, halo: false }
      );
  }
};
