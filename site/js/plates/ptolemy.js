/* Circles upon circles: Mars as Ptolemy of Alexandria worked it out about 150 CE, running on his own numbers. Seen
   from the north, the Earth in the middle. What is fixed is drawn in ink, what turns is brass. The trail widens where
   Mars comes near (its distance runs from 14.5 to 105.5 parts); where Mars runs backwards the trail is red, and thin
   lines of sight carry the loop out to the signs.

   Great circle   (deferent) radius 60. Its centre lies 6 from the Earth, and 6 farther on lies the equant
   Small circle   (epicycle) radius 39;30. Its centre goes round once in 687 days, evenly as seen from the equant; the
                  arm that carries Mars points where the Sun stands
   The numbers    Almagest IX to XI: 0;31,26,36,53,51,33 degrees a day for the great circle, 0;59,8,17,13,12,31 for
                  the arm, counted from noon of 26 February 747 BCE
   The proof      with them Mars stood opposite the Sun in Gemini 20.98, Leo 28.77 and Sagittarius 2.53 degrees on
                  the three NIGHTS that Ptolemy observed (Almagest X 7); he wrote 21, 28;50 and 2;34. The three small
                  stars on the trail are these nights
   To change      PACE: days in a second. TRAIL: for how many days the trail stays. STEP: days from point to point.
                  In build: wide is half the width of the trail at a distance, rays: 1 draws a line of sight for every
                  point, 2 for every second one */
import { BRASS, INK, PAPER, PI, RED, SOFT, STEEL, TAU, FACE, SONG, mod, sides, smooth } from './kit.js';

const { sin, cos, atan2, hypot, min, max, abs, sign, floor, ceil, sqrt, exp } = Math,
  D = PI / 180,
  PACE = 14,
  TRAIL = 5600,
  STEP = 4,
  NIGHTS = [[320250.542, '130'], [321780.375, '135'], [323336.417, '139']];
const SIGNS = ('Aries 白羊,Taurus 金牛,Gemini 双子,Cancer 巨蟹,Leo 狮子,Virgo 室女,Libra 天秤,Scorpio 天蝎,'
  + 'Sagittarius 人马,Capricorn 摩羯,Aquarius 宝瓶,Pisces 双鱼').split(',').map(t => t.split(' '));
const MONTHS = 'January,February,March,April,May,June,July,August,September,October,November,December'.split(',');
const LIGHT = [
  [0, '255,252,243,.97'], [.1, '236,218,180,.95'], [.2, '212,183,128,.9'], [.34, '245,234,208,.95'],
  [.5, '255,252,243,.97'], [.62, '229,208,166,.94'], [.72, '212,183,128,.9'], [.86, '245,234,208,.95'],
  [1, '255,252,243,.97']
];      // how turned brass shines, once round
const PLAIN = '500 SIZEpx ' + FACE,
  BOLD = '750 SIZEpx ' + FACE,
  slim = f => f.replace(' Expanded', ''),
  HAN = '600 SIZEpx ' + SONG;

const ease = smooth, grey = a => `rgba(20,26,51,${a})`;
const apart = (x, y, [a, b], [d, e]) => {
  const X = d - a, Y = e - b, l = min(1, max(0, ((x - a) * X + (y - b) * Y) / (X * X + Y * Y || 1)));
  return hypot(x - a - X * l, y - b - Y * l);
};      // how far a place is from a line between two others
// from the equant to the great circle, at the angle k from the far point
const reach = k => sqrt(3600 - 36 * sin(k) ** 2) - 6 * cos(k);
// the machine, t days after the epoch. A: the far point, L: the great circle seen from the equant, S: the arm and the
// Sun (angles). C: the centre of the small circle, P: Mars (places)
const mars = t => {
  const A = (106.6667 + t / 36525) * D,
    L = (3.5333 + .52405971136 * t) * D,
    S = (330.75 + .98563527844 * t) * D,
    q = reach(L - A),
    C = [12 * cos(A) + q * cos(L), 12 * sin(A) + q * sin(L)];
  return { A, L, S, C, P: [C[0] + 39.5 * cos(S), C[1] + 39.5 * sin(S)] };
};
// the drawing is turned so that the far point is at the top
const FAR = mars(NIGHTS[2][0]).A, UP = PI / 2 - FAR;
const date = t => {
  const j = floor(t + 1448638.5) + 32082,
    d = floor((4 * j + 3) / 1461),
    e = j - floor(1461 * d / 4),
    m = floor((5 * e + 2) / 153),
    y = d - 4800 + floor(m / 10);
  return [y > 0 ? `${y} CE` : `${1 - y} BCE`, MONTHS[m + 2 - 12 * floor(m / 10)]];
};      // year and month in the calendar of the Romans
// everything that never moves, as paths in pixels round the Earth
function build(w, h, small) {
  const Ro = w * (small ? .462 : .452),
    band = small ? 18 : 16 + .015 * w,
    Ri = Ro - band,
    u = Ri / 112,
    P = () => new Path2D(),
    m = {
      Ro,
      Ri,
      band,
      u,
      cx: w / 2,
      cy: h - Ro - (small ? 6 : w * .035),
      trail: new Map(),
      pieces: new Map(),
      wide: r => min(1, .5 + w / 1700) * (.36 + 17 * u / r),
      rays: small ? 3 : w < 640 ? 2 : 1
    };
  m.at = (r, a) => [r * u * cos(a + UP), -r * u * sin(a + UP)];
  m.px = ([x, y]) => [(x * cos(UP) - y * sin(UP)) * u, -(x * sin(UP) + y * cos(UP)) * u];
  m.D = m.at(6, FAR);
  m.E = m.at(12, FAR);
  // the ring of the zodiac
  m.ticks = P();
  m.tens = P();
  m.signs = P();
  const mark = (p, a, from, to) => {
    p.moveTo(from * cos(a + UP), -from * sin(a + UP));
    p.lineTo(to * cos(a + UP), -to * sin(a + UP));
  };
  for (let i = 0; i < 360; i += small ? 5 : 1)
    i % 30
      ? mark(i % 10 ? m.ticks : m.tens, i * D, Ri, Ri - (i % 10 ? 3 : i % 5 ? 4 : 5.5))
      : mark(m.signs, i * D, Ri - 5.5, Ro);
  // equal angles at the equant, and where they meet the great circle: equal times
  m.even = P();
  m.steps = P();
  for (let i = 0; i < 24; i++) {
    const k = i * 15 * D,
      f = v => m.px([12 * cos(FAR) + v * cos(FAR + k), 12 * sin(FAR) + v * sin(FAR + k)]),
      a = f(reach(k)),
      x = a[0] - m.D[0],
      y = a[1] - m.D[1],
      g = 1 + (i % 2 ? 4 : 7) / hypot(x, y);
    m.even.moveTo(...f(5));
    m.even.lineTo(...a);
    m.steps.moveTo(...a);
    m.steps.lineTo(m.D[0] + x * g, m.D[1] + y * g);
  }
  // the wheel
  const r = m.r = 39.5 * u, t = small ? 1.5 : 2.5;
  m.wheel = P();
  m.teeth = P();
  for (const v of [r + t, r - t]) { m.wheel.moveTo(v, 0); m.wheel.arc(0, 0, v, 0, TAU); }
  for (let i = 0; i < 360; i += small ? 30 : 5) {
    const l = r - t - (i % 30 ? 2.5 : 5);
    m.teeth.moveTo((r - t) * cos(i * D), (r - t) * sin(i * D));
    m.teeth.lineTo(l * cos(i * D), l * sin(i * D));
  }
  return m;
}

export default {
  ratio: .95,
  label: 'Mars as Ptolemy pictured it: a small circle rides on a great circle round the Earth, the planet on its '
    + 'rim draws loops, and where the trail is red it runs backwards against the zodiac',
  hint: 'Drag to turn the years',
  start: () => ({ turn: 0, spin: 0, idle: 1, names: {}, seen: {}, laid: {} }),
  draw(k, s, o) {
    const { c } = k,
      { w, h, small } = o,
      [dx, dy] = o.drag,
      size = small ? 12 : max(12.5, w * .0135),
      font = f => { c.font = f.replace('SIZE', size); },
      glide = o.dt ? 1 - exp(-o.dt * 9) : 1;
    if (s.w !== w) {
      s.w = w;
      s.m = build(w, h, small);
      s.laid = {};
    }
    s.from ??= NIGHTS[2][0] - (o.still ? 0 : 74);
    const m = s.m, { Ro, Ri, band, u, cx, cy } = m;
    // the hand takes the great circle and turns it. A pull straight out from the Earth would do nothing, so it counts
    // as one along the top, or along the bottom if it began there
    if (dx || dy) {
      const p = o.pointer, x = p ? p[0] - cx : Ri * .7, y = p ? p[1] - cy : Ri * .7, r = max(hypot(x, y), Ri * .2);
      if (!s.side0 || s.idle > .2 || abs(y) > r * .4) s.side0 = y > 0 ? 1 : -1;
      const a = (y * dx - x * dy + s.side0 * x * (x * dx + y * dy) / Ri * max(0, .8 - abs(y) / r)) / r / r;
      s.turn += a;
      s.spin = o.dt ? s.spin * .5 + a / o.dt * .5 : 0;
      s.idle = 0;
    } else {
      s.idle += o.dt;
      if (o.still) s.spin = 0;
      if (s.idle > .03) s.turn += s.spin * o.dt;
      s.spin *= exp(-o.dt * 2.6);
    }
    const t = s.from + o.time * PACE + s.turn / (.52405971136 * D),
      now = mars(t),
      C = m.px(now.C),
      P = m.px(now.P),
      sun = m.at(112, now.S),
      far = hypot(...P),
      lon = atan2(now.P[1], now.P[0]);
    // degrees a day through the zodiac
    const next = m.px(mars(t + .5).P), pace = (P[1] * next[0] - P[0] * next[1]) / far / far / D * 2;
    const pen = (p, width, colour) => {
        c.lineWidth = width;
        c.strokeStyle = colour;
        p ? c.stroke(p) : c.stroke();
      },
      circle = (x, y, r, width, colour) => {
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        pen(0, width, colour);
      };
    const from = (a, b, width, colour) => {
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      pen(0, width, colour);
    };

    // places that no moving name may cover
    const solid = [], keep = (x, y, a, b) => solid.push([x - a, y - b, x + a, y + b]);
    const fade = (name, room, back) => {
      const was = s.seen[name] ?? 1, there = room > (was > .5 ? 0 : back);
      return s.seen[name] = was + (there - was) * glide;
    };      // a name that cannot move goes when something comes near, and is back when there is some more room

    c.save();
    c.translate(cx, cy);
    c.lineCap = c.lineJoin = 'round';
    // the sky, and the ring of the twelve signs round it
    const sky = c.createRadialGradient(0, 0, Ri * .3, 0, 0, Ri);
    [[0, 0], [.5, .025], [.85, .09], [1, .17]].forEach(([a, v]) => sky.addColorStop(a, `rgba(43,79,198,${v})`));
    c.fillStyle = sky;
    c.beginPath();
    c.arc(0, 0, Ri, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(0, 0, Ro, 0, TAU);
    c.arc(0, 0, Ri, 0, TAU, true);
    c.fillStyle = 'rgba(255,255,255,.62)';
    c.fill();
    circle(0, 0, Ro, 1.2, INK);
    circle(0, 0, Ro - 3, .6, INK);
    circle(0, 0, Ri, 1, INK);
    pen(m.ticks, .6, INK);
    pen(m.tens, .8, INK);
    pen(m.signs, .9, INK);
    // the great circle, and the line of the three centres
    const even = c.createRadialGradient(...m.E, 0, ...m.E, 66 * u);
    even.addColorStop(0, grey(.05));
    even.addColorStop(1, grey(.24));
    pen(m.even, .6, even);
    circle(...m.D, 60 * u, 1.4, INK);
    if (!small) circle(...m.D, 60 * u - 3.5, .6, INK);
    pen(m.steps, .9, INK);
    from([0, 0], m.at(66, FAR), .7, grey(.4));

    // the trail is one swelling line: the nearer Mars comes, the wider it is. Brass forwards, red backwards, paler
    // with age; where it is red, the ring is red as well. It is drawn in pieces of one colour and at most 20 points,
    // kept for the next picture; the youngest one is not finished and ends at Mars
    if (m.trail.size > 6e3) { m.trail.clear(); m.pieces.clear(); }
    const last = floor(t / STEP),
      long = small ? 3640 : TRAIL,
      first = ceil((t - long) / STEP / 20) * 20,
      edge = (a, b) => {
        const x = b[0] - a[0], y = b[1] - a[1], v = m.wide(hypot(...a)) / hypot(x, y);
        return [...a, a[0] * b[1] - a[1] * b[0] > 0, -y * v, x * v];
      };
    const point = i => {
      let p = m.trail.get(i);
      if (!p) m.trail.set(i, p = edge(m.px(mars(i * STEP).P), m.px(mars(i * STEP + .5).P)));
      return p;
    };      // place, backwards or not, and from there to the edge of the line
    const piece = i => {
      const kept = m.pieces.get(i);
      if (kept && kept.j < last) return kept;
      const back = point(i)[2],
        end = min(last, (floor(i / 20) + 1) * 20),
        row = [point(i)],
        path = new Path2D(),
        ring = back && new Path2D(),
        fan = back && new Path2D();
      let j = i;
      while (j < end && point(j)[2] === back) row.push(point(++j));
      if (j === last) row.push(edge(P, next));
      if (back)
        row.forEach(([x, y], n) => {
          const l = Ri / hypot(x, y);
          ring.lineTo(x * l, y * l);
          if ((i + n) % m.rays === 0 && n < row.length - 1) { fan.moveTo(x, y); fan.lineTo(x * l, y * l); }
        });
      for (const [x, y, , a, b] of row) path.lineTo(x + a, y + b);
      for (const [x, y, , a, b] of row.reverse()) path.lineTo(x - a, y - b);
      path.closePath();
      const made = { path, ring, fan, j };
      if (j < last) m.pieces.set(i, made);
      return made;
    };
    c.lineCap = 'butt';
    for (let i = first; i < last;) {
      const { path, ring, fan, j } = piece(i),
        young = 1 - (t - i * STEP) / long,
        fresh = max(0, 1 - (1 - young) / .16);
      c.globalAlpha = min(1, 12 * young) * (ring ? .66 + .34 * young : .42 + .58 * young ** 1.7);
      if (fresh) pen(path, 7, `rgba(255,206,110,${.32 * fresh})`);
      if (ring) {
        if (!m.fan) {
          m.fan = c.createRadialGradient(0, 0, 14 * u, 0, 0, Ri);
          [[0, .1], [.6, .16], [1, .45]].forEach(([a, v]) => m.fan.addColorStop(a, `rgba(200,36,43,${v})`));
        }
        pen(fan, .5, m.fan);
        pen(path, 9, 'rgba(200,36,43,.05)');
        pen(path, 4.5, 'rgba(200,36,43,.09)');
        pen(ring, 2.4, RED);
      }
      c.fillStyle = ring ? RED : BRASS;
      c.fill(path);
      pen(path, .9 * young ** 1.5, c.fillStyle);
      i = j;
    }
    c.lineCap = 'round';
    for (const [n, year] of NIGHTS) {
      const seen = ease(0, 12, t - n) * (1 - ease(long - 200, long, t - n)),
        q = m.px(mars(n).P),
        v = q[0] < 0 ? 1 : -1,
        x = q[0] + v * 22,
        room = min(apart(x, q[1], [0, 0], P), apart(x, q[1], [0, 0], sun), apart(x, q[1], m.E, C));
      if (!seen) continue;
      c.globalAlpha = seen;
      k.glow(...q, 12, '247,249,252', .9);
      k.star(...q, small ? 5.5 : 8, INK);
      const there = w > 739 && fade(year, min(room - 24, hypot(q[0] - P[0], q[1] - P[1]) - 44), 8);
      if (there > .03) {
        c.globalAlpha = seen * there;
        k.text(year, q[0] + v * 8, q[1], { size: 12, colour: SOFT, align: v > 0 ? 'left' : 'right' });
        keep(x, q[1], 17, 8);
      }
    }
    c.globalAlpha = 1;

    // the Sun on the ring. The arm is always parallel to the line towards it, and both carry the same small mark
    const [ax, ay] = m.at(1 / u, now.S),
      chevron = ([x, y], l) => {
        x += l * ax;
        y += l * ay;
        c.beginPath();
        c.moveTo(x - 4 * ax - 3.4 * ay, y - 4 * ay + 3.4 * ax);
        c.lineTo(x, y);
        c.lineTo(x - 4 * ax + 3.4 * ay, y - 4 * ay - 3.4 * ax);
        pen(0, 1.1, INK);
      };
    c.setLineDash([5, 4]);
    from([0, 0], sun, .9, BRASS);
    c.setLineDash([]);
    // the wheel on the great circle
    from(m.E, C, 1, INK);
    from(m.D, C, .6, grey(.5));
    if (!m.metal) {
      m.metal = c.createConicGradient ? c.createConicGradient(-.9, 0, 0) : 'rgba(240,226,196,.95)';
      if (c.createConicGradient) LIGHT.forEach(([a, v]) => m.metal.addColorStop(a, `rgba(${v})`));
    }
    c.save();
    c.translate(...C);
    c.fillStyle = m.metal;
    c.fill(m.wheel, 'evenodd');
    pen(m.wheel, .9, BRASS);
    c.rotate(-now.S - UP);
    pen(m.teeth, .7, BRASS);
    {
      const b = small ? 2 : 3;
      c.beginPath();
      c.moveTo(-m.r * .18, 0);
      c.lineTo(0, b);
      c.lineTo(m.r, 0);
      c.lineTo(0, -b);
      c.closePath();
      c.fill();
      pen(0, .9, BRASS);
    }
    c.restore();
    if (!small) { chevron(C, m.r * .62); chevron([0, 0], m.r * .62); }
    {
      const r = small ? 4 : 6;
      k.dot(...C, r, PAPER);
      circle(...C, r, 1.1, BRASS);
      k.dot(...C, 1.6, INK);
    }
    // from the eye to the sky
    const end = [P[0] / far * Ri, P[1] / far * Ri], near = 1 - ease(15, 90, far / u);
    from([0, 0], P, 1.2, INK);
    from(P, end, .8, grey(.55));
    k.star(...end, small ? 6 : 9, pace < 0 ? RED : INK);
    {
      const r = small ? 4.4 : 6;
      k.glow(...sun, r * 4.2, '255,206,110', .85);
      k.dot(...sun, r, PAPER);
      circle(...sun, r, 1.2, BRASS);
      k.dot(...sun, 1.9, BRASS);
    }
    k.dot(...m.D, 2, INK);
    k.dot(...m.E, 3.4, PAPER);
    circle(...m.E, 3.4, 1.1, INK);
    k.globe(0, 0, small ? 5 : 8, STEEL);
    circle(0, 0, small ? 5 : 8, .8, INK);
    k.glow(...P, (small ? 12 : 18) * (1 + near), '214,52,40', .14 + .12 * near);
    k.glow(...P, small ? 9 : 14, '214,52,40', .4);
    k.globe(...P, small ? 4.6 : 7, RED);

    // names on a curve, laid out once and again when the font has arrived: in bits so short that they look bent,
    // which is a letter on a small circle and three on a large one
    const check = [PLAIN, slim(PLAIN)].reduce((sum, f) => (font(f), sum + c.measureText('Sagittarius').width), 0),
      bits = {};
    if (s.check !== check) { s.check = check; s.laid = {}; }
    const lay = (parts, r) => {
      const out = [], wide = g => c.measureText(g).width;
      let at = -4;
      for (const [f, text] of parts) {
        font(f);
        at += 4;
        for (let a = 0, b; a < text.length; a = b) {
          b = a + 1;
          while (b < text.length && wide(text.slice(a, b + 1)) < r * .07) b++;
          const g = text.slice(a, b), l = wide(g);
          out.push([f, g, at + l / 2]);
          at += l;
        }
      }
      return out.map(([f, g, a]) => [f, g, (a - at / 2) / r]);
    };
    const curve = (parts, r, mid, colour, halo, [x, y] = [0, 0], seen = 1) => {
      const v = sin(mid) > 0 ? -1 : 1;
      for (const [f, g, a] of s.laid[parts.join() + r] ||= lay(parts, r)) {
        const q = mid + v * a;
        (bits[f] ||= []).push([g, x + r * cos(q), y + r * sin(q), q + v * PI / 2, colour, halo, seen]);
      }
    };
    const here = floor(mod(lon / D, 360) / 30);
    SIGNS.forEach(([name, han], i) => curve(
      [[(small ? slim : String)(i === here ? BOLD : PLAIN), name], ...(w > 559 ? [[HAN, han]] : [])],
      Ri + (band - 3) / 2,
      -((i * 30 + 15) * D + UP),
      i === here ? INK : SOFT
    ));
    const low = PI - now.S - UP,
      R1 = 60 * u + (small ? 11 : 13),
      R2 = m.r - (small ? 11 : 15),
      span = (r, mid, [x, y]) => [-1, -.5, 0, .5, 1].map(v => {
        const a = mid + v * size * (small ? 2.4 : 4.8) / r;
        return [x + r * cos(a), y + r * sin(a)];
      }),
      great = span(R1, 58 * D, m.D),
      wheel = span(R2, low, C);
    const seen = fade(
      'great',
      min(...great.flatMap(([x, y]) => [C, P, ...wheel].map(([a, b]) => hypot(a - x, b - y)))) - (small ? 27 : 36),
      8
    );
    curve(
      small ? [[PLAIN, 'deferent']] : [[PLAIN, 'deferent'], [HAN, '均轮'], [PLAIN, '60']],
      R1,
      58 * D,
      INK,
      true,
      m.D,
      seen
    );
    curve(small ? [[PLAIN, 'epicycle']] : [[PLAIN, 'epicycle'], [HAN, '本轮'], [PLAIN, '39½']], R2, low, INK, true, C);
    for (const [x, y] of seen > .2 ? [...great, ...wheel] : wheel) keep(x, y, 15, 12);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.lineWidth = size * .42;
    c.strokeStyle = 'rgba(240,244,252,.9)';
    const T = c.getTransform(),
      put = (x, y, a) => {
        const v = cos(a), n = sin(a);
        c.setTransform(
          T.a * v + T.c * n, T.b * v + T.d * n, T.c * v - T.a * n, T.d * v - T.b * n, T.a * x + T.c * y + T.e,
          T.b * x + T.d * y + T.f
        );
      };
    for (const f in bits) {
      font(f);
      for (const fill of [false, true])
        for (const [g, x, y, turn, colour, halo, seen] of bits[f])
          if (fill || halo) {
            put(x, y, turn);
            c.globalAlpha = seen;
            c.fillStyle = colour;
            fill ? c.fillText(g, 0, 0) : c.strokeText(g, 0, 0);
          }
    }
    c.setTransform(T);
    c.globalAlpha = 1;
    // names in the middle: on the side where the wheel is not
    const side = C[0] > 0 ? -1 : 1;
    s.side ??= s.want = side;
    if (abs(C[0]) > 20 * u) s.want = side;
    s.side += (s.want - s.side) * glide;
    const v = sign(s.side) || 1, align = v > 0 ? 'left' : 'right';
    c.globalAlpha = abs(s.side);
    k.text(small ? 'Earth' : 'Earth 地球', v * (small ? 8 : 13), 9, { size, align });
    if (!small) k.text('centre', m.D[0] + v * 9, m.D[1], { size, align, colour: SOFT });
    k.text(small ? 'equant' : 'equant 偏心匀速点', m.E[0] + v * 9, m.E[1] - 1, { size, align });
    c.globalAlpha = 1;
    // names that move. The Sun has its name on the inner side; Mars has it beside the line of sight, on the side
    // where it covers less. To change sides a name fades and comes back there; one that finds no room stays away
    const lines = [[C, P, 5], [m.E, C, 4], [[0, 0], sun, 4]],
      wide = small ? 50 : 104,
      lean = v => max(-1, min(1, v * 2));
    solid.push([v > 0 ? 8 : -wide, m.E[1] - 9, v > 0 ? wide : -8, 18]);
    keep(...end, 6, 8);
    const inside = ([x, y]) => {
        const r = hypot(x, y);
        return [l => [-lean(x / r) * (l + (small ? 9 : 12)), -lean(y / r) * (small ? 15 : 18)]];
      },
      beside = ([x, y], g) => {
        const r = hypot(x, y) || 1, a = x / r, b = y / r;
        return [1, -1].map(v => l => [-v * (b * g + lean(b) * l), v * (a * g + lean(a) * 8)]);
      };
    const seat = (name, [x, y], spots, must) => {
      font(PLAIN);
      const own = s.names[name] ||= { i: -1, seen: 0 },
        l = c.measureText(name).width / 2,
        place = i => {
          let [X, Y] = spots[i](l);
          X += x;
          Y += y;
          const out = max(0, hypot(abs(X) + l, abs(Y) + 8) - Ri + 4) / hypot(x, y);
          X -= out * x;
          Y -= out * y;
          return [X - l, Y - 8, X + l, Y + 8];
        };
      let best = 0, least = 1e9, free;
      spots.forEach((_, i) => {
        const z = place(i);
        let cost = own.i === i ? -40 : 0, hits = 0;
        for (const p of solid) if (p[0] < z[2] && p[2] > z[0] && p[1] < z[3] && p[3] > z[1]) hits++;
        for (const [A, B, weight] of lines)
          for (let n = 0; n <= 16; n++) {
            const e = A[0] + (B[0] - A[0]) * n / 16, f = A[1] + (B[1] - A[1]) * n / 16;
            if (e > z[0] - 2 && e < z[2] + 2 && f > z[1] && f < z[3]) cost += weight;
          }
        cost += hits * 1e3;
        if (cost < least) {
          least = cost;
          best = i;
          free = must || !hits;
        }
      });
      if (own.i < 0) own.seen = +free;
      if (own.i < 0 || own.seen < .08 || glide === 1) own.i = best;
      const stays = free && own.i === best, z = place(own.i);
      own.seen += (stays - own.seen) * glide;
      if (free) solid.push(place(best));
      if (!stays && own.seen > .2) solid.push(z);
      if (own.seen > .03) {
        c.globalAlpha = own.seen;
        k.text(name, z[0], z[1] + 8, { size });
        c.globalAlpha = 1;
      }
    };
    // the pointer on the trail reads the month
    if (o.pointer && s.idle > .25) {
      const x = o.pointer[0] - cx, y = o.pointer[1] - cy;
      let best = 12, at = 0;
      for (let i = first + 1; i <= last; i++) {
        const p = point(i), d = hypot(p[0] - x, p[1] - y);
        if (d < best) { best = d; at = i; }
      }
      if (at) {
        const p = point(at), [year, month] = date(at * STEP);
        k.dot(p[0], p[1], 5, PAPER);
        circle(p[0], p[1], 5, 1.2, p[2] ? RED : BRASS);
        keep(p[0], p[1], 5, 5);
        seat(`${month} ${year}`, p, beside(p, 9), true);
      }
    }
    seat(small ? 'Mars' : 'Mars 火星', P, beside(P, small ? 8 : 11));
    keep(...P, 14, 12);
    seat(small ? 'Sun' : 'Sun 太阳', sun, inside(sun));
    c.restore();
    // what it reads
    const [year, month] = date(t),
      [left, right] = sides(w, small),
      y = small ? 20 : w * .052,
      line = y + (small ? 20 : w * .031),
      soft = { size, colour: SOFT, halo: false },
      [han, word] =
        abs(pace) < .05 ? ['留', 'stands still'] : pace < 0 ? ['逆行', 'runs backwards'] : ['顺行', 'runs forwards'],
      state = small ? word.split(' ')[1] : `Mars ${word} in ${SIGNS[here][0]}`;
    k.text(year, left, y, { size: small ? 21 : w * .037, weight: 350, halo: false });
    k.text(month, left, line, soft);
    if (!small) { k.star(left + 7, h - 18, 7, INK); k.text('seen by Ptolemy', left + 17, h - 18, soft); }
    font(PLAIN);
    k.star(right - c.measureText(state).width - 9, line, 6.5, pace < 0 ? RED : BRASS);
    k.text(state, right, line, { ...soft, align: 'right' });
    k.text(han, right, y, { size: small ? 17 : w * .029, align: 'right', han: true, halo: false });
  }
};
