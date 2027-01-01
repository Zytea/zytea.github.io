/* From one repo to the next: aboard the station that they are building (the wheel on the wall). One stands close to its ring, where two modules
   meet. The one on the left is the repo of this page. The next one has its name on the hull and a round window, and behind the window is its
   cover. The hull is a picture, worked out by tools/scenes/hull.py; here is the same camera once more, for everything that is painted on the
   hull or stands on it. The hour of the sky is the hour in which the next repo hangs on the wall. */
import { RAD, smooth, TAU } from '../site/js/draw.js';
import { branches, inOrder } from '../site/js/lists.js';
import { coverOf } from './covers.mjs';
import { dots } from './ends.mjs';
import { css, html, picture, star } from './parts.mjs';
import { title, titleSvg } from '../site/js/type.js';

/* ---------- the hours of the wall. The first terms hang in the day, the last one in the night */
export const MORNING = ['#c3cad6', '#d6dbe4'], HOURS = { day: ['#d6dbe4', '#e4e6ec'], evening: ['#3d4a61', '#2b374b'], night: ['#212b3d', '#191f2c'] },
  hourOf = (k, n) => k && k === n - 1 ? 'night' : k / Math.max(1, n - 1) < .4 ? 'day' : 'evening';

/* ---------- the camera. The ring has the radius 1 and stands level; t goes along it, 0 is nearest to us and to the right it grows; up goes round
   the tube, 0 is what is turned to us. Both are angles. The picture is 1600 x 860 */
const T = .094, D = .4, E = 21 * RAD, F = 1030, ROLL = -5 * RAD, MX = 880, MY = 424, STEP = TAU / 26, AT = 8.6 * RAD, RIM = .0635, GLASS = .0535,
  EYE = [0, -1 - D * Math.cos(E), D * Math.sin(E)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = v => v.map(c => c / Math.hypot(...v)), plus = (a, ...more) => a.map((c, i) => c + more.reduce((s, [v, k]) => s + v[i] * k, 0)),
  AHEAD = [0, Math.cos(E), -Math.sin(E)], ABOVE = [0, Math.sin(E), Math.cos(E)];
function seen(p) {
  const q = plus(p, [EYE, -1]), k = F / dot(q, AHEAD), a = q[0] * k, b = dot(q, ABOVE) * k;
  return [MX + a * Math.cos(ROLL) + b * Math.sin(ROLL), MY + a * Math.sin(ROLL) - b * Math.cos(ROLL)];
}
const onHull = (t, up, thick = T) => seen([(1 + thick * Math.cos(up + E)) * Math.sin(t), -(1 + thick * Math.cos(up + E)) * Math.cos(t), thick * Math.sin(up + E)]);
// the round window: a short tube on the joint of two modules, turned to us
const out = [Math.sin(AT), -Math.cos(AT), 0], along = [Math.cos(AT), Math.sin(AT), 0], to = plus(EYE, [out, -1]), axis = unit(plus(to, [along, -dot(to, along)])), over = (v => v[2] < 0 ? v.map(c => -c) : v)(cross(along, axis)),
  onWindow = (a, r, high) => seen(plus(out, [axis, T + high], [along, r * Math.cos(a)], [over, r * Math.sin(a)]));
const pane = (list => { const [x0, x1, y0, y1] = [0, 1].flatMap(i => [Math.min(...list.map(p => p[i])), Math.max(...list.map(p => p[i]))]); return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; })(Array.from({ length: 60 }, (_, i) => onWindow(i * TAU / 60, GLASS, -.012)));
// the highest point of the hull at t, where somebody can stand
const ridge = t => Array.from({ length: 50 }, (_, i) => onHull(t, (50 + i) * RAD)).reduce((a, b) => b[1] < a[1] ? b : a);

const put = p => p.map(v => +v.toFixed(1)).join(' ');
// a line on the hull, bent as much as the hull is there
function bent(list, place, closed) {
  const all = [place(...list[0])], ends = closed ? [...list, list[0]] : list;
  const go = (a, b, pa, pb, deep) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], pm = place(...m);
    if (deep < 6 && Math.hypot(pm[0] - (pa[0] + pb[0]) / 2, pm[1] - (pa[1] + pb[1]) / 2) > .16) { go(a, m, pa, pm, deep + 1); go(m, b, pm, pb, deep + 1); } else all.push(pb);
  };
  for (let i = 1; i < ends.length; i++) go(ends[i - 1], ends[i], all.at(-1), place(...ends[i]), 0);
  if (closed) all.pop();
  return 'M' + all.map(put).join('L') + (closed ? 'Z' : '');
}
// letters and digits of a name may stand in two rows
const rows = name => name.toUpperCase().replace(/([A-Z])(?=\d)/, '$1\u200b').replace(/-/g, '-\u200b');
/* a name in the middle of a module (0: the one with the window, -1: the one before it), as large as it can be there: one outline for each stroke */
function painted(name, module, turned) {
  const text = rows(name), WIDE = .152, HIGH = 53 * RAD,
    best = [12, 16, 20, 24, 28, 34, 42, 60, 90].map(most => title(text, { weight: .7, most })).map(t => ({ ...t, size: Math.min(WIDE / (t.w + .7), HIGH / (t.h + .7) * T / (1 + T)) })).reduce((a, b) => b.size > a.size * 1.02 ? b : a),
    mid = AT - STEP + .0205 + (STEP - .0205 - RIM - .012) / 2 + module * STEP + (module ? .024 : 0), size = best.size,
    place = (x, y) => { const t = (x - best.w / 2) * size, up = (best.h / 2 - y) * size * (1 + T) / T - 1.5 * RAD; return turned ? (([a, b]) => [1600 - a, b])(onHull(mid - t, up)) : onHull(mid + t, up); };
  return best.paths.map(p => bent(p.slice(1, -1).split('L').map(q => q.split(' ').map(Number)), place, true));
}

/* from: the colour in which the page ends. path: the repo of this page. to: the next one, as repos.mjs gives it to end() */
const AIR = {
  day: { ground: '#dde2ea', air: ['#cdd4df', '#c2cad8', '#d3dae4', '#dde2ea'], fall: '22svh', cloud: 'summer' },
  evening: { ground: '#2c384d', dark: true, air: ['#a9b0bf', '#7c879b', '#56637b', '#465470', '#3a4760', '#2c384d'], fall: '52svh', cloud: 'evening' },
  night: { ground: '#192130', dark: true, air: ['#a4adbd', '#6d798f', '#404d64', '#29354a', '#222c40', '#192130'], fall: '52svh', cloud: 'winter-sky' }
};
export function aboard(site, { from, path, to }) {
  const all = inOrder(site.repos).filter(r => r.page), terms = branches(site.repos.filter(r => r.page)), at = all.findIndex(r => r.page === to.href), next = all[at], here = all.find(r => r.page === path),
    hour = hourOf(terms.findIndex(t => t.list.includes(next)), terms.length), { ground, dark, air, fall, cloud } = AIR[hour], turned = at % 2 === 0, c = coverOf(next),
    side = ([x, y]) => [turned ? 1600 - x : x, y], x0 = turned ? 1600 - pane.x - pane.w : pane.x,
    // the way she goes: from where she stands down to the rail, along it, and to the window. On a phone she stands closer to it
    end = AT + RIM * Math.cos(152 * RAD) / (1 + T), [far, near] = [-6.7, 3.8].map(at => ({ at: side(ridge(at * RAD)).map(v => +v.toFixed(1)), way: Array.from({ length: 41 }, (_, i) => { const s = i / 40, down = at < 0 ? .3 : .55; return side(onHull(at * RAD + (end - at * RAD) * s, (74 - 40 * smooth(0, down, s) - 14 * smooth(.8, 1, s)) * RAD)); }) })),
    letters = (cls, list) => `<g class="${cls}">${list.map((d, i) => `<path style="--i:${i}" d="${d}"/>`).join('')}</g>`;
  return {
    name: `module is-${hour}${turned ? ' is-turned' : ''}`, ground, dark, fall, air: [from, ...air], hers: [cloud, 'visitor'],
    back: html`${hour === 'night' && dots(at + 60, 220, 1600, 700)}${site.pictures[cloud] && picture(site, cloud, { cls: 'far-clouds', sizes: '(max-aspect-ratio: 5/4) 220vw, 130vw' })}`,
    word: html`<span class="far-hull" style="${css({ '--lit': c.lit || c.ground[0], '--ax': far.at[0], '--ay': far.at[1], '--bx': near.at[0], '--by': near.at[1] })}">
      <i class="door" style="${css({ left: (x0 - 5) / 16 + '%', top: (pane.y - 5) / 8.6 + '%', '--broad-as': +(pane.w + 10).toFixed(1), '--high-as': +(pane.h + 10).toFixed(1) })}">${to.art}</i>
      ${picture(site, 'hull-' + hour, { cls: 'far-side', sizes: '(max-aspect-ratio: 5/4) 180vw, 100vw' })}
      <i class="far-gleam" style="${css({ left: (x0 + pane.w / 2) / 16 + '%', top: (pane.y + pane.h / 2) / 8.6 + '%' })}"></i>
      <svg class="far-paint" viewBox="0 0 1600 860">${here && letters('is-here', painted(here.short || here.name, -1, turned))}${letters('is-next', painted(next.short || next.name, 0, turned))}${[far, near].map((w, i) => `<path class="far-way${i ? ' is-near' : ''}" d="M${w.way.map(put).join('L')}"/>`).join('')}</svg>
      ${site.pictures.visitor && picture(site, 'visitor', { cls: 'far-walks', sizes: '60px' })}
      ${star(0, 0, 'calc(74 * var(--q))', { cls: 'far-here', alive: 1.5 })}
    </span><span class="is-high">${titleSvg(rows(next.short || next.name), { weight: .8, most: 62 })}</span>`
  };
}
