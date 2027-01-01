/* The music on its way to Luyten's Star, for the Atlas: a ribbon of five lines from the great dish to the planet, with notes on it as a music box has them.
   It is seen from near the star, so it is wide where it begins and narrow where it ends. The builder draws it (melody() in tools/days.mjs); how far the
   music has come says --part, which the browser sets anew (atlas.js). */

/* One character is one beat, one row is one line. A letter begins a note, and = holds it. a, b and c are its colours: white, dark slate and light slate */
const TUNE = [
  '....a=......a.....a=......b=....',
  'a=....a.b=....a.......a=......a.',
  '..a=......a=....b=..a.......a=..',
  'b===......b===..........b===...c',
  '....c=.c......c=..b===.....c=...'
];
// the middle of the ribbon on the frame of 1600 by 860: curves one after the other. It leaves the bowl of the dish and ends before the planet
const WAY = [[414, 738], [474, 660], [580, 548], [752, 536], [985, 520], [1126, 524], [1226, 402], [1262, 356], [1284, 328], [1306, 300]],
  SMALL = 3, WIDE = 23, BEAT = 1.18, MANY = 600;

const { hypot, min, max, round } = Math, r = v => +v.toFixed(1),
  // how far one line is from the next, so far along the way
  step = s => SMALL + WIDE * (1 - s) ** 1.25;

// places along the way, close together: where they are, and which direction lies across it
const P = [];
for (let c = 0; c + 3 < WAY.length; c += 3) for (let i = c ? 1 : 0; i <= MANY / 3; i++) {
  const t = i / (MANY / 3), q = 1 - t, [a, b, d, e] = WAY.slice(c, c + 4), at = k => q * q * q * a[k] + 3 * q * q * t * b[k] + 3 * q * t * t * d[k] + t * t * t * e[k], to = k => q * q * (b[k] - a[k]) + 2 * q * t * (d[k] - b[k]) + t * t * (e[k] - d[k]), l = hypot(to(0), to(1));
  P.push({ x: at(0), y: at(1), across: [-to(1) / l, to(0) / l] });
}
let long = 0;
P.forEach((p, i) => { p.far = long += i && hypot(p.x - P[i - 1].x, p.y - P[i - 1].y); });
for (const p of P) p.far /= long;
// what is farther away seems shorter: so many beats fit in between the dish and every place
let beats = 0;
P.forEach((p, i) => { p.beat = beats += i && (p.far - P[i - 1].far) * long / step(p.far) / BEAT; });

const find = (what, v) => { let a = 0, b = P.length - 1; while (b - a > 1) { const m = a + b >> 1; P[m][what] <= v ? a = m : b = m; } return [P[a], P[b], min(1, max(0, (v - P[a][what]) / (P[b][what] - P[a][what])))]; },
  mix = (a, b, t) => a + (b - a) * t,
  // a place on one of the five lines, -2 to 2. by: a little beside it
  place = (what, v, line, by = 0) => { const [p, q, t] = find(what, v), wide = step(mix(p.far, q.far, t)), k = (line + by) * wide; return { x: mix(p.x, q.x, t) + mix(p.across[0], q.across[0], t) * k, y: mix(p.y, q.y, t) + mix(p.across[1], q.across[1], t) * k, wide, far: mix(p.far, q.far, t) }; };

export const middle = `M${WAY[0]}C${WAY.slice(1).join(' ')}`;
export const lines = [-2, -1, 0, 1, 2].map(k => Array.from({ length: 61 }, (_, i) => { const p = place('far', (i / 60) ** 1.1, k); return `${i ? 'L' : 'M'}${r(p.x)} ${r(p.y)}`; }).join('')).join('');

/* every note: when it sounds, its colour, how far it is along the way, and its outline. fat: how thick it is, one being the distance of two lines */
export function notes(fat = .56) {
  const all = [];
  for (let b = 1; b < beats - 4; b++) TUNE.forEach((row, i) => {
    const colour = row[b % row.length], line = i - 2;
    if (!/[abc]/.test(colour)) return;
    let end = b;
    while (row[(end + 1) % row.length] === '=') end++;
    // from b to end, with a round cap at both ends
    const parts = max(1, round((end - b) * 1.5)), side = by => Array.from({ length: parts + 1 }, (_, j) => place('beat', b + (end - b) * j / parts, line, by * fat / 2)), [one, two] = [side(-1), side(1).reverse()],
      point = p => `${r(p.x)} ${r(p.y)}`, cap = p => `A${r(p.wide * fat / 2)} ${r(p.wide * fat / 2)} 0 0 1 `;
    // a note of one beat is a dot
    if (end === b) all.push({ beat: b, colour, far: one[0].far, d: `M${point(one[0])}${cap(one[0])}${point(two[0])}${cap(one[0])}${point(one[0])}Z` });
    else all.push({ beat: b, colour, far: one[0].far, d: `M${one.map(point).join('L')}${cap(two[0])}${two.map(point).join('L')}${cap(one[0])}${point(one[0])}Z` });
  });
  return all;
}
