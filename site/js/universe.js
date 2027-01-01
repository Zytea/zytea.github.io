/* Sky, from the planets to everything there is to see. You leave in steps, and each step is drawn from real places:
   the Sun, a star or a galaxy stands where it stands, in its own direction and at its own distance.

     steps.js        the steps from near to far, and how much of the universe the ring holds at each of them
     planets.js      the planets, on any day you like
     near.js         the nearest stars, and the stars of the constellations
     galaxy.js       the Milky Way
     deep.js         the Local Group, the clusters, and all the rest
   and what one passes on the way from one step to the next:
     border.js       where the solar system ends, and the star clusters next to us
     halo.js         all that flies round the Milky Way
     shore.js        the galaxies next door
     walls.js        superclusters, walls and quasars

   All of this is for the page Sky: outward.js says where one is, and draws it.
   A layer is a function that gets a small box of tools and returns { draw(c, v, put) }. What lies on the way is an
   object: { span: [.1, .9], layer }. It can be seen from .1 to .9, counted in steps, and is strongest in between.
     c               the pen for what lies behind the middle and the pen for what lies in front of it: c.back,
                     c.front, or c.at(depth)
     v.at([x, y, z]) a place, in light-years from the Sun along the axes of the Earth's equator -> [x, y on the
     screen, depth]
     v.S             how large this layer is now: 1 when it fills the ring, smaller when you have moved on, larger
                     before you arrive. On the way it is always 1
     v.scale         how many px a light-year is now
     v.alpha         how much of it may show; v.rest: 1 while it is the step you are in, or the part of the way
     v.type          how much larger than at first the letters are in this window
     put(...)        asks for a name beside a place. Names that find no room stay away
   Everything is light on a dark ground. The tools of a layer hold its colours: ink for lines and points, night for the dark
   that all of it lies on, ours for the place where we are, and gold, blue, pink and haze */
import { RAD as D, clamp, make, mix, smooth } from './draw.js';
import { STEPS as ALL, grown, reach } from './steps.js';
import { solar } from './planets.js';
import { nearest, signs } from './near.js';
import { milkyWay } from './galaxy.js';
import { clusters, everything, localGroup, onRim, pointing } from './deep.js';
import { border, neighbours } from './border.js';
import { halo } from './halo.js';
import { shore } from './shore.js';
import { walls } from './walls.js';

const LAYERS = {
  planets: solar,
  nearest,
  signs,
  galaxy: milkyWay,
  group: localGroup,
  clusters,
  all: everything
};
const WAYS = { border, neighbours, halo, shore, walls };
export const STEPS = ALL.map(s => ({ ...s, layer: LAYERS[s.id] }));
// what is ours at each of them. Its name has a colour of its own
const OURS = {
  planets: /^Earth/, border: /^(Sun|Voyager 1$)/, nearest: /^Sun$/, neighbours: /^We were here/, signs: /^Sun$/, galaxy: /^Sun$/, group: /^Milky Way$/,
  clusters: /^Local Group$/, all: /^We are here$/
};
// all of it, from near to far
const PARTS = [
  ...STEPS.map((s, i) => Object.assign(s, { i, order: i })),
  ...Object.entries(WAYS).map(([id, w]) => ({ ...w, id, order: (w.span[0] + w.span[1]) / 2 }))
].sort((a, b) => a.order - b.order);
export { grown, reach };

// ---------- directions. Everything is kept in the axes of the Earth's equator (J2000)
export const equatorial = (ra, dec, far = 1) => [
  Math.cos(dec * D) * Math.cos(ra * D) * far,
  Math.cos(dec * D) * Math.sin(ra * D) * far,
  Math.sin(dec * D) * far
];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// the three axes of a plane: towards its zero, a quarter turn on, and up
const frame = (north, zero) => {
  const y = cross(north, zero), n = Math.hypot(...y), Y = y.map(v => v / n);
  return [cross(Y, north), Y, north];
};
const GALAXY = frame(equatorial(192.85948, 27.12825), equatorial(266.40499, -28.93617));
export const galactic = (l, b, far = 1) => {
  const [x, y, z] = equatorial(l, b, far);
  return [0, 1, 2].map(i => GALAXY[0][i] * x + GALAXY[1][i] * y + GALAXY[2][i] * z);
};
const PLANES = {
  ecliptic: frame(equatorial(270, 66.5607), [1, 0, 0]),
  galactic: GALAXY,
  supergalactic: frame(galactic(47.37, 6.32), galactic(137.37, 0))
};
export const CENTRE = galactic(0, -.05, 26670);                      // of the Milky Way

const turnOf = m => { // three axes as one turn, so that one plane can swing into the next
  const [[a, b, c], [d, e, f], [g, h, i]] = m, t = a + e + i;
  let q;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; q = [s / 4, (h - f) / s, (c - g) / s, (d - b) / s]; } else if (
    a > e && a > i
  ) { const s = Math.sqrt(1 + a - e - i) * 2; q = [(h - f) / s, s / 4, (b + d) / s, (c + g) / s]; } else if (e > i) {
    const s = Math.sqrt(1 + e - a - i) * 2;
    q = [(c - g) / s, (b + d) / s, s / 4, (f + h) / s];
  } else { const s = Math.sqrt(1 + i - a - e) * 2; q = [(d - b) / s, (c + g) / s, (f + h) / s, s / 4]; }
  return q;
};
const between = (p, q, t) => {
  let k = p.reduce((n, v, i) => n + v * q[i], 0), s = 1;
  if (k < 0) { k = -k; s = -1; }
  const a = Math.acos(Math.min(1, k)),
    n = Math.sin(a),
    u = n < 1e-5 ? 1 - t : Math.sin((1 - t) * a) / n,
    w = n < 1e-5 ? t : Math.sin(t * a) / n;
  return p.map((v, i) => v * u + q[i] * w * s);
};
const axes = ([w, x, y, z]) => [
  [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]
];
const TURNS = STEPS.map(s => turnOf(PLANES[s.plane])), LAST = STEPS.length - 1;

/* What the ring holds, seen from outside. o = { z, cx, cy, r, inc, roll, rot }: the step, the ring on the screen, how
   far we look down on it, how far it leans, and which longitude of the plane stands in front */
export function camera({ z, cx, cy, r, inc, roll = 0, rot = 0 }) {
  const i = clamp(Math.floor(z), 0, LAST - 1),
    M = axes(between(TURNS[i], TURNS[i + 1], smooth(.12, .88, z - i))),
    k = r / reach(z),
    home = smooth(2.25, 2.95, z);
  const ci = Math.cos(inc),
    si = Math.sin(inc),
    cr = Math.cos(roll),
    sr = Math.sin(roll),
    co = Math.cos(rot),
    so = Math.sin(rot);
  return p => { // the middle of the picture is the Sun at first, the middle of the galaxy from the fourth step on
    const x = p[0] - CENTRE[0] * home,
      y = p[1] - CENTRE[1] * home,
      h = p[2] - CENTRE[2] * home,
      a = M[0][0] * x + M[0][1] * y + M[0][2] * h,
      b = M[1][0] * x + M[1][1] * y + M[1][2] * h,
      up = M[2][0] * x + M[2][1] * y + M[2][2] * h;
    const X = (b * co - a * so) * k, Z = (a * co + b * so) * k, Y = up * k, v = Y * ci - Z * si;
    return [cx + X * cr - v * sr, cy - X * sr - v * cr, Y * si + Z * ci];
  };
}

// ---------- names. Each is an element that stands beside its place and looks for a seat where it covers nothing
const SEATS = [[1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, 1], [0, -1]], NEAR = SEATS.length;
// the same a step farther off: only for a name that would stand across the ring otherwise
SEATS.push(...SEATS.map(s => [...s, 13]));
function namesIn(box) {
  const all = new Map();
  let wanted = [], high = 16, clock = 0, where = 0;                  // how high a name is; when we drew last, and where
  const meet = pointing();
  let seen = [], known = [], met = null;                             // what had a name last, what asked for one, and whose the pointer is at
  const boxOf = (n, s) => {
    if (n.seat) {
      const [x, y, part = 0] = n.seat, left = x - n.w * part;
      return [left, y - high / 2, left + n.w, y + high / 2];
    }
    const [h, v, more = 0] = SEATS[s], gap = n.gap + more,
      x = h ? h > 0 ? n.x + gap : n.x - gap - n.w : n.x - n.w / 2,
      y = n.y + v * (h ? gap * .5 + high * .375 : gap + 2 + high / 2);
    return [x, y - high / 2, x + n.w, y + high / 2];
  };
  return {
    // han and name: what it is called; more: what shows when the pointer is near; gap: how far the name keeps from
    // its place; rank: small numbers choose first; seat: [x, y, part]: the layer has chosen for itself. The name
    // stands there or nowhere, with its start (part 0), its middle (.5) or its end (1) at x, and tells all it has
    // of: the step or the part of the way that it belongs to
    // home: as soon as its first seat is free again, it goes back there
    put(key, { han = '', name = '', more = '', x, y, gap = 8, rank = 5, strong = false, seat, ask = 1, of, home = false }) {
      // an element keeps its words for good. On a phone a name has other words, so it is another element
      key += han ? '' : ' only';
      wanted.push({ key, han, name, more, x, y, gap, rank: seat && more ? -1 : rank, strong, seat, ask, of, home });
    },
    settle({ w, h, shade, avoid = [], mouse, short, tell, type = 1, cx, cy, r, inc, roll, time = 0, z = 0, on }) {
      high = 16 * type;
      // so much is left of what a name was: they come and go within a third of a second. When the clock stands still
      // or jumps they do it at once. While one travels, a name that had to go or to leap comes back after a second
      const past = time - clock, left = past > 0 && past < .5 ? Math.exp(-past * 9) : 0;
      const travels = left && Math.abs(z - where) > 1e-4;
      [clock, where] = [time, z];
      // whether a ring of the page would run through a name. On the way the ring of a step is as large as the step
      const rings = [Math.floor(z), Math.ceil(z)].map(i => grown(i, z)).filter(S => S > .15 && S < 2),
        crossed = box => onRim(box, { cx, cy, r, inc, roll, on }, rings);
      // what the pointer is at: a name, or else the nearest place
      const loose = wanted.filter(n => !n.seat), far = n => Math.hypot(n.x - mouse[0], n.y - mouse[1]);
      const pointed = mouse && (loose.find(n => n.key === met?.key)
        || loose.reduce((best, n) => far(n) < (best ? far(best) : 34) ? n : best, null));
      const taken = [...avoid], live = new Set();
      if (pointed?.more) {
        tell?.(pointed.name, [pointed.more]);
        if (short) { pointed.more = ''; pointed.strong = true; }
      }
      for (const n of wanted) {
        if (n.seat) continue;
        const k = n.gap * .6, spot = [n.x - k, n.y - k, n.x + k, n.y + k];
        spot.of = n;
        taken.push(spot);
        if (n === pointed) n.rank = -1;
      }
      for (const n of wanted.sort((a, b) => a.rank - b.rank)) {
        let e = all.get(n.key);
        if (!e) {
          const el = make('span', OURS[n.of]?.test(n.name) ? 'is-ours' : ''), b = make('b', '', n.han), i = make('i');
          b.lang = 'zh';
          if (n.han) el.append(b);
          el.append(make('u', '', n.name), i);
          box.append(el);
          all.set(n.key, e = { el, i, seat: -1, w: {}, o: 0 });
        }
        // it stays where it is as long as it can. Across the ring it stands only when nothing else is free
        // over: right across the dots of other things, but never across a name
        const free = (b, over) => b[0] > 4
            && b[2] < w - 4
            && b[1] > 4
            && b[3] < h - 4
            && !taken.some(t => b[0] < t[2] + 3
              && b[2] > t[0] - 3
              && b[1] < t[3]
              && b[3] > t[1]
              && t.of !== n
              && !(over && t.of))
            && !(shade && [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].some(t =>
              shade(mix(b[0], b[2], t), n.seat ? n.seat[1] : n.y) > .3)),
          seat = (good, from = 0, to = NEAR) => good(boxOf(n, Math.max(0, e.seat))) && e.seat >= 0
            ? e.seat
            : SEATS.findIndex((_, i) => i >= from && i < to && good(boxOf(n, i)));
        let s = -1;
        // all it has to say, or its first sentence, or at least its name
        for (const more of n.more && (n.seat || n === pointed) ? [n.more, n.more.split('. ')[0], ''] : ['']) {
          if (e.i.textContent !== more) e.i.textContent = more;
          e.el.classList.toggle('is-strong', n.strong);
          n.w = e.w[more + short + !!n.strong] ||= e.el.offsetWidth;
          if (!n.w) e.w = {};
          if (!n.seat) s = n.home && e.seat > 0 && (!left || time > (e.from || 0)) && free(boxOf(n, 0)) && !crossed(boxOf(n, 0)) ? 0 : seat(b => free(b) && !crossed(b));
          if (s < 0) {
            if (n.strong || n.rank < 2 || n.seat || n === pointed) s = seat(b => free(b));      // the lesser names rather stay away
            const off = n.seat ? -1 : seat(b => free(b) && !crossed(b), NEAR, SEATS.length);
            if (off >= 0) s = off;
          }
          // what the pointer is at never goes away: it may cross the dots of others, and so may all that is told
          if (s < 0 && (n === pointed || n.seat && more)) s = seat(b => free(b, true));
          if (s >= 0) break;
        }
        if (s < 0) continue;
        // a name that has to leap fades where it stands, with its old words, and then it comes at its new seat
        const b = boxOf(n, s), words = e.i.textContent, waits = travels && n !== pointed && e.from > time,
          leaps = e.on && (e.seat !== s || Math.hypot(b[0] - e.box[0], b[1] - e.box[1]) > 24);
        e.o = leaps || waits ? e.o * left : mix(n.ask, e.o, left);
        if (!leaps || e.o < .1) {
          if (leaps) e.from = time + 1;
          Object.assign(e, { seat: s, box: b, on: true, words });
          if (!left) e.o = n.ask;
        } else if (words !== e.words) e.i.textContent = e.words;
        taken.push(b);
        live.add(n.key);
        e.own = e.box.map((q, i) => q - (i % 2 ? n.y : n.x));         // seen from its place
        e.el.style.transform = `translate(${e.box[0].toFixed(1)}px,${e.box[1].toFixed(1)}px)`;
        e.el.style.opacity = e.o.toFixed(3);
        e.el.style.visibility = '';
      }
      for (const [key, e] of all) {
        if (live.has(key) || e.on === false) continue;
        e.o *= left;
        e.el.style.opacity = e.o.toFixed(3);
        if (e.o > .05) continue;
        e.from = time + 1;
        e.on = false;
        e.seat = -1;
        e.box = null;
        e.el.style.visibility = 'hidden';
      }
      seen = loose.filter(n => live.has(n.key));
      known = loose;
      wanted = [];
    },
    // the thing at whose name the pointer is. named: the name that the arrow keys have come to, even if it has just made room
    at(mouse, named) {
      return met = named && known.find(n => all.get(n.key)?.el === named) || meet(mouse, seen, key => all.get(key)?.own);
    },
    forget() {
      for (const e of all.values()) e.w = {};
    }
  };
}

/* The whole sky beyond the planets. box: where the names go
   draw(back, front, o): o = { z, alpha, words, cx, cy, r, inc, roll, rot, time, ms, w, h, low, shade(x, y), avoid, mouse, named,
   short, type, least, on(x, y), tell(name, words) }. words: how much of the names may show. low: where they end, when the picture goes on below them. on: whether a place lies within
   the ring of the page. tell hears what the
   thing at the pointer has to say. words: the same at different lengths, the longest first. short: the disc is
   small. Every name is said in one language only, and there is no room for what a thing has to say: the page writes that
   elsewhere */
export function universe(box, tools) {
  const names = namesIn(box), layers = [];
  /* Some layers take a while to build, the Milky Way a tenth of a second. So each of them is built when it is seen
     for the first time, or before that, one after the other, while the browser has nothing else to do */
  const layer = i => {
    if (layers[i] === undefined) {
      const s = PARTS[i];
      try {
        const colours = { ...tools.colours, night: STEPS[Math.round(s.order)].night };
        layers[i] = s.layer?.({ ...tools, colours, step: s, equatorial, galactic, CENTRE }) ?? null;
      } catch (e) { console.error(`The step ${s.id} of Sky is left out:`, e); layers[i] = null; }
    }
    return layers[i];
  };
  const quiet = globalThis.requestIdleCallback ?? (f => setTimeout(f, 90)),
    ahead = i => i < PARTS.length && quiet(() => { layer(i); ahead(i + 1); });
  if (globalThis.requestAnimationFrame) ahead(0);
  return {
    lay() { names.forget(); },
    draw(back, front, o) {
      const at = camera(o), pens = { back, front, at: depth => depth > 0 ? front : back }, scale = o.r / reach(o.z);
      const met = names.at(o.mouse, o.named), mouse = met ? [met.x, met.y] : o.mouse;     // at its name is at the thing itself
      PARTS.forEach((p, n) => {
        const S = p.span ? 1 : grown(p.i, o.z);
        let show, rest;
        if (p.span) {
          const [a, b] = p.span, soft = Math.min(.1, (b - a) / 3);
          show = smooth(a, a + soft, o.z) * smooth(b, b - soft, o.z);
          rest = show * show;
        } else {
          show = smooth(.012, .12, S) * smooth(14, 2.5, S);
          rest = 1 - Math.min(1, Math.abs(o.z - p.i) * 2.2);
        }
        const alpha = o.alpha * show, ask = smooth(0, .2, rest) * (o.words ?? 1);    // a name is there or not there
        if (alpha < .01 || !layer(n)) return;
        back.alpha = front.alpha = alpha;
        layer(n).draw(
          pens,
          { ...o, mouse, at, S, scale, alpha, rest, px: o.r * S },
          (key, name) => { if (ask > .02) names.put(p.id + key, { ...name, of: p.id, ask: ask * (name.ask ?? 1) }); }
        );
      });
      back.alpha = front.alpha = 1;
      names.settle({ ...o, h: o.low ?? o.h });
    }
  };
}
