/* Two hundred years of science fiction as an orrery: a blue disc in a divided rim, and seven works on it that go round
   one question. How far out a work stands says when it first came out; the middle is the year 1700, and the scale
   underneath gives the others. They move as planets do, the near ones faster (Kepler: the time of a turn grows with the
   distance to the power of 1.5). Every body is a white globe, cut like a wood engraving, with its light from the
   question in the middle, and plays a small thing that happens in the book. An arch joins two works that share a
   question. The one that is spoken of is drawn in red from the older work to the younger, a light runs along it, the
   two years on the scale are red as well, and the paths of the two works turn into white rails. The small stars are
   other books that these are read with, and the dots lead from a novel of 1908 to the year it tells of.

   To change it: WORKS, LINES and STARS are plain lists. A new work needs its year (that of the book), its name (han:
   the Chinese one, full: the whole title if the name is a short one), a place to start from (0 is in front, a quarter
   turn is the right side), how far its body reaches to the side (up: and upwards, if it is tall), one sentence and
   the body. In a question or a title | is the place for a new line. Questions and sentences have room for 40 letters
   on a small screen. */
import {
  INK, SOFT, LIGHT, HERS, AIR, RED, PI, TAU, FACE, SONG, clamp, font as letters, ink, mix, sides, smooth
} from './kit.js';

// FIRST: the year in the middle    LAST: at the rim    LEAN: how the disc hangs
const FIRST = 1700, LAST = 2030, LEAN = .17;
const { cos, sin, atan2, hypot, abs, floor, min } = Math,
  part = v => v - floor(v),
  list = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const soft = smooth, between = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f)];
const CL = cos(LEAN), SL = sin(LEAN);
const around = (x, y, a, r, flat = 1) => {
  const X = cos(a) * r, Y = sin(a) * r * flat;
  return [x + X * CL + Y * SL, y - X * SL + Y * CL];
};      // a point on a leaning circle
const skin = (x, y, r, lat, lon) => {
  const a = cos(lat) * sin(lon), b = sin(lat) * .94 + cos(lat) * cos(lon) * .34;
  return [x + r * (a * CL + b * SL), y + r * (b * CL - a * SL)];
};      // a point on a globe that nods a little

// a star with an edge, for what is light
const glint = (k, x, y, h, fill = LIGHT, width = 1.2, edge = INK) => {
  k.star(x, y, h, fill);
  k.c.lineWidth = width;
  k.c.lineJoin = 'miter';
  k.c.strokeStyle = edge;
  k.c.stroke();
  k.c.lineJoin = 'round';
};

// r: the size of the body    t: seconds    ball(x, y, size, bare): a globe, lit by the question in the middle. bare:
// with less on its dark side, for one that has a drawing of its own
const WORKS = [
  {
    year: 1818,
    name: 'Frankenstein',
    by: 'Mary Shelley',
    at: 3.3,
    side: 2,
    says: 'A maker and his creature, bound for life',
    body(k, x, y, r, t, ball) {  // the smaller one sewed the larger together
      const { c } = k,
        a = t * .3,
        m = around(x, y, a, r * 1.5, .45),
        n = around(x, y, a + PI, r * .3, .45),
        maker = () => ball(...m, r * .42);
      if (sin(a) < 0) maker();
      ball(...n, r, true);
      const seams = [list(9, i => [mix(-1.3, 1.3, i / 8), .5]), list(6, i => [-.3, mix(.4, -1.25, i / 5)])];
      seams.forEach(P => k.line(P.map(q => skin(...n, r, ...q)), r * .075, INK));
      c.beginPath();
      seams.forEach((P, s) => P.slice(1, s ? 6 : 8).forEach(([u, v]) => {
        const d = .2, [A, B] = s ? [[u - d, v], [u + d, v]] : [[u, v - d], [u, v + d]];
        c.moveTo(...skin(...n, r, ...A));
        c.lineTo(...skin(...n, r, ...B));
      }));
      c.lineWidth = r * .06;
      c.strokeStyle = INK;
      c.stroke();
      if (sin(a) >= 0) maker();
    }
  },
  {
    year: 1896,
    name: 'Doctor Moreau',
    full: 'The Island of|Doctor Moreau',
    by: 'H. G. Wells',
    at: 5.05,
    side: 1.6,
    says: 'Animals carved into men, turning back',
    body(k, x, y, r, t, ball) {  // the stripes grow back
      for (let i = 0; i < 2; i++) {
        const p = part(t * .1 + i / 2);
        k.ring(x, y + r * .4, r * (1.02 + p * .85), {
          flat: .5,
          turn: -LEAN,
          width: r * .075 * (1.2 - p),
          colour: ink(min(1, 3 - 3 * p))
        });
      }
      ball(x, y, r, true);
      const wild = .75 - .25 * cos(t * .4);
      for (let i = -4; i < 4; i++)
        for (const s of [-1, 1])
          k.taper(
            list(9, n => skin(
              x,
              y,
              r,
              i * .34 + s * .08 + .06 * sin(n * .9),
              s * (1.32 - n / 8 * (1.5 + .3 * sin(i * 5 + s)) * wild)
            )),
            r * .19,
            .3,
            INK
          );
    }
  },
  {
    year: 1908,
    name: 'The New Age',
    han: '新纪元',
    by: 'Biheguan Zhuren',
    at: 2.2,
    side: 2.1,
    up: 2.2,
    says: 'A war in the year 1999, imagined in 1908',
    body(k, x, y, r, t, ball) {  // thirty balloons with mirrors set a fleet on fire
      const { c } = k,
        to = [x + r * .2 * sin(t * .3), y - r * .3],
        P = list(30, i => {
          const a = PI + (i + .5) / 30 * PI;
          return [x + cos(a) * r * 2, y + sin(a) * r * 1.7 - r * .2];
        });
      const rays = (colour, width) => {
        c.beginPath();
        P.forEach(q => { c.moveTo(...q); c.lineTo(...to); });
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      };
      rays(LIGHT, r * .05);
      ball(x, y, r * .9);
      c.save();
      c.beginPath();
      c.arc(x, y, r * .9, 0, TAU);
      c.clip();
      rays(INK, r * .035);
      c.restore();
      P.forEach(q => k.dot(...q, r * .1, INK));
      glint(k, ...to, r * (.5 + .05 * sin(t * 6)), LIGHT, r * .09);
    }
  },
  {
    year: 1932,
    name: 'Brave New World',
    by: 'Aldous Huxley',
    at: .15,
    side: 2.4,
    says: 'Ninety-six twins, and everyone is happy',
    body(k, x, y, r, t, ball) {  // count them: four rings of twenty-four
      const twins = near => {
        k.c.beginPath();
        for (let i = 0; i < 96; i++) {
          const a = i / 24 * TAU + t * .06;
          if (sin(a) > 0 !== near) continue;
          const [u, v] = around(x, y, a, r * (1.42 + floor(i / 24) * .29), .42), z = r * .066;
          k.c.moveTo(u + z, v);
          k.c.arc(u, v, z, 0, TAU);
        }
        k.c.fillStyle = INK;
        k.c.fill();
      };
      twins(false);
      ball(x, y, r * .95);
      twins(true);
    }
  },
  {
    year: 1980,
    name: 'To be a Dragon',
    han: '望子成龙',
    full: 'Want the Son|to be a Dragon',
    by: 'Zhang Xiguo',
    at: 1.42,
    side: 2.1,
    says: 'The plan gives every family 1.2 children',
    body(k, x, y, r, t, ball) {  // one moon and a fifth of one
      const { c } = k,
        a = t * .3,
        m = around(x, y, a, r * 1.75, .55),
        n = around(x, y, a + PI, r * 1.75, .55),
        moons = near => {
          if (sin(a) > 0 === near) ball(...m, r * .36);
          else {
            k.disc(...n, r * .36, HERS, 0);
            k.ring(...n, r * .36, { width: r * .06, dash: [r * .09, r * .14] });
            c.beginPath();
            c.moveTo(...n);
            c.arc(...n, r * .36, -PI / 2, -PI / 2 + TAU / 5);
            c.fillStyle = INK;
            c.fill();
          }
        };
      moons(false);
      k.ring(x, y, r * 1.75, { flat: .55, turn: -LEAN, width: r * .055 });
      ball(x, y, r * .95);
      moons(true);
    }
  },
  {
    year: 1999,
    name: 'The Alien Realm',
    han: '异域',
    by: 'He Xi',
    at: 2.72,
    side: 1.9,
    says: 'A farm where a year passes in ten minutes',
    body(k, x, y, r, t, ball) {  // a moon in a hurry
      const run = list(40, i => {
          const a = i / 39 * 9 + t * 3;
          return [around(x, y, a, r * (1.25 + i * .012), .42), sin(a) > 0];
        }),
        draw = near => run.forEach(([q], i) => {
          if (i && run[i][1] === near)
            k.line([run[i - 1][0], q], .2 + i * r * .0042, INK);
        });
      draw(false);
      ball(x, y, r * .95);
      draw(true);
      k.disc(...run[39][0], r * .2, LIGHT, r * .07);
    }
  },
  {
    year: 2002,
    name: 'Six Worlds',
    han: '六道众生',
    full: 'Transmigration throughout|Six Worlds',
    by: 'He Xi',
    at: 4.05,
    side: 1.4,
    says: 'Six Earths in one and the same place',
    body(k, x, y, r, t) {  // and one man who can cross them
      const p = t / 2.4,
        n = floor(p),
        hop = soft(.6, 1, part(p)),
        home = (i, far = .44) => [x + cos(i * TAU / 6) * r * far, y + sin(i * TAU / 6) * r * far];
      const z = r * .84, all = [0, 1, 2, 3, 4, 5].map(i => home(i));
      for (const q of all) k.disc(...q, z, HERS, r * .2, HERS);
      for (const q of all) k.dot(...q, z, LIGHT);
      for (const q of all) k.ring(...q, z, { width: r * .06 });
      for (let i = 0; i < 6; i++) { // the world he is in is dark, with the others as white lines
        const on = i === n % 6 ? 1 - hop : i === (n + 1) % 6 ? hop : 0;
        if (on < .02) continue;
        k.c.save();
        k.c.beginPath();
        k.c.arc(...all[i], z * on, 0, TAU);
        k.c.clip();
        k.dot(...all[i], z, INK);
        for (const q of all) k.ring(...q, z, { width: r * .06, colour: LIGHT });
        k.c.restore();
      }
      glint(k, ...home(n + hop, .98), r * .46, LIGHT, r * .08);
    }
  }
];
const LINES = [ // the two works, the name on the arch, the question
  [0, 1, 'making life', 'What does a maker|owe his creature?'],
  [1, 3, 'shaping minds', 'If a mind can be shaped,|whose is it?'],
  [3, 4, 'people by plan', 'Who decides|who is born?'],
  [4, 5, 'too many people', 'What if there are|too many of us?'],
  [5, 6, 'other worlds', 'What does|one more world cost?'],
  [0, 6, 'playing god', 'Can ambition|hold itself back?'],
  [0, 3, 'raised by books', 'Can books bring up|a human being?'],
  [2, 5, 'the year 1999', 'One dreams of it,|one was born in it'],
  [0, 2, 'science as magic', 'Where does magic end,|science begin?']
];
const STARS = [ // year, title, author, where it starts
  [1792, 'A Vindication of the|Rights of Woman', 'Mary Wollstonecraft', 5.6],
  [1859, 'On the Origin of Species', 'Charles Darwin', 6.1],
  [1859, 'On Liberty', 'John Stuart Mill', 1.9],
  [1863, 'Man’s Place in Nature', 'T. H. Huxley', 4.4],
  [1871, 'The Descent of Man', 'Charles Darwin', .9],
  [1894, 'Evolution and Ethics', 'T. H. Huxley', .8],
  [1895, 'The Time Machine', 'H. G. Wells', 3.6],
  [1897, 'The Invisible Man', 'H. G. Wells', 1.5],
  [1945, 'Animal Farm', 'George Orwell', 5.5],
  [1949, 'Nineteen Eighty-Four', 'George Orwell', 3.35],
  [1985, 'The Handmaid’s Tale', 'Margaret Atwood', .72]
];
// where a name can stand, seen from its body, the best first
const SEATS = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
const joins = (l, i) => l[0] === i || l[1] === i,
  least = (list, price) =>
    list.reduce((m, q, i) => { const e = price(q, i); return e < m[1] ? [i, e] : m; }, [0, Infinity])[0];

function under(p, at, stars, arches, r) { // what is at p: a work, a small star, an arch, or nothing
  const far = q => hypot(q[0] - p[0], q[1] - p[1]),
    near = (list, most) => { const i = least(list, far); return far(list[i]) < most ? i : -1; };
  return [
      ['work', near(at, r * 1.9)],
      ['star', near(stars, 12)],
      ['line', near(arches.map(P => P[least(P, far)]), 12)]
    ].find(q => q[1] >= 0)
    || null;
}

export default {
  ratio: 1.12,
  label: 'Seven works of science fiction, from Frankenstein in 1818 to a Chinese story of 2002, go round the '
    + 'question what is human as planets go round a star. The later a work, the farther out it is. Arches join '
    + 'works that share a question.',
  hint: 'Drag to turn the years, or tap a work, an arch or a small star',
  start: () => ({
    turn: -.43,                     // so every name has a free seat in the first picture, which some pages hold still
    spin: 0,
    pick: null,
    seen: '',
    until: 0,
    seat: [],
    name: [],
    out: [],
    tag: null,
    grow: WORKS.map((_, i) => +joins(LINES[0], i))
  }),
  draw(k, s, o) {
    const { w, h, time: t, still, small } = o,
      { c } = k,
      flat = small ? .64 : .74,
      high = hypot(SL, flat * CL),
      calm = still || !o.dt,
      ease = v => calm ? 1 : 1 - Math.exp(-o.dt * v);
    const R = w * .478,
      G = R * .94,
      x0 = w / 2,
      y0 = R * high + (small ? 5 : 8),
      big = clamp(w / 42, 9, 22),
      far = year => (year - FIRST) / (LAST - FIRST) * G,
      space = (d, a) => around(x0, y0, PI / 2 - a, d, flat);

    // turning: what is under the finger stays under it
    c.lineCap = c.lineJoin = 'round';
    const p = o.pointer,
      held = o.drag[0] || o.drag[1],
      angle = (x, y) => atan2((x - x0) * CL - (y - y0) * SL, ((x - x0) * SL + (y - y0) * CL) / flat);
    if (held) {
      const [x, y] = p || [x0 + o.drag[0], y0 + R * flat],
        d = angle(x, y) - angle(x - o.drag[0], y - o.drag[1]),
        by = clamp(atan2(sin(d), cos(d)), -.5, .5);
      s.turn += by;
      s.spin = calm ? 0 : mix(s.spin, clamp(by / o.dt, -3, 3), .4);
    } else { s.spin = still ? 0 : s.spin * Math.exp(-o.dt * 2.2); s.turn += s.spin * o.dt; }
    const go = (year, a) => a + s.turn + t * TAU / 90 * (far(1818) / far(year)) ** 1.5,
      at = WORKS.map(q => space(far(q.year), go(q.year, q.at))),
      stars = STARS.map(q => space(far(q[0]), go(q[0], q[3])));
    const size = at.map((q, i) => big * (1 + .1 * (q[1] - y0) / R) * (1 + .3 * (s.grow[i] || 0)));
    const arches = LINES.map(([a, b]) => {
      const A = at[a],
        B = at[b],
        l = hypot(B[0] - A[0], B[1] - A[1]) || 1,
        rise = min(l * .2, min(A[1], B[1]) * .5 + l * .08),
        g = [size[a], size[b]].map(v => min(v * 1.5 / l, .35));
      return list(25, i => {
        const f = mix(g[0], 1 - g[1], i / 24), q = between(A, B, f);
        return [q[0], q[1] - rise * 4 * f * (1 - f)];
      });
    });

    // what one points at is chosen, and stays so for a while; otherwise the arches take turns
    const now = p ? p.map(Math.round).join() : '';
    if (!held && p && now !== s.seen) s.pick = under(p, at, stars, arches, big);
    s.seen = now;
    if (p) s.until = t + 5; else if (t > s.until) s.pick = null;
    const [kind, n] = s.pick || ['line', floor(t / 8) % LINES.length],
      line = kind === 'line' && LINES[n],
      work = kind === 'work' && WORKS[n],
      lit = s.pick || still ? 1 : soft(0, .1, part(t / 8)) * soft(1, .92, part(t / 8));
    const on = i => work ? i === n : line && joins(line, i), glows = i => line ? i === n : work && joins(LINES[i], n);
    s.grow = WORKS.map((_, i) => mix(s.grow[i] || 0, on(i) ? 1 : 0, ease(4)));

    // how far out on the disc a place is; and the scale below it: how far a path reaches to the right is its year
    const out = (x, y) => hypot((x - x0) * CL - (y - y0) * SL, ((x - x0) * SL + (y - y0) * CL) / flat),
      wide = hypot(CL, flat * SL),
      ys = y0 + R * high + w * .012 + (small ? 9 : 17),
      X = year => x0 + far(year) * wide,
      lead = year => {
        const top = y0 - far(year) * SL * CL * (1 - flat * flat) / wide;
        k.line([[X(year), top], [X(year), mix(top, ys, lit)]], 1.5 * fat, INK, [.1, 4.2]);
      };

    // the disc: a plate with a black side, blue, in a white rim. The rim is divided, and turns with the years
    const flatly = f => {
        c.save();
        c.translate(x0, y0);
        c.rotate(-LEAN);
        f();
        c.restore();
      },
      zone = small ? 4.5 : 7,
      fat = small ? .72 : 1,
      fresh = calm || s.wide !== w || !(s.n = (s.n || 0) + 1 & 31),
      look = fresh || !(s.n % 5) || !s.name.length,             // the words look for a free place in every fifth picture
      edge = w * .012,
      pen = (width, colour = INK) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      };
    s.wide = w;
    c.beginPath();
    c.ellipse(x0, y0 + edge, R, R * flat, -LEAN, 0, TAU);
    c.fillStyle = INK;
    c.fill();
    pen(1.8 * fat);
    flatly(() => {
      k.zebra(0, 0, R - zone, R, 36, { flat, turn: -s.turn, width: 0 });
      c.beginPath();
      c.ellipse(0, 0, R - zone, (R - zone) * flat, 0, 0, TAU);
      c.fillStyle = LIGHT;
      c.fill();
      k.ring(0, 0, R + 1.5 * fat, { flat, width: 1.7 * fat, colour: LIGHT });
      k.ring(0, 0, R, { flat, width: 1.5 * fat });
      k.ring(0, 0, R - zone, { flat, width: 1.3 * fat });
      c.beginPath();
      c.ellipse(0, 0, G, G * flat, 0, 0, TAU);
      c.fillStyle = HERS;
      c.fill();
      pen(2.4 * fat);
    });
    c.beginPath();
    for (let i = 0; i < 180; i++) {
      const a = i / 180 * TAU + s.turn + PI / 2;
      c.moveTo(...space(G, a));
      c.lineTo(...space(G + (R - zone - G) * (i % 15 ? i % 5 ? .34 : .5 : .8), a));
    }
    pen(1 * fat);

    // the paths, thick in front and thin behind, as a burin cuts them. Those of the chosen works are rails
    const cut = (d, near, back, colour) => {
      const g = (near + back) / 4, m = (near - back) / 4;
      c.beginPath();
      c.ellipse(x0, y0 + m, d + g, d * flat + g, -LEAN, 0, TAU);
      c.ellipse(x0, y0 - m, d - g, d * flat - g, -LEAN, 0, TAU, true);
      c.fillStyle = colour;
      c.fill('evenodd');
    };
    WORKS.forEach((q, i) => {
      const v = s.grow[i], f = far(q.year);
      cut(f, (2.1 + 4.6 * v) * fat, (.8 + 2.8 * v) * fat, INK);
      if (v > .04) cut(f, 4.3 * v * fat, 2 * v * fat, LIGHT);
    });
    if (kind === 'star')
      flatly(() => k.ring(0, 0, far(STARS[n][0]), { flat, width: 1.6 * fat, dash: [1.6, 5] }));

    // the arches, and the question, written on the disc itself round a star that is cut like that of a compass
    const d = far(1818);
    c.beginPath();
    for (const P of arches) {
      let on = false;
      for (const q of P) { const free = out(...q) > d * .9; if (free) c[on ? 'lineTo' : 'moveTo'](...q); on = free; }
    }
    pen(.9 * fat, ink(.6));
    WORKS.forEach((q, i) => { if (on(i)) lead(q.year); });
    if (kind === 'star') lead(STARS[n][0]);
    arches.forEach((P, i) => {
      if (!glows(i) || lit < .02) return;
      const far = lit * 24, n = min(23, floor(far)), Q = [...P.slice(0, n + 1), between(P[n], P[n + 1], far - n)];
      k.taper(Q, 5.6 * fat, 7.4 * fat, LIGHT);
      k.taper(Q, 2.4 * fat, 4 * fat, RED);
    });
    const ring = d * .62, letter = d * .235;
    const rose = (x, y, l) => {
      for (const [n, l1, b] of [[1, l * .5, .17], [0, l, .15]])
        for (let i = 0; i < 4; i++) {
          const a = (i + n / 2) * PI / 2 - PI / 2, tip = [x + cos(a) * l1, y + sin(a) * l1];
          for (const g of [-1, 1]) {
            const q = a + g * PI / 4, m = l * b;
            k.path([[x, y], [x + cos(q) * m, y + sin(q) * m], tip], true);
            c.fillStyle = g > 0 ? INK : LIGHT;
            c.fill();
            pen(1 * fat);
          }
        }
    };
    if (!small) {
      flatly(() => {
        c.scale(1, flat);
        c.font = letters(letter, 500, FACE);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = INK;
        c.strokeStyle = HERS;
        c.lineWidth = letter * .3;
        const say = [...'what is human'],
          step = !fresh && s.step || (s.step = say.map(q => (c.measureText(q).width + letter * .05) / ring)),
          half = step.reduce((m, q) => m + q) / 2;
        let a = half;
        say.forEach((q, i) => {
          a -= step[i] / 2;
          c.save();
          c.rotate(a);
          c.strokeText(q, 0, ring);
          c.fillText(q, 0, ring);
          c.restore();
          a -= step[i] / 2;
        });
      });
      rose(x0, y0 - d * .1, d * .42);
    } else {
      k.star(x0, y0 - 21, 13);
      k.text('what is', x0, y0, { size: 13, align: 'center', weight: 600, halo: false });
      k.text('human', x0, y0 + 14, { size: 13, align: 'center', weight: 600, halo: false });
    }

    // how far ahead the oldest Chinese novel looks, and the small stars
    const ahead = go(1908, WORKS[2].at), goal = space(far(1999), ahead);
    k.line([space(far(1908), ahead), goal], 2.2 * fat, INK, [.1, 5.5]);
    glint(k, ...goal, (work === WORKS[2] ? 11 : 7.5) * fat);
    stars.forEach((q, i) => {
      const hot = kind === 'star' && i === n;
      if (hot) glint(k, ...q, small ? 9 : 13, RED, 2, LIGHT); else k.star(...q, small ? 4.4 : 7, INK);
    });

    // the bodies, the far ones first, each with a clear space round it. The dark side of a globe is cut in lines
    WORKS.map((_, i) => i).sort((a, b) => at[a][1] - at[b][1]).forEach(i => {
      const [x, y] = at[i], a = atan2(y - y0, x - x0);
      const ball = (X, Y, z, bare) => {
        const half = v => c.ellipse(X, Y, z, z * abs(v), a - PI / 2, v < 0 ? -PI : PI, 0, v >= 0);
        k.disc(X, Y, z, LIGHT, 5 * fat, HERS);
        k.dot(X, Y, z, LIGHT);
        c.beginPath();
        c.arc(X, Y, z, a - PI / 2, a + PI / 2);
        half(z < big * .7 ? .1 : bare ? .78 : .62);
        c.fillStyle = INK;
        c.fill();
        if (z > big * .7 && !bare)
          for (const [v, b] of [[.4, .085], [.19, .06], [-.02, .04]]) {
            c.beginPath();
            half(v);
            pen(z * b);
          }
        k.ring(X, Y, z, { width: clamp(z * .1, 1, 2) });
      };
      WORKS[i].body(k, x, y, size[i], t + i * 7, ball);
    });

    // every name looks for a free seat and keeps it while it can. When it has to move it goes out and comes in at its
    // new place, and where nothing is free it waits unseen. A small screen names only the chosen works
    const named = i => !small || on(i),
      type = small ? 12.5 : clamp(w / 51, 12.5, 15),
      // the name, and the Chinese one behind it: each with its typeface and where it begins. The letters may arrive
      // late, so they are measured again now and then
      words = !fresh && s.words || (s.words = WORKS.map(q => {
        let to = 0;
        return [[q.name, letters(type, 600)], [q.han, letters(type, 500, SONG)]].filter(p => p[0])
          .map(([t, font]) => {
            c.font = font;
            const from = to && to + 5;
            to = from + c.measureText(t).width;
            return { t, font, from, to };
          });
      })),
      long = words.map(parts => parts.at(-1).to);
    // from where to where the blue reaches at the height of a word
    const reach = y => {
      const f = 1 / flat / flat, A = CL * CL + SL * SL * f, q = (G - 7) ** 2;
      return [-7, 7].map(up => {
        const v = y + up - y0, B = v * SL * CL * (f - 1), D = B * B - A * (v * v * (SL * SL + CL * CL * f) - q);
        return D < 0 ? [x0, x0] : [x0 + (-B - Math.sqrt(D)) / A, x0 + (-B + Math.sqrt(D)) / A];
      }).reduce((p, q) => [Math.max(p[0], q[0]), min(p[1], q[1])]);
    };
    const put = (i, m = 0) => {
        const [u, v] = SEATS[m],
          z = size[i],
          g = z * (v ? 1.1 : WORKS[i].side) + 5,
          y = at[i][1] + v * (z * (u ? .9 : v < 0 ? WORKS[i].up || 1.5 : 1.25) + 9);
        let x = at[i][0] + (u > 0 ? g : u ? -g - long[i] : -long[i] / 2);
        if (v) { // a name above or below its body slides along until it is all on the blue
          const [a, b] = reach(y), to = clamp(x, a, Math.max(a, b - long[i]));
          if (abs(to - x) < long[i] * (u ? .4 : .55)) x = to;
        }
        return [v ? clamp(x, 5, w - 5 - long[i]) : x, y];
      },
      sits = WORKS.map((_, i) => put(i, s.seat[i]));
    const some = (x, X, y, test) =>
        [0, .125, .25, .375, .5, .625, .75, .875, 1].some(f => [-7, 7].some(up => test(out(mix(x, X, f), y + up)))),
      // does it cover the question, or the rim?
      middle = (x, X, y) => some(x, X, y, r => r < d * .84),
      brim = (x, X, y) => some(x, X, y, r => r > G - 2 && r < R + 8);
    // what it costs if name i takes seat m: to cover the rim or a planet is bad, to cover words is worse, to leave
    // the picture is worst
    const price = (i, m) => {
      const [x, y] = put(i, m), X = x + long[i];
      let sum = m * 3 - (s.seat[i] === m ? 16 : 0) + (x < 4 || X > w - 4 || y < 9 ? 9000 : 0)
        + (middle(x, X, y) ? 3000 : 0) + (brim(x, X, y) ? 900 : 0);
      for (let j = 0; j < at.length; j++)
        if (j !== i) {
          const [u, v] = at[j], z = size[j], [e, f] = sits[j];
          if (u > x - z * WORKS[j].side && u < X + z * WORKS[j].side)
            sum += clamp((z * (v > y && WORKS[j].up || 1.3) + 9 - abs(v - y)) / z, 0, 1) * 250;
          if (named(j) && !s.out[j] && e < X + 6 && e + long[j] > x - 6 && abs(f - y) < 18) sum += 3000;
        }
      arches.forEach((P, j) => { // the red one most of all
        for (let q = 1; q < 24; q += 2)
          if (P[q][0] > x && P[q][0] < X && abs(P[q][1] - y) < 9) sum += glows(j) ? 60 : 5;
      });
      for (const [u, v] of stars) if (u > x - 9 && u < X + 9 && abs(v - y) < 15) sum += 60;
      return sum;
    };
    const sit = i => { sits[i] = put(i, s.seat[i] = least(SEATS, (_, m) => price(i, m))); };
    for (let round = !look ? 0 : s.name.length ? 1 : 4; round--;) WORKS.forEach((_, i) => { if (named(i)) sit(i); });
    WORKS.forEach((_, i) => { if (named(i) && s.seat[i] == null) sit(i); });          // one that is chosen just now
    // no scrap of a line may show in the gaps between words, where it would look like a hyphen
    const clean = (x, y, l, colour) => {
      if (k.mute) return;
      c.fillStyle = colour;
      c.fillRect(x, y - type * .42, l, type * .84);
    };
    const name = (i, x, y) => {  // with a clear space round it, in the colour of what lies behind
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = type * .36;
      const ground = [x, x + long[i]].some(q => out(q, y) > G) ? AIR : HERS;
      clean(x, y, long[i], c.strokeStyle = ground);
      c.fillStyle = INK;
      for (const { t, font, from } of words[i]) {
        c.font = font;
        c.strokeText(t, x + from, y);
        c.fillText(t, x + from, y);
      }
    };
    // a place, and how much of the way to it is left
    const arrive = (was, m) => [m, calm ? 0 : was?.[0] === m ? was[1] * Math.exp(-o.dt * 9) : 1];
    WORKS.forEach((_, i) => {
      const m = s.seat[i];
      s.out[i] = named(i) && price(i, m) > 2000;
      const z = s.name[i] = named(i) && !s.out[i] ? arrive(s.name[i], m) : null;
      if (!z) return;
      const [x, y] = sits[i];
      c.globalAlpha = (small ? lit : 1) * (1 - z[1]);
      name(i, x - SEATS[m][0] * z[1] * 3, y - SEATS[m][1] * z[1] * 2);
    });

    // the light on the chosen arch, and its name where there is room for it, above the arch or below
    if (line) {
      const P = arches[n],
        v = part(t * .2),
        z = lit * sin(v * PI),
        q = P[floor(v * 24)],
        e = between(q, P[min(24, floor(v * 24) + 1)], part(v * 24));
      // it gets small in front of a word, and grows again behind it
      const clear = WORKS.reduce((m, _, i) => !s.name[i] ? m : min(m, hypot(
        Math.max(sits[i][0] - e[0], e[0] - sits[i][0] - long[i], 0),
        Math.max(abs(e[1] - sits[i][1]) - type * .5, 0)
      )), 99);
      const seen = z * clamp(clear / (big * .7) - .5, 0, 1);
      if (!still && seen > .02) glint(k, ...e, big * .8 * seen);
      c.font = letters(type, 600);
      const half = c.measureText(line[2]).width / 2 + 3,
        spots = [12, 9, 15, 6, 18].flatMap(i => [
          [P[i][0], P[i][1] - 13], [P[i][0], P[i][1] + 13], [P[i][0] + half + 9, P[i][1]],
          [P[i][0] - half - 9, P[i][1]]
        ]);
      const full = ([x, y], i) => {
        let hits = 0;
        for (let j = -4; j <= 4; j++) {
          const u = x + j / 4 * half;
          if (u < 4 || u > w - 4 || y < 9 || middle(u - 3, u + 3, y) || brim(u - 3, u + 3, y)) hits++;
          for (let m = 0; m < at.length; m++) {
            const q = sits[m];
            if (
              named(m) && u > q[0] - 6 && u < q[0] + long[m] + 6 && abs(y - q[1]) < 17
              || abs(u - at[m][0]) < size[m] * WORKS[m].side
              && abs(y - at[m][1]) < size[m] * (y < at[m][1] && WORKS[m].up || 1.4) + 6
            )
              hits++;
          }
        }
        for (const [u, v] of P) if (abs(u - x) < half + 3 && abs(v - y) < type * .9) hits += .3;
        return hits * 10 + (i >> 2) * .3 + i % 4 * .4 - (s.tag?.[0] === n * 99 + i ? 1.2 : 0);
      };
      const kept = s.tag && floor(s.tag[0] / 99) === n ? s.tag[0] % 99 : -1,
        i = look || kept < 0 ? least(spots, full) : kept,
        spot = spots[i];
      if (look || kept < 0) s.free = full(spot, i) < 8;
      s.tag = arrive(s.tag, n * 99 + i);
      c.globalAlpha = lit * (1 - s.tag[1]);
      if (s.free) {
        clean(spot[0] - half + 3, spot[1], half * 2 - 6, HERS);
        k.text(line[2], ...spot, { size: type, weight: 600, align: 'center', halo: HERS });
      }
    }
    c.globalAlpha = 1;

    // the scale
    const mark = year => { if (lit > .02) glint(k, X(year), ys, (small ? 10 : 15) * lit, RED, 2 * lit, AIR); };
    k.line([[X(FIRST), ys], [X(LAST), ys]], 1.8 * fat);
    c.beginPath();
    for (let y = FIRST; y <= LAST; y += 10) {
      c.moveTo(X(y), ys);
      c.lineTo(X(y), ys + (y % 50 ? 4.5 : 9) * (small ? .8 : 1));
    }
    pen(1.2 * fat);
    for (let y = FIRST; y < LAST; y += w < 330 ? 200 : w < 700 ? 100 : 50)
      k.text(String(y), X(y), ys + (small ? 17 : 20), {
        size: small ? 12.5 : 13,
        colour: SOFT,
        align: 'center',
        halo: false
      });
    // the years of the others are rings; one that stands next to a red year makes room for it
    WORKS.forEach((q, i) => {
      const room = WORKS.some((p, j) => on(j) && abs(p.year - q.year) < 6) ? 1 - lit : 1;
      if (on(i)) mark(q.year);
      else if (room > .2) k.disc(X(q.year), ys, (small ? 2.4 : 3.6) * room, LIGHT, 1.6 * fat);
    });
    if (kind === 'star') mark(STARS[n][0]);

    // and what it reads: the question or the title in large letters, and below them who wrote it
    const who = q => `${q.by}, ${q.year}`,
      both = (p, q) => p.by === q.by ? `${who(p)} and ${q.year}` : `${who(p)} · ${who(q)}`,
      title = line ? line[3] : work ? work.full || work.name : STARS[n][1],
      rows = line ? [both(WORKS[line[0]], WORKS[line[1]])]
        : work ? [work.says, who(work)]
        : [`${STARS[n][2]}, ${STARS[n][0]}`],
      [left, right] = sides(w, small);
    c.globalAlpha = lit;
    if (small)
      [title.replace('|', ' '), ...rows].forEach((q, i) => {
        const y = min(ys + 38, h - 9 - rows.length * 16.5) + i * 16.5 + (i ? 1.5 : 0),
          face = i ? undefined : FACE,
          big = i ? 13 : 15;
        c.font = letters(big, 500, face);
        const size = big * min(1, (right - left) / c.measureText(q).width);
        k.text(q, left, y, { size, face, colour: i ? SOFT : INK, halo: false });
      });
    else {
      const tall = w * .032, T = title.split('|');
      let y = ys + tall * (2.55 - T.length * 1.2);
      T.forEach(q => { k.text(q, left, y, { size: tall, face: FACE, halo: false }); y += tall * 1.2; });
      rows.forEach((q, i) => k.text(q, left, y + i * 17, { size: 13.5, colour: SOFT, halo: false }));
    }
    c.globalAlpha = 1;
  }
};
