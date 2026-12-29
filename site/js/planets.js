/* The first step of Sky: the planets, each where it stands on the chosen day, on its own orbit round the Sun.
   Their distances are drawn on a logarithmic scale, because on a true one the inner four would be one dot. */
import { clamp, wrap } from './draw.js';
import { planets } from './sky.js';

const HAN = {
  Mercury: '水星', Venus: '金星', Earth: '地球', Mars: '火星', Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星'
};
const LOOK = {
  Mercury: [4, '#c9c3ba'],
  Venus: [6.4, '#efd9a6'],
  Earth: [7, '#8fb6ec'],
  Mars: [5.2, '#e58a5f'],
  Jupiter: [17, '#e8c9a2'],
  Saturn: [13, '#ecd9a8'],
  Uranus: [9, '#a9dfe2'],
  Neptune: [9, '#7f9ff0']
};
const far = au => .12 + .78 * Math.log(au / .36) / Math.log(30.5 / .36);
const DISTANCE = {
  Mercury: .39, Venus: .72, Earth: 1, Mars: 1.52, Jupiter: 5.2, Saturn: 9.54, Uranus: 19.2, Neptune: 30.1
};

// how long light takes from the Sun to there
const light = p => p.a > 7
  ? `${(DISTANCE[p.name] * 8.317 / 60).toFixed(1)} hours`
  : `${(DISTANCE[p.name] * 8.317).toFixed(0)} minutes`;

export function solar() {
  return {
    draw(c, v, put) {
      const { cx, cy, inc, roll, rot, colours: C, time } = v,
        r = v.r * v.S,
        ci = Math.sin(inc),
        cr = Math.cos(roll),
        sr = Math.sin(roll),
        at = (a, k) => {
          const X = Math.sin(a) * k, Y = -Math.cos(a) * k * ci;
          return [cx + (X * cr - Y * sr) * r, cy - (X * sr + Y * cr) * r, Math.cos(a) * Math.cos(inc)];
        };
      const all = planets(v.ms), size = clamp(r / 400, .55, 1.4);
      if (r < 6) return;
      c.back.glow(cx, cy, 120 * size, [255, 206, 130, .62]);
      for (const p of all) {
        const k = far(p.a), half = from => Array.from({ length: 61 }, (_, i) => at(from + Math.PI * i / 60, k));
        c.back.ribbon(half(Math.PI / 2), .8, [...C.line, .34]);
        c.front.ribbon(half(-Math.PI / 2), 1.1, [...C.line, .6]);
      }
      c.front.glow(cx, cy, 30 * size, [255, 240, 200]);
      c.front.dot(cx, cy, 11 * size, '#ffe9b8');
      c.front.dot(cx, cy, 8 * size, '#fff8e6');
      // on a phone every name is said in one language only
      const han = s => v.short ? '' : s;
      if (v.S > .45) put('sun', { han: han('太阳'), name: 'Sun', x: cx, y: cy, gap: 17 * size, rank: 1 });
      for (const p of all.map(p => ({ ...p, q: at(wrap(Math.atan2(p.y, p.x) - rot), far(p.a)) })).sort((
        a,
        b
      ) => a.q[2] - b.q[2])) {
        const [x, y, z] = p.q,
          [s, colour] = LOOK[p.name],
          R = s * size * (1 + z * .18),
          pen = z > 0 ? c.front : c.back;
        pen.glow(x, y, R * 2.6, [...C.line, .32]);
        const rings = side => {
          if (p.name !== 'Saturn') return;
          const P = Array.from(
            { length: 25 },
            (_, i) => {
              const a = side + Math.PI * i / 24, X = Math.cos(a) * R * 2.1, Y = Math.sin(a) * R * .62;
              return [x + X * .94 - Y * .34, y + X * .34 + Y * .94];
            }
          );
          pen.ribbon(P, R * .3, [236, 217, 168, .85]);
        };
        rings(Math.PI);
        pen.dot(x, y, R, colour);
        const L = Math.hypot(cx - x, cy - y) || 1, dx = (cx - x) / L, dy = (cy - y) / L;
        for (let i = 1; i < 5; i++)
          pen.dot(x - dx * R * .11 * i, y - dy * R * .11 * i, R * (1 - .11 * i), [18, 26, 58, .16]);
        pen.dot(x + dx * R * .34, y + dy * R * .34, R * .5, [255, 255, 255, .22]);
        rings(0);
        if (v.S > .45) put(p.name, {
            han: han(HAN[p.name]),
            name: p.name,
            more: v.short
              ? `${DISTANCE[p.name]} AU, ${light(p)} for light`
              : `${DISTANCE[p.name]} AU from the Sun, ${light(p)} for light`,
            x,
            y,
            gap: R * (p.name === 'Saturn' ? 1.9 : 1) + 7,
            rank: p.name === 'Earth' ? 1 : 2
          });
      }
    }
  };
}
