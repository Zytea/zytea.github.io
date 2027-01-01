/* Where the four large moons of Jupiter stand, seen from the Earth: the short method of Jean Meeus, Astronomical
   Algorithms, chapter 44, good to a tenth of the radius of Jupiter. They go round it so fast that no two evenings look the
   same, and so the evening of its day is what marks a text on this site.

     moonsAt(ms)  ->  [{ name, high, at, front }]     at: how far to the right, in radii of Jupiter. Right is west, as one
                                                      sees it from the northern half of the Earth
                                                      front: nearer to us than Jupiter; high: how bright, as a height */
import { RAD } from './draw.js';

const s = a => Math.sin(a * RAD), c = a => Math.cos(a * RAD);
// the brighter a moon, the taller its star: Ganymede is of magnitude 4.6 at its best, Callisto of 5.7
const MOONS = [['Io', 5.0], ['Europa', 5.3], ['Ganymede', 4.6], ['Callisto', 5.7]].map(([name, mag]) => ({ name, high: 1 - (mag - 4.6) * .26 }));
export function moonsAt(ms) {
  const d = ms / 864e5 - 10957.5 + 69 / 86400,                                     // since noon on 1 January 2000, even time
    V = 172.74 + .00111588 * d,
    M = 357.529 + .9856003 * d,
    N = 20.02 + .0830853 * d + .329 * s(V),
    J = 66.115 + .9025179 * d - .329 * s(V),
    A = 1.915 * s(M) + .02 * s(2 * M),
    B = 5.555 * s(N) + .168 * s(2 * N),
    K = J + A - B,
    R = 1.00014 - .01671 * c(M) - .00014 * c(2 * M),
    r = 5.20872 - .25208 * c(N) - .00611 * c(2 * N),
    far = Math.sqrt(r * r + R * R - 2 * r * R * c(K)),
    tilt = Math.asin(R / far * s(K)) / RAD,
    t = d - far / 173;                                                              // the light has been on its way
  let [a, b, g, k] = [[163.8069, 203.4058646], [358.414, 101.2916335], [5.7176, 50.234518], [224.8092, 21.48798]]
    .map(([from, daily]) => from + daily * t + tilt - B);
  const G = 331.18 + 50.310482 * t, H = 87.45 + 21.569231 * t, ab = 2 * (a - b), bg = 2 * (b - g);
  const at = [
    [a + .473 * s(ab), 5.9057 - .0244 * c(ab)], [b + 1.065 * s(bg), 9.3966 - .0882 * c(bg)],
    [g + .165 * s(G), 14.9883 - .0216 * c(G)], [k + .843 * s(H), 26.3627 - .1939 * c(H)]
  ];
  return at.map(([angle, wide], i) => ({ ...MOONS[i], at: wide * s(angle), front: c(angle) > 0 }));
}

/* Where a moon stands on a drawing. Jupiter is drawn larger there than it would be, r to its edge, and beyond that edge one radius of
   Jupiter is as long as step: so the order of the moons and their distances from the edge stay true */
export const along = (at, r, step) => Math.abs(at) < 1 ? at * r : Math.sign(at) * (r + (Math.abs(at) - 1) * step);
export const isSeen = m => m.front || Math.abs(m.at) > 1;

/* A drawing that fills the window. How large everything can be in it, and where Jupiter stands, follows from the evening itself: it
   moves to the side where fewer moons are, and the words get the other one. One field is for wide windows, one for small ones
     wide: how wide it is, edge: how far a moon stays from its ends, r and step: [least, most] of each
     words: ground that Jupiter must not touch, at the edge of the side that the words get: { from, wide }, how far from that edge it begins and how wide it is, and
            down: how far its lower end lies above the middle of Jupiter. CLEAR is what has to be free between the two */
const WIDE = { wide: 1600, edge: 90, r: [280, 470], step: [15, 27] }, SMALL = { wide: 960, edge: 70, r: [270, 350], step: [5, 17] }, CLEAR = 40;
function composed(moons, { wide, edge, r: [r0, r1], step: [s0, s1], words }) {
  const far = side => Math.max(0, ...moons.map(m => side * m.at)), east = far(-1), west = far(1);
  let best = null;
  for (let r = r1; r >= r0; r -= 10) {
    // so far beside the words its middle has to stand, or anywhere if all of it is below them
    const near = r + CLEAR, beside = !words || words.down >= near ? -Infinity : words.from + words.wide + Math.sqrt(near ** 2 - Math.max(0, words.down) ** 2);
    for (let step = s1; step >= s0; step--) {
      const lo = east > 1 ? edge - along(-east, r, step) : r * .62, hi = west > 1 ? wide - edge - along(west, r, step) : wide - r * .62;
      for (const [a, b] of [[Math.max(lo, beside), hi], [lo, Math.min(hi, wide - beside)]]) {
        if (a > b) continue;
        for (const x of [a, b]) {
          const good = r / r1 * .9 + step / s1 * .7 + Math.abs(x / wide - .5) * 1.5;
          if (!best || good > best.good) best = { good, x, r, step };
        }
      }
    }
  }
  return best || { x: wide / 2, r: r0, step: s0 };
}
// how large each of them is drawn: in the order of their true sizes, and different enough to tell them apart
const SIZE = { Io: 74, Europa: 64, Ganymede: 112, Callisto: 98 };
/* placed(moons): how large and where, in both fields. more: what else holds for each of them. drawn(moons, place) -> { side, own, moons }: on which side the words stand, and
   as variables for the style sheet what holds for the whole drawing and for each moon. The names that end in 2 are for small windows */
export const placed = (moons, more = []) => [WIDE, SMALL].map((field, i) => composed(moons.filter(isSeen), { ...field, ...more[i] }));
export function drawn(moons, [a, b] = placed(moons)) {
  const n = v => +v.toFixed(1);
  return {
    side: a.x > 800 ? 'left' : 'right',
    own: { '--cx': n(a.x), '--r': a.r, '--cx2': n(b.x), '--r2': b.r },
    moons: moons.map(m => ({
      ...m, own: { '--d': n(along(m.at, a.r, a.step)), '--d2': n(along(m.at, b.r, b.step)), '--big': n(SIZE[m.name] * (m.front ? 1.1 : .86)) }
    }))
  };
}

// the evening of a day: nine o'clock in UTC+8
export const evening = date => Date.parse(`${date.slice(0, 10)}T21:00:00+08:00`);
