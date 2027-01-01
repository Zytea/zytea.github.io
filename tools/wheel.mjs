/* The wheel at the head of the wall: a station that is being built, one module for every repo. It is a ring of tubes, seen from a
   little above through a real camera, so its near side is larger. What is built is shaded; what is still to come is only drawn, and
   the next module drifts towards the place where it will dock. Every module has a call-out that leads to its repo. */
import { chance, RAD, TAU } from '../site/js/draw.js';
import { esc } from './parts.mjs';
import { contrast, lch, over } from './colour.mjs';

const THICK = .094, HIGH = 17.5 * RAD, FAR = 2.7, ROLL = -7 * RAD, SIZE = 474, MID = [880, 404], LIGHT = (v => v.map(a => a / Math.hypot(...v)))([-.66, -.26, .7]),
  EYE = [0, -FAR * Math.cos(HIGH), FAR * Math.sin(HIGH)], round = v => Math.round(v * 10) / 10,
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mod = (a, n) => (a % n + n) % n;
// from the space of the station (x to the right, y away from us, z up; the radius of the ring is 1) onto a window of 1600 x 860
export function seen([x, y, z]) {
  const deep = y * Math.cos(HIGH) - z * Math.sin(HIGH) + FAR, k = SIZE * FAR / deep, a = x * k, b = -(y * Math.sin(HIGH) + z * Math.cos(HIGH)) * k;
  return [MID[0] + a * Math.cos(ROLL) - b * Math.sin(ROLL), MID[1] + a * Math.sin(ROLL) + b * Math.cos(ROLL)];
}
// a point on the tube: t goes round the station, p round the tube
const at = (t, p, thick = THICK, r = 1) => [(r + thick * Math.cos(p)) * Math.cos(t), (r + thick * Math.cos(p)) * Math.sin(t), thick * Math.sin(p)],
  facing = (t, p) => [Math.cos(p) * Math.cos(t), Math.cos(p) * Math.sin(t), Math.sin(p)],
  // one sees the half of the tube that is turned to the eye: from this angle on, half a turn, given as a part of 1
  side = (t, k) => { const v = EYE.map((e, i) => e - at(t, 0, 0)[i]); return Math.atan2(v[2], v[0] * Math.cos(t) + v[1] * Math.sin(t)) - Math.PI / 2 + Math.PI * k; },
  steps = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n),
  path = (list, close) => 'M' + list.map(q => seen(q).map(round).join(' ')).join('L') + (close ? 'z' : ''),
  // the outline of a piece of tube: its ends are round
  piece = (a, b, thick = THICK, r = 1) => path([...steps(a, b, 4).map(t => [t, 0]), ...steps(.1, .9, 8).map(k => [b, k]), ...steps(b, a, 4).map(t => [t, 1]), ...steps(.9, .1, 8).map(k => [a, k])].map(([t, k]) => at(t, side(t, k), thick, r)), true),
  flat = (r, a, b, n, z = 0) => steps(a, b, n).map(t => [r * Math.cos(t), r * Math.sin(t), z]);
const TONES = ['#5d6a83', '#6f7c94', '#8390a7', '#99a5b8', '#afb9c9', '#c4ccd8', '#d8dee7', '#e9edf3', '#f6f8fb'];

/* one module: a piece of tube in bands of light, with its number on the side, two rows of windows and a collar at each end */
function module({ name, id, lit, spark }, a, b, i, first) {
  const bands = TONES.length, mid = (a + b) / 2, near = Math.sin(mid) < -.1, out = [], along = (k, from = a, to = b, thick = THICK) => path(steps(from, to, 5).map(t => at(t, side(t, k), thick))),
    [p, q] = [a, b].map(t => seen(at(t, side(t, .3)))), long = Math.hypot(p[0] - q[0], p[1] - q[1]), size = Math.min(21, long / 6.3), pale = dot(facing(mid, side(mid, .33)), LIGHT) < .3,
    tone = k => TONES[Math.min(bands - 1, Math.round((.1 + .98 * Math.max(0, dot(facing(mid, side(mid, k)), LIGHT))) * (bands - 1)))], lamp = over(tone(.29), lit), turns = contrast(lamp, pale ? '#ffffff' : '#131a27') < contrast(lamp, pale ? '#131a27' : '#ffffff');      // in the colour of its cover a module may want its number in the other colour
  for (let k = 0; k < bands; k++) {
    out.push(`<path fill="${tone((k + .5) / bands)}" d="${path([...steps(a, b, 4).map(t => at(t, side(t, k / bands))), ...steps(b, a, 4).map(t => at(t, side(t, Math.min(1, (k + 1.1) / bands))))], true)}"/>`);
  }
  const across = (t, from = 0, to = 1, thick = THICK) => path(steps(from, to, 10).map(k => at(t, side(t, k), thick)));
  const [light, much] = lch(lit), white = light > .93 && much < .06;                 // the light of a white cover is not seen on a white hull: its windows and its number light up instead
  return `<g class="m${first ? ' is-lit' : ''}${white ? ' is-white' : ''}" data-m="${esc(id)}" style="--lit:${lit}${white ? `;--spark:${spark}` : ''}">${out.join('')}<path class="tint" d="${piece(a, b)}"/><path class="hatch" d="${
    [.035, .07, .11, .16].map(k => along(k)).join('')}"/><path class="seam" d="${[.25, .5, .75].map(s => across(a + (b - a) * s, .5, .97)).join('')}${along(.52)}${along(.9)}"/><path class="glass" d="${along(.72, a + .024, b - .024)}${along(.8, a + .05, b - .05)}"/><path class="collar" d="${
    [a + .004, a + .02, b - .02, b - .004].map(t => across(t, 0, 1, THICK * 1.07)).join('')}"/>${near && size > 9 ? `<path id="w${i}" fill="none" d="${along(.29)}"/><text class="no${pale ? ' is-pale' : ''}${turns ? ' turns' : ''}" style="font-size:${round(size)}px"><textPath href="#w${i}" startOffset="50%" text-anchor="middle">${esc(name)}</textPath></text>` : ''}</g>`;
}
// the short neck between two modules
const neck = t => `<path class="neck" d="${piece(t - .018, t + .018, THICK * .86)}"/>`;

/* repos: { name, id, href, title, lit, spark }, the newest first. room: how many modules a full turn has */
export function wheel(repos, { gap = -36, room = Math.max(26, repos.length + 9) } = {}) {
  const step = TAU / room, end = gap * RAD, n = repos.length, c = chance(7), stands = t => mod(end - t, TAU) < n * step,
    all = repos.map((r, i) => { const b = end - i * step, a = b - step; return { r, mid: (a + b) / 2, deep: Math.sin((a + b) / 2), html: module(r, a + .012, b - .012, i, !i) }; }), necks = Array.from({ length: n - 1 }, (_, i) => neck(end - (i + 1) * step)).join('');
  // the plan: rings with a scale round the whole thing
  const tick = (r, a, long) => path([[r * Math.cos(a), r * Math.sin(a), 0], [(r + long) * Math.cos(a), (r + long) * Math.sin(a), 0]]);
  const scale = Array.from({ length: 180 }, (_, i) => tick(1.17, i * 2 * RAD, i % 15 ? i % 5 ? .014 : .028 : .05)).join(''),
    degrees = Array.from({ length: 12 }, (_, i) => { const t = i * 30 * RAD, [x, y] = seen([1.265 * Math.cos(t), 1.265 * Math.sin(t), 0]); return Math.sin(t) > -.1 && `<text x="${round(x)}" y="${round(y)}" text-anchor="middle" dy=".35em">${String(i * 30).padStart(3, '0')}</text>`; }).filter(Boolean).join('');
  // where nothing is built yet: ribs and rails, that get fainter with the distance from the last module
  const left = room - n, ghost = Array.from({ length: left }, (_, i) => {
    const t = end + (i + 1) * step, fade = round(Math.max(.2, 1 - i / (left * .6)) * 10) / 10, close = i < 3;
    return `<g style="opacity:${fade}"><path class="rib" d="${[...close ? [t - step * .66, t - step * .33] : [], t].map(s => path(steps(0, TAU, 22).map(p => at(s, p)), true)).join('')}"/>${i < left * .7 ? `<path class="rail" d="${steps(0, 330, close ? 11 : 5).map(p => path([t - step, t - step / 2, t].map(s => at(s, p * RAD)))).join('')}"/>` : ''}</g>`;
  }).join('');
  // the guides that the next module slides in on
  const guides = `<path class="guides" d="${[20, 110, 200, 290].map(p => path([at(end - .01, p * RAD, THICK * .95), at(end + step * .5, p * RAD, THICK * .95)])).join('')}"/>`;
  // six spokes; a spoke stands when the module at its end does
  const spokes = Array.from({ length: 6 }, (_, i) => {
    const t = (i * 60 - 76) * RAD, w = .016, [sx, sy] = [-Math.sin(t) * w, Math.cos(t) * w], on = (r, s, z = 0) => [r * Math.cos(t) + s * sx, r * Math.sin(t) + s * sy, z];
    return { deep: Math.sin(t) * .5, html: `<g class="spoke${stands(t) ? '' : ' is-plan'}"><path class="body" d="${path([on(.15, 1), on(1 - THICK, 1), on(1 - THICK, -1), on(.15, -1)], true)}"/><path class="rungs" d="${steps(.2, .86, 22).map(r => path([on(r, -1), on(r + .015, 1), on(r + .03, -1)])).join('')}"/></g>` };
  });
  // the mirrors round the hub, open where the wheel is open
  const M = 72, panels = Array.from({ length: M }, (_, i) => { const a = i * TAU / M, on = stands(a + .3); return `<path class="panel${on ? '' : ' is-plan'}"${on ? ` style="opacity:${round((.5 + c() * .5) * 10) / 10}"` : ''} d="${path([...flat(.34, a + .007, a + TAU / M - .007, 1, .03), ...flat(.5, a + TAU / M - .007, a + .007, 1, -.03)], true)}"/>`; }).join('');
  // the hub: a drum on an axle, and a ball where the ships dock
  const ring = (r, z) => path(flat(r, 0, TAU, 44, z), true), wall = (r, a, b) => path([[-r, 0, a], [r, 0, a], [r, 0, b], [-r, 0, b]], true), [bx, by] = seen([0, 0, .17]);
  const hub = `<g class="hub"><path class="axle" d="${wall(.009, -.42, .5)}${wall(.03, .3, .32)}${wall(.02, .4, .41)}"/><path d="${ring(.15, -.09)}"/><path class="drum" d="${wall(.15, -.09, .06)}"/><path class="lines" d="${[-.07, -.05, -.03, -.01, .01, .03].map(z => path(flat(.15, -Math.PI, 0, 20, z))).join('')}${steps(-170, -10, 16).map(a => path([[.15 * Math.cos(a * RAD), .15 * Math.sin(a * RAD), -.03], [.15 * Math.cos(a * RAD), .15 * Math.sin(a * RAD), .03]])).join('')}"/><path class="top" d="${ring(.15, .06)}"/><path class="lines" d="${ring(.11, .06)}${ring(.09, .06)}"/><circle cx="${round(bx)}" cy="${round(by)}" r="${round(.062 * SIZE)}"/><path class="lines" d="${ring(.062, .17)}${ring(.05, .2)}${ring(.05, .14)}"/></g>`;
  const pieces = [...all, ...spokes].sort((a, b) => b.deep - a.deep), back = pieces.filter(p => p.deep > 0), front = pieces.filter(p => p.deep <= 0), html = list => list.map(p => p.html).join('');
  // the next one drifts in from outside
  const R = 1.3, t0 = end + step * 1.45, s0 = t0 - step / 2, s1 = t0 + step / 2, far = (t, k) => at(t, side(t, k), THICK, R),
    next = `<g class="next"><path d="${piece(s0, s1, THICK, R)}"/><path d="${[s0, s1].map(s => path(steps(0, TAU, 22).map(p => at(s, p, THICK, R)), true)).join('')}${[.25, .5, .75].map(k => path(steps(s0, s1, 4).map(t => far(t, k)))).join('')}"/><path class="way" d="${path([at(s0 - .02, 0, 0, R), at(end + step * .5, 0, 0, 1.12)])}"/></g>`;
  // the call-outs: the names stand in two rows below the wheel, in the order of the modules, and a line leads from each module to its name. There
  // is room for thirteen, the newest; the others turn their backs to us, and have their covers below
  const [left_, right_] = [185, 1486], named = all.slice(0, 13), m = named.length, lines = Math.ceil(m * 200 / (right_ - left_)), calls = named.map(({ r, mid }, i) => {
    const x = m > 1 ? right_ - i * (right_ - left_) / (m - 1) : 800, y = 742 + (i % lines) * 56, from = seen(at(mid, side(mid, .03)));
    return { ...r, from, to: [x, y] };
  });
  return {
    svg: `<svg class="wheel" viewBox="0 0 1600 860" aria-hidden="true"><g class="built" id="wheel"><g class="plan"><path d="${ring(1.17, 0)}"/><path class="is-dashed" d="${ring(1, 0)}"/><path d="${scale}"/>${degrees}</g><g class="ghost">${ghost}</g>${
      html(back)}<g>${panels}</g>${hub}${necks}${guides}${html(front)}${next}</g><g class="lines">${calls.map(k => `<path data-m="${esc(k.id)}" d="M${k.from.map(round).join(' ')}L${round(k.to[0])} ${726}V${k.to[1] - 6}"/>`).join('')}</g></svg>`,
    calls, spark: seen(at(end + .01, side(end, .45))), next: [1524, Math.min(...steps(0, 1, 8).map(k => seen(far(t0, k))[1]))]
  };
}
