/* Sky: the solar system inside the band, every planet where it stands on the chosen day. */
import { $, PI, RAD as D, TAU, clamp, make, wrap } from './draw.js';
import { planets } from './sky.js';

const HAN = { Mercury: '水星', Venus: '金星', Earth: '地球', Mars: '火星', Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星' };
const SIZE = { Mercury: 8, Venus: 14, Earth: 16, Mars: 11, Jupiter: 46, Saturn: 34, Uranus: 21, Neptune: 21 };
const far = au => .13 + .76 * Math.log(au / .33) / Math.log(31 / .33);                // in logarithmic steps, or the inner planets would be one dot

export function orrery(box, giant, earthPicture, colours) {
  const tags = {}, earth = new Image(); earth.src = earthPicture;
  for (const [name, han] of Object.entries(HAN)) { const el = make('span'), b = make('b', '', han); b.lang = 'zh'; el.append(b, ' ' + name); box.append(el); tags[name] = el; }

  const rings = (c, x, y, r, behind) => { for (const [out, wide, colour] of [[2.02, .30, colours.ink], [1.52, .13, colours.grey]]) c.line(Array.from({ length: 33 }, (_, i) => { // half of the rings of Saturn
    const a = PI * (behind + i / 32), X = Math.cos(a) * r * out, Y = Math.sin(a) * r * out * .30, t = -23.44 * D; return [x + X * Math.cos(t) - Y * Math.sin(t), y + X * Math.sin(t) + Y * Math.cos(t)];
  }), r * wide, colour); };
  const ball = make('canvas'); { // the small planets: a ball that is lit from the right
    ball.width = ball.height = 64; const c = ball.getContext('2d'), g = c.createRadialGradient(56, 32, 0, 49.6, 32, 56); g.addColorStop(0, colours.paper); g.addColorStop(.38, '#b9bfc5'); g.addColorStop(.68, '#3a3d45'); g.addColorStop(1, colours.ink);
    c.fillStyle = g; c.beginPath(); c.arc(32, 32, 31.5, 0, TAU); c.fill();
  }

  return {
    draw(back, front, at, alpha, ms, rot, phone) {
      const list = planets(ms), scale = clamp(at.r / 520, .42, 1.15), sun = at(0, 0, -1);
      for (const [c, from] of [[back, PI / 2], [front, -PI / 2]]) { // the paths, first the far halves
        c.alpha = alpha; for (const p of list) c.line(Array.from({ length: 91 }, (_, i) => at(from + PI * i / 90, 0, far(p.a) - 1)), p.name === 'Earth' ? 2 : 1, colours.ink);
      }
      const placed = list.map(p => ({ name: p.name, q: at(wrap(Math.atan2(p.y, p.x) - rot), 0, far(p.r) - 1) })).sort((a, b) => a.q[2] - b.q[2]);
      for (const { name, q: [x, y, deep, size] } of placed) {
        const c = deep > 0 ? front : back, r = SIZE[name] * scale * size / at.r, d = Math.hypot(sun[0] - x, sun[1] - y) || 1, dx = (sun[0] - x) / d, dy = (sun[1] - y) / d, picture = name === 'Earth' ? earth : r > 9 ? giant : null;
        c.alpha = alpha; if (name === 'Saturn') rings(c, x, y, r, 1);
        const turn = Math.atan2(dy, dx); picture?.naturalWidth ? c.round(picture, x, y, r, turn + PI * .75) : c.round(ball, x, y, r, turn);      // the lit side turns to the Sun
        if (name === 'Saturn') rings(c, x, y, r, 0); c.alpha = 1;
        const flip = x - at.cx > at.r * (phone ? .30 : .50), out = r * (name === 'Saturn' ? 2.3 : 1) + 7; tags[name].style.transform = `translate(${(x + (flip ? -out : out)).toFixed(1)}px,${(y - 9).toFixed(1)}px)${flip ? ' translateX(-100%)' : ''}`;
      }
    }
  };
}
