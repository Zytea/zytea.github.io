/* The pictures on the covers, drawn from what a repo is about. Every one is a function of a field w wide and h high and
   gives SVG: 460 by 640 on a cover, 1600 by 860 at the top of the page of that repo, with the things that matter to the right
   of x: there the words stand on the left. What moves in them is said in site/css/cover.css, by the classes used here.

   A picture has colours of its own, those of the cover. t and s change them for the page of the repo: t makes a colour quiet, s gives the
   one that stays loud, the spark (tools/covers.mjs). So s belongs to the thing that the picture is about, and to nothing else.

   Every picture also says where the number of the course stands in it: below, LAY. No two do it in the same way. Nothing in a picture
   touches the number: free(x, y, r) asks whether a point is at least r away from every stroke of it, and what is not is left out. Where a
   picture stands without a number, as on the records of the page about, everything is free. */
import { chance } from '../site/js/draw.js';
import { light } from '../site/js/light.js';
import { digit } from '../site/js/type.js';
import { SPARE } from './spare.mjs';

const r1 = v => +v.toFixed(1), P = (x, y) => `${r1(x)} ${r1(y)}`, TAU = Math.PI * 2, RAD = Math.PI / 180,
  own = c => c, all = () => true, clampTo = (v, a, b) => Math.max(a, Math.min(b, v)), dot = (x, y, r, more = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}"${more}/>`,
  path = (d, more = '') => `<path d="${d}"${more}/>`,
  // an arc round 0 0 from angle a to b, in degrees
  arc = (r, a, b) => `M${P(r * Math.cos(a * RAD), r * Math.sin(a * RAD))}A${r1(r)} ${r1(r)} 0 ${b - a > 180 ? 1 : 0} 1 ${P(r * Math.cos(b * RAD), r * Math.sin(b * RAD))}`,
  // a line through these points, without the parts of it that are not free
  keep = (points, free) => { let on = false; return points.map((p, i) => { const go = free(...p), out = go ? !on ? 'M' + P(...p) : 'L' + P(...p) : ''; on = go; return out; }).join('').replace(/M[^ML]*(?=M|$)/g, ''); },
  between = ([a, b], [c, d], step) => { const n = Math.max(1, Math.round(Math.hypot(c - a, d - b) / step)); return Array.from({ length: n + 1 }, (_, i) => [a + (c - a) * i / n, b + (d - b) * i / n]); };

// Algorithms: a network of towns, and the shortest way through it, found by Dijkstra's rule while the site is built
function network({ w, h, seed = 8, s = own, free = all }) {
  const chanceOf = chance(seed), from = w > 1000 ? 560 : 0, size = w > 1000 ? 128 : 100, cols = Math.ceil(w / size) + 1, rows = Math.ceil(h / size) + 1, at = (i, j) => j * cols + i, T = [], near = new Map();
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++)
    T.push([(i + (j % 2 ? .5 : 0)) * size - size * .1 + (chanceOf() - .5) * size * .62, j * size - 4 + (chanceOf() - .5) * size * .62]);
  const join = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) near.set(p, [...near.get(p) || [], q]); };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    if (i + 1 < cols) join(at(i, j), at(i + 1, j));
    if (j + 1 < rows) { join(at(i, j), at(i, j + 1)); const k = i + (j % 2 ? 1 : -1); if (k >= 0 && k < cols && chanceOf() > .35) join(at(i, j), at(k, j + 1)); }
  }
  const far = (a, b) => Math.hypot(T[a][0] - T[b][0], T[a][1] - T[b][1]), closest = (x, y) => T.map((p, i) => [Math.hypot(p[0] - x, p[1] - y), i]).sort((a, b) => a[0] - b[0])[0][1],
    start = closest(from + (w - from) * .06, h * .84), goal = closest(w * .9, h * (w > 1000 ? .45 : .27)), best = T.map(() => Infinity), by = [], open = new Set([start]);
  best[start] = 0;
  while (open.size) {
    const a = [...open].sort((p, q) => best[p] - best[q])[0];
    open.delete(a);
    if (a === goal) break;
    for (const b of near.get(a)) if (best[a] + far(a, b) < best[b]) { best[b] = best[a] + far(a, b); by[b] = a; open.add(b); }
  }
  const way = [goal];
  while (way[0] !== start) way.unshift(by[way[0]]);
  let lines = '';
  for (const [a, to] of near) for (const b of to) if (a < b) lines += keep(between(T[a], T[b], 5), (x, y) => free(x, y, 9)).replace(/(M[^L]*)L(?:[^ML]*L)*/g, '$1L');
  return path(lines, ` fill="none" stroke="#fff" stroke-width="${w > 1000 ? 1.6 : 1.4}" opacity=".5"`) + `<g fill="#fff" opacity=".8">${T.filter(p => free(...p, 12)).map(p => dot(...p, w > 1000 ? 4.4 : 3.6)).join('')}</g>`
    + path('M' + way.map(i => P(...T[i])).join('L'), ` class="runs" pathLength="100" fill="none" stroke="${s('#fff')}" stroke-width="${w > 1000 ? 9 : 6.5}" stroke-linejoin="round"`)
    + light(...T[start], w > 1000 ? 80 : 52) + light(...T[goal], w > 1000 ? 130 : 78);
}

// Science Fiction: a world with rings, and something small on its way round it. One looks down on it a little, so its circles of latitude are
// as flat as the rings. Its weather runs in bands along them, and the side that lies in the shade is hatched along them
function rings({ w, seed = 6, t = own, s = own, free = all }) {
  const wide = w > 1000, X = wide ? 1130 : 262, Y = wide ? 470 : 262, R = wide ? 372 : 206, tilt = -21, flat = .2, up = Math.sqrt(1 - flat * flat), c = chance(seed), k = wide ? 1.4 : 1,
    // a place on the globe: how far north, how far round from the middle of the side that one sees. round(): how far round that side goes there
    at = (north, east) => { const r = R * Math.cos(north * RAD); return [r * Math.sin(east * RAD), -R * Math.sin(north * RAD) * up + r * Math.cos(east * RAD) * flat]; },
    round = north => Math.acos(clampTo(-Math.tan(north * RAD) * flat / up, -1, 1)) / RAD,
    inField = ([x, y]) => { const a = tilt * RAD; return [X + x * Math.cos(a) - y * Math.sin(a), Y + x * Math.sin(a) + y * Math.cos(a)]; };
  let bands = '', shade = '', north = 74;
  for (let i = 0; north > -88; i++, north -= 7 + c() * 9) { const e = round(north), r = R * Math.cos(north * RAD); bands += path(`M${P(...at(north, -e))}A${r1(r)} ${r1(r * flat)} 0 ${e > 90 ? 1 : 0} 0 ${P(...at(north, e))}A${R} ${R} 0 ${north > 0 ? 1 : 0} 1 ${P(...at(north, -e))}Z`, ` fill="${t(['#ff7d1c', '#ff6400', '#ff9238', '#f75a00', '#ff8428'][i % 5])}"`); }
  for (let i = 0; i < 58; i++) {
    const n = 82 - i * 2.9, to = round(n) - .5, from = 26 + 34 * (n / 90) ** 2 + [0, 13, 5, 20][i % 4], steps = Math.ceil((to - from) / 5);
    if (steps > 1) shade += keep(Array.from({ length: steps + 1 }, (_, j) => at(n, from + (to - from) * j / steps)), (x, y) => free(...inField([x, y]), wide ? 13 : 7));
  }
  const far = [[1.32, 8], [1.35, 1], [1.375, 1], [1.42, 3], [1.455, 1], [1.5, 5], [1.535, 1], [1.56, 1], [1.66, 2.4], [1.75, 1], [1.785, 1], [1.82, 1], [1.9, 5], [1.935, 1], [1.97, 1.6]],
    half = front => far.map(([r, thick]) => path(`M${r1(-R * r)} 0A${r1(R * r)} ${r1(R * r * flat)} 0 0 ${front ? 0 : 1} ${r1(R * r)} 0`, ` stroke-width="${r1(thick * k)}"${r === 1.66 ? ` stroke="${s('#101a3a')}"` : ''}`)).join('');
  return `<g transform="translate(${X} ${Y}) rotate(${tilt})" fill="none" stroke="${t('#101a3a')}">${half(0)}
      <g stroke="none"><circle r="${R}" fill="${t('#ff9a45')}"/>${bands}</g><path d="${shade}" stroke-width="${wide ? 1.5 : 1.1}" opacity=".62"/><circle r="${R}" stroke-width="${wide ? 2 : 1.4}"/>
      ${half(1)}<g class="round" style="--rx:${r1(R * 1.66)}px;--ry:${r1(R * 1.66 * flat)}px"><circle r="${wide ? 17 : 11}" fill="${s('#fff')}" stroke-width="${wide ? 5 : 3.4}"/></g></g>`;
}

// Operating Systems: many want the same second, so time is cut into slices. Every ring is one process. There is one processor, so there is one
// slice at a time that runs, and it lies where nothing hides it
function slices({ w, seed = 5, t = own, s = own }) {
  const wide = w > 1000, X = wide ? 1156 : 232, Y = wide ? 470 : 292, c = chance(seed), n = wide ? 14 : 10, step = wide ? 62 : 36, [ring, runs] = wide ? [3, 3] : [7, 4],
    C = i => i < 6 ? ['#fff', '#fff', '#ff9d8f', '#ffd0c4', '#5c0618', '#5c0618'] : ['#ff7a6c', '#5c0618', '#5c0618', '#7d0a22', '#ff5a52', '#7d0a22'];
  let out = '';
  for (let i = 1; i <= n; i++) {
    const r = i * step + (wide ? 40 : 22), parts = 5 + i, slice = 360 / parts, still = i === 4 || i === 5, d = [];          // half of these two lanes belongs to the number, and they stand
    for (let k = 0; k < parts; k++) if (c() > .3 && !(still && (k + .9) * slice > 172)) d.push([k * slice + c() * 8, (k + .72 + c() * .2) * slice, C(i)[Math.floor(c() * 6)]]);
    out += `<g${still ? '' : ' class="turns"'} style="--s:${26 + i * 9}s${i % 2 ? ';animation-direction:reverse' : ''}">${d.map(([a, b, colour], k) => path(arc(r, a, b), ` stroke="${i === ring && k === runs ? s(colour) : t(colour)}"`)).join('')}</g>`;
  }
  return `<g transform="translate(${X} ${Y})" fill="none" stroke-width="${wide ? 27 : 16}">${out}</g>`;
}

// Stochastic Processes: the same coin, thrown again and again. Every line is one game, and the number climbs along the thick one
const game = (wide, h) => ({ step: wide ? 17 : 10, up: wide ? 25 : 15, y0: h * (wide ? .8 : .62), more: 4 });
function course(wide, w, h, seed) {
  const { step, up, y0, more } = game(wide, h), c = chance(seed), n = Math.ceil(w / step) + more, way = [[-4, y0]];
  for (let i = 1; i < n; i++) way.push([i * step - 4, way[i - 1][1] + (c() < .5 ? up : -up)]);
  return way;
}
const LUCKY = [8762, 34926];                                              // of forty thousand games, those that climb most steadily
function walks({ w, h, seed = 21, t = own, s = own }) {
  const wide = w > 1000, { y0 } = game(wide, h), draw = (colour, wide_, opacity, i, throws = seed + i * 7) => path('M' + course(wide, w, h, throws).slice(0, i === 9 ? undefined : -4).map(p => P(...p)).join('L'), ` class="runs" style="--i:${i}" pathLength="100" stroke="${colour}" stroke-width="${wide_ * (wide ? 1.5 : 1)}" opacity="${opacity}"`),
    best = course(wide, w, h, LUCKY[+wide]);
  return `<g fill="none" stroke-linejoin="round">${[0, 1, 2, 3, 4, 5].map(i => draw('#fff', 2.2, .8, i)).join('')}${draw(t('#ff5b9a'), 3, .9, 7)}${draw(t('#8a3df0'), 3, .8, 8)}${draw(s('#e8005f'), 8, 1, 9, LUCKY[+wide])}</g>`
    + dot(6, y0, wide ? 13 : 8, ' fill="#fff"') + light(...best.at(-1), wide ? 120 : 84);
}

// Speech & Language: a sentence as one sees it when one records it. Every bar is one moment of a voice, and even the loudest ends below the number
function voice({ w, seed = 29, t = own, s = own }) {
  const wide = w > 1000, c = chance(seed), step = wide ? 47 : 27, Y = wide ? 508 : 326, from = wide ? 8 : 0, to = wide ? 36 : 22, C = ['#fff', '#fff', s('#ffe600'), '#fff', t('#ff8fdc'), t('#2c0a4a')];
  let out = '';
  for (let i = from; i < to; i++) {
    const now = (i - from) / (to - from), word = Math.abs(Math.sin(now * 9.6 + .5)) ** .8 * (.45 + .55 * Math.sin(now * 3 + .35)), tall = (wide ? 200 : 164) * clampTo(word * (.6 + c() * .62), .09, 1);
    out += path(`M${P(i * step + step / 2, Y - tall)}V${r1(Y + tall)}`, ` class="speaks" style="--i:${i - from};--to:${r1(.35 + c() * .5)}" stroke="${C[Math.floor(c() * C.length)]}"`);
  }
  return `<g stroke-width="${wide ? 25 : 14.5}" stroke-linecap="round" fill="none">${out}</g>`;
}

// Cloud Computing: seen from afar a cloud, seen from near machines, some of which fail every day. The lobes in front come first
function cloud({ w, seed = 12, t = own, s = own }) {
  const wide = w > 1000, c = chance(seed), k = wide ? 1.8 : 1, X = wide ? 1206 : 236, Y = wide ? 876 : 586, dx = wide ? 11.6 : 17.4, dy = wide ? 7.4 : 11,
    lobes = [[-212, -34, 46], [-122, -50, 66], [2, -54, 78], [126, -48, 66], [214, -34, 44], [-168, -112, 58], [-62, -142, 82], [84, -132, 84], [178, -98, 52], [-92, -226, 58], [18, -244, 86], [104, -224, 52]],
    tones = ['', '', '', '', ''], C = ['#fff', '#f0faff', '#d3f0ff', '#a9dfff', '#7cc9ff'].map(t);
  let odd = '', n = 0;
  for (let j = Math.floor(-340 / dy); j < 0; j++) for (let i = Math.floor(-270 / dx); i < 270 / dx; i++) {
    const x = (i + (j % 2 ? .5 : 0)) * dx, y = j * dy, lobe = lobes.find(([a, b, r]) => Math.hypot(x + dx / 2 - a, y + dy / 2 - b) < r);
    if (!lobe) continue;
    const [a, b, r] = lobe, lit = ((x + 7 - a) * -.42 + (y + 4 - b) * -.9) / r, cell = `M${P(X + x * k, Y + y * k)}h${r1((dx - 2.6) * k)}v${r1((dy - 2.4) * k)}h${r1((2.6 - dx) * k)}z`;
    if (c() < .05) odd += path(cell, ` class="blinks" style="--at:${r1(-c() * 9)}s" fill="${n++ % 3 ? t('#0a5be8') : s('#ff2e4d')}"`);
    else tones[Math.round(clampTo(1.7 - lit * 2.6 + (c() - .5) * .9, 0, 4))] += cell;
  }
  return tones.map((d, i) => path(d, ` fill="${C[i]}"`)).join('') + odd;
}

// Network Programming: packets on their lines, each with a number, and one that got lost and is sent again
const FREE_ROW = [3, 4], ROW = [44, 62];
function packets({ w, h, seed = 17, t = own, s = own, free = all }) {
  const wide = w > 1000, c = chance(seed), gap = ROW[+wide], k = wide ? 1.5 : 1;
  let out = '';
  for (let j = 0; j * gap < h + 300; j++) {
    const y = j * gap - (wide ? 60 : 20), n = Math.ceil(w / (110 * k)) + 5, on = Math.floor(c() * 4);
    let row = '';
    for (let i = 0; i < n; i++) {
      if (free !== all && j >= FREE_ROW[+wide] - 1 && j < FREE_ROW[+wide] + 5 && i > (wide ? 4 : 0)) { c(); c(); continue; }    // the lanes of the number, and one on each side
      const lost = (i + j * 3) % 11 === 5, x = i * 110 * k - 260 * k + c() * 40 * k, wide_ = (26 + c() * 46) * k;
      row += lost ? path(`M${P(x, y - 8 * k)}h${r1(wide_)}l${-9 * k} ${16 * k}h${r1(-wide_)}Z`, ' fill="none" stroke="#fff" stroke-width="2.4" stroke-dasharray="7 6"')
        : path(`M${P(x, y - 8 * k)}h${r1(wide_)}l${-9 * k} ${16 * k}h${r1(-wide_)}Z`, ` fill="${['#fff', t('#003b36'), s('#eaff5c'), '#fff'][(i + on) % 4]}"`);
    }
    out += path(`M-140 ${y}H${w + 140}`, ' stroke="#fff" stroke-width="1.3" opacity=".5"') + `<g class="flows" style="--s:${r1(9 + c() * 13)}s;--by:${[1, -1][j % 2] * 110 * k}px">${row}</g>`;
  }
  return `<g transform="rotate(-16 ${w / 2} ${h / 2})">${out}</g>`;
}

// Probability & Statistics: balls fall through pegs, left or right by chance, and all of them together make a bell
const PEGS = wide => wide ? { X: 1018, top: 148, s: 30, foot: 906 } : { X: 163, top: 92, s: 16, foot: 536 };
function bell({ w, seed = 3427, t = own, s: lit = own }) {
  const wide = w > 1000, { X, top, s, foot } = PEGS(wide), n = 10, c = chance(seed), many = 54, count = Array(n + 1).fill(0), row = s * 1.16, wall = i => X + (i - n / 2) * s * 2.05;
  let out = '', pegs = '';
  for (let j = 0; j < n; j++) for (let i = 0; i <= j; i++) pegs += dot(X + (i - j / 2) * s * 2.05, top + j * row, s * .15);
  for (let k = 0; k < many; k++) { let x = 0; for (let j = 0; j < n; j++) x += c() < .5; count[x]++; }
  count.forEach((m, i) => { for (let k = 0; k < m; k++) out += dot(wall(i), foot - (k + .5) * s * .95, s * .44, ` fill="${(i + k) % 3 ? '#fff' : t('#d3dae6')}"`); });
  // the walls between the boxes in which they end
  const walls = count.map((_, i) => `M${P(wall(i) - s * 1.025, foot)}V${r1(foot - s * 3.6)}`).join('') + `M${P(wall(n) + s * 1.025, foot)}V${r1(foot - s * 3.6)}`,
    curve = Array.from({ length: 61 }, (_, i) => { const x = (i / 60 - .5) * (n + 1); return P(X + x * s * 2.05, foot - Math.exp(-x * x / (n / 2)) * s * .95 * many * .262); }).join('L');
  return `<g fill="${t('#56637c')}">${pegs}</g>${path(walls, ` fill="none" stroke="${t('#56637c')}" stroke-width="${wide ? 1.6 : 1.1}"`)}${out}${path('M' + curve, ` class="runs" pathLength="100" fill="none" stroke="${lit('#ff3326')}" stroke-width="${wide ? 5 : 3.4}"`)}`
    + `<circle class="falls" cx="${X}" cy="${r1(top - s * .8)}" r="${r1(s * .44)}" fill="${lit('#ff3326')}" style="--s:${r1(s * 1.025)}px;--d:${r1(row)}px"/>`;
}

// Machine Learning: points, and a line that learns to go through them. It begins straight and bends a little more each time
function fit({ w, h, seed = 11, t: tone = own, s = own }) {
  const wide = w > 1000, c = chance(seed), k = wide ? 1.7 : 1, truth = t => h * (.58 - .2 * Math.sin(t * 5.4 + .4) - .08 * Math.sin(t * 11));
  const line = q => 'M' + Array.from({ length: 61 }, (_, i) => { const t = i / 60; return P(t * w, h * .58 + (truth(t) - h * .58) * q + (1 - q) * (t - .5) * -h * .44); }).join('L'),
    whole = 'M' + Array.from({ length: 81 }, (_, i) => { const t = -.2 + i / 80 * 1.4; return P(t * w, truth(t)); }).join('L');
  const many = wide ? 46 : 30, pts = Array.from({ length: many }, (_, i) => { const t = (i + .5) / many + (c() - .5) * .03; return [t * w, truth(t) + (c() - .5) * h * .13]; });
  return `<g fill="none" stroke="${tone('#5b16d6')}">${[0, .2, .42, .64, .82].map((q, i) => path(line(q), ` stroke-width="${2.2 * k}" opacity="${r1(.25 + i * .1)}"`)).join('')}${path(whole, ` class="runs" pathLength="100" stroke="${s('#5b16d6')}" stroke-width="${8 * k}"`)}</g>`
    + pts.map(([x, y], i) => path(`M${P(x, y)}V${r1(truth(x / w))}`, ` stroke="${tone('#17330a')}" stroke-width="${1.4 * k}" opacity=".6"`) + dot(x, y, 6.4 * k, ` fill="${i % 6 === 2 ? tone('#ff3d8b') : '#fff'}" stroke="${tone('#17330a')}" stroke-width="${2 * k}"`)).join('');
}

// Computer Systems: everything in a machine is one of two things. Read column by column, the lit ones are letters: ZYTEA
function bits({ w, h, seed = 9, t = own, s: spark = own, free = all }) {
  const wide = w > 1000, s = wide ? 40 : 28.6, c = chance(seed), word = [...'ZYTEA'].map(l => l.charCodeAt(0).toString(2).padStart(8, '0')).join('');
  let ones = '', zeros = '';
  for (let i = 0; i * s < w + s; i++) for (let j = 0; j * s < h + s; j++) {
    const x = i * s + s / 2, y = j * s + s / 2, one = word[(i * 8 + j) % 40] === '1', lit = one && c() < .16;
    if (!free(x, y, s * .44)) continue;
    if (one) ones += path(`M${P(x + s * .13, y - s * .33)}L${P(x - s * .13, y + s * .33)}`, ` stroke="${lit ? spark('#f4ff5e') : '#fff'}"${lit ? ` class="blinks" style="--at:${r1(-c() * 9)}s"` : ''}`);
    else zeros += `<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(s * .2)}" ry="${r1(s * .3)}" transform="rotate(14 ${r1(x)} ${r1(y)})"/>`;
  }
  return `<g stroke-width="${wide ? 6.4 : 4.6}">${ones}</g><g fill="none" stroke="${t('#004f5c')}" stroke-width="${wide ? 3 : 2.2}" opacity=".55">${zeros}</g>`;
}

// Data Structures: a tree that keeps itself in balance, so that nothing in it is ever far away. It hangs round an upright axis like a cage of
// threads: every storey is a ring with twice as many knots on it as on the one above, and from each of them two threads go down to the next
function balance({ w, t = own, s: lit = own }) {
  const wide = w > 1000, X = wide ? 1124 : 230, Y = wide ? 142 : 84, R = wide ? 336 : 178, H = wide ? 402 : 278, N = 5, k = wide ? 1.6 : 1, flat = .3, first = .052,
    // u says how far down, in storeys, and a how far round, from 0 to 1, where 0 is in front of us
    at = (u, a, more = 0) => { const down = (u / N) ** 1.15, r = R * Math.sin(down * TAU / 4); return [X + r * Math.sin(a * TAU), Y + H * down + r * flat * Math.cos(a * TAU) + more]; }, knot = (d, i) => (i + .5) / 2 ** d + first, near = a => Math.cos(a * TAU) > 0,
    thread = (d, i, j) => Array.from({ length: 9 }, (_, n) => { const q = n / 8; return at(d + q, knot(d, i) + (knot(d + 1, j) - knot(d, i)) * q * q * (3 - 2 * q)); }), line = all => 'M' + all.map(p => P(...p)).join('L'),
    half = (u, front, more = 0) => { const [x0, y] = at(u, .75, more), [x1] = at(u, .25), r = (x1 - x0) / 2; return `M${P(x0, y)}A${r1(r)} ${r1(r * flat)} 0 0 ${front ? 0 : 1} ${P(x1, y)}`; };
  const sides = [false, true].map(front => {
    let threads = '', knots = '';
    for (let d = 0; d < N; d++) for (let i = 0; i < 2 ** d; i++) for (const j of [2 * i, 2 * i + 1]) if (near(knot(d + 1, j)) === front) threads += line(thread(d, i, j));
    for (let d = 1; d <= N; d++) for (let i = 0; i < 2 ** d; i++) if (near(knot(d, i)) === front) knots += dot(...at(d, knot(d, i)), [0, 10.5, 8, 6, 4.4, 3.2][d] * k, d < N ? ` class="nods" style="--i:${d * 3 + i % 5}"` : ' fill="#fff" stroke="none"');
    const rim = half(N, front), rings = [1, 2, 3, 4].map(u => half(u, front)).join('');
    return `<g opacity="${front ? 1 : .5}">` + path(rings, ` stroke-width="${.8 * k}" opacity=".7"`) + path(threads, ` stroke-width="${1.1 * k}"`)
      + path(rim, ` stroke-width="${7 * k}"`) + path(rim, ` stroke="${t('#231a86')}" stroke-width="${5 * k}" pathLength="47" stroke-dasharray="1 1"`) + `<g fill="${t('#4644d8')}" stroke-width="${1.5 * k}">${knots}</g></g>`;
  });
  // the way down to one of the thirty-two at the foot, five steps
  const way = [0, 0, 0, 1, 1, 3], route = way.slice(1).flatMap((j, d) => thread(d, way[d], j));
  const skirt = `${line(Array.from({ length: 21 }, (_, n) => at(N - n / 4, .75)))}L${Array.from({ length: 21 }, (_, n) => P(...at(n / 4, .25))).join('L')}A${R} ${r1(R * flat)} 0 0 1 ${P(...at(N, .75))}`;
  return path(skirt, ' fill="#fff" opacity=".07"') + `<g fill="none" stroke="#fff">${sides[0]}${sides[1]}${dot(X, Y, 14 * k, ` fill="${t('#4644d8')}" stroke-width="${1.8 * k}"`)}</g>`
    + path(line(route), ` class="runs" pathLength="100" fill="none" stroke="${lit('#ffe94a')}" stroke-width="${2.6 * k}" stroke-linejoin="round" stroke-linecap="round"`) + light(...route.at(-1), wide ? 120 : 70);
}

export const ART = { network, rings, slices, walks, voice, cloud, packets, bell, fit, bits, balance, ...SPARE };

/* ---------- the number of the course, four digits of the signature. Each picture has its own place for it: every digit gets
   [x, y, size, angle], for the field that is upright and for the one that lies */
const next = d => d === '1' ? 3.3 : 6.6,
  // side by side on a line, which may rise or fall
  along = (ds, x, y, k, turn = 0) => { let o = 0; return ds.map((d, i) => { if (i) o += next(d); return [x + o * k * Math.cos(turn * RAD), y + o * k * Math.sin(turn * RAD), k, turn]; }); },
  broad = ds => ds.reduce((n, d, i) => n + (i ? next(d) : 8), 0),
  // two over two. The lower row goes on in the slant of the letters
  block = (ds, x, y, k, gap, slant = 0) => ds.map((d, i) => [x + (i % 2) * next(d) * k - (i > 1 ? slant : 0), y + (i > 1 ? (4 + gap) * k : 0), k, 0]),
  at = ([x, y, k, a]) => `translate(${P(x, y)})${a ? ` rotate(${r1(a)})` : ''} scale(${r1(k)})`;
const LAY = {
  // across the planet, along its rings
  rings: (ds, wide) => { const k = wide ? 22.5 : 12.3, [X, Y] = wide ? [1130, 470] : [262, 262], t = -21 * RAD, l = broad(ds) * k / 2, up = wide ? 214 : 118; return along(ds, X - l * Math.cos(t) + up * Math.sin(t), Y - l * Math.sin(t) - up * Math.cos(t), k, -21); },
  // round the wheel, in the lane that is left free for it
  slices: (ds, wide) => { const k = wide ? 21 : 12, r = wide ? 319 : 184, [X, Y] = wide ? [1156, 470] : [232, 292]; return ds.map((d, i) => { const a = (i - 1.5) * (wide ? 35 : 34) + (d === '1' ? -6 : 0), b = (a - 90) * RAD, R = r + 2 * k; return [X + R * Math.cos(b) - 4 * k * Math.cos(a * RAD), Y + R * Math.sin(b) - 4 * k * Math.sin(a * RAD), k, a]; }); },
  // step by step up the curve
  walks: (ds, wide) => { const k = wide ? 22.6 : 11.4, x0 = wide ? 722 : 28, by = wide ? 218 : 106, way = course(wide, wide ? 1600 : 460, wide ? 860 : 640, LUCKY[+wide]);
    return ds.map((d, i) => { const x = x0 + i * by, top = Math.min(...way.filter(p => p[0] > x - 6 && p[0] < x + 8.6 * k).map(p => p[1])); return [x, top - 4 * k - (wide ? 34 : 19), k, 0]; }); },
  // louder and louder
  voice: (ds, wide) => { const g = wide ? 1.72 : .9, K = [8.6, 12.6, 17.4, 23.4].map(k => k * g), foot = wide ? 266 : 124; let x = wide ? 752 : 28; return ds.map((d, i) => { if (i) x += next(d) * (K[i - 1] * .62 + K[i] * .38); return [x, foot - 4 * K[i], K[i], 0]; }); },
  // in the clear sky above the cloud
  cloud: (ds, wide) => along(ds, wide ? 716 : 33, wide ? 104 : 118, wide ? 33 : 14.4),
  // under way on their lines
  packets: (ds, wide) => { const k = wide ? 23.4 : 12.4, x0 = wide ? 764 : 52, by = wide ? 198 : 98; return ds.map((d, i) => { const [x, y] = [x0 + i * by - (d === '1' ? 3 * k : 0), (FREE_ROW[+wide] + i) * ROW[+wide] - (wide ? 60 : 20) - 2 * k], a = -16 * RAD, [X, Y] = wide ? [800, 430] : [230, 320]; return [X + (x - X) * Math.cos(a) - (y - Y) * Math.sin(a), Y + (x - X) * Math.sin(a) + (y - Y) * Math.cos(a), k, -16]; }); },
  // from step to step down the slope of the pegs, as a ball falls
  bell: (ds, wide) => { const { X } = PEGS(wide), [k, x, y, by] = wide ? [22.5, X + 71, 84, 100] : [13, X + 26, 40, 58]; return ds.map((d, i) => [x + i * by * .884, y + i * by, k, 0]); },
  bits: (ds, wide) => wide ? block(ds, 764, 98, 52, 1.4) : block(ds, 34, 50, 26.4, 1.5),
  // where the curve leaves room
  fit: (ds, wide) => wide ? block(ds, 1096, 92, 28, 1.5, 28 * 5.5 * .75) : block(ds, 238, 32, 14, 1.5, 14 * 5.5 * .75),
  // half on this side of the root, half on the other
  balance: (ds, wide) => { const k = wide ? 20.5 : 10.4, [X, Y] = wide ? [1120, 142] : [230, 84], off = wide ? 96 : 49; return ds.map((d, i) => [i < 2 ? X - off - (14.6 - (i ? next(d) : 0)) * k : X + off + (i - 2) * next(d) * k, Y - 2 * k, k, 0]); }
};
const HEAVY = { bell: .3, bits: 1.05, voice: .5, rings: .5 };
const placesOf = (art, digits, wide) => (LAY[art] || ((ds, wide) => wide ? along(ds, 1544 - broad(ds) * 33, 134, 33) : along(ds, 33, 33, 14.4)))([...digits], wide), heavy = art => HEAVY[art] || .44;
/* the number as an SVG of the same field as the picture. art: which picture, wide: the field that lies */
export function numbered(art, digits, wide) {
  const places = placesOf(art, digits, wide);
  return `<svg class="no${wide ? ' is-wide' : ''}" viewBox="0 0 ${wide ? '1600 860' : '460 640'}" aria-hidden="true">${[...digits].map((d, i) => `<path transform="${at(places[i])}" d="${digit(d, heavy(art))}"/>`).join('')}</svg>`;
}
// what a picture asks before it draws something, see above: free(x, y, r)
export function freeOf(art, digits, wide) {
  const strokes = placesOf(art, digits, wide).flatMap(([x, y, k, a], i) => digit(digits[i], heavy(art)).split('Z').filter(Boolean).map(d => {
    const c = Math.cos(a * RAD) * k, s = Math.sin(a * RAD) * k, points = d.slice(1).split('L').map(q => { const [u, v] = q.split(' ').map(Number); return [x + u * c - v * s, y + u * s + v * c]; }),
      X = points.map(p => p[0]), Y = points.map(p => p[1]);
    return { points, box: [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)] };
  }));
  return (x, y, r) => !strokes.some(({ points, box: [a, b, c, d] }) => {
    if (x < a - r || x > c + r || y < b - r || y > d + r) return false;
    let inside = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [x1, y1] = points[i], [x2, y2] = points[j], u = x2 - x1, v = y2 - y1, t = clampTo(((x - x1) * u + (y - y1) * v) / (u * u + v * v || 1), 0, 1);
      if (Math.hypot(x - x1 - u * t, y - y1 - v * t) < r) return true;
      if ((y1 > y) !== (y2 > y) && x < x1 + (y - y1) / v * u) inside = !inside;
    }
    return inside;
  });
}
