/* How TCP feels its way. "Here" sends messages through a brass iris to "there", and for every message an answer comes
   home in a wide arc. Nobody tells "here" how far the iris is open. It only decides how many messages may be under
   way at the same time, its window, and learns from what comes back. The globe has one line for each of them, so it
   breathes with the window. Around it runs a clock: one turn is one minute, and the hand writes the window onto the
   rim. The dotted line is what fits at most, a red star a message that got lost.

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
import { INK, SOFT, BRASS, RED, BLUE, STEEL, PI, TAU, clamp, mix, sides } from './kit.js';

const TRIP = 3, ROOM = 7, WAIT = 3, LEAST = 3, MOST = 14, LINES = 26, STEP = 1 / 25, SPAN = 60, AHEAD = 58, HURRY = 5;
// OUT: seconds from a shore to the iris, HOME: all the way back. GAP: between two that wait
const OUT = TRIP * .21, HOME = TRIP * .58, GAP = .055, GOLDEN = PI * (3 - Math.sqrt(5)), DARK = '#7d5f2a';
const METAL = [
  '255,252,243', '229,208,166', '212,183,128', '245,234,208', '255,252,243', '236,218,180', '212,183,128',
  '245,234,208', '255,252,243'
];      // brass, all the way round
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
  label: 'Two small worlds, here and there, with a brass iris between them. Lights go out through the iris, and '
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
      B = R * .71,
      tall = R * .0113,
      hand = t / SPAN * TAU - PI / 2,
      on = (r, a) => [x0 + cos(a) * r, y0 + sin(a) * r],
      when = q => q / SPAN * TAU - PI / 2;
    const fade = (rgb, most) => {
        const g = c.createConicGradient(hand, x0, y0);
        [[0, 0], [.045, 0], [.12, .3], [.6, .62], [1, 1]].forEach(([q, v]) => g.addColorStop(
          q,
          `rgba(${rgb},${v * most})`
        ));
        return g;
      },
      stroke = (width, colour) => {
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
      E = .275,
      g = .058,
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
    const high = q => .3 + .0275 * q,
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

    // blue glass, and a rim of brass with sixty seconds on it
    const glass = c.createRadialGradient(x0, y0, B * .2, x0, y0, B);
    [[0, 0], [.55, .025], [.85, .08], [1, .17]].forEach(([q, v]) => glass.addColorStop(q, `rgba(43,79,198,${v})`));
    k.dot(x0, y0, B, glass);
    const brass = c.createConicGradient(-2.4, x0, y0);
    METAL.forEach((v, i) => brass.addColorStop(i / (METAL.length - 1), `rgb(${v})`));
    c.beginPath();
    c.arc(x0, y0, R, 0, TAU);
    c.arc(x0, y0, R * .974, 0, TAU, true);
    c.fillStyle = brass;
    c.fill();
    c.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * TAU;
      c.moveTo(...on(R, a));
      c.lineTo(...on(R * (i % 5 ? .986 : .974), a));
    }
    stroke(.7, DARK);
    k.ring(x0, y0, R, { width: 1.2, colour: DARK });
    k.ring(x0, y0, R * .974, { width: .7, colour: DARK });
    for (let i = 1; i <= 6; i++)
      if (small) k.dot(...on(R * .94, i * PI / 3 - PI / 2), 1.3, DARK);
      else k.text(String(i * 10), ...on(R * .925, i * PI / 3 - PI / 2), { size: 12, align: 'center', colour: DARK });
    c.beginPath();
    for (let v = 5; v <= 15; v += 5) { c.moveTo(x0 + B + v * tall, y0); c.arc(x0, y0, B + v * tall, 0, TAU); }
    stroke(.5, 'rgba(20,26,51,.16)');

    // one minute: the window grows outwards from the inner ring, and the hand writes
    const past = [...net.past, [t, net.window, fits]], ridge = past.map(q => on(B + q[1] * tall, when(q[0])));
    const rubber = c.createRadialGradient(x0, y0, B, x0, y0, B + 13 * tall);
    rubber.addColorStop(0, 'rgba(0,0,0,.95)');
    rubber.addColorStop(1, 'rgba(0,0,0,0)');      // the foot of the golden band is rubbed out
    k.path(ridge);
    c.arc(x0, y0, B, when(t), when(past[0][0]), true);
    c.closePath();
    c.fillStyle = fade('255,200,104', .62);
    c.fill();
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = rubber;
    c.fill();
    c.globalCompositeOperation = 'source-over';
    c.beginPath();
    for (const q of past)
      if (round(q[0] * 5) % 2 === 0) { c.moveTo(...on(B, when(q[0]))); c.lineTo(...on(B + q[1] * tall, when(q[0]))); }
    stroke(.6, fade('28,44,104', .6));
    k.line(past.map(q => on(B + q[2] * tall, when(q[0]))), 1, fade('125,95,42', 1), [1.2, 3.6]);
    k.line(ridge, 1.4, fade('20,26,51', 1));
    k.ring(x0, y0, B, { width: 1.1, colour: INK });
    for (const [q, limit] of net.lost)
      k.star(
        ...on(B + limit * tall, when(q)),
        small ? 5 : 8,
        `rgba(200,36,43,${clamp((1 - (t - q) / SPAN) * 1.5, 0, 1)})`
      );
    const tip = on(B + net.window * tall, hand);
    k.line([on(B * .985, hand), tip], 1.2, INK);
    k.glow(...tip, R * .06, '255,206,112', .9);
    k.star(...tip, small ? 6 : 10, INK);

    // the globe is drawn from behind to the front, with the lights where they belong. A new line starts as light
    const field = front => net.lit.forEach((v, j) => {
      const d = near(j);
      if (v < .02 || d > 0 !== front) return;
      const P = list(41, i => home(j, i / 20 - 1));
      if (net.line[j] && v < .96) k.line(P, 3, `rgba(255,196,84,${.9 * (1 - v) * calm})`);
      k.line(P, front ? 1.1 : .8, `rgba(24,38,92,${v * mix(.42, front ? .85 : .16, abs(d))})`);
    });
    const threads = (a, b) => net.lit.forEach((v, j) => {
      if (v > .02) k.line(list(7, i => out(j, mix(a, b, i / 6))), .8, `rgba(160,124,60,${v * .75})`);
    });
    const lights = test => {
      for (const p of net.lights)
        if (p.leg !== 'lost' && test(p)) {
          const answer = p.leg === 'home',
            at = answer ? back(p) : place(net, p, lag),
            P = list(7, i => answer ? home(p.j, min(1, at + i * .045)) : out(p.j, max(-1, at - i * .045)));
          const [tail, glow, core] = !answer ? ['214,160,60', '255,196,84', p.again ? RED : DARK]
            : p.alarm ? ['200,36,43', '232,90,80', RED]
            : ['43,79,198', '110,140,240', BLUE];
          c.globalAlpha = calm;
          k.taper(P, D * .013, .2, `rgba(${tail},${answer ? .5 : .75})`);
          k.glow(...P[0], D * (answer ? .06 : .085), glow, answer ? .5 : .8);
          k.star(...P[0], D * (answer ? .034 : .04), core);
          c.globalAlpha = 1;
        }
    };
    const waist = c.createLinearGradient(x0 - H * D * .4, y0, x0 + H * D * .4, y0);
    waist.addColorStop(.1, 'rgba(20,26,51,.35)');
    waist.addColorStop(.7, INK);
    k.glow(x0, y0, D * .8, '255,236,200', .7);
    k.line(circle(high(s.room + WAIT)), .9, BRASS, [1.2, 4]);
    field(false);
    lights(p => p.leg === 'home' && near(p) <= 0);
    threads(0, 1);
    lights(p => p.leg === 'over' && p.x > 0);

    // the iris: twenty blades that touch the edge of the opening, and on the rim a lever that shows how far it is
    // open
    const rim = circle(E),
      eye = circle(open),
      lap = Math.acos(open / E),
      metal = c.createLinearGradient(x0 - D * .1, y0 - D * E, x0 + D * .1, y0 + D * E);
    ['rgba(250,244,230,.85)', 'rgba(214,192,146,.55)', 'rgba(244,236,218,.8)'].forEach((v, i) => metal.addColorStop(
      i / 2,
      v
    ));
    k.glow(x0, y0, open * D * 1.5, '255,206,112', .75 * Math.exp((net.passed - t) * 3));
    k.path(rim, true);
    eye.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
    c.fillStyle = metal;
    c.fill('evenodd');
    const bar = (a, r, b, q) => { c.moveTo(...disc(r, a)); c.lineTo(...disc(q, b)); },
      lever = v => mix(-1, 1, (v - LEAST) / (MOST - LEAST)),
      a0 = lever(s.room);
    c.beginPath();
    for (let i = 0; i < 20; i++) bar(i / 20 * TAU, E, i / 20 * TAU + lap, open);
    for (let v = LEAST; v <= MOST; v++) bar(lever(v), E * 1.05, lever(v), E * 1.09);
    bar(a0, E * 1.05, a0, E * 1.16);
    stroke(.8, BRASS);
    k.line(rim, 1.5, BRASS);
    k.line(circle(E * 1.05), .7, BRASS);
    k.line(eye, 1.2, DARK);
    k.star(...disc(E * 1.2, a0), D * .026, DARK);

    threads(-1, 0);
    lights(p => p.leg === 'out' || p.leg === 'wait' || p.leg === 'over' && p.x <= 0);
    k.line(circle(H), 1.1, waist);
    field(true);
    lights(p => p.leg === 'home' && near(p) > 0);
    net.lit.forEach((v, j) => { if (v > .02) k.dot(...home(j, 0), v * (near(j) > 0 ? 2.4 : 1.7), INK); });
    for (const p of net.lights)
      if (p.leg === 'lost') {
        const [x, y] = spot(p), f = min(1, (p.t + lag) / 2.4), d = y + f * f * D * .6;
        k.glow(x, d, D * .08, '232,80,70', .5 * (1 - f));
        k.star(x, d, D * .05, `rgba(200,36,43,${1 - f})`);
      }

    // the two shores
    const F = see(-1, 0, 0), G = see(1, 0, 0), a = D * .078, b = D * .064;
    k.glow(...F, D * .22, '255,226,170', .5);
    k.globe(...F, a, STEEL);
    k.globe(...G, b, BRASS);
    k.text('here', F[0], F[1] + a + 11, { align: 'center', size: 12.5 });
    k.text('there', G[0], G[1] - b - 11, { align: 'center', size: 12.5 });

    // what is going on, in words
    const spared = t - net.spared < 3,
      mood = spared ? 'a lost answer does no harm'
        : net.silent ? 'silence, so back to one'
        : net.halved ? 'one is missing, so only half'
        : net.window < net.slow ? 'doubling every round'
        : 'one more every round',
      n = floor(net.window),
      [L, M] = sides(w, small);
    if (wide) {
      const big = w * .062, y = h - 34;
      k.text(String(n), L, y - big * .62, { size: big, weight: 300, halo: false });
      k.text('messages at a time', L, y, { size: 13, weight: 600 });
      k.text(mood, L, y + 18, { size: 12, colour: SOFT });
      k.text(String(fits), M, y - big * .62, { size: big, weight: 300, halo: false, align: 'right', colour: DARK });
      k.text('fit at most', M, y, { size: 13, weight: 600, align: 'right' });
      k.text(`${room} pass, ${WAIT} wait`, M, y + 18, { size: 12, colour: SOFT, align: 'right' });
    } else
      k.text(
        time - s.held < 2.5 && pulled ? `room for ${room}, ${WAIT} more can wait`
          : spared ? mood
          : `${n} at a time, ${mood}`,
        L,
        h - 9,
        { size: 12 }
      );
  }
};
