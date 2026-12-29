/* The central limit theorem, falling like starlight. The cloud at the top is the chance of one throw: a crooked shape
   that a hand can bend. Every star is thrown eight times with exactly these chances and falls to the average of its
   throws; on its way down it is, at every ridge, the average of the throws it has had so far. The ridges are the
   exact chances of the average of two, three, four … throws, each folded from the one behind it. The brass bell in
   front is computed from nothing but the mean and the variance of the cloud, and the heap of stars fills it whatever
   the cloud looks like.

     brass marks on the ground   steps of one standard deviation, to both sides of the mean
     the number under them       how many of a hundred stars in the heap really lie less than one step from the mean;
                                 for a perfect bell it is 68
     red star                    one star whose throws can be seen: red marks under the cloud for the throws, red dots
                                 where their average crosses a ridge

   To change it: cloud() is the shape at the start, THROWS how many throws a star has, MANY how many stars the heap
   holds, FULL how full it is when the visitor arrives, RATE how many land in a second, FALL how many seconds a star
   falls, LIFT how high the ridges stand over the ground (the first is the cloud, the last the ground), RIDGE how high
   they are. */
import { INK, SOFT, BRASS, RED, PAPER, TAU, clamp, mix } from './kit.js';
import { fourStar } from '../draw.js';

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
  RIDGE = 58,
  BELL = 168,
  WORLD = 1120,
  RARE = [.7, .955];
const METAL = [
  [0, '#c49e5e'], [.18, '#ecd9b0'], [.34, '#fffcf3'], [.47, '#dcc18c'], [.62, '#b48d50'], [.78, '#efdfba'],
  [1, '#c49e5e']
];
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
  label: 'A crooked cloud of stars over a range of mountains. Stars fall from it, each to the average of eight '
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
      size = o.small ? 12 : 13,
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
      bell = x => BELL * Math.exp(-(((x - s.mean) / wide) ** 2) / 2),
      sky = (low, top, list) => {
        const g = c.createRadialGradient(X, Y, G + low * u, X, Y, G + top * u);
        for (const [t, v] of list) g.addColorStop(t, v);
        return g;
      };
    const fade = v => {
      const g = c.createLinearGradient(X - 420 * u, 0, X + 420 * u, 0);
      for (const [t, a] of [[0, 0], [.14, v], [.86, v], [1, 0]]) g.addColorStop(t, `rgba(20,26,51,${a})`);
      return g;
    };
    const run = (f, from = -.03, to = 1.03, n = 130) => Array.from(
        { length: n + 1 },
        (_, i) => { const x = mix(from, to, i / n); return at(x, f(x)); }
      ),
      trace = P => {
        const path = new Path2D(), n = P.length - 1;
        path.moveTo(...P[0]);
        for (let i = 1; i < n; i++)
          path.quadraticCurveTo(...P[i], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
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
        else if (kind < 2) { list[1].moveTo(x + r, y); list[1].arc(x, y, r, 0, TAU); } else {
          const h = (3 + 60 * (v - RARE[1])) * small;
          fourStar(list[2], x, y, h, h * .36);
        }
      }
      return list;
    };

    // the ground, and the ridges with their shade on the side away from the light, stay as long as nothing changes
    const place = [o.w, o.h].join(), shape = [place, s.shape].join(), rows = o.small ? [2, 4, 6] : [2, 3, 4, 5, 6, 7];
    if (s.size !== place) {
      s.size = place;
      s.ground = trace(run(() => 0, -.2, 1.2));
      s.world = trace([...run(() => 0, -.2, 1.2), ...run(() => -140, 1.2, -.2, 40)]);
      s.deep = Array.from(
        { length: 11 },
        (_, i) => {
          const w = .66 * (1 - i / 14);
          return trace(run(() => -band - i ** 1.3 * 2.6, .5 - w, .5 + w, 40));
        }
      );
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
          P = rise.map((l, i) => at(i / N, base + l));
        for (let i = 1; i < N; i++) {
          const l = rise[i], long = l * clamp(.34 + (rise[i - 1] - rise[i + 1]) * .075, .1, 1);
          if (l > 1.5) { hatch.moveTo(...P[i]); hatch.lineTo(...at(i / N + .024 * long / RIDGE, base + l - long)); }
        }
        P.unshift(at(-.03, base));
        P.push(at(1.03, base));
        return { m, hatch, line: trace(P), body: trace([...P, ...run(() => base - 34, .93, .07, 12)]) };
      });
    }
    fill(s.world, sky(-120, 0, [[0, 'rgba(43,79,198,0)'], [1, 'rgba(43,79,198,.16)']]));
    s.deep.forEach((path, i) => ink(path, .7, `rgba(20,26,51,${.42 - i * .036})`));
    c.save();
    c.globalCompositeOperation = 'destination-out';
    c.translate(...at(.5, -10));
    c.scale(1, .27);
    const veil = c.createRadialGradient(0, 0, 170 * u, 0, 0, 390 * u);
    veil.addColorStop(0, 'rgba(0,0,0,0)');
    veil.addColorStop(1, '#000');
    c.fillStyle = veil;
    c.fillRect(-X, -200 * u, o.w, 700 * u);
    c.restore();  // the world fades away to all sides
    // the cloud
    const top = x => LIFT[1] + (x < 0 || x > 1 ? 0 : read(s.f, x) * high),
      some = Math.round(clamp(820 * u, 300, 1000)),
      P = run(top),
      crown = trace(P),
      hang = i => {
        const x = land(s, (i * .7548777 + o.time * .003) % 1);
        return at(x, LIFT[1] + (.5 + i * .5698403) % 1 * (top(x) - LIFT[1]));
      };
    fill(
      trace([...P, ...run(() => LIFT[1], 1.03, -.03, 40)]),
      sky(LIFT[1], LIFT[1] + 130, [[0, 'rgba(43,79,198,.03)'], [1, 'rgba(43,79,198,.2)']])
    );
    for (const path of dust(some, hang, i => i)) fill(path, INK);
    k.line(run(() => LIFT[1]), .7, fade(.45));
    ink(crown, 1.1, fade(.7));
    if (o.pointer && up(o.pointer) > LIFT[1] - 20) {
      const x = back(o.pointer);
      if (x > 0 && x < 1) {
        k.dot(...at(x, top(x)), 4.4, PAPER);
        k.ring(...at(x, top(x)), 4.4, { width: 1.4, colour: BRASS });
      }
    }

    // the ridges, the farthest first: each hides what is behind it and fades into mist
    for (const { m, line, body, hatch } of s.ridges) {
      const n = (m - 2) / 5, low = LIFT[m] - 34, peak = LIFT[m] + RIDGE * 1.25;
      fill(
        body,
        sky(low, peak, [
          [0, 'rgba(240,244,250,0)'],
          [.3, 'rgba(240,244,250,.85)'],
          [1, `rgba(${[228, 235, 247].map((v, i) => Math.round(mix(v, [203, 214, 238][i], n)))},.96)`]
        ])
      );
      ink(
        hatch,
        .6,
        sky(LIFT[m], peak, [
          [0, 'rgba(20,26,51,0)'],
          [.25, `rgba(20,26,51,${.12 + .1 * n})`],
          [1, `rgba(20,26,51,${.4 + .2 * n})`]
        ])
      );
      ink(line, .8 + .3 * n, fade(.5 + .3 * n));
    }
    ink(s.ground, 1.2, fade(.75));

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
      s.brow = trace(P);
      s.body = trace([...P, ...run(() => 0, 1, 0, 30)]);
      s.asleep = dust(calm - from, i => rest(from + i), i => (from + i) % STARS);
    }
    fill(s.body, sky(0, BELL, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,.8)']]));
    for (const path of [...s.asleep, ...dust(landed - calm, i => rest(calm + i), i => (calm + i) % STARS)])
      fill(path, INK);
    ink(s.brow, .8, 'rgba(20,26,51,.45)');
    for (let i = landed - 1; i > landed - RATE * 2; i--)
      k.glow(...rest(i), 5 + 9 * u, '255,206,120', .7 * Math.max(0, 1 - age(i) / 2));

    // the bell, from the mean and the variance alone: a brass rule on edge, with the steps marked on the ground
    const metal = c.createLinearGradient(...at(s.mean - 2.6 * wide, 0), ...at(s.mean + 2.6 * wide, 0));
    for (const [t, v] of METAL) metal.addColorStop(t, v);
    const ends = [Math.max(-.02, s.mean - 3.7 * wide), Math.min(1.02, s.mean + 3.7 * wide)],
      rule = trace(run(bell, ...ends, 110));
    k.line([at(s.mean, LIFT[1] - 8), at(s.mean, BELL + 4)], .8, BRASS, [2, 5]);
    ink(rule, 4.2 * u + 1.2, '#8a6a30');
    ink(rule, 4.2 * u - .4, metal);
    for (const x of ends) {
      k.dot(...at(x, bell(x)), 3.4 * u + 1.6, '#8a6a30');
      k.dot(...at(x, bell(x)), 3.4 * u + .7, '#ecd9b0');
      k.dot(...at(x, bell(x)), 1.2, '#8a6a30');
    }
    k.star(...at(s.mean, LIFT[1]), 8 * u + 2, BRASS);
    const share = Math.round(s.within / (landed - from) * 100) + '%',
      span = 2 * wide * G * ARC,
      big = clamp(span / 3.4, size, 27),
      room = span > big * 3.2;
    for (let i = -3; i <= 3; i++)
      k.line(
        [
          at(s.mean + i * wide, 0),
          at(s.mean + i * wide, Math.abs(i) === 1 && room ? -band : i ? -band * .3 : -band * .16)
        ],
        1.1,
        BRASS
      );
    if (room)
      for (const v of [-1, 1])
        k.line(
          run(() => -band * .56, s.mean + v * wide, s.mean + v * Math.min(big * 1.6 / (G * ARC), wide * .9), 10),
          .9,
          BRASS
        );
    k.text(share, ...at(s.mean, -band * (room ? .56 : .7)), {
      size: big,
      weight: 300,
      align: 'center',
      colour: '#86642a',
      halo: false
    });

    // stars on their way
    const heads = new Path2D(), tails = Array.from({ length: 8 }, () => new Path2D()), halo = new Path2D();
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
        red = here;
        ink(trace(Array.from({ length: 90 }, (_, j) => way(q * j / 89))), 1.1, 'rgba(200,36,43,.75)');
        for (let m = 1; m <= THROWS; m++) {
          const x = land(s, s.u[id + m - 1]);
          if (m === 1 || l < (m < THROWS ? LIFT[m] : end + 6)) {
            k.line([at(x, LIFT[1] - 3), at(x, LIFT[1] - 12)], 1.3, RED);
            if (m === 1 || rows.includes(m)) k.dot(...at(had[m], LIFT[m]), 1.9, RED);
          }
        }
      } else {
        fourStar(heads, ...here, 3 + 3 * u, 1.1 + 1.1 * u);
        halo.moveTo(...here);
        halo.lineTo(here[0] + .01, here[1]);
        let a = here;
        tails.forEach((tail, j) => {
          const b = way(q - .008 * (j + 1));
          tail.moveTo(...a);
          tail.lineTo(...b);
          a = b;
        });
      }
    }
    for (const [r, a] of [[14, .08], [9, .12], [5, .16]]) ink(halo, r * u + 4, `rgba(255,190,96,${a})`);
    tails.forEach((tail, j) => ink(tail, 1.5 - j * .15, `rgba(160,116,44,${.9 - j * .11})`));
    fill(heads, INK);
    if (red) { k.glow(...red, 26 * u + 6, '255,196,110', .8); k.star(...red, 6 + 5 * u, RED); }

    const say = (word, x, lift, align) => k.text(word, ...at(x, lift), {
      size,
      colour: SOFT,
      align,
      turn: (x - .5) * ARC
    });
    for (const m of rows) say(String(m), 1.045, LIFT[m], 'center');
    say('1 throw', 1.02, LIFT[1] - 14 / u, 'right');
    say(THROWS + ' throws', 1.13, 12 / u, 'right');
  }
};
