/* Half gramophone, half orrery. On a glass record stand five waves, one for each instrument of Signal, and each of
   them is the real sound of its instrument: strokes() below is ../sound.js once more in plain arithmetic, with the
   same tones, sweeps, envelopes and filters, worked out the way the Web Audio standard writes them down. Whoever
   changes an instrument there changes it here, too. Compressor and volume are left out, the noise is one throw of the
   dice out of many, and every wave is drawn as high as the others. One turn is one stroke: LONG seconds of sound take
   TURN seconds, fifty times slower than you hear them. A planet marks where a stroke begins. The needle spends a
   fifth of a turn on each band and lands just before the planet comes by. What it hears runs out of the horn,
   enlarged, in the colour of the instrument. After a tap the record goes round once at the speed of the sound.
   BANDS   how far out the waves stand, in the order of sound.tracks; 1 is the edge of the record
   VOICES  name, how it is made (| breaks the line on a phone), colour of the planet, colour of the line, note of a
           tap (a place in the scale of sound.js) */
import { clamp, mix, mod, smooth, wrap } from '../draw.js';
import { sound } from '../sound.js';
import { BLUE, INK, PI, RED, SOFT, TAU, kit, sides } from './kit.js';
const { sin, cos, abs, max, min, exp, ceil, floor, hypot, acos, round, sign } = Math;
// HIGH: how high the waves stand
const LONG = .4, TURN = 20, RATE = 48000, BANDS = [.93, .815, .70, .585, .47], HIGH = .1;
const VOICES = [
  ['Kick', 'a tone that falls,| 155 to 43 Hz', INK, '20,26,51', 0],
  ['Snare', 'noise and| a short tone', RED, '200,36,43', 0],
  ['Hat', 'nothing but noise,| 45 ms of it', '#dfe7f2', '92,114,150', 0],
  ['Bass', 'a sawtooth| that loses its edge', '#b48c46', '160,124,60', 3],
  ['Arp', 'two sawtooths| and an echo', BLUE, '43,79,198', 0]
];
// the needle hears CELLS numbers in a turn, TAPE of them are kept. AIR: it is up and hears nobody
const FIFTH = TAU / 5, BEGIN = .7 * FIFTH, AUTO = -1, AIR = 5, CELLS = 3000, TAPE = 2048, LIFT = .80, LAND = .92;
// Seen from 32 degrees above. FLAT: how high a lying circle looks for its width, TALL: how high something upright
// looks. A place is x to the right, y towards you, z up
const TILT = 32 * PI / 180,
  FLAT = sin(TILT),
  TALL = cos(TILT),
  AT = -22 * PI / 180,
  FAR = 1.22,
  ARM = .985 * FAR,
  POST = [FAR * cos(AT), FAR * sin(AT), .22];  // the post carries arm and horn
// the needle stands r away from the middle: in which direction?
const beta = r => AT + acos((r * r + FAR * FAR - ARM * ARM) / (2 * r * FAR));
const LINE = '#6d4f1e',
  DARK = '#8a6a30',
  PALE = '#f6e8c4',
  LAMP = '255,206,120',
  WIRE = 'rgba(150,114,50,.85)',
  GOLD = [
    [0, 196, 164, 104], [.1, 236, 218, 180], [.28, 255, 252, 243], [.45, 226, 204, 156], [.62, 250, 242, 222],
    [.82, 216, 190, 140], [1, 176, 142, 82]
  ];

// one stroke of each instrument, RATE numbers a second, between -1 and 1
function strokes() {
  const ramp = (from, to, over) => {
    const k = (to / from) ** (1 / over / RATE), end = over * RATE;
    let i = 0, v = from;
    return () => i++ < end ? (v *= k) / k : to;
  };
  const swell = (attack, decay, peak) => {
    const up = ramp(1e-4, peak, attack), down = ramp(peak, 1e-4, decay), end = attack * RATE;
    let i = 0;
    return () => i++ < end ? up() : down();
  };
  const tone = (shape, hz, to = hz, over = 1) => {
    const f = ramp(hz, to, over);
    let p = 0;
    return () => {
      const v = shape(p);
      p = (p + f() / RATE) % 1;
      return v;
    };
  };
  const noise = () => { let r = 7; return () => (r = r * 16807 % 2147483647) / 1073741823.5 - 1; };
  const filter = (kind, q, hz, to = hz, over = 1) => {
    const f = ramp(hz, to, over), band = kind === 'band', side = kind === 'low' ? 1 : -1;
    let w = 0, C, a, b, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    return x => {
      const now = TAU * f() / RATE;
      if (now !== w) {
        w = now;
        C = cos(w);
        a = sin(w) / 2 / (band ? q : 10 ** (q / 20));
        b = band ? a : (1 - side * C) / 2;
      }
      const y = (b * (band ? x - x2 : x + side * 2 * x1 + x2) + 2 * C * y1 - (1 - a) * y2) / (1 + a);
      x2 = x1;
      x1 = x;
      y2 = y1;
      return y1 = y;
    };
  };
  const sine = p => sin(TAU * p),
    saw = p => p < .5 ? 2 * p : 2 * p - 2,
    triangle = p => p < .25 ? 4 * p : p < .75 ? 2 - 4 * p : 4 * p - 4,
    open = x => x;
  const hiss = (kind, hz, decay, peak) => [noise(), filter(kind, .8, hz), swell(.001, decay, peak), decay + .05];
  const string = cents => [
    tone(saw, 349.2 * 2 ** (cents / 1200)),
    filter('low', 1, 4200, 700, .2),
    swell(.003, .20, .10),
    .3
  ];
  return [
    [[tone(sine, 155, 43, .11), open, swell(.001, .30, 1), .4], hiss('high', 2600, .012, .3)],
    [hiss('band', 1900, .16, .42), [tone(triangle, 230, 150, .08), open, swell(.001, .10, .35), .2]],
    [hiss('high', 8200, .045, .24)],
    [[tone(saw, 43.65 * 2 ** (7 / 12)), filter('low', 9, 900, 130, .16), swell(.004, .17, .55), .25]],
    [string(0), string(7)]
  ].map(parts => {
    const a = new Float32Array(LONG * RATE);
    for (const [source, f, swells, stop] of parts)
      for (let i = 0; i < stop * RATE; i++) a[i] += f(source()) * swells();
    const top = a.reduce((m, v) => max(m, abs(v)), 0);
    return a.map(v => v / top);
  });
}
// the waves for a record of this size: fine for the needle, rings for the eye. The echo of the Arp comes three steps
// late, so it depends on the tempo
const strongest = (wave, n) => Float32Array.from(
  { length: n },
  (_, i) => {
    let m = 0;
    for (let j = floor(i / n * wave.length); j < (i + 1) / n * wave.length; j++)
      if (abs(wave[j]) > abs(m)) m = wave[j];
    return m;
  }
);
function cut(s) {
  const late = round(45 / (s.bpm = sound.bpm) * RATE),
    waves = s.dry.map((a, b) => b < 4 ? a : a.map((v, i) => i < late ? v : v + .32 * a[i - late]));
  s.fine = waves.map(a => strongest(a, CELLS));
  s.rings = BANDS.map((v, b) => {
    const n = round(TAU * v * s.R / 1.35),
      from = beta(v) - b * FIFTH,
      H = strongest(waves[b], n).map(q => q * s.R * HIGH * TALL),
      last = max(2, H.findLastIndex(q => abs(q) > .2)),
      on = f => H.map((_, i) => f(from - i / n * TAU) * v * s.R);
    return { X: on(cos), Y: on(sin), H, last, from, end: from - last / n * TAU };
  });
}
// the horn is a tube along a bent line. It widens the faster the further it goes and ends in petals. hoop(u): one
// ring of it, from 0 at the post to 1 at the mouth
const PETALS = 10,
  WAY = [-.56, .828],
  bend = u => POST.map((v, i) => {
    const w = 1 - u;
    return v + (i < 2 ? (.96 * w + .98 * u) * u * u * WAY[i] : 4.86 * w * w * u + 4.11 * w * u * u + 1.32 * u ** 3);
  });
function hoop(u) {
  const p = bend(u),
    q = bend(u - .001),
    l = hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]),
    d = p.map((v, i) => (v - q[i]) / l),
    side = [-WAY[1], WAY[0], 0],
    up = [side[1] * d[2], -side[0] * d[2], side[0] * d[1] - side[1] * d[0]],
    open = smooth(.35, 1, u);
  return a => {
    const leaf = abs(cos(a * PETALS / 2)),
      r = .036 * 13.6 ** (u ** 1.8) * (1 + .15 * open * (leaf ** .7 - .55)),
      back = open ** 3 * .06 * (1 - leaf);
    return p.map((v, i) => v + (side[i] * cos(a) + up[i] * sin(a)) * r - d[i] * back);
  };
}
function horn(c, at, small) {
  const N = 34,
    J = small ? 4 : 6,
    K = PETALS * J,
    grid = Array.from(
      { length: N + 1 },
      (_, i) => {
        const f = hoop(.02 + .98 * i / N);
        return Array.from({ length: K + 1 }, (_, j) => f(j / K * TAU));
      }
    ),
    part = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < K; j++) {
      const Q = [grid[i][j], grid[i][j + 1], grid[i + 1][j + 1], grid[i + 1][j]],
        [u, v] = [0, 1].map(m => Q[m + 2].map((q, n) => q - Q[m][n])),
        m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
        face = (m[1] * TALL + m[2] * FLAT) / hypot(...m),
        inner = face > 0;
      if (inner && i < N / 2) continue;
      const light = (.5 + (m[2] * .81 - m[0] * .5 + m[1] * .3) / hypot(...m) * (inner ? .5 : -.5)) ** 1.25
          * (inner ? mix(.55, 1, smooth(.4, .9, i / N)) : 1),
        [lo, hi] = inner ? [[206, 166, 94], [255, 253, 245]] : [[120, 142, 196], [250, 252, 255]];
      part.push({
        i,
        j,
        face,
        p: Q.map(q => at(...q)),
        near: (Q[0][1] + Q[2][1]) * TALL + (Q[0][2] + Q[2][2]) * FLAT - .16 * inner,
        tone: `rgb(${lo.map((v, n) => round(mix(v, hi[n], light)))})`
      });
    }
  part.sort((a, b) => a.near - b.near);
  // what is far away first, two hundred pieces at a time, and on them the engraved lines
  for (let n = 0; n < part.length; n += 200) {
    const lines = [0, 1, 2, 3].map(() => new Path2D()),
      draw = (m, a, b) => { lines[m].moveTo(...a); lines[m].lineTo(...b); };
    for (const { i, j, face, p, tone } of part.slice(n, n + 200)) {
      const inner = face > 0,
        edge = inner && face < .3 && i < N * .8,
        x = (p[0][0] + p[2][0]) / 2,
        y = (p[0][1] + p[2][1]) / 2;
      c.beginPath();
      for (const q of p) {
        const v = 1 + (edge ? .1 : .5) / (hypot(q[0] - x, q[1] - y) + .1);
        c.lineTo(mix(x, q[0], v), mix(y, q[1], v));
      }
      c.fillStyle = tone;
      c.fill();
      if (edge) continue;  // where the inside only just shows, no line may stick out
      for (const m of [0, 1]) draw(2 * inner + ((j + m) % J === J / 2 && abs(face) > .2), p[m], p[3 - m]);
      draw(2 * inner, ...i % 2 ? [p[0], p[1]] : [p[3], p[2]]);
    }
    lines.forEach((l, m) => {
      c.lineWidth = m % 2 ? .9 : .45;
      c.strokeStyle = `rgba(${m > 1 ? '110,78,28' : '38,52,100'},${m % 2 ? .85 : .26})`;
      c.stroke(l);
    });
  }
  const rim = hoop(1);
  c.beginPath();
  for (let i = 0; i <= 360; i++) c.lineTo(...at(...rim(i / 360 * TAU)));
  c.lineWidth = small ? 1 : 1.3;
  c.strokeStyle = LINE;
  c.stroke();
}
const fill = (c, style, width, line) => {
  c.fillStyle = style;
  c.fill();
  if (width) {
    c.lineWidth = width;
    c.strokeStyle = line;
    c.stroke();
  }
};
const gold = (c, x, r) => {
  const g = c.createLinearGradient(x - r, 0, x + r, 0);
  for (const [q, ...v] of GOLD) g.addColorStop(q, `rgb(${v})`);
  return g;
};
// a piece turned on a lathe, r0 wide at its foot and r1 at its top
const turned = (c, x, y, r0, r1, z0, z1) => {
  c.beginPath();
  c.ellipse(x, y - z1 * TALL, r1, r1 * FLAT, 0, PI, TAU);
  c.ellipse(x, y - z0 * TALL, r0, r0 * FLAT, 0, 0, PI);
  c.closePath();
  fill(c, gold(c, x, max(r0, r1)), .8, LINE);
};
// a part of the picture that never changes, painted once
function sheet(box, sharp, paint) {
  const [x, y, w, h] = box.map(v => ceil(v * sharp)),
    page = globalThis.OffscreenCanvas
      ? new OffscreenCanvas(w, h)
      : Object.assign(document.createElement('canvas'), { width: w, height: h }),
    c = page.getContext('2d');
  c.setTransform(sharp, 0, 0, sharp, -x, -y);
  c.lineJoin = c.lineCap = 'round';
  paint(c, kit(c));
  return c => c.drawImage(page, x / sharp, y / sharp, w / sharp, h / sharp);
}
// everything that depends on the size
function build(s, w, h, sharp, small) {
  const R = s.R = w * .378,
    cx = s.cx = w * .492,
    cy = s.cy = h * .675,
    at = s.at = (x, y, z = 0) => [cx + x * R, cy + (y * FLAT - z * TALL) * R],
    oval = s.oval = (c, r, z = 0, from = 0, to = TAU, back) => c.ellipse(
      cx, cy - z * TALL * R, r * R, r * R * FLAT, 0, from, to, back
    );
  cut(s);
  s.back = sheet([0, h * .43, w, h * .57], sharp, (c, k) => {
    c.save();
    c.translate(cx, cy + R * .16);
    c.scale(1, FLAT);
    k.glow(0, 0, R * 1.2, '86,108,160', .34);
    c.restore();
    for (const [z, a, b, colour] of [[-.10, .10, .055, DARK], [-.09, .085, .045, '#ecd9ac']])
      k.taper([at(.7, -.28, z), at(POST[0], POST[1], z)], R * a, R * b, colour);
    c.beginPath();
    oval(c, 1.035, 0, 0, PI);
    oval(c, 1.035, -.06, PI, 0, true);
    c.closePath();
    fill(c, gold(c, cx, R), .9, LINE);
    c.beginPath();
    oval(c, 1.035);
    fill(c, '#f9f1de', .7, DARK);
    c.save();
    c.translate(cx, cy);
    c.scale(1, FLAT);
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    const body = c.createRadialGradient(-R * .25, -R * .35, R * .1, 0, 0, R),
      sheen = c.createConicGradient(PI * .15, 0, 0);
    for (const [q, v] of [[0, '#ffffff'], [.62, '#e6edf9'], [1, '#c2d0eb']]) body.addColorStop(q, v);
    for (const [q, a] of [
      [0, .9], [.08, .15], [.2, 0], [.42, .1], [.5, .9], [.58, .15], [.72, 0], [.93, .1], [1, .9]
    ])
      sheen.addColorStop(q, `rgba(255,255,255,${a})`);
    fill(c, body);
    fill(c, sheen);
    c.restore();
    for (const [r, width] of [[1, 1.2], [.985, .5]]) {
      c.beginPath();
      oval(c, r);
      c.lineWidth = width;
      c.strokeStyle = INK;
      c.stroke();
    }
    c.lineWidth = .6;
    c.strokeStyle = s.dim(.12, .32);
    for (const v of BANDS)
      for (const d of [-.033, -.0165, .0165, .033]) {
        c.beginPath();
        oval(c, v + d);
        c.stroke();
      }
  });
  s.front = sheet([w * .53, h * .1, w * .44, h * .54], sharp, c => {
    for (const v of [
      [.072, .058, -.12, -.09], [.032, .026, -.09, .13], [.053, .053, .13, .155], [.044, .044, .155, .27],
      [.053, .053, .27, .29]
    ])
      turned(c, ...at(POST[0], POST[1]), ...v.map(q => q * R));
    horn(c, at, small);
  });
  const wheel = (r, n) => {
    const p = new Path2D();
    for (let i = 0; i < n; i++)
      for (const [q, v] of [[-.30, -1], [-.16, 1], [.16, 1], [.30, -1]])
        p.lineTo(cos((i + q) / n * TAU) * (r + v * .0065) * R, sin((i + q) / n * TAU) * (r + v * .0065) * R);
    p.closePath();
    return p;
  };
  s.wheel = wheel(.355, small ? 60 : 120);
  s.pinion = wheel(.071, small ? 12 : 24);
  // the way of the line: out of the throat of the horn, down on the left of the record and round under it. For each
  // point: place, direction and size of the wave, and how many cells ago it was heard
  const mouth = at(...bend(1)),
    left = w * .042,
    mid = cy + h * .01,
    corners = [at(...bend(.80)), [mouth[0] - R * .55, mouth[1] + R * .16], [left, mid - h * .42], [left, mid]],
    each = small ? .5 : 1,
    way = [];
  let far = 0;
  for (let i = 0; i < 700 * each; i++) {
    const u = i / 700 / each, v = 1 - u, q = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3];
    way.push([0, 1].map(n => corners.reduce((m, p, j) => m + p[n] * q[j], 0)));
  }
  s.half = way.length;
  for (let i = 0; i <= 900 * each; i++) {
    const a = PI * (1 - .74 * i / 900 / each);
    way.push([w * .5 + (w * .5 - left) * cos(a), mid + (h * .957 - mid) * sin(a)]);
  }
  s.way = way.map(([x, y], i) => {
    const [a, b] = way[max(0, i - 1)],
      [p, q] = way[min(way.length - 1, i + 1)],
      l = hypot(p - a, q - b),
      big = w * .036 * smooth(0, R * .8, far += hypot(x - a, y - b)) / l;
    return [x, y, (q - b) * big, (a - p) * big, floor(far / w * CELLS / 3.7)];
  });
}

export default {
  ratio: .95,
  label: 'A gramophone that is an orrery as well. Five waves stand on its glass record, one for each instrument of '
    + 'the drum machine, and five planets mark where they begin. A brass arm leads the needle from wave to wave, '
    + 'and what it hears runs out of the horn as a line.',
  hint: 'Tap a wave or a planet to hear it, drag to turn the record',
  start: () => ({
    dry: strokes(),
    size: '',
    tape: new Float32Array(TAPE),
    who: new Int8Array(TAPE),
    end: 0,
    cell: null,
    now: 0,
    turn: 0,
    speed: 0,
    want: AUTO,
    r: 0,
    down: 1,
    rest: 99,
    whirl: 0,
    flash: 0,
    hand: null,
    stars: []
  }),
  draw(k, s, o) {
    const { c } = k,
      { w, h, small } = o,
      dt = o.still ? 0 : o.dt,
      sharp = c.getTransform?.().a || 1,
      size = `${w} ${sharp}`;
    s.dim = (a, b) => {
      const g = c.createLinearGradient(0, s.cy - s.R * FLAT, 0, s.cy + s.R * FLAT);
      g.addColorStop(0, `rgba(20,26,51,${a})`);
      g.addColorStop(1, `rgba(20,26,51,${b})`);
      return g;
    };
    if (s.size !== size) { s.size = size; build(s, w, h, sharp, small); }
    if (s.bpm !== sound.bpm) cut(s);
    const { R, cx, cy, at, oval } = s, now = BEGIN + (o.still ? 0 : o.time) / TURN * TAU;
    // the hand: a drag turns the record, pointing at a wave or a planet calls the arm, a tap plays it
    const p = o.pointer,
      [dx, dy] = o.drag,
      moved = dx || dy,
      fresh = p && !s.hand,
      tap = o.tap ?? (fresh && !moved),
      X = p ? (p[0] - cx) / R : .7,
      Y = p ? (p[1] - cy) / R / FLAT : -.7;
    const spot = p
      ? s.stars.find(({ top: [x, y] }) => hypot(p[0] - x, p[1] - y + R * .03) < max(18, R * .07))?.b
        ?? BANDS.findIndex(v => abs(v - hypot(X, Y)) < .058)
      : -1;
    if (moved) {
      const v = clamp((X * dy / FLAT - Y * dx) / R / max(X * X + Y * Y, .12), -1, 1);
      s.turn += v;
      s.speed = dt ? mix(s.speed, v / dt, .5) : 0;
      s.whirl = 0;
      if (s.want >= 0) s.rest = 0;
    } else { s.turn += s.speed * dt; s.speed *= exp(-dt * 3); }
    if (spot >= 0 && (fresh || !moved && (p[0] !== s.hand[0] || p[1] !== s.hand[1]))) { s.want = spot; s.rest = 0; }
    const jump = s.cell === null || abs(now - s.now) > .5 || !dt;
    s.now = now;
    s.hand = p && [...p];
    s.rest += dt;
    if (s.rest > (p ? TURN : 4)) s.want = AUTO;  // left alone, the arm goes back to its round
    if (tap) {
      const b = s.want = s.want < 0 ? mod(floor((now + s.turn) / FIFTH), 5) : s.want;
      s.turn += wrap(b * FIFTH + (dt ? 0 : .35 * TAU) - now - s.turn);
      s.cell = floor((now + s.turn) / TAU * CELLS);
      s.rest = s.speed = 0;
      s.flash = +!!dt;
      s.whirl = dt && LONG;
      if (o.tap)
        try { sound.strike(b, VOICES[b][4]); } catch {
          /* a computer without sound */
        }
    }
    if (s.whirl > 0) {
      const q = min(dt, s.whirl);
      s.turn += q / LONG * TAU;
      s.whirl -= q;
    }
    const phi = now + s.turn, fast = s.whirl > 0, { want } = s;
    // the arm: the record leads it from band to band, five steps in a turn, unless a hand does
    const visit = floor(phi / FIFTH),
      hop = smooth(LIFT, LAND, phi / FIFTH - visit),
      aim = want < 0 ? mix(BANDS[mod(visit, 5)], BANDS[mod(visit + 1, 5)], hop) : BANDS[want],
      r = s.r = dt && s.r ? mix(aim, s.r, exp(-dt * (fast ? 40 : 11))) : aim,
      be = beta(r);
    const band = BANDS.reduce((m, v, b) => abs(v - r) < abs(BANDS[m] - r) ? b : m, 0),
      low = +(abs(aim - r) < .008 && (want >= 0 || hop % 1 === 0));
    s.down = dt ? mix(low, s.down, exp(-dt * 16)) : low;
    // the tape: what the needle hears, and which instrument it was; 8 more where a stroke begins
    const hear = (cell, b, down) => {
        const i = mod(cell - b * CELLS / 5, CELLS);
        s.end = (s.end + 1) % TAPE;
        s.tape[s.end] = s.fine[b][i] * down;
        s.who[s.end] = down < .5 ? AIR : i > 3 ? b : b + 8;
      },
      cell = floor(phi / TAU * CELLS);
    if (jump)
      for (let j = cell - TAPE + 1; j <= cell; j++) {
        const q = j / CELLS * 5, n = floor(q);
        hear(j, want < 0 ? mod(n, 5) : want, +(want >= 0 || q - n < LIFT));
      }
    else while (s.cell !== cell) hear(s.cell += sign(cell - s.cell), fast ? want : band, fast ? 1 : s.down);
    s.cell = cell;
    const heard = s.tape[s.end], t = mod(phi / TAU - band / 5, 1), lit = want < 0 ? 0 : (p ? .2 : 0) + .5 * s.flash;
    let loud = 0;
    for (let j = 0; j < 60; j++) loud = max(loud, abs(s.tape[(s.end - j + TAPE) % TAPE]));
    s.flash *= exp(-dt * 3);
    // the record. Its rim has 180 marks, as on a turntable: under a lamp that flickers 100 times a second they seem
    // to stand still at 33 1/3 turns a minute
    s.back(c);
    c.beginPath();
    for (let i = 0; i < 180; i++) {
      const a = phi + i / 180 * TAU, y = sin(a);
      if (y > .02)
        for (const z of [.014, .039])
          c[z < .02 ? 'moveTo' : 'lineTo'](cx + cos(a) * R * 1.035, cy + (y * FLAT * 1.035 + z) * R);
    }
    c.lineWidth = .8;
    c.strokeStyle = 'rgba(74,52,16,.85)';
    c.lineCap = 'butt';
    c.stroke();
    c.save();
    c.translate(cx, cy);
    c.scale(1, FLAT);
    c.lineJoin = 'round';
    c.strokeStyle = WIRE;
    c.lineWidth = 1;
    c.save();
    c.translate(-.208 * R, -.19 * R);
    c.rotate(9.6 + 5 * phi);
    c.stroke(s.pinion);
    k.star(0, 0, R * .05, WIRE);
    c.restore();
    c.save();
    c.rotate(phi);
    c.stroke(s.wheel);
    c.restore();
    for (const v of [.335, .30]) k.ring(0, 0, R * v, { width: .7, colour: 'rgba(150,114,50,.55)' });
    if (lit > .01) k.ring(0, 0, R * BANDS[want], { width: R * .085, colour: `rgba(${LAMP},${lit})` });
    const glow = c.createConicGradient(be - .03 * TAU, 0, 0);
    for (const [q, a] of [[0, 0], [.03, .22], [.06, .18], [.14, .1], [.26, .03], [.38, 0]])
      glow.addColorStop(q, `rgba(${LAMP},${a * s.down})`);
    c.lineCap = 'butt';
    c.strokeStyle = glow;
    for (const v of [.13, .10, .07, .04]) {
      c.beginPath();
      c.arc(0, 0, r * R, be - .03 * TAU, be + .35 * TAU);
      c.lineWidth = R * v;
      c.stroke();
    }
    c.restore();
    // the five waves: fine lines from the groove to the wave, then the wave itself, and the groove where it is silent
    const C = cos(phi), S = sin(phi), dim = s.dim(.45, .9), dark = s.dim(.8, 1);
    c.lineJoin = 'round';
    s.rings.forEach(({ X, Y, H, last, from, end }, b) => {
      const on = b === band;
      c.beginPath();
      for (let i = 0; i < last; i += 2) {
        const x = cx + X[i] * C - Y[i] * S, y = cy + (X[i] * S + Y[i] * C) * FLAT;
        c.moveTo(x, y);
        c.lineTo(x, y - H[i]);
      }
      c.lineWidth = .8;
      c.strokeStyle = `rgba(${VOICES[b][3]},${on ? .5 : .3})`;
      c.stroke();
      c.beginPath();
      for (let i = 0; i < last; i++) c.lineTo(cx + X[i] * C - Y[i] * S, cy + (X[i] * S + Y[i] * C) * FLAT - H[i]);
      oval(c, BANDS[b], 0, end + phi, from + phi - TAU, true);
      c.lineWidth = on ? 1.2 : .85;
      c.strokeStyle = on ? dark : dim;
      c.stroke();
    });
    // the orrery: what stands behind the middle first
    const stars = s.stars = BANDS.map((v, b) => {
        const a = s.rings[b].from + phi, x = cos(a) * v, y = sin(a) * v, z = .38 - .02 * b;
        return { b, y, z, top: at(x, y, z), foot: at(x, y), under: at(x, y, -z) };
      }).sort((a, b) => a.y - b.y),
      sun = at(0, 0, .5);
    c.save();
    c.beginPath();
    oval(c, .985);
    c.clip();
    c.globalAlpha = .14;
    for (const q of stars) k.globe(...q.under, R * .027, VOICES[q.b][2]);
    k.glow(...at(0, 0, -.5), R * .22, LAMP, 1);
    c.restore();
    const planet = ({ b, top, foot, z }) => {
      const q = at(0, 0, z);
      k.line([top, foot], .6, 'rgba(120,88,36,.7)');
      k.dot(...foot, 1.7, DARK);
      k.taper([q, top], 3, 1.5, DARK);
      k.taper([q, top], 1.3, .5, PALE);
      k.globe(...top, R * .027, VOICES[b][2]);
    };
    for (const q of stars) if (q.y < 0) planet(q);
    c.beginPath();
    oval(c, .07);
    fill(c, '#f3e6c4', .8, DARK);
    k.taper([[cx, cy], sun], R * .032, R * .016, DARK);
    k.taper([[cx, cy], sun], R * .018, R * .008, PALE);
    k.glow(...sun, R * (.2 + .06 * loud), LAMP, .8);
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, [x, y] = sun, q = R * .068, v = R * (.10 + .035 * loud + (i % 2 ? 0 : .02));
      k.taper([[x + cos(a) * q, y + sin(a) * q], [x + cos(a) * v, y + sin(a) * v]], small ? 1.1 : 1.5, .3, '#b08a3c');
    }
    k.globe(...sun, R * .05, '#e0b85c');
    // the arm, bent like an S, with a round box over the needle. It rides on the wave
    const x = cos(be) * r,
      y = sin(be) * r,
      u = x - POST[0],
      v = y - POST[1],
      lift = .1 * (1 - s.down) + heard * HIGH,
      box = R * .05,
      top = at(x, y, .105 + lift),
      tip = at(x, y, lift);
    const tube = Array.from(
      { length: 25 },
      (_, i) => {
        const q = i / 24, side = .05 * sin(TAU * q) * (1 - q * .2) / ARM;
        return at(
          POST[0] + u * q - v * side,
          POST[1] + v * q + u * side,
          mix(POST[2], .105, smooth(0, 1, q)) + lift * q * q
        );
      }
    );
    k.taper(tube, R * .066, R * .025, '#7a5a24');
    k.taper(tube, R * .058, R * .020, '#ecd9ac');
    k.taper(tube.map(([x, y], i) => [x, y - R * mix(.012, .004, i / 24)]), R * .022, R * .006, '#fffaf0');
    k.glow(...tip, R * .1, LAMP, .7 * s.down);
    k.line([[top[0], top[1] + R * .02], tip], small ? 1.2 : 1.5, RED);
    k.dot(...tip, small ? 1.5 : 1.8, RED);
    turned(c, ...top, box, box, -.026 * R, 0);
    c.beginPath();
    c.ellipse(...top, box, box * FLAT, 0, 0, TAU);
    fill(c, '#fffaf0', .9, LINE);
    for (const q of [.72, .45 + .2 * heard]) k.ring(...top, box * q, { flat: FLAT, width: .6, colour: DARK });
    k.dot(...top, small ? 1 : 1.4, DARK);
    for (const q of stars) if (q.y >= 0) planet(q);
    s.front(c);
    if (!small)
      for (const { b, top: [x, y] } of stars) {
        const q = smooth(w * .54, w * .60, x) * smooth(h * .48, h * .45, y), [name] = VOICES[b];
        k.text(name, x - q * (R * .04 + 4 + 4 * name.length), y - (1 - q) * R * .056, {
          size: 12,
          align: 'center',
          colour: b === band ? INK : SOFT
        });
      }  // under the horn a name moves to the side
    // the line out of the horn, in the colour of whoever is heard. A star stands where a stroke begins
    const { way, half } = s,
      end = min(w * .82, w * .97 - 114),
      tape = i => (s.end - way[i][4] + TAPE) % TAPE,
      starts = [],
      fade = (v, a) => {
        const g = c.createLinearGradient(w * .3, 0, end, 0);
        g.addColorStop(0, `rgba(${v},${a})`);
        g.addColorStop(1, `rgba(${v},0)`);
        return g;
      };
    k.glow(...at(...bend(.84)), R * .2, LAMP, .35 + .5 * loud);
    c.lineJoin = 'round';
    for (let i = 0; i < way.length - 1;) {
      const who = s.who[tape(i)] & 7, high = i < half, ink = who === AIR ? '70,80,112' : VOICES[who][3], first = i;
      c.beginPath();
      for (; i < way.length; i++) {
        const j = tape(i), [x, y, a, b] = way[i], v = s.tape[j];
        c.lineTo(x + a * v, y + b * v);
        if (s.who[j] > 7 && i && s.who[tape(i - 1)] !== s.who[j])
          starts.push([x, y, high ? smooth(0, half * .3, i) : smooth(end - w * .06, end - w * .32, x)]);
        if (i > first && ((s.who[j] & 7) !== who || i === half)) break;
      }
      for (const [width, colour, a] of [[small ? 3.5 : 5, LAMP, .3], [small ? 1 : 1.25, ink, 1]]) {
        c.lineWidth = width;
        c.strokeStyle = high ? `rgba(${colour},${a})` : fade(colour, a);
        c.stroke();
      }
    }
    for (const [x, y, a] of starts) { c.globalAlpha = a; k.star(x, y, small ? 6 : 9, INK); }
    c.globalAlpha = 1;
    // words
    const [name, how] = VOICES[band],
      say = (text, x, y, size, align, colour) => k.text(text, x, y, {
        size,
        align,
        halo: false,
        colour,
        weight: colour === SOFT ? 500 : 350
      }),
      [left, right] = sides(w, small);
    say(name, left, small ? 20 : h * .06, small ? 20 : w * .05, 'left', INK);
    (small ? how.split('| ') : [how.replace('|', '')]).forEach((line, i) => say(
      line,
      left,
      small ? 42 + i * 16 : h * .06 + w * .03 + 14,
      small ? 12 : 13,
      'left',
      SOFT
    ));
    say(
      `${want < 0 && t > .5 ? 0 : round(t * LONG * 1000)} ms`,
      right,
      h - (small ? 30 : 50),
      small ? 15 : w * .034,
      'right',
      INK
    );
    say('into the stroke', right, h - (small ? 12 : 22), small ? 12 : 13, 'right', SOFT);
  }
};
