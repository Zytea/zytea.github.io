/* Astesia's name and that of her sister, in the same wire as the drawn letters: 星极, the pole of the stars, and 星源, their source. Every
   stroke is a line through points: X to the right, Y up from the line on which the characters stand, 12 high. They lean like the signature,
   3 to the side for 4 upwards. The Atlas writes the first of them into the turning sky, and her own page both */
const { abs, hypot, max, min } = Math, r = v => +v.toFixed(1),
  STAR = [[[2, 9.6], [8.2, 9.6]], [[2, 7.2], [2, 12], [8.2, 12], [8.2, 7.2], [2, 7.2]], [[2.9, 6.3], [.7, 3]], [[2.6, 4.75], [9, 4.75]], [[2.6, 2.4], [8.4, 2.4]], [[5.4, 6.3], [5.4, 0]], [[.2, 0], [10, 0]]],
  NAMES = {
    星极: [...STAR, [[12.2, 9], [16.8, 9]], [[14.7, 12.3], [14.7, -.3]], [[14.6, 8.5], [12.1, 3.8]], [[15.1, 7.7], [17.5, 5.3]], [[17.8, 11.4], [22.1, 11.4], [20.8, 7.6], [23.2, 7.6], [22.4, 4.8], [18.8, -.3]], [[19.4, 11.4], [19.1, 6.4], [16.6, 1.2]], [[19.1, 6.9], [25.6, -.3]]],
    星源: [...STAR, [[13, 11.8], [15, 10.1]], [[12.2, 8.3], [14.2, 6.7]], [[12.2, 0], [14.9, 4.8]], [[25.8, 11.4], [17, 11.4], [16.8, 5], [15.1, -.3]], [[21.8, 11.4], [21, 9.4]],
      [[19, 4.8], [19, 9.4], [24.4, 9.4], [24.4, 4.8], [19, 4.8]], [[19, 7.1], [24.4, 7.1]], [[21.7, 4.8], [21.7, -.3]], [[20, 3.2], [18.3, .5]], [[23.4, 3.2], [25.3, .5]]]
  };
// a bent line as a shape, h thick on both sides. Its ends are cut as in the signature: level strokes on the slope of 3 to 4, all others level.
// A line that comes back to where it began has no ends: it is a frame
function wire(P, h) {
  const closed = P[0].every((v, i) => v === P.at(-1)[i]);
  if (closed) P = P.slice(1);
  const n = P.length;
  const way = (a, b) => { const l = hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, there = [], back = [];
  P.forEach((p, i) => {
    const [d, e] = closed ? [way(P[(i + n - 1) % n], p), way(p, P[(i + 1) % n])] : [way(P[max(0, i - 1)], P[max(1, i)]), way(P[min(n - 2, i)], P[min(n - 1, i + 1)])], end = !closed && (!i || i === n - 1), m = [-d[1] - e[1], d[0] + e[0]], k = h / (d[0] * m[1] - d[1] * m[0]);
    const [one, two] = [k, -k].map(k => {
      const q = [p[0] + m[0] * k, p[1] + m[1] * k];
      return !end ? q : abs(d[1]) < .01 ? [q[0] - .75 * (q[1] - p[1]), q[1]] : [q[0] + d[0] / d[1] * (p[1] - q[1]), p[1]];
    });
    there.push(one); back.unshift(two);
  });
  return (closed ? [there, back] : [[...there, ...back]]).map(ring => `M${ring.map(q => q.map(r).join(' ')).join('L')}Z`).join('');
}
// the whole name as one path. [left, foot]: where it begins, k: how large one of its units becomes, h: half as thick as a stroke, in its units
export const inWire = (name, [left, foot], k, h = .3) => NAMES[name].map(P => wire(P.map(([x, y]) => [left + (x + .75 * y) * k, foot - y * k]), h * k)).join('');
// and as a picture of its own, 36 wide and 13.2 high
export const nameSvg = (name, h) => `<svg viewBox="-4 0 360 132" aria-hidden="true"><path d="${inWire(name, [0, 127], 10, h)}"/></svg>`;
