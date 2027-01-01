/* The back of each record: the one large thing on it, on which the list of topics hangs. The picture on the cover decides which it is, so a
   repo that is new has one at once. The pen is that of the chapters (tools/pen.mjs), only that here it draws at night: the lines are light,
   and what the light falls on glows. The sheet is as wide as the window, 1600 units, and its y begins where this part of the page begins. It
   reaches up into the dusk above, where its lines come out as stars do, and down into the dawn, where they go. n: how many topics there are,
   text: what the repo is, in a sentence. The last sheet but one keeps it, letter by letter.

     h            how high this part of the page is       up, down   how far the sheet reaches beyond it
     text         [x, y, how wide] of the words
     list         [x, y, how wide] of the topics. If they hang on the thing, only y counts: every one of them has a row of its own, PITCH high
     hang         says for the middle of a row, y, where on the thing its mark is, and where its words begin: [x, x]. If that lies to the left of
                  the mark, they end there. Without it the topics stand in two columns
     flank        its outline beside the words, from the top to the bottom, as [x, y]: the words run round it
     view         [x, y, wide, high]: what a small window shows of the sheet
     svg, over    the drawing, and what is loud in it       say   what one sees */
import { light } from '../site/js/light.js';
import { digit } from '../site/js/type.js';
import { RAD, TAU, across, along, camera, chance, cross, dot, dots, far, globe, hoop, ink, ladder, many, mix, patch, plus, rings as circles, shade, slant, steps, ticks, truss, unit, way } from './pen.mjs';

const { abs, acos, asin, cos, ceil, exp, floor, hypot, log, max, min, PI, round, sin, sqrt } = Math, r1 = v => Math.round(v * 10) / 10;
export const PITCH = 52;
// where the words begin that hang on the thread in the margin
const TEXT = 124;
const rows = (n, y = 96) => many(n, i => y + (i + .5) * PITCH);
// light that falls on something round from one side, as a gradient over a circle: [x, y, r], and where the light comes from
const lit = (id, [x, y, r], [dx, dy], much = .85, from = .72) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${r1(x - dx * r)}" cy="${r1(y - dy * r)}" r="${r1(r * (1 + hypot(dx, dy)))}"><stop offset="${from}" stop-color="#fff" stop-opacity="0"/><stop offset="${r1((from + 1) * 50) / 100}" stop-color="#fff" stop-opacity="${r1(much * 3.2) / 10}"/><stop offset="1" stop-color="#fff" stop-opacity="${much}"/></radialGradient>`;

// ---------- Science Fiction
/* A planet with rings, seen from above its north. The rings are as broad, and as far from it, as those of Saturn, and round the pole runs the
   same hexagon */
function rings(n) {
  const top = 206, C = [176, top + max(364, n * PITCH / 2)], R = 270, turn = -74, see = slant({ turn: 0, tilt: 26.7, size: 1, mid: [0, 0] }), ball = globe(see, [0, 0, 0], R), flat = sin(26.7 * RAD), c = chance(4),
    ring = (r, a, b) => way(steps(a, b, 60).map(t => [r * R * cos(t), r * R * flat * sin(t)])), at = (t, r) => [r * R * cos(t), r * R * flat * sin(t)];
  // the front half lies before the ball, the other behind it
  const B = [1.527, 1.951], A = [2.027, 2.27], bands = (a, b) => ink('pane', patch(at, a, b, ...B, 60) + patch(at, a, b, 1.239, 1.5, 60)) + ink('pane thin', patch(at, a, b, ...A, 60))
    + ink('hair mist', many(9, i => ring(mix(1.239, 1.51, i / 8), a, b)).join('')) + ink('hair', many(17, i => ring(mix(...B, (i / 16) ** .8), a, b)).join('')) + ink('hair mist', many(9, i => ring(mix(...A, i / 8), a, b)).join('')) + ink('fine', [B[0], B[1], A[0], A[1]].map(r => ring(r, a, b)).join('')) + ink('hair', ring(2.326, a, b));
  const night = steps(-80, 80, 54).map(a => ball.line(t => [a * RAD, mix(-3.05, -1.1 - .5 * c(), t)], 30)).join('');
  const turned = (x, y) => [C[0] + x * cos(turn * RAD) - y * sin(turn * RAD), C[1] + x * sin(turn * RAD) + y * cos(turn * RAD)];
  // where the outermost ring passes the middle of a row
  const front = steps(.05, PI - .05, 400).map(t => turned(...at(t, 2.326))), hang = y => { const [x] = front.reduce((p, q) => abs(q[1] - y) < abs(p[1] - y) ? q : p); return [x, x + 62]; };
    return { h: top + n * PITCH + 90, up: 160, down: 170, text: [1096, 140, 444], list: [0, top, 0], hang, view: [0, 200, 600, 400], say: 'A planet with rings as broad as those of Saturn. The topics stand along the outermost ring.',
    svg: `<defs>${lit('limb', [0, 0, R], [.55, -.28], .8, .74)}</defs><g transform="translate(${C}) rotate(${turn})">` + bands(-PI, 0) + ink('body', way(ball.edge, true)) + `<circle r="${R}" fill="url(#limb)"/>`
      + ink('hair mist', steps(-75, 75, 20).map(a => ball.line(t => [a * RAD, t * TAU], 60)).join('')) + ink('hair', night) + ink('fine', ball.line(t => { const k = t * 6 % 1, a = 60 * (k - .5) * RAD; return [PI / 2 - 13 * RAD / cos(a) * cos(30 * RAD), floor(t * 6) * PI / 3 + a]; }, 72)) + ink('line', way(ball.edge, true))
      + bands(0, PI) + ladder((u, v) => at(u, mix(2.326, 2.37, v)), steps(0, PI, 84), 0, 1, { n: 1, edge: 'fine' }) + ink('hair', ticks(at, steps(0, PI, 420), 2.326, 2.31)) + '</g>',
    over: '' };
}

// ---------- Data Structures
/* A chain, link in link: the first structure in the notes, where everything knows only the next */
function balance(n) {
  const step = PITCH / .6, top = 196, r = 12, wide = 28, half = (step + 2 * r - 2 * wide) / 2, d = unit([.8, 0, -.6]), a = [.6, 0, .8], b = [0, -1, 0], see = slant({ turn: 0, tilt: 0, size: 1, mid: [0, 0] }), y0 = top + PITCH / 2, x0 = 392;
  // the middle line of half a link: which of its two sides it is, and how it lies
  const link = (i, near) => {
    const lean = (i % 2 ? 45 : -45) * RAD, e = plus([0, 0, 0], [sin(lean) * (near ? 1 : -1), a], [cos(lean) * (near ? 1 : -1), b]), m = [x0 + i * step * .8, 0, -(y0 + i * PITCH)];
    const line = [...steps(-90, 0, 7).map(t => [-half + wide * sin(t * RAD), wide * cos(t * RAD)]), ...steps(0, 90, 7).map(t => [half + wide * sin(t * RAD), wide * cos(t * RAD)])];
    const P = line.map(([u, v]) => see(plus(m, [u, d], [v, e]))), N = P.map((p, k) => { const q = P[min(k + 1, P.length - 1)], o = P[max(0, k - 1)], l = hypot(q[0] - o[0], q[1] - o[1]) || 1; return [-(q[1] - o[1]) / l, (q[0] - o[0]) / l]; });
    const at = (u, v) => { const k = u * (P.length - 1), j = min(P.length - 2, floor(k)), t = k - j; return [0, 1].map(q => mix(P[j][q], P[j + 1][q], t) + mix(N[j][q], N[j + 1][q], t) * r * v); };
    const up = N[7][1] < 0 ? 1 : -1;
    return ink('body', patch(at, 0, 1, -1, 1, 15)) + ink('pane', patch(at, 0, 1, up * .1, up, 15)) + ink('hair', shade(at, steps(.02, .98, 26), -up, -up * .2, { loose: .7, seed: i + 50 })) + ink('line', along(at, -1, 0, 1, 15) + along(at, 1, 0, 1, 15));
  };
  const all = many(ceil(1700 / (step * .8)), i => i - 7);
  return { h: top + n * PITCH + 210, up: 260, down: 60, text: [1084, 24, 476], list: [0, top, 0], hang: y => { const x = x0 + (y - y0) / .75; return [x - 34, x - 74]; }, view: [366, 170, 640, 500], say: 'A chain that runs from the upper left to the lower right. On every link hangs one topic.',
    svg: far(.62, all.map(i => link(i, false)).join('')) + all.map(i => link(i, true)).join(''), over: '' };
}

// ---------- Algorithms
/* A dome of rods: every joint is a town, and the light rod is the shortest way over it from one of them to another */
function network(n) {
  const R = 540, C = [1640, 96 + max(14, n) * PITCH / 2], see = slant({ turn: 12, tilt: 24, size: R, mid: C }), F = 5, sun = unit([-.62, -.35, .7]), g = (1 + sqrt(5)) / 2;
  const V = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(unit), sides = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  const P = [], known = new Map(), id = v => { const k = v.map(x => (x + 1e-9).toFixed(4)).join(); if (!known.has(k)) { known.set(k, P.length); P.push(v); } return known.get(k); }, rods = new Map(), panes = [];
  const rod = (a, b) => rods.set(min(a, b) + '-' + max(a, b), [a, b]);
  for (const s of sides) {
    const [a, b, c] = s.map(i => V[i]), at = (i, j) => id(unit(a.map((v, k) => (v * (F - i - j) + b[k] * i + c[k] * j) / F)));
    for (let i = 0; i < F; i++) for (let j = 0; i + j < F; j++) { const t = [at(i, j), at(i + 1, j), at(i, j + 1)]; rod(t[0], t[1]); rod(t[1], t[2]); rod(t[0], t[2]); panes.push(t); if (i + j < F - 1) panes.push([t[1], t[2], at(i + 1, j + 1)]); }
  }
  const eye = see.from(), faces = p => dot(p, eye), lightOn = p => dot(p, sun), mid = (...all) => unit(all.reduce((s, p) => s.map((v, i) => v + p[i]), [0, 0, 0]));
  const bar = ([a, b]) => { const p = P[a], q = P[b], s = unit(cross(q.map((v, i) => v - p[i]), p)), k = .0065; return way([see(plus(p, [k, s])), see(plus(q, [k, s]))]) + way([see(plus(p, [-k, s])), see(plus(q, [-k, s]))]); };
  const front = [...rods.values()].filter(([a, b]) => faces(mid(P[a], P[b])) > .02), back = [...rods.values()].filter(([a, b]) => faces(mid(P[a], P[b])) <= .02), bright = front.filter(([a, b]) => lightOn(mid(P[a], P[b])) > .34), dim = front.filter(([a, b]) => lightOn(mid(P[a], P[b])) <= .34);
  const pane = (from, to) => panes.map(t => t.map(i => P[i])).filter(t => { const m = mid(...t), l = lightOn(m); return faces(m) > .03 && l > from && l <= to; }).map(t => way(t.map(see), true)).join('');
  // the shortest way, by Dijkstra's rule
  const near = P.map(() => []), far_ = (a, b) => acos(min(1, dot(P[a], P[b]))), closest = v => P.reduce((best, p, i) => dot(p, v) > dot(P[best], v) ? i : best, 0);
  for (const [a, b] of rods.values()) { near[a].push(b); near[b].push(a); }
  const start = closest(unit([-.72, -.62, -.34])), goal = closest(unit([-.1, .42, .9])), best = P.map(() => Infinity), by = [], open = new Set([start]);
  best[start] = 0;
  while (open.size) { const a = [...open].reduce((p, q) => best[q] < best[p] ? q : p); open.delete(a); for (const b of near[a]) if (best[a] + far_(a, b) < best[b] - 1e-9) { best[b] = best[a] + far_(a, b); by[b] = a; open.add(b); } }
  const road = [goal]; while (road[0] !== start) road.unshift(by[road[0]]);
  const joints = P.filter(p => faces(p) > .05), hang = y => { const x = C[0] - sqrt(max(0, R * R - (y - C[1]) ** 2)); return [x - 6, x - 58]; };
  return { h: 96 + n * PITCH + 90, up: 260, down: 100, text: [TEXT, 84, 480], list: [0, 96, 0], hang, view: [1080, -60, 520, 390], say: 'A dome of rods. The shortest way over it, from joint to joint, is lit.',
    svg: far(.34, ink('hair', back.map(([a, b]) => way([see(P[a]), see(P[b])])).join(''))) + ink('pane thin', pane(.5, .72)) + ink('pane', pane(.72, .9)) + ink('pane full', pane(.9, 1.1)) + ink('hair mist', dim.map(bar).join('')) + ink('fine', bright.map(bar).join('')) + ink('body fine', joints.map(p => hoop(see, p, p, .024)).join('')) + ink('line', `M${C[0] - R} ${C[1]}a${R} ${R} 0 1 1 ${2 * R} 0a${R} ${R} 0 1 1 ${-2 * R} 0z`),
    over: ink('loud edge', way(road.map(i => see(P[i])))) + light(...see(P[start]), 62) + light(...see(P[goal]), 110) };
}


// ---------- Operating Systems
/* A disk that turns, with the arm that reads it. As many of its tracks are drawn stronger as there are topics */
function slices(n) {
  const R = 900, C = [985, 856], tilt = 16, see = slant({ turn: 0, tilt, size: R, mid: C }), at = (a, r, z = 0) => see([r * cos(a * RAD), r * sin(a * RAD), z]), on = (a, r) => at(a, r), hub = .2, inner = .31, ring = (r, z = 0) => hoop(see, [0, 0, z], [0, 0, 1], r);
  const plate = z => ink('body fine', ring(1, z)) + ink('hair mist', many(4, i => ring(.985 - i * .012, z)).join('')), edge = z => ladder((a, v) => at(a, 1, z - v * .017), steps(180, 360, 90), 0, 1, { edge: 'fine' });
  // it shines like every disk, in two fans that lie across from each other
  const fan = (a, b, seed) => ink('pane thin', patch(on, a - 5, b + 5, inner, .975, 12)) + ink('pane', patch(on, mix(a, b, .28), mix(a, b, .74), inner, .975, 8)) + ink('hair', shade(on, steps(a, b, 150), inner, .975, { loose: .82, seed }) + shade(on, steps(a, b, 90), .975, inner, { loose: .9, seed: seed + 1 }));
  const pivot = [1.02, -.34, .05], head = [.66 * cos(-52 * RAD), .66 * sin(-52 * RAD), .02], arc = steps(-52, -168, 80).map(a => at(a, .66, .004)), way2 = unit(cross([head[0] - pivot[0], head[1] - pivot[1], 0], [0, 0, 1]));
  const beam = (t, v) => see(plus(pivot.map((p, i) => mix(p, head[i], t)), [v * mix(.105, .014, t), way2])), holes = [[.12, .3], [.36, .52], [.57, .7]].map(([a, b]) => way([beam(a, -.52), beam(b, -.5), beam(b, .5), beam(a, .52)], true)).join('');
  return { h: 1076, up: 200, down: 150, text: [TEXT, 84, 520], list: [700, 92, 844], view: [560, 606, 900, 520], say: 'A disk with its arm. The head has just read a piece of one track.',
    svg: far(.5, plate(-.11) + edge(-.11)) + far(.75, plate(-.055) + edge(-.055)) + plate(0) + ink('hair mist', many(64, i => ring(mix(inner, .965, i / 63))).join('')) + ink('fine', many(n, i => ring(mix(.95, inner + .02, i / max(1, n - 1)))).join('')) + ink('hair mist', many(60, i => way(steps(inner, .965, 10).map(r => at(i * 6 + (r - inner) * 26, r)))).join(''))
      + fan(96, 138, 4) + fan(276, 318, 7) + edge(0) + ink('line', ring(1)) + ink('body line', ring(hub + .055)) + ink('hair', many(5, i => ring(hub + .01 + i * .01)).join('')) + ink('pane line', ring(hub, .03)) + ink('body fine', many(6, i => hoop(see, [hub * .68 * cos(i * 60 * RAD), hub * .68 * sin(i * 60 * RAD), .03], [0, 0, 1], .024)).join('')) + ink('fine', ring(hub * .34, .03) + ring(hub * .3, .03))
      + ink('dark', way([beam(-.02, -1), beam(1, -1), beam(1, 1), beam(-.02, 1)].map(([x, y]) => [x + 4, y + 20]), true), 'fill-opacity=".12"') + ink('body', way([beam(-.3, -1.5), beam(0, -1.3), beam(1, -1), beam(1, 1), beam(0, 1.3), beam(-.3, 1.5)], true)) + ink('pane', way([beam(-.3, -1.5), beam(0, -1.3), beam(1, -1), beam(1, 1), beam(0, 1.3), beam(-.3, 1.5)], true) + holes, 'fill-rule="evenodd"') + ink('line', way([beam(-.3, -1.5), beam(0, -1.3), beam(1, -1), beam(1, 1), beam(0, 1.3), beam(-.3, 1.5)])) + ink('fine', holes)
      + ink('body line', hoop(see, pivot, [0, 0, 1], .085)) + ink('pane fine', hoop(see, plus(pivot, [.02, [0, 0, 1]]), [0, 0, 1], .06)) + ink('hair', many(5, i => hoop(see, plus(pivot, [.02, [0, 0, 1]]), [0, 0, 1], .05 - i * .008)).join('')),
    over: ink('loud edge', way(arc)) + light(...at(-52, .66, .01), 92) };
}

// ---------- Stochastic Processes
/* A roulette wheel, with its 37 numbers in their true order. The ball has just left the rim and falls into one of them */
const WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
function walks(n) {
  const R = 600, C = [34, 364], tilt = 50, see = slant({ turn: 0, tilt, size: R, mid: C }), at = (a, r, z = 0) => see([r * cos(a), r * sin(a), z]), ring = (r, z = 0) => hoop(see, [0, 0, z], [0, 0, 1], r), k = TAU / 37, off = -.6, falls = 25;
  const seat = (r, z) => (u, v) => at(off - u * k, mix(r[0], r[1], v), mix(z[0], z[1], v)), number = seat([.655, .56], [-.05, -.055]), pocket = seat([.56, .455], [-.055, -.11]), bowl = (u, v) => at(u, mix(1, .87, v), mix(.02, .035, v)), slope = (u, v) => at(u, mix(.84, .665, v), mix(0, -.05, v));
  const fields = (at, of) => many(37, i => i).filter(of).map(i => patch(at, i - .5, i + .5, 0, 1, 3)).join(''), white = i => i && i % 2, black = i => i && !(i % 2);
  // the number of a field, in the digits of the signature: it stands upright for somebody who looks at it from outside
  const figures = many(37, i => { const ds = [...String(WHEEL[i])], w = ds.length * 5.6; return ds.map((d, j) => written(d, (x, y) => number(i + (x + j * 5.6 - w / 2 + .1) * .055, .13 + y * .175))).join(''); });
  const path = steps(0, 1, 90).map(t => { const a = off - falls * k - 3.7 + 3.7 * t, r = t < .62 ? .855 : mix(.855, .5, ((t - .62) / .38) ** 1.4), z = t < .62 ? .02 : mix(.02, -.09, ((t - .62) / .38) ** 1.4) + .05 * abs(sin((t - .62) * 24)) * (1 - t) * 2; return at(a, r, z); });
  const hang = y => { const x = C[0] + R * sqrt(max(0, 1 - ((y - C[1]) / (R * sin(tilt * RAD))) ** 2)); return [x, x + 58]; };
  return { h: 96 + n * PITCH + 90, up: 200, down: 0, text: [1122, 84, 422], list: [0, 96, 0], hang, view: [0, -112, 700, 570], say: 'A roulette wheel with its 37 numbers. The ball leaves the rim and falls into one of them.',
    svg: ink('body line', ring(1)) + ink('hair', shade(bowl, steps(0, TAU, 460), 0, 1, { loose: .5, seed: 3 })) + ink('pane', patch(bowl, 1.7, 3.1, 0, 1, 40)) + ink('pane thin', patch(bowl, .9, 3.6, 0, 1, 40)) + ink('body fine', ring(.87, .035)) + ink('hair mist', many(6, i => ring(.862 - i * .004)).join('')) + ink('fine', ring(.84))
      + ink('hair mist', shade(slope, steps(0, TAU, 220), 1, 0, { loose: .7, seed: 9 })) + ink('pane thin', patch(slope, 3.8, 5.6, 0, 1, 40)) + ink('pane fine', many(8, i => { const a = i * TAU / 8 + .2, r = .765; return i % 2 ? way([at(a, r + .034), at(a + .012, r), at(a, r - .034), at(a - .012, r)], true) : way([at(a - .042, r), at(a, r + .013), at(a + .042, r), at(a, r - .013)], true); }).join(''))
      + ink('body line', ring(.665, -.045)) + ink('tone', fields(number, white)) + ink('dark', fields(number, black)) + ink('glow', fields(number, i => !i)) + ink('fine', ring(.655, -.05) + ring(.56, -.055)) + ink('hair', ticks(number, many(37, i => i + .5), 0, 1))
      + ink('dark', many(37, i => i).filter(i => i % 2 || !i).map(i => figures[i]).join('')) + ink('body', many(37, i => i).filter(black).map(i => figures[i]).join(''))
      + ink('pane thin', fields(pocket, white)) + ink('line', ticks(pocket, many(37, i => i + .5), 0, 1)) + ink('fine', ring(.455, -.11))
      + ink('body fine', ring(.44, -.075)) + ink('hair', shade((u, v) => at(u, mix(.44, .12, v), mix(-.075, .02, v)), steps(0, TAU, 170), 0, 1, { loose: .75, seed: 5 })) + ink('pane', patch((u, v) => at(u, mix(.44, .1, v), mix(-.075, .02, v)), 1.9, 3, 0, 1, 20)) + ink('fine', ring(.3, -.03) + ring(.12, .02))
      + many(4, i => { const a = i * TAU / 4 + .5, e = [.2 * cos(a), .2 * sin(a), .13]; return truss(see, [0, 0, .12], e, .03, .018, 6) + ink('body line', hoop(see, e, [cos(a), sin(a), 0], .03)); }).join('') + ink('body line', hoop(see, [0, 0, .15], [0, 0, 1], .05)) + ink('pane fine', hoop(see, [0, 0, .17], [0, 0, 1], .036)),
    over: ink('loud line', way(path)) + light(...path.at(-1), 76) };
}
// a digit of the signature on a surface: put(x, y) says where a place of it lies. It is 8 broad and 4 high
const written = (d, put) => digit(d, .62).split('Z').filter(Boolean).map(p => way(p.slice(1).split('L').map(q => put(...q.split(' ').map(Number))), true)).join('');

// ---------- Speech & Language
/* A tower with a winding way, as the one of Babel, but wound up as the snail in the ear: where that hears high tones it is broad, where low
   ones, narrow. The way is a keyboard of ten octaves, from 20 hertz at the top to 20,000 at the foot. The three keys that shine are those
   next to 500, 1500 and 2500 hertz */
function voice(n) {
  const see = camera({ eye: [0, -2300, 1500], at: [0, 0, 330], long: 2560, mid: [832, 530] }), turns = 3.2, keys = 120, H = 800, start = -167 * RAD;
  // q counts the turns from the top. The way reaches from the foot of the wall above it to the edge of the wall below
  const R = q => q < 0 ? 24 : 24 + 60 * q + 7 * q * q, Z = q => H * min(1, max(0, 1 - q / turns)) ** 1.12, spot = (q, r, z) => see([r * cos(start + q * TAU), r * sin(start + q * TAU), z]), way_ = (q, v) => spot(q, mix(R(q), R(q - 1), v), Z(q)), wall = (q, v) => spot(q, R(q), mix(Z(q), q + 1 < turns ? Z(q + 1) : 0, v)), side = q => sin(start + q * TAU) < .22;
  // the part before the first turn is the mast in the middle: only a wall, and no way
  const parts = [], N = 840, q = i => -1 + i / N * (turns + 1);
  for (let i = 0, from = 0; i < N; i++) if (i === N - 1 || side(q(i)) !== side(q(i + 1)) || q(i) < 0 && q(i + 1) >= 0) { parts.push([q(from), q(i + 1), side(q(i))]); from = i + 1; }
  // which of the twelve keys in an octave are black. The first one, at the top, is an E, a little above 20 hertz. The way begins on that side from
  // which all three keys that shine can be seen
  const at = i => i / keys * turns, black = i => [1, 3, 6, 8, 10].includes((i + 4) % 12), hertz = i => 20.6 * 2 ** (i / 12), loud = [500, 1500, 2500].map(f => many(keys, i => i).reduce((p, q) => abs(log(hertz(q) / f)) < abs(log(hertz(p) / f)) ? q : p));
  const bays = steps(0, turns, 86), arch = (q, w) => way([[0, .96], [0, .42], ...steps(180, 0, 8).map(d => [.5 + cos(d * RAD) / 2, .42 - sin(d * RAD) * .16]), [1, .42], [1, .96]].map(([u, v]) => wall(q + w * (.16 + .68 * u), v)));
  const draw = ([a, b, near]) => {
    const m = Math.ceil((b - a) * 40), inside = many(keys, i => i).filter(i => at(i + .5) > a && at(i + .5) < b), from = (f, u, ...more) => ink(f, u, ...more);
    return (near ? from('body', patch(wall, a, b, 0, 1, m)) + from('pane thin', patch(wall, a, b, 0, 1, m)) + from('pane', patch(wall, a, b, 0, .13, m)) + from('body hair', bays.filter(q => q >= a && q + turns / 86 <= b).map(q => arch(q, turns / 86)).join('')) + from('hair', shade(wall, steps(a, b, m * 4).filter(q => cos(start + q * TAU) > .25), 1, .3, { loose: .5, seed: 5 }) + along(wall, .13, a, b, m) + along(wall, .19, a, b, m)) : '')
      + (a < 0 ? '' : from('tone', patch(way_, a, b, 0, 1, m)) + from('dark', inside.filter(i => !black(i)).map(i => patch(way_, at(i + .06), at(i + .94), .05, .96, 2)).join('')) + from('body', inside.filter(black).map(i => patch(way_, at(i - .2), min(turns, at(i + 1.2)), .4, 1, 2)).join('')) + from('fine', along(way_, 0, a, b, m)));
  };
  // on the right it ends where the wall or the way does
  const edge = steps(0, turns, 1200).filter(q => cos(start + q * TAU) > .3).flatMap(q => steps(0, 1, 12).map(v => wall(q, v))), hang = y => { const x = edge.reduce((m, p) => abs(p[1] - y) < 5 ? max(m, p[0]) : m, 846); return [x, max(x + 40, 960 + (y - 96) * .2)]; };
  const tip = see([0, 0, H + 96]);
  return { h: 96 + n * PITCH + 130, up: 220, down: 30, text: [TEXT, 84, 460], list: [0, 96, 0], hang, view: [560, 0, 620, 640], say: 'A tower with a winding way, wound up like the snail in the ear. The way is a keyboard of ten octaves, with the low tones at the top. The keys next to 500, 1500 and 2500 hertz shine.',
    svg: parts.filter(p => !p[2]).reverse().map(draw).join('') + parts.filter(p => p[2]).reverse().map(draw).join('') + ink('body fine', way([see([-24, 0, H]), see([-2, 0, H + 88]), see([2, 0, H + 88]), see([24, 0, H])])) + ink('hair', many(5, i => way([see([-24 + i * 4.6, 0, H + i * 18]), see([24 - i * 4.6, 0, H + i * 18])])).join('')),
    over: ink('glow', loud.map(i => patch(way_, at(i), at(i + 1), 0, 1, 2)).join('')) + light(...tip, 96) };
}

// ---------- Cloud Computing
/* A round hall, seen from the gallery at its top down to the ground: 25 floors with 400 machines each make ten thousand, and ten of them are
   broken today. It is seen along its middle, so every floor is a circle, and its machines are the dashes of one line */
function cloud(n) {
  const V = [1524, 440], off = [-46, 34], big = 760, floors = 25, each = 400, s = k => 1.25 / (1.25 + k * .46), c = chance(77), ring = (k, t) => { const q = mix(s(k), s(k + 1), t); return [V[0] + off[0] * q, V[1] + off[1] * q, big * q]; }, turn = k => k * 137.5;
  const place = (k, a, t) => { const [x, y, r] = ring(k, t); return [x + r * cos(a), y + r * sin(a)]; }, 
    // on which floors the ten are, and where: on each of these the first of a few hundred tries that lies where one sees it and no words stand
    bad = [1, 2, 2, 3, 4, 5, 7, 10, 14, 19].map(k => [k, many(400, () => floor(c() * each)).find(m => { const [x, y] = place(k, (m * .9 + turn(k)) * RAD, .4); return x > 1164 && x < 1580 && y > 130 && y < 850; }) || 0]);
  const row = k => { const [x, y, r] = ring(k, .44), wide = big * (s(k) - s(k + 1)), much = [.13, .26, .42, .54][k] || min(1, .3 + k * .09); return `<circle class="cells" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" pathLength="${each}" stroke-width="${r1(wide * .62)}" stroke-dasharray=".6 .4" style="--much:${round(much * 100)}%" transform="rotate(${r1(turn(k))} ${r1(x)} ${r1(y)})"/>`; };
  const quiet = k => { const [x, y, r] = ring(k, .44), wide = big * (s(k) - s(k + 1)); return `<circle class="cells is-off" cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" pathLength="${each}" stroke-width="${r1(wide * .66)}" stroke-dasharray="${many(9, () => `${1 + floor(c() * 3)} ${4 + floor(c() * 40)}`).join(' ')}" transform="rotate(${r1(turn(k))} ${r1(x)} ${r1(y)})"/>`; };
  const red = bad.map(([k, m]) => { const a = (m * .9 + turn(k)) * RAD, b = a + .54 * RAD; return way([place(k, a, .13), place(k, b, .13), place(k, b, .75), place(k, a, .75)], true); }).join('');
  const hang = y => { const [x, yy, r] = ring(2, 0), dx = sqrt(max(0, r * r - (y - yy) ** 2)); return [x - dx, x - dx - 54]; };
  return { h: 96 + n * PITCH + 90, up: 260, down: 200, text: [TEXT, 84, 436], list: [0, 96, 0], hang, view: [1114, 60, 520, 420], say: 'A round hall of 25 floors, seen from above. On every floor stand 400 machines, ten thousand in all, and ten of them are red.',
    svg: `<defs><radialGradient id="deep"><stop offset=".2" stop-color="#fff"/><stop offset=".34" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`
      + ink('hair mist', many(50, i => way([place(0, i / 50 * TAU + .1, -.4), place(floors, i / 50 * TAU + .1, 0)])).join('')) + many(floors, k => row(k) + quiet(k)).join('') + ink('hair', circles(many(floors, k => ring(k, .86)))) + ink('fine', circles(many(floors, k => ring(k, 0)))) + `<circle cx="${V[0]}" cy="${V[1]}" r="230" fill="url(#deep)"/>`,
    over: ink('glow', red) + bad.slice(0, 7).map(([k, m]) => light(...place(k, (m * .9 + turn(k) + .27) * RAD, .44), 70 * s(k) + 24)).join('') };
}

// ---------- Network Programming
/* A cable from the ground of the sea, cut open layer by layer. Out of its core comes one fibre for every topic */
function packets(n) {
  const h = 96 + n * PITCH + 250, A = [-140, h + 66], B = [716, h - 232], L = hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], up = [d[1], -d[0]];
  // x along the cable, a round it: 0 is its upper edge, a half turn its lower one, and in between the side that one sees. One looks a little into every cut
  const at = (x, a, r) => [0, 1].map(i => A[i] + d[i] * (x + r * sin(a) * .36) + up[i] * r * cos(a)), face = r => (x, v) => at(x, v * PI, r), cut = (x, r) => way(steps(0, TAU, 48).map(a => at(x, a, r)), true);
  const layer = (r, from, to, draw) => ink('body', patch(face(r), from, to, 0, 1, 1, 24)) + draw(face(r), from, to) + ink('line', along(face(r), 0, from, to) + along(face(r), 1, from, to)) + ink('body line', cut(to, r)) + ink('pane thin', cut(to, r)) + ink('hair mist', cut(to, r * .95) + cut(to, r * .9));
  // wires wound round the layer below: only as far as one sees them
  const wound = (r, from, to, by, wires) => many(wires, i => { const out = [[]]; for (const x of steps(from, to, 50)) { const a = ((i / wires * TAU + x * by) % TAU + TAU) % TAU; a < PI ? out.at(-1).push(at(x, a, r)) : out.at(-1).length && out.push([]); } return out.filter(l => l.length > 1).map(l => way(l)).join(''); }).join('');
  const dark = (f, a, b, k, v = .55, seed = 3) => ink('hair', shade(f, steps(a + 2, b - 2, k), 1, v, { loose: .55, seed })), all = rows(n), fibre = (y, i, off = 0) => { const [x0, y0] = at(L, (i + .5) / n * PI, 15 + off); return `M${r1(x0)} ${r1(y0)}c${r1(d[0] * 90)} ${r1(d[1] * 90)} ${r1(812 - x0 - 150)} ${r1(y - y0)} ${r1(812 - x0)} ${r1(y - y0)}`; };
  return { h, up: 60, down: 260, text: [TEXT, 84, 560], list: [0, 96, 0], hang: () => [812, 850], view: [-20, h - 380, 840, 470], say: 'A cable, cut open layer by layer. Out of its core come fine fibres, one to every topic.',
    svg: layer(176, -60, 250, (f, a, b) => ink('pane', patch(f, a, b, .1, .3)) + ink('pane thin', patch(f, a, b, .04, .46)) + dark(f, a, b, 130) + ladder(f, steps(a, b - 40, 8), .34, .4, { edge: 'fine' }))
      + layer(146, 250, 402, (f, a, b) => ink('hair', wound(146, a, b, .0054, 60)) + ink('pane', patch(f, a, b, .1, .28)) + dark(f, a, b, 76, .7, 4))
      + layer(118, 402, 530, (f, a, b) => ink('hair', wound(118, a, b, -.0068, 48)) + ink('pane', patch(f, a, b, .1, .28)) + dark(f, a, b, 66, .7, 5))
      + layer(82, 530, 650, (f, a, b) => ink('pane thin', patch(f, a, b, 0, .62)) + ink('pane full', patch(f, a, b, .16, .27)) + dark(f, a, b, 70, .52, 6))
      + layer(54, 650, 762, (f, a, b) => ink('pane', patch(f, a, b, .12, .34)) + dark(f, a, b, 60, .5, 7))
      + layer(28, 762, L, (f, a, b) => ink('pane full', patch(f, a, b, .1, .42)) + dark(f, a, b, 60, .5, 8))
      + ink('hair mist', all.map((y, i) => fibre(y, i, 3)).join('')) + ink('fine', all.map((y, i) => i === 3 ? '' : fibre(y, i)).join('')),
    over: ink('loud line', fibre(all[min(3, n - 1)], 3)) + light(...at(L, PI / 2, 6), 84) };
}

// ---------- Probability & Statistics
/* The curve of the normal distribution, turned round its own middle: that makes a bell, so it hangs here as one, seen from below. Of all
   that falls round the middle by chance 39 of a hundred lie within the first ladder, 86 within the second and 95 within the lip. The clapper hangs
   where the mean is */
function bell(n) {
  const more = max(0, n - 14) * PITCH, S = 130, H = 790 + more, X = 872, eye = [0, -2600, -470], see = camera({ eye, at: [0, 0, 380], long: 2700, mid: [X, 500 + more * .95] }), high = r => H * exp(-r * r / 2 / S / S), wide = z => S * sqrt(-2 * log(z)), rim = wide(.05), c = chance(12);
  // a place on it: a round it, 270 degrees is in front. From below its shoulder turns away from us sooner than its side: after `turns` one no longer sees it
  const on = (a, r) => see([r * cos(a), r * sin(a), high(r)]), turns = r => asin(min(1, (r + (high(r) - eye[2]) * S * S / high(r) / r) / -eye[1])), front = (r, k = 30) => steps(PI + turns(r), TAU - turns(r), k).map(a => on(a, r));
  // rings in equal distances along the curve, from the crown to the lip
  const fine = steps(1, rim, 600), long = fine.reduce((l, r, i) => [...l, i ? l[i - 1] + hypot(r - fine[i - 1], high(r) - high(fine[i - 1])) : 0], []), at = t => fine[long.findIndex(l => l >= t * long.at(-1) - .001)], shown = fine.filter(r => turns(r) < PI / 2 - .02), top = shown[0], side = shown.map(r => on(-turns(r), r));
  const upright = (a, t = 1) => { const seen = shown.filter(r => sin(turns(r)) < -sin(a)), [low, up] = [seen.at(-1), seen[0]].map(r => long[fine.indexOf(r)] / long.at(-1)); return way(steps(low, mix(low, up, t), 16).map(u => on(a, at(u)))); }, arc = (from, to, k) => steps(from * RAD, to * RAD, k);
  const lip = z => (a, v) => see([rim * cos(a), rim * sin(a), high(rim) - v * z]), mouth = hoop(see, [0, 0, high(rim) - 15], [0, 0, 1], rim), ball = [0, 0, -6], [x, y] = see(ball), yoke = [[-215, 0, H + 104], [215, 0, H + 104]], rope = yoke.map(p => way([see(p), see(plus(p, [1, [p[0] * .12, 0, 420]]))])).join('');
  const hang = y => { const [px] = y < side[0][1] ? [X + 36] : side.reduce((a, b) => abs(b[1] - y) < abs(a[1] - y) ? b : a); return [px, max(960, px + 30)]; };
  return { h: 934 + more, up: 220, down: 60, text: [TEXT, 84, 516], list: [0, 96, 0], hang, flank: side.map(([px, py]) => [2 * X - px - 34, py]), view: [462, 60, 820, 936], say: 'A bell, seen from below. Its outline is the curve of the normal distribution. Two ladders round it and its lip hold 39, 86 and 95 of a hundred.',
    svg: `<defs><linearGradient id="side" gradientUnits="userSpaceOnUse" x1="${r1(X - rim)}" x2="${r1(X + rim)}"><stop stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient><linearGradient id="rope" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="-200" y2="60"><stop stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient><radialGradient id="inside" gradientUnits="userSpaceOnUse" cx="${r1(x)}" cy="${r1(y)}" r="${r1(rim)}"><stop stop-color="#fff" stop-opacity=".5"/><stop offset=".4" stop-color="#fff" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><clipPath id="mouth"><path d="${mouth}"/></clipPath></defs>`
      + `<path d="${rope}" fill="none" stroke="url(#rope)" stroke-width="1.5"/>` + truss(see, yoke[0], yoke[1], 20, 20, 22) + truss(see, [0, 0, H - 6], [0, 0, H + 95], 16, 16, 5) + ink('line', hoop(see, [0, 0, H + 44], [0, 1, 0], 40) + hoop(see, [0, 0, H + 44], [0, 1, 0], 27))
      // into the mouth: the wall behind, lit by the clapper
      + ink('body', mouth) + `<g clip-path="url(#mouth)">` + ink('hair mist', many(18, i => way(steps(0, PI, 24).map(a => on(a, at(1 - i * .035))))).join('') + many(61, i => way(steps(1, .3, 8).map(t => on(i * 3 * RAD, at(t))))).join('')) + `<path d="${mouth}" fill="url(#inside)"/></g>` + ladder(lip(15), steps(0, PI, 60), 0, 1, { edge: 'hair' })
      + truss(see, [0, 0, 20], [0, 0, 330], 9, 9, 16) + ink('body line', circles([[x, y, 34]])) + ink('pane full', circles([[x, y, 34]])) + ink('hair', circles([[x, y, 28], [x, y, 21]]))
      // the bell itself, and the light on its left
      + ink('body', way([...side.map(([px, py]) => [2 * X - px, py]).reverse(), ...side, ...front(rim).reverse()], true)) + ink('body', patch(lip(15), PI, TAU, 0, 1, 60))
      + ink('hair mist', many(32, i => upright((192.5 + i * 5) * RAD)).join('')) + ink('pane thin', way([...arc(203, 233, 12).map(a => on(a, rim)), ...steps(1, .2, 16).map(t => on(233 * RAD, at(t))), ...steps(.2, 1, 16).map(t => on(203 * RAD, at(t)))], true))
      + ink('hair', arc(202, 238, 56).map(a => upright(a, mix(.98, .3, c()))).join('') + arc(318, 330, 20).map(a => upright(a, mix(.9, .2, c()))).join(''))
      + ink('hill', many(46, i => at(1 - i / 46)).filter(r => r > top).map(r => way(front(r))).join(''), 'fill="none"')
      + [1, 2].map(k => ladder((a, v) => { const r = (k + (v - .5) * .085) * S, q = turns(r); return on(mix(PI + q, TAU - q, a), r); }, steps(0, 1, 28 + k * 20), 0, 1, { n: 2, edge: 'fine' })).join('') + ladder(lip(15), steps(PI, TAU, 60), 0, 1, { edge: 'fine' }),
    over: ink('loud line', way([...side.map(([px, py]) => [2 * X - px, py]).reverse(), ...side])) + light(x, y, 120) };
}

// ---------- Machine Learning
/* A network that reads digits, layer by layer, as LeNet-5 of 1998 does it: 32 by 32 dots, six sheets of 28 by 28, six of 14 by 14, sixteen
   of 10 by 10, sixteen of 5 by 5, then 120, 84 and at last ten lights, one for each digit. The threads show all that one dot of the
   sixteen sheets has seen */
const LAYERS = [[1, 32, 0], [6, 28, 30], [6, 14, 72], [16, 10, 108], [16, 5, 150]];
function fit(n) {
  const see = camera({ eye: [-34, -74, 26], at: [62, 6, -5], long: 1060, mid: [772, 42] }), sheet = (x, size) => (y, z) => see([x, -(y - size / 2), size / 2 - z]), gap = 2.3, seen = digit(3, .9).split('Z').filter(Boolean).map(p => p.slice(1).split('L').map(q => q.split(' ').map(Number)));
  // the digit on the first sheet, dot by dot: 8 broad and 4 high in the signature, here three times as large
  const inside = (x, y) => seen.some(P => P.reduce((odd, p, i) => { const q = P[(i || P.length) - 1]; return p[1] > y !== q[1] > y && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0] ? !odd : odd; }, false)), dotsOf = many(1024, i => [i % 32, floor(i / 32)]).filter(([x, y]) => inside((x - 3.4) / 3.1, (y - 9) / 3.4));
  const c = chance(21), draw = ([count, size, x0], l) => many(count, i => count - 1 - i).map(i => {
    const at = sheet(x0 + i * gap, size), front = !i, cells = many(size * size, k => k).filter(() => c() < (front ? .2 : 0));
    return ink('body', patch(at, 0, size, 0, size)) + ink(front ? 'pane' : 'pane thin', patch(at, 0, size, 0, size)) + (front ? ink('hair mist', steps(1, size - 1, size - 2).map(k => along(at, k, 0, size) + across(at, k, 0, size)).join('')) + ink('pane full', l ? cells.map(k => patch(at, k % size, k % size + 1, floor(k / size), floor(k / size) + 1)).join('') : '') + (l ? '' : ink('dark', dotsOf.map(([x, y]) => patch(at, x, x + 1, y, y + 1)).join(''))) : '') + ink(front ? 'line' : 'fine', patch(at, 0, size, 0, size));
  }).join('');
  // the three last layers are rows of lights
  const column = (m, x, high) => many(m, i => see([x, 0, high * (.5 - (i + .5) / m)])), rows_ = [column(120, 206, 60), column(84, 236, 46), column(10, 262, 26)], box = (l, y, z, w) => { const at = sheet(LAYERS[l][2], LAYERS[l][1]); return [at(y, z), at(y + w, z), at(y + w, z + w), at(y, z + w)]; };
  // back from one dot of the sixteen sheets: 5 by 5 of the ones before, 10 by 10 and 14 by 14 of those before them
  const views = [box(0, 9, 10, 14), box(1, 9, 10, 10), box(2, 4.5, 5, 5), box(3, 4.5, 5, 1)], cones = [0, 1, 2].map(i => views[i].map((p, k) => way([p, views[i + 1][k]])).join('')).join('');
  return { h: 950, up: 350, down: 0, text: [TEXT, 424, 520], list: [700, 432, 844], view: [60, -200, 900, 500], say: 'A network that reads a digit: a sheet of 32 by 32 dots with a 3 on it, then six sheets, six smaller ones, sixteen and sixteen still smaller ones, and rows of 120, 84 and ten lights. The fourth of the ten is lit.',
    svg: `<g style="--pen:2.6">${ink('hair mist', dots(rows_[2]))}</g>` + far(.4, ink('hair mist', rows_[1].filter((_, i) => i % 3 === 1).map(p => rows_[2].map(q => way([p, q])).join('')).join(''))) + `<g style="--pen:3">${ink('fine', dots(rows_[1]) + dots(rows_[0]))}</g>` + LAYERS.map(draw).reverse().join(''),
    over: ink('loud fine', views.slice(0, 3).map(v => way(v, true)).join('') + cones) + ink('glow', way(views[3], true)) + light(...rows_[2][3], 84) };
}

// ---------- Computer Systems
/* A sheet of core memory: 32 by 32 rings of iron on wires, and every ring keeps one bit. What it keeps is the sentence under the title of
   the page, letter by letter, eight rings each. Two wires together reach exactly one of the rings.
   A row of rings is one line, and on each of its corners stands a ring as a marker, as large as the line is wide */
function bits(n, text = '') {
  const see = camera({ eye: [16, -21.6, 11], at: [16, 0, 11], long: 1250, mid: [800, 470] }), here = [22, 7], bit = (i, j) => { const k = (31 - j) * 32 + i; return (text.charCodeAt(k >> 3) || 32) >> (7 - k % 8) & 1; };
  // a ring stands upright at a slant to both wires, so from here it is an oval. In every other place it leans the other way
  const oval = (turn, k) => `<ellipse rx="${.17 * k}" ry="${.42 * k}" transform="rotate(${turn})"`, ring = (id, turn, one) => `<marker id="${id}" overflow="visible" markerWidth="1" markerHeight="1">${one ? `${oval(turn, .8)} class="iron is-one"/>` : `${oval(turn, 1)} class="iron"/>${oval(turn, .56)} class="iron"/>`}</marker>`;
  const row = j => { const size = see.size([0, j, 0]), spot = i => see([i + .5, j, .1]); return `<g style="stroke-width:${r1(size)}px;opacity:${r1(max(.3, 1 - j / 40))}">${[0, 1].flatMap(one => [0, 1].map(lean => { const is = many(32, i => i).filter(i => bit(i, j) === one && (i + j) % 2 === lean); return is.length && `<path d="M0 0${is.map(i => { const [x, y] = spot(i); return `L${r1(x)} ${r1(y)}`; }).join('')}L0 0" fill="none" marker-mid="url(#core-${one}${lean})"/>`; })).filter(Boolean).join('')}</g>`; };
  const frame = (u, v) => see([mix(-1.5, 33.5, u), -1.6 - v * .7, 0]), sides = [-1.5, 33.5].map(x => (u, v) => see([x + (x < 0 ? -v : v) * .7, mix(-1.6, 33, u), 0])), [hx, hy] = here, wire = (a, b) => way([see([...a, .1]), see([...b, .1])]);
  return { h: 1112, up: 0, down: 80, text: [TEXT, 84, 520], list: [700, 92, 844], view: [500, 702, 700, 380], say: 'A sheet of core memory, 32 by 32 small rings on wires. The rings that are filled are ones, the others zeros, and read as letters they give the sentence at the top of this page.',
    svg: `<defs>${[0, 1].flatMap(one => [0, 1].map(lean => ring(`core-${one}${lean}`, lean ? 37 : -37, one))).join('')}</defs>` + far(.7, sides.map(at => ladder(at, steps(0, 1, 34), 0, 1, { edge: 'hair' })).join('')) + ink('hair mist', many(32, i => wire([i + .5, -.8], [i + .5, 32.6])).join('') + many(32, j => wire([-.6, j], [32.6, j])).join('')) + many(32, j => row(31 - j)).join('') + ladder(frame, steps(0, 1, 70), 0, 1, { edge: 'line' }),
    over: ink('loud line', wire([-1.5, hy], [33.5, hy]) + wire([hx + .5, -1.6], [hx + .5, 33])) + light(...see([hx + .5, hy, .1]), 110) };
}

// behind the covers that fit any repo lies a globe, a planet or a chain
export const BACKS = { network, rings, slices, walks, voice, cloud, packets, bell, fit, bits, balance, tracks: network, threads: network, comb: network, towers: network, moons: rings, lake: rings, print: rings, seeds: balance };
