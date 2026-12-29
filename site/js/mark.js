/* The signature. Your drawing on its grid, 36 wide and 18 high, every slope 3 across to 4 down. Free ends are cut on
   that slope. Three ends stay open and can run as far as you like: left from the Z, right from the A, down from the
   Y. On the page they are three rails: they hold the name to the edges of the screen, become the trunk of the repo
   tree and point at the scene you are in.

     m    = { x, y, u, w }   top left corner and grid unit in px, weight of the line in units
     ends = { l, r, b }      where the three rails stop, in px of the page (leave one out: it stops where the name
                             does).
                             The two level ones run out to a hair when they go further than the name */
import { clamp, mix, smooth } from './draw.js';

// the A: where its right leg lands, where it peaks
const FOOT = 28.5, PEAK = 25.5;
export const STAR = [31.4, 7.5];                                     // your stray dot: a star over the last line
// how far left the name reaches at a height, in units: down the Z, along the arm of the Y, down its stem
export const edge = y => y < 0 || y > 11 ? 9 : y < 8 ? 11 - .75 * y : 5 + (y - 8) * 4 / 3;

const direction = (a, b) => {
  const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
const lengthOf = P => P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
const go = (c, P, f = p => p) => P.forEach((p, i) => { const [x, y] = f(p); i ? c.lineTo(x, y) : c.moveTo(x, y); });

// a bent line as one solid shape with pointed corners. cut: its last end leans on the slope
function solid(P, wide, cut, first = wide) {
  const there = [], back = [];
  P.forEach((p, i) => {
    const h = i ? wide : first,
      d = i ? direction(P[i - 1], p) : direction(p, P[1]),
      e = i < P.length - 1 ? direction(p, P[i + 1]) : d;
    const m = [-d[1] - e[1], d[0] + e[0]],
      k = h / (d[0] * m[1] - d[1] * m[0]),
      s = cut && i === P.length - 1 ? .75 * h : 0;
    there.push([p[0] + m[0] * k - d[0] * s, p[1] + m[1] * k - d[1] * s]);
    back.unshift([p[0] - m[0] * k + d[0] * s, p[1] - m[1] * k + d[1] * s]);
  });
  return there.concat(back);
}
const area = p => p.reduce(
  (sum, a, i) => { const b = p[(i + 1) % p.length]; return sum + a[0] * b[1] - b[0] * a[1]; },
  0
);

// the whole name as solid shapes. All of them run round the same way, so they may overlap
function shapes(w, l, r, b) {
  // the inner stroke of the A keeps one line's width from both legs
  const h = w / 2, hair = .035, thin = r > 38, q = 7 + (h + w) / .6, s = w / .96, x = y => PEAK + (y - q) * .75;
  return [
    // Z, the left arm of the Y, the bar of the T
    l < -2
      ? solid([[l, 0], [2, 0], [11, 0], [5, 8], [9, 11], [12, 7], [19, 7]], h, true, hair)
      : solid([[l, 0], [11, 0], [5, 8], [9, 11], [12, 7], [19, 7]], h, true),
    solid([[9, 11], [9, b]], h),                                                         // the stem of the Y
    solid([[16, 7], [13, 11], [22.5, 11], [PEAK, 7], [FOOT, 11]], h),                    // T, E, A
    solid([[14.5, 9], [17.5, 9]], h, true),                                              // the short bar of the E
    [
      [PEAK, q],
      [x(11 - h), 11 - h],
      ...(thin ? [[33, 11 - h], [r, 11 - hair], [r, 11 + hair], [33, 11 + h]] : [[r, 11 - h], [r, 11 + h]]),
      [PEAK - .6 * s + (11 + h - q - .8 * s) * .75, 11 + h],
      [PEAK - .6 * s, q + .8 * s]
    ]
  ].map(p => area(p) < 0 ? p.reverse() : p);
}
const reach = (m, { l, r, b } = {}) => [
  l == null ? 0 : (l - m.x) / m.u,
  r == null ? 36 : Math.max((r - m.x) / m.u, FOOT),
  b == null ? 18 : Math.max((b - m.y) / m.u, 11.5)
];
function trace(c, m, ends) {
  c.beginPath();
  for (const p of shapes(m.w, ...reach(m, ends))) {
    go(c, p, q => [m.x + q[0] * m.u, m.y + q[1] * m.u]);
    c.closePath();
  }
}

export function drawMark(c, m, ends) { trace(c, m, ends); c.fill(); }

// The same, half finished: k runs from 0 to 1. The three rails come in from their far ends and write the letters
// where they meet. m.l: where the left one really begins, when rail() draws the first part of it
const Z = [[11, 0], [5, 8], [9, 11]],
  FIRST = [0, .62],
  come = (k, [from, to]) => 1 - (1 - clamp((k - from) / (to - from), 0, 1)) ** 2.4;
export function writeMark(c, m, ends, k) {
  if (k >= 1) return drawMark(c, m, ends);
  if (k <= 0) return;
  const [l, r, b] = reach(m, ends),
    strokes = [
      [...FIRST, [[Math.min(l, (m.l - m.x) / m.u || 0), 0], ...Z]],                       // from the left: Z
      // from below: Y, then the bar of the T
      [.10, .92, [[9, b], [9, 11], [12, 7], [19, 7]]],
      // from the right: A, then E
      [.04, .60, [[r, 11], [26.75, 11], [25.2, 8.9]]],
      [.40, .98, [[FOOT, 11], [PEAK, 7], [22.5, 11], [13, 11], [16, 7]]],
      [.88, 1, [[14.5, 9], [17.8, 9]]]
    ];
  c.save();
  trace(c, m, ends);
  c.clip();
  c.translate(m.x, m.y);
  c.scale(m.u, m.u);
  c.strokeStyle = c.fillStyle;
  c.lineWidth = m.w * 1.5;
  c.lineJoin = 'miter';
  for (const [from, to, P] of strokes) {
    const t = come(k, [from, to]);
    if (!t) continue;
    c.setLineDash([lengthOf(P) * t + (t === 1), 1e4]);
    c.beginPath();
    go(c, P);
    c.stroke();
  }
  c.restore();
}

// The left one of the three rails, from the edge of the window to the Z: points, how wide it is at each of them, and
// at any place x. It lies behind her, so it is drawn by itself. written: as in writeMark
export function rail({ x, y, u, w }, l, written = 1) {
  // it runs on into the Z in one stroke
  const long = lengthOf([[l / u, 0], [x / u + 11, 0]]) + lengthOf(Z),
    end = Math.min(x + .7, l + long * u * come(written, FIRST)),
    n = 16,
    full = w * u,
    first = x - l < 8 * u ? full : 1,
    at = X => mix(first, full, smooth(0, 1, (X - l) / (x - l)));
  if (end - l < 2) return null;
  return {
    points: Array.from({ length: n + 1 }, (_, i) => [mix(l, end, i / n), y]),
    wide: i => at(mix(l, end, i / n)),
    at
  };
}

// A short light on its way through the name: in from the left, Z Y T E A, out to the right. t runs from 0 to 1
const LIGHT = 7,
  way = m => {
    const [l, r] = reach(m, m);
    return [[l, 0], [11, 0], [5, 8], [9, 11], [12, 7], [16, 7], [13, 11], [22.5, 11], [PEAK, 7], [FOOT, 11], [r, 11]];
  };
export function runLight(c, m, t, colour) {
  const P = way(m);
  c.save();
  trace(c, m, { l: m.x, r: m.r });
  c.clip();
  c.translate(m.x, m.y);
  c.scale(m.u, m.u);
  c.strokeStyle = colour;
  c.lineWidth = m.w * 1.4;
  c.lineJoin = 'miter';
  c.setLineDash([LIGHT, 1e4]);
  c.lineDashOffset = LIGHT - t * (lengthOf(P) + LIGHT);
  c.beginPath();
  go(c, P);
  c.stroke();
  c.restore();
}
// while it is still on the line to the left of the name: from where to where
export function lightOnRail(m, t) {
  const P = way(m), head = m.l + t * (lengthOf(P) + LIGHT) * m.u;
  return [Math.max(m.l, head - LIGHT * m.u), Math.min(m.x, head)];
}

// the d attribute for an SVG, for places where it stands still. l, r, b: the three ends, in grid units
export const markPath = (w = .7, l = 0, r = 36, b = 18) => shapes(w, l, r, b).map(p => 'M'
  + p.map(q => `${+q[0].toFixed(3)} ${+q[1].toFixed(3)}`).join('L') + 'Z').join('');
