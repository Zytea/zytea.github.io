/* The sky of this minute, as somebody sees it who looks up towards the south somewhere on the meridian of UTC+8: the stars of
   the figures at their places and in the colours of their kinds, the Milky Way where it really runs, the Moon and the planets.
   Only the dust in the Milky Way is invented. One sees it through the opening of the dome, and it stays as it is while one
   leaves the Earth, for all of this is much farther away.

     const sky = above()
     sky(pen, { w, h, ms, time, alpha })     the size of the window, the moment, and a clock in seconds for the glinting */
import { RAD, chance } from './draw.js';
import { figures } from './near.js';
import { northAt } from './north.js';
import { bodies } from './sky.js';
import { TINTS, shades } from './star.js';
import { galactic } from './universe.js';

const TINT = Object.fromEntries(Object.entries(TINTS).map(([type, colour]) => [type, shades(colour)])), LINE = shades('#bac8da'), DUST = shades('#e6eaf2'),
  FAINT = shades('#5f6f8c'), NEAR = shades('#9da3b6'), GOLD = shades('#f0d6a4');

export function above() {
  let made = '', all;
  // where everything stands in a window of this size
  function make(w, h, ms) {
    const ra = northAt(ms) * RAD, dec = 26 * RAD, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], luck = chance(7),
      // the way out of the middle, to the west (right) and to the north (up)
      O = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)], R = [Math.sin(ra), -Math.cos(ra), 0],
      U = [-Math.sin(dec) * Math.cos(ra), -Math.sin(dec) * Math.sin(ra), Math.cos(dec)], bell = () => (luck() + luck() + luck() + luck() - 2) * 1.1,
      at = v => { const k = 1 + dot(v, O); return k < .5 ? null : [w / 2 + dot(v, R) / k * h * 1.36, h * .5 - dot(v, U) / k * h * 1.36]; },
      seen = (p, air = 0) => p && p[0] > -air && p[0] < w + air && p[1] > -air && p[1] < h + air, many = (n, one) => Array.from({ length: n }, one),
      stars = figures.map(f => f.stars.map(s => ({ ...s, p: at(s.d) })));
    return {
      haze: many(150, () => { const l = luck() * 360, r = h * (.12 + luck() * .2); return { p: at(galactic(l, bell() * 5)), r, near: Math.cos(l * RAD) * .5 + .5 }; }).filter(o => seen(o.p, o.r)),
      dust: many(3600, () => ({ p: at(galactic(luck() * 360, bell() * (luck() < .7 ? 7 : 40))), r: .45 + luck() ** 4 * .8, k: .16 + luck() ** 3 * .7 })).filter(o => seen(o.p)),
      lines: figures.flatMap((f, i) => f.lines.map(([a, b]) => [stars[i][a].p, stars[i][b].p])).filter(([p, q]) => p && q && (seen(p, 60) || seen(q, 60))),
      stars: stars.flat().filter(s => seen(s.p, 60)),
      bodies: bodies(ms).slice(1).filter(b => b.lon).map(b => {
        const e = 23.4393 * RAD, moon = b.name === 'Moon';
        return { p: at([Math.cos(b.lon), Math.sin(b.lon) * Math.cos(e), Math.sin(b.lon) * Math.sin(e)]), moon };
      }).filter(b => seen(b.p, 60))
    };
  }
  return (pen, { w, h, ms, time, alpha }) => {
    const key = `${w} ${h} ${Math.floor(ms / 6e4)}`, one = h / 860;
    if (key !== made) all = make(w, h, ms);
    made = key;
    pen.alpha = alpha;
    for (const { p, r, near } of all.haze) pen.glow(...p, r, near > .6 ? NEAR(.05 + near * .06) : FAINT(.09));
    for (const { p, r, k } of all.dust) pen.dot(...p, r, DUST(k));
    for (const line of all.lines) pen.line(line, 1.1, LINE(.42));
    all.stars.forEach(({ p, mag, type }, i) => {
      const tint = TINT[type] || TINT.A;
      // one after the other they glint
      const glint = 1 + .5 * Math.max(0, Math.sin(time * .55 + i * 2.4)) ** 16;
      if (mag < 1.7) return void pen.light(...p, (54 - 13 * mag) * one * glint, tint(1));
      const r = Math.max(1, 3.4 - mag * .5) * one;
      pen.glow(...p, r * 6, tint(.5));
      pen.dot(...p, r * .8, tint(1));
    });
    for (const { p, moon } of all.bodies) {
      if (moon && alpha < .97) continue;                            // whoever has left the Earth has left the Moon as well
      pen.glow(...p, h * (moon ? .1 : .04), GOLD(.7));
      pen.dot(...p, (moon ? 15 : 3.2) * one, [255, 246, 220, 1]);
    }
  };
}
