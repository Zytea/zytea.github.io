/* The page /sky/: the way outward, from the planets to everything there is to see. One leaves an observatory through the opening of
   its dome, and from then on one window stays (site/js/outward.js), and past it go the seven steps with their texts from
   content/sky, and between them the things of content/sky.mjs. The ruler hangs from the Y of the title, as the stem of every
   page hangs from the Y of the signature. */
import things, { TITLES } from '../content/sky.mjs';
import { loose } from '../site/js/border.js';
import { chance } from '../site/js/draw.js';
import { light } from '../site/js/light.js';
import { figures } from '../site/js/near.js';
import { TINTS } from '../site/js/star.js';
import { MOON, STEPS, placed } from '../site/js/steps.js';
import { inLetters, title } from '../site/js/type.js';
import { equatorial, galactic } from '../site/js/universe.js';
import { voyager } from './days.mjs';
import { ARROW, TERMS, css, end, esc, head, html, line, origin, page, picture, star, view } from './parts.mjs';

// how far one gets with each step, in short. The front page says it too
export const FAR = {
  planets: ['The planets', '4½ light hours'],
  nearest: ['The nearest stars', '15 light-years'],
  signs: ['The constellations', '1,000 light-years'],
  galaxy: ['The Milky Way', '54,000 light-years'],
  group: ['The Local Group', '4.4 million light-years'],
  clusters: ['The clusters', '600 million light-years'],
  all: ['Everything', '46.5 billion light-years']
};
const round = v => +v.toFixed(2);
// Cassiopeia, small: on the button that takes the figures apart it comes apart too
const FIGURE = `<svg class="arrow" viewBox="0 0 24 18" aria-hidden="true"><path d="M2.5 4.5L7 13.5L12.5 7L17 14L21.5 3.5"/><g>${
  ['2.5 4.5', '7 13.5', '12.5 7', '17 14', '21.5 3.5'].map(p => `<path d="M${p}h0"/>`).join('')}</g></svg>`;

/* SKY, with the stem of its Y running down until it becomes the ruler: it is cut on the slope of the signature, and the line of the
   ruler goes on from its left edge. In small windows there is no such stem. --stalk: where it is, from the left; --foot: where it
   ends, from the top, in units */
const WEIGHT = .42, LONG = 7.2;
function sky() {
  const { paths, w } = title('SKY', { weight: WEIGHT }), left = Math.min(...paths.at(-1).match(/-?[\d.]+/g).map(Number).filter((_, i) => i % 2 === 0)),
    k = WEIGHT / 2 + .25, x = round(left);
  return {
    place: { '--stalk': round(x + k), '--foot': round(LONG - .4 + k) },
    svg: html`
      <svg class="title" viewBox="${-k} ${-k} ${round(w + 2 * k)} ${round(4 + 2 * k)}" style="--tw:${round(w + 2 * k)};--th:${round(4 + 2 * k)}" aria-hidden="true"><path d="${paths.join('')}"/><path class="stem" d="M${x} 3V${LONG}L${round(left + WEIGHT)} ${round(LONG - WEIGHT * .75)}V3Z"/></svg>`
  };
}

// the name of a step: every word has a row of its own. --tw is how wide it is, and the style sheet makes it as large as it can be
function named(s) {
  const rows = inLetters(TITLES[s.id] || s.name).split(/[ -]/), wide = Math.max(...rows.map(r => title(r).w));
  return head(rows.join(' '), { tag: 'h2', say: s.title, weight: .4, most: rows.length < 2 ? 99 : wide + 4 });
}

// ---------- one step: what can be read at once, and the rest folded away
const SOURCES = /<h2[^>]*id="sources"/, li = text => `<li>${line(text)}</li>`;
const parted = text => { const i = text.search(SOURCES); return i < 0 ? [text, ''] : [text.slice(0, i), text.slice(i).match(/<li>[^]*<\/li>/)?.[0] || '']; };
function step(s, way, passed) {
  const [text, list] = parted(s.html), cut = text.indexOf('</p>') + 4;
  return html`
    <section class="step text" id="${s.id}" style="${css({ '--night': s.night })}">
      ${named(s)}
      <p class="away">${FAR[s.id]?.[1]}</p>
      <p class="short">${line(s.short)}</p>
      ${s.id === 'planets' && html`
        <div class="day" hidden><label for="day">Day</label><input id="day" type="range" min="-4000" max="4000" value="0"><output id="date" for="day"></output></div>`}
      ${s.id === 'signs' && '<button class="go apart" type="button" aria-pressed="false" hidden><span>Every star to its real distance</span>' + FIGURE + '</button>'}
      <p class="rim"><svg viewBox="-15 -12 30 24" aria-hidden="true"><ellipse rx="13" ry="8.6" transform="rotate(-13)"/></svg>${line(s.reach || '')}</p>
      ${text.slice(0, cut)}
      <details class="rest"><summary>Read on</summary>${text.slice(cut)}</details>
      <details class="sources"><summary>Where this comes from</summary><ul>${list}${way && parted(way.html)[1]}${passed.map(t => li(t.from))}</ul></details>
    </section>`;
}

/* What lies between two steps: it is read while one goes through it. far(2.5) is how many light-years it is half way between the third step
   and the fourth. Where a photograph has its place on the same stretch, the words take what is left of it on the longer side */
const far = z => { const i = Math.min(Math.floor(z), STEPS.length - 2); return STEPS[i].ly * (STEPS[i + 1].ly / STEPS[i].ly) ** (z - i); };
function between(way, passed, night) {
  let [from, to] = [far(way.from), far(way.to)];
  const [text] = parted(way.html), cut = text.indexOf('</p>') + 4;
  for (const { ly } of passed) if (ly > from && ly < to) { if (ly / from < to / ly) from = ly * 1.1; else to = ly / 1.1; }
  return {
    ly: Math.sqrt(from * to),
    show: html`
      <section class="between text" id="${way.name}" data-from="${from.toPrecision(4)}" data-to="${to.toPrecision(4)}" style="${css({ '--night': night })}">
        <h3>${esc(way.title)}${way.han && html` <span lang="zh">${way.han}</span>`}</h3>
        ${text.slice(0, cut)}
        <details class="rest"><summary>Read on</summary>${text.slice(cut)}</details>
      </section>`
  };
}

/* ---------- Orion as he stands in the sky, north up and east on the left: every star at its place, as large as it is bright and in
   the colour of its class, and the great nebula below his belt. Round him are the other stars that are easy to see, and past him
   on the left runs the Milky Way; only its dust is invented. There are two pictures, so that his lights can glint while the rest
   of the sky keeps still. k: how many units a radian is. alone: one small picture of him and his stars, for the search */
const HUNTER = { ra: 84, dec: .2, k: 2300, w: 640, h: 980 }, NEBULA = [83.82, -5.39], TELLS = { Betelgeuse: [-50, -26], Rigel: [-44, 46], Bellatrix: [24, -12], Saiph: [-34, -14] };
const fade = (id, ...stops) => `<radialGradient id="${id}">${stops.map(([at, colour, k]) => `<stop offset="${at}" stop-color="${colour}" stop-opacity="${k}"/>`).join('')}</radialGradient>`;
export function orion(alone) {
  const { ra, dec, k, w, h } = HUNTER, dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0), any = chance(12), bell = () => any() + any() + any() - 1.5,
    [out, east, north] = [equatorial(ra, dec), equatorial(ra + 90, 0), equatorial(ra, dec + 90)],
    at = d => [w / 2 - k * dot(d, east) / dot(d, out), h / 2 - k * dot(d, north) / dot(d, out)].map(Math.round),
    seen = ({ p: [x, y] }) => x > -1150 && x < 1400 && y > -500 && y < 1500,
    { stars, lines } = figures.find(f => f.name === 'Orion'), all = stars.map(s => ({ ...s, p: at(s.d), size: 152 - 27 * s.mag })),
    others = [...loose.map(s => ({ ...s, d: equatorial(s.ra, s.dec) })), ...figures.filter(f => f.name !== 'Orion').flatMap(f => f.stars)]
      .filter(s => dot(s.d, out) > .6).map(s => ({ ...s, p: at(s.d) })).filter(seen),
    along = (n, wide) => Array.from({ length: n }, () => ({ p: at(galactic(170 + any() * 70, bell() * wide)) })).filter(seen), [x, y] = at(equatorial(...NEBULA)),
    box = `class="hunter" viewBox="0 0 ${w} ${h}"`,
    far = html`
      ${fade('nebula', [0, '#fff7f4', .95], [.07, '#fbdcdc', .8], [.26, '#e9a3ae', .42], [.6, '#d98a9c', .13], [1, '#d98a9c', 0])}
      ${fade('winter', [0, '#aebace', .16], [.5, '#a2afc6', .07], [1, '#a2afc6', 0])}
      ${along(26, 9).map(({ p }) => `<circle cx="${p[0]}" cy="${p[1]}" r="${Math.round(170 + any() * 230)}" fill="url(#winter)"/>`)}
      ${[[420, 1.7, .5], [230, 2.6, .55], [60, 3.8, .7]].map(([n, wide, o]) => `<path class="dust" stroke-width="${wide}" opacity="${o}" d="${along(n, 15).map(({ p }) => `M${p}h0`).join('')}"/>`)}
      ${others.map(s => s.mag < 1.6 ? light(...s.p, 152 - 27 * s.mag, /[KM]/.test(s.type) ? 'gold' : 'white')
        : `<circle cx="${s.p[0]}" cy="${s.p[1]}" r="${round(8 - s.mag * 1.35)}" fill="rgb(${TINTS[s.type]})"/>`)}
      ${[['figure haze', 11, .13], ['figure', 1.6, .8]].map(([c, wide, o]) => `<path class="${c}" fill="none" stroke="#c3cad6" stroke-width="${wide}" stroke-linecap="round" opacity="${o}" d="${lines.map(([a, b]) => {
        const [p, q] = [all[a].p, all[b].p], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ends = [[p, q], [q, p]].map(([p, q]) => p.map((v, i) => round(v + (q[i] - v) * Math.min(.3, 13 / l))));
        return `M${ends[0]}L${ends[1]}`;
      }).join('')}"/>`)}
      <ellipse cx="${x}" cy="${y}" rx="92" ry="106" fill="url(#nebula)"/>`,
    near = html`
      ${all.map((s, i) => `<g class="lit" style="--at:${-(i * 2.3 % 7).toFixed(1)}s">${light(...s.p, s.size, s.name === 'Betelgeuse' ? 'gold' : 'white')}</g>`)}
      ${all.filter(s => TELLS[s.name]).map(s => { const [a, b] = TELLS[s.name]; return `<text x="${s.p[0] + a}" y="${s.p[1] + b}"${a < 0 ? ' text-anchor="end"' : ''}>${s.name}</text>`; })}`;
  return alone ? `<svg class="hunter" viewBox="-40 0 720 940" aria-hidden="true">${far.replace(/<path class="dust"[^>]*>|<circle[^>]*#winter[^>]*>/g, '')}${near.replace(/<text[^]*<\/text>/, '')}</svg>`
    : html`<svg ${box} aria-hidden="true">${far}</svg><svg ${box} role="img" aria-label="The constellation Orion">${near}</svg>`;
}

/* Voyager from the side that carries the record, with the Sun as the star it is from there. The dish looks home, so what one sees of it lies in the shadow.
   It is drawn in the middle of the frame of 1600 by 860, once for the craft and once for what stands still behind it */
const PROBE = { id: 'y', at: [292, 440], middle: [800, 430], scale: 122, eye: 5.4, home: [1200, 150], hue: 26, air: '#5b6c89', sun: [.3, .9, -.2], below: [-.5, .85, -.2], dish: { base: 0, soft: .66 } };
function probe() {
  const { parts, defs } = voyager(PROBE), [x, y] = PROBE.home, box = 'viewBox="0 0 1600 860" aria-hidden="true"';
  return `<svg class="probe is-far" ${box}>${light(x, y, 168)}<text x="${x + 50}" y="${y - 22}">The Sun</text></svg>
    <svg class="probe" ${box}><defs><filter id="y-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="35"/></filter>${defs()}</defs>${Object.values(parts).flat().map(p => p.svg()).join('').replaceAll('="0.', '=".')}</svg>`;
}
const DRAWN = { orion: { tall: HUNTER.h / HUNTER.w, svg: () => orion() }, voyager: { tall: 860 / 1600, svg: probe } };

// what one passes: a picture in the night, and a few words
function thing(site, t, night) {
  const drawn = DRAWN[t.print], o = !drawn && origin(site, t.print);
  return html`
    <figure class="thing of-${t.print}" data-ly="${t.ly}" style="${css({ '--night': night, '--tall': round(drawn ? drawn.tall : site.pictures[t.print].height / site.pictures[t.print].width) })}">
      <div class="pane">
        ${o ? picture(site, t.print, { alt: o.what, sizes: '(max-width: 1000px) 150vw, 110vw' }) : drawn.svg()}
        <figcaption class="text">
          <b>${esc(t.name)}</b><span>${esc(t.far)}</span>
          <p>${esc(t.words)}</p>
          ${o && html`<small><a href="${o.href}">${esc(o.by.split(';')[0])}, ${o.year}</a>${/^CC BY/.test(o.licence) && `, <a href="${TERMS[o.licence]}">${o.licence}</a>`}</small>`}
          ${t.more && html`<small><a href="${t.more[1]}">${esc(t.more[0])}</a></small>`}
        </figcaption>
      </div>
    </figure>`;
}

// ---------- the ruler. Every mark is ten times as far as the one before it. On a small window it lies flat and begins at the planets
const MARKS = [['Moon', MOON], ['Voyager 1', 2.738e-3]];
function ruler(site) {
  const at = ly => ({ '--at': `${round(placed(ly) * 100)}%`, '--flat': `${round(placed(ly, true) * 100)}%` }), marks = [];
  for (let e = -7; e <= 10; e++) marks.push(at(10 ** e));
  return html`
    <nav class="ruler" id="ruler" aria-label="Seven steps outward">
      ${marks.map(m => `<i style="${css(m)}"${m['--flat'][0] === '-' ? ' class="is-near"' : ''}></i>`)}
      ${MARKS.map(([name, ly]) => `<span class="mark" style="${css(at(ly))}">${name}</span>`)}
      ${site.steps.map(s => `<a href="#${s.id}" style="${css(at(s.ly))}"><b>${esc(s.title)}</b></a>`)}
      <b class="hand" aria-hidden="true"></b>
      <strong class="near" aria-hidden="true"></strong><span class="far" aria-hidden="true"></span>
      <p class="tell" aria-hidden="true"><b></b><small></small></p>
    </nav>`;
}

// ---------- the colours of the window, one above the other: only one of them is seen, or two while one travels
const airs = () => html`<div class="airs">${STEPS.map(s => `<i style="${css({ '--top': s.top, '--low': s.low, '--night': s.night, '--shine': s.glow + 'fa', '--mist': s.glow + '70', '--none': s.glow + '00' })}"></i>`)}</div>`;

const DOME = [-250, 0, 2007];
export function skyPages(site) {
  const her = site.figures.scenes.sky, [a, b] = her.size, { place, svg } = sky(), { epigraph } = site.settings, order = [],
    file = site.pictures[`${her.file}-small`] || site.pictures[her.file];
  let before = 0;
  STEPS.forEach((one, i) => {
    const s = { ...one, ...site.steps[i] }, passed = things.filter(t => t.ly > before && t.ly <= s.ly), way = site.ways.find(w => w.to > i - 1 && w.to < i),
      stops = passed.map(t => ({ ly: t.ly, show: thing(site, t, s.night) }));
    if (way) stops.push(between(way, passed, s.night));
    order.push(...stops.sort((a, b) => a.ly - b.ly).map(o => o.show), step(s, way, passed));
    before = s.ly;
  });
  return {
    'sky/index.html': page(site, {
      path: '/sky/',
      title: 'Sky',
      description: 'Seven steps outward, from the planets of today to everything there is to see. Every star and galaxy with a name stands where it really is.',
      styles: ['sky'],
      scripts: ['outward.js'],
      cls: 'is-outward',
      dark: true,
      look: { ground: STEPS[0].top, soft: '#d6dbe4' },
      wind: ['sky'],
      body: html`
        <main id="main" class="way" style="--spectrum:linear-gradient(${STEPS.flatMap(s => [s.top, s.low]).join(',')})">
          <div class="window is-dark" data-menu="${STEPS[0].top}" aria-hidden="true">${airs()}</div>
          <div class="stage" id="stage">
            ${airs()}
            <canvas id="sky" tabindex="0" role="img" aria-label="The picture of the step that you are in. The arrow keys go from name to name, Escape lets go."></canvas>
            <div class="tags" id="tags" aria-hidden="true"></div>
            <p class="vh" id="voice" aria-live="polite"></p>
          </div>
          <div class="along">${ruler(site)}</div>
          <div class="flow">
            <section class="hello" aria-label="Sky" style="${css(place)}">
              <div class="hold"><div class="dome"><div class="frame">${view(site, 'dome', DOME, { eager: true, alt: `Astesia under the open dome of an observatory`, more: ' fetchpriority="high"' })}</div></div></div>
              <div class="words text">
                <h1><span class="vh">Sky</span>${svg}</h1>
                <p>From the Moon, as far as people have been, to the edge of all that can be seen. Every mark on the ruler is ten times as far as the one before. The farther out, the redder the light. Scroll, and you leave.</p>
              </div>
            </section>
            ${order}
            <section class="return" aria-label="The end of the way" style="${css({ '--night': STEPS.at(-1).night })}">
              <div class="pane">
                <div class="gazer" style="--ratio:${round(a / b)};--her:url(${site.assets.img}${file.file})">
                  <i class="behind"><i></i></i>${picture(site, her.file, { sizes: '(max-width: 1000px) 112vw, 97vw', alt: `Astesia looks up at the sky`, more: ' data-wind="sky"' })}<i class="warm"></i>${star(0, 0, '1em', { alive: true })}
                </div>
                <div class="said">
                  <div class="room"><blockquote lang="zh">${epigraph.lines.map(l => `<p>${esc(l)}</p>`)}</blockquote></div>
                  <div class="told text"><p>${esc(epigraph.meaning)} <span>${esc(epigraph.source)}</span></p><a class="go" href="#top">${ARROW(true)} Back to the Earth</a></div>
                </div>
              </div>
            </section>
          </div>
        </main>
        ${end(site, { path: '/sky/', from: STEPS.at(-1).night, hers: ['dome', her.file], more: '<p>Every star, galaxy and cluster with a name stands where it was measured. The threads between them are sketches.</p>' })}`
    })
  };
}
