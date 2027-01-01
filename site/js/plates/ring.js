/* Which server keeps what: consistent hashing. A hash turns every key (a star) and every server (a globe) into a
   place on one ring, and a key belongs to the first server that comes after it, clockwise. So when a server comes,
   goes or moves, only the keys in between change hands.

     thin lines           from every key along the ring to its server
     white stars, lines   the keys that just changed hands, and their way to the new server
     white field          the stretch of the ring they lie on
     empty circle         the place of a server that is switched off
     arc around a globe   its share of all keys
     number on the left   how many keys had to move
     red number           how many it would be without the ring, if the remainder of hash / number of servers said
                          where a key lives
     running beads        somebody asks for a key

   Drag a server round the ring, or pull it off; drag an empty circle to switch it on. A tap switches a server off or
   on, and a tap in the middle does that with the one that is named there. KEYS is how many keys there are, SALT deals
   the places (3131: no two servers on top of each other), PLAN says who is there, one step every EVERY seconds, until
   a visitor takes over. */
import { AIR, FACE, HERS, INK, LIGHT, PI, RED, SOFT, TAU, clamp, ink, mix, mod, sides, smooth } from './kit.js';

const KEYS = 240,
  NAMES = [...'ABCDEFG'],
  SALT = 3131,
  EVERY = 7,
  PLAN = ['ACDEFG', 'ACDEF', 'ACDEFG', 'ABCDEFG', 'ACDEFG', 'ACEFG'],
  BAND = .055,        // from the ring of the servers inwards to the edge of the blue round, and outwards to its own
  RIM = .035,
  HUB = .3;           // how large the round in the middle is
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
      u = clamp(R / 310, .62, 1.2),
      fat = small ? .72 : 1,
      size = small ? 13 : Math.max(13.5, w * .0195);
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
      if (gap < 40 || Math.hypot(spot[0] - x, spot[1] - y) < Math.max(34, 90 * u)) {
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
    // how much one still sees of the change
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
    const spark = (path, q, more = 0) => {
      const [X, Y] = at(q.a, q.off, q.lift),
        h = q.size * u * (.8 + .2 * Math.sin(q.a)) * 1.3 + more,
        v = h * (.4 + .012 * more),
        e = .13;
      path.moveTo(X, Y - h);
      for (const [a, b, d, g] of [[1, -1, 1, 0], [1, 1, 0, 1], [-1, 1, -1, 0], [-1, -1, 0, -1]])
        path.quadraticCurveTo(X + a * v * e, Y + b * h * e, X + d * v, Y + g * h);
    };
    if (s.sky?.size !== w + h) { // what never moves: the stars, the marks on the ring, and where both are
      const stars = new Path2D();
      keys.forEach(q => spark(stars, q));
      s.sky = {
        size: w + h,
        stars,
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
        if (moved[i]) spark(change.warm, q, small ? 3.4 : 5);
      });
    }
    let { gold } = change;
    const { calm, warm } = change, { stars, dots, band } = s.sky, ends = [];
    if (since < 2.4) { // on the way from one server to the other
      gold = new Path2D();
      keys.forEach((q, i) => {
        if (!moved[i]) return;
        const p = smooth(.2 + q.late * .9, 1.4 + q.late * .9, since), way = mix(was.way[i], now.way[i], p);
        thread(gold, q, way);
        if (p > 0 && p < 1) ends.push(at(q.a + way));
      });
    }

    // the blue round with a field for every server; the stretch that changes hands is white. Then the ring: white, with
    // a divided edge, and as thick as a coin
    const lies = draw => {
        c.save();
        c.translate(x, y);
        c.rotate(roll);
        c.scale(1, flat);
        draw();
        c.restore();
      },
      spoke = (a, from, to) => { c.moveTo(...at(a, from - 1)); c.lineTo(...at(a, to - 1)); },
      pen = (width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.stroke();
      },
      tilted = (r, q = {}) => k.ring(x, y, r * R, { flat, turn: roll, ...q }),
      field = 1 - BAND,
      show = lit * (still ? 1 : smooth(0, .6, since));
    c.lineCap = c.lineJoin = 'round';
    c.save();
    c.translate(0, small ? 5 : 9);
    lies(() => k.dot(0, 0, R * (1 + RIM), INK));
    c.restore();
    lies(() => k.dot(0, 0, R * (1 + RIM), LIGHT));
    lies(() => k.dot(0, 0, R * field, HERS));
    for (let q = HUB + .1; q < field - .02; q += .1) tilted(q, { width: .8 * fat, colour: ink(.26) });
    c.beginPath();
    for (let i = 0; i < 72; i++) if (i % 2 === 0 || !small) spoke(i * TAU / 72, i % 6 ? .7 : HUB, field);
    pen(.8 * fat, ink(.26));
    if (show > .01)
      for (const [a, b] of arcs) {
        const e = mix(field, HUB, show), n = Math.max(2, Math.ceil((b - a) / .03));
        c.beginPath();
        for (let i = 0; i <= n; i++) c.lineTo(...at(mix(a, b, i / n), field - 1));
        for (let i = n; i >= 0; i--) c.lineTo(...at(mix(a, b, i / n), e - 1));
        c.closePath();
        c.fillStyle = LIGHT;
        c.fill();
        pen(1.6 * fat, INK);
        // shaded like a blade: strokes from the ring inwards, closer towards the server
        c.beginPath();
        const cuts = Math.round((b - a) * R * (small ? .16 : .22));
        for (let i = 1; i < cuts; i++) {
          const q = mix(a, b, 1 - (1 - i / cuts) ** 1.6);
          spoke(q, mix(field, e, (.3 + .6 * i / cuts) * [1, .55, .8, .42][i % 4]), field);
        }
        pen(1 * fat, INK);
      }
    c.beginPath();
    now.at.forEach((a, j) => { if (now.on[j]) spoke(a, HUB, field); });
    pen(2 * fat, INK);
    c.beginPath();
    for (let i = 0; i < 36; i++) {
      const a = i * TAU / 36, b = a + TAU / 72;
      for (let e = 0; e <= 4; e++) { const p = at(mix(a, b, e / 4), RIM); e ? c.lineTo(...p) : c.moveTo(...p); }
      for (let e = 4; e >= 0; e--) c.lineTo(...at(mix(a, b, e / 4), RIM * .1));
      c.closePath();
    }
    c.fillStyle = INK;
    c.fill();
    c.beginPath();
    for (let i = 0; i < 180; i += small ? 2 : 1) spoke(i * TAU / 180, field, field + (i % 5 ? .014 : .026));
    pen(.9 * fat, INK);
    tilted(1 + RIM, { width: 1.8 * fat });
    tilted(1 + RIM * .1, { width: 1.1 * fat });
    tilted(field, { width: 2.4 * fat });

    // the lines and the keys
    const draw = (paint, width, colour) => {
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.stroke(paint);
    };
    for (const p of calm) draw(p, .9 * fat, ink(.62));
    // the white ones get thin and small before they are black again
    draw(gold, .9 * fat, ink(.62));
    if (lit > .1) {
      draw(gold, (small ? 3 : 4) * Math.max(.3, lit), INK);
      draw(gold, (small ? 1.5 : 2) * lit, LIGHT);
    }
    if (lamp >= 0 && s.held < 0) draw(calm[lamp], 1.8 * fat, INK);
    c.fillStyle = INK;
    c.fill(stars);
    if (lit > .02) {
      let big = warm;
      if (lit < 1) {
        big = new Path2D();
        keys.forEach((q, i) => { if (moved[i]) spark(big, q, (small ? 3.4 : 5) * lit); });
      }
      draw(big, 3 * fat * Math.min(1, lit * 3), INK);
      c.fillStyle = lit > .2 ? LIGHT : INK;
      c.fill(big);
    }
    for (const p of ends) k.disc(...p, small ? 2 : 3, LIGHT, 1.4 * fat);

    // somebody asks for a key: a bead runs from it to its server
    if (!still)
      for (let j = 0; j < (small ? 5 : 9); j++) {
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
        const z = Math.sin((t - n) * PI) ** .4;
        k.taper(tail, .3, 3 * fat * z, INK);
        k.disc(...tail.at(-1), (small ? 2.4 : 3.6) * z, LIGHT, 1.5 * fat);
      }

    // the servers
    const globe = (p, r) => { k.globe(...p, r, LIGHT, [-.6, -.7], 1.6 * fat); };
    NAMES.forEach((_, j) => {
      const p = at(now.at[j]),
        r = (small ? 6.4 : 9.4) * (.9 + .1 * Math.sin(now.at[j])),
        air = small ? 4 : 6.5,
        fresh = smooth(0, .7, since),
        there = now.on[j] ? was.on[j] ? 1 : fresh : was.on[j] ? 1 - fresh : 0;
      if (there < 1) k.disc(...p, r * .9, LIGHT, 1.6 * fat);
      if (there > .02) {
        k.disc(...p, (r + air + (j === lamp ? 3 : 0)) * there, LIGHT, (j === lamp ? 2.6 : 1.6) * fat);
        k.ring(...p, (r + air * .5) * there, {
          width: (small ? 2.4 : 3.8) * there, from: -PI / 2, to: -PI / 2 + now.load[j] / KEYS * TAU
        });
        globe(p, r * there);
      }
    });
    if (s.held >= 0 && !now.on[s.held]) {
      const p = [clamp(s.spot[0], 16, w - 16), clamp(s.spot[1], 16, h - 16)];
      k.disc(...p, (small ? 6.4 : 9.4) + (small ? 4 : 6.5), LIGHT, 2.6 * fat);
      globe(p, small ? 6.4 : 9.4);
    }

    // the middle: whom this is about
    lies(() => k.disc(0, 0, R * HUB, LIGHT, 0));
    tilted(HUB, { width: 2.4 * fat });
    tilted(HUB - .035, { width: 1 * fat });
    const mid = { align: 'center', halo: false };
    k.text(NAMES[who], x, y - (small ? 6 : R * .045), { ...mid, size: small ? 17 : R * .13, face: FACE });
    k.text(change.who < 0 ? 'moves' : now.on[who] ? 'joins' : 'leaves', x, y + (small ? 8 : R * .065),
      { ...mid, size: small ? 12.5 : size, colour: SOFT });

    // their names: each looks for a place around its globe where it covers no star and no other name
    if (!change.tags || change.tagged !== w + h) {
      const globes = now.at.map(a => at(a)), said = [], white = [];      // white: where the white stars and lines are
      keys.forEach((q, i) => {
        if (moved[i])
          for (const t of [0, .15, .3, .5, .7, .88]) {
            const f = (1 - t) ** 1.6;
            white.push(at(q.a + now.way[i] * t, q.off * f, q.lift * f));
          }
      });
      for (const [a, b] of arcs)
        for (let i = 0; i <= 8; i++) for (let r = .5; r < field; r += .1) white.push(at(mix(a, b, i / 8), r - 1));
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
          about = [dots, band, white].map(list => list.filter(q => Math.abs(q[0] - X) < 90 && Math.abs(q[1] - Y) < 60));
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
            // one that is switched off rather goes without its name than stand between white stars: the hub names it, too
            + (now.on[j] ? 4 * hits(about[2], wide + 4, 13) : 31 * hits(about[2], wide + 11, 15))
            // the corners belong to the numbers
            + (nx - wide < (small ? 114 : w * .24) && ny < (small ? 52 : w * .085) ? 60 : 0)
            + (nx + wide > w - (small ? 100 : w * .16) && ny > h - (small ? 42 : w * .085) ? 60 : 0)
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
    const behind = (X, Y) => {      // what lies behind a word: the blue round, or the page
      const dx = X - x, dy = Y - y;
      return Math.hypot(dx * cr + dy * sr, (dy * cr - dx * sr) / flat) < R * (1 - BAND) - 12 ? HERS : true;
    };
    change.tags.forEach((tag, j) => {
      if (!tag) { s.tags[j] = null; return; }
      const g = s.tags[j] ||= [...tag], p = at(now.at[j]), ease = dt && !still ? 1 - Math.exp(-dt * 9) : 1;
      g[0] += (tag[0] - g[0]) * ease;
      g[1] += (tag[1] - g[1]) * ease;
      const X = clamp(p[0] + g[0], 25, w - 28), Y = clamp(p[1] + g[1], 9, h - 9);
      if (!now.on[j]) { k.text(NAMES[j], X, Y, { align: 'center', size, face: FACE, colour: SOFT, halo: behind(X, Y) }); return; }
      c.fillStyle = behind(X, Y) === true ? AIR : HERS;                // nothing shows between the name and its number
      if (!k.mute) c.fillRect(X - 8, Y - size * .62, 11, size * 1.24);
      k.text(NAMES[j], X - 5, Y, { align: 'right', size: size * 1.1, weight: 600, face: FACE, halo: behind(X, Y) });
      k.text(String(now.load[j]), X, Y, { size, weight: 600, halo: behind(X, Y) });
    });

    // the numbers
    const [left, right] = sides(w, small),
      big = small ? 20 : w * .035,
      row = small ? 18 : w * .031,
      top = small ? 13 : w * .03,
      low = h - (small ? 9 : 13);
    k.text(String(change.count), left, top, { size: big, face: FACE, halo: false });
    k.text(small ? `of ${KEYS} keys move` : `of ${KEYS} keys change hands`, left, top + row, { size, colour: SOFT, halo: small });
    if (simple) {
      k.text(String(simple), right, low - row * .94, { size: big, face: FACE, align: 'right', colour: RED, halo: false });
      k.text('without the ring', right, low, { size, align: 'right', colour: SOFT, halo: false });
    }
  }
};
