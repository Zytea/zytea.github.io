/* The large words, as solid shapes in the alphabet of the signature (letters.js has the letters). Level strokes end on
   the slope of 3 to 4, slanted ones end flat on the line they stand on, as in the signature.

     title('REPOS', { weight: .66, most: 60, right: 90 })   ->  { paths, w, h }     one path for each stroke, in units:
                                                               a letter is 4 high, rows are 7 apart
     titleSvg('REPOS', { … })                               ->  the same as an SVG
     fitting('SPEECH AND LANGUAGE', 742, 178)               ->  { most, size, w, h }     where to break the words so that
                                                               they get as large as they can in a place that wide and
                                                               that high

     most          start a new row before a row gets wider than that
     right, left   the outermost level stroke on that side runs on to this place, like the open ends of the signature. It
                   never runs through a letter: a row that ends in an N, say, has no such stroke
     row           only in this row. Without it, in the last row that has one
     digit(7)                                 ->  the path of one digit of a clock. All of them are 8 units wide, and
                                                  each stands 5.9 after the one before it

   The build and the browser both use this file. */
import { lettering, strokes, writable } from './letters.js';

const GAP = 7;                                                       // from one row to the next
// pairs whose feet or bars would touch: how much further apart they stand
const PAIRS = {
  AT: .8, AY: .7, KY: 1, SY: .7, LY: .8, TY: .7, BY: .6, TW: .8, OW: .5, AD: .6, AS: .3, ST: .5, TR: .4, RA: .4, LA: .4, TA: .3,
  GS: .4, WS: .3, DA: .4, YS: .6, IV: 1.1, VI: .5, NI: .5
};
const round = v => +v.toFixed(2);
const direction = (a, b) => {
  const x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
  return [x / l, y / l];
};

// one bent line as a closed outline, h: half its weight. on: where its first or its last end runs on to
function solid(P, h, on = {}) {
  const there = [], back = [];
  P.forEach((p, i) => {
    const first = !i, last = i === P.length - 1;
    if (!first && !last) {
      const d = direction(P[i - 1], p),
        e = direction(p, P[i + 1]),
        m = [-d[1] - e[1], d[0] + e[0]],
        k = h / (d[0] * m[1] - d[1] * m[0]);
      there.push([p[0] + m[0] * k, p[1] + m[1] * k]);
      back.unshift([p[0] - m[0] * k, p[1] - m[1] * k]);
      return;
    }
    const d = first ? direction(p, P[1]) : direction(P[i - 1], p),
      n = [-d[1] * h, d[0] * h],
      to = first ? on.first : on.last;
    if (to != null) p = [to, p[1]];                                                     // it runs on, equally strong
    const [one, two] = [1, -1].map(s => {
      const q = [p[0] + n[0] * s, p[1] + n[1] * s];
      if (Math.abs(d[1]) < .01) return [p[0] - .75 * (q[1] - p[1]), q[1]];             // level: cut on the slope
      const y = ((p[1] % GAP) + GAP) % GAP,
        flat = y < .01 ? p[1] - h : Math.abs(y - 4) < .01 ? p[1] + h : p[1];
      return [q[0] + d[0] / d[1] * (flat - q[1]), flat];                              // slanted: cut level
    });
    there.push(one);
    back.unshift(two);
  });
  return there.concat(back);
}
const closed = P => 'M' + P.map(q => q.map(round).join(' ')).join('L') + 'Z';

export function title(text, { weight = .64, most, left, right, row } = {}) {
  const { lines, w, h } = lettering(text, most, (a, b) => weight * .7 + (PAIRS[a + b] || (a === '-' || b === '-' ? .9 : 0))), on = lines.map(() => ({})),
    rowOf = p => Math.floor(p[1] / GAP), rows = Math.round((h - 4) / GAP) + 1, level = (p, q) => Math.abs(p[1] - q[1]) < .01;
  // the level end of a row that reaches farthest to one side, if from there to the last letter all is level strokes
  const open = (r, side) => {
    const all = lines.filter(L => rowOf(L[0]) === r || rowOf(L.at(-1)) === r).flat().filter(p => rowOf(p) === r),
      clear = side * Math.max(...all.map(p => side * p[0]));
    let best = null;
    lines.forEach((L, i) => {
      for (const [end, p, q] of [['first', L[0], L[1]], ['last', L.at(-1), L.at(-2)]])
        if (rowOf(p) === r && level(p, q) && side * (p[0] - q[0]) > 0 && (!best || side * (p[0] - best.p[0]) > .01))
          best = { p, i, end };
    });
    if (!best) return null;
    const strokes = lines.flatMap(L => L.slice(1).map((q, i) => [L[i], q])).filter(([p, q]) => level(p, q) && Math.abs(p[1] - best.p[1]) < .01)
      .map(([p, q]) => [side * p[0], side * q[0]].sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
    let x = side * best.p[0];
    for (const [a, b] of strokes) if (a < x + 3 && b > x) x = b;
    return side * clear - x < 2.6 ? best : null;
  };
  const run = (to, side) => {
    for (let r = row ?? rows - 1; r >= (row ?? 0); r--) {
      const best = open(r, side);
      if (best) { on[best.i][best.end] = to; return; }
    }
  };
  if (right != null) run(right, 1);
  if (left != null) run(left, -1);
  return { paths: lines.map((L, i) => closed(solid(L, weight / 2, on[i]))), w, h };
}

// a 1 keeps to the right of its place, as on a display
export const digit = (n, weight = .44) =>
  (+n === 1 ? [[[8, 0], [5, 4]], [[5.3, 1.4], [7.7, .15]]] : strokes(n)).map(L => closed(solid(L, weight / 2))).join('');

export function titleSvg(text, more = {}) {
  const { paths, w, h } = title(text, more), k = (more.weight || .64) / 2 + .25, W = round(w + 2 * k), H = round(h + 2 * k);
  return `<svg class="title${more.name ? ' ' + more.name : ''}" viewBox="${-k} ${-k} ${W} ${H}" style="--tw:${W};--th:${H}" aria-hidden="true">`
    + `<path d="${paths.join('')}"/></svg>`;
}

export function fitting(text, wide, high, largest = 17) {
  let best = null;
  for (let most = 20; most < 200; most += 4) {
    const { w, h } = title(text, { most, weight: .66 }), size = Math.min(wide / (w + 1.2), high / (h + 1.2), largest);
    if (!best || size > best.size + .01) best = { most, size, w: w + 1.2, h: h + 1.2, rows: Math.round((h - 4) / GAP) + 1 };
  }
  return best;
}
// how the letters want a title: an "&" is a word here
export const inLetters = text => text.toUpperCase().replace(/\s*&\s*/g, ' AND ');
export const canWrite = text => writable(inLetters(text));
