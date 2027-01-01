/* The central limit theorem, falling like starlight, as a stage of paper in front of one blue disc. The cloud at the
   top is the chance of one throw: a crooked shape that a hand can bend. Every star is thrown eight times with exactly
   these chances and falls to the average of its throws; on its way down it is, at every hill, the average of the
   throws it has had so far. The hills are the exact chances of the average of two, three, four … throws, each folded
   from the one behind it. The bell in front is computed from nothing but the mean and the variance of the cloud, and
   the heap of stars fills it whatever the cloud looks like: both the cloud and the heap are black, so that one shape
   can be seen to turn into the other.

     fields on the ground      steps of one standard deviation, to both sides of the mean
     the number under them     how many of a hundred stars in the heap really lie less than one step from the mean;
                               for a perfect bell it is 68
     red                       one star whose throws can be seen: marks under the cloud for the throws, dots where
                               their average crosses a hill

   To change it: cloud() is the shape at the start, THROWS how many throws a star has, MANY how many stars the heap
   holds, FULL how full it is when the visitor arrives, RATE how many land in a second, FALL how many seconds a star
   falls, LIFT how high the hills stand over the ground (the first is the cloud, the last the ground), RIDGE how high
   they are. */
import { INK, SOFT, LIGHT, HERS, AIR, RED, TAU, bow, FACE, clamp, mix } from './kit.js';
import { glint } from '../draw.js';

const THROWS = 8,
  CELLS = 72,
  STARS = 1280,
  MANY = 1100,
  FULL = .82,
  RATE = 9,
  FALL = 5,
  FINE = 512,
  BINS = 160,
  NEXT = 11,
  LIFT = [0, 470, 396, 350, 308, 268, 230, 194, 0],
  RIDGE = 50,
  BELL = 168,
  WORLD = 1120,
  RARE = [.7, .955];
const chance = seed => () => {
  seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const soft = t => t * t * (3 - 2 * t), hill = (x, at, wide) => Math.exp(-(((x - at) / wide) ** 2));
const cloud = x => .16 + 2.7 * hill(x, .17, .07) + 1.15 * hill(x, .62, .1) + 1.5 * hill(x, .88, .05),
  read = (list, t) => {
    const p = clamp(t, 0, 1) * (list.length - 1), i = Math.min(list.length - 2, p | 0);
    return mix(list[i], list[i + 1], p - i);
  };
// where a throw lands, for a number between 0 and 1
const land = (s, u) => {
  const z = u * FINE, i = z | 0, a = s.where[i];
  return a + (s.where[i + 1] - a) * (z - i);
};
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

// everything that follows from the shape: the mean, the variance, where a throw lands for a number between 0 and 1,
// and the chances of all the averages
function work(s) {
  const g = s.g, all = g.reduce((a, b) => a + b) / CELLS;
  for (let i = 0; i < CELLS; i++) g[i] = clamp(g[i] / all, .05, 4.2);
  const mass = g.map((v, i) => v * Math.min(1, (i + .5) / 3, (CELLS - i - .5) / 3)),
    sum = mass.reduce((a, b) => a + b);
  s.f = mass.map(v => v / sum * CELLS);
  s.mean = s.f.reduce((a, v, i) => a + v * i, 0) / CELLS / (CELLS - 1);
  s.wide = Math.sqrt(s.f.reduce((a, v, i) => a + v * (i / (CELLS - 1) - s.mean) ** 2, 0) / CELLS);
  for (let j = 0, i = 0, had = 0; j <= FINE; j++) {
    while (i < CELLS - 1 && had + s.f[i] / CELLS < j / FINE) had += s.f[i++] / CELLS;
    s.where[j] = clamp((i - .5 + (j / FINE - had) / (s.f[i] / CELLS)) / (CELLS - 1), 0, 1);
  }
  const { f } = s;
  s.rows = [null, f];
  for (let m = 2; m < THROWS; m++) {
    const a = s.rows[m - 1], b = new Float64Array(a.length + CELLS - 1), k = b.length / a.length / CELLS;
    s.rows.push(b);
    for (let i = 0; i < a.length; i++) {
      const v = a[i] * k;
      for (let j = 0; j < CELLS; j++) b[i + j] += v * f[j];
    }
  }
  for (let k = 0; k < STARS; k++) {
    let v = 0;
    for (let m = 0; m < THROWS; m++) v += land(s, s.u[k * NEXT + m]);
    s.end[k] = v / THROWS;
  }
  s.shape++;
}

export default {
  ratio: 1.22,
  label: 'A crooked cloud of stars over a range of hills. Stars fall from it, each to the average of eight '
    + 'throws, and heap up in front in the shape of a bell, whatever the cloud looks like.',
  hint: 'Bend the cloud, and the bell follows',
  start() {
    const s = {
      g: Float64Array.from({ length: CELLS }, (_, i) => cloud(i / (CELLS - 1))),
      u: Float32Array.from({ length: STARS * NEXT }, chance(4)),
      where: new Float32Array(FINE + 2),
      end: new Float32Array(STARS),
      shape: 0,
      size: '',
      drawn: '',
      pile: '',
      was: null,
      down: null,
      sure: 0
    };
    work(s);
    return s;
  },

  draw(k, s, o) {
    const { c } = k,
      u = Math.min(o.w / 1.22, o.h) / 705,
      X = o.w / 2,
      G = WORLD * u,
      Y = o.h / 2 + 262 * u + G,
      ARC = 796 / (WORLD + LIFT[1]),
      many = Math.round(clamp(MANY * u, 420, 1230)),
      size = o.small ? 13 : 14,
      fat = o.small ? .72 : 1,
      band = Math.max(40, 27 / u);
    const at = (x, lift) => {
        const a = (x - .5) * ARC, r = G + lift * u;
        return [X + Math.sin(a) * r, Y - Math.cos(a) * r];
      },
      back = ([x, y]) => .5 + Math.atan2(x - X, Y - y) / ARC,
      up = ([x, y]) => (Math.hypot(x - X, y - Y) - G) / u;
    const scale = () => Math.min(48, 130 / Math.max(...s.f)),
      bend = (a, go, by) => {
        const was = s.g.slice();
        for (let i = 0; i < CELLS; i++) {
          const x = i / (CELLS - 1), w = hill(x, a, .09);
          s.g[i] = clamp(read(was, x - go * w) + by * w, .05, 5);
        }
        work(s);
      };

    // a hand in the cloud: it pushes the shape sideways, up and down, like clay. A tap pulls it to the finger, the
    // arrow keys push the highest hill
    const [mx, my] = o.drag, spot = o.pointer || s.was, does = hand(s, o.pointer, o.drag);
    s.was = o.pointer;
    if (o.tap && spot && up(spot) > LIFT[1] - 20) {
      const x = back(spot);
      bend(x, 0, (up(spot) - LIFT[1]) / scale() - read(s.f, x));
    } else if (does)
      bend(
        does === 'pull'
          ? back([o.pointer[0] - mx, o.pointer[1] - my])
          : s.g.reduce((a, v, i) => v > s.g[a] ? i : a, 0) / (CELLS - 1),
        mx / ((WORLD + LIFT[1]) * u * ARC),
        -my / (40 * u)
      );

    const high = scale(),
      wide = s.wide / Math.sqrt(THROWS),
      bell = x => BELL * Math.exp(-(((x - s.mean) / wide) ** 2) / 2);
    const run = (f, from = -.03, to = 1.03, n = 130) => Array.from(
        { length: n + 1 },
        (_, i) => { const x = mix(from, to, i / n); return at(x, f(x)); }
      ),
      trace = P => {
        const path = new Path2D(), n = P.length - 1;
        path.moveTo(...P[0]);
        for (let i = 1, [a, b] = P[0]; i < n; i++) {
          const [x, y] = P[i], [u, v] = [(x + P[i + 1][0]) / 2, (y + P[i + 1][1]) / 2];
          path.lineTo(a / 4 + x / 2 + u / 4, b / 4 + y / 2 + v / 4);
          path.lineTo(a = u, b = v);
        }
        path.lineTo(...P[n]);
        return path;
      };
    const ink = (path, width, colour) => {
        c.lineJoin = c.lineCap = 'round';
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke(path);
      },
      fill = (path, colour) => { c.fillStyle = colour; c.fill(path); };
    // many stars at once: dust, bigger dust, and a few that have four points
    const dust = (n, spot, who) => {
      const small = .55 + .5 * u, list = [new Path2D(), new Path2D(), new Path2D()];
      for (let i = 0; i < n; i++) {
        const v = s.u[who(i) * NEXT + 10],
          [x, y] = spot(i),
          kind = (v > RARE[0]) + (v > RARE[1]),
          r = [.55, .95][kind] * small;
        if (!kind) list[0].rect(x - r, y - r, r * 2, r * 2);
        else if (kind < 2) { list[1].moveTo(x + r, y); bow(list[1], x, y, r, 0, TAU); } else {
          const h = (3 + 60 * (v - RARE[1])) * small;
          glint(list[2], x, y, h * 1.12);
        }
      }
      return list;
    };

    // the ground, and the hills with their shade on the side away from the light, stay as long as nothing changes
    const place = [o.w, o.h].join(), shape = [place, s.shape].join(), rows = o.small ? [2, 4, 6] : [2, 3, 4, 5, 6, 7];
    if (s.size !== place) {
      s.size = place;
      // the world: a slice of a planet, flat below, and ruled the darker the deeper
      const low = o.h - 3, half = Math.acos(clamp((Y - low) / G, -1, 1)) / ARC;
      s.world = trace(run(() => 0, .5 - half, .5 + half));
      s.world.closePath();
      s.deep = Array.from({ length: 12 }, (_, i) => {
        const r = G - (17 + i * 4.6) * (o.small ? .62 : 1),
          a = Math.acos(clamp((Y - low) / r, -1, 1)),
          path = new Path2D();
        path.arc(X, Y, r, -TAU / 4 - a, -TAU / 4 + a);
        return path;
      });
    }
    if (s.drawn !== shape) {
      s.drawn = shape;
      s.ridges = rows.map(m => {
        const row = s.rows[m],
          tall = RIDGE * s.wide / Math.sqrt(m) / .39894,
          base = LIFT[m],
          N = 150,
          rise = Array.from({ length: N + 1 }, (_, i) => read(row, i / N) * tall),
          hatch = new Path2D(),
          P = rise.map((l, i) => at(i / N, base + l + .5));
        for (let i = 1; i < N; i++) {
          const l = rise[i], long = l * clamp(.34 + (rise[i - 1] - rise[i + 1]) * .075, .1, 1);
          if (l > 1.5) { hatch.moveTo(...P[i]); hatch.lineTo(...at(i / N + .024 * long / RIDGE, base + l - long)); }
        }
        P.unshift(at(-.03, base));
        P.push(at(1.03, base));
        return { m, hatch, line: trace(P), foot: run(() => base), body: trace([...P, ...run(() => base, 1, 0, 40)]) };
      });
    }
    // the blue disc behind everything
    const D = o.h / 2 - (o.small ? 3 : 5);
    k.disc(X, o.h / 2, D, HERS, 2.4 * fat);
    // the cloud
    const top = x => LIFT[1] + (x < 0 || x > 1 ? 0 : read(s.f, x) * high),
      some = Math.round(clamp(820 * u, 300, 1000)),
      P = run(top),
      crown = trace(P),
      hang = i => {
        const x = land(s, (s.u[i * NEXT + 7] + o.time * .003) % 1);
        return at(x, LIFT[1] + s.u[i * NEXT + 8] * (top(x) - LIFT[1]));
      };
    const stem = trace([...P, ...run(() => LIFT[1], 1.03, -.03, 40)]);
    ink(stem, 4.5 * fat, LIGHT);
    fill(stem, INK);
    for (const path of dust(some, hang, i => i)) fill(path, LIGHT);
    ink(crown, 2 * fat, INK);
    ink(trace(run(() => LIFT[1])), 2.4 * fat, INK);
    if (o.pointer && up(o.pointer) > LIFT[1] - 20) {
      const x = back(o.pointer);
      if (x > 0 && x < 1) {
        k.disc(...at(x, top(x)), 6, LIGHT, 2.4);
        k.dot(...at(x, top(x)), 1.6);
      }
    }

    // the hills, the farthest first: white paper on a wire, and each hides what is behind it
    for (const { line, foot, body, hatch } of s.ridges) {
      fill(body, LIGHT);
      ink(hatch, .9 * fat, INK);
      k.line(foot, 1.2 * fat);
      ink(line, 1.8 * fat, INK);
      for (const q of [foot[0], foot.at(-1)]) k.dot(...q, 2.4 * fat);
    }
    // the world in front
    fill(s.world, LIGHT);

    // the heap: how many have landed where, smoothed a little; every star has its own place between the ground and
    // the top of the heap, and sinks to it when it has landed
    const first = Math.round(many * (o.still ? 1 : FULL)),
      landed = Math.floor(o.time * RATE) + first,
      from = Math.max(0, landed - many),
      calm = Math.max(from, landed - 5 * RATE),
      pile = [shape, first, landed].join();
    const tip = x => read(s.heap, (x * BINS - .5) / (BINS - 1)),
      age = i => (o.time * RATE + first - i) / RATE,
      sunk = i => mix(1, s.u[(i % STARS) * NEXT + 9], soft(clamp(age(i) / 5, 0, 1))),
      rest = i => { const x = s.end[i % STARS]; return at(x, sunk(i) * tip(x)); };
    if (s.pile !== pile) { // only when a star has landed
      const count = new Float32Array(BINS),
        blur = Math.max(1, wide * BINS * .22),
        reach = Math.ceil(blur * 2.5),
        unit = BELL * BINS * wide / .39894 / many / (blur * Math.sqrt(TAU)),
        near = Array.from({ length: reach + 1 }, (_, j) => unit * Math.exp(-((j / blur) ** 2) / 2));
      s.pile = pile;
      s.within = 0;
      s.heap = new Float32Array(BINS);
      for (let i = from; i < landed; i++) {
        const x = s.end[i % STARS];
        count[Math.min(BINS - 1, x * BINS | 0)]++;
        if (Math.abs(x - s.mean) < wide) s.within++;
      }
      for (let i = 0; i < BINS; i++)
        if (count[i])
          for (let j = Math.max(0, i - reach); j <= Math.min(BINS - 1, i + reach); j++)
            s.heap[j] += count[i] * near[Math.abs(i - j)];
      const P = run(tip, 0, 1);
      s.body = trace([...P, ...run(() => 0, 1, 0, 30)]);
      s.asleep = dust(calm - from, i => rest(from + i), i => (from + i) % STARS);
    }
    // the bell stands empty and white, and the heap grows in it, black and full of stars
    const ends = [Math.max(-.02, s.mean - 3.7 * wide), Math.min(1.02, s.mean + 3.7 * wide)],
      P1 = run(bell, ...ends, 110),
      rule = trace(P1);
    fill(trace([...P1, ...run(() => 0, ends[1], ends[0], 30)]), LIGHT);
    fill(s.body, INK);
    for (const path of [...s.asleep, ...dust(landed - calm, i => rest(calm + i), i => (calm + i) % STARS)])
      fill(path, LIGHT);
    const fresh = new Path2D();
    for (let i = landed - 1; i > landed - RATE * 1.5; i--) {
      const l = (5 + 5 * u) * Math.max(0, 1 - age(i) / 1.5);
      if (l > 1) glint(fresh, ...rest(i), l * 1.12);
    }
    fill(fresh, LIGHT);

    // the bell, from the mean and the variance alone: a rule of white metal. The ground under it has a field for every
    // step, white, black and white to both sides of the mean
    k.line([at(s.mean, LIFT[1] - 8), at(s.mean, BELL + 8)], 1.6 * fat, INK, [2, 5.5]);
    ink(rule, 5.6 * fat, INK);
    ink(rule, 2.2 * fat, LIGHT);
    const tall = 9 * fat / u,
      along = (y, a, b) => run(() => y, s.mean + a * wide, s.mean + b * wide, 12),
      field = (a, b) => trace([...along(0, a, b), ...along(-tall, b, a)]);
    s.deep.forEach((path, i) => ink(path, (.7 + i * .13) * fat, INK));
    fill(field(-3, 3), LIGHT);
    for (const v of [-1, 1]) fill(field(v, 2 * v), INK);
    ink(trace(run(() => -tall, s.mean - 3 * wide, s.mean + 3 * wide, 40)), 1.3 * fat, INK);
    ink(s.world, 2.4 * fat, INK);
    const share = Math.round(s.within / (landed - from) * 100) + '%',
      span = 2 * wide * G * ARC,
      big = clamp(span / 3.2, size + 2, 27);
    for (const i of [-3, -1, 0, 1, 3])
      k.line([at(s.mean + i * wide, 0), at(s.mean + i * wide, i ? -tall : -tall * .6)], 1.6 * fat);
    k.star(...at(s.mean, LIFT[1]), 11 * u + 3, LIGHT);
    c.lineWidth = 1.3 * fat;
    c.strokeStyle = INK;
    c.stroke();
    k.text(share, ...at(s.mean, -tall * 1.25 - big * .62 / u), { size: big, face: FACE, align: 'center', halo: LIGHT });

    // stars on their way
    const heads = new Path2D(), tails = Array.from({ length: 4 }, () => new Path2D());
    let red;
    for (let i = landed; i < landed + RATE * FALL; i++) {
      const id = (i % STARS) * NEXT, q = 1 - ((i + 1 - first) / RATE - o.time) / FALL;
      if (q < 0 || q > 1) continue;
      const had = [0];
      let v = 0;
      for (let m = 0; m < THROWS; m++) had.push((v += land(s, s.u[id + m])) / (m + 1));
      had[0] = had[1];
      had.push(had[THROWS]);
      const begin = LIFT[1] + s.u[id + 9] * (top(had[1]) - LIFT[1]),
        end = tip(had[THROWS]),
        fall = q => begin + (end - begin) * Math.max(0, q) ** 1.6;
      const way = q => {
        const l = fall(q);
        let m = 1;
        while (m < THROWS - 1 && l < LIFT[m + 1]) m++;
        const low = m === THROWS - 1 ? end : LIFT[m + 1],
          t = clamp((LIFT[m] - l) / (LIFT[m] - low), 0, 1),
          a = m > 1 ? (had[m + 1] - had[m - 1]) / 2 : 0,
          b = m < THROWS - 1 ? (had[m + 2] - had[m]) / 2 : 0,
          d = had[m + 1] - had[m];
        return at(had[m] + t * (a + t * (3 * d - 2 * a - b + t * (a + b - 2 * d))), l);
      };
      const here = way(q);
      if (i % 45 === 20) {
        const l = fall(q);
        const P = trace(Array.from({ length: 90 }, (_, j) => way(q * j / 89)));
        red = here;
        ink(P, 5 * fat, LIGHT);
        ink(P, 2.2 * fat, RED);
        for (let m = 1; m <= THROWS; m++) {
          const x = land(s, s.u[id + m - 1]);
          if (m === 1 || l < (m < THROWS ? LIFT[m] : end + 6)) {
            for (const [b, colour] of [[5.4, LIGHT], [2.6, RED]])
              k.line([at(x, LIFT[1] - 7), at(x, LIFT[1] - 18)], b * fat, colour);
            if (m === 1 || rows.includes(m)) k.disc(...at(had[m], LIFT[m]), 3.4 * fat + .6, RED, 1.6, LIGHT);
          }
        }
      } else {
        glint(heads, ...here, 4 + 5 * u);
        let a = here;
        tails.forEach((tail, j) => {
          tail.moveTo(...a);
          for (const n of [1, 2, 3]) tail.lineTo(...a = way(q - .016 * (j + n / 3)));
        });
      }
    }
    tails.forEach((tail, j) => ink(tail, (1.7 - j * .36) * fat, INK));
    ink(heads, 2.4 * fat, LIGHT);
    fill(heads, INK);
    if (red) {
      k.star(...red, 9 + 6 * u, RED);
      c.lineWidth = 1.8;
      c.strokeStyle = LIGHT;
      c.stroke();
    }

    const say = (word, x, lift, align) => { // on the blue, the space round a word is blue
      const write = halo => k.text(word, ...at(x, lift), { size, colour: SOFT, align, halo, turn: (x - .5) * ARC });
      write(AIR);
      c.save();
      c.beginPath();
      c.arc(X, o.h / 2, D - 1, 0, TAU);
      c.clip();
      write(HERS);
      c.restore();
    };
    for (const m of rows) say(String(m), 1.045, LIFT[m], 'center');
    // on a phone neither has room beside the round: the one goes above its hill, the other farther out
    if (o.small) k.text('1 throw', o.w - 3, at(.94, LIFT[1] + 125)[1], { size, colour: SOFT, align: 'right', halo: false });
    else say('1 throw', 1.02, LIFT[1] - 18 - 9 / u, 'right');
    say(THROWS + ' throws', o.small ? 1.24 : 1.13, 12 / u, 'right');
  }
};
