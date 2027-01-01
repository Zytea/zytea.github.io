/* Nine words in two languages look at each other. This is self-attention, computed anew for every picture with small
   vectors made by hand, and strung like a harp: every word has sixty threads, and its attention decides how many of
   them go to which word. Each word has a query (what it looks for) and a key (what it offers). Query times key says
   how well two words fit; that is divided by the root of their length, which is two, and softmax turns the fits of
   one word into shares that add up to one. A thread goes to the word in whose share it falls, so the threads of a
   word are its shares, counted. What a word keeps for itself comes back in small arches. Red lights run along the
   threads towards the one who looks, because that is where everything is collected.
   One language is black on white, the other white on black. The word that looks is printed the other way round.

   There are two heads, that is two ways of looking, and one can stand anywhere between them.
     meaning   query and key are the sense of the word in four numbers: way, toil, sky, little word. The same sense
               finds itself in the other language, and "the" finds nobody.
     grammar   query and key are the place of the word in its sentence, as a direction; besides, a small word looks
               for a noun and a noun for a small word.

   To change it: WORDS holds the vectors, GAIN how much each part counts, STAY how many seconds the light remains with
   one word. After every third word the head changes. */
import { FACE, HERS, INK, LIGHT, RED, SOFT, PI, TAU, bend, clamp, font, inked, mix, sides, smooth } from './kit.js';

const WORDS = [ // the word, [way, toil, sky, little word], its place in the sentence in degrees, is it a noun?
    ['PER', [.9, .5, -.1, .35], 0, 0],
    ['ASPERA', [0, 1.25, -.15, 0], 24, 1],
    ['AD', [.7, -.35, .5, .5], 78, 0],
    ['ASTRA', [0, -.15, 1.25, 0], 102, 1],
    ['THROUGH', [.95, .5, -.15, .3], 180, 0],
    ['HARDSHIPS', [.1, 1.25, -.1, 0], 204, 1],
    ['TO', [.7, -.3, .45, .55], 258, 0],
    ['THE', [.05, 0, .05, 1], 270, 0],
    ['STARS', [0, -.05, 1.25, 0], 282, 1]
  ],
  ALL = WORDS.length,
  LATIN = 4,
  THREADS = 60,
  GAIN = { sense: 2.9, place: 3.4, noun: 1.6 },
  STAY = 4;

const { cos, sin, tan, atan2, hypot, abs, floor, round, min, max, exp } = Math,
  part = v => v - floor(v),
  turn = a => a - TAU * round(a / TAU);      // turn: an angle between -180 and 180 degrees
const soft = smooth;

const sense = WORDS.map(q => q[1].map(x => x * GAIN.sense)),
  stand = WORDS.map(([, , a, noun]) => [
    cos(a * PI / 180) * GAIN.place, sin(a * PI / 180) * GAIN.place, noun ? GAIN.noun : 0, noun ? 0 : GAIN.noun
  ]);      // stand: the place, twice, a noun, a small word
const HEADS = [
  { query: sense, key: sense },
  { query: stand.map(([x, y, noun, small]) => [x, y, small, noun]), key: stand }
];
// how word i divides its attention. blur: 1 is the usual scale, less looks sharper, more looks softer
function shares(i, { query, key }, blur) {
  const fit = key.map(q => q.reduce((sum, x, n) => sum + x * query[i][n], 0) / Math.sqrt(q.length) / blur),
    top = max(...fit),
    e = fit.map(v => exp(v - top)),
    sum = e.reduce((a, b) => a + b);
  return e.map(v => v / sum);
}

// the two sentences round the ring, the Latin one above, the English one below. Every word gets a sector as wide as
// its letters and the same air for all. A place is an angle, 0 is on the right and it grows against the clock
function inscribe(c, size, mid) {
  c.font = `620 ${size}px ${FACE}`;
  const gap = size * .28,
    wide = WORDS.map(([s]) => [...s].map(q => c.measureText(q).width + gap)),
    long = wide.map(q => q.reduce((a, b) => a + b, 0)),
    star = size * 1.5,
    letters = [],
    words = [];
  const air = (TAU * mid - star * 2 - long.reduce((a, b) => a + b)) / ALL,
    sum = (from, to) => long.slice(from, to).reduce((m, v) => m + v + air, 0);
  for (const [from, to, side] of [[0, LATIN, -1], [LATIN, ALL, 1]]) {
    let a = (side < 0 ? PI / 2 : PI * 1.5) - side * sum(from, to) / mid / 2;
    for (let i = from; i < to; i++) {
      const half = (long[i] + air) / mid / 2;
      words[i] = [a + side * half, half - .012];
      let q = a + side * air / mid / 2;
      a += side * half * 2;
      [...WORDS[i][0]].forEach((s, n) => {
        q += side * wide[i][n] / mid / 2;
        letters.push([s, i, q, side > 0 ? PI * 1.5 - q : PI / 2 - q]);
        q += side * wide[i][n] / mid / 2;
      });
    }
  }
  return [letters, words];
}

// where the threads of word i start and where they land. First those for the words on its left side, from near to
// far, then its own, then those for the right side: like this no two of them cross
const start = ([a, half], n) => a + half * (1 - (2 * n + 1) / THREADS);
function deal(i, row, words, land) {
  const far = words.map(([a], j) => j === i ? 5 : (turn(a - words[i][0]) + 10) % 10);
  let sum = 0, n = 0;
  for (const j of far.map((_, j) => j).sort((a, b) => far[a] - far[b])) {
    const first = n;
    sum += row[j];
    while (n < THREADS && (n + .5) / THREADS < sum) n++;
    for (let m = first; m < n; m++)
      land[i * THREADS + m] = j === i
        ? start(words[i], first + n - 1 - m)
        : words[j][0] + words[j][1] * ((2 * (m - first) + 1) / (n - first) - 1) * .94;
  }
}

export default {
  ratio: 1.08,
  label: 'Per aspera ad astra and through hardships to the stars stand on a ring, one half black on white, the other '
    + 'white on black. Every word strings its threads to the words it pays attention to, most of them to the one that '
    + 'fits best. The threads of one word after another turn white.',
  hint: 'Tap a word, or drag from meaning to grammar',
  start: () => ({
    pick: -1,
    since: 0,
    seen: '',
    until: 0,
    head: null,
    blur: 0,
    held: -99,
    ends: null,
    sheet: null,
    size: '',
    moved: false,
    land: new Float32Array(ALL * THREADS)
  }),
  draw(k, s, o) {
    const { w, h, time: t, dt, still, small } = o,
      { c } = k,
      R = small ? (h - 46) / 2 : min(h * .445, h / 2 - 36),
      x0 = w / 2,
      y0 = small ? R + 4 : min(h * .488, h - R - 45),
      fat = small ? .72 : 1,
      zone = small ? 4.5 : 7,
      r = R * (small ? .83 : .85),
      mid = (r + R - zone) / 2,
      type = small ? 13 : max(13.5, w * .0195),
      size = max(12.5, R * .076);
    const at = (a, d) => [x0 + cos(a) * d, y0 - sin(a) * d],
      [letters, words] = inscribe(c, size, mid),
      pulled = o.drag[0] || o.drag[1],
      ease = v => dt && !still ? 1 - exp(-dt * v) : 1;

    // dragging sideways mixes the heads, up or down it looks sharper or softer; left alone, both go back to their
    // calm round: three words by meaning, three by grammar
    const wish = still ? 0 : (t / STAY / 3 % 2) >= 1 ? 1 : 0;
    s.head ??= wish;
    if (pulled) {
      s.head = clamp(s.head + o.drag[0] / R, 0, 1);
      s.blur = clamp(s.blur + o.drag[1] / R * 2, -2, 2);
      s.held = t;
    } else if (!still && t - s.held > 12) {
      const e = ease(2.2);
      s.head = mix(s.head, wish, e);
      s.blur = mix(s.blur, 0, e);
    }
    const share = WORDS.map((_, i) => {
      const a = shares(i, HEADS[0], 2 ** s.blur), b = shares(i, HEADS[1], 2 ** s.blur);
      return a.map((v, j) => mix(v, b[j], s.head));
    });
    share.forEach((row, i) => deal(i, row, words, s.land));
    const comb = ease(5);
    s.ends ||= s.land.slice();
    let far = 0;
    s.ends.forEach((v, n) => { const way = turn(s.land[n] - v); far = max(far, abs(way)); s.ends[n] = v + way * comb; });
    const moves = far > .002;
    if (!moves) s.ends.set(s.land);

    // who looks: the word one points at, or one after the other
    const p = o.pointer, now = p ? p.map(round).join() : '';
    if (p && now !== s.seen && !pulled && hypot(p[0] - x0, p[1] - y0) > r * .3) {
      const a = atan2(y0 - p[1], p[0] - x0),
        gap = words.map(([b, half]) => abs(turn(a - b)) - half),
        i = gap.indexOf(min(...gap));
      if (i !== s.pick) { s.pick = i; s.since = t; }
    }
    s.seen = now;
    if (p) s.until = t + 5; else if (t > s.until) s.pick = -1;
    const own = s.pick >= 0,
      i = own ? s.pick : still ? LATIN - 1 : floor(t / STAY) % ALL,
      u = own ? t - s.since : t % STAY,
      open = still || own && !dt ? 1 : soft(0, 1, u),
      lit = own || still ? 1 : 1 - soft(STAY - .4, STAY, u);

    // a thread is a part of the circle that meets the ring at right angles at both ends. The flatter it is, the fewer pieces it is made of
    const thread = (i, n) => {
      const a = start(words[i], n),
        b = s.ends[i * THREADS + n],
        half = min(1.5705, abs(turn(b - a)) / 2),
        d = r * (1 - 4 / 3 * tan((PI / 2 - half) / 2) * tan(half));
      return [at(a, r), at(a, d), at(b, d), at(b, r)];
    };
    const pieces = (i, n) => {
      const half = min(1.5, abs(turn(s.ends[i * THREADS + n] - start(words[i], n))) / 2);
      return clamp(Math.ceil((PI - 2 * half) * Math.sqrt(r * tan(half)) * 1.2), 4, 44);
    };
    const back = (i, n) => abs(turn(s.ends[i * THREADS + n] - words[i][0])) < words[i][1],
      stroke = (width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      },
      // the threads of word i. some: only those that come back to it, or only those that do not
      string = (i, some) => {
        for (let n = 0; n < THREADS; n += small ? 2 : 1) if (some === undefined || back(i, n) === some) bend(c, thread(i, n), pieces(i, n));
      };

    // the blue round, and everybody's threads. There are hundreds of them, but they rest most of the time: so they lie on a sheet of their own,
    // and it is only drawn anew while they move
    k.disc(x0, y0, r, HERS, 0);
    const sharp = c.getTransform().a, size0 = `${w} ${h} ${sharp}`;
    if (moves || s.moved || s.size !== size0) {
      if (s.size !== size0) s.sheet = new OffscreenCanvas(Math.ceil(w * sharp), Math.ceil(h * sharp)).getContext('2d');
      const g = s.sheet;
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      g.clearRect(0, 0, w, h);
      g.lineWidth = .8 * fat;
      g.strokeStyle = inked(.62, HERS);
      for (let j = 0; j < ALL; j++) for (let n = 0; n < THREADS; n += small ? 2 : 1) { g.beginPath(); bend(g, thread(j, n), pieces(j, n)); g.stroke(); }
      s.size = size0;
      s.moved = moves;
    }
    c.drawImage(s.sheet.canvas, 0, 0, w * sharp, h * sharp, 0, 0, w, h);
    c.lineCap = 'butt';
    // those of the one who looks: white with an ink edge. They come out of the word, and at the end they go back
    const out = open * lit;
    if (out > .01) {
      if (out < 1) c.setLineDash([out * r * 2.4, r * 5]);
      const near = 2 * words[i][1] * r / THREADS * (small ? 2 : 1);      // how far apart the threads leave the word
      for (const [some, a, b] of [[true, near * 1.5, near * .56], [false, small ? 3.2 : 3.5, small ? 1.7 : 1.9]]) {
        c.beginPath();
        string(i, some);
        stroke(min(a, 3.5), INK);
        stroke(min(b, 1.9), LIGHT);
      }
      c.setLineDash([]);
    }
    if (!still)
      for (let n = small ? 4 : 3; n < THREADS; n += small ? 8 : 7) {
        const [a, b, d, e] = thread(i, n),
          v = part(t / 2.6 + n * .618),
          z = sin(v * PI) * lit * soft(.7, 1.1, u),
          q = [0, 1].map(m => v ** 3 * a[m] + 3 * v * v * (1 - v) * b[m] + 3 * v * (1 - v) ** 2 * d[m]
            + (1 - v) ** 3 * e[m]);
        if (z > .05) { k.star(...q, (small ? 9 : 15) * z, LIGHT); k.star(...q, (small ? 6 : 10.5) * z, RED); }
      }

    // the ring: one language on white, the other on black, and the word that looks the other way round. On its inner
    // edge a pin for every thread
    const between = (i, j) => words[i][0] + (words[i][1] + turn(words[j][0] - words[i][0]) - words[j][1]) / 2,
      [J, K] = [between(0, LATIN), between(ALL - 1, LATIN - 1)],
      sector = (a, b, colour) => {
        c.beginPath();
        c.arc(x0, y0, R - zone, -a, -b, true);
        c.arc(x0, y0, r, -b, -a);
        c.closePath();
        c.fillStyle = colour;
        c.fill();
      };
    c.beginPath();
    c.arc(x0, y0, R - zone, 0, TAU);
    c.arc(x0, y0, r, 0, TAU, true);
    c.fillStyle = LIGHT;
    c.fill();
    sector(J, K + (K < J ? TAU : 0), INK);
    sector(words[i][0] - words[i][1], words[i][0] + words[i][1], i < LATIN ? INK : LIGHT);
    for (const side of [0, 1]) {
      c.beginPath();
      words.forEach(([a, half], j) => {
        if (j < LATIN === !side) for (let n = 0; n < THREADS; n += small ? 4 : 2) {
          const q = start([a, half], n);
          c.moveTo(...at(q, r));
          c.lineTo(...at(q, r + (n % 10 ? 2.6 : 4.6) * (small ? .7 : 1)));
        }
      });
      stroke(.9 * fat, side ? LIGHT : INK);
    }
    k.zebra(x0, y0, R - zone, R, 60, { width: 1.2 * fat });
    k.ring(x0, y0, R - zone - fat, { width: 1.4 * fat, colour: LIGHT, from: -K, to: -J });
    k.ring(x0, y0, R, { width: 1.8 * fat });
    k.ring(x0, y0, r, { width: 2.4 * fat });
    for (const a of [J, K]) {
      k.disc(...at(a, mid), size * .52, LIGHT, 1.8 * fat);
      k.star(...at(a, mid), size * .46);
    }
    k.ring(x0, y0, r, { from: -words[i][0] - words[i][1], to: words[i][1] - words[i][0], width: (small ? 3 : 5) * open, colour: RED });

    // the letters, and how many threads arrive
    const mine = share[i];
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = `620 ${size}px ${FACE}`;
    for (const [q, j, a, lean] of letters) {
      c.save();
      c.translate(...at(a, mid));
      c.rotate(lean);
      c.fillStyle = (j < LATIN) === (j === i) ? LIGHT : INK;
      c.fillText(q, 0, size * .355);
      c.restore();
    }
    if (w > 540)
      mine.forEach((v, j) => {
        if (v > .015)
          k.text(String(round(v * 100)), ...at(words[j][0], R + 15), {
            size: 13 + 6 * v,
            weight: 700,
            align: 'center'
          });
      });

    // the scale between the two heads
    const D = R + (small ? 5 : 11), to = q => PI * 1.5 + (q - .5) * .4;
    k.ring(x0, y0, D, { from: -to(1), to: -to(0), width: 1.6 * fat });
    c.beginPath();
    for (let q = 0; q <= 20; q++) {
      c.moveTo(...at(to(q / 20), D));
      c.lineTo(...at(to(q / 20), D + (q % 10 ? q % 5 ? 3 : 5 : 8) * (small ? .7 : 1)));
    }
    stroke(1.1 * fat, INK);
    k.disc(...at(to(s.head), D), small ? 3.6 : 5.6, LIGHT, 2 * fat);

    // in words
    const name = j => j === i ? 'itself' : `“${WORDS[j][0].toLowerCase()}”`,
      top = mine.reduce((m, v, j) => j !== i && (m < 0 || v > mine[m]) ? j : m, -1),
      per = j => `${round(mine[j] * 100)}% to ${name(j)}`,
      way = s.head < .35 ? 0 : s.head > .65 ? 1 : 2,
      head = ['meaning', 'grammar', 'in between'][way],
      [L, M] = sides(w, small);
    if (small) {
      const word = WORDS[i][0].toLowerCase(),
        line = `${way < 2 ? 'by ' : ''}${head}: “${word}”, ${per(mine[top] < .25 ? i : top)}`;
      c.font = font(type);
      k.text(line, L, h - 9, { size: type * min(1, (M - L) / c.measureText(line).width), halo: false });
    } else {
      const big = w * .035, y = h - 13, row = w * .029;
      k.text(WORDS[i][0].toLowerCase(), L, y - row * 2.05, { size: big, face: FACE, halo: false });
      k.text(per(top), L, y - row, { size: type, weight: 600, halo: false });
      k.text(per(i), L, y, { size: type, colour: SOFT, halo: false });
      k.text(head, M, y - row * (w > 540 ? 1.05 : 0), { size: big, face: FACE, halo: false, align: 'right' });
      if (w > 540)
        k.text(
          s.blur < -.4 ? 'sharp: the best fit takes all'
            : s.blur > .4 ? 'soft: everyone gets a little'
            : ['translations find each other', 'little words find their nouns', 'a little of both'][way],
          M,
          y,
          { size: type, colour: SOFT, align: 'right', halo: false }
        );
    }
  }
};
