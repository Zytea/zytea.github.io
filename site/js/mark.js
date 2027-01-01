/* The signature. Your drawing on its grid, 36 wide and 18 high, every slope 3 across to 4 down. Free ends are cut on
   that slope. Three ends stay open and can run as far as you like, always equally strong: left from the Z, right from the
   A, down from the Y.

     markPath(weight, l, r, b)     the d of an SVG path. l, r, b: where the three ends stop, in units of the grid */

// the A: where its right leg lands, where it peaks
const FOOT = 28.5, PEAK = 25.5;

const direction = (a, b) => {
  const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};
// a bent line as one solid shape with pointed corners, h: half its weight. a, b: its first and its last end lean on the slope
function solid(P, h, a, b) {
  const there = [], back = [], last = P.length - 1;
  P.forEach((p, i) => {
    const d = i ? direction(P[i - 1], p) : direction(p, P[1]),
      e = i < last ? direction(p, P[i + 1]) : d,
      m = [-d[1] - e[1], d[0] + e[0]],
      k = h / (d[0] * m[1] - d[1] * m[0]),
      s = a && !i || b && i === last ? .75 * h : 0;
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
  const h = w / 2, q = 7 + (h + w) / .6, s = w / .96, x = y => PEAK + (y - q) * .75;
  return [
    solid([[l, 0], [11, 0], [5, 8], [9, 11], [12, 7], [19, 7]], h, true, true),          // Z, the left arm of the Y, the bar of the T
    solid([[9, 11], [9, b]], h),                                                         // the stem of the Y
    solid([[16, 7], [13, 11], [22.5, 11], [PEAK, 7], [FOOT, 11]], h),                    // T, E, A
    solid([[14.5, 9], [17.5, 9]], h, true, true),                                        // the short bar of the E
    [
      [PEAK, q],
      [x(11 - h), 11 - h],
      [r + .75 * h, 11 - h],
      [r - .75 * h, 11 + h],
      [PEAK - .6 * s + (11 + h - q - .8 * s) * .75, 11 + h],
      [PEAK - .6 * s, q + .8 * s]
    ]
  ].map(p => area(p) < 0 ? p.reverse() : p);
}
export const markPath = (w = .7, l = 0, r = 36, b = 18) => shapes(w, l, r, b).map(p => 'M'
  + p.map(q => `${+q[0].toFixed(3)} ${+q[1].toFixed(3)}`).join('L') + 'Z').join('');
