/* One number written with 32 lights: this is how every computer keeps it (IEEE 754, single precision). Here the
   number is a distance in kilometres. Light 1 is the sign. Lights 2 to 9 are worth 128, 64, 32 ... 1 doublings: laid
   end to end they carry the brass hand along the outer scale, where every mark is twice as far as the one before. The
   other 23 add the rest, and each sends a thread to the mark it is worth, half of what the light before it is worth.
   The last one is the smallest step there is, the gap to the next number (blue): always 23 marks behind the hand, so
   it grows as the number grows. The inner ruler shows the real neighbours of the number. What lies between two of its
   marks cannot be written at all; at a red star the gap doubles. To change it: PLACES are the stops (name on the
   scale, what is said there, what is said behind it, kilometres), TOUR is their order, GO and STAY are seconds. */
import { INK, SOFT, BRASS, BLUE, RED, PI, TAU, FACE, clamp, mix, smooth } from './kit.js';

const PLACES = [
  ['atom', 'across an atom', 'wider than an atom', 1.06e-13],
  ['hair', 'across a hair', 'wider than a hair', 1e-7],
  ['step', 'just a step', 'more than a step', .00075],
  ['marathon', 'a whole marathon', 'more than a marathon', 42.195],
  ['Moon', 'to the Moon', 'beyond the Moon', 384400],
  ['', 'where odd numbers end', '', 16777213],
  ['Sun', 'to the Sun', 'beyond the Sun', 149597870.7],
  ['next star', 'to the next star', 'beyond the next star', 4.01747e13],
  ['Andromeda', 'to Andromeda', 'beyond Andromeda', 2.3204e19],
  ['edge', 'to the edge of all we can see', 'beyond all we can see', 4.4e23]
];
// FIRST: who gets a name when there is no room for all
const TOUR = [4, 5, 6, 7, 8, 9, 0, 1, 2, 3], FIRST = [9, 4, 2, 0, 8, 7, 6, 3, 1];
const GO = 2,
  STAY = 5.2,
  STEP = .72,
  LOW = -149,
  HIGH = 128,
  SPAN = PI * 200 / 180,
  YEAR = 9.4607e12,
  FAN = PI * 186 / 180 / 33.2,
  LIGHT = '255,200,100',
  GOLD = '#7d5e28',
  GREY = '#8b94a9';
const METAL = [
  [0, '#fffcf3'], [.12, '#dcc18c'], [.27, '#b48d50'], [.42, '#efdfba'], [.55, '#fffcf3'], [.7, '#c49e5e'],
  [.86, '#ecd9b0'], [1, '#fffcf3']
];
const FIRE = ['255,200,100', '#fffcf2', '#fbdc9c', '#eeb250'],
  // the halo of a light, then its colours from the middle to the rim
  EMBER = ['255,140,110', '#fff6f2', '#f2ada0', '#dd5a4b'];
// the same 32 bits, once as a number and once as a row of lights
const F = new Float32Array(1),
  B = new Uint32Array(F.buffer),
  bitsOf = v => { F[0] = v; return B[0]; },
  numberOf = b => { B[0] = b; return F[0]; };
const power = b => b >>> 23 & 255,
  height = b => Math.max(power(b), 1) - 127,
  gapOf = b => 2 ** (height(b) - 23),
  minus = b => b >>> 31 ? -1 : 1;
const size = v => v ? v !== v ? HIGH : clamp(Math.log2(Math.abs(v)), LOW, HIGH) : LOW, MOST = 2 ** 127.99;

// numbers in words; what stands between ^ and ^ is drawn raised
const commas = s => s.replace(/\B(?=(\d{3})+$)/g, ','), raised = n => `^${n}^`.replace('-', '−');
const write = (v, d = 7) => { const [m, p] = v.toExponential(d).split('e'); return `${m} × 10${raised(+p)}`; };
function figures(v, b) { // as many digits as the neighbours leave it
  const a = Math.abs(v), sign = b >>> 31 ? '−' : '';
  if (v !== v) return 'not a number';
  if (a === Infinity) return sign + '∞';
  if (!a) return sign + '0 km';
  if (a >= 1e15 || a < 1e-4) return `${sign}${write(a, clamp(Math.ceil(Math.log10(a / gapOf(b))), 0, 7))} km`;
  const [i, f] = a.toFixed(clamp(Math.ceil(-Math.log10(gapOf(b))), 0, 10)).split('.');
  return `${sign}${commas(i)}${f ? '.' + f : ''} km`;
}
function length(g) {
  const [n, unit] = g > 1e11 ? [g / YEAR, 'light years']
    : g >= 1 ? [g, 'km']
    : g >= 1e-3 || g < 1e-6 ? [g * 1e3, 'm']
    : [g * 1e6, 'mm'];
  return `${n >= 1e7 || n < .01 ? write(n, 1) : n >= 100 ? commas(n.toFixed(0)) : +n.toPrecision(2)} ${unit}`;
}
const soft = x => smooth(0, 1, x), times = n => n < 2 ? 'once' : n < 3 ? 'twice' : `${n} times`;

// the journey: glide to a place, then count on from there, one number at a time
function trip(s, time) {
  const t = Math.max(0, time - s.t0),
    n = Math.floor(t / (GO + STAY)),
    r = t - n * (GO + STAY),
    stop = i => TOUR[(s.from + i) % TOUR.length],
    place = stop(n),
    z = PLACES[place][3];
  const a = n ? PLACES[stop(n - 1)][3] : s.real, x = soft(r / GO);
  if (r < GO)
    return {
      v: (a < 0 && x < .5 ? -1 : 1) * 2 ** mix(size(a), size(z), x),
      fast: Math.sin(PI * r / GO),
      since: x < .5 ? 9 : 0,
      goal: place
    };
  const q = (r - GO) / STEP, m = Math.floor(q), b = bitsOf(z);
  return { v: mix(m ? numberOf(b + m - 1) : z, numberOf(b + m), soft(q % 1 * 3 - 2)), fast: 0, since: r - GO, place };
}

export default {
  ratio: 1.55,
  label: 'A round brass instrument with 32 small lights that together write one number, a distance in kilometres. A '
    + 'hand shows its size on a scale from nothing to infinity, and a fine ruler shows the numbers next to it.',
  hint: 'Touch a light, or drag to change the number',
  start() {
    return {
      t0: -GO, from: 0, free: false, real: 0, bits: 0, until: 0, touched: -1, fresh: 0, light: -1, lit: 0,
      seen: null, grip: null, pull: [0, 0], idle: 0, hand: 0
    };
  },
  draw(k, s, o) {
    const c = k.c,
      { w, h, small, still, time } = o,
      big = clamp(w / 900, 1, 1.5),
      X = w / 2,
      R = Math.min(w * .452, (h - (small ? 40 : 66 * big)) / 1.174),
      Y = R + (small ? 18 : 44 * big),
      u = small ? .56 : clamp(R / 390, .7, 1.2 * big),
      tight = R < 250;
    const at = (a, r) => [X + Math.sin(a) * r, Y - Math.cos(a) * r],
      K = SPAN / (HIGH - LOW),
      angle = e => (e - LOW) * K - SPAN / 2,
      ring = R * .83,
      rul = R * .555;
    // pixels for a kilometre on the ruler
    const wide = tight ? 10 : 15 * u, scale = v => wide * 2 ** 23 / Math.max(Math.abs(v), 2 ** -126);
    // whose number is it: the journey's or the visitor's
    if (s.free && time > s.until) { s.free = false; s.t0 = time; }
    let now = s.free ? { v: s.real, fast: 0, since: 9, place: s.place } : trip(s, time),
      bits = s.free ? s.bits : bitsOf(now.v);
    const take = (v, b, place) => {
      Object.assign(s, { free: true, until: time + 11, real: v, bits: b, place, light: -1 });
      now = { v, fast: 0, since: 9, place };
      bits = b;
    };

    // where the lights are (x, y, radius, angle), where the places are, and what is under the pointer
    const L = Array.from(
      { length: 32 },
      (_, i) => {
        const a = (i + (i > 0) * 1.1 + (i > 8) * 1.1 - 16.6) * FAN;
        return [...at(a, ring), (i === 0 ? 8.5 : i < 9 ? 9.4 - i * .3 : 8.6 - (i - 9) * .24) * u, a];
      }
    );
    const p = o.pointer || o.tap && s.seen || null,
      rx = p ? p[0] - X : 0,
      ry = p ? p[1] - Y : -R,
      l = Math.hypot(rx, ry),
      way = Math.atan2(rx, -ry),
      spots = PLACES.map(z => angle(size(z[3])));
    let near = -1, aim = -1, best = Math.max(11, R * .046);
    if (p)
      L.forEach(([x, y], i) => {
        const d = Math.hypot(p[0] - x, p[1] - y);
        if (d < best) { best = d; near = i; }
      });
    best = 30;
    if (p && l > R * .9)
      PLACES.forEach(([name], i) => {
        const d = Math.abs(spots[i] - way) * R;
        if (name && d < best && d < (small ? 9 : (8 + name.length * 3) * big)) { best = d; aim = i; }
      });

    // dragging outside carries the hand along, dragging inside pulls the neighbours past, one by one (the first five
    // pixels do not count: a finger is never quite still)
    const last = Number.isFinite(now.v) ? now.v : minus(bits) * MOST;
    if (o.drag[0] || o.drag[1]) {
      s.pull[0] += o.drag[0];
      s.pull[1] += o.drag[1];
      s.idle = 0;
    } else if (++s.idle > 14) { s.grip = null; s.pull = [0, 0]; }
    if (!s.idle && (s.grip || Math.hypot(...s.pull) > 5)) {
      const turn = (rx * s.pull[1] - ry * s.pull[0]) / Math.max(l * l, R * R * .1);
      s.pull = [0, 0];
      if (!s.grip) { s.grip = l < R * .7 ? 'ruler' : 'hand'; s.hand = size(last); }
      if (s.grip === 'ruler') {
        const n = clamp(last - turn * rul / scale(last), -MOST, MOST);
        take(n, bitsOf(n));
      } else {
        s.hand = clamp(s.hand + turn / K, LOW, 127.99);
        const i = PLACES.findIndex(z => z[0] && Math.abs(size(z[3]) - s.hand) < 3 / (K * R)),
          n = minus(bits) * (i < 0 ? 2 ** s.hand : PLACES[i][3]);
        take(n, bitsOf(n), i < 0 ? undefined : i);
      }
    }
    // touching a light switches it, once, until the finger has left it. A tap on a place: go there. On the scale: put
    // the hand there. In the middle: the next number
    const came = p && !s.seen;
    s.seen = o.pointer;
    s.fresh -= o.dt || .016;
    if (near >= 0 && !s.grip && (near !== s.touched || o.tap && s.fresh < 0)) {
      const b = (bits ^ 1 << 31 - near) >>> 0;
      take(numberOf(b), b);
      Object.assign(s, { light: near, lit: time, fresh: came ? 1e9 : .5 });
    }
    s.touched = near;
    if (o.tap && p && near < 0) {
      if (aim >= 0 && still) take(PLACES[aim][3], bitsOf(PLACES[aim][3]), aim);
      else if (aim >= 0) {
        Object.assign(s, { real: now.v, free: false, t0: time, from: TOUR.indexOf(aim) });
        now = trip(s, time);
      } else if (l > R * .9) {
        const n = minus(bits) * 2 ** clamp((way + SPAN / 2) / K + LOW, LOW, 127.99);
        take(n, bitsOf(n));
      } else if (l < R * .7) { const b = power(bits) === 255 ? 0 : bits + 1 >>> 0; take(numberOf(b), b); }
    }

    const { v, fast, since, place, goal } = now,
      stored = numberOf(bits),
      gap = gapOf(bits),
      E = height(bits),
      odd = power(bits) === 255,
      on = i => bits >>> 31 - i & 1;
    // told: the light that is spoken of
    const tone = on(0) ? RED : BRASS, told = s.free && time < s.lit + 4 || near === s.light ? s.light : -1;
    const arc = (r, a, b, width, colour) => k.ring(X, Y, r, { from: a - PI / 2, to: b - PI / 2, width, colour });
    const spokes = (list, width, colour, alpha = 1) => {
      c.beginPath();
      for (const [a, r, q] of list) {
        const x = Math.sin(a), y = Math.cos(a);
        c.moveTo(X + x * r, Y - y * r);
        c.lineTo(X + x * q, Y - y * q);
      }
      c.globalAlpha = alpha;
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.stroke();
      c.globalAlpha = 1;
    };
    const say = (text, x, y, { size, weight = 500, colour = INK, align = 'center', room = 1e9 }) => {
      const T = text.split('^'), face = [size, Math.max(12, size * .6)];
      if (T.length < 2 && room > 1e8) return k.text(text, x, y, { size, weight, colour, align, halo: false });
      const W = T.map((z, i) => { c.font = `${weight} ${face[i % 2]}px ${FACE}`; return c.measureText(z).width; });
      const sum = W.reduce((n, z) => n + z, 0);
      if (sum > room) return say(text, x, y, { size: size * room / sum, weight, colour, align });
      x -= sum * { left: 0, center: .5, right: 1 }[align];
      T.forEach((z, i) => {
        k.text(z, x, y - (i % 2) * size * .42, { size: face[i % 2], weight, colour, halo: false });
        x += W[i];
      });
    };
    c.lineCap = 'round';
    c.lineJoin = 'round';

    // the outer scale: every mark is twice as far as the one before. The stars on it are the places of the journey
    const body = c.createRadialGradient(X, Y, ring * .9, X, Y, R);
    body.addColorStop(0, 'rgba(120,150,212,0)');
    body.addColorStop(1, 'rgba(120,150,212,.27)');
    c.beginPath();
    c.arc(X, Y, R, -SPAN / 2 - PI / 2, SPAN / 2 - PI / 2);
    c.arc(X, Y, ring * .9, SPAN / 2 - PI / 2, -SPAN / 2 - PI / 2, true);
    c.fillStyle = body;
    c.fill();
    for (const a of [-SPAN / 2, SPAN / 2]) k.taper([at(a, R), at(a, ring * .92)], 1.2, .3, INK);
    const thin = [], thick = [];
    for (let e = LOW; e <= HIGH; e++)
      (e % 10 ? thin : thick).push([angle(e), R, R + (e % 10 ? e < -126 ? 2 : 4 : 8) * u]);
    spokes(thin, .6, SOFT);
    spokes(thick, 1, INK);
    for (let i = 1; i < 7; i++)
      arc(R - 7 * u - i * i * .75 * u, -SPAN / 2, SPAN / 2, .5, `rgba(43,72,150,${.3 - i * .04})`);
    const band = (a, b, colour) => {
      c.beginPath();
      c.arc(X, Y, R - 3.5 * u, a - PI / 2, b - PI / 2);
      c.lineCap = 'butt';
      c.lineWidth = 7 * u;
      c.strokeStyle = colour;
      c.stroke();
      c.lineCap = 'round';
    };
    const metal = c.createConicGradient(2.3, X, Y);
    for (const [q, z] of METAL) metal.addColorStop(q, z);
    band(-SPAN / 2, SPAN / 2, '#e3eaf4');
    const named = [], bright = i => i === place || i === goal || i === aim;
    spots.forEach((a, i) => PLACES[i][0]
      && k.star(...at(a, R + 6 * u), (bright(i) ? 9 : 6.5) * u, bright(i) ? BRASS : INK));
    if (!small)
      [place, goal, aim, ...FIRST].forEach(i => {
        const name = PLACES[i]?.[0];
        if (
          !name
          || named.some(j => Math.abs(spots[i] - spots[j]) * (R + 21 * big) < (
              (name.length + PLACES[j][0].length) * 4 + 8
            )
            * big)
        )
          return;
        named.push(i);
        k.text(name, ...at(spots[i], R + 21 * big), {
          size: 12 * big,
          weight: bright(i) ? 600 : 500,
          colour: bright(i) ? GOLD : SOFT,
          align: 'center',
          turn: spots[i],
          halo: false
        });
      });
    [['0', -1, 13], ['∞', 1, 19]].forEach(([text, side, size]) => {
      const [x, y] = at(side * SPAN / 2, R);
      k.text(text, x, y + 14 * big, { size: size * big, colour: SOFT, align: 'center', halo: false });
    });

    // what the lights are worth: the first eight lay their doublings end to end, the others send a thread to their
    // mark
    const hand = angle(odd ? HIGH : size(stored)), end = R - 8 * u, clear = clamp(1 - 2.4 * fast, 0, 1);
    band(-SPAN / 2, hand, metal);
    if (on(0)) band(-SPAN / 2, hand, 'rgba(200,36,43,.35)');
    for (let i = 1, e = -127; i < 9 && !odd; i++)
      if (on(i)) {
        if (i === told) band(angle(e), angle(e + 2 ** (8 - i)), 'rgba(255,190,70,.75)');
        e += 2 ** (8 - i);
        if (e < E) spokes([[angle(e), R - 7 * u, R]], 1, '#5d4418');
      }
    arc(R, -SPAN / 2, SPAN / 2, 1, INK);
    arc(R - 7 * u, -SPAN / 2, SPAN / 2, .7, '#8a6a30');
    const course = (i, x) => at(mix(L[i][3], angle(E + 8 - i), x), mix(ring, end, x + .06 * Math.sin(x * TAU))),
      eye = course(20, FAN / (FAN + K));  // all threads run through one eyelet
    const thread = (i, grown) => {
      const n = 8 + Math.ceil(Math.abs(angle(E + 8 - i) - L[i][3]) * 14);
      for (let j = 0; j <= n * grown; j++) c[j ? 'lineTo' : 'moveTo'](...course(i, j / n));
    };
    const threads = (list, width, colour, alpha) => {
      c.beginPath();
      for (const i of list) thread(i, still ? 1 : soft(since * 1.3 - (i - 9) * .03));
      c.globalAlpha = alpha * clear;
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.stroke();
      c.globalAlpha = 1;
    };
    if (!odd && clear) {
      threads(L.map((_, i) => i).filter(i => i > 8 && on(i)), .7, BRASS, .5);
      threads([31], .9, BLUE, .8);
      if (told > 8) {
        if (!on(told)) c.setLineDash([3, 5]);
        threads([told], 1.6, told < 31 ? BRASS : BLUE, 1);
        c.setLineDash([]);
      }
      c.globalAlpha = clear;
      k.dot(...eye, 2.6 * u, '#fffaf0');
      k.ring(...eye, 2.6 * u, { width: 1, colour: BRASS });
      c.globalAlpha = 1;
    }
    const needle = (a, from, to, half, dark, light) => { // two facets, like the needle of a compass
      const [A, Z] = [at(a, from), at(a, to)], belly = mix(from, to, .34);
      [[-1, light], [1, dark]].forEach(([side, colour]) => {
        c.beginPath();
        c.moveTo(...A);
        c.lineTo(...at(a + side * half / belly, belly));
        c.lineTo(...Z);
        c.fillStyle = colour;
        c.fill();
      });
    };
    if (!odd) needle(angle(E - 23), R * .938, R + 8 * u, 2 * u, BLUE, '#8fa5ea');
    k.glow(...at(hand, R), 19 * u, LIGHT, .8);
    needle(hand, R * .9, R + 10 * u, 3.2 * u, tone, on(0) ? '#f0a3a0' : '#e6c67f');

    // the lights themselves. While the number runs, each is as bright as it was on average over the last moments
    const past = s.free || still ? [bits] : [0, .03, .06, .09, .12].map(d => bitsOf(trip(s, time - d).v));
    L.forEach((l, i) => l.push(past.reduce((n, b) => n + (b >>> 31 - i & 1), 0) / past.length));
    const round = (M, part) => {
        c.beginPath();
        for (const [x, y, r] of M) {
          const q = part || r;
          c.moveTo(x + q, y);
          c.arc(x, y, q, 0, TAU);
        }
      },
      dark = L.filter(l => l[4] <= .5);
    arc(ring, L[0][3], L[31][3], .6, 'rgba(20,26,51,.22)');
    round(L);
    c.fillStyle = '#f1f5fa';
    c.fill();
    for (const [M, colour, [halo, ...fire]] of [[L.slice(0, 1), RED, EMBER], [L.slice(1), BRASS, FIRE]]) {
      const shining = M.filter(l => l[4]), g = c.createRadialGradient(0, 0, 0, 0, 0, 3);
      if (!shining.length) continue;  // one flame for all, moved and scaled to each light
      fire.forEach((z, i) => g.addColorStop([.08, .22, .333][i], z));
      g.addColorStop(.334, `rgba(${halo},.42)`);
      g.addColorStop(1, `rgba(${halo},0)`);
      for (const [x, y, r, , bright] of shining) {
        c.save();
        c.translate(x, y);
        c.scale(r, r);
        c.globalAlpha = 1 - (1 - bright) ** 2;
        c.fillStyle = g;
        c.fillRect(-3, -3, 6, 6);
        c.restore();
      }
      c.beginPath();
      for (const [x, y, r, , bright] of shining)
        for (const z of [-r, r]) {
          c.moveTo(x - r * .17 * bright, y + z);
          c.lineTo(x, y + z * 2);
          c.lineTo(x + r * .17 * bright, y + z);
        }
      c.fillStyle = colour;
      c.fill();
      round(shining.filter(l => l[4] > .5));
      c.lineWidth = .8;
      c.strokeStyle = colour;
      c.stroke();
    }
    round(dark);
    c.lineWidth = .8;
    c.strokeStyle = GREY;
    c.stroke();
    round(dark, .8 * u);
    c.fillStyle = GREY;
    c.fill();
    const under = ring - 17 * u,
      share = (power(bits) ? 1 : 0) + (bits & 0x7fffff) / 2 ** 23,
      digits = 10 ** (tight ? 2 : R < 330 ? 4 : 7);
    for (const [i, j, text] of [
      [0, 0, on(0) ? '−' : '+'],
      [1, 8, odd ? '' : `2${raised(E)}`],
      [9, 31, odd ? '' : `× ${(Math.floor(share * digits) / digits).toFixed(Math.log10(digits))}`]
    ]) {
      const a = L[i][3] - 7 * u / R, b = L[j][3] + 7 * u / R, m = (a + b) / 2;
      arc(under, a, b, .8, INK);
      spokes([[a, under, under + 4 * u], [b, under, under + 4 * u]], .8, INK);
      const size = tight && i !== 1 ? 12 : 14 * big, [x, y] = at(m, under - (tight ? 9 : 14 * big));
      say(text, x, y, { size, weight: 600, colour: i || !on(0) ? INK : RED, align: m > .2 ? 'right' : 'left' });
    }

    // the ruler of the neighbours, pulled past under the needle. The longer a mark, the more lights at the end of its
    // number are dark
    const reach = tight ? .66 : 1.02, px = scale(v) / rul, T = [[], [], []], half = bits & 0x7fffffff;
    arc(rul, -reach, reach, 1, INK);
    arc(rul - 21 * u, -reach, reach, .5, 'rgba(20,26,51,.3)');
    if (fast) {
      const blur = [];
      for (let a = 0; a < reach; a += .012) blur.push([a, rul, rul - 4.5 * u], [-a, rul, rul - 4.5 * u]);
      spokes(blur, .8, INK, .3 * fast);
    }  // too fast to tell the marks apart
    if (!odd && clear) {
      for (const side of [-1, 1])
        for (let n = side < 0 ? 0 : 1; n < 90; n++) {
          const m = half + n * side, a = (minus(bits) * numberOf(m) - v) * px;
          if (m < 0 || m >= 0x7f800000 || Math.abs(a) > reach) break;
          let z = 0;
          while (z < 5 && !(m >> z & 1)) z++;
          T[Math.abs(a) < .5 ? 0 : Math.abs(a) < .85 ? 1 : 2].push([a, rul, rul - (4.5 + z * 3) * u]);
          if (m && !(m & 0x7fffff)) k.star(...at(a, rul - 29 * u), 7 * u, RED);
        }
      T.forEach((l, i) => spokes(l, .9, INK, clear * [1, .62, .3][i]));
      const a = (stored - v) * px, b = a + minus(bits) * gap * px;
      arc(rul + 4 * u, Math.min(a, b), Math.max(a, b), 1.8 * u, BLUE);
    }
    needle(0, rul + 27 * u, rul + 6 * u, 3 * u, BRASS, '#e6c67f');

    // what it says
    const line = tight ? 12 : 13 * big,
      a = Math.abs(stored),
      passed = PLACES.findLast(z => z[0] && z[3] <= a),
      before = (bits ^ 1 << 31 - told) >>> 0,
      plain = told >= 0 && !odd && power(bits) && power(before) % 255;
    const where = place != null ? PLACES[place][1]
      : a !== a ? 'nowhere'
      : a === Infinity ? 'farther than everything'
      : !a ? 'here'
      : passed ? passed[2]
      : 'smaller than an atom';
    const does = !told ? 'turns it round'
      : told < 9 ? `${on(told) ? 'doubles' : 'halves'} it ${times(2 ** (8 - told))}`
      : `${on(told) ? tight ? '+' : 'adds' : tight ? '−' : 'takes away'} ${length(2 ** (E + 8 - told))}`;
    say(where + (on(0) && a && !tight ? ', the other way' : ''), X, Y - R * .235, {
      size: line,
      weight: 600,
      colour: GOLD
    });
    say(figures(stored, bits), X, Y - R * .1, {
      size: (small ? 17 : clamp(R * .088, 19, 36 * big)) * (a === Infinity ? 1.8 : 1),
      weight: 330,
      room: R * 1.38
    });
    if (plain)
      say((tight ? '' : 'this light ') + does, X, Y + R * .03, {
        size: line,
        colour: told < 31 ? told ? GOLD : RED : BLUE
      });
    else if (!odd)
      say(tight ? `gap: ${length(gap)}` : `the next number is ${length(gap)} farther`, X, Y + R * .03, {
        size: line,
        colour: BLUE
      });
  }
};
