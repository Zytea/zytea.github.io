/* One processor and twelve programs that take turns: round robin. The dial is the processor's time, one lap is DAY
   milliseconds. Every program is a line that starts at the hub when it comes and climbs to the rim, where its work is
   done. It climbs only while it has the processor.

     thick dark line   it runs, thinner the less is left         red          it waits for its first turn
     thin line         it waits for its next turn                brass        the processor changes to another one
     star              it is done                                beads        the programs that are here, and outside
                       those who are still to come

   The scale in the hub shows how long a turn may last: drag to change that. A tap on a line keeps it blue. WORK is
   how much each program of a day has to do, and TOTAL all of it together, COST what one change takes, SHORT and LONG
   are the ends of the scale (all in milliseconds), GAP is about how far apart the programs come, LAP how many seconds
   the hand needs for one lap. Every lap brings another day. */
import { BLUE, BRASS, INK, PAPER, PI, RED, SOFT, TAU, clamp, mix, sides, smooth } from './kit.js';

const DAY = 720,
  WORK = [96, 84, 74, 66, 58, 50, 44, 36, 30, 22, 16, 12],
  TOTAL = 580,
  COST = 1,
  SHORT = 5,
  LONG = 160,
  GAP = 44,
  LAP = 36,
  N = WORK.length;
const INKY = '20,26,51', GILT = '160,124,60', GOLD = '232,152,36', SCARLET = '200,36,43', NIGHT = '43,79,198';
const METAL = [
  [0, '255,252,243'], [.1, '236,218,180'], [.2, '212,183,128'], [.34, '245,234,208'], [.5, '255,252,243'],
  [.62, '229,208,166'], [.72, '212,183,128'], [.86, '245,234,208'], [1, '255,252,243']
];  // brass, all the way round
function chance(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// who comes on this day, when, and how much there is to do. Somebody always comes before the work runs out
function arrivals(day) {
  const r = chance(day * 7919 + 11),
    work = WORK.map(w => [r(), w * (.88 + r() * .24)]).sort((a, b) => a[0] - b[0]).map(p => p[1]),
    sum = work.reduce((a, b) => a + b);
  let before = 0;
  return work.map((w, i) => {
    const need = w * TOTAL / sum, at = 8 + (i && Math.min((i - .6 + r() * .8) * GAP, before * .85));
    before += need;
    return { at, need };
  });
}

// Round robin: the first in line runs until its slice is over, then it goes to the end of the line, behind those who
// came meanwhile
function schedule(jobs, slice) {
  const line = [], turns = [], first = [], done = [], left = jobs.map(j => j.need);
  let t = 0, next = 0, back = -1, last = -1;
  while (next < N || line.length || back >= 0) {
    while (next < N && jobs[next].at <= t) line.push(next++);
    if (back >= 0) line.push(back);
    back = -1;
    if (!line.length) { t = jobs[next].at; continue; }
    const who = line.shift(), run = Math.min(slice, left[who]);
    if (who !== last) {
      if (last >= 0) t += COST;
      turns.push({ who, from: t, to: t, had: left[who] });
      first[who] ??= t;
    }
    turns.at(-1).to = t += run;
    left[who] = left[who] - run > 1e-9 ? left[who] - run : 0;
    turns.at(-1).has = left[who];
    last = who;
    if (left[who]) back = who; else done[who] = t;
  }
  const changes = turns.length - 1;
  return {
    jobs,
    turns,
    first,
    done,
    pause: first.reduce((a, t, i) => a + t - jobs[i].at, 0) / N,
    lost: changes * COST / (TOTAL + changes * COST)
  };
}
// how much of its work program i has done at the time t
const worked = (p, i, t) => p.turns.reduce((n, q) => n + (q.who === i ? clamp(t - q.from, 0, q.to - q.from) : 0), 0);

export default {
  ratio: 1.2,
  label: 'A round dial. Its hand is the time of one processor, and twelve lines climb in short steps from the hub '
    + 'to the rim, one program at a time.',
  hint: 'Drag to change how long a turn may last',
  start: () => ({ slice: 16, quiet: 0, size: 0, dial: null, pin: null, seen: null, plans: new Map() }),
  draw(k, s, { w, h, time, dt, drag, pointer, tap, small }) {
    const { c } = k,
      x = w / 2,
      y = h / 2,
      R = Math.min(w, h) / 2 - (small ? 13 : 28),
      u = R / 330,
      thin = clamp(u, .8, 1.12),
      wide = R > 205;  // wide: there is room for numerals
    const rim = R - (wide ? Math.max(23, R * .078) : R * .05),
      near = R * (small ? .4 : .36),
      lip = wide ? 9 : 5,
      turn = t => t / DAY * TAU - PI / 2,
      at = (t, r) => [x + Math.cos(turn(t)) * r, y + Math.sin(turn(t)) * r];
    if (drag[0] || drag[1]) {
      s.slice = clamp(s.slice * Math.exp((drag[0] - drag[1]) / (w * .16)), SHORT, LONG);
      s.quiet = .6;
      s.plans.clear();
    } else s.quiet -= Math.max(dt, 1 / 60);
    if (s.size !== w + h) {
      s.size = w + h;
      s.plans.clear();
      const [rays, short, long] = s.dial = [new Path2D(), new Path2D(), new Path2D()],
        mark = (path, t, a, b) => { path.moveTo(...at(t, a)); path.lineTo(...at(t, b)); };
      for (let i = 0; i < 144; i++) {
        mark(rays, i * 5, near, rim);
        i % 12 ? mark(short, i * 5, rim, rim + (i % 2 ? 3 : 5) * u) : mark(long, i * 5, rim, rim + 8 * u);
      }
    }

    // one day and its lines, ready to be drawn
    const level = (j, had) => mix(j.foot, rim, had / j.need),
      climb = (a, b, from, to) => {
        const n = Math.max(1, Math.ceil((b - a) / 4));
        return Array.from({ length: n + 1 }, (_, i) => at(mix(a, b, i / n), mix(from, to, i / n)));
      };
    const trace = (path, P) => P.forEach((p, i) => i ? path.lineTo(...p) : path.moveTo(...p));
    const band = (path, P, wa, wb) => { // a line that is wa wide at its start and wb at its end
      const side = v => P.map((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          g = v * mix(wa, wb, i / (P.length - 1)) / 2;
        return [p[0] - (b[1] - a[1]) / l * g, p[1] + (b[0] - a[0]) / l * g];
      });
      trace(path, [...side(1), ...side(-1).reverse()]);
      path.closePath();
    };
    const plan = d => {
      if (s.plans.has(d)) return s.plans.get(d);
      if (s.plans.size > 3) s.plans.clear();
      const p = schedule(arrivals(d), s.slice),
        { jobs, turns, first, done } = p,
        paths = n => Array.from({ length: n }, () => new Path2D()),
        [change, wait, run, line, ...shade] = paths(7),
        ways = paths(N),
        heavy = left => (.8 + 3 * Math.sqrt(left / 110)) * thin;
      jobs.forEach((j, i) => {
        j.foot = near + 3 + jobs.filter((o, n) => n < i && first[n] > j.at).length * 3.2 * thin;
        band(wait, climb(j.at, first[i] + .01, j.foot, j.foot), .6, 2.4 * thin);
      });
      turns.forEach((t, i) => {
        const j = jobs[t.who],
          a = level(j, j.need - t.had),
          b = level(j, j.need - t.has),
          P = climb(t.from, t.to, a, b),
          n = turns[i + 1];
        band(run, P, heavy(t.had), heavy(t.has));
        if (t.from > first[t.who]) ways[t.who].lineTo(...P[0]);
        trace(ways[t.who], P);
        const again = turns.find((o, m) => m > i && o.who === t.who);
        if (again) ways[t.who].arc(x, y, b, turn(t.to), turn(again.from));
        trace(line, P);
        if (n) trace(change, [P.at(-1), at(n.from, level(jobs[n.who], jobs[n.who].need - n.had))]);
      });
      for (let e = 0; e < 9; e++) {
        const a = 1.1 * (e + 1) ** 1.2 / DAY * TAU, C = Math.cos(a), S = Math.sin(a);
        shade[e / 3 | 0].addPath(line, new DOMMatrix([C, S, -S, C, x - x * C + y * S, y - x * S - y * C]));
      }  // the shading of an engraver: the same lines again, a little later
      Object.assign(p, {
        change,
        wait,
        run,
        shade,
        ways,
        stars: done.map(t => [t, ...at(t, rim)]),
        dots: jobs.map(j => [j.at, ...at(j.at, j.foot)])
      });
      s.plans.set(d, p);
      return p;
    };
    const clock = time / LAP + .56,
      day = Math.floor(clock),
      f = clock - day,
      now = f * DAY,
      today = plan(day),
      before = plan(day - 1),
      here = today.turns.find(t => now < t.to);

    // the program under the pointer, or the one that was tapped
    const spot = pointer || tap && s.seen,
      px = spot ? spot[0] - x : 0,
      py = spot ? spot[1] - y : 0,
      reach = Math.hypot(px, py);
    let who = -1, there = today;
    s.seen = pointer;
    if (spot && (tap || s.quiet < 0) && reach > near && reach < rim + 6) {
      const t = ((Math.atan2(py, px) + PI / 2) / TAU + 1) % 1 * DAY;
      there = t < now ? today : before;
      let best = 30 * u;
      there.jobs.forEach((j, i) => {
        const far = Math.abs(level(j, worked(there, i, t)) - reach);
        if (t > j.at - 3 && t < there.done[i] + 3 && far < best) { best = far; who = i; }
      });
    }
    if (tap) s.pin = who < 0 ? null : [there === today ? day : day - 1, who];
    if (who < 0 && s.pin)
      if (s.pin[0] > day - 2) { there = s.pin[0] === day ? today : before; who = s.pin[1]; } else s.pin = null;

    // the dial
    const ringed = (a, b, paint) => {
      c.beginPath();
      c.arc(x, y, a, 0, TAU);
      c.arc(x, y, b, 0, TAU, true);
      c.fillStyle = paint;
      c.fill();
    };
    const sweep = (a, stops, more = '') => {
      const g = c.createConicGradient(a, x, y);
      for (const [p, v] of stops) g.addColorStop(clamp(p, 0, 1), `rgba(${v}${more})`);
      return g;
    };
    const enamel = c.createRadialGradient(x, y, near, x, y, rim);
    for (const [p, a] of [[0, .2], [.22, .08], [.7, .07], [1, .2]]) enamel.addColorStop(p, `rgba(${NIGHT},${a})`);
    ringed(R, rim, '#fffdf8');
    ringed(R, rim, sweep(-.2, METAL, ',.5'));
    ringed(rim, near, enamel);
    ringed(
      rim,
      near,
      sweep(
        -PI / 4,
        [[0, .75], [.12, .1], [.25, .35], [.38, .05], [.5, .7], [.62, .1], [.75, .35], [.88, .05], [1, .75]].map(([
          p,
          a
        ]) => [p, '255,255,255,' + a])
      )
    );
    s.dial.forEach((path, i) => {
      c.lineWidth = [.5, .6, 1.4][i];
      c.strokeStyle = [`rgba(${INKY},.05)`, `rgba(${INKY},.6)`, INK][i];
      c.stroke(path);
    });
    if (wide)
      for (let t = 60; t < DAY; t += 60)
        k.text(String(t), ...at(t, (rim + R) / 2 + 2.5), {
          size: 12,
          align: 'center',
          colour: SOFT,
          halo: false,
          turn: turn(t) + (t > 180 && t < 540 ? -PI / 2 : PI / 2)
        });
    k.ring(x, y, R, { width: small ? .8 : 1 });
    k.ring(x, y, rim, { width: .7 });
    k.star(x, y - (wide ? (rim + R) / 2 : R), wide ? 17 : 11, BRASS);
    for (const q of [.25, .5, .75]) k.ring(x, y, mix(near + 3, rim, q), { width: .5, colour: `rgba(${INKY},.13)` });

    // the slice of light: the turn that is running, and how long it may last
    if (here && now >= here.from) {
      const from = now - (now - here.from) % s.slice,
        end = Math.max(now, from + s.slice * smooth(0, Math.min(5, s.slice * .3), now - from));
      c.beginPath();
      c.arc(x, y, rim, turn(from), turn(end));
      c.arc(x, y, near, turn(end), turn(from), true);
      c.fillStyle = sweep(
        turn(from),
        [
          [from, 0], [Math.max(from, now - 12), .1], [now, .6], [Math.min(end, now + 16), .2],
          [Math.min(end, now + 60), .06], [end, .03], [end + .01, 0]
        ].map(([t, a]) => [(t - from) / DAY, '255,206,120,' + a])
      );
      c.fill();
      k.taper([at(end, near), at(end, rim)], 1.2, .4, `rgba(${GILT},.6)`);
    }

    // what the processor did. The newest is golden, then it is dark, and a lap later it has faded
    const alpha = old => old < .5 ? mix(1, .66, old * 2) : mix(.66, .2, old * 2 - 1),
      both = [[before, true], [today, false]];
    const age = (rgb, past, hot = rgb, most = 1) => sweep(
      -PI / 2,
      (
        past
          ? [[0, rgb, 0], [f + .012, rgb, 0], [f + .03, rgb, alpha(1)], [1, rgb, alpha(f)]]
          : [[0, rgb, alpha(f)], [f - .07, rgb, 1], [f - .02, hot, 1], [f, hot, 1], [f + .0005, hot, 0], [1, hot, 0]]
      ).map(([p, v, a]) => [p, `${v},${a * most}`])
    );
    c.lineCap = c.lineJoin = 'round';
    for (const [p, past] of both) {
      c.lineWidth = .5;
      p.shade.forEach((path, i) => {
        c.strokeStyle = age(NIGHT, past, NIGHT, .6 * [1, .62, .3][i]);
        c.stroke(path);
      });
      c.lineWidth = .8 * thin;
      c.strokeStyle = age(GILT, past, GOLD, .85);
      c.stroke(p.change);
      c.strokeStyle = age(INKY, past, INKY, .6);
      for (const way of p.ways) c.stroke(way);
      c.fillStyle = age(SCARLET, past);
      c.fill(p.wait);
      c.fillStyle = age(INKY, past, GOLD);
      c.fill(p.run);
    }
    if (who >= 0)
      for (const [width, a] of [[7, .14], [1.8, 1]]) {
        c.lineWidth = width * thin;
        c.strokeStyle = sweep(
          -PI / 2,
          there === today
            ? [[0, a], [f, a], [f + .0005, 0], [1, 0]].map(([p, v]) => [p, `${NIGHT},${v}`])
            : [[0, 0], [f + .012, 0], [f + .02, a], [1, a]].map(([p, v]) => [p, `${NIGHT},${v}`])
        );
        c.stroke(there.ways[who]);
      }
    for (const [p, past] of both) {
      const seen = t => {
        c.globalAlpha = alpha(past ? (now + DAY - t) / DAY : clamp((now - t) / DAY, 0, 1));
        return past ? t > now + 14 : t < now;
      };
      for (const [t, ...q] of p.dots) if (seen(t)) { k.dot(...q, 2.4 * thin, RED); k.dot(...q, 1.3 * thin, PAPER); }
      for (const [t, ...q] of p.stars) if (seen(t)) k.star(...q, 9 * thin);
    }
    c.globalAlpha = 1;

    // the hub: a milled ring of brass, and a scale like the one on a slide rule
    const on = v => PI * .75 + PI * 1.5 * Math.log(v / SHORT) / Math.log(LONG / SHORT),
      spoke = (a, from, to) => {
        const C = Math.cos(a), S = Math.sin(a);
        c.moveTo(x + C * from, y + S * from);
        c.lineTo(x + C * to, y + S * to);
      },
      g = near * .8,
      knob = on(s.slice);
    ringed(near, near - lip, sweep(-.9, METAL, ',1'));
    k.ring(x, y, near, { width: .9, colour: BRASS });
    k.ring(x, y, near - lip, { width: .7, colour: BRASS });
    c.beginPath();
    for (let i = 0; i < 150; i++) spoke(knob + i / 150 * TAU, near - 1.5, near - lip + 1.5);
    c.lineWidth = .6;
    c.strokeStyle = 'rgba(120,88,34,.42)';
    c.stroke();
    c.beginPath();
    for (let v = SHORT; v <= LONG; v += v < 20 ? 1 : v < 50 ? 2 : v < 100 ? 5 : 10)
      spoke(on(v), g, g + (v % 5 ? 3 : 4.5) * u);
    c.lineWidth = .5;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    for (const v of [5, 10, 20, 50, 100]) { spoke(on(v), g, g + 7 * u); }
    c.lineWidth = 1;
    c.stroke();
    if (wide)
      for (const v of near > 100 ? [5, 10, 20, 50, 160] : [5, 160]) {
        const q = on(v), l = g - (v < 9 ? 16 : v > 99 ? 23 : 17);
        k.text(String(v), x + Math.cos(q) * l, y + Math.sin(q) * (g - 15), {
          size: 12,
          align: 'center',
          colour: SOFT,
          halo: false
        });
      }
    const tip = [x + Math.cos(knob) * g, y + Math.sin(knob) * g];
    k.ring(x, y, g, { width: .6, from: on(SHORT), to: on(LONG), colour: `rgba(${INKY},.5)` });
    k.ring(x, y, g, { width: 2, from: on(SHORT), to: knob, colour: BRASS });
    k.glow(...tip, 12 * thin, '255,206,120', .8);
    k.star(...tip, 7 * thin, BRASS);

    // the hand, the programs that are here, and those who are still to come
    k.taper([at(now, near - lip), at(now, R)], 2.4, .8, BRASS);
    const size = left => (2 + 4 * Math.sqrt(left / 110)) * thin, out = R + (wide ? 12 : 6) * thin;
    today.jobs.forEach((j, i) => {
      if (now >= today.done[i]) return;
      const had = worked(today, i, now),
        r = size(j.need - had),
        p = at(Math.max(now, j.at), mix(out, level(j, had), smooth(j.at - 16, j.at, now)));
      if (here?.who === i && now >= here.from) {
        k.glow(...p, (wide ? 36 : 22) * thin, '255,206,120', .95);
        k.globe(...p, r + 1.5, '#d9a94f');
      } else k.globe(...p, r, now > j.at && now < today.first[i] ? '#d8686c' : '#8ea2c0');
    });
    c.globalAlpha = smooth(.8, .95, f);
    if (c.globalAlpha) for (const j of arrivals(day + 1)) k.globe(...at(j.at, out), size(j.need), '#8ea2c0');
    c.globalAlpha = 1;

    // the numbers, and the story of the program under the pointer
    const [from, to] = sides(w, small),
      plain = { halo: false },
      right = { ...plain, align: 'right' },
      mid = { ...plain, align: 'center' },
      big = clamp(near * .245, 17, 30),
      side = { size: small ? 15 : 22, weight: 350 },
      low = small ? 31 : 36;
    k.text(small ? 'slice' : 'time slice', x, y - big * .66, { ...mid, colour: SOFT });
    k.text(
      `${s.slice < 9.95 ? s.slice.toFixed(1) : Math.round(s.slice)} ms`,
      x,
      y + big * .36,
      { ...mid, size: big, weight: 300 }
    );
    k.text(small ? 'first wait' : 'until the first turn', from, 12, { ...plain, colour: RED });
    k.text(`${Math.round(today.pause)} ms`, from, low, { ...plain, ...side });
    k.text(small ? 'switching' : 'lost in switching', to, 12, { ...right, colour: BRASS });
    k.text(`${(today.lost * 100).toFixed(1)}%`, to, low, { ...right, ...side });
    if (who >= 0) {
      k.text(`${Math.round(there.jobs[who].need)} ms of work`, from, h - 9, { ...plain, colour: BLUE });
      k.text(
        `done after ${Math.round(there.done[who] - there.jobs[who].at)} ms`,
        to,
        h - 9,
        { ...right, colour: BLUE }
      );
    }
  }
};
