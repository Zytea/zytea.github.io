/* One processor and twelve programs that take turns: round robin. The dial is the processor's time, one lap is DAY
   milliseconds. Every program is a line that starts at the hub when it comes and climbs to the rim, where its work is
   done. It climbs only while it has the processor. Each turn is one blade of a turbine: as wide as the turn is long,
   and as high as the program has got by then.

     strong line       it runs                                   red          it waits for its first turn
     thin line         it waits for its next turn                black gap    the processor changes to another one,
     star              it is done                                             as wide as that takes
     beads             the programs that are here, and outside those who are still to come

   What the hand has just written is white; most of a lap later it is only an outline on the blue. The scale in the hub shows
   how long a turn may last: drag to change that. A tap on a line prints that program in black. WORK is how much each
   program of a day has to do, and TOTAL all of it together, COST what one change takes, SHORT and LONG are the ends
   of the scale (all in milliseconds), GAP is about how far apart the programs come, LAP how many seconds the hand
   needs for one lap. Every lap brings another day. */
import { FACE, HERS, INK, LIGHT, PI, RED, SOFT, TAU, bow, clamp, font, ink, mix, red, sides, smooth, white } from './kit.js';

const DAY = 720,
  WORK = [96, 84, 74, 66, 58, 50, 44, 36, 30, 22, 16, 12],
  TOTAL = 580,
  COST = 1,
  SHORT = 5,
  LONG = 160,
  GAP = 44,
  LAP = 36,
  N = WORK.length;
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
      type = small ? 13 : Math.max(13.5, w * .0195),
      fat = small ? .72 : 1,
      zone = small ? 4.5 : 7,
      R = Math.min(w, h) / 2 - (small ? 13 : 25),
      u = R / 330,
      thin = clamp(u, .8, 1.12),
      wide = R > 205;  // wide: there is room for numerals
    const rim = R - (small ? 21 : Math.max(26, R * .105)),
      near = R * (small ? .4 : .36),
      lip = small ? 4.5 : 7,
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
      for (let i = 0; i < 72; i++) mark(rays, i * 10, near, rim);
      for (let i = 0; i < DAY; i += small ? 10 : 2)
        mark(i % 60 ? short : long, i, rim, rim + (i % 60 ? i % 10 ? 2.6 : 4.2 : 6) * (small ? .7 : 1));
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
    // a piece of the dial between two moments, from the hub up to the line P
    const blade = (path, P, from, to) => {
      path.moveTo(...at(from, near));
      P.forEach(p => path.lineTo(...p));
      path.lineTo(...at(to, near));
      bow(path, x, y, near, turn(to), turn(from));
      path.closePath();
    };
    const plan = d => {
      if (s.plans.has(d)) return s.plans.get(d);
      if (s.plans.size > 3) s.plans.clear();
      const p = schedule(arrivals(d), s.slice),
        { jobs, turns, first, done } = p,
        paths = n => Array.from({ length: n }, () => new Path2D()),
        [change, wait, run, blades, sheen] = paths(5),
        ways = paths(N),
        own = paths(N),
        heavy = left => (1.7 + 2.4 * Math.sqrt(left / 110)) * thin;
      jobs.forEach((j, i) => {
        j.foot = near + 5 + jobs.filter((o, n) => n < i && first[n] > j.at).length * 5 * thin;
        band(wait, climb(j.at, first[i] + .01, j.foot, j.foot), 1.4 * fat, 4 * fat);
      });
      turns.forEach((t, i) => {
        const j = jobs[t.who],
          a = level(j, j.need - t.had),
          b = level(j, j.need - t.has),
          P = climb(t.from, t.to, a, b),
          n = turns[i + 1];
        band(run, P, heavy(t.had), heavy(t.has));
        blade(blades, P, t.from, t.to);
        blade(own[t.who], P, t.from, t.to);
        // the shade on a blade, as an engraver cuts it: strokes along its back, closer together towards its last edge,
        // a long one and a short one in turn
        const long = t.to - t.from, cuts = Math.round(clamp(long / (small ? 4 : 2.6), long > 5 ? 3 : 0, 26));
        for (let q = 1; q <= cuts; q++) {
          const f = 1 - (1 - q / (cuts + 1)) ** 1.9, m = mix(t.from, t.to, f), r = mix(a, b, f);
          sheen.moveTo(...at(m, r));
          sheen.lineTo(...at(m, mix(r, near, (.18 + .5 * f) * [1, .62, 1.3, .5][q % 4])));
        }
        if (t.from > first[t.who]) ways[t.who].lineTo(...P[0]);
        trace(ways[t.who], P);
        const again = turns.find((o, m) => m > i && o.who === t.who);
        if (again) bow(ways[t.who], x, y, b, turn(t.to), turn(again.from));
        if (n) {
          const next = level(jobs[n.who], jobs[n.who].need - n.had);
          blade(change, [at(t.to, Math.max(b, next)), at(n.from, Math.max(b, next))], t.to, n.from);
        }
      });
      Object.assign(p, {
        change,
        wait,
        run,
        blades,
        sheen,
        ways,
        own,
        stars: done.map(t => [t, ...at(t, rim - (small ? 5.5 : 9))]),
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

    // the dial: a blue round with a stroke every ten milliseconds, and the rings on which a program has done a
    // quarter, a half and three quarters of its work
    k.disc(x, y, rim, HERS, 0);
    c.lineWidth = .8 * fat;
    c.strokeStyle = ink(.26);
    c.stroke(s.dial[0]);
    for (const q of [.25, .5, .75]) k.ring(x, y, mix(near + 5, rim, q), { width: .8 * fat, colour: ink(.42) });

    // what the processor did, written round the dial by the hand. What is older than three quarters of a lap is wiped
    // to outlines, by an edge that runs round ahead of the hand. a: how strong the new part is, and the old one
    const both = [[before, true], [today, false]],
      lap = (paint, past, [young, old]) => {
        const g = c.createConicGradient(-PI / 2, x, y),
          edge = past ? f + .25 : f - .75,
          stops = past
            ? [[f + .0235, 0], [f + .0237, old], [edge, old], [edge + .0003, young], [1, young]]
            : [[0, old], [edge, old], [edge + .0003, young], [f, young], [f + .0002, 0]];
        for (const [q, v] of stops) g.addColorStop(clamp(q, 0, 1), paint(v));
        return g;
      };
    // Of a day only the edges move. So it is drawn once as it looks when it is new, and once as it looks later, and what one sees of either is a
    // slice. "under" lies below the turn that is running, "over" above it. While somebody drags, every picture shows another day, and then
    // the two are mixed by a gradient that turns with the hand
    const parts = {
        under(g, p, tone) {
          for (const [how, what, width, paint] of [['fill', p.blades, 0, tone(white, 1, 0)], ['stroke', p.sheen, .8, tone(ink, .75, 0)], ['stroke', p.blades, 1, tone(ink, 1, .62)], ['fill', p.change, 0, tone(ink, 1, .62)]])
            if (paint) { g.lineWidth = width * fat || 1; g[how + 'Style'] = paint; g[how](what); }
        },
        over(g, p, tone) {
          g.lineWidth = 1 * fat;
          g.strokeStyle = tone(ink, 1, .62);
          for (const way of p.ways) g.stroke(way);
          g.fillStyle = tone(ink, 1, .8);
          g.fill(p.run);
          g.lineWidth = 2.6 * fat;
          g.strokeStyle = tone(white, 1, 1);
          g.stroke(p.wait);
          g.fillStyle = tone(red, 1, 1);
          g.fill(p.wait);
        }
      },
      sharp = c.getTransform().a,
      sheet = (p, part, old) => (p.sheets ||= {})[part + old] ||= (() => {
        const g = new OffscreenCanvas(Math.ceil(w * sharp), Math.ceil(h * sharp)).getContext('2d');
        g.scale(sharp, sharp);
        g.lineCap = g.lineJoin = 'round';
        parts[part](g, p, (paint, young, late) => (old ? late : young) && paint(old ? late : young));
        return g.canvas;
      })(),
      lay = part => {
        for (const [p, past] of both) {
          if (s.quiet > 0) { parts[part](c, p, (paint, ...v) => lap(paint, past, v)); continue; }
          const edge = clamp(past ? f + .25 : f - .75, 0, 1);
          for (const [old, from, to] of [[1, past ? f + .0237 : 0, edge], [0, edge, past ? 1 : f]]) {
            if (to - from < 1e-4) continue;
            c.save();
            c.beginPath();
            c.moveTo(x, y);
            bow(c, x, y, R + 2, turn(from * DAY), turn(to * DAY));
            c.closePath();
            c.clip();
            c.drawImage(sheet(p, part, old), 0, 0, w * sharp, h * sharp, 0, 0, w, h);
            c.restore();
          }
        }
      };
    for (const [d, p] of s.plans) if (d < day - 1) p.sheets = null;
    c.lineCap = c.lineJoin = 'round';
    lay('under');
    // the turn that is running, and how long it may last: hatched, one stroke for every millisecond
    if (here && now >= here.from) {
      const from = now - (now - here.from) % s.slice,
        end = Math.max(now, from + s.slice * smooth(0, Math.min(5, s.slice * .3), now - from));
      c.beginPath();
      c.moveTo(...at(end, near));
      c.arc(x, y, near, turn(end), turn(now), true);
      c.arc(x, y, rim, turn(now), turn(end));
      c.closePath();
      c.fillStyle = LIGHT;
      c.fill();
      c.beginPath();
      for (let t = Math.ceil(now); t < end; t += small ? 2 : 1) { c.moveTo(...at(t, near)); c.lineTo(...at(t, rim)); }
      c.lineWidth = .8 * fat;
      c.strokeStyle = INK;
      c.stroke();
      k.line([at(end, near), at(end, rim)], 1.4 * fat, INK);
    }
    if (who >= 0) {        // the one that is asked for, in black
      const past = there !== today;
      c.fillStyle = lap(ink, past, [1, 1]);
      c.fill(there.own[who]);
      c.lineWidth = 7 * fat;
      c.strokeStyle = lap(white, past, [1, 1]);
      c.stroke(there.ways[who]);
      c.lineWidth = 3.4 * fat;
      c.strokeStyle = lap(ink, past, [1, 1]);
      c.stroke(there.ways[who]);
    }
    lay('over');

    // the rim: white, with the milliseconds, and one field for every ten of them
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.arc(x, y, rim, 0, TAU, true);
    c.fillStyle = LIGHT;
    c.fill();
    k.zebra(x, y, R - zone, R, 36, { turn: -PI / 2, width: 1.2 * fat });
    k.ring(x, y, R, { width: 1.8 * fat });
    k.ring(x, y, rim, { width: 2.4 * fat });
    s.dial.slice(1).forEach((path, i) => {
      c.lineWidth = [.9, 1.8][i] * fat;
      c.strokeStyle = INK;
      c.stroke(path);
    });
    for (const [p, past] of both) {
      const seen = t => past ? t > now + 17 : t < now;
      for (const [t, ...q] of p.dots)
        if (seen(t)) {
          k.dot(...q, 3.6 * thin * (small ? .8 : 1), LIGHT);
          k.dot(...q, 2.5 * thin * (small ? .8 : 1), RED);
        }
      for (const [t, ...q] of p.stars)
        if (seen(t)) {
          k.disc(...q, small ? 4.6 : 7.4, LIGHT, 1.4 * fat);
          k.star(...q, small ? 4 : 6.4);
        }
    }

    // the hub: a white round with a divided edge that turns with the hand, and a scale like the one on a slide rule
    const on = v => PI * .75 + PI * 1.5 * Math.log(v / SHORT) / Math.log(LONG / SHORT),
      spoke = (a, from, to) => {
        const C = Math.cos(a), S = Math.sin(a);
        c.moveTo(x + C * from, y + S * from);
        c.lineTo(x + C * to, y + S * to);
      },
      g = near * .78,
      knob = on(s.slice);
    k.disc(x, y, near, LIGHT, 0);
    k.zebra(x, y, near - lip, near, 30, { turn: knob, width: 1.2 * fat });
    k.ring(x, y, near, { width: 2.4 * fat });
    c.beginPath();
    for (let v = SHORT; v <= LONG; v += v < 20 ? 1 : v < 50 ? 2 : v < 100 ? 5 : 10)
      spoke(on(v), g, g + (v % 5 ? 3 : 4.5) * thin);
    c.lineWidth = .9 * fat;
    c.strokeStyle = INK;
    c.stroke();
    c.beginPath();
    for (const v of [5, 10, 20, 50, 100, 160]) spoke(on(v), g, g + 7 * thin);
    c.lineWidth = 1.8 * fat;
    c.stroke();
    if (wide)
      for (const v of near > 80 ? [5, 10, 20, 50, 160] : [5, 160]) {
        const q = on(v), l = g - (v < 9 ? 14 : v > 99 ? 21 : 16);
        k.text(String(v), x + Math.cos(q) * l, y + Math.sin(q) * (g - 13), {
          size: 12.5,
          align: 'center',
          colour: SOFT,
          halo: false
        });
      }
    k.ring(x, y, g, { width: 1 * fat, from: on(SHORT), to: on(LONG) });
    k.ring(x, y, g, { width: 3.6 * fat, from: on(SHORT), to: knob });
    k.disc(x + Math.cos(knob) * g, y + Math.sin(knob) * g, small ? 3.6 : 5.6, LIGHT, 2 * fat);

    // the hand, the programs that are here, and those who are still to come
    for (const [width, colour] of [[small ? 4 : 6.4, INK], [small ? 1.8 : 3, LIGHT]])
      k.line([at(now, near), at(now, R + 1)], width, colour);
    const size = left => (2.8 + 4.4 * Math.sqrt(left / 110)) * thin * (small ? .8 : 1), out = R + (small ? 7 : 13);
    today.jobs.forEach((j, i) => {
      if (now >= today.done[i]) return;
      const had = worked(today, i, now),
        r = size(j.need - had),
        p = at(Math.max(now, j.at), mix(out, level(j, had), smooth(j.at - 16, j.at, now)));
      if (here?.who === i && now >= here.from) { k.disc(...p, r + 4.5 * fat, LIGHT, 2 * fat); k.star(...p, r + 3 * fat); }
      else if (now > j.at && now < today.first[i]) k.disc(...p, r, RED, 1.4 * fat);
      else k.globe(...p, r, LIGHT, [-.6, -.7], 1.4 * fat);
    });
    const next = smooth(.8, .95, f);
    if (next > .05) for (const j of arrivals(day + 1)) k.globe(...at(j.at, out), size(j.need) * next, LIGHT, [-.6, -.7], 1.4 * fat);

    // the milliseconds on the rim come last: the hand and the programs pass under them
    for (let t = 60; t < DAY; t += wide ? 60 : 180)
      k.text(String(t), ...at(t, rim + (R - zone - rim) * .58), {
        size: small ? 12.5 : type,
        align: 'center',
        halo: LIGHT,
        turn: turn(t) + (t > 180 && t < 540 ? -PI / 2 : PI / 2)
      });

    // the numbers, and the story of the program under the pointer
    const [from, to] = sides(w, small),
      plain = { halo: false, size: type },
      right = { ...plain, align: 'right' },
      mid = { ...plain, align: 'center' },
      big = small ? 20 : w * .035,
      top = small ? 13 : w * .03,
      row = top + (small ? 18 : w * .031),
      key = (X, Y, colour) => { if (!k.mute) k.line([[X, Y], [X + 13, Y]], 2.4, colour); },
      told = (t, X, Y, colour) => {      // words with a stroke of their colour before them
        c.font = font(type);
        if (X === from) { key(X, Y, colour); k.text(t, X + 20, Y, { ...plain, colour: SOFT }); } else {
          const W = c.measureText(t).width;
          key(X - W - 20, Y, colour);
          k.text(t, X, Y, { ...right, colour: SOFT });
        }
      };
    k.text(small ? 'slice' : 'time slice', x, y - near * .3, { ...mid, colour: SOFT });
    k.text(
      `${s.slice < 9.95 ? s.slice.toFixed(1) : Math.round(s.slice)} ms`,
      x,
      y + near * .06,
      { ...mid, size: clamp(near * .25, 14, 26), face: FACE }
    );
    k.text(`${Math.round(today.pause)} ms`, from, top, { ...plain, size: big, face: FACE });
    told(small ? 'waiting' : 'until the first turn', from, row, RED);
    k.text(`${(today.lost * 100).toFixed(1)}%`, to, top, { ...right, size: big, face: FACE });
    told(small ? 'lost' : 'lost in switching', to, row, INK);
    if (who >= 0) {
      const low = h - (small ? 9 : 12);
      k.text(`${Math.round(there.jobs[who].need)} ms${small ? '' : ' of work'}`, from, low, { ...plain, weight: 600 });
      k.text(
        `${small ? 'after' : 'done after'} ${Math.round(there.done[who] - there.jobs[who].at)} ms`,
        to,
        low,
        { ...right, weight: 600 }
      );
    }
  }
};
