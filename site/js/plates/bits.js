/* One number written with 32 lights: this is how every computer keeps it (IEEE 754, single precision). Here the
   number is a distance in kilometres. A light that is on is a white star in a black round, one that is off an empty
   ring. Light 1 is the sign. Lights 2 to 9 are worth 128, 64, 32 ... 1 doublings: laid end to end, as black pieces in
   the white rim, they carry the hand along the scale, where every mark is twice as far as the one before; its edge has
   a field for every ten doublings. The other 23 add the rest, and each sends a thread to the mark it is worth, half of
   what the light before it is worth. The last one is the smallest step there is, the gap to the next number. Red is
   this gap and nothing else: its thread and its needle, always 23 marks behind the hand, so that it grows as the
   number grows, and its place on the white ruler in the middle, which shows the real neighbours of the number. What
   lies between two marks of the ruler cannot be written at all; at a star the gap doubles.

   To change it: PLACES are the stops (name on the scale, what is said there, what is said behind it, kilometres),
   TOUR is their order, GO and STAY are seconds. */
import { INK, SOFT, LIGHT, HERS, RED, PI, TAU, FACE, READ, clamp, font as letters, mix, smooth } from './kit.js';
import { glint } from '../draw.js';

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
  FAN = PI * 186 / 180 / 33.2;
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
  const [n, unit] = g > 1e11 ? [g / YEAR, 'light-years']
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
  label: 'A round instrument with 32 small lights that together write one number, a distance in kilometres. A '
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
      tight = R < 250,
      fat = small ? .72 : 1,
      zone = small ? 4.5 : 7 * big,
      brim = R - zone,                                            // the white rim: a divided edge, and the scale
      sea = brim - (small ? 5.5 : 9 * big);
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
    const told = s.free && time < s.lit + 4 || near === s.light ? s.light : -1;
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
    const say = (text, x, y, { size, weight = 500, colour = INK, align = 'center', room = 1e9, face = READ }) => {
      const T = text.split('^'), tall = [size, Math.max(12.5, size * .6)];
      if (T.length < 2 && room > 1e8) return k.text(text, x, y, { size, weight, colour, align, face, halo: false });
      const W = T.map((z, i) => { c.font = letters(tall[i % 2], weight, face); return c.measureText(z).width; });
      const sum = W.reduce((n, z) => n + z, 0);
      if (sum > room) return say(text, x, y, { size: size * room / sum, weight, colour, align, face });
      x -= sum * { left: 0, center: .5, right: 1 }[align];
      T.forEach((z, i) => {
        k.text(z, x, y - (i % 2) * size * .42, { size: tall[i % 2], weight, colour, face, halo: false });
        x += W[i];
      });
    };
    c.lineCap = 'round';
    c.lineJoin = 'round';

    // the dial: the blue half of a disc in a white rim, cut off straight below
    const ends = [-SPAN / 2, SPAN / 2],
      sector = (r, r1) => {
        c.beginPath();
        c.arc(X, Y, r, ends[0] - PI / 2, ends[1] - PI / 2);
        if (r1) c.arc(X, Y, r1, ends[1] - PI / 2, ends[0] - PI / 2, true);
        c.closePath();
      },
      pen = (width, colour = INK) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      },
      // a piece of the scale, or of its edge
      band = (a, b, colour, r = sea, r1 = brim) => {
        c.beginPath();
        c.arc(X, Y, r1, a - PI / 2, b - PI / 2);
        c.arc(X, Y, r, b - PI / 2, a - PI / 2, true);
        c.closePath();
        c.fillStyle = colour;
        c.fill();
      };
    sector(sea);
    c.fillStyle = HERS;
    c.fill();
    sector(R, sea);
    c.fillStyle = LIGHT;
    c.fill();
    for (let e = LOW + 9; e < HIGH; e += 20) band(angle(e), angle(Math.min(HIGH, e + 10)), INK, brim, R);
    const named = [], bright = i => i === place || i === goal || i === aim;
    spots.forEach((a, i) => PLACES[i][0]
      && k.star(...at(a, R + 9 * u), (bright(i) ? 12 : 8) * u, INK));
    if (!small)
      [place, goal, aim, ...FIRST].forEach(i => {
        const name = PLACES[i]?.[0];
        if (
          !name
          || named.some(j => Math.abs(spots[i] - spots[j]) * (R + 24 * big) < (
              (name.length + PLACES[j][0].length) * 4.2 + 8
            )
            * big)
        )
          return;
        named.push(i);
        k.text(name, ...at(spots[i], R + 24 * big), {
          size: 13 * big,
          weight: bright(i) ? 700 : 500,
          colour: bright(i) ? INK : SOFT,
          align: 'center',
          turn: spots[i],
          halo: false
        });
      });
    [['0', -1, 14], ['∞', 1, 21]].forEach(([text, side, size]) => {
      const [x, y] = at(side * SPAN / 2, (R + sea) / 2);
      k.text(text, x, y + 14 * big, { size: size * big, weight: 600, align: 'center', halo: false });
    });

    // what the lights are worth: the first eight lay their doublings end to end, the others send a thread to their
    // mark
    const hand = angle(odd ? HIGH : size(stored)), end = sea - 1, clear = clamp(1 - 2.4 * fast, 0, 1), joints = [];
    band(ends[0], hand, INK);
    for (let i = 1, e = -127; i < 9 && !odd; i++)
      if (on(i)) {
        const from = angle(e), to = angle(e + 2 ** (8 - i));
        if (i === told) band(from + 1.5 / R, to - 1.5 / R, LIGHT, sea + 2 * fat, brim - 1.6 * fat);
        e += 2 ** (8 - i);
        if (e < E) joints.push([to, sea, brim]);
      }
    const thin = [], lit = [];
    for (let e = LOW; e <= HIGH; e += small ? 5 : 1)
      (angle(e) < hand ? lit : thin).push([
        angle(e),
        sea,
        sea + (e % 10 === -9 || e % 10 === 1 ? .72 : e % 5 ? .3 : .45) * (brim - sea)
      ]);
    c.lineCap = 'butt';
    spokes(thin, 1 * fat, INK);
    spokes(lit, .9 * fat, LIGHT);
    spokes(joints, 2.4 * fat, LIGHT);
    c.lineCap = 'round';
    arc(brim, ...ends, 1.2 * fat, INK);
    sector(R);
    pen(1.8 * fat);
    sector(sea);
    pen(2.4 * fat);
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
      threads(L.map((_, i) => i).filter(i => i > 8 && i < 31 && on(i)), 1 * fat, INK, 1);
      if (told > 8 && told < 31) {
        if (!on(told)) c.setLineDash([3, 5]);
        threads([told], 2.8 * fat, INK, 1);
        c.setLineDash([]);
      }
      threads([31], 3.8 * fat, LIGHT, 1);
      threads([31], (told > 30 ? 2.8 : 1.7) * fat, RED, 1);
      c.globalAlpha = clear;
      k.disc(...eye, 4.6 * u, LIGHT, 1.6 * fat);
      k.dot(...eye, 1.5 * u);
      c.globalAlpha = 1;
    }
    const needle = (a, from, to, half, dark, light) => { // two facets, like the needle of a compass
      const [A, Z] = [at(a, from), at(a, to)], belly = mix(from, to, .34), side = s => at(a + s * half / belly, belly);
      k.path([A, side(-1), Z, side(1)], true);
      pen(5 * fat, LIGHT);
      pen(2.2 * fat, dark);
      for (const [s, colour] of [[-1, light], [1, dark]]) {
        k.path([A, side(s), Z], true);
        c.fillStyle = colour;
        c.fill();
      }
    };
    if (!odd) needle(angle(E - 23), R * .885, R + 9 * u, 4 * u, RED, LIGHT);
    needle(hand, R * .868, R + 15 * u, 7 * u, INK, LIGHT);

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
      line = 1.5 * fat;
    arc(ring, L[0][3], L[31][3], 1 * fat, INK);
    round(L);
    c.fillStyle = HERS;
    c.fill();
    pen(line);
    c.beginPath();
    for (const [x, y, r, , bright] of L)
      if (bright > .04) { const q = (r + 1.1 * fat) * Math.sqrt(bright); c.moveTo(x + q, y); c.arc(x, y, q, 0, TAU); }
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    for (const [x, y, r, , bright] of L) if (bright > .5) glint(c, x, y, r * .98, .2);
    c.fillStyle = LIGHT;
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
      arc(under, a, b, 1.5 * fat, INK);
      spokes([[a, under, under + 5 * u], [b, under, under + 5 * u]], 1.5 * fat, INK);
      const size = tight && i !== 1 ? 12.5 : 14.5 * big, [x, y] = at(m, under - (tight ? 9 : 14 * big));
      say(text, x, y, { size, weight: 700, align: m > .2 ? 'right' : 'left' });
    }

    // the ruler of the neighbours, pulled past under the needle. The longer a mark, the more lights at the end of its
    // number are dark
    const reach = tight ? .66 : 1.02, px = scale(v) / rul, T = [[], [], []], half = bits & 0x7fffffff;
    const deep = rul - 22 * u, plate = () => {
      c.beginPath();
      c.arc(X, Y, rul, -reach - PI / 2, reach - PI / 2);
      c.arc(X, Y, deep, reach - PI / 2, -reach - PI / 2, true);
      c.closePath();
    };
    plate();
    c.fillStyle = LIGHT;
    c.fill();
    c.lineCap = 'butt';
    if (fast) {
      const blur = [];
      for (let a = 0; a < reach; a += .016) blur.push([a, rul, rul - 5 * u], [-a, rul, rul - 5 * u]);
      spokes(blur, 1 * fat, INK, clamp(2.4 * fast, 0, 1));
    }  // too fast to tell the marks apart
    if (!odd && clear) {
      for (const side of [-1, 1])
        for (let n = side < 0 ? 0 : 1; n < 90; n++) {
          const m = half + n * side, a = (minus(bits) * numberOf(m) - v) * px;
          if (m < 0 || m >= 0x7f800000 || Math.abs(a) > reach) break;
          let z = 0;
          while (z < 5 && !(m >> z & 1)) z++;
          T[z > 3 ? 2 : z > 1 ? 1 : 0].push([a, rul, rul - (5.5 + z * 3) * u]);
          if (m && !(m & 0x7fffff)) k.star(...at(a, deep - 11 * u), 8 * u, INK);
        }
      const a = (stored - v) * px, b = a + minus(bits) * gap * px;
      band(Math.min(a, b), Math.max(a, b), RED, rul - 5.5 * u, rul);
      T.forEach((l, i) => spokes(l, [1.1, 1.5, 2][i] * fat, INK, clear));
    }
    c.lineCap = 'round';
    plate();
    pen(1.8 * fat);
    k.path([at(0, rul + 1), at(-6 * u / rul, rul + 15 * u), at(6 * u / rul, rul + 15 * u)], true);
    c.fillStyle = INK;
    c.fill();

    // what it says
    const row = tight ? 13 : 14.5 * big,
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
    say(where + (on(0) && a && !tight ? ', the other way' : ''), X, Y - R * (tight ? .262 : .27), {
      size: row,
      weight: 600
    });
    say(figures(stored, bits), X, Y - R * .115, {
      size: (small ? 18 : clamp(R * .108, 19, 46 * big)) * (a === Infinity ? 1.8 : 1),
      face: FACE,
      room: R * 1.42
    });
    const low = Y + R * (tight ? .03 : .045);
    if (plain) say((tight ? '' : 'this light ') + does, X, low, { size: row, weight: told > 30 ? 600 : 500 });
    else if (!odd) { // with the sign of the gap before it
      const text = tight ? `gap ${length(gap)}` : `the next number is ${length(gap)} farther`, long = 15 * fat;
      c.font = letters(row, 500);
      const wide = c.measureText(text.replaceAll('^', '')).width * (text.includes('^') ? .96 : 1) + long;
      say(text, X + long / 2, low, { size: row });
      c.fillStyle = RED;
      if (!k.mute) c.fillRect(X - wide / 2 - long * .2, low - row * .42, long * .5, row * .76);
    }
  }
};
