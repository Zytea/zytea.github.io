/* The first step of Sky: the planets, each where it stands on the chosen day, on its own orbit round the Sun, with its day
   side towards it. Their distances are drawn on a logarithmic scale, because on a true one the inner four would be one dot.
   The trail behind each of them says which way it goes. */
import { PI, RAD, TAU, clamp, mix, mod, wrap } from './draw.js';
import { bodies, planets } from './sky.js';
import { here as marked, rgb } from './star.js';

const HAN = {
  Mercury: '水星', Venus: '金星', Earth: '地球', Mars: '火星', Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星'
};
/* How they look. r: how large, in a ring of 400 px; day: the colour of their day side; lean: how far their axis leans, in
   degrees; bands: [how far above the middle, how broad, colour], all in radii; rings: [where, how broad, colour] */
const LOOK = {
  Mercury: { r: 5, day: [196, 188, 178] },
  Venus: { r: 8.5, day: [238, 222, 188], bands: [[.34, .2, [248, 240, 222, .7]], [-.3, .24, [214, 188, 142, .6]]], lean: 177 },
  Earth: { r: 10, day: [84, 126, 178], lean: 23, bands: [[.52, .2, [255, 255, 255, .92]], [.1, .13, [138, 176, 150, .8]], [-.2, .2, [255, 255, 255, .8]], [-.72, .3, [255, 255, 255, .95]]] },
  Mars: { r: 6.5, day: [204, 132, 98], lean: 25, bands: [[-.1, .3, [146, 88, 66, .6]], [.86, .2, [255, 240, 230, .9]]] },
  Jupiter: {
    r: 22, day: [234, 216, 190], lean: 3,
    bands: [[.62, .13, [184, 150, 120, .6]], [.3, .2, [168, 124, 94, .8]], [.03, .12, [250, 242, 228, .8]], [-.25, .2, [158, 112, 86, .75]], [-.6, .15, [184, 152, 124, .6]]]
  },
  Saturn: {
    r: 17, day: [236, 218, 178], lean: 27, bands: [[.42, .16, [206, 180, 136, .6]], [-.06, .14, [248, 238, 212, .7]], [-.45, .18, [198, 170, 126, .5]]],
    rings: [[1.36, .2, [200, 182, 150, .5]], [1.72, .44, [238, 224, 194, .95]], [2.16, .24, [220, 204, 172, .8]]]
  },
  Uranus: { r: 12.5, day: [176, 212, 212], lean: 98, bands: [[.75, .4, [226, 255, 250, .5]]], rings: [[1.9, .06, [190, 240, 238, .5]]] },
  Neptune: { r: 12, day: [108, 136, 190], lean: 28, bands: [[.3, .12, [172, 196, 230, .55]], [-.35, .1, [226, 238, 255, .6]]] }
};
const far = au => .12 + .78 * Math.log(au / .36) / Math.log(30.5 / .36), NIGHT = [11, 15, 24, .9];
const DISTANCE = {
  Mercury: .39, Venus: .72, Earth: 1, Mars: 1.52, Jupiter: 5.2, Saturn: 9.54, Uranus: 19.2, Neptune: 30.1
};

// how long light takes from the Sun to there
const light = p => p.a > 7
  ? `${(DISTANCE[p.name] * 8.317 / 60).toFixed(1)} hours`
  : `${(DISTANCE[p.name] * 8.317).toFixed(0)} minutes`;

/* A planet at x, y, R px large. from: the angle at which the Sun stands on the screen, towards: whether it stands behind it
   (-1) or behind us (1); roll: how far the whole picture leans */
function ball(pen, [x, y], R, { day, lean = 0, bands = [], rings = [] }, from, towards, roll) {
  const a = lean * RAD - roll, e = [Math.cos(a), Math.sin(a)], f = [Math.sin(a), -Math.cos(a)],       // along its equator, and to its north
    at = (u, w) => [x + (e[0] * u + f[0] * w) * R, y + (e[1] * u + f[1] * w) * R],
    half = side => {
      for (const [r, wide, colour] of rings) {
        const P = Array.from({ length: 25 }, (_, i) => { const q = side + PI * i / 24; return at(Math.cos(q) * r, Math.sin(q) * r * .3); });
        pen.ribbon(P, i => wide * R * mix(.34, 1, Math.abs(Math.cos(PI * i / 24))), colour);
      }
    };
  pen.glow(x, y, R * 3, [...day, .42]);
  half(0);
  pen.dot(x, y, R, day);
  if (R > 3) for (const [up, wide, colour] of bands) {
    const l = Math.sqrt(1 - up * up) * .99;
    pen.ribbon([-1, -.8, -.4, 0, .4, .8, 1].map(t => at(t * l, up - .12 * (1 - t * t))), i => wide * R * [.15, .75, 1, 1, 1, .75, .15][i], colour);
  }
  pen.shade(x, y, R, from, towards, NIGHT);
  half(PI);
}

export function solar({ colours }) {
  const OURS = rgb(colours.ours);
  return {
    draw(c, v, put) {
      const { cx, cy, inc, roll, rot } = v,
        r = v.r * v.S,
        si = Math.sin(inc),
        cr = Math.cos(roll),
        sr = Math.sin(roll),
        flat = (X, Y) => [(X * cr - Y * sr) * r, -(X * sr + Y * cr) * r],
        at = (a, k) => {
          const [x, y] = flat(Math.sin(a) * k, -Math.cos(a) * k * si);
          return [cx + x, cy + y, Math.cos(a) * Math.cos(inc)];
        };
      if (r < 6) return;
      const all = planets(v.ms).map(p => ({ ...p, a0: wrap(Math.atan2(p.y, p.x) - rot), k: far(p.a) })),
        size = clamp(r / 400, Math.min(.55, r / 150), 1.5), whole = clamp((r - 24) / 60, 0, 1);

      // the light of the Sun, over the plane that all of them lie in
      const wide = [flat(.78, 0), flat(0, .78 * si)];
      c.back.haze([cx, cy], ...wide, [255, 176, 92, .34]);
      c.back.glow(cx, cy, 128 * size, [255, 190, 104, .8]);
      if (whole > 0) for (const p of all) {
        const way = from => Array.from({ length: 61 }, (_, i) => from + PI * i / 60), day = LOOK[p.name].day,
          half = (pen, Q, thick, faint) => pen.ribbon(Q.map(q => at(q, p.k)), i => thick * (1 + trail(Q[i])), i => {
            const t = trail(Q[i]);
            return [mix(190, day[0], t), mix(214, day[1], t), mix(255, day[2], t), whole * mix(faint, .95, t)];
          }),
          trail = q => Math.exp(-mod(p.a0 - q, TAU) / .55);
        half(c.back, way(PI / 2), .8, .3);
        half(c.front, way(-PI / 2), 1, .5);
      }
      c.front.glow(cx, cy, 44 * size, [255, 236, 190, .9]);
      c.front.light(cx, cy, 78 * size, [246, 206, 146]);
      c.front.dot(cx, cy, 11 * size, [255, 246, 222]);

      // on a phone every name is said in one language only
      const han = s => v.short ? '' : s;
      if (v.S > .45) put('sun', { han: han('太阳'), name: 'Sun', x: cx, y: cy, gap: 19 * size, rank: 1 });
      if (!whole) return;
      for (const p of all.map(p => ({ ...p, q: at(p.a0, p.k) })).sort((a, b) => a.q[2] - b.q[2])) {
        const [x, y, z] = p.q, look = LOOK[p.name], R = look.r * size * (1 + z * .18), pen = z > 0 ? c.front : c.back, ours = p.name === 'Earth';
        if (ours) {                                                  // we are here, and the Moon stands where it stands tonight
          marked(pen, x, y, R * 1.75, whole, OURS);
          const moon = wrap(bodies(v.ms)[1].lon - rot), [mx, my] = flat(Math.sin(moon), -Math.cos(moon) * si).map(q => q / r * R * 2.5);
          pen.dot(x + mx, y + my, Math.max(1.2, R * .2), [240, 240, 232]);
        }
        ball(pen, p.q, R, look, Math.atan2(cy - y, cx - x), -z, roll);
        if (v.S > .45) put(p.name, {
            han: han(HAN[p.name]),
            name: ours && !v.short ? 'Earth, we are here' : p.name,
            more: v.short
              ? `${ours ? 'We are here, ' : ''}${DISTANCE[p.name]} AU, ${light(p)} for light`
              : `${DISTANCE[p.name]} AU from the Sun, ${light(p)} for light`,
            x,
            y,
            gap: R * (p.name === 'Saturn' ? 2.4 : look.rings || ours ? 2 : 1) + 7,
            rank: ours ? 1 : p.name === 'Saturn' ? 1.5 : 2,
            home: true,
            ours
          });
      }
    }
  };
}
