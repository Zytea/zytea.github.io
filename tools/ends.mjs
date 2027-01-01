/* The ends of the pages. Each is a picture of the place that comes next, seen from far away, and the name of that place stands in it. The
   picture begins in the last colour of the page: first there is only its light, then all of it in one window, with the way on and the
   links of the foot. From repo to repo it is the hull of their station, with a cover behind its window (tools/aboard.mjs).

     scenes[address](site, { from, path })  ->
       name      its class is .to-<name>, in site/css/ends.css
       air       the colours from the end of the page down to the horizon
       ground    the colour below, on which the foot stands. dark: with white words
       fall      how far it is from the page to the picture
       back      what lies behind the words        word    the name, drawn        hers    whose paintings are in it

   The pictures of the places are worked out by the scripts in tools/scenes/. The parts are called far-something, because each of them stands
   on pages that have a sun or a station of their own. */
import { chance } from '../site/js/draw.js';
import { lettering } from '../site/js/letters.js';
import { titleSvg } from '../site/js/type.js';
import { along, evening, isSeen, moonsAt } from '../site/js/jupiter.js';
import { BORDERS, bodies, constellations } from '../site/js/sky.js';
import { lch, mixed } from './colour.mjs';
import { dome } from './dome.mjs';
import { belts } from './evenings.mjs';
import { aboard } from './aboard.mjs';
import { girders } from './girders.mjs';
import { html, picture, star } from './parts.mjs';
import { record } from './record.mjs';

const isDark = hex => lch(hex)[0] < .6;
// stars as dots of three sizes, thinner towards the horizon. w and h: the field that they are scattered over
export function dots(seed, n, w, h) {
  const any = chance(seed), sizes = ['', '', ''];
  for (let i = 0; i < n; i++) { const r = any(), y = h * any() ** 1.35; sizes[r < .05 ? 2 : r < .27 ? 1 : 0] += `M${(any() * w).toFixed(1)} ${y.toFixed(1)}h0`; }
  return `<svg class="far-dots" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMin slice">${sizes.map(d => `<path d="${d}"/>`).join('')}</svg>`;
}
// a name in one row, and the same in two for windows that are higher than wide
const both = (text, most, weight = .62) => html`<span class="is-long">${titleSvg(text, { weight })}</span><span class="is-high">${titleSvg(text, { weight, most })}</span>`;
const walker = (site, cls = '') => site.pictures.visitor && picture(site, 'visitor', { cls: `far-walks${cls && ' ' + cls}`, sizes: '70px' });

// a name as a figure of the sky: thin lines, and a star where they meet, with a halo (Safari knows no other filter inside of a drawing). The
// last of them is left out, for the one that is made from the ground
function figure(text) {
  const { lines, w, h } = lettering(text, Infinity, () => .9), any = chance(23), sizes = ['', '', ''], had = new Set(), last = lines.at(-1).at(-1).join(' ');
  for (const [x, y] of lines.flat()) {
    const at = x + ' ' + y; if (had.has(at) || at === last) continue;
    had.add(at); const r = any(); sizes[r < .22 ? 2 : r < .6 ? 1 : 0] += `M${at}h0`;
  }
  return `<svg class="figure-in-the-sky" viewBox="-1 -1 ${+(w + 2).toFixed(2)} ${h + 2}" style="--tw:${+(w + 2).toFixed(2)}" aria-hidden="true"><g>${lines.map((l, i) => `<path pathLength="1" style="--i:${i}" d="M${l.map(p => p.join(' ')).join('L')}"/>`).join('')}</g><g filter="url(#far-halo)">${sizes.map(d => `<path d="${d}"/>`).join('')}</g><filter id="far-halo" filterUnits="userSpaceOnUse" x="-1" y="-1" width="${+(w + 2).toFixed(2)}" height="${h + 2}" color-interpolation-filters="sRGB"><feDropShadow dx="0" dy="0" stdDeviation=".11" flood-color="#cfe0ff"/></filter></svg>`;
}

// Jupiter and its four large moons as they stand this evening, on their one line
function jupiter() {
  const r = 56, step = 8.6, BIG = { Io: ['#ffdc84', 6.4], Europa: ['#f6f8fb', 6], Ganymede: ['#e8ded2', 9], Callisto: ['#c4c0c2', 8] },
    zones = ['#f6f0e4', '#e6dccb', '#cdbfa9', '#a8947e', '#7f6c5e', '#54473f'];
  return `<svg class="far-jupiter" viewBox="-300 -130 600 260"><defs>
    <radialGradient id="far-air" cx=".45" cy=".46" r=".45"><stop offset=".74" stop-color="#f3e2c8" stop-opacity=".34"/><stop offset=".83" stop-color="#e9d6bd" stop-opacity=".12"/><stop offset=".92" stop-color="#e9d6bd" stop-opacity=".03"/><stop offset="1" stop-color="#e9d6bd" stop-opacity="0"/></radialGradient>
    <radialGradient id="far-shine"><stop offset=".4" stop-color="#fff" stop-opacity=".3"/><stop offset=".62" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="far-shade" cx=".30" cy=".34" r=".74"><stop offset=".30" stop-color="#1c2233" stop-opacity="0"/><stop offset=".62" stop-color="#1c2233" stop-opacity=".42"/><stop offset=".86" stop-color="#1c2233" stop-opacity=".88"/><stop offset="1" stop-color="#1c2233" stop-opacity=".97"/></radialGradient>
    <radialGradient id="far-turn" cx=".3" cy=".32" r=".8"><stop offset=".34" stop-color="#1c2233" stop-opacity="0"/><stop offset=".86" stop-color="#1c2233" stop-opacity=".86"/></radialGradient>
    <clipPath id="far-ball"><circle r="100"/></clipPath></defs>
    <g transform="rotate(-9)"><path class="line" d="M-290 0H290"/><circle r="${r * 1.36}" fill="url(#far-air)"/>
      <g transform="scale(${r / 100})" style="${zones.map((c, i) => `--j${i + 1}:${c}`).join(';')}"><g clip-path="url(#far-ball)">${belts()}</g><circle r="100.5" fill="url(#far-shade)"/></g>
      ${moonsAt(evening(new Date(Date.now() + 288e5).toISOString())).filter(isSeen).map(m => `<g transform="translate(${along(m.at, r, step).toFixed(1)})"><circle r="${BIG[m.name][1] * 2.2}" fill="url(#far-shine)"/><circle r="${BIG[m.name][1]}" fill="${BIG[m.name][0]}"/><circle r="${BIG[m.name][1] + .3}" fill="url(#far-turn)"/></g>`).join('')}</g></svg>`;
}

// the signs as they stand along the path of the Sun, seen from its axis: 100 units from the middle to the path. The Sun, the Moon and the
// planets of today are on it, and it is turned so that the Sun of today stands at the left, where she looks. It is drawn twice: light where the
// sky is still dark, in ink where it is morning (.is-morning)
function signs(cls) {
  const all = bodies(Date.now()), sun = all[0].lon, turn = 180 / Math.PI,
    at = (lon, lat, r = 100 * (1 - lat / (Math.PI / 2))) => { const a = Math.PI + lon - sun; return [r * Math.cos(a), -r * Math.sin(a)]; },
    put = p => p.map(v => v.toFixed(1)).join(' '), way = (lon, more = 0) => (90 - (180 + (lon - sun) * turn) + more).toFixed(1),
    zodiac = constellations.filter(c => c.zodiac), sizes = ['', '', ''];
  let lines = '';
  for (const c of zodiac) {
    for (const [a, b] of c.lines) lines += `M${put(at(c.stars[a].lon, c.stars[a].lat))}L${put(at(c.stars[b].lon, c.stars[b].lat))}`;
    for (const s of c.stars) sizes[s.mag < 1.8 ? 2 : s.mag < 3.1 ? 1 : 0] += `M${put(at(s.lon, s.lat))}h0`;
  }
  // a name stands at the middle of the way that the Sun has through its figure. Two bodies close together: the second gets its name below
  const middle = BORDERS.map(([name, from], i) => { const to = BORDERS[(i + 1) % BORDERS.length][1]; return [name, (from + ((to - from + 360) % 360) / 2) / turn]; }),
    apart = (a, b) => Math.abs(((a - b) * turn + 540) % 360 - 180);
  return `<svg class="far-signs ${cls}" viewBox="-140 -140 280 280"><g class="far-turns">
    <circle r="100" class="path"/><circle r="124"/><circle r="128.4"/><circle r="126.2" pathLength="360" class="degrees"/><circle r="126.2" pathLength="36" class="tens"/>
    <path class="figure" d="${lines}"/>${sizes.map(d => `<path class="dots" d="${d}"/>`).join('')}
    ${middle.map(([name, lon]) => `<text transform="rotate(${way(lon)}) translate(0 -132)">${name}</text>`).join('')}
    ${all.map((b, i) => {
      // its name stands inside the ring: beside it at the left and at the right, below it at the top. Low on the right the ring would run through it, so there it stands outside. At the foot she stands before it
      const [x, y] = at(b.lon, 0), near = all.slice(0, i).some(o => apart(o.lon, b.lon) < 9), aside = Math.abs(x) > 42, far = i ? 4.4 : 7, right = x < 0 || y > 0;
      return `<g transform="translate(${put([x, y])})"${y > 30 ? ' style="--sky:#d3cdd9"' : ''}>${i ? `<circle r="${b.name === 'Moon' ? 2.4 : 1.4}" class="body"/>` : ''}${y < 72 ? `<text class="is-body" ${aside ? `x="${right ? far : -far}"${right ? '' : ' text-anchor="end"'}` : 'text-anchor="middle"'} y="${((aside ? 1.9 - y / 24 : y < 0 ? 8.6 : -5) + (near ? 7.6 : 0)).toFixed(1)}">${b.name}</text>` : ''}</g>`;
    }).join('')}
  </g></svg>`;
}

// a name written by the small suns under a tree: one beside the other along each stroke. They belong to eight groups, and each group comes from
// another side, for on a wall the lights of one twig move together
function suns(text) {
  const { lines, w, h } = lettering(text), any = chance(41), COME = [[-9, -5, -7], [8, -6, 6], [-13, 3, 9], [11, 4, -8], [4, -9, 10], [-5, 7, -11], [16, -2, 5], [-17, -4, -5]],
    groups = COME.map(() => ['', '', '']);
  let k = 0;
  for (const l of lines) for (let i = 1; i < l.length; i++) {
    const [[x0, y0], [x1, y1]] = [l[i - 1], l[i]], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / .4));
    for (let j = i === 1 ? 0 : 1; j <= n; j++) { const t = j / n, r = any(); groups[(k++ * 3 + (any() * 2 | 0)) % 8][r < .13 ? 2 : r < .5 ? 1 : 0] += `M${(x0 + (x1 - x0) * t + (any() - .5) * .3).toFixed(2)} ${(y0 + (y1 - y0) * t + (any() - .5) * .3).toFixed(2)}h0`; }
  }
  const W = +(w + 1.4).toFixed(2);
  return `<svg class="far-suns" viewBox="-.7 -.7 ${W} ${h + 1.4}" style="--tw:${W}" aria-hidden="true">${groups.map((g, i) => `<g style="--i:${i};--from:translate(${COME[i][0]}px, ${COME[i][1]}px) rotate(${COME[i][2]}deg)">${g.map(d => `<path d="${d}"/>`).join('')}</g>`).join('')}</svg>`;
}

export const scenes = {
  /* ---------- from one repo to the next: aboard their station, see aboard.mjs */
  '/repos/*': (site, how) => aboard(site, how),
  /* ---------- their name, still being built: a crane lets down the last piece of it (tools/girders.mjs) */
  '/repos/': (site, { from }) => ({
    // in a very wide window there is more sky, or the ring and the crane would not have room below the page
    name: 'repos', ground: '#c3cad6', hers: ['summer', 'visitor'], fall: 'max(32svh, min(242 * var(--q), 682 * var(--q) - 100svh + 150px))', air: [from, '#1b2331', '#263146', '#3a475f', '#5a6882', '#8593ab', '#aebacb', '#c3cad6'],
    back: html`
      ${dots(71, 240, 1600, 760)}
      ${site.pictures.summer && picture(site, 'summer', { cls: 'far-clouds', sizes: '(max-aspect-ratio: 5/4) 220vw, 150vw' })}<i class="far-glow"></i>
      ${girders(site, 'wide')}${girders(site, 'tall')}`,
    word: ''
  }),
  /* ---------- the Sun comes up out of the sea, and the name stands on the horizon. She stands between its two words and waits for it */
  '/': (site, { from }) => {
    const name = both('FIRST LIGHT', 40), after = isDark(from);
    return {
      name: 'first', ground: '#dee1e9', hers: ['visitor'], fall: after ? '56svh' : '0px',
      air: after ? [from, '#3c4055', '#757a91', '#adafbc', '#cfcbd1', '#e6dbda', '#f5e8dc'] : [from, '#dcdbe2', '#e9dfde', '#f5e8dc'],
      back: html`
        <div class="far-over">
          ${after && dots(31, 90, 1600, 700)}
          ${picture(site, 'wheel-open', { cls: 'far-station', sizes: '22vw' })}
          <i class="far-bloom"></i><i class="far-sun"></i>
          ${picture(site, 'streaks', { cls: 'far-streaks', sizes: '(max-aspect-ratio: 5/4) 250vw, 100vw' })}
        </div>
        ${picture(site, 'sea', { cls: 'far-sea', sizes: '(max-aspect-ratio: 5/4) 250vw, 100vw' })}
        <div class="far-mirror">${name}${walker(site)}</div>
        ${[[1052, 34, 46, 0], [1187, 78, 60, 2.4], [1120, 132, 40, 4.6]].map(([x, y, s, at]) => star(x, y, `calc(${s} * var(--q))`, { alive: at }))}`,
      word: html`${name}${walker(site)}`
    };
  },
  /* ---------- the Earth from above, minutes before sunrise: days that have not come yet. The towns on its night side write the name, and
     their lights come on while one scrolls. The wheel from the top of the page flies there, far away, and the light falls on its other side */
  '/atlas/': (site, { from, path }) => ({
    name: 'atlas', ground: '#141b27', dark: true, ...isDark(from) ? { fall: '12svh', air: [from, '#1a2231', '#212c3e'] } : { fall: '58svh', air: [from, '#8791a3', '#465064', '#1a2231', '#1a2231', '#1d2738', '#212c3e'] },
    back: html`
      ${dots(12, 170, 1600, 620)}
      ${[['wide', '', '100vw'], ['tall', '-tall', '100vw']].map(([kind, tall, sizes]) => html`<div class="far-earth is-${kind}">${picture(site, 'limb' + tall, { sizes })}${picture(site, `limb${tall}-word`, { cls: 'far-towns', sizes })}</div>`)}
      ${path === '/repos/' ? '<svg class="far-station" viewBox="380 60 1010 680"><use href="#wheel"/></svg>' : picture(site, 'wheel-open', { cls: 'far-station', sizes: '26vw' })}
      ${star(0, 0, 'calc(210 * var(--q))', { cls: 'far-dawn' })}`,
    word: ''
  }),
  /* ---------- a clear night over an observatory. Its shutters slide open, and a laser makes a star of its own, as large telescopes do to find
     out what the air does to the light of the others: the last star of the name */
  '/sky/': (site, { from }) => ({
    name: 'sky', ground: '#141b28', dark: true, hers: ['visitor'], fall: '14svh', air: [from, '#121a28'],
    back: html`
      ${picture(site, 'night', { cls: 'far-night', sizes: '(max-aspect-ratio: 4/5) 297vw, (max-aspect-ratio: 5/4) 137vw, 110vw' })}
      ${dome().svg}
      <i class="far-laser"></i>${star(0, 0, 'calc(74 * var(--q))', { cls: 'far-guide' })}
      ${picture(site, 'ridge', { cls: 'far-ridge', sizes: '(max-aspect-ratio: 4/5) 297vw, (max-aspect-ratio: 5/4) 137vw, 110vw' })}
      ${walker(site)}`,
    word: figure('SKY')
  }),
  /* ---------- a plain of snow at night. Somebody has walked the word into it, and stands at its end with a light. As the page goes on, one sees
     it happen: the snow without the word lies below, the snow with it comes up behind the one who walks */
  '/writing/': (site, { from }) => ({
    name: 'writing', ground: '#131822', dark: true, hers: ['visitor'], fall: '46svh', air: [from, '#231b1b', '#1f1b21', '#1b1c26', '#192030', '#1f2a3e', '#2f3f59', '#4b5c79', '#8492ab'],
    back: html`
      ${dots(44, 260, 1600, 620)}
      ${jupiter()}
      <div class="far-snow">${picture(site, 'unwritten', { cls: 'is-wide', sizes: '100vw' })}${picture(site, 'unwritten-tall', { cls: 'is-tall', sizes: '100vw' })}</div>
      <div class="far-snow is-walked">${picture(site, 'written', { cls: 'is-wide', sizes: '100vw' })}${picture(site, 'written-tall', { cls: 'is-tall', sizes: '100vw' })}</div>
      <div class="far-way"><i class="far-lamp"></i>${walker(site)}${star(0, 0, 'calc(44 * var(--p))', { cls: 'far-light' })}</div>`,
    word: ''
  }),
  /* ---------- the night goes, and she keeps it. Round her head are the signs, as a map, and today's Sun is where she looks. The name runs
     through her: ink in the morning, light in the night. As the page goes on, the dark lies over everything but her, and fades */
  '/astesia/': (site, { from }) => {
    const name = html`<span class="is-long">${titleSvg('ASTESIA', { weight: .62 })}</span><span class="is-high">${titleSvg('ASTE\u200bSIA', { weight: .62, most: 34 })}</span>`, her = site.pictures['her-night-small'];
    return {
      name: 'astesia', ground: '#e8e3e9', hers: ['her-night'], fall: '16svh', air: [from, mixed(from, '#464d67', .34), mixed(from, '#464d67', .68), '#464d67', '#9596ad', '#b9b5c7', '#cdc7d4', '#dad4de', '#e3dde5', '#e8e3e9'],
      back: html`
        ${signs('is-night')}${signs('is-morning')}
        <i class="far-today">${star(0, 0, 'max(64px, calc(92 * var(--u)))')}</i>
        <div class="far-name">${name}</div>
        <div class="far-dark" style="--from:${from}">${dots(51, 260, 1600, 1100)}</div>
        ${picture(site, 'her-night', { cls: 'far-her', sizes: '(max-aspect-ratio: 5/4) 130vw, 56vw' })}
        <div class="far-lit" style="--her:url(${site.assets.img}${her.file})"><div class="far-name">${name}</div></div>`,
      word: ''
    };
  },
  /* ---------- a record as wide as the ring of a planet. She plays above its middle, and an arm of light goes round and finds the notes that
     are the name */
  '/signal/': (site, { from }) => {
    const { svg, from: starts, to: ends } = record('SIGNAL');
    return {
      name: 'signal', ground: '#151b27', dark: true, hers: ['violin'], fall: '14svh', air: [from, '#181f2d', '#202a3b', '#2b384d', '#293549', '#1e2737', '#151b27'],
      back: html`
        ${dots(67, 170, 1600, 900)}
        <i class="far-haze"></i>
        <div class="far-disc" style="--starts:${starts.toFixed(1)}deg;--ends:${ends.toFixed(1)}deg">${picture(site, 'far-record', { cls: 'far-record', sizes: '(max-aspect-ratio: 5/4) 160vw, 115vw' })}${svg}</div>
        <i class="far-shadow"></i>
        ${picture(site, 'violin', { cls: 'far-plays', sizes: '(max-aspect-ratio: 5/4) 80vw, 40vw' })}`,
      word: ''
    };
  },
  /* ---------- afternoon on a wall under a tree. Every spot of light there is a picture of the Sun, and as the boughs move, they gather and are
     the name */
  '/about/': (site, { from }) => ({
    name: 'about', ground: '#bfcac9', hers: ['visitor'], fall: '32svh', air: [from, '#262e37', '#34414a', '#4c5b62', '#66757a', '#8a9897', '#adb9b5', '#c6cfca'],
    back: html`
      <div class="far-wall"><div>${picture(site, 'boughs', { sizes: '(max-aspect-ratio: 5/4) 170vw, 100vw' })}${picture(site, 'suns', { sizes: '(max-aspect-ratio: 5/4) 170vw, 100vw' })}</div></div>
      ${suns('ABOUT')}
      <i class="far-floor"></i><i class="far-shadow"></i>${walker(site)}`,
    word: ''
  })
};
