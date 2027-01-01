/* The Atlas: a chart of days that have not come yet. Every day is a world of its own, as large as the window, with its own
   colours and its own drawing (tools/days.mjs), and one dissolves into the next while the page goes on (site/css/atlas.css).
   Beside them runs the stem of the signature, with a light at every year. What is counted while one looks is counted in
   site/js/atlas.js. Without a script every number stands there as it was when the page was made. */
import { titleSvg } from '../site/js/type.js';
import STOPS from '../content/atlas.mjs';
import { dusk, eclipse, flyby, glider, laser, melody, moons, passing, polar, signal, sunset } from './days.mjs';
import { OUT, css, end, esc, head, html, page, picture, view } from './parts.mjs';
import { BORN, light, said, span, turns, voyager, way } from '../site/js/days-to-come.js';

export { STOPS };

const DRAWN = { signal, eclipse, flyby, melody, sunset, dusk, polar, passing };
// what is drawn over a painting
const OVER = { europa: moons, titan: glider, lisa: laser };

// a year that whoever reads this may still see, and whether the day may as well come in the year before or after it
const dated = s => +s.year < 2100, about = s => /^around/.test(s.when);

// the colour in which a world ends where the next one stands below it
const last = s => s.ends ?? s.ground[3];

function day(site, s, i) {
  const { id, name, year, when, age, text, picture: pic, shows, draw, ink, ground, land, live } = s, own = id === 'open',
    // tonight has no year: there the letters say how long a call is on its way to Voyager 1
    big = `<p class="year" aria-hidden="true">${i === 0 ? titleSvg(span(light(voyager(Date.now()))), { weight: .5 }) : titleSvg(year.toUpperCase(), { weight: .52 })}</p>`;
  return html`
    <section class="day at-${id}${!ink && ' is-dark'}" data-day="${id}"${land && ` data-land="${land}"`} style="${css({ '--i': i, '--ground': ground[0], '--a': ground[0], '--b': ground[1], '--c': ground[2], '--d': last(s), ...i > 0 && { '--was': last(STOPS[i - 1]) }, ...ink && { '--ink': ink, '--soft': ink }, ...(live === 'way' || live === 'song') && { '--part': way(s).toFixed(4) } })}" aria-labelledby="${id}-name">
      <i class="at" id="${id}"></i>
      <div class="hold">
        <div class="frame">
          ${draw && DRAWN[draw](site, id === 'mars' ? big : live === 'way' && way(s))}
          ${pic && (id === 'record'
            ? html`<div class="disc-of-gold">${picture(site, 'record', { sizes: '60vw' })}<i></i></div>`
            : view(site, ...pic, { alt: shows }))}
          ${OVER[id]?.(site)}
        </div>
        ${i === 0 && html`
          <div class="lead">
            ${head('Atlas', { weight: .5 })}
            <p>A chart of days to come. The sky has fixed some of them, people have promised others, and for a few something is already on its way.</p>
            <form class="born" hidden><label for="born">Born in</label><input id="born" type="number" min="1900" max="2100" value="${BORN}" inputmode="numeric" autocomplete="off"><span>?</span><output for="born">See how old you will be.</output></form>
          </div>`}
        ${big}
        <div class="tells">
          ${own && html`<div class="mine" aria-live="polite"></div>`}
          <h2 id="${id}-name">${esc(name)}</h2>
          ${when && html`<p class="when">${esc(when[0].toUpperCase() + when.slice(1))}</p>`}
          ${dated(s) ? html`<p class="age" data-year="${year}"${about(s) && ' data-about'}>${turns(+year, BORN, { about: about(s) })}</p>` : age && html`<p class="age">${age}</p>`}
          <p>${text}</p>
          ${live && html`<p class="live" data-live="${live}"${s.at && ` data-at="${s.at}"`}${s.sent && ` data-sent="${s.sent}"`}${s.far && ` data-far="${s.far}"`}>${said(s)}</p>`}
          ${own && html`
            <form class="own" hidden>
              <label><span>Put a day of your own on the chart. It stays on this device.</span><input type="text" maxlength="26" placeholder="What are you waiting for?" autocomplete="off" spellcheck="false"></label>
            </form>`}
        </div>
      </div>
    </section>`;
}

export const atlasPages = site => ({
  'atlas/index.html': page(site, {
    path: '/atlas/',
    title: 'Atlas',
    description: 'A chart of days to come: some of them the sky has fixed, some people have promised, and for a few something is already on its way.',
    styles: ['atlas'],
    scripts: ['atlas.js'],
    later: ['days.js'],
    dark: true,
    look: { ground: STOPS[0].ground[0] },
    body: html`
      <main id="main" class="chart">
        <nav class="years" aria-label="Years"><ol>
          ${STOPS.map(s => html`<li class="is-dark"><a href="#${s.id}"${s.id === STOPS[0].id && ' aria-current="true"'} aria-label="${esc(`${s.year}: ${s.name}`)}"><b>${esc(s.year)}</b><span>${esc(s.short)}</span>${dated(s) && html`<i data-turns="${s.year}"></i>`}</a></li>`)}
        </ol></nav>
        ${STOPS.map((s, i) => day(site, s, i))}
      </main>
      ${end(site, {
        path: '/atlas/', from: STOPS.at(-1).ground[3], hers: ['europa', 'titan', 'station', 'beams'],
        more: html`<details class="from"><summary>Where all of this comes from</summary><p>Every date was looked up on 30 December 2026. Plans slip, so please look again before you book anything.</p><ul>${STOPS.map(s => html`<li><b>${esc(s.name)}</b> ${s.from.map(([what, href]) => html`<a href="${esc(href)}">${esc(what).replace(/\S+$/, last => `<span class="whole">${last} ${OUT}</span>`)}</a>`)}</li>`)}</ul></details>`
      })}`
  })
});
