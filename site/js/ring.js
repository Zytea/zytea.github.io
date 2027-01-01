/* The first screen: an engraved globe of 1660, she stands within its ring of the twelve signs, and on that ring stand the
   Sun, the Moon and the planets where they are right now. The builder and the browser both use this file.

     GLOBE        its middle and radius on the field of 1600 by 832 units, and how far it is turned (degrees)
     SIZE         how wide the picture of it is, in the same units (site/img/globe.avif, a square round its middle)
     sky(ms)  ->  near, far     the stars before her and behind her, as SVG
                  sun           { x, y, front }: where the Sun is
                  words         "Sun sign Capricorn, Moon sign Libra", each a way into the site. These are the signs of
                                the ring, not the constellations: those have moved on since the signs got their names
                  moon          the lit part of the Moon, as a path in a circle of 11
     longitude(x, y)            which place on the ring belongs to a point on the field, in degrees */
import { RAD, clamp, mod } from './draw.js';
import { light } from './light.js';
import { bodies } from './sky.js';

export const GLOBE = { x: 404, y: 342, r: 452, turn: -13 }, SIZE = GLOBE.r / 447 * 898;
// the ring in the engraving, in units of a plate 1280 wide: its middle, and how far along it the engraver put 0, 30, 60
// and 90 degrees from its lowest point
const K = GLOBE.r / 448, MIDDLE = [640, 546.5], AT = [0, .36, .69, 1], WIDE = 408, HIGH = 200;
const COS = Math.cos(GLOBE.turn * RAD), SIN = Math.sin(GLOBE.turn * RAD);
const round = v => +v.toFixed(1);

function onRing(lon) {
  const t = mod(lon - 270 + 180, 360) - 180,
    front = Math.abs(t) <= 90,
    q = front ? t : Math.sign(t) * (180 - Math.abs(t)),
    n = Math.min(2, Math.floor(Math.abs(q) / 30)),
    s = Math.sign(q) * (AT[n] + (AT[n + 1] - AT[n]) * (Math.abs(q) / 30 - n)),
    X = -WIDE * s * K,
    Y = ((front ? 1 : -1) * HIGH * Math.sqrt(Math.max(0, 1 - s * s)) - .5) * K;
  return { x: GLOBE.x + X * COS - Y * SIN, y: GLOBE.y + X * SIN + Y * COS, front };
}
export function longitude(x, y) {
  const a = x - GLOBE.x, b = y - GLOBE.y, X = (a * COS + b * SIN) / K, Y = (b * COS - a * SIN) / K,
    s = clamp(-X / WIDE, -1, 1), v = Math.abs(s), n = v < AT[1] ? 0 : v < AT[2] ? 1 : 2,
    q = Math.sign(s) * 30 * (n + (v - AT[n]) / (AT[n + 1] - AT[n]));
  return mod(270 + (Y >= -.5 ? q : Math.sign(q || 1) * (180 - Math.abs(q))), 360);
}

// the signs as they stand on the engraved ring, thirty degrees each
const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];
const sign = lon => SIGNS[Math.floor(mod(lon / RAD, 360) / 30)];
// how far the points of their lights reach
const TALL = { Mercury: 40, Mars: 54, Saturn: 60, Venus: 66, Jupiter: 69, Moon: 74, Sun: 120 };

// the lit part of the Moon as seen from the north: 0 degrees new, 180 full
function lit(phase) {
  const c = Math.cos(phase * RAD), r = 10.6, right = phase < 180 ? 1 : 0;
  return `M0 ${-r}A${r} ${r} 0 0 ${right} 0 ${r}A${round(Math.abs(c) * r) || .1} ${r} 0 0 ${c > 0 ? 1 - right : right} 0 ${-r}Z`;
}

export function sky(ms) {
  const all = bodies(ms), near = [], far = [];
  let sun;
  // the tallest last: it lies on top
  for (const name of Object.keys(TALL)) {
    const b = all.find(b => b.name === name), p = onRing(b.lon / RAD), isSun = name === 'Sun';
    if (isSun) sun = { x: round(p.x), y: round(p.y), front: p.front };
    (p.front ? near : far).push(light(p.x, p.y, TALL[name] * (p.front ? 1 : .8), isSun ? 'gold' : 'steel'));
  }
  const lon = name => all.find(b => b.name === name).lon;
  return {
    near: near.join(''), far: far.join(''), sun, moon: lit(all.phase),
    words: `<a href="/sky/#signs">Sun sign ${sign(lon('Sun'))}</a>, <a href="/now/#moons">Moon sign ${sign(lon('Moon'))}</a>`
  };
}
