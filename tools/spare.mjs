/* Eight pictures for repos that have no cover of their own yet. They are made like those in art.mjs, but they tell of the sky, of water and of
   paper, so that they fit whatever a repo is about. The number of the course, or the name, stands above them: all of them leave room there.
   seed is taken from the name of the repo, so two repos with the same picture still have two different ones. */
import { light } from '../site/js/light.js';
import { RAD, TAU, chance, dots, many, rings, way } from './pen.mjs';

const r1 = v => Math.round(v * 10) / 10, P = (x, y) => `${r1(x)} ${r1(y)}`, own = c => c, path = (d, more = '') => `<path d="${d}"${more}/>`,
  // many round points [x, y, r] in few letters: a line without length and with round ends is a point as broad as the line
  points = (list, colour, sizes = 7) => {
    const most = Math.max(...list.map(p => p[2])), kind = p => Math.max(1, Math.ceil(p[2] / most * sizes));
    return `<g stroke="${colour}" stroke-linecap="round">${many(sizes, i => { const some = list.filter(p => kind(p) === i + 1); return some.length ? path(dots(some), ` stroke-width="${r1((i + 1) / sizes * most * 2)}"`) : ''; }).join('')}</g>`;
  };

// the Moon on every night of a month. The one with the ring is the Moon of the night on which the repo was begun: night, from 0 to 29
function moons({ w, night = 9, t = own, s = own }) {
  const wide = w > 1000, [cols, x0, y0, dx, dy, r] = wide ? [10, 712, 404, 91, 138, 37] : [5, 66, 158, 82, 77, 30], at = i => [x0 + i % cols * dx, y0 + Math.floor(i / cols) * dy];
  const lit = many(30, i => {
    const a = (i + .5) / 30, [x, y] = at(i), grows = a < .5, round = a > .25 && a < .75;
    return `M${P(x, y - r)}A${r} ${r} 0 0 ${+grows} ${P(x, y + r)}A${r1(r * Math.abs(Math.cos(a * TAU)))} ${r} 0 0 ${+(grows === round)} ${P(x, y - r)}z`;
  }).join(''), [x, y] = at(night);
  return path(rings(many(30, i => [...at(i), r])), ` fill="${t('#0b1238')}" opacity=".3"`) + path(lit, ' fill="#fff"')
    + `<circle class="nods" style="--i:0" cx="${r1(x)}" cy="${r1(y)}" r="${r + (wide ? 11 : 8)}" fill="none" stroke="${s('#ffd84a')}" stroke-width="${wide ? 5 : 4}"/>`;
}

// two stones fell into one lake. Where a wave of the one meets a wave of the other, light turns into shade
function lake({ w, seed = 4, s = own }) {
  const wide = w > 1000, c = chance(seed), flat = .42, k = wide ? 1.62 : 1, step = 25 * k, [X, Y] = wide ? [690, 176] : [0, 0],
    stones = [[X + (96 + c() * 60) * k, Y + 392 * k, 18], [X + (300 + c() * 60) * k, Y + (282 + c() * 26) * k, 13]], [x, y] = stones[1],
    wave = (x, y, r) => `M${P(x - r, y)}a${r1(r)} ${r1(r * flat)} 0 1 0 ${r1(2 * r)} 0a${r1(r)} ${r1(r * flat)} 0 1 0 ${r1(-2 * r)} 0z`;
  return path(stones.map(([x, y, n]) => many(n, i => wave(x, y, (i + 1) * step)).join('')).join(''), ' fill="#fff" fill-rule="evenodd" opacity=".94"')
    + path(wave(x, y, step * 2.5), ` class="runs" pathLength="100" fill="none" stroke="${s('#ffe45c')}" stroke-width="${r1(9 * k)}"`) + light(x, y, wide ? 130 : 84);
}

// a flower head: every seed stands a golden angle farther round than the one before. That is the whole rule, and the arms come by themselves
function seeds({ w, seed = 1, t = own, s = own }) {
  const wide = w > 1000, [X, Y, R, step] = wide ? [1180, 622, 330, 15.6] : [236, 360, 254, 12.4], all = [[], [], []];
  for (let i = 1; i <= (R / step) ** 2; i++) {
    const r = step * Math.sqrt(i), a = (i * 137.50776 + seed * 40) * RAD;
    all[i % 21 === 5 ? 2 : i % 21 % 7 === 1 ? 1 : 0].push([r * Math.cos(a), r * Math.sin(a), (wide ? 2.4 : 1.9) + r * .0195]);
  }
  return `<g transform="translate(${X} ${Y})"><g class="turns" style="--s:140s">${points(all[0], '#fff')}${points(all[1], t('#5b2fe0'))}${points(all[2], s('#ff3d7f'))}</g></g>`;
}

// one tile, laid this way or that. On it are two quarters of a circle, and the lines find each other. The longest one that can be seen is lit
function tracks({ w, h, seed = 5, t = own, s = own }) {
  const wide = w > 1000, size = wide ? 116 : 460 / 6, cols = wide ? 8 : 6, x0 = w - cols * size, y0 = wide ? 372 : 160, rows = Math.ceil((h - y0) / size) + 1, c = chance(seed), q = r1(size / 2), seen = new Set(), ways = [],
    turned = many(rows, () => many(cols, () => c() < .5)), mid = (j, i, side) => P(x0 + (i + [.5, 1, .5, 0][side]) * size, y0 + (j + [0, .5, 1, .5][side]) * size);
  // the sides of a tile: 0 above, 1 right, 2 below, 3 left. A line comes in at one of them and goes out at another, and so to the next tile
  function follow(j, i, side) {
    let d = 'M' + mid(j, i, side), high = 0;
    for (;;) {
      const to = (turned[j][i] ? [1, 0, 3, 2] : [3, 2, 1, 0])[side], bend = [j, i, Math.min(side, to)].join();
      if (seen.has(bend)) return high && ways.push([high, d + 'z']);
      seen.add(bend); high += j < (wide ? 4 : 3) ? 1 : .01;
      d += `A${q} ${q} 0 0 ${(side + 1) % 4 === to ? 0 : 1} ${mid(j, i, to)}`;
      [j, i, side] = [j + [-1, 0, 1, 0][to], i + [0, 1, 0, -1][to], (to + 2) % 4];
      if (j < 0) { [i, j, side] = [i % 2 ? i - 1 : i + 1, 0, 0]; d += `A${q} ${q} 0 0 ${i % 2} ${mid(j, i, 0)}`; }      // above the uppermost tiles two lines close each other
      if (i < 0 || i >= cols || j >= rows) return ways.push([high, d]);
    }
  }
  for (let j = 0; j < rows; j++) { follow(j, 0, 3); follow(j, cols - 1, 1); }
  for (let i = 0; i < cols; i++) follow(rows - 1, i, 2);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) for (const side of [0, 2]) follow(j, i, side);
  const [[, longest], ...rest] = ways.sort((a, b) => b[0] - a[0]), others = rest.map(p => p[1]).join('');
  return `<g fill="none" stroke-width="${r1(size * .3)}">${path(others, ' stroke="#fff"')}${path(others, ` stroke="${t('#0b5a5c')}" stroke-width="${r1(size * .036)}"`)}${path(longest, ` class="runs" pathLength="100" stroke="${s('#ff5a3c')}"`)}</g>`;
}

// a times table on a circle: from every point a thread to the point with twice its number, or three times, or more. The curves between them nobody drew
function threads({ w, seed = 2, s = own }) {
  const wide = w > 1000, [X, Y, R] = wide ? [1180, 590, 300] : [230, 342, 212], n = 200, times = [2, 3, 4, 5, 7][seed % 5], first = 17 + seed % 60, at = i => [X + R * Math.sin(i / n * TAU), Y - R * Math.cos(i / n * TAU)];
  return `<g fill="none" stroke="#fff"><circle cx="${X}" cy="${Y}" r="${R}" stroke-width="${wide ? 2.4 : 1.8}"/>${path(many(n, i => i * times % n === i ? '' : way([at(i), at(i * times % n)])).join(''), ` stroke-width="${wide ? 1.3 : .95}" opacity=".85"`)}`
    + `${path(dots(many(n / 4, i => at(i * 4))), ` stroke-width="${wide ? 8 : 6}" stroke-linecap="round"`)}</g>`
    + path(way(many(4, i => at(first * times ** i % n))), ` class="runs" pathLength="100" fill="none" stroke="${s('#ffe35c')}" stroke-width="${wide ? 7 : 5}" stroke-linejoin="round"`) + light(...at(first), wide ? 110 : 70);
}

// a moon as a newspaper prints it: nothing but points of one colour, large where it lies in the shade
function print({ w, seed = 0, t = own, s = own }) {
  const wide = w > 1000, [X, Y, R, step] = wide ? [1176, 640, 344, 24] : [214, 372, 208, 16.4], turn = (21 + seed % 5 * 9) * RAD, n = Math.ceil(R / step) + 1, list = [], up = -47 * RAD;
  for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
    const [x, y] = [i * Math.cos(turn) - j * Math.sin(turn), i * Math.sin(turn) + j * Math.cos(turn)].map(v => v * step / R), q = x * x + y * y;
    if (q > 1) continue;
    const r = step * .74 * Math.sqrt(1 - .98 * Math.max(0, x * -.56 + y * -.52 + Math.sqrt(1 - q) * .645));
    if (r > step * .07) list.push([X + x * R, Y + y * R, r]);
  }
  return points(list, t('#1d39d6'), 10) + `<circle cx="${r1(X + R * 1.27 * Math.cos(up))}" cy="${r1(Y + R * 1.27 * Math.sin(up))}" r="${wide ? 30 : 20}" fill="${s('#ff4b2e')}"/>`;
}

// a comb that is being built, from below. What comes next is only marked
function comb({ w, h, seed = 3, t = own, s = own }) {
  const wide = w > 1000, a = wide ? 66 : 47, c = chance(seed), dx = a * Math.sqrt(3), dy = a * 1.5, x0 = wide ? 640 : -20, first = wide ? 330 : 146, C = ['#fff', '#fff', s('#ff7a1a'), t('#4c5a10')], [p, q] = [c() * TAU, c() * TAU],
    top = x => wide ? 372 + 74 * Math.sin(x / 170 + p) + 34 * Math.sin(x / 74 + q) : 218 + 54 * Math.sin(x / 96 + p) + 24 * Math.sin(x / 41 + q),
    cell = (x, y) => way(many(6, i => [x + a * .92 * Math.sin(i * 60 * RAD), y - a * .92 * Math.cos(i * 60 * RAD)]), true);
  let built = '', next = '', full = '';
  for (let j = 0; j * dy < h + a; j++) for (let i = -1; x0 + i * dx < w + a * 2; i++) {
    const x = x0 + (i + (j % 2 ? .5 : 0)) * dx, y = j * dy + 18, over = y - top(x), [much, kind, when] = [c(), c(), c()];
    if (y < first || over < -dy) continue;
    if (over < 0) { next += cell(x, y); continue; }
    built += cell(x, y);
    if (much < .34) full += path(cell(x, y), ` class="blinks" style="--at:${r1(-when * 9)}s" fill="${C[Math.floor(kind * C.length)]}"`);
  }
  return full + `<g fill="none" stroke="#fff">${path(built, ` stroke-width="${wide ? 4 : 3}"`)}${path(next, ` stroke-width="${wide ? 2.4 : 1.8}" stroke-dasharray="${wide ? '9 8' : '6 6'}" opacity=".8"`)}</g>`;
}

// a town of towers, seen from high above. The tallest one has a lit roof
function towers({ w, seed = 7, t = own, s = own }) {
  const wide = w > 1000, c = chance(seed), n = 6, a = wide ? 62 : 45, b = a * .54, [X, Y, k] = wide ? [1176, 500, 1.3] : [230, 270, 1], tallest = [15, 20, 21, 16][Math.floor(c() * 4)], A = a * .9, B = b * .9;
  return many(n * n, m => {
    const i = m % n, j = Math.floor(m / n), x = X + (i - j) * a, z = (m === tallest ? 214 : 16 + c() ** 1.7 * (84 + (i + j) * 9)) * k, y = Y + (i + j) * b - z;
    return path(way([[x - A, y], [x, y + B], [x, y + B + z], [x - A, y + z]], true), ` fill="${t('#ffb1a4')}"`) + path(way([[x + A, y], [x, y + B], [x, y + B + z], [x + A, y + z]], true), ` fill="${t('#8a3a72')}"`)
      + path(way([[x - A, y], [x, y - B], [x + A, y], [x, y + B]], true), ` fill="${m === tallest ? s('#2b5bff') : '#fff'}"`);
  }).join('');
}

export const SPARE = { moons, lake, seeds, tracks, threads, print, comb, towers };
