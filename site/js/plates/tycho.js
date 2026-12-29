/* Who stands still? One and the same dance of the planets, drawn from any resting point between the Earth and the
   Sun. Every body has its place seen from the Sun, p. The picture shows p - q E, where E is the place of the Earth:
   with q = 1 the Earth rests in the middle (Tycho Brahe, 1588), with q = 0 the Sun does (Copernicus, 1543). All
   distances between the bodies stay as they are; only the trails change.

     BODIES   the orbits as JPL tabulates them for 1800 to 2050 (ssd.jpl.nasa.gov/planets/approx_pos.html), laid
              flat: half the length in distances of the Earth, how oval, the place on the first day of 2000, the near
              end, degrees in a century. Then the size of the ball (for the eye only), its colour, the years of one
              round, how many rounds its trail is long from afar and from near, and the days between two points of
              the trail
     STARS    the brighter stars of the zodiac: longitude, latitude, magnitude, all times ten. Their ring stands
              where Tycho put it, a little beyond Saturn: 14,000 to 12,300 radii of the Earth
     YEAR     seconds for one year. SCRIPT: seconds for one round of what the picture does by itself; WAIT: seconds
              until it goes on after a hand
   The Moon is drawn 80 times too far away, or it would sit inside the ball of the Earth. */
import { INK, SOFT, BRASS, RED, BLUE, STEEL, PI, TAU, FACE, SONG, clamp, mix, sides, smooth } from './kit.js';

const { sin, cos, atan2, hypot, min, max, abs, floor, round, exp, sqrt } = Math,
  D = PI / 180,
  YEAR = 16,
  SCRIPT = 60,
  WAIT = 9,
  EPOCH = 946728e6,
  KM = 149.6;
const BODIES = [
  ['Mercury', '水星', .38709927, .20563593, 252.2503235, 77.45779628, 149472.67411175, 3.4, STEEL, .241, 2, 1.4, 2],
  ['Venus', '金星', .72333566, .00677672, 181.9790995, 131.60246718, 58517.81538729, 5, '#d3bd86', .615, 13, 1.3, 4],
  ['Earth', '地球', 1.00000261, .01671123, 100.46457166, 102.93768193, 35999.37244981, 7, BLUE, 1, 1, 1, 5],
  ['Mars', '火星', 1.52371034, .0933941, -4.55343205, -23.94362959, 19140.30268499, 5.8, '#cf5b48', 1.881, 8, 2.3, 6],
  ['Jupiter', '木星', 5.202887, .04838624, 34.39644051, 14.72847983, 3034.74612775, 8.5, '#c4a679', 11.86, 1, 1, 12],
  ['Saturn', '土星', 9.53667594, .05386179, 49.95424423, 92.59887831, 1222.49362201, 7.5, '#c9b88c', 29.45, 1, 1, 13]
].map(([name, han, a, e, L, w, rate, size, colour, years, far, close, step]) => {
  const b = a * sqrt(1 - e * e),
    C = cos(w * D),
    S = sin(w * D),
    on = E => {
      const x = a * (cos(E) - e), y = b * sin(E);
      return [x * C - y * S, x * S + y * C];
    };
  return {
    name,
    han,
    a,
    e,
    w: w * D,
    size,
    colour,
    years,
    far,
    close,
    step,
    kept: [],
    ring: Array.from({ length: 121 }, (_, j) => on(j * TAU / 120)),
    at(d) {
      const m = (L - w + rate * d / 36525) * D;
      let E = m + e * sin(m);
      for (let j = 0; j < 5; j++) E -= (E - e * sin(E) - m) / (1 - e * cos(E));
      return on(E);
    }
  };
});
const [MERCURY, VENUS, EARTH, MARS, JUPITER, SATURN] = BODIES,
  SUN = { kept: [], years: 1, far: 1, close: 1, step: 5, at: () => [0, 0] };
const STARS = `
  377,100,20 340,85,26 698,-55,9 826,54,17 848,-22,30 600,40,29 1102,101,16 1132,67,11 991,-67,19 999,21,30
  953,-8,29 1498,5,14 1479,49,35 1496,88,20 1407,97,30 1613,143,26 1634,97,33 1716,123,21 2038,-21,10 1902,28,27
  1915,86,34 2021,86,34 2251,3,27 2294,85,26 2498,-46,10 2432,10,26 2426,-20,23 2430,-55,29 2478,-40,29 2515,-61,28
  2580,72,24 2492,114,26 2614,-18,33 2824,-35,20 2836,-72,26 2746,-65,27 2763,-21,28 2713,-70,30 2863,14,29
  3039,69,36 3040,46,31 3235,-26,29 3218,-26,37 3234,86,29 3334,107,29 3389,-82,33 3389,89,37 268,54,36 264,155,47
  142,22,44`.trim().split(/\s+/).map(t => t.split(',').map(Number));
const WALL = (SATURN.a * (1 + SATURN.e) + 1) * 14000 / 12300,
  NOW = (Date.now() - EPOCH) / 864e5,
  HAN = /[\u4e00-\u9fff]/;
const ease = smooth;
const grey = a => `rgba(20,26,51,${a})`,
  red = a => `rgba(200,36,43,${a})`,
  gold = a => `rgba(160,124,60,${a})`,
  blue = a => `rgba(43,79,198,${a})`,
  sand = a => `rgba(150,120,60,${a})`,
  steel = a => `rgba(84,104,146,${a})`,
  glassy = a => `rgba(74,104,168,${a})`,
  DARK = '#7e602a',
  AIR = 'rgba(245,248,252,.85)',
  ICE = 'rgba(234,239,248,.85)',
  MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

// how glass cracks: direction, length, bend, and whether the line forks
const CRACK = [
  [.1, 1.7, .3, 1], [1.3, .9, -.5, 0], [2.2, 1.3, .35, 1], [3.3, 1.9, -.25, 1], [4.2, .8, .5, 0], [5.3, 1.35, -.4, 1]
];

export default {
  ratio: 1.15,
  label: 'The planets with their trails, drawn round a resting point that can be moved from the Earth to the Sun: '
    + 'the distances stay the same, but the loops turn into circles',
  hint: 'Drag to choose who stands still, tap to come near',
  start: () => ({ v: 0, z: 0, hand: 0, idle: 0, hold: 0, wide: {}, seat: {}, along: {} }),
  draw(k, s, { w, h, time, dt, drag, tap, held, still, small }) {
    const c = k.c,
      F = small ? 12 : 13,
      lean = w < 660,
      [left, right] = sides(w, small),
      L = min(360, w * (small ? .42 : .46)),
      at = still ? 0 : time % SCRIPT;
    // what the picture does by itself: the resting point goes to the Sun, the eye comes near, the point goes back,
    // the eye goes away. A hand takes over
    let v = ease(8, 17, at) * (1 - ease(32, 41, at)), z = ease(21, 28, at) * (1 - ease(54, 60, at));
    s.idle = held ? 0 : s.idle + dt;
    if (s.idle > WAIT) s.hand = max(0, s.hand - dt / 3);
    if (s.hand) {
      const m = ease(0, 1, s.hand);
      v = mix(v, s.v, m);
      z = mix(z, s.z, m);
    }
    if (drag[0] || tap) {
      if (!s.hand) s.near = z > .5;
      v = s.v = clamp(v + drag[0] / L, 0, 1);
      s.z = z;
      s.hand = 1;
      s.idle = 0;
      if (tap) s.near = !s.near; else s.hold = 1;
    } else if (s.hand && s.idle > .4)      // near an end it settles there
      s.v += ((s.v < .07 ? 0 : s.v > .93 ? 1 : s.v) - s.v) * (1 - exp(-4 * dt));
    if (s.hand) { s.z += (s.near - s.z) * (dt ? 1 - exp(-3 * dt) : 1); if (s.hand === 1) z = s.z; }
    if (s.idle > .8) s.hold *= exp(-2 * dt);
    // the clock stands still while the resting point moves, and goes slower for a near eye
    s.clock = s.clock === undefined
      ? time
      : s.clock + min(dt, .1) * (1 - s.hold) * (1 - .5 * z) * (1 - .9 * min(1, 5 * v * (1 - v)));
    const d = NOW + s.clock / YEAR * 365.25, q = 1 - v;

    // the scale: a distance of the Earth in pixels
    const cx = w / 2,
      cy = h * (small ? .46 : .47),
      R = min(w * .46, h * (small ? .41 : .45), (h - 46 - cy) / 1.012),
      u = (R / WALL) ** (1 - z) * (h * (small ? .45 : .47) / 2.62) ** z,
      E = EARTH.at(d),
      put = ([x, y]) => [cx + (x - q * E[0]) * u, cy - (y - q * E[1]) * u],
      sun = put([0, 0]),
      earth = put(E),
      faces = atan2(-E[1], -E[0]);
    const stroke = (width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        c.lineCap = c.lineJoin = 'round';
        c.stroke();
      },
      faint = (a, f) => {
        if (a > .02) {
          c.globalAlpha = a;
          f();
          c.globalAlpha = 1;
        }
      };
    // words: a list of pieces, those in Chinese letters are found by themselves. arc: the same, letter by letter
    // along a circle, always to be read from the left
    if (!dt || !(s.n = (s.n || 0) + 1 & 31)) {
      c.font = '500 13px ' + FACE;
      const trial = c.measureText('Sun').width;
      if (trial !== s.trial) { s.trial = trial; s.wide = {}; }
    }     // the letters may arrive late: then measure again
    const font = (t, size) => HAN.test(t) ? `600 ${size}px ${SONG}` : `500 ${size}px ${FACE}`,
      wide = (t, size) => s.wide[size + t] ||= (c.font = font(t, size), c.measureText(t).width),
      length = (parts, size) => parts.reduce((n, t) => n + wide(t, size) + 5, -5);
    const say = (parts, x, y, { align = 'left', colour = INK, size = F, turn = 0, halo = AIR } = {}) => {
      const W = length(parts, size);
      let o = align === 'right' ? -W : align === 'center' ? -W / 2 : 0;
      if (!turn) x = clamp(x + o, left, right - W) - o;
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = size * .5;
      c.strokeStyle = halo;
      c.fillStyle = colour;
      for (const pass of halo ? ['strokeText', 'fillText'] : ['fillText']) {
        let l = o;
        for (const t of parts) {
          c.font = font(t, size);
          c[pass](t, l, 0);
          l += wide(t, size) + 5;
        }
      }
      c.restore();
    };
    const arc = (parts, x, y, r, a, colour, over = false, halo = ICE, size = 12) => {
      const o2 = s.along[parts[0]] ||= { a: 1, over };
      if (!dt) { o2.over = over; o2.up = 0; }
      if (o2.over) a += PI;
      const way = sin(a) < 0 ? -1 : 1, up = o2.up ||= way, T = parts.flatMap((p, i) => i ? [' ', ...p] : [...p]);
      let o = -T.reduce((n, t) => n + wide(t, size) + .4, 0) / 2;
      const G = T.map(t => {
        const l = wide(t, size) + .4, b = a - up * (o + l / 2) / r;
        o += l;
        return [t, x + r * cos(b), y - r * sin(b), up * PI / 2 - b];
      });
      const off = o2.over !== over
        || up !== way
        || G.some(g => g[2] > h - 44 || g[2] < 20 || g[1] < head[0] && g[2] < head[1]);
      o2.a = dt ? o2.a + (!off - o2.a) * (1 - exp(-7 * dt)) : +!off;
      if (o2.a < .05) { o2.over = over; o2.up = way; }
      if (!off) for (const g of G) taken.push([g[1] - 8, g[2] - 8, g[1] + 8, g[2] + 8]);
      if (o2.a < .03) return;
      const full = c.globalAlpha;
      c.globalAlpha = full * o2.a;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.lineJoin = 'round';
      c.lineWidth = size * .4;
      c.strokeStyle = halo;
      c.fillStyle = colour;
      for (const pass of ['strokeText', 'fillText'])
        for (const [t, X, Y, turn] of G) {
          c.save();
          c.translate(X, Y);
          c.rotate(turn);
          c.font = font(t, size);
          c[pass](t, 0, 0);
          c.restore();
        }
      c.globalAlpha = full;
    };

    // the title: as large as the ring of the stars leaves room for. A name in the way of it waits
    const ty = small ? 14 : w < 600 ? 20 : 34,
      room = y => cx - sqrt(max(0, (R * 1.012) ** 2 - (cy - y) ** 2)) - left - 10,
      tall = clamp(25 * room(ty + (small ? 5 : 10)) / wide('The Earth rests', 25), 14, small ? 14 : 25),
      low = ty + tall * .5 + (small ? 11 : 14),
      head = [left + wide('The Earth rests', 25) * tall / 25 + 8, low + 10],
      taken = [[0, 0, ...head]];

    // the ring of the stars
    const wall = WALL * u;
    if (wall < w) {
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, wall), f = 1 - ease(0, .3, z);
      g.addColorStop(0, blue(0));
      g.addColorStop(.55, blue(.015 * f));
      g.addColorStop(.92, blue(.07 * f));
      g.addColorStop(1, blue(.12 * f));
      k.dot(cx, cy, wall, g);
      k.ring(cx, cy, wall, { width: 1.2, colour: BRASS });
      k.ring(cx, cy, wall * 1.012, { width: .5, colour: gold(.7) });
      k.ring(cx, cy, wall * .925, { width: .6, colour: gold(.8) });
      c.beginPath();
      for (let i = 0; i < 180; i++) {
        const a = i * 2 * D, r = wall * (i % 15 ? i % 5 ? .99 : .98 : .955);
        c.moveTo(cx + wall * cos(a), cy - wall * sin(a));
        c.lineTo(cx + r * cos(a), cy - r * sin(a));
      }
      stroke(.6, gold(.9));
      for (const [l, b, m] of STARS) {
        const a = l / 10 * D, r = wall * (.9625 + b / 10 * .0016);
        k.star(cx + r * cos(a), cy - r * sin(a), (5 - m / 10) * (small ? .9 : 1.6) + 1, INK);
      }
    }

    // the circles round the Sun; the paths of the Sun, the Earth and Mars as hoops of crystal, and red where the one
    // would have to cut the other
    const away = 1 - ease(.55, .95, z);
    for (const b of BODIES)
      if (b !== EARTH && (b.a < 5 || away)) k.line(b.ring.map(put), .6, grey(b.a < 5 ? .2 : .2 * away));
    const glass = ease(.45, .9, z),
      half = small ? 2.4 : 3.5,
      arch = (x, y, r, a, b, wide, colour) => {
        const A = [], B = [];
        for (let i = 0; i <= 30; i++) {
          const t = a + (b - a) * i / 30, f = wide * sin(PI * i / 30) / 2;
          A.push([x + (r + f) * cos(t), y + (r + f) * sin(t)]);
          B.push([x + (r - f) * cos(t), y + (r - f) * sin(t)]);
        }
        k.path([...A, ...B.reverse()], true);
        c.fillStyle = colour;
        c.fill();
      };
    const ball = (b, f, x, y, tone, a, ticks) => {
      const r = b.a * abs(f) * u,
        X = cx + (x - f * b.a * b.e * cos(b.w)) * u,
        Y = cy - (y - f * b.a * b.e * sin(b.w)) * u,
        R = r + half,
        g = c.createRadialGradient(X, Y, 0, X, Y, R);
      if (r < 8 || a < .03) return;
      faint(a * glass, () => {
        for (const [t, v] of [[0, .02], [.6, .03], [.85, .07], [.95, .14], [1, .24]]) g.addColorStop(t, tone(v));
        k.dot(X, Y, R, g);
        for (let i = 0; i < 7; i++)
          arch(
            X, Y, R * (.965 - i * .02), .8 - 1.15 + i * .13, .8 + 1.15 - i * .13, 1.3 - i * .13, tone(.5 - i * .04)
          );
        arch(X, Y, R * .935, -2.75, -1.85, r * .016, 'rgba(255,255,255,.95)');
        arch(X, Y, R * .905, -2.6, -2.2, r * .008, 'rgba(255,255,255,.8)');
        for (const o of [half, -half]) k.ring(X, Y, r + o, { width: o > 0 ? .9 : .5, colour: tone(o > 0 ? .8 : .5) });
        if (ticks) {
          c.beginPath();
          for (let i = 0; i < 72; i++) {
            const t = i * 5 * D, q = r - half - (i % 6 ? .9 : 2) * half;
            c.moveTo(X + (r - half) * cos(t), Y + (r - half) * sin(t));
            c.lineTo(X + q * cos(t), Y + q * sin(t));
          }
          stroke(.6, tone(.7));
        }
      });
    };
    ball(MARS, 1, -q * E[0], -q * E[1], glassy, 1);
    ball(EARTH, -q, 0, 0, gold, min(1, q * 4), true);
    ball(EARTH, v, 0, 0, glassy, ease(.4, .9, v), true);

    // the trails
    const track = (b, tone, width, old = .25, part = 10) => {
      const J = floor(d / b.step), n = floor(b.years * (1 + (mix(b.far, b.close, z) - 1) * q) * 365.25 / b.step);
      const point = j => {
        const i = j & 1023;
        let p = b.kept[i];
        if (p?.[4] !== j) p = b.kept[i] = [...b.at(j * b.step), ...EARTH.at(j * b.step), j];
        return [cx + (p[0] - q * p[2]) * u, cy - (p[1] - q * p[3]) * u];
      };
      for (let g = part - 1; g >= 0; g--) {
        const from = J - floor(n * (g + 1) / part), to = J - floor(n * g / part), f = 1 - g / part;
        let [x, y] = point(from);
        c.beginPath();
        for (let j = from; j < to; j++) {
          const [X, Y] = point(j + 1), m = (x + X) / 2, l = (y + Y) / 2;
          j > from ? c.quadraticCurveTo(x, y, m, l) : c.moveTo(m, l);
          x = X;
          y = Y;
        }
        const [X, Y] = g ? point(to + 1) : put(b.at(d));
        c.quadraticCurveTo(x, y, g ? (x + X) / 2 : X, g ? (y + Y) / 2 : Y);
        stroke(width * (.7 + .3 * f), tone(mix(old, 1, f ** 1.6)));
      }
    };
    if (away) {
      track(SATURN, a => grey(.75 * a * away), 1, .3, 14);
      track(JUPITER, a => grey(.75 * a * away), 1, .3, 10);
    }
    track(VENUS, a => sand(.7 * a), .9, .25, 8);
    track(MERCURY, a => steel(a), .9, .1, 5);
    track(MARS, a => red(.85 * a), 1.2, .25, 12);
    track(EARTH, a => blue(.9 * a), 1.3, .4, 5);
    track(SUN, a => gold(a), 1.5, .5, 5);

    // everything runs out into the paper
    if (z > .02) {
      c.globalCompositeOperation = 'destination-out';
      for (const [x, y, a, b] of [[0, 0, w * .05, 0], [w, 0, -w * .05, 0], [0, 0, 0, h * .05], [0, h, 0, -h * .05]]) {
        const edge = c.createLinearGradient(x, y, x + a, y + b);
        edge.addColorStop(0, '#000');
        edge.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = edge;
        c.fillRect(x, y, a || w, b || h);
      }
      c.globalCompositeOperation = 'source-over';
    }

    // while the resting point moves: the three distances, which do not
    const mode = [1 - ease(.02, .06, v), ease(.06, .11, v) * (1 - ease(.89, .94, v)), ease(.94, .98, v)],
      mars = put(MARS.at(d)),
      near = ease(.62, .86, z);
    const spans = [[earth, mars, sun, 13], [sun, mars, earth, 13], [earth, sun, mars, 29]].map(([a, b, o, far]) => {
      const l = hypot(b[0] - a[0], b[1] - a[1]),
        n = [(a[1] - b[1]) / l, (b[0] - a[0]) / l],
        f = (o[0] - a[0]) * n[0] + (o[1] - a[1]) * n[1] > 0 ? -1 : 1;
      let t = atan2(b[1] - a[1], b[0] - a[0]);
      if (cos(t) < 0) t += PI;
      return {
        a,
        b,
        l,
        t,
        x: (a[0] + b[0]) / 2 + n[0] * f * far,
        y: (a[1] + b[1]) / 2 + n[1] * f * far,
        words: [`${round(l / u * KM)} ${small ? 'M' : 'million'} km`]
      };
    });
    faint(mode[1] * near, () => {
      for (const { a, b, l, t, x, y, words } of spans) {
        k.line([a, b], .8, grey(.6), [1, 4]);
        if (l > length(words, 12) + 24) {
          say(words, x, y, { align: 'center', turn: t, size: 12, colour: DARK, halo: ICE });
          for (const f of [-.4, 0, .4]) {
            const W = length(words, 12), X = x + W * f * cos(t), Y = y + W * f * sin(t);
            taken.push([X - 14, Y - 9, X + 14, Y + 9]);
          }
        }
      }
    });

    // the bodies
    const big = mix(small ? .55 : .66, 1, z), rs = (small ? 7 : 10) * big;
    k.line([earth, sun], 1.3, BRASS);
    k.glow(sun[0], sun[1], rs * 7, '255,206,120', .7);
    c.beginPath();
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24 + (still ? 0 : time * .06), r = rs * (i % 2 ? 1.75 : 2.3), o = rs * 1.25;
      c.moveTo(sun[0] + o * cos(a - .05), sun[1] + o * sin(a - .05));
      c.lineTo(sun[0] + r * cos(a), sun[1] + r * sin(a));
      c.lineTo(sun[0] + o * cos(a + .05), sun[1] + o * sin(a + .05));
    }
    c.fillStyle = BRASS;
    c.fill();
    const orb = (x, y, r) => {
      const g = c.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r * 1.05);
      g.addColorStop(0, '#fffdf4');
      g.addColorStop(.45, '#fde6a8');
      g.addColorStop(1, '#dc9f3a');
      k.dot(x, y, r, g);
      k.ring(x, y, r, { width: .9, colour: BRASS });
    };
    orb(...sun, rs);
    const moon = (218.3 + 13.176396 * d) * D,
      rm = .205 * u,
      luna = [earth[0] + rm * cos(moon), earth[1] - rm * sin(moon)];
    faint(near, () => {
      k.ring(earth[0], earth[1], rm, { width: .6, colour: grey(.35) });
      k.globe(...luna, 2.6, STEEL, [sun[0] - earth[0], sun[1] - earth[1]]);
    });
    const seen = BODIES.map(b => {
      const p = put(b.at(d)), r = b.size * big;
      faint(b.a > 5 ? away : 1, () => k.globe(p[0], p[1], r, b.colour, [sun[0] - p[0], sun[1] - p[1]]));
      return { b, p, r };
    });
    const pin = (x, y, r) => {
      k.ring(x, y, r, { width: 1.1, colour: BRASS });
      c.beginPath();
      for (let i = 0; i < 4; i++) {
        const a = i * PI / 2;
        c.moveTo(x + r * cos(a), y + r * sin(a));
        c.lineTo(x + r * 1.6 * cos(a), y + r * 1.6 * sin(a));
      }
      stroke(1.1, BRASS);
    };
    pin(cx, cy, mix(small ? 8 : 10, small ? 10 : 12, z));

    // names from afar: engraved along the circles. A name goes to the other side when its place is taken
    faint(1 - ease(.12, .4, z), () => {
      const place = (b, r, a, parts, colour = SOFT, over, halo) => arc(parts, cx, cy, r, a, colour, over, halo),
        way = b => { const p = seen.find(o => o.b === b).p; return atan2(cy - p[1], p[0] - cx); },
        j = way(JUPITER),
        t = way(SATURN),
        pad = small ? 9 : 12;
      s.close = cos(j - t) > (s.close ? .15 : .35);
      place(SATURN, (SATURN.a * (1 - SATURN.e) - q) * u - pad, t, ['Saturn', '土星']);
      place(JUPITER, (JUPITER.a * (1 + JUPITER.e) + q) * u + pad, j, ['Jupiter', '木星'], SOFT, s.close);
      place(MARS, (MARS.a * (1 + MARS.e) + q) * u + pad, way(MARS), small ? ['Mars'] : ['Mars', '火星'], RED);
      place(0, wall * 1.012 + pad, .88, ['fixed stars', '恒星'], DARK, false, AIR);
    });
    // names from near. Where the hoops cut: on the path of the Sun, as far from the Sun as Mars is
    faint(near, () => {
      if (q > .75) faint(near * mode[0], () => arc(['path of the Sun'], cx, cy, q * u + 15, faces + PI, DARK));
      faint(near * (1 - mode[1]), () => arc(['circle of Mars'], sun[0], sun[1], MARS.a * 1.05 * u + 15, faces, RED));
      c.globalAlpha = near;
      const block = ({ p, r }) => taken.push([p[0] - r, p[1] - r, p[0] + r, p[1] + r]),
        side = p => p[0] < cx ? 0 : 1,
        below = () => 2;
      block({ p: sun, r: rs * 2 });
      seen.slice(1).forEach(block);
      const cut = R => {
        const g = (x, y) => (sun[0] - earth[0]) * (y - earth[1]) > (sun[1] - earth[1]) * (x - earth[0]),
          n = g(R[0], R[1]) + g(R[2], R[1]) + g(R[0], R[3]) + g(R[2], R[3]);
        return n % 4
          && min(sun[0], earth[0]) < R[2]
          && max(sun[0], earth[0]) > R[0]
          && min(sun[1], earth[1]) < R[3]
          && max(sun[1], earth[1]) > R[1];
      };
      // a name takes a free seat beside one of its spots (the lowest first) and keeps it as long as it stays free;
      // then it fades and comes back at the next one
      const tint = (x, y) => {
        const g = clamp(1.1 - hypot(x - sun[0], y - sun[1]) / rs / 7, 0, 1);
        return `rgba(${round(mix(234, 252, g))},${round(mix(239, 236, g))},${round(mix(248, 205, g))},.8)`;
      };      // the paper is warmer near the Sun
      const name = (id, parts, spots, r, first, colour = INK, alpha = near) => {
        const W = length(parts, F),
          S = [[-r - W, 4], [r, 4], [-W / 2, r + 8], [-W / 2, -r - 8], [-r - W, -12], [r, -12]],
          order = spots.map((p, n) => n).sort((a, b) => spots[b][1] - spots[a][1]),
          o = s.seat[id] ||= { i: first(spots[order[0]]) + 6 * order[0], a: 1 };
        let R;
        const free = i => {
          const [x, y] = spots[i / 6 | 0], [a, b] = S[i % 6], R = [x + a - 3, y + b - 9, x + a + W + 3, y + b + 9];
          return R[0] > 2
            && R[2] < w - 2
            && R[1] > 2
            && R[3] < h - 40
            && !taken.some(t => t[0] < R[2] && t[2] > R[0] && t[1] < R[3] && t[3] > R[1])
            && !cut(R)
            && (R.i = i, R);
        };
        for (const i of [
          o.i,
          ...order.flatMap(n => {
            const f = first(spots[n]);
            return (f > 1 ? [2, 3] : [f, 4 + f, 1 - f, 5 - f, 2, 3]).map(i => i + 6 * n);
          })
        ])
          if (R = free(i)) break;
        const stay = R && R.i === o.i;
        o.a = dt ? o.a + (!!stay - o.a) * (1 - exp(-(stay ? 8 : 14) * dt)) : +!!stay;
        if (R && !stay && o.a < .08) { o.i = R.i; if (!dt) o.a = 1; }
        if (R && R.i === o.i) taken.push(R);
        const [x, y] = spots[o.i / 6 | 0], [a, b] = S[o.i % 6];
        faint(o.a * alpha, () => say(parts, x + a, y + b, { colour, halo: tint(x + a + W / 2, y + b) }));
      };
      let cuts = [];
      if (q > .76) {
        let last = null;
        for (const p of EARTH.ring) {
          const x = -q * p[0],
            y = -q * p[1],
            X = x + q * E[0],
            Y = y + q * E[1],
            g = hypot(X, Y) - MARS.a * (1 - MARS.e ** 2) / (1 + MARS.e * cos(atan2(Y, X) - MARS.w));
          if (last && last[0] * g < 0) {
            const t = last[0] / (last[0] - g);
            cuts[g > 0 ? 0 : 1] = [cx + mix(last[1], x, t) * u, cy - mix(last[2], y, t) * u];
          }
          last = [g, x, y];
        }
        if (!cuts[0] || !cuts[1]) cuts = [];
      }
      const m = small ? 9 : 15;
      cuts.forEach((p, n) => {
        block({ p, r: m });
        faint(near * mode[0], () => {
          k.glow(...p, m * 1.3, '200,36,43', .16);
          CRACK.forEach(([t, l, bend, fork], i) => {
            const f = t + n * 2.1,
              a = [p[0] + l * .55 * m * cos(f), p[1] + l * .55 * m * sin(f)],
              end = (g, l) => [a[0] + l * m * cos(g), a[1] + l * m * sin(g)];
            k.taper([p, a, end(f + bend, l * .8)], 1.3, .2, RED);
            if (fork) k.taper([a, end(f - bend * 1.6, l * .5)], .8, .2, RED);
          });
        });
      });
      name('Earth', ['Earth', '地球'], [earth], small ? 13 : 30, below);
      name('Sun', ['Sun', '太阳'], [sun], rs * 2.3 + (small ? 11 : 4), below);
      block(seen[0]);
      name('Mars', ['Mars', '火星'], [mars], seen[3].r + 8, side);
      if (cuts.length)
        name(
          'cut',
          [small ? 'Crystal breaks' : lean ? 'Crystal would break' : 'Crystal spheres would break here'],
          cuts,
          m + 5,
          side,
          RED,
          near * mode[0]
        );
      if (!small)
        for (const { b, p, r } of [seen[1], seen[0]])
          name(b.name, [b.name, b.han], [p], r + 8, side, SOFT, near * (1 - mode[1]));
    });
    [
      ['The Earth rests', ['Tycho Brahe', '第谷', '1588'], ['Tycho', '第谷', '1588'], ['Tycho', '1588'], ['第谷', '1588']],
      ['Neither rests', ['No distance changes'], ['Distances stay']],
      ['The Sun rests', ['Copernicus', '哥白尼', '1543'], ['Copernicus', '1543'], ['哥白尼', '1543']]
    ].forEach(([t, ...rows], i) => faint(mode[i], () => {
      say([t], left, ty, { size: tall });
      say(rows.find(r => length(r, F) < room(low + 6)) || rows.at(-1), left, low, { colour: SOFT });
    }));
    if (!small) {
      const t = new Date(d * 864e5 + EPOCH);
      say([`${MONTHS[t.getUTCMonth()]} ${t.getUTCFullYear()}`], right, ty, { align: 'right', colour: SOFT });
    }
    // the brass scale: where the resting point is between the Earth and the Sun
    const x0 = w / 2 - L / 2, y = h - (small ? 15 : 26);
    k.line([[x0, y], [x0 + L, y]], 1.2, BRASS);
    c.beginPath();
    for (let i = 0; i <= 20; i++) {
      const x = x0 + L * i / 20, l = i % 10 ? i % 2 ? 3 : 5 : 8;
      c.moveTo(x, y);
      c.lineTo(x, y + l);
    }
    stroke(.8, BRASS);
    k.globe(x0, y, small ? 5 : 6, BLUE, [1, 0]);
    orb(x0 + L, y, small ? 5 : 6);
    say(small ? ['Earth'] : ['Earth', '地球'], x0 - 21, y, { align: 'right', halo: 0 });
    say(small ? ['Sun'] : ['Sun', '太阳'], x0 + L + 21, y, { halo: 0 });
    pin(x0 + v * L, y, small ? 8 : 10);
  }
};
