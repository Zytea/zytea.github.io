/* Which server keeps what: consistent hashing. A hash turns every key (a star) and every server (a globe) into a
   place on one ring, and a key belongs to the first server that comes after it, clockwise. So when a server comes,
   goes or moves, only the keys in between change hands.

     thin lines           from every key along the ring to its server
     gold                 the keys that just changed hands
     hollow circle        the place of a server that is switched off
     arc around a globe   its share of all keys
     black number         how many keys had to move
     red number           how many it would be without the ring, if the remainder of hash / number of servers said
                          where a key lives
     blue lights          somebody asks for a key

   Drag a server round the ring, or pull it off; drag a hollow circle to switch it on. A tap switches a server off or
   on, and a tap in the middle does that with the one that is named there. KEYS is how many keys there are, SALT deals
   the places (3131: no two servers on top of each other), PLAN says who is there, one step every EVERY seconds, until
   a visitor takes over. */
import { BLUE, BRASS, INK, PAPER, PI, RED, SOFT, TAU, clamp, mix, mod, smooth } from './kit.js';

const KEYS = 240,
  NAMES = [...'ABCDEFG'],
  SALT = 3131,
  EVERY = 7,
  PLAN = ['ACDEFG', 'ACDEF', 'ACDEFG', 'ABCDEFG', 'ACDEFG', 'ACEFG'],
  BAND = .045;  // BAND: how wide the ring of brass is
const METAL = [
  [0, '255,252,243'], [.1, '236,218,180'], [.2, '212,183,128'], [.34, '245,234,208'], [.5, '255,252,243'],
  [.62, '229,208,166'], [.72, '212,183,128'], [.86, '245,234,208'], [1, '255,252,243']
];  // brass, all the way round
// the hash: 32 bits that look like chance and are always the same. Then the keys, and the servers, named in the order
// in which they lie on the ring
const hash = n => {
  n = Math.imul(n ^ n >>> 16, 0x85ebca6b);
  n = Math.imul(n ^ n >>> 13, 0xc2b2ae35);
  return (n ^ n >>> 16) >>> 0;
};
const place = h => h / 2 ** 32 * TAU, bit = (i, n) => hash(i * 8 + n + 1e6) / 2 ** 32;
const keys = Array.from(
  { length: KEYS },
  (_, i) => {
    const h = hash(SALT * 4096 + i + 1), side = bit(i, 1) < .5 ? -.25 : .3;
    return {
      h,
      a: place(h),
      off: side * (.16 + .84 * bit(i, 2)),
      lift: (bit(i, 3) - .5) * .2,
      size: 3.6 + 5.6 * bit(i, 4) ** 3,
      late: bit(i, 5)
    };
  }
);
const home = NAMES.map((_, i) => place(hash(SALT * 4096 + 2049 + i))).sort((a, b) => a - b);

// the rule itself: the first server at or after a place, and how far it is. Then the rule for all keys
function owner(on, at, a) {
  let best = 9, who = 0;
  for (let j = 0; j < at.length; j++)
    if (on[j]) {
      const d = mod(at[j] - a, TAU);
      if (d < best) { best = d; who = j; }
    }
  return [who, best];
}
function settle(on, at) {
  const who = [], way = [], load = NAMES.map(() => 0);
  for (const q of keys) {
    const [j, d] = owner(on, at, q.a);
    who.push(j);
    way.push(d);
    load[j]++;
  }
  return { on, at, who, way, load, count: on.filter(Boolean).length };
}

// what is different between two states: the keys that moved, the stretches of the ring they lie on, and how many the
// remainder would have moved
function compare(was, now) {
  const moved = keys.map((_, i) => was.who[i] !== now.who[i]),
    arcs = [],
    cuts = [...was.at.filter((_, j) => was.on[j]), ...now.at.filter((_, j) => now.on[j])].sort((a, b) => a - b);
  cuts.forEach((to, i) => {
    const from = i ? cuts[i - 1] : cuts.at(-1) - TAU, mid = (from + to) / 2;
    if (to - from > 1e-6 && owner(was.on, was.at, mid)[0] !== owner(now.on, now.at, mid)[0]) arcs.push([from, to]);
  });
  const simple = was.count === now.count ? 0 : keys.filter(q => q.h % was.count !== q.h % now.count).length;
  return {
    was,
    moved,
    arcs,
    simple,
    count: moved.filter(Boolean).length,
    who: now.on.findIndex((v, j) => v !== was.on[j])
  };
}

export default {
  ratio: 1.36,
  label: 'A tilted ring with servers on it and stars around it. Every star is a key, and a thin line leads from it '
    + 'clockwise to its server.',
  hint: 'Drag a server round the ring, or tap it to switch it off',
  start: () => ({
    steps: PLAN.map(p => settle(NAMES.map(n => p.includes(n)), home)),
    own: null,
    held: -1,
    last: 3,
    spot: null,
    seen: null,
    ran: false,
    tags: []
  }),
  draw(k, s, { w, h, time, dt, drag, pointer, tap, still, small }) {
    const { c } = k,
      x = w / 2,
      y = h / 2,
      R = w * .36,
      flat = .62,
      roll = -.13,
      cr = Math.cos(roll),
      sr = Math.sin(roll),
      u = clamp(R / 310, .62, 1.2);
    // a point in space: its angle on the ring, how far outside of it, how high above it
    const at = (a, off = 0, lift = 0) => {
      const X = Math.cos(a) * R * (1 + off), Y = Math.sin(a) * R * (1 + off) * flat - lift * R;
      return [x + X * cr - Y * sr, y + X * sr + Y * cr];
    };
    const nearest = (state, X, Y) => state.at.map((a, j) => {
      const p = at(a);
      return [j, Math.hypot(p[0] - X, p[1] - Y)];
    }).sort((a, b) => a[1] - b[1])[0];

    // who is there: by the plan, or by the hand of the visitor
    const clock = time / EVERY + 1.43,
      step = Math.floor(clock),
      plan = i => s.steps[mod(i, PLAN.length)],
      mine = () => s.own ||= { was: plan(step - 1), now: plan(step), since: -99, last: time };
    const flip = (o, j, since) => {
      const on = [...o.now.on];
      on[j] = !on[j];
      if (on.filter(Boolean).length > 1) Object.assign(o, { was: o.now, now: settle(on, o.now.at), since });
    };  // the last two stay
    if (drag[0] || drag[1]) {
      const o = mine();
      if (s.held < 0) {
        s.held = s.last = pointer ? nearest(o.now, pointer[0] - drag[0], pointer[1] - drag[1])[0] : s.last;
        s.spot = at(o.now.at[s.held]);
        o.was = o.now;
        o.since = -99;
      }
      s.spot = [s.spot[0] + drag[0], s.spot[1] + drag[1]];
      const dx = s.spot[0] - x,
        dy = s.spot[1] - y,
        X = dx * cr + dy * sr,
        Y = (dy * cr - dx * sr) / flat,
        on = [...o.now.on],
        places = [...o.now.at];
      places[s.held] = mod(Math.atan2(Y, X), TAU);
      on[s.held] = Math.abs(Math.hypot(X, Y) / R - 1) < .36 || o.now.count - on[s.held] < 2;
      if (on[s.held] !== o.now.on[s.held]) { o.was = o.now; o.since = time; }
      o.now = settle(on, places);
      o.last = time;
    } else if (s.held >= 0 && (!pointer || s.seen && Math.hypot(pointer[0] - s.seen[0], pointer[1] - s.seen[1]) > 1))
      s.held = -1;
    const spot = pointer || s.seen;
    if (tap && spot) {  // on a server, or in the middle, on the one that is named there
      const o = mine(), [j, gap] = nearest(o.now, ...spot), named = o.now.change?.who ?? -1;
      if (gap < 40 || Math.hypot(spot[0] - x, spot[1] - y) < 80 * u) {
        s.last = gap < 40 ? j : named < 0 ? s.last : named;
        flip(o, s.last, time);
        o.last = time;
        s.held = -1;
      }
    }
    s.seen = pointer;
    s.ran ||= dt > 0;
    if (s.own && !still && time - s.own.last > 9) { // left alone: it goes on by itself, one server at a time
      const o = s.own;
      s.held = -1;
      flip(o, o.now.count < 6 ? o.now.on.indexOf(false) : Math.floor(bit(Math.floor(time), 7) * 7), time);
      o.last = time - 9 + EVERY;
    }
    const { was, now, since: from } =
        s.own || { was: plan(step - 1), now: plan(step), since: time - (clock - step) * EVERY },
      since = still || s.own && !s.ran ? 99 : time - from;
    // how golden the gold still is
    const lit = still || s.held >= 0 ? 1 : 1 - smooth(4.4, 6.4, Math.min(since, s.own ? time - s.own.last + 2 : 99));
    if (now.change?.was !== was) now.change = compare(was, now);
    const { change } = now,
      { moved, arcs, simple } = change,
      who = change.who < 0 ? s.last : change.who,
      [close, gap] = pointer ? nearest(now, ...pointer) : [-1, 99];
    const lamp = s.held >= 0 ? s.held : gap < 36 ? close : -1; // the server in the hand, or under the pointer
    // lines and stars, kept until something changes
    const thread = (path, q, way) => {
      const n = 3 + Math.ceil(way * 9);
      for (let j = 0; j <= n; j++) {
        const t = j / n, f = (1 - t) ** 1.6, p = at(q.a + way * t, q.off * f, q.lift * f);
        j ? path.lineTo(...p) : path.moveTo(...p);
      }
    };
    const spark = (path, q) => {
      const [X, Y] = at(q.a, q.off, q.lift), h = q.size * u * (.8 + .2 * Math.sin(q.a)), v = h * .36, e = .13;
      path.moveTo(X, Y - h);
      for (const [a, b, d, g] of [[1, -1, 1, 0], [1, 1, 0, 1], [-1, 1, -1, 0], [-1, -1, 0, -1]])
        path.quadraticCurveTo(X + a * v * e, Y + b * h * e, X + d * v, Y + g * h);
    };
    if (s.sky?.size !== w + h) { // what never moves: the stars, the marks on the ring, and where both are
      const stars = new Path2D(),
        marks = [[1, .016, .6], [7.5, .03, 1.1]].map(([every, long, width]) => {
          const path = new Path2D();
          for (let i = 0; i < 180; i += every) {
            const a = i / 90 * PI;
            path.moveTo(...at(a, -BAND));
            path.lineTo(...at(a, long - BAND));
          }
          return [path, width];
        });
      keys.forEach(q => spark(stars, q));
      s.sky = {
        size: w + h,
        stars,
        marks,
        dots: keys.map(q => at(q.a, q.off, q.lift)),
        band: Array.from({ length: 120 }, (_, i) => at(i / 60 * PI, -BAND / 2))
      };
    }
    if (change.size !== w + h) {
      Object.assign(change, {
        size: w + h,
        calm: NAMES.map(() => new Path2D()),
        gold: new Path2D(),
        warm: new Path2D()
      });
      keys.forEach((q, i) => {
        thread(moved[i] ? change.gold : change.calm[now.who[i]], q, now.way[i]);
        if (moved[i]) spark(change.warm, q);
      });
    }
    let { gold } = change;
    const { calm, warm } = change, { stars, marks, dots, band } = s.sky, ends = [];
    if (since < 2.4) { // on the way from one server to the other
      gold = new Path2D();
      keys.forEach((q, i) => {
        if (!moved[i]) return;
        const p = smooth(.2 + q.late * .9, 1.4 + q.late * .9, since), way = mix(was.way[i], now.way[i], p);
        thread(gold, q, way);
        if (p > 0 && p < 1) ends.push(at(q.a + way));
      });
    }

    // the ring: brass with fine marks around a blue glass, and light on the stretch that changes hands
    const pen = (colour, width, far, near) => {
      const g = c.createLinearGradient(0, y - R * flat, 0, y + R * flat);
      g.addColorStop(0, `rgba(${colour},${far})`);
      g.addColorStop(1, `rgba(${colour},${near})`);
      c.strokeStyle = g;
      c.lineWidth = width;
    };
    const light = list => {
      for (const [a, b] of arcs)
        for (const [width, strength] of list) {
          c.lineWidth = width * u;
          c.strokeStyle = `rgba(240,184,84,${strength * lit})`;
          c.beginPath();
          c.ellipse(x, y, R, R * flat, roll, a, b);
          c.stroke();
        }
    };
    c.save();
    c.translate(x, y);
    c.rotate(roll);
    c.scale(1, flat);
    const inner = R * (1 - BAND),
      glass = c.createRadialGradient(0, 0, R * .3, 0, 0, inner),
      brass = c.createConicGradient(.5, 0, 0);
    for (const [p, a] of [[0, 0], [.6, .03], [.88, .09], [1, .2]]) glass.addColorStop(p, `rgba(43,79,198,${a})`);
    for (const [p, v] of METAL) brass.addColorStop(p, `rgb(${v})`);
    c.beginPath();
    c.arc(0, 0, inner, 0, TAU);
    c.fillStyle = glass;
    c.fill();
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.arc(0, 0, inner, 0, TAU, true);
    c.fillStyle = brass;
    c.fill();
    c.restore();
    c.lineCap = c.lineJoin = 'round';
    for (const [path, width] of marks) { pen('20,26,51', width, .3, .7); c.stroke(path); }
    k.ring(x, y, inner, { flat, turn: roll, width: .7, colour: BRASS });
    pen('20,26,51', 1, .6, 1);
    c.beginPath();
    c.ellipse(x, y, R, R * flat, roll, 0, TAU);
    c.stroke();
    light([[18, .1], [10, .16], [4.5, .4]]);

    // the lines and the keys
    pen('20,26,51', .7, .15, .38);
    for (const p of calm) c.stroke(p);
    c.globalAlpha = 1 - lit;
    c.stroke(gold);
    c.globalAlpha = lit;
    pen('184,130,44', .8, .5, .72);
    c.stroke(gold);
    c.globalAlpha = 1;
    light([[2, 1]]);
    if (lamp >= 0 && s.held < 0) { pen('43,79,198', .9, .4, .7); c.stroke(calm[lamp]); }
    if (lit) {
      c.globalAlpha = lit;
      dots.forEach((p, i) => { if (moved[i]) k.glow(...p, 6.5 * u, '255,206,110', .8); });
      c.globalAlpha = 1;
    }
    c.fillStyle = INK;
    c.fill(stars);
    c.globalAlpha = lit;
    c.fillStyle = BRASS;
    c.fill(warm);
    c.globalAlpha = 1;
    for (const p of ends) { k.glow(...p, 7 * u, '255,206,120', .9); k.dot(...p, 1.6 * u, '#c98f2e'); }

    // somebody asks for a key: a light runs from it to its server
    if (!still)
      for (let j = 0; j < (small ? 6 : 11); j++) {
        const t = time / 3.4 + j * .291,
          n = Math.floor(t),
          i = Math.floor(bit(n * 13 + j, 6) * KEYS),
          q = keys[i],
          way = now.way[i],
          e = smooth(0, 1, t - n),
          tail = [];
        if (moved[i] && since < 2.4 || way < .12) continue;
        for (let m = 0; m <= 8; m++) {
          const v = Math.max(0, e - .26 * (1 - m / 8)), f = (1 - v) ** 1.6;
          tail.push(at(q.a + way * v, q.off * f, q.lift * f));
        }
        c.globalAlpha = Math.sin((t - n) * PI) ** .6;
        k.glow(...tail.at(-1), 8 * u, '43,79,198', .3);
        k.taper(tail, .1, 2.2 * u, BLUE);
        k.dot(...tail.at(-1), 1.7 * u, BLUE);
        c.globalAlpha = 1;
      }

    // the servers
    NAMES.forEach((_, j) => {
      const p = at(now.at[j]),
        r = 9 * u * (.86 + .14 * Math.sin(now.at[j])),
        fresh = smooth(0, .7, since),
        there = now.on[j] ? was.on[j] ? 1 : fresh : was.on[j] ? 1 - fresh : 0;
      if (j === lamp) k.glow(...p, 34 * u, '255,206,120', .7);
      if (there < 1) { k.dot(...p, r * .9, PAPER); k.ring(...p, r * .9, { width: 1, colour: BRASS }); }
      if (there) {
        c.globalAlpha = there;
        k.dot(...p, r + 6 * u, PAPER);
        k.ring(...p, r + 5 * u, { width: .6, colour: 'rgba(160,124,60,.5)' });
        k.ring(...p, r + 5 * u, { width: 2, colour: BRASS, from: -PI / 2, to: -PI / 2 + now.load[j] / KEYS * TAU });
        k.globe(...p, r * there, '#6f8cc4');
        c.globalAlpha = 1;
      }
    });
    if (s.held >= 0 && !now.on[s.held]) {
      const p = [clamp(s.spot[0], 16, w - 16), clamp(s.spot[1], 16, h - 16)];
      k.glow(...p, 26 * u, '255,206,120', .6);
      k.globe(...p, 9 * u, '#6f8cc4');
    }

    // their names: each looks for a place around its globe where it covers no star and no other name
    if (!change.tags || change.tagged !== w + h) {
      const globes = now.at.map(a => at(a)), said = [];
      change.tagged = w + h;
      change.tags = [];
      NAMES.map((_, j) => j).sort((a, b) => (b === s.held) - (a === s.held) || now.on[b] - now.on[a]).forEach(j => {
        const [X, Y] = globes[j],
          wide = now.on[j] ? 24 : 9,
          back = at(now.at[j] - .1),
          out = at(now.at[j], .1),
          unit = ([a, b]) => { const l = Math.hypot(a - X, b - Y) || 1; return [(a - X) / l, (b - Y) / l]; },
          [bx, by] = unit(back),
          [ox, oy] = unit(out),
          about = [dots, band].map(list => list.filter(q => Math.abs(q[0] - X) < 90 && Math.abs(q[1] - Y) < 60));
        let best = 1e9;
        for (let i = 0; i < 48; i++) {
          const a = i / 16 * TAU,
            C = Math.cos(a),
            S = Math.sin(a),
            lap = Math.floor(i / 16),
            r = (19 + lap * 6) * u + 3 + lap * 2,
            dx = C * (r + wide),
            dy = S * (r + 7),
            nx = X + dx,
            ny = Y + dy,
            hits = (list, a, b) => list.reduce((n, q) => n + (Math.abs(q[0] - nx) < a && Math.abs(q[1] - ny) < b), 0);
          const cost = hits(about[0], wide + 2, 10) + 2 * hits(about[1], wide, 10) + 60 * hits(said, wide + 26, 17)
            + 40 * (hits(globes, wide + 12 * u, 8 + 12 * u))
            + (nx < wide + 2 || nx > w - wide - 2 || ny < 10 || ny > h - 10 ? 99 : 0)
            + (Math.abs(nx - x) < 84 + wide && Math.abs(ny - y) < 50 ? 50 : 0) + 1.6 * Math.max(0, C * bx + S * by)
            - .7 * (C * ox + S * oy) + lap * .5;
          if (cost < best) { best = cost; change.tags[j] = [dx, dy]; }
        }
        if (best > 30 && !now.on[j]) change.tags[j] = null;
        else said.push([X + change.tags[j][0], Y + change.tags[j][1]]);
      });
    }
    change.tags.forEach((tag, j) => {
      if (!tag) { s.tags[j] = null; return; }
      const g = s.tags[j] ||= [...tag], p = at(now.at[j]), ease = dt && !still ? 1 - Math.exp(-dt * 9) : 1;
      g[0] += (tag[0] - g[0]) * ease;
      g[1] += (tag[1] - g[1]) * ease;
      const X = clamp(p[0] + g[0], 25, w - 28), Y = clamp(p[1] + g[1], 9, h - 9);
      if (!now.on[j]) { k.text(NAMES[j], X, Y, { align: 'center', size: 13, colour: SOFT }); return; }
      k.text(NAMES[j], X - 7, Y, { align: 'right', size: 13, weight: 600 });
      k.text(String(now.load[j]), X - 2, Y, { size: 13, colour: SOFT });
    });

    // the numbers
    const big = small ? 26 : 46, mid = { align: 'center', halo: false }, low = y + big * (small ? .72 : .62);
    k.text(
      `${NAMES[who]} ${change.who < 0 ? 'moves' : now.on[who] ? 'joins' : 'leaves'}`,
      x,
      y - big * (small ? 1.02 : .95),
      { ...mid, colour: SOFT }
    );
    k.text(String(change.count), x, y - big * .1, { ...mid, size: big, weight: 300 });
    k.text(small ? `of ${KEYS} move` : `of ${KEYS} keys change hands`, x, low, { ...mid, colour: SOFT });
    if (simple) k.text(`${small ? 'no ring' : 'without the ring'}: ${simple}`, x, low + 19, { ...mid, colour: RED });
  }
};
