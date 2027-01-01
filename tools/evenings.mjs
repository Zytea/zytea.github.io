/* The evening of a text: Jupiter and its four large moons as they stood at nine o'clock on its day (site/js/jupiter.js has the
   sums). It is drawn large on the cover of a text, and near or far beside its name in the list. Everything here is only drawing: the
   colours are variables, and site/css/writing.css has the light.

     planet(...)          Jupiter and its moons, each once, as symbols that the page keeps
     cover(ms, hop)       the evening as large as the window
     poster(ms)           the evening in the list for whoever has no scripts: with them site/js/night.js draws it
     almanac(ms, days)    the days after it, in the margin of its text
     beside(ms, hop)      the evening of a neighbour, at the end of a text
     SKIES                the skies of content/skies.mjs with all their colours */
import HUES from '../content/skies.mjs';
import { RAD, chance, clamp, clock } from '../site/js/draw.js';
import { along, drawn, isSeen, moonsAt } from '../site/js/jupiter.js';
import { between, hex } from './colour.mjs';
import { css, html } from './parts.mjs';

const round = v => +v.toFixed(1);

/* ---------- a sky from its two hues. A page takes these from it:
     sky        the colours behind Jupiter, as a CSS background. ground: the one at the very top, for the menu
     ink        words on it
     globe      Jupiter, from its brightest zone to its darkest belt: six colours
     air        the light around it
     melt       the colour through which this sky turns into the paper. dim: what lies thinly over the paper where it is darker than in its middle
     paper      the page below it, where one reads. deep: words there, quiet: quieter ones, mark: links, card: tables
     fall       the colours through which the end of that page sinks into the night
     plate      the large area in a live drawing, and what stands out in it
   Shadows are cool: from the light of a sky by way of its paper into the night the hue goes on and on towards the blue of the night, so there is neither
   cream nor brown on the page of a warm sky */
function skyOf({ light, shade, dark = false }) {
  const tint = (l, much, t) => hex(l, much, between(light, shade, t)), cool = (l, much, t) => hex(l, much, between(between(light, shade, .4), 262, t)),         // t: 0 is its light, 1 its shade or the night
    ground = dark ? tint(.225, .03, 1) : tint(.735, .032, 1);
  return {
    dark, ground, ink: dark ? '#fbfbfc' : tint(.235, .03, 1),
    sky: dark
      ? `radial-gradient(ellipse 80% 92% at 78% 104%, ${tint(.87, .03, 0)} 0, ${tint(.67, .036, .2)} 34%, ${tint(.46, .036, .6)}00 82%), linear-gradient(166deg, ${ground} 0, ${tint(.33, .034, .85)} 48%, ${tint(.5, .036, .6)} 100%)`
      : `radial-gradient(ellipse 80% 96% at 80% 82%, ${tint(.985, .008, 0)} 0, ${tint(.945, .014, .1)} 32%, ${tint(.87, .02, .4)}00 82%), linear-gradient(162deg, ${ground} 0, ${tint(.8, .028, .7)} 45%, ${tint(.9, .016, .2)} 100%)`,
    globe: [[.965, .014], [.9, .032], [.79, .048], [.62, .062], [.46, .055], [.3, .034]].map(([l, much]) => hex(l, much, between(62, light, .1))),
    air: dark ? hex(.88, .05, 74) : tint(.985, .012, 0), melt: cool(.875, .0145, .16), dim: cool(.46, .03, .36),
    paper: cool(.946, .0145, .62), deep: cool(.225, .028, .8), quiet: cool(.415, .03, .8), mark: '#ad3218', card: cool(.905, .018, .62),
    fall: [[.915, .013, .64], [.84, .017, .68], [.72, .02, .74], [.58, .023, .8], [.45, .025, .87], [.335, .025, .94], [.25, .022, 1]].map(([l, much, t]) => cool(l, much, t)), plate: [tint(.835, .022, .1), '#b52f1a']
  };
}
export const SKIES = Object.fromEntries(Object.entries(HUES).map(([name, sky]) => [name, skyOf(sky)]));

/* ---------- the globe, 100 units from its middle to its edge. Its north pole leans towards us, so that its belts are bent and one
   sees that it is round. Its belts lie where those of Jupiter lie, from north to south: [latitude at which one begins, which of the
   six colours, how much its edge winds, in degrees] */
const LEAN = 15 * RAD, BELTS = [
  [64, 4, .5], [55, 5, .7], [47, 3, .8], [41, 5, .9], [36, 2, .8], [30.5, 4, 1], [25, 1, .7], [18, 6, 1.4], [9.5, 3, 1.4], [6.5, 1, 1.1], [1.5, 2, .6], [-2, 1, .7],
  [-7, 3, 1], [-9, 6, 1.1], [-13.5, 4, .9], [-16.5, 6, 1], [-21, 1, 1], [-28, 4, 1], [-34, 2, .8], [-41, 5, .8], [-50, 3, .6], [-58, 4, .6]
];
const spot = (lat, lon) => [100 * Math.cos(lat) * Math.sin(lon), 100 * (Math.cos(lat) * Math.cos(lon) * Math.sin(LEAN) - Math.sin(lat) * Math.cos(LEAN))];
// a line round the globe at a latitude, as far as one sees it: a soft curve through the middles between its points
function round_(lat, much, any, from = -1, to = 1) {
  const end = Math.acos(clamp(-Math.tan(lat * RAD) * Math.tan(LEAN), -1, 1)), waves = [6, 11, 17].map((n, i) => [n + any() * 3, any() * 7, [.55, .4, .3][i]]),
    n = Math.ceil((to - from) * 14), P = [];
  for (let i = 0; i <= n; i++) {
    const lon = end * (from + (to - from) * i / n);
    P.push(spot((lat + much * waves.reduce((sum, [k, at, high]) => sum + high * Math.sin(k * lon + at), 0)) * RAD, lon).map(round));
  }
  const middle = (a, b) => [round((a[0] + b[0]) / 2), round((a[1] + b[1]) / 2)];
  return { first: P[0], last: P.at(-1), d: `${middle(P[0], P[1]).join(' ')}${P.slice(1, -1).map((p, i) => `Q${p.join(' ')} ${middle(p, P[i + 2]).join(' ')}`).join('')}` };
}
// list, clouds: other belts, for a planet that one sees from nearer (tools/now.mjs)
export function belts(list = BELTS, clouds = 18) {
  const any = chance(1610);
  return html`
      <path style="fill:var(--j5)" d="M-100-100H100V100H-100z"/>
      ${list.map(([lat, colour, much]) => {
        const { first, last, d } = round_(lat, much, any);
        // every belt covers what lies south of it, and the next one covers that again
        return `<path style="fill:var(--j${colour})" d="M-110 ${first[1]}L${d}L110 ${last[1]}V110H-110z"/>`;
      })}
      <g fill="none" stroke-linecap="round">${Array.from({ length: clouds }, () => {
        // thin clouds that the wind has drawn out along the belts
        const lat = any() * 90 - 46, from = any() * 1.5 - .95, { d } = round_(lat, .4, any, from, Math.min(.96, from + .3 + any() * .8));
        return `<path style="stroke:var(--j${any() < .6 ? 1 : 3})" stroke-width="${round(.3 + any() * .6)}" opacity="${round(.4 + any() * .4)}" d="M${d}"/>`;
      })}</g>`;
}
const use = id => `<use href="#${id}" width="200" height="200"/>`, picture = (inside, cls) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 200 200" aria-hidden="true">${inside}</svg>`,
  // a moon in its place. own: its variables for the style sheet, name: what stands beside it
  moon = (m, own, name = '') => `<i class="moon is-${m.name.toLowerCase()}${m.front ? ' is-front' : ''}" style="${css(own)}">${picture(use(m.name.toLowerCase()))}${name}</i>`;
/* ---------- the cover (see drawn() in site/js/jupiter.js). hop: the text whose Jupiter this is; from one page to the next it grows, or shrinks, into the other
   one of that text */
export function cover(ms, hop) {
  const { side, own, moons } = drawn(moonsAt(ms)), seen = moons.filter(isSeen);
  return {
    side, own, moons: seen,
    html: html`
      <div class="evening" style="${css(own)}" aria-hidden="true">
        <i class="way"></i><i class="air"></i>
        ${orb({ hop })}
        ${seen.map(m => moon(m, m.own))}
      </div>`
  };
}

/* ---------- the planet: the same belts, but as fine as one sees them through a large telescope.

     planet(...names)   once on a page, as symbols. #planet: all of it, #net: its lines of latitude and longitude, #night: its shade, when the light comes from the
                        left. And its moons by their names
     orb({...})         one of them. night: with its shade, lines: with those lines on what has no light
     flow(points)       a soft curve through the middles between points, in the shortest way of writing it down: after its first piece the browser
                        mirrors the handles by itself. close: it comes back to its beginning. n: how many digits behind the point */
const short = (v, n) => { const s = v.toFixed(n).replace(/\.?0+$/, ''); return s === '-0' || s === '' ? '0' : s.replace(/^(-?)0\./, '$1.'); },
  pair = (a, b, n = 2) => { const p = short(a, n), q = short(b, n); return p + (q[0] === '-' ? '' : ' ') + q; };
function flow(points, close, n = 2) {
  const P = close ? [...points, points[0], points[1]] : points, at = P.slice(1).map((q, i) => [(P[i][0] + q[0]) / 2, (P[i][1] + q[1]) / 2]);
  let [x, y] = at[0].map(round), d = `${pair(x, y, 1)}q${pair(P[1][0] - x, P[1][1] - y, n)}`;
  at.slice(1).forEach((p, i) => { const a = +(p[0] - x).toFixed(n), b = +(p[1] - y).toFixed(n); d += (i === 1 ? 't' : ' ') + pair(a, b, n); x += a; y += b; });
  return d.replace(/ -/g, '-') + (close ? 'z' : '');
}
const { sin, cos, abs, exp, min, max } = Math, all = (n, f) => Array.from({ length: n }, (_, i) => f(i)), on = (lat, lon) => spot(lat * RAD, lon),
  seenTo = lat => Math.acos(clamp(-Math.tan(lat * RAD) * Math.tan(LEAN), -1, 1)),
  // the great storm, and where each belt begins: [latitude, tone from 1 to 6, how much of the cool grey of the poles is in it]
  STORM = { lat: -22.6, lon: -.46, wide: .215, high: 6.2 }, STRATA = [
    [66, 4.6, 46], [58, 4.2, 38], [52, 4.7, 28], [47.5, 3.7, 20], [43.5, 4.3, 14], [40, 3], [36.5, 2.2], [33, 2.7], [31, 3.9], [28.4, 4.4], [26.2, 3], [24.8, 1.5], [21.6, 1.1], [18.6, 2.4],
    [17.2, 4.3], [14.8, 5.1], [12, 5.75], [9.2, 5.1], [7.4, 3.1], [6.2, 1.7], [4.4, 1.05], [1.6, 1.8], [.4, 2.4], [-1, 1.6], [-2.6, 1.05], [-6, 2], [-7.3, 3.8], [-8.8, 5.35], [-10.8, 4.8], [-12.6, 3.4],
    [-14, 4.2], [-15.8, 5.3], [-18, 4.7], [-19.8, 2.8], [-21, 1.3], [-24, 1.05], [-28, 2.3], [-29.4, 4], [-32, 3.1], [-33.6, 2], [-37, 3.2], [-38.8, 4.5], [-41.4, 3.4], [-43.6, 2.6], [-47, 4, 18], [-50.6, 3.3, 24], [-55, 4.4, 34], [-61, 4, 42], [-68, 4.7, 48]
  ];
// how far the wind has carried the clouds from their latitude, in degrees: nearly the same for all that lie beside each other, so nothing crosses
const wind = chance(1610), WAVES = [3.1, 5.3, 7.7, 11, 14.3, 19, 23, 29, 37, 43, 57].map((k, i) => ({ k: k + wind(), at: wind() * 7, by: (wind() - .5) * .5, high: [.62, .56, .52, .42, .36, .32, .25, .18, .13, .1, .08][i] })),
  wild = (lat, at, wide) => exp(-(((lat - at) / wide) ** 2));
function drift(lat, lon) {
  const d = WAVES.reduce((sum, w) => sum + w.high * sin(w.k * lon + w.at + lat * w.by), 0) * (.45 + .75 * wild(lat, 7, 4.5) + .85 * wild(lat, -14, 6) + .3 * wild(lat, 27, 6) + .36 * wild(lat, -38, 6)),
    // round the great storm everything makes way
    v = (lat - STORM.lat) / STORM.high, near = exp(-((abs((lon - STORM.lon) / STORM.wide) / 1.32) ** 2.6));
  return d * (1 - .7 * near * exp(-(v * v) / 2)) + near * Math.sign(v || 1) * STORM.high * 1.02 * exp(-((max(0, abs(v) - .25) / 1.25) ** 2)) * min(1, abs(v) * 1.4);
}
// a line round the planet at a latitude, from one place to another: -1 and 1 are the ends of what one sees of it
function belt(lat, from = -1, to = 1, step = .1) {
  const end = seenTo(lat), n = max(4, Math.ceil((to - from) * end / step));
  return all(n + 1, i => { const lon = end * (from + (to - from) * i / n); return on(lat + drift(lat, lon), lon); });
}
const tone = (t, cool) => {
    const a = Math.floor(t), k = Math.round((t - a) * 100), c = k ? `color-mix(in oklab,var(--j${a + 1}) ${k}%,var(--j${a}))` : `var(--j${a})`;
    return cool ? `color-mix(in oklab,var(--jc) ${cool}%,${c})` : c;
  },
  area = (colour, d, opacity) => `<path style="fill:${colour}"${opacity ? ` opacity="${opacity}"` : ''} d="${d}"/>`,
  thread = (colour, wide, opacity, d) => `<path style="stroke:${colour}" stroke-width="${wide}" opacity="${opacity}" d="${d}"/>`,
  ring = (n, lat, lon, high, wide) => 'M' + flow(all(n, i => { const a = i / n * 2 * Math.PI; return on(lat + high * sin(a), lon + wide * cos(a)); }), true);
function clouds() {
  const any = chance(77), out = [area(tone(4.9, 50), 'M-100-100H100V100H-100z')];
  for (const [lat, t, cool] of STRATA) {
    const P = belt(lat);
    out.push(area(tone(t, cool), `M-110 ${short(P[0][1], 1)}L${flow(P)}L110 ${short(P.at(-1)[1], 1)}V110H-110z`));
  }
  // light and dark threads that the wind draws out along the belts. The broad ones make a belt paler here and darker there. All of them come a second
  // time, mirrored: they are too many to find that out
  const threads = all(7, () => '');
  for (let i = 0; i < 330; i++) {
    const lat = 60 - 120 * any(), from = any() * 1.75 - .95, long = .06 + .7 * any() ** 2.2;
    threads[i % 7] += 'M' + flow(belt(lat, max(-.92, from), min(.93, from + long), .13));
  }
  out.push(`<g id="threads" fill="none" stroke-linecap="round">${[[1, .3, .6], [1.2, .85, .24], [5.2, .26, .5], [5.4, .7, .17], [3.4, .5, .36], [1.4, 2.6, .13], [5, 2.2, .1]].map(([t, wide, o], i) => thread(tone(t), wide, o, threads[i])).join('')}</g><use href="#threads" transform="scale(-1 1)"/>`);
  // a hook: what the wind tears off the edge of a belt and carries along. way: 1 hangs to the south, -1 to the north
  const HOOK = [[0, .055], [-.8, .014], [-2.2, -.02], [-3.6, -.07], [-4.5, -.14], [-4.9, -.22], [-4.95, -.32], [-4.5, -.24], [-3.8, -.16], [-2.6, -.085], [-1.2, -.05], [0, -.045]],
    hook = (lat, lon, big, way = 1, long = big) => 'M' + flow(HOOK.map(([a, b]) => on(lat + way * a * big + drift(lat - way, lon + b * long) * .8, lon + b * long)), true);
  out.push(area('var(--jc)', all(11, k => hook(7.4, -1.46 + k * .275 + any() * .14, .55 + any() * .85)).join(''), .62),
    // behind the great storm the wind breaks into billows
    area(tone(1.8), all(13, k => hook(-17.8 + any() * 1.6, STORM.lon + .3 + k * .115 + any() * .05, (.62 + any() * .4) * (1 - k * .03), -1, .42 + any() * .24)).join(''), .62),
    area(tone(5.9), all(9, k => hook(-14.4 + any(), STORM.lon + .36 + k * .16 + any() * .08, .34 + any() * .3, 1, .5 + any() * .3)).join(''), .5));
  // the storm: a pale hollow, a body of rose grey, and threads that wind into it
  const oval = s => ring(20, STORM.lat, STORM.lon, STORM.high * s, STORM.wide * s),
    arm = (from, long, a, b) => 'M' + flow(all(20, i => { const k = i / 19, turn = from - k * long, s = a + (b - a) * k; return on(STORM.lat + STORM.high * s * sin(turn), STORM.lon + STORM.wide * s * cos(turn)); }));
  out.push(area(tone(1.05), oval(1.2)), area(tone(3.1), oval(1.02)), area('var(--jr)', oval(.95)), area(tone(2.5), oval(.6), .34), area(tone(4.6), oval(.3), .5), `<g fill="none" stroke-linecap="round">${
    thread(tone(1.3), .34, .5, [.4, 1.9, 3.5, 5.2].map((a, i) => arm(a, 3.6, .93 - i * .05, .5 - i * .07)).join(''))}${
    thread(tone(5.6), .3, .62, [1.1, 2.6, 4.2, 5.8].map((a, i) => arm(a, 4.4, .95 - i * .06, .42 - i * .06)).join(''))}${thread(tone(5.4), .5, .7, arm(-.3, 2.7, 1.04, 1.04))}</g>`);
  // white storms on one line in the south, brown ones in the north, and a thin dark line where the larger belts begin
  const egg = (lat, lon, high, wide) => ring(9, lat + drift(lat, lon) * .8, lon, high, wide);
  out.push(area(tone(1.3), all(9, k => egg(-40.4, -1.25 + k * .29 + any() * .08, 1 + any() * .8, .024 + any() * .03)).join(''), .8),
    area(tone(6), all(6, k => egg(15.8, -1.2 + k * .43 + any() * .24, .5 + any() * .3, .035 + any() * .085)).join(''), .5),
    `<g fill="none">${thread(tone(6), .2, .55, [31, 17.2, 7.4, -7.3, -19.8, -29.4, -38.8].map(lat => 'M' + flow(belt(lat))).join(''))}</g>`);
  return out.join('');
}
const net = () => `<path d="${all(11, i => (i * 15 - 75) * RAD).map(a => 'M' + flow(all(27, i => (89 - i * 178 / 26) * RAD).filter(l => cos(l) * cos(a) * cos(LEAN) + sin(l) * sin(LEAN) > -.02).map(l => spot(l, a)))).join('')}${
  all(11, i => i * 15 - 75).map(l => 'M' + flow(all(20, i => on(l, seenTo(l) * (i / 9.5 - 1))))).join('')}"/>`;
/* Its night. The Sun stands SUN degrees to the left of us, so the night begins at a line from pole to pole, a little to the right of the middle. A circle
   round the left edge that passes through both poles runs along that line, so one gradient is enough */
const SUN = 66, DARK = '#0f1520';
function shade() {
  const fade = (id, stops, more = '', tag = 'linearGradient') => `<${tag} id="${id}"${more}>${stops.map(([at, colour, o = 1]) => `<stop offset="${short(at, 3)}" stop-color="${colour}" stop-opacity="${short(o, 3)}"/>`).join('')}</${tag}>`,
    dusk = all(15, i => [i / 14, DARK, .95 * (1 - max(0, cos(Math.asin(1.41 * i / 14 - 1) + SUN * RAD)) ** .56)]);
  return html`
    <defs>${fade('dusk', dusk, ' gradientUnits="userSpaceOnUse" cx="-100" cy="0" r="141"', 'radialGradient')}${fade('poles', [[.5, DARK, 0], [.84, DARK, .28], [1, DARK, .72]], '', 'radialGradient')}${fade('limb', [[0, '#fff'], [.4, '#fff', 0]])}<clipPath id="round"><circle cx="100" cy="100" r="100"/></clipPath></defs>
    <ellipse cx="-14" rx="150" ry="101" fill="url(#poles)"/><circle r="101" fill="url(#dusk)"/><circle r="99.5" fill="none" stroke="url(#limb)" stroke-width="1.1" opacity=".85"/>`;
}
/* ---------- its four large moons, 100 units from the middle to the edge as well. Io is yellow with sulphur, and its volcanoes are dark. Europa is ice with long cracks in it.
   Ganymede has old dark land and younger bright land, and bright rays where something has struck it, and Callisto is covered with craters, one of them with rings all round.
   What lies where is made up: nobody could tell at this size */
function moons() {
  const any = chance(1610), here = (n, f) => all(n, f).join(''),
    // land: a patch with a ragged coast, rays: what a blow has thrown out. All of it is bent with the ball
    land = (lat, lon, big, flat = 1, n = 11) => { const k = [any() * 7, any() * 7, any() * 7]; return 'M' + flow(all(n, i => { const a = i / n * 2 * Math.PI, r = big * (1 + .26 * sin(2 * a + k[0]) + .2 * sin(3 * a + k[1]) + .14 * sin(5 * a + k[2])); return on(lat + r * flat * sin(a) / RAD, lon + r * cos(a) / cos(lat * RAD)); }), true, 1); },
    crumbs = (n, big, flat = .7) => here(n, () => land(any() * 130 - 65, any() * 2.7 - 1.35, big * (.3 + any() ** 2), flat, 6)),
    crack = (lat, lon, way, long, bend) => 'M' + flow(all(9, i => { const t = i / 8 - .5, a = way + bend * t; return on(lat + long * t * sin(a) / RAD, lon + long * t * cos(a)); }), false, 1),
    rays = (lat, lon, n, long) => here(n, i => { const a = i / n * 2 * Math.PI + any() * .6, l = long * (.3 + .9 * any()), at = (r, by) => on(lat + r * sin(a + by) / RAD, lon + r * cos(a + by) / cos(lat * RAD)); return `M${[at(.03, .5), at(l, 0), at(.03, -.5)].map(p => pair(...p, 1)).join('L')}z`; }),
    ball = (ground, ...parts) => `<circle r="100" fill="${ground}"/>${parts.join('')}`, patch = (colour, opacity, d) => `<path fill="${colour}" opacity="${opacity}" d="${d}"/>`,
    lines = (colour, wide, opacity, d) => `<path fill="none" stroke="${colour}" stroke-width="${wide}" stroke-linecap="round" opacity="${opacity}" d="${d}"/>`,
    circle = (lat, lon, r) => 'M' + flow(all(16, i => { const a = i / 16 * 2 * Math.PI; return on(lat + r * sin(a) / RAD, lon + r * cos(a) / cos(lat * RAD)); }), true, 1);
  return {
    io: () => ball('#d9c78f', patch('#f0e9d0', .8, land(8, -.75, .34, .5) + land(-16, .35, .4, .4) + land(22, .75, .26, .6) + land(-30, -.5, .24, .6) + crumbs(12, .16)), patch('#bd9a5e', .55, land(34, -.2, .32, .5) + land(-42, .5, .34, .5) + land(0, -.18, .2, .8) + crumbs(16, .15)), patch('#9d7b52', .8, land(76, .1, .42, .6) + land(-78, -.2, .46, .6)),
      lines('#b27653', 5, .5, circle(-18, -.42, .22)), patch('#8a6a48', .5, land(-18, -.42, .11) + land(14, .28, .15, .6) + land(-4, .72, .12)), patch('#46362b', .95, land(-18, -.42, .05) + land(14, .28, .07, .6) + land(-4, .72, .055) + here(9, () => land(any() * 100 - 50, any() * 2.2 - 1.2, .02 + .025 * any(), .8, 6)))),
    europa: () => ball('#e9ecee', patch('#cbbfae', .55, land(12, -.4, .46, .42) + land(-26, .3, .5, .36) + land(40, .5, .3, .5) + land(-50, -.6, .28, .6) + crumbs(14, .14)), patch('#fdfefe', .8, land(-4, -.9, .3, .7) + land(28, -.1, .24, .5) + land(-10, .8, .24, .6)),
      lines('#97785f', 1.5, .7, here(9, i => crack(-34 + i * 9 + any() * 8, -.1 + (any() - .5) * .5, -.7 + any() * 1.5, 1.3 + any() * .9, (any() - .5) * 1.1))), lines('#866c5c', .8, .55, here(18, () => crack(any() * 100 - 50, any() * 1.8 - .9, any() * 3, .4 + any() * .9, any() - .5)))),
    ganymede: () => ball('#a59683', patch('#6d5f53', .8, land(28, .42, .5, .62, 15) + land(-6, -.66, .34, .9, 13) + land(-46, .3, .3, .6) + crumbs(9, .16)), patch('#c9bcab', .6, land(-14, .42, .4, .24) + land(8, -.1, .3, .26) + land(52, -.4, .34, .36) + land(-32, -.5, .3, .28) + crumbs(14, .15, .4)), patch('#ebe7df', .55, land(82, 0, .26) + land(-84, 0, .24)),
      patch('#f8f5ef', .8, rays(-30, .12, 15, .42) + rays(18, -.6, 13, .3) + rays(42, .34, 11, .24)), patch('#fff', .95, land(-30, .12, .045) + land(18, -.6, .038) + land(42, .34, .034) + here(8, () => land(any() * 110 - 55, any() * 2.2 - 1.1, .02, 1, 5)))),
    callisto: () => ball('#6f6a6c', patch('#575256', .7, land(30, -.3, .5, .6) + land(-30, .5, .46, .5) + crumbs(12, .15)), patch('#8f8887', .45, land(-8, -.5, .4, .5) + land(44, .5, .26) + crumbs(12, .13)),
      lines('#b3aca6', 1.1, .5, [.13, .2, .28, .37, .47].map(r => circle(16, -.36, r)).join('')), patch('#e2dcd2', .9, land(16, -.36, .075)), patch('#d6d0c8', .85, here(70, () => land(any() * 150 - 75, any() * 2.8 - 1.4, .009 + .032 * any() ** 4, 1, 5))))
  };
}
/* The light on them comes from the left, as on the planet. A little of what Jupiter throws back lies on their other side, or one would not find it before a dark sky. Their
   night begins at a line from pole to pole, EDGE to the right of the middle, and that is a part of a circle */
const EDGE = .5, lit = id => {
  const x = (EDGE * EDGE - 1) / (2 * EDGE), r = EDGE - x;
  return html`
    <defs><radialGradient id="${id}-dusk" gradientUnits="userSpaceOnUse" cx="${100 * x}" cy="0" r="${100 * r}">${all(12, i => `<stop offset="${short(i / 11, 3)}" stop-color="#0f1624" stop-opacity="${short(.84 * (1 - max(0, cos(Math.asin(x + r * i / 11) + Math.acos(EDGE))) ** .7), 3)}"/>`)}</radialGradient><linearGradient id="${id}-limb"><stop stop-color="#fff"/><stop offset=".36" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <circle r="101" fill="url(#${id}-dusk)"/><circle r="98.6" fill="none" stroke="url(#${id}-limb)" stroke-width="2.8" opacity=".9"/>`;
};
const MOON = moons(), DRAWN = { planet: clouds, net: () => `${net()}<circle r="99.6"/>`, night: shade, ...Object.fromEntries(Object.keys(MOON).map(id => [id, () => MOON[id]() + lit(id)])) };
export const planet = (...names) => html`
    <svg class="defs" aria-hidden="true">${names.map(id => `<symbol id="${id}" viewBox="-100 -100 200 200">${DRAWN[id]()}</symbol>`)}</svg>`;
// the planet and its night are one layer (opacity), which is cut round as a whole: cut one by one, the planet would shine through at the edge of its night
const orb = ({ hop, night, lines }) => html`<div class="globe${night ? ' is-lit' : ''}"${hop && ` data-hop="${hop}"`}>${picture(night ? `<g clip-path="url(#round)"><g opacity=".999">${use('planet')}${use('night')}</g></g>` : use('planet'))}${lines && picture(use('net'), 'net')}</div>`;

/* ---------- the ways of the moons, as an almanac draws them: time goes down, and where a way crosses the line it is nine o'clock. They weave round Jupiter, behind it
   (drawn with dashes) and in front of it. PAST, for the picture in the list: from how many hours before nine to how many after it, and how far down an hour is.
   ROUND: the hours that each of them takes for one round. A way is made of curves, twelve for a round, and each of them has the direction that the moon has there */
const PAST = [46, 34, 9.5], ROUND = { Io: 42.5, Europa: 85.2, Ganymede: 171.7, Callisto: 400.5 };
function ways(ms, r, step, [before, after, fall]) {
  // as along() in jupiter.js, but without the corner that it has at the edge of Jupiter
  const soft = at => step * at + (r - step) * at / Math.hypot(2, at), back = [], front = [];
  moonsAt(ms).forEach(({ name, at }, i) => {
    const moon = h => moonsAt(ms + h * 36e5)[i], off = along(at, r, step) - soft(at),
      // at nine it passes through the moon as that is drawn
      x = h => soft(moon(h).at) + off * exp(-((h / 7) ** 2)), place = h => ({ h, x: x(h), dx: (x(h + .05) - x(h - .05)) / .1 }),
      n = Math.ceil(12 * (before + after) / ROUND[name]), pieces = [[place(-before)]];
    for (let k = 1; k <= n; k++) {
      let a = (before + after) * (k - 1) / n - before, b = (before + after) * k / n - before;
      const next = place(b), side = moon(a).front;
      if (moon(b).front !== side) {
        // the moment when it changes sides: there it is farthest out, and a new piece begins
        while (b - a > .02) { const mid = (a + b) / 2; if (moon(mid).front === side) a = mid; else b = mid; }
        pieces.at(-1).push(place(a));
        pieces.push([place(a)]);
      }
      pieces.at(-1).push(next);
    }
    const drawn = side => pieces.filter(p => moon((p[0].h + p.at(-1).h) / 2).front === side).map(p => `M${round(p[0].x)} ${round(p[0].h * fall)}${p.slice(1).map((b, j) => {
      const a = p[j], t = (b.h - a.h) / 3;
      return `C${[a.x + a.dx * t, (a.h + t) * fall, b.x - b.dx * t, (b.h - t) * fall, b.x, b.h * fall].map(round).join(' ')}`;
    }).join('')}`).join('');
    for (const [list, side] of [[back, false], [front, true]]) if (drawn(side)) list.push(`<path style="stroke:var(--${name.toLowerCase()})" d="${drawn(side)}"/>`);
  });
  return [back, front];
}
// the line of the moons has a mark for every radius of Jupiter, and a longer one for every fifth. ends: how far they go to the left and to the right
const marks = (r, step, [left, right] = [1e4, 1e4]) => html`<svg class="marks" viewBox="0 0 100 100"><path d="${[[1, right], [-1, left]].flatMap(([side, end]) => all(26, i => r + i * step < end && `M${short(side * (r + i * step), 1)} 0v${(i + 1) % 5 ? 6 : 12}`)).filter(Boolean).join('')}"/></svg>`;
/* Where Jupiter has to stand between two places, and how long one of its radii can be on the line, so that all of its moons are to be seen */
function placedBetween(seen, r, from, to, most) {
  const far = side => max(1, ...seen.map(m => side * m.at)) - 1, [east, west] = [far(-1), far(1)], room = to - from - 2 * r, step = min(most, room / max(1, east + west));
  return { step, x: from + r + east * step + (room - (east + west) * step) / 2 };
}
/* The names of the moons: each stands below its own moon, or above it, or lower, where another name is in the way; beside Jupiter and not on it. at: where the
   moons are, end: how much room there is to the right of Jupiter, steep: how the line rises to the right, in degrees. HALF: how far a name reaches to each side */
const HALF = { Io: 12, Europa: 34, Ganymede: 52, Callisto: 37 };
function names(seen, at, r, end, steep) {
  const taken = { 'is-below': -1e4, 'is-above': -1e4, 'is-lower': -1e4 }, out = [];
  let below = 0;
  for (const j of [...at.keys()].sort((a, b) => at[a] - at[b])) {
    const { name } = seen[j], half = HALF[name], off = r + 8 + half, to = min(end - 10 - half, at[j] < 0 ? min(at[j], -off) : max(at[j], off)), row = Object.keys(taken).find(k => to - half > taken[k] + 10);
    if (!row || at[j] > end) continue;
    taken[row] = to + half;
    if (row === 'is-below') below = at[j];
    // the line rises, so a name that stands lower than the one to its left has to go down by that as well
    out[j] = `<b class="${row}" style="--to:${round(to - at[j])}${row === 'is-lower' ? `;--low:${round((at[j] - below) * Math.tan(steep * RAD))}` : ''}">${name}</b>`;
  }
  return out;
}
// how wide a moon is drawn beside a Jupiter of 620: nearly twice what it would be, or one would not see it
const DISC = { Io: 28, Europa: 24, Ganymede: 40, Callisto: 37 };
/* ---------- the evening of the newest text, and the one of today, for whoever has no scripts */
export function poster(ms) {
  const r = 310, step = 26, [back, front] = ways(ms, r, step, PAST), seen = moonsAt(ms).filter(isSeen), those = front => seen.map(m => m.front === front && moon(m, { '--d': round(along(m.at, r, step)), '--big': DISC[m.name] }));
  return html`
    <div class="distant" style="--r:${r}">
      <div class="ways"><svg class="tilt" viewBox="0 0 100 100">${back}</svg></div>
      <div class="tilt"><i class="way"></i>${marks(r, step)}${those(false)}${orb({ night: true, lines: true })}</div>
      <div class="ways is-front"><svg class="tilt" viewBox="0 0 100 100">${front}</svg></div>
      <div class="tilt">${those(true)}</div>
    </div>`;
}

/* ---------- the margin of a text is a page of an almanac: where the moons stand in the days after its evening. Time goes down, DAY units a day. In the middle runs
   Jupiter, as wide as it is, and one radius of it is RADIUS units; it turns round once in ten hours, and so its clouds wind round it. Every fifth midnight has the date of
   the day that begins there. Where one reads stand the moons themselves (site/js/post.js), so it shows as well how far one has come */
export const DAY = 140;
const RADIUS = 6.9;
const WIDEST = { Io: 5.9, Europa: 9.4, Ganymede: 15, Callisto: 26.4 }, TURN = 9.925 / 24 * DAY;
/* A way is made of curves, six for a round, and they begin where the moon is a twelfth of a round before or behind the middle, so each has a side of its own: before Jupiter it is
   a thick line, beside it a thinner one, and behind it the thinnest. -> [behind, beside, before] */
function snakes(ms, days) {
  const out = ['', '', ''], n = v => short(v, 1), list = v => v.map(n).join(' ').replace(/ -/g, '-');
  moonsAt(ms).forEach((first, i) => {
    const hours = ROUND[first.name], at = h => moonsAt(ms + h * 36e5)[i].at * RADIUS, y = h => h / 24 * DAY, d = ['', '', ''],
      // how far round it is at the beginning, as a part of a round: 0 is right before Jupiter, and from there it goes to the right
      s = clamp(first.at / WIDEST[first.name], -1, 1), from = (first.front ? Math.asin(s) : Math.PI - Math.asin(s)) / 2 / Math.PI;
    let was = -1, [x0, y0] = [0, 0];
    for (let k = Math.floor(from * 6); ; k++) {
      const a = max(0, (k / 6 - from) * hours), b = min(24 * days, ((k + 1) / 6 - from) * hours), t = (b - a) / 3, side = [2, 1, 0, 0, 1, 2][(k % 6 + 6) % 6];
      if (a >= 24 * days) break;
      if (b - a < .1) continue;
      const speed = h => (at(h + .1) - at(h - .1)) / .2;
      if (side !== was) { x0 = +n(at(a)); y0 = +n(y(a)); d[side] += `M${list([x0, y0])}c`; } else d[side] += ' ';
      const to = [at(b) - x0, y(b) - y0];
      d[side] += list([at(a) + speed(a) * t - x0, y(a + t) - y0, to[0] - speed(b) * t, y(b - t) - y0, ...to]);
      x0 += +n(to[0]); y0 += +n(to[1]); was = side;
    }
    d.forEach((path, side) => { if (path) out[side] += `<path style="stroke:var(--${first.name.toLowerCase()})" d="${path}"/>`; });
  });
  return out;
}
/* Their names stand above the beginnings of the ways, in the same order, on two levels, and a line leads from each to its own way: first straight down, then with the slope of the
   signature. No two of them cross, and only where nothing else is possible does one go through a name. HALVES: how far each name reaches to both sides, in the smallest window that
   has an almanac: there the letters are largest beside the drawing */
const HALVES = { Jupiter: 33, Io: 10, Europa: 31, Ganymede: 48, Callisto: 36 }, LEVELS = [30, 0], START = 92, WIDE = 222;
const bend = ({ x, to, level }) => max(LEVELS[level] + 20, START - .75 * abs(x - to));
// whether the line of an upper name goes through a lower one
function strikes(upper, lower) {
  const y = bend(upper), at = v => v <= y ? upper.to : upper.to + (upper.x - upper.to) * (v - y) / (START - y), [a, b] = [at(LEVELS[0] - 3), at(LEVELS[0] + 21)].sort((a, b) => a - b);
  return b > lower.to - lower.half - 4 && a < lower.to + lower.half + 4;
}
export function headings(ms) {
  const names = [{ name: 'Jupiter', x: 0 }, ...moonsAt(ms).map(m => ({ name: m.name, x: m.at * RADIUS }))].sort((a, b) => a.x - b.x), steps = all(23, i => (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 10);
  let best = { cost: Infinity };
  (function place(set, cost) {
    if (cost >= best.cost) return;
    if (set.length === names.length) { best = { cost, set }; return; }
    const { name, x } = names[set.length], half = HALVES[name];
    for (const level of [0, 1]) {
      // the first place that is free beside those that stand already
      const next = max(half - WIDE, ...set.map(o => o.to + (o.level === level ? o.half + half + 12 : (level ? o.half : half) + 8)));
      for (const to of name === 'Jupiter' ? [0] : [next, ...steps.map(by => x + by)]) {
        const own = { name, x, to, half, level };
        if (to >= next && to + half <= WIDE) place([...set, own], cost + abs(to - x) ** 1.4 + 20 * level + 900 * set.filter(o => o.level !== level && (level ? strikes(own, o) : strikes(o, own))).length);
      }
    }
  })([], 0);
  return best.set;
}
export function almanac(ms, days) {
  const [behind, beside, before] = snakes(ms, days), high = days * DAY, names = headings(ms),
    line = ({ name, x, to, level }) => `<path style="stroke:var(--${name.toLowerCase()})" d="M${round(to)} ${LEVELS[level] + 20}V${round(bend({ x, to, level }))}L${round(x)} ${START}"/>`,
    // a cloud goes from the left edge of Jupiter to the right one in half a turn
    cloud = (from, wide, colour, o) => [from, from - TURN].map(y => `<path stroke="var(--${colour})" stroke-width="${wide}" opacity="${o}" d="M${flow(all(9, i => { const a = (i - 4) / 8 * Math.PI; return [RADIUS * sin(a), y + TURN * i / 16]; }), false, 1)}"/>`).join('');
  return html`
    <div class="almanac" data-from="${ms}" data-days="${days}" data-radius="${RADIUS}" aria-hidden="true">
      <div class="names"><svg viewBox="-190 0 380 ${START}">${names.map(line)}</svg>${names.map(m => `<b style="--x:${round(m.to)};--y:${LEVELS[m.level]}">${m.name}</b>`)}</div>
      <div class="days">
        <svg class="defs"><linearGradient id="ball">${[[0, 1, .9], [.3, 1, 0], [.5, 6, 0], [.8, 6, .3], [1, 6, .75]].map(([at, j, o]) => `<stop offset="${at}" style="stop-color:var(--j${j})" stop-opacity="${o}"/>`)}</linearGradient>
          <pattern id="turns" patternUnits="userSpaceOnUse" x="${-RADIUS}" width="${2 * RADIUS}" height="${round(TURN)}"><path style="fill:var(--j2)" d="M0 0H20V${DAY}H0z"/><g fill="none" transform="translate(${RADIUS})">${cloud(4, 5, 'j4', .5)}${cloud(17, 2, 'j1', .8)}${cloud(27, 7, 'j3', .5)}${cloud(43, 3, 'j5', .4)}</g></pattern>
          <symbol id="ways" viewBox="-190 0 380 ${high}"><g fill="none" stroke-linecap="round"><g stroke-width="1.1">${behind}</g><g stroke-width="1.6">${beside}</g></g>${['turns', 'ball'].map(id => `<path fill="url(#${id})" d="M${-RADIUS} 3V${high}H${RADIUS}V3a${RADIUS} 3 0 0 0-${2 * RADIUS} 0z"/>`)}<g fill="none" stroke-width="2.3" stroke-linecap="round">${before}</g></symbol></svg>
        ${['to-come', 'gone'].map(c => `<div class="${c}"><svg style="--long:${high}"><use href="#ways"/></svg></div>`)}
        ${all(Math.ceil(days / 5), i => `<b style="--y:${round((3 / 24 + 5 * i) * DAY)}">${clock(ms + (3 + 120 * i) * 36e5).day}</b>`)}
        <div class="now"><i class="jove"></i>${Object.keys(WIDEST).map(name => `<i class="moon is-${name.toLowerCase()}"><b>${name}</b></i>`)}</div>
      </div>
    </div>`;
}
/* ---------- the evening of the text before or after this one, at the end of its page
     r: how large Jupiter is    wide: how much room there is    x: where its middle stands. Without it Jupiter stands where the moons, which are all to be seen, leave room for it
     r2: how large it is in a small window, where it has a field of its own that is SMALL wide
   -> x, and the picture */
const SMALL = 690;
export function beside(ms, hop, { r, wide, x: own, r2 }) {
  const seen = moonsAt(ms).filter(isSeen), one = own ? { x: own, step: min(24, ...seen.map(m => ((m.at < 0 ? own : wide - own) - r - 30) / max(1, abs(m.at) - 1))) } : placedBetween(seen, r, 30, wide - 30, 24),
    two = placedBetween(seen, r2, 34, SMALL - 34, 24), at = seen.map(m => along(m.at, r, one.step)), labels = names(seen, at, r, wide - one.x + 46, 5), part = (x, all) => `${round(100 * x / all)}%`,
    those = front => seen.map((m, j) => m.front === front && moon(m, { '--d': round(at[j]), '--d2': round(along(m.at, r2, two.step)), '--big': round(DISC[m.name] * (r / 310) ** .5) }, labels[j]));
  return {
    x: one.x,
    html: html`
      <div class="near-by" style="${css({ '--at': part(one.x, wide), '--r': r, '--at2': part(two.x, SMALL), '--r2': r2 })}" aria-hidden="true">
        <i class="way"></i>${marks(r, one.step, [one.x, wide - one.x])}${marks(r2, two.step, [two.x, SMALL - two.x])}${those(false)}
        ${orb({ hop, night: true, lines: true })}
        ${those(true)}
      </div>`
  };
}
