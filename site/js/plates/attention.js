/* Nine words in two languages look at each other. This is self-attention, computed anew for every picture with small
   vectors made by hand, and strung like a harp: every word has sixty threads, and its attention decides how many of
   them go to which word. Each word has a query (what it looks for) and a key (what it offers). Query times key says
   how well two words fit; that is divided by the root of their length, which is two, and softmax turns the fits of
   one word into shares that add up to one. A thread goes to the word in whose share it falls, so the threads of a
   word are its shares, counted. What a word keeps for itself comes back in small arches. The light runs along the
   threads towards the one who looks, because that is where everything is collected.

   There are two heads, that is two ways of looking, and one can stand anywhere between them.
     meaning   query and key are the sense of the word in four numbers: way, toil, sky, little word. The same sense
               finds itself in the other language, and "the" finds nobody.
     grammar   query and key are the place of the word in its sentence, as a direction; besides, a small word looks
               for a noun and a noun for a small word.

   To change it: WORDS holds the vectors, GAIN how much each part counts, STAY how many seconds the light remains with
   one word. After every third word the head changes. */
import { SOFT, BRASS, RED, PI, TAU, FACE, clamp, mix, sides, smooth } from './kit.js';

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
  STAY = 4,
  DARK = '#7d5f2a';
const METAL = [
  '255,252,243', '229,208,166', '212,183,128', '245,234,208', '255,252,243', '236,218,180', '212,183,128',
  '245,234,208', '255,252,243'
];      // brass, all the way round

const { cos, sin, tan, atan2, hypot, abs, floor, round, min, max, exp } = Math,
  part = v => v - floor(v),
  turn = a => a - TAU * round(a / TAU);      // turn: an angle between -180 and 180 degrees
const soft = smooth, latin = a => `rgba(92,66,20,${a})`, english = a => `rgba(26,44,120,${a})`;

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
  c.font = `560 ${size}px ${FACE}`;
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
  label: 'Per aspera ad astra and through hardships to the stars stand on a brass ring. Every word strings its '
    + 'threads to the words it pays attention to, most of them to the one that fits best. The threads of one word '
    + 'after another light up in gold.',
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
    land: new Float32Array(ALL * THREADS)
  }),
  draw(k, s, o) {
    const { w, h, time: t, dt, still, small } = o,
      { c } = k,
      R = small ? (h - 46) / 2 : min(h * .445, h / 2 - 36),
      x0 = w / 2,
      y0 = small ? R + 4 : min(h * .488, h - R - 45),
      r = R * .85,
      mid = R * .925,
      size = max(12, R * .076),
      thin = clamp(r * .0031, .4, .95);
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
    s.ends.forEach((v, n) => s.ends[n] = v + turn(s.land[n] - v) * comb);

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

    // a thread is a part of the circle that meets the ring at right angles at both ends
    const bend = (i, n) => {
      const a = start(words[i], n),
        b = s.ends[i * THREADS + n],
        half = min(1.5705, abs(turn(b - a)) / 2),
        d = r * (1 - 4 / 3 * tan((PI / 2 - half) / 2) * tan(half));
      return [at(a, r), at(a, d), at(b, d), at(b, r)];
    };
    const string = i => {
        for (let n = 0; n < THREADS; n += small ? 2 : 1) {
          const [a, b, d, e] = bend(i, n);
          c.moveTo(...a);
          c.bezierCurveTo(...b, ...d, ...e);
        }
      },
      stroke = (width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      };

    // blue glass inside, and the ring of brass
    const glass = c.createRadialGradient(x0, y0, r * .2, x0, y0, r);
    [[0, 0], [.55, .025], [.85, .08], [1, .16]].forEach(([q, v]) => glass.addColorStop(q, `rgba(43,79,198,${v})`));
    k.dot(x0, y0, r, glass);
    const brass = c.createConicGradient(-2.4, x0, y0);
    METAL.forEach((v, i) => brass.addColorStop(i / (METAL.length - 1), `rgba(${v},.8)`));
    c.beginPath();
    c.arc(x0, y0, R, 0, TAU);
    c.arc(x0, y0, r, 0, TAU, true);
    c.fillStyle = brass;
    c.fill();
    k.ring(x0, y0, R, { width: 1.4, colour: DARK });
    k.ring(x0, y0, R * .985, { width: .5, colour: DARK });
    k.ring(x0, y0, r, { width: .8, colour: DARK });
    for (const [i, j] of [[0, LATIN], [ALL - 1, LATIN - 1]])
      k.star(
        ...at(words[i][0] + (words[i][1] + turn(words[j][0] - words[i][0]) - words[j][1]) / 2, mid),
        size * .5,
        RED
      );

    // everybody's threads, and in gold those of the one who looks
    c.lineCap = 'butt';
    c.beginPath();
    for (let j = 0; j < ALL; j++) if (j !== i) string(j);
    stroke(thin * .62, 'rgba(24,40,110,.42)');
    c.beginPath();
    string(i);
    stroke(thin * .62, 'rgba(24,40,110,.42)');
    if (open < 1) c.setLineDash([open * r * 2.4, r * 5]);
    stroke(small ? 2 : 3.4, `rgba(255,205,104,${.34 * lit})`);
    stroke(thin, `rgba(158,112,30,${lit})`);
    c.setLineDash([]);
    words.forEach(([a, half], j) => k.ring(x0, y0, r, {
      from: -a - half,
      to: half - a,
      width: (small ? 1.2 : 2) + (j === i ? 1 : 0),
      colour: (j < LATIN ? latin : english)(1)
    }));
    if (!still)
      for (let n = 3; n < THREADS; n += 7) {
        const [a, b, d, e] = bend(i, n),
          v = part(t / 2.6 + n * .618),
          z = sin(v * PI) * lit * soft(.7, 1.1, u),
          q = [0, 1].map(m => v ** 3 * a[m] + 3 * v * v * (1 - v) * b[m] + 3 * v * (1 - v) ** 2 * d[m]
            + (1 - v) ** 3 * e[m]);
        k.glow(...q, r * .06, '255,205,110', z);
        k.star(...q, r * .03 * z, DARK);
      }

    // the letters, darker the more attention they get, and how many threads arrive
    const mine = share[i], most = max(...mine);
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    c.font = `560 ${size}px ${FACE}`;
    for (const [q, j, a, lean] of letters) {
      c.save();
      c.translate(...at(a, mid));
      c.rotate(lean);
      c.fillStyle = (j < LATIN ? latin : english)(mix(.58, 1, j === i ? 1 : mine[j] / most * lit));
      c.fillText(q, 0, size * .355);
      c.restore();
    }
    if (w > 540)
      mine.forEach((v, j) => {
        if (v > .015)
          k.text(String(round(v * 100)), ...at(words[j][0], R + 17), {
            size: 12 + 5 * v,
            align: 'center',
            colour: DARK
          });
      });

    // the scale between the two heads
    const D = R * 1.045, to = q => PI * 1.5 + (q - .5) * .4;
    k.ring(x0, y0, D, { from: -to(1), to: -to(0), width: .9, colour: BRASS });
    c.beginPath();
    for (let q = 0; q <= 20; q++) {
      c.moveTo(...at(to(q / 20), D));
      c.lineTo(...at(to(q / 20), D + (q % 10 ? q % 5 ? 3 : 5 : 8)));
    }
    stroke(.8, BRASS);
    k.star(...at(to(s.head), D), 7, RED);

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
      c.font = `500 12px ${FACE}`;
      k.text(line, L, h - 9, { size: 12 * min(1, (M - L) / c.measureText(line).width) });
    } else {
      const big = max(20, w * .038), y = h - 16;
      k.text(WORDS[i][0].toLowerCase(), L, y - 18 - big * .9, { size: big, weight: 300, halo: false });
      k.text(per(top), L, y - 18, { size: 13, weight: 600 });
      k.text(per(i), L, y, { size: 12, colour: SOFT });
      k.text(head, M, y - big * .9, { size: big, weight: 300, halo: false, align: 'right', colour: DARK });
      if (w > 540)
        k.text(
          s.blur < -.4 ? 'sharp: the best fit takes all'
            : s.blur > .4 ? 'soft: everyone gets a little'
            : ['translations find each other', 'little words find their nouns', 'a little of both'][way],
          M,
          y,
          { size: 12, colour: SOFT, align: 'right' }
        );
    }
  }
};
