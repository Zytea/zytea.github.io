/* The name as a drawing, on the page About. Everything is measured on the grid of the signature, 36 by 18 (mark.js): the line in which it
   is written, how this line folds up, the triangle over each of its slanted strokes, and the rope that makes this triangle. The builder
   draws them, and about.js pulls the rope from one stroke to the next and folds the letters. */

// the middle of the line: along the Z, the Y and the bar of the T; along the T, the E and the A; the inner stroke of the A, which goes on to
// the right for ever; the stem of the Y, which goes down for ever; and the short bar of the E
export const line = (left, right, down) => [
  [[left, 0], [11, 0], [5, 8], [9, 11], [12, 7], [19, 7]], [[16, 7], [13, 11], [22.5, 11], [25.5, 7], [28.5, 11]],
  [[25.35, 8.8], [27.1, 11], [right, 11]], [[9, 11], [9, down]], [[14.5, 9], [17.5, 9]]
];
/* It folds up like a carpenter's rule: what is slanted keeps its length and swings down on to the line on which the letters stand, and what is
   level stays level. how: from 0, they stand, to 1, they are this line, which then begins at the stem. The stem itself stays as it is, and is
   not among them */
export function folded(how, right) {
  const a = Math.atan2(4, 3) * (1 - how), b = Math.atan2(3, 4) * (1 - how), left = 9 - 64 * (1 - how),
    // nearly all of them have the same slope, so a letter gets lower and wider from its left foot on, and what is inside of it keeps its place there
    at = (foot, x, up) => [foot + x * Math.cos(a) / .6, 11 - up * Math.sin(a) / .8], run = ([x, y], far) => [x + far, y],
    knee = [9 - 5 * Math.cos(b), 11 - 5 * Math.sin(b)], corner = [knee[0] + 10 * Math.cos(a), knee[1] - 10 * Math.sin(a)], arm = at(9, 3, 4), bar = at(13, 1.5, 2);
  return [
    // the first stroke comes in from far outside of the window. What would lie at the left of the stem goes into it
    [run(corner, -71), corner, knee, [9, 11], arm, run(arm, 7)].map(([x, y]) => [Math.max(x, left), y]),
    [at(13, 3, 4), [13, 11], [22.5, 11], at(22.5, 3, 4), at(22.5, 6, 0)], [at(22.5, 2.85, 2.2), at(22.5, 4.6, 0), [right, 11]], [bar, run(bar, 3)]
  ];
}
export const drawn = lines => lines.map(P => 'M' + P.map(p => p.map(v => +v.toFixed(3)).join(' ')).join('L')).join('');

// each slanted stroke from end to end, and the corner that makes it a triangle
export const SLOPES = [
  [[11, 0], [5, 8], [5, 0]], [[5, 8], [9, 11], [5, 11]], [[9, 11], [12, 7], [12, 11]], [[16, 7], [13, 11], [16, 11]],
  [[25.5, 7], [22.5, 11], [22.5, 7]], [[25.5, 7], [28.5, 11], [28.5, 7]]
];
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// the rope lies round the triangle over one stroke: twelve even knots, one of them at each corner
export function rope(i) {
  const c = SLOPES[i], sides = c.map((p, k) => far(p, c[(k + 1) % 3])), step = (sides[0] + sides[1] + sides[2]) / 12;
  return c.flatMap((p, k) => { const n = Math.round(sides[k] / step); return Array.from({ length: n }, (_, j) => between(p, c[(k + 1) % 3], j / n)); });
}
// how many knots long the sides are, each number a little outside of its side
export function numbers(i) {
  const c = SLOPES[i], middle = [0, 1].map(k => (c[0][k] + c[1][k] + c[2][k]) / 3), step = c.reduce((sum, p, k) => sum + far(p, c[(k + 1) % 3]), 0) / 12;
  return c.map((p, k) => { const q = c[(k + 1) % 3], m = between(p, q, .5), out = .62 / far(m, middle); return [String(Math.round(far(p, q) / step)), m[0] + (m[0] - middle[0]) * out, m[1] + (m[1] - middle[1]) * out]; });
}
/* a closed line through the knots. slack: 0, it is tight, and every stretch is straight; 1, it lies on the ground in curves */
const r = v => +v.toFixed(3);
export const through = (knots, slack = 0) => knots.map((p, i) => {
  const [a, , b, c] = [-1, 0, 1, 2].map(k => knots[(i + k + 12) % 12]), s = slack / 6;
  return `${i ? '' : `M${r(p[0])} ${r(p[1])}`}C${r(p[0] + (b[0] - a[0]) * s)} ${r(p[1] + (b[1] - a[1]) * s)} ${r(b[0] - (c[0] - p[0]) * s)} ${r(b[1] - (c[1] - p[1]) * s)} ${r(b[0])} ${r(b[1])}`;
}).join('') + 'Z';
