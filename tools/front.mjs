/* The front page: one day of sky. First light, with her in the globe; a winter morning, and what I am doing now; the open
   sky with the covers of the repos; a door in it that leads to the Atlas; the night, seen through the dome of an observatory;
   and the Moon, from which it dawns again. How it looks and moves stands in site/css/home.css, what follows the scrolling
   in site/js/home.js. */
import { loose } from '../site/js/border.js';
import { clock, inWords } from '../site/js/draw.js';
import { along, evening, isSeen, moonsAt } from '../site/js/jupiter.js';
import { branches, inOrder, longTerm, newest, rowsOf, tree } from '../site/js/lists.js';
import { markPath } from '../site/js/mark.js';
import { figures } from '../site/js/near.js';
import { latest } from '../site/js/repos.js';
import { GLOBE, SIZE, sky } from '../site/js/ring.js';
import { titleSvg } from '../site/js/type.js';
import { equatorial } from '../site/js/universe.js';
import { FAR } from './sky.mjs';
import { STOPS } from './atlas.mjs';
import { cover, coverOf } from './covers.mjs';
import { dots } from './ends.mjs';
import { SKIES } from './evenings.mjs';
import { skiesOf } from './writing.mjs';
import { BREATH, ARROW, css, credit, door, doorTo, esc, head, html, json, line, links, mist, page, picture, places, star, view } from './parts.mjs';

/* ---------- first light. Behind her are the globe, the far lights and a station from 1976; before her the front of the ring,
   and the near lights. The ring goes through the station: over its lower rim, and in behind the upper one, of which a small
   piece lies on top once more. All of it is on a field of 1600 by 832 units. Round the Sun the ring turns to gold */
const STATION = { '--x': 560, '--y': 10, '--w': 440, '--h': 375, '--r': `${GLOBE.turn}deg`, 'clip-path': 'inset(55.5% 0 0 0)' },
  RIM = { ...STATION, 'clip-path': 'polygon(43% 58%,60% 58%,60% 68%,57% 67.7%,52.4% 67.6%,43% 67.5%)' };
function first(site) {
  const now = Date.now(), s = sky(now), half = SIZE / 2, f = site.figures, her = f.scenes.home, high = 830 * her.size[1] / her.size[0],
    layer = (name, cls, place, sizes, more) => picture(site, name, { cls: 'p ' + cls, eager: true, sizes, style: css(place), ...more }),
    globe = { '--x': GLOBE.x - half, '--y': GLOBE.y - half, '--w': SIZE, '--h': SIZE, '--r': `${GLOBE.turn}deg` };
  return html`
    <section class="first" aria-label="${esc(site.settings.name)}">
      <div class="field">
        <div class="scene" style="${css({ '--sx': s.sun.x, '--sy': s.sun.y })}">
          ${layer('globe', 'globe', globe, '(max-width: 1000px) 95vw, 57vw')}
          <svg class="over far" viewBox="0 0 1600 832" aria-hidden="true">${s.far}</svg>
          ${layer('wheel', 'station', STATION, '(max-width: 1000px) 46vw, 28vw')}
          ${layer(her.file, 'her', { '--x': 64, '--y': 100, '--w': 830, '--h': high }, '(max-width: 1000px) 88vw, 52vw', {
            alt: her.shows, more: ' fetchpriority="high" data-wind="home"'
          })}
          ${layer('globe-ring', 'band', globe, '(max-width: 1000px) 95vw, 57vw')}
          <div class="gild">${layer('globe-gold', 'gold', globe, '(max-width: 1000px) 95vw, 57vw')}</div>
          ${layer('wheel', 'station is-rim', RIM, '(max-width: 1000px) 46vw, 28vw')}
          <svg class="over near" viewBox="0 0 1600 832" aria-hidden="true">${s.near}</svg>
          <a class="whom" href="/astesia/" aria-label="Astesia"></a>
          <div class="sun${!s.sun.front && ' is-far'}" role="slider" tabindex="0" aria-label="Date. The Sun, the Moon and the planets on the ring move with it"
            aria-valuemin="-36525" aria-valuemax="36525" aria-valuenow="0" style="${css({ '--x': s.sun.x, '--y': s.sun.y })}"></div>
        </div>
        <svg class="name" viewBox="0 0 36 18" role="img" aria-label="${esc(site.settings.name)}"><path d="${markPath(.6, -8, 46, 190)}"/></svg>
        <i class="falls" aria-hidden="true"></i>
        <div class="side">
          <h1>${line(site.settings.lead)}</h1>
          <div class="news">
            <p class="when"><i>Last </i>changed</p>
            <ul class="latest">${newest(site.repos)}</ul>
            <div class="told">
              <a class="hour" href="/now/"><time>${clock(now).hm}</time></a><button type="button" class="today" hidden>Today</button>
              <span class="where">${s.words}</span><span class="how">Drag the Sun: once round is a year.</span>
              <svg class="moon" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="11"/><path d="${s.moon}"/></svg>
            </div>
          </div>
          <p class="by"><a href="/astesia/">Astesia <span lang="zh">星极</span></a> <span><i>painted </i>by <a href="${f.profile}">${esc(f.artist)}</a></span></p>
        </div>
      </div>
    </section>`;
}

/* ---------- now: four lights on the horizon. The rows of content/now.md stand there with what they say before the first comma. The
   painting comes in two layers, the land and she herself in front of the word; both wear the light of the dawn */
const SNOW = [0, 97, 1780];
function now(site) {
  const { term, inTerm } = latest(site.repos), said = Object.fromEntries(site.now.rows.map(r => [r.label, r.value])),
    short = text => line(text.split(',')[0]).replace(/<[^>]+>/g, ''),
    all = [
      [118, `<time>${clock().hm}</time>`, 'where I am, UTC+8', '/now/'],
      inTerm > 0 && [420, `${inWords(inTerm).replace(/^./, c => c.toUpperCase())} ${inTerm === 1 ? 'course' : 'courses'}`, longTerm(term), '#repos'],
      said['On repeat'] && [1244, short(said['On repeat']), 'on repeat', '/now/'],
      said['After hours'] && [1450, short(said['After hours']), 'after hours', '/now/']
    ].filter(Boolean);
  return html`
    <section class="now" id="now" aria-labelledby="now-title">
      <div class="frame is-behind">
        ${view(site, 'snow-land', SNOW, { cls: 'far', alt: `Astesia on a winter morning` })}
      </div>
      ${head('Now', { tag: 'h2', id: 'now-title', weight: .3 })}
      <i class="horizon" aria-hidden="true"></i>
      <div class="frame is-front">${view(site, 'snow-her', SNOW, { cls: 'near' })}${view(site, 'snow-breath', BREATH.map((v, i) => +(v * SNOW[2] + (SNOW[i] ?? 0) * (i < 2)).toFixed(1)), { cls: 'breath' })}</div>
      <ul>${all.map(([x, b, more, href], i) => html`<li style="--x:${x};--i:${i}">${star(0, 0, '78px')}<a href="${href}"><b>${b}</b><span>${more}</span></a></li>`)}</ul>
      <a class="go" href="/now/">What I do these days ${ARROW()}</a>
    </section>`;
}

/* ---------- the repos. The stem of the signature carries the tree. Beside it the covers of this term go by, and what stands in
   front lights up its way in the tree; the older ones follow in small, as many as fill six pairs with the link to all of them */
function repos(site) {
  const [term, ...older] = branches(site.repos), all = inOrder(site.repos), rest = older.flatMap(b => b.list).slice(0, 11);
  return html`
    <section class="repos" id="repos" aria-labelledby="repos-title" style="--rows:${rowsOf(site.repos, site.settings.repos.next)}">
      <div class="hold">
        <i class="trunk" aria-hidden="true"></i>
        <div class="head">${head('Repos', { tag: 'h2', id: 'repos-title', weight: .56 })}</div>
        <nav class="tree" aria-label="Repos by term">${tree(site.repos, site.settings.repos.next, () => '')}</nav>
        <div class="reel"><div class="row prints" style="--n:${term.list.length};--m:${Math.ceil((rest.length + 1) / 2)}">
          ${term.list.map(r => cover(site, r, { sizes: '(max-width: 859px) 150vw, 56vw', more: ` data-of="${esc(r.name)}"` }))}
          <div class="older">
            ${rest.map(r => cover(site, r, { cls: 'is-small', sizes: '28vw', more: ` data-of="${esc(r.name)}"` }))}
            <a class="all" href="/repos/"><b>All ${inWords(all.length)} repos</b>${ARROW()}</a>
          </div>
        </div></div>
      </div>
    </section>`;
}

/* ---------- a door opens in the sky. Behind it is the Atlas; then one looks out at the stars, and falls back through the opening
   of a dome: the whole time it was the sky above an observatory. All of this happens in one window that stays where it is
   (.hold), while the page goes on. Without scroll timelines the parts stand below each other */
const STATIONED = [-204, 0, 2007], DOMED = [-250, 0, 2007];
// a place in the painting of the dome, whose rungs carry the seven steps of Sky; measured on the painting as it lies here
const RUNG = [[1400, 770], [1372, 721], [1348, 670], [1314, 620], [1287, 570], [1254, 517], [1235, 459]];
function worlds(site) {
  const named = STOPS.filter(s => s.light), steps = site.steps.filter(s => FAR[s.id]);
  return html`
    <section class="worlds" aria-label="Atlas and Sky">
      <i class="at" id="atlas"></i><i class="at" id="sky"></i><i class="at is-open"></i>
      <div class="hold">
        <div class="layer atlas is-dark">
          <div class="frame">
            ${view(site, 'station', STATIONED, { cls: 'far', alt: `Astesia plays the violin on a spacecraft` })}
            ${picture(site, 'limb-corner', { cls: 'planet', sizes: 'max(65vw, 121vh)' })}${star(1184, 669, 'calc(236 * var(--f))', { cls: 'sunrise' })}
            ${named.map((s, i) => html`<a class="lit" href="/atlas/#${s.id}" style="--x:${s.light[0]};--y:${s.light[1]};--i:${i}">${star(0, 0, '96px', { alive: i * 2.3 })}<b>${esc(s.name)}</b><span>${esc(s.year)}</span></a>`)}
          </div>
          <div class="words">
            ${head('Atlas', { tag: 'h2', weight: .56 })}
            <p>A chart of days to come: some fixed by the sky, some promised by people.</p>
            <a class="go" href="/atlas/">Open the chart ${ARROW()}</a>
          </div>
        </div>
        <i class="rim" aria-hidden="true"></i>
        <div class="layer space" aria-hidden="true"><canvas data-heaven aria-hidden="true"></canvas></div>
        <div class="layer dome">
          <div class="frame">${view(site, 'dome', DOMED, { cls: 'far', alt: `Astesia under the open dome of an observatory` })}</div>
        </div>
        <div class="layer sky is-dark">
          <div class="frame"><ol>
            ${steps.map((s, i) => html`<li style="--x:${RUNG[i][0]};--y:${RUNG[i][1]};--i:${i}"><a href="/sky/#${s.id}">${star(0, 0, '64px')}<b>${FAR[s.id][0]}</b> <span>${FAR[s.id][1]}</span></a></li>`)}
          </ol></div>
          <div class="words">
            ${head('Sky', { tag: 'h2', weight: .56 })}
            <p>Seven steps outward, from tonight’s planets to as far as anyone can see.</p>
            <a class="go" href="/sky/">Go outward ${ARROW()}</a>
          </div>
        </div>
      </div>
    </section>`;
}

/* ---------- the newest texts, once there are any. An aurora hangs over a frozen lake (tools/scenes/lake.py), and somebody stands at the shore with a
   lamp. Before each text one sees Jupiter on the evening of its day, with the moons where they stood, in the sky that the text has on its own page */
const small = (date, { globe: [zone, , , pale, belt, deep], dark }) => {
  const R = 16, band = (y, high, colour) => { const x = Math.sqrt(R * R - (Math.abs(y) + high / 2) ** 2); return `<path stroke="${colour}" stroke-width="${high}" d="M${-x.toFixed(1)} ${y}h${(2 * x).toFixed(1)}"/>`; };
  return `<svg viewBox="-46 -46 92 92" aria-hidden="true"><g transform="rotate(-14)"><circle r="${R}" fill="${zone}"/>${
    [[-11.6, 3, pale], [-5.6, 3.2, belt], [4.6, 4.2, belt], [11.2, 3.4, pale]].map(b => band(...b)).join('')}<path fill="${deep}" opacity=".42" d="M0 ${-R}A${R} ${R} 0 0 0 0 ${R}A22 22 0 0 1 0 ${-R}"/>${
    moonsAt(evening(date)).filter(isSeen).map(m => `<circle cx="${along(m.at, R, 1).toFixed(1)}" r="${{ Ganymede: 2.5, Callisto: 2.3, Io: 2, Europa: 1.8 }[m.name]}" fill="${dark ? '#fff' : deep}"/>`).join('')}</g></svg>`;
};
const longDay = date => {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' });
};
const writing = site => {
  const skies = skiesOf(site.posts), texts = site.posts.map((p, i) => [p, SKIES[skies[i]]]).filter(([p]) => p.kind !== 'Manual').slice(0, 3);
  return texts.length > 0 && html`
    <section class="posts is-dark" id="writing" aria-labelledby="writing-title">
      <canvas class="aurora" aria-hidden="true"></canvas>
      ${picture(site, 'lake', { cls: 'lake', sizes: '(max-width: 1000px) 165vw, 101vw' })}
      ${site.pictures.visitor && html`<div class="shore"><i class="lamp"></i>${picture(site, 'visitor', { cls: 'stands', sizes: '80px', alt: `Astesia at the shore of a frozen lake` })}${star(0, 0, 'calc(44 * var(--p))', { alive: 1.4 })}</div>`}
      ${head('Writing', { tag: 'h2', id: 'writing-title', weight: .62 })}
      <ol>
        ${texts.map(([p, sky]) => html`
          <li><a href="${p.url}"${p.lang && ` lang="${p.lang}"`}>
            <i style="background:${sky.sky}">${small(p.date, sky)}</i><b>${esc(p.title)}</b><time datetime="${p.date}">${longDay(p.date)}</time>
          </a></li>`)}
      </ol>
      <a class="go" href="/writing/">${site.posts.length > 1 ? 'All texts' : 'To the text'} ${ARROW()}</a>
    </section>`;
};

/* ---------- the end. The Moon rises over her, and what this site is about is said in three sentences. The great star beside her in the
   painting is the Pole Star here: her name means the pole of the stars. Its light falls through the letters of the motto (site/js/shafts.js),
   and a red line hangs from it, down to the two stars that point at it in every night of the year. The Big Dipper holds the other pages. All
   stars stand where they stand in the sky, on a chart round the pole, DEGREE units to a degree; they are counted from Dubhe. Only the companion
   of Mizar is drawn four times as far from it as it is, so that one can tell the two pages there apart. Stars may point, people choose and walk */
const DEGREE = 44, [DIPPER, POLARIS] = ['Ursa Major', 'Ursa Minor'].map((n, i) => { const { stars } = figures.find(f => f.name === n); return i ? stars[0] : stars; }),
  round = v => Math.round(v), polar = d => [Math.atan2(d[1], d[0]), (90 - Math.asin(d[2]) * 180 / Math.PI) * DEGREE],
  // the hour at which the two pointers hang straight below the Pole Star
  HOUR = (([a, r], [b, q]) => Math.atan2(q * Math.sin(b) - r * Math.sin(a), q * Math.cos(b) - r * Math.cos(a)))(polar(DIPPER[0].d), polar(POLARIS.d)),
  onChart = d => { const [ra, r] = polar(d); return [-r * Math.sin(HOUR - ra), -r * Math.cos(HOUR - ra)]; },
  [DX, DY] = onChart(DIPPER[0].d), fromDubhe = d => { const [x, y] = onChart(d); return [round(x - DX), round(y - DY)]; },
  ALCOR = { name: 'Alcor', mag: 4, ly: 82, d: equatorial(201.31, 54.99) };
/* the places on its stars, along the handle and round the bowl. Where the name stands: first in a wide window, where the Dipper lies, then in an
   upright one, where it hangs from its handle */
const SEATS = { '/now/': [6, 'up', 'right'], '/repos/': [5, 'down', 'left'], '/writing/': [ALCOR, 'up', 'right'], '/atlas/': [4, 'under', 'right'], '/sky/': [3, 'over', 'right'],
  '/astesia/': [2, 'low', 'up'], '/signal/': [1, 'down', 'left'], '/about/': [0, 'left', 'down'] };
function vault() {
  const [box, seven] = [{ x: -1500, y: -1500, w: 1800, h: 2600 }, DIPPER.map(s => fromDubhe(s.d))], pole = [round(-DX), round(-DY)],
    inside = ([x, y]) => x > box.x && x < box.x + box.w && y > -1220 && y < 1000,
    others = [...loose.map(s => ({ mag: s.mag, d: equatorial(s.ra, s.dec) })), ...figures.flatMap(f => f.name === 'Ursa Major' ? [] : f.stars)].map(s => ({ mag: s.mag, p: fromDubhe(s.d) })).filter(s => inside(s.p)),
    ring = dec => `<circle cx="${pole[0]}" cy="${pole[1]}" r="${(90 - dec) * DEGREE}"/>`,
    ray = h => { const a = HOUR - h * Math.PI / 12, p = r => `${round(pole[0] - r * Math.sin(a))} ${round(pole[1] - r * Math.cos(a))}`; return `M${p(10 * DEGREE)}L${p(60 * DEGREE)}`; },
    thread = [[0, 1], [1, 2], [2, 3], [0, 3], [3, 4], [4, 5], [5, 6]].map(([a, b], i) => {
      const [p, q] = [seven[a], seven[b]], l = Math.hypot(q[0] - p[0], q[1] - p[1]), end = (p, q) => p.map((v, k) => round(v + (q[k] - v) * 26 / l));
      return `<path pathLength="1" style="--i:${[0, 1, 2, 1.4, 3, 4, 5][i]}" d="M${end(p, q)}L${end(q, p)}"/>`;
    });
  return html`
    <svg class="vault" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" aria-hidden="true">
      <g class="net">${[80, 70, 60, 50, 40].map(ring)}<path d="${Array.from({ length: 24 }, (_, h) => ray(h)).join('')}"/></g>
      <circle class="scale" cx="${pole[0]}" cy="${pole[1]}" r="${31 * DEGREE}" pathLength="1440"/>
      ${[[-9, 2.6, 3.4], [2.6, 3.7, 2.2], [3.7, 9, 1.4]].map(([lo, hi, size]) => `<path class="dust" stroke-width="${size * 2}" d="${others.filter(s => s.mag >= lo && s.mag < hi).map(s => `M${s.p.join(' ')}h0`).join('')}"/>`)}
      <g class="thread">${thread}</g>
    </svg>`;
}
function dawn(site) {
  const motto = (words, right) => titleSvg(words, { weight: .56, most: 90, right, row: 0 }), newest = inOrder(site.repos)[0],
    all = [...places(site), ['Signal', '/signal/'], ['About', '/about/']];
  return html`
    <footer class="dawn is-dark" id="astesia" aria-labelledby="astesia-title">
      <div class="frame">
        <i class="pole"></i>${view(site, 'moon', [84, -4, 2060], { cls: 'far', alt: `Astesia before the full Moon` })}
      </div>
      <div class="tells">
        ${head('Astesia', { tag: 'h2', id: 'astesia-title', weight: .62 })}
        <p>In the game Arknights, the old charts of the sky are wrong. Astesia measures the stars again and gives the new map away.</p>
        <p>The notes on this site are free in the same way.</p>
        <a class="go" href="/astesia/">Her whole story ${ARROW()}</a>
      </div>
      ${dots(29, 210, 1600, 900)}
      <p class="motto"><canvas class="shafts" aria-hidden="true"></canvas><span class="vh">Per aspera ad astra</span><span class="per">${motto('PER ASPERA')}</span><span class="ad">${motto('AD ASTRA')}</span></p>
      <div class="chart">
      ${vault()}
      <i class="plumb" aria-hidden="true"></i><i class="tip" aria-hidden="true"></i>
      <p class="hint">The last two stars of the Big Dipper point to the Pole Star.</p>
      <nav class="places" aria-label="Places">
        ${all.map(([name, href], i) => {
          const [seat, wide, tall] = SEATS[href], s = seat.d ? seat : DIPPER[seat], beside = seat.d && fromDubhe(DIPPER[5].d),
            [x, y] = fromDubhe(s.d).map((v, k) => beside ? round(beside[k] + 4 * (v - beside[k])) : v);
          return html`
            <a href="${href}" class="is-${wide} t-${tall}" style="${css({ '--x': x, '--y': y, '--i': i })}">
              ${star(0, 0, `calc(${round((150 - 20 * s.mag) * (beside ? .8 : 1))} * var(--g))`)}${door(site, href, { size: '170px', art: href === '/repos/' && newest && cover(site, newest, { as: 'span', sizes: '170px' }) })}
              <span class="name"><b>${name}</b><span>${doorTo(site, href).say}</span></span>
            </a>`;
        })}
      </nav>
      <a class="again" href="#main"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V4M5 11l7-7 7 7"/></svg><b>Back to the top</b></a>
      </div>
      <div class="low">
        ${mist(7)}
        ${view(site, 'winter', [0, 0, 500], { cls: 'looks', sizes: '(max-aspect-ratio: 8/5) 46vw, 34vw', alt: `Astesia looks up at the stars`, more: ' data-wind="sky"' })}
        <i class="ray" aria-hidden="true">${star(0, 0, 'calc(.17 * var(--hers))')}</i>
      </div>
      <div class="foot text">
        ${links(site, '/')}
        ${credit(site, ['autumn', 'snow-land', 'summer', 'station', 'dome', 'moon', 'winter', 'visitor'])}
      </div>
    </footer>`;
}

export const front = site => page(site, {
  path: '/',
  title: site.settings.name,
  cls: 'at-home',
  styles: ['home', 'cover'],
  scripts: ['home.js'],
  later: ['wind.js'],
  wind: ['home', 'sky'],
  body: html`
    <main id="main">${first(site)}${now(site)}<div class="heaven"><div class="clouds" aria-hidden="true"><div class="frame">${view(site, 'summer', [-80, -60, 2700], { cls: 'far' })}</div></div>${repos(site)}${worlds(site)}</div>${writing(site)}</main>${dawn(site)}`,
  // what home.js has to know to ask GitHub for newer repos
  data: json('repos-data', {
    rules: { ...site.settings.repos, pages: site.repos.filter(r => r.page).map(r => r.name) },
    next: site.settings.repos.next, pushed: site.repos.map(r => [r.name, r.pushed]),
    looks: Object.fromEntries(site.repos.filter(r => !r.here).map(r => [r.name, coverOf(r).lit || coverOf(r).ground[0]]))
  })
});
