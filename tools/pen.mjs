/* The pen for the drawings on the pages of the repos (tools/sketches.mjs): one hand for all of them. A thing is written down in space,
   seen through a camera, and drawn with thin lines, hatching, ladders in black and white, ticks and small stars.

     space       x runs to the right, y away from us, z up. Whatever unit suits the thing: metres, boxes, tries
     camera(…)   see(point) = where a point of that space lies on the sheet. slant(…) is the same without any perspective
     at(u, v)    a surface: u runs along it, v across. at gives places on the sheet, so everything that is drawn on a surface bends with it:
                 const wall = (u, v) => see([0, u * 9, v * 4]); ink('hair', ticks(wall, steps(0, 1, 30), 0, 1))
     bodies      block, drum, turned and globe give the outline of a thing as one really sees it, and its surface. truss is a whole lattice
                 beam, hoop a circle anywhere in space. hills is a rough ground
     path data   way, patch, along, across, ticks, shade, hatch, stars, rings, dots, behind give strings for the d of a path. Many small
                 things go into one path: a drawing may have thousands of lines, but not thousands of elements
     ink(…)      puts such a string on the sheet: ink('fine', d). Nothing is sorted: what is near is drawn after what is far, and hides it,
                 if it begins with an area. The first word says how heavy a line is, or what an area is filled with, further words change
                 its colour. All of them are classes in site/css/repo.css, so a drawing wears the colours of its page:
                   lines   hair .75   fine 1.05   line 1.5   edge 2.4     in ink, or  snow (white)  mist (half as strong)  loud (B)  night (ground)
                   areas   lit (in the light, white)   tone (the field of the live drawings)   body (the ground: only hides what is behind)
                           shade (between that and the ink)   dark (ink)   glow (B)       an area with an outline: ink('lit fine', d)
                   ball    dots with a size of their own, in ink, lit, shade or loud: ink('ball lit', dots(list), 'stroke-width="9"')
                 In <g style="--pen:2"> all lines are twice as heavy: so dots get larger
     far(…)      the same thing farther away
     word(…)     a small word in the typeface of the page. It is HTML and lies above the sheet, so it never gets too small to read

   In a picture there is one place full of detail and much calm round it. Loud is only what the chapter is about. */
import { chance } from '../site/js/draw.js';

export { chance };
export const TAU = Math.PI * 2, RAD = Math.PI / 180;
const { abs, cos, hypot, max, min, round, sin } = Math, r1 = v => round(v * 10) / 10;
export const steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n), many = (n, f) => Array.from({ length: n }, (_, i) => f(i)), mix = (a, b, t) => a + (b - a) * t,
  // t of the way from b to c on a smooth line through all four
  bend = (a, b, c, d, t) => b.map((v, k) => .5 * (2 * v + (c[k] - a[k]) * t + (2 * a[k] - 5 * v + 4 * c[k] - d[k]) * t * t + (3 * v - a[k] - 3 * c[k] + d[k]) * t ** 3));

// ---------- space
// ways and places are [x, y, z]. plus(p, [2, a], [-1, b]): from p twice the way a, and once the way b back
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = v => { const l = hypot(...v); return v.map(a => a / l); }, plus = (p, ...more) => p.map((v, i) => more.reduce((s, [k, a]) => s + k * a[i], v));
const { acos, atan2 } = Math, less = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/* eye: where we stand, at: what we look at, long: how much the lens magnifies, mid: where `at` lies on the sheet, roll: how far the head
   leans, in degrees. deep(point) is how far away something is, size(point) how many units of the sheet one unit of space has there, and
   from(point) the way from there to our eye */
export function camera({ eye, at, long = 1000, mid = [800, 430], roll = 0 }) {
  const f = unit(less(at, eye)), s = unit(cross(f, [0, 0, 1])), u = cross(s, f), [c, q] = [cos(roll * RAD), sin(roll * RAD)], deep = p => dot(less(p, eye), f);
  return Object.assign(p => { const d = less(p, eye), k = long / dot(d, f), a = dot(d, s) * k, b = -dot(d, u) * k; return [mid[0] + a * c - b * q, mid[1] + a * q + b * c]; }, { deep, size: p => long / deep(p), from: p => less(eye, p) });
}
/* The same from so far away that nothing gets smaller with the distance. turn: round the upright axis, tilt: 0 looks from the side, 90
   from right above */
export function slant({ turn = 0, tilt = 30, size = 1, mid = [800, 430] }) {
  const [c, s, h, v] = [cos(turn * RAD), sin(turn * RAD), sin(tilt * RAD), cos(tilt * RAD)], deep = p => (p[0] * s + p[1] * c) * v - p[2] * h;
  return Object.assign(([x, y, z = 0]) => [mid[0] + (x * c - y * s) * size, mid[1] - ((x * s + y * c) * h + z * v) * size], { deep, size: () => size, from: () => [-s * v, -c * v, h], flat: true });
}
/* A round body along the line from a to b, r thick at a and s at b: a tube, a drum, a cone. It is a surface: at(u, v) with u from a to b
   and v over the side that one sees, 0 and 1 are its two outlines. end(u) is the whole circle round it there, as places on the sheet, and
   open says whether one looks into the end at a (0) or at b (1) */
export function drum(see, a, b, r, s = r) {
  const w = unit(less(b, a)), p = unit(cross(w, abs(w[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), q = cross(p, w), e = see.from(a), [x, y] = [dot(e, p), dot(e, q)], middle = atan2(y, x), half = acos(min(1, max(r, s) / hypot(x, y))),
    ring = (u, turn) => see(a.map((c, i) => mix(c, b[i], u) + mix(r, s, u) * (cos(turn) * p[i] + sin(turn) * q[i])));
  return { at: (u, v) => ring(u, middle + (2 * v - 1) * half), end: (u, n = 40) => many(n, i => ring(u, i / n * TAU)), open: dot(see.from(a), w) < 0 ? 0 : 1 };
}
/* What a lathe makes, upright on foot: a bottle, a bell, a peg. shape: [[r, z], …] from the bottom to the top. at(u, v): u from the bottom to
   the top, v over the side that one sees. edge: its outline. ring(r, z, back): the round line at that height, in front or behind. In
   between, the shape is rounded off. fine: into how many pieces, fewer for what is far away */
export function turned(see, [x, y, z0], shape, fine = 4) {
  const e = see.from([x, y, z0]), front = atan2(e[1], e[0]), half = r => see.flat ? Math.PI / 2 : acos(min(1, r / hypot(e[0], e[1]))), put = (r, z, a) => see([x + r * cos(a), y + r * sin(a), z0 + z]), on = (r, z, v) => put(r, z, front + (2 * v - 1) * half(r)), part = u => { const i = min(shape.length - 2, Math.floor(u * (shape.length - 1))), t = u * (shape.length - 1) - i; return bend(shape[i - 1] || shape[i], shape[i], shape[i + 1], shape[i + 2] || shape[i + 1], t); }, all = steps(0, 1, (shape.length - 1) * fine).map(part);
  const ring = (r, z, back) => steps(0, 1, fine * 6).map(v => back ? put(r, z, front + half(r) + v * (TAU - 2 * half(r))) : on(r, z, v));
  return { at: (u, v) => on(...part(u), v), ring, edge: [...all.map(([r, z]) => on(r, z, 1)), ...ring(...shape.at(-1), true), ...all.reverse().map(([r, z]) => on(r, z, 0)), ...ring(...shape[0])] };
}
/* A ball round m, r wide. edge: its outline, as places on the sheet. line(f): a line on it as path data, only as far as one sees it, where
   f(t) says for t from 0 to 1 where it runs, as [how far up, how far round], both in radians */
export function globe(see, m, r) {
  const e = see.from(m), n = unit(e), near = see.flat ? 0 : r / hypot(...e), p = unit(cross(n, [0, 0, 1])), q = cross(p, n), R = r * Math.sqrt(1 - near * near), on = ([up, round]) => [cos(up) * cos(round), cos(up) * sin(round), sin(up)];
  return {
    edge: many(48, i => see(m.map((c, j) => c + n[j] * r * near + R * (cos(i / 48 * TAU) * p[j] + sin(i / 48 * TAU) * q[j])))),
    line(f, k = 24) { const out = [[]]; for (const t of steps(0, 1, k)) { const v = on(f(t)); if (dot(v, n) > near) out.at(-1).push(see(m.map((c, j) => c + v[j] * r))); else if (out.at(-1).length) out.push([]); } return out.filter(l => l.length > 1).map(l => way(l)).join(''); }
  };
}
/* A lattice beam from a to b, always turned towards us: w wide at a and w2 at b, with n braces between its two edges, and a tie at every one
   of them. fill: what one sees behind it. It comes as elements, not as path data */
export function truss(see, a, b, w, w2 = w, n = 12, { fill = 'body', ties = true } = {}) {
  const l = less(b, a), e = unit(cross(l, see.from(a))), at = (t, s) => see(plus(a, [t, l], [s * mix(w, w2, t) / 2, e]));
  return ink(fill, way([at(0, -1), at(1, -1), at(1, 1), at(0, 1)], true)) + ink('hair', way(many(n + 1, i => at(i / n, i % 2 ? 1 : -1))) + (ties ? many(n + 1, i => way([at(i / n, -1), at(i / n, 1)])).join('') : '')) + ink('fine', way([at(0, -1), at(1, -1)]) + way([at(0, 1), at(1, 1)]));
}
/* A circle in space, r round m and square to the way a, as a short piece of path data. Seen from anywhere it is an ellipse, and this is exactly
   that one. All of it has to lie before the eye */
export function hoop(see, m, a, r) {
  const w = unit(a), p = unit(cross(w, abs(w[2]) > .9 ? [1, 0, 0] : [0, 0, 1])), q = cross(p, w), flat = v => { const k = see.flat ? 1 : see.deep(v), [x, y] = see(v); return [x * k, y * k, k]; }, C = flat(m), [P, Q] = [p, q].map(d => less(flat(plus(m, [r, d])), C));
  // the circle is C + u * P + v * Q with u * u + v * v = 1. Turned round, that is an equation for its places on the sheet
  const I = [cross(Q, C), cross(C, P), cross(P, Q)], S = (i, j) => I[0][i] * I[0][j] + I[1][i] * I[1][j] - I[2][i] * I[2][j], [A, B, D, E, F, G] = [S(0, 0), S(0, 1), S(1, 1), S(0, 2), S(1, 2), S(2, 2)], det = A * D - B * B, x = (B * F - D * E) / det, y = (B * E - A * F) / det;
  const k = -(E * x + F * y + G), h = (A + D) / 2, s = hypot((A - D) / 2, B), big = Math.sqrt(k / (h - s)), small = Math.sqrt(k / (h + s)), turn = .5 * atan2(2 * B, A - D) + Math.PI / 2, [dx, dy] = [r1(big * cos(turn)), r1(big * sin(turn))], round = `a${r1(big)} ${r1(small)} ${r1(turn / RAD)} 1 0`;
  return `M${num(r1(x + dx), true)}${num(r1(y + dy))}${round}${num(r1(-2 * dx))}${num(r1(-2 * dy))}${round}${num(r1(2 * dx))}${num(r1(2 * dy))}z`;
}
/* Hills: a smooth height between 0 and 1 for every place of a plain, always the same for the same seed. One hill is about 1 wide */
export function hills(seed = 1) {
  const c = chance(seed), H = many(4096, c), of = (x, y) => H[(x & 63) + (y & 63) * 64], soft = t => t * t * (3 - 2 * t);
  return (x, y) => { const [i, j] = [Math.floor(x), Math.floor(y)], [u, v] = [soft(x - i), soft(y - j)]; return mix(mix(of(i, j), of(i + 1, j), u), mix(of(i, j + 1), of(i + 1, j + 1), u), v); };
}

// ---------- path data
const num = (v, first) => { const s = String(v).replace(/^(-?)0\./, '$1.'); return first || s[0] === '-' ? s : ' ' + s; };
// a line through places on the sheet
export function way(P, close) {
  let [x, y] = P[0].map(r1), d = `M${num(x, true)}${num(y)}`, first = true;
  for (let i = 1; i < P.length; i++) {
    const [a, b] = P[i].map(r1), dx = r1(a - x), dy = r1(b - y);
    if (!dx && !dy) continue;
    d += (first ? 'l' : dx < 0 ? '' : ' ') + num(dx, true) + num(dy);
    [x, y, first] = [a, b, false];
  }
  return d + (close ? 'z' : first ? 'h0' : '');
}
// on a surface: a line along it, one across it, many across it (ticks), and a field of it. n: into how many straight pieces a bend
// is cut (m: the same across)
export const along = (at, v, u0, u1, n = 1) => way(steps(u0, u1, n).map(u => at(u, v))),
  across = (at, u, v0, v1, n = 1) => way(steps(v0, v1, n).map(v => at(u, v))),
  ticks = (at, us, v0, v1) => us.map(u => across(at, u, v0, typeof v1 === 'function' ? v1(u) : v1)).join(''),
  patch = (at, u0, u1, v0, v1, n = 1, m = 1) => way([...steps(u0, u1, n).map(u => at(u, v0)), ...steps(v0, v1, m).map(v => at(u1, v)), ...steps(u1, u0, n).map(u => at(u, v1)), ...steps(v1, v0, m).map(v => at(u0, v))], true);
/* Hatching. Along a surface an engraver sets lines across it, close together, and lets every one of them end where it likes: loose says
   how much shorter it may be, 0 to 1. On any area, given by its corners on the sheet, lines run in one direction: turn in degrees */
export const shade = (at, us, v0, v1, { loose = .5, seed = 1, n = 1 } = {}) => { const c = chance(seed); return us.map(u => across(at, u, v0, mix(v1, v0, loose * c()), n)).join(''); };
export function hatch(P, gap = 5, turn = 45) {
  const [c, s] = [cos(turn * RAD), sin(turn * RAD)], Q = P.map(([x, y]) => [x * c + y * s, -x * s + y * c]), ys = Q.map(q => q[1]), out = [];
  for (let y = Math.ceil(min(...ys) / gap) * gap; y < max(...ys); y += gap) {
    const cuts = Q.map((a, i) => [a, Q[(i + 1) % Q.length]]).filter(([a, b]) => (a[1] <= y) !== (b[1] <= y)).map(([a, b]) => a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])).sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) if (cuts[i + 1] - cuts[i] > 1) out.push(way([cuts[i], cuts[i + 1]].map(x => [x * c - y * s, x * s + y * c])));
  }
  return out.join('');
}
// small lights with four points, longest up and down, each as [x, y, how far it reaches]. They end a thread, as in the live drawings
export const stars = list => list.map(([x, y, h]) => { const k = h * .15, b = h * .66; return way([[x, y - h], [x + k, y - k], [x + b, y], [x + k, y + k], [x, y + h], [x - k, y + k], [x - b, y], [x - k, y - k]], true); }).join('');
// round things: each as [x, y, r]
export const rings = list => list.map(([x, y, r]) => `M${num(r1(x - r), true)}${num(r1(y))}a${r1(r)} ${r1(r)} 0 1 0${num(r1(2 * r))} 0a${r1(r)} ${r1(r)} 0 1 0${num(r1(-2 * r))} 0z`).join('');
// dots: a path of points without any length. With round ends each of them is as large as the line is wide
export const dots = list => list.map(([x, y]) => `M${num(r1(x), true)}${num(r1(y))}h0`).join('');

/* A line through places on the sheet, only where none of the shapes lies over it. What is loud is drawn above everything, so whatever is nearer
   has to be cut out of it. The places have to be close together. If they say how far away they are, [x, y, deep], and a shape knows that of
   itself (shape.deep), it hides only what is farther */
export function behind(P, shapes) {
  const all = shapes.map(F => { const [X, Y] = [0, 1].map(i => F.map(p => p[i])); return [min(...X), max(...X), min(...Y), max(...Y), F]; }), out = [[]];
  const inside = (F, x, y) => F.reduce((odd, p, i) => { const q = F[(i || F.length) - 1]; return p[1] > y !== q[1] > y && x < (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1]) + p[0] ? !odd : odd; }, false);
  for (const p of P) all.some(([a, b, c, d, F]) => p[0] > a && p[0] < b && p[1] > c && p[1] < d && !(p[2] < F.deep) && inside(F, p[0], p[1])) ? out.at(-1).length && out.push([]) : out.at(-1).push(p);
  return out.filter(l => l.length > 1).map(l => way(l)).join('');
}

// ---------- the sheet
export const ink = (cls, d, more = '') => d && `<path class="${cls}" d="${d}"${more && ' ' + more}/>`;
// what is far away is paler, as if there were air in between. much: 1 is here, 0 is gone. It still hides what lies behind it
export const far = (much, inner) => `<g class="far" style="--much:${round(much * 100)}%">${inner}</g>`;
/* A ladder: fields in black and white along a surface, for whatever is counted. us: the borders between the fields */
export const ladder = (at, us, v0, v1, { n = 1, edge = 'line' } = {}) => ink('lit', patch(at, us[0], us.at(-1), v0, v1, n * (us.length - 1))) + ink('dark', us.slice(1).map((u, i) => i % 2 ? '' : patch(at, us[i], u, v0, v1, n)).join(''))
  + ink(edge, [v0, v1].map(v => along(at, v, us[0], us.at(-1), n * (us.length - 1))).join('') + [us[0], us.at(-1)].map(u => across(at, u, v0, v1)).join(''));
/* The three sides of a block that one sees, as places on the sheet: { top, front, side }. from and to are two opposite corners. front is
   turned towards us, side to the right (or to the left, when the eye stands there) */
export function block(see, [x0, y0, z0], [x1, y1, z1], left = false) {
  const s = left ? x0 : x1;
  return { top: [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map(see), front: [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]].map(see), side: [[s, y0, z0], [s, y1, z0], [s, y1, z1], [s, y0, z1]].map(see) };
}
/* A word at a place on the sheet: its middle is there. cls:  left, right  the side that touches the place     up, down  it stands on the place, or hangs from it
   strong  a number or a name that counts     soft  a quieter one     loud  in the colour of the page     on  small, in a field of the drawing, and  dark  if that is bright     clear  on a white one, without the haze that keeps lines away
   large  only in a large window     fine  left out on a phone     close  left out on one that lies
   below: a quieter line under it. It goes along with the word, so that the two never run into each other where the drawing is small. The word
   itself stays at the place then, or with  centre  both of them together */
export const word = ([x, y], text, cls = '', below = '') => `<b class="${cls}${below && ' told'}" style="--x:${r1(x)};--y:${r1(y)}">${text}${below && `<i>${below}</i>`}</b>`;
export const words = list => `<div class="words" aria-hidden="true">${list.filter(Boolean).join('')}</div>`;
