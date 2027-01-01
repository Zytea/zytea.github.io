/* The page /signal/ is a small music machine, and it is one song: she plays in the great clock, then comes the table, the record, the
   sky of this evening, and in the end the Sun rises.

   On the stage five orbits of light lie round her, one for each instrument, with sixteen places each. A light is a sound, and a higher
   note floats higher. The table below it is the same instrument unrolled, and the record holds the tune that plays. What is drawn here
   is one pattern standing still, so the page has it without scripts too. site/js/signal.js makes it play, site/js/record.js cuts the
   record, site/js/evening.js sets the Sun, the Moon and the planets on their ring, site/js/sound.js has the sounds, and
   site/js/orbits.js knows where everything lies. The words are content/pages/signal.md, a part for each scene in this order. */
import { markPath } from '../site/js/mark.js';
import { evening } from '../site/js/jupiter.js';
import { longDate } from '../site/js/lists.js';
import { EDGE, FAR, FRAME, MID, STEPS, dress, oval, place, ring, round } from '../site/js/orbits.js';
import { BANDS } from '../site/js/record.js';
import { sound } from '../site/js/sound.js';
import { kick } from '../site/js/strokes.js';
import { digit } from '../site/js/type.js';
import { end, esc, head, html, page, picture } from './parts.mjs';
import { told } from './reading.mjs';

// what stands under the title once somebody has chosen a pattern, and before that
const STILL = 'Trance', FIRST = 'Every light round her is a sound. <span>Press a dot to add one.</span><span>You set them in the table below.</span>', SAYS = {
  'Trance': 'A kick on every beat, the bass in between.',
  'Techno': 'Four kicks, and one more at the end.',
  'Drum and bass': 'The fastest one. Its second kick comes late.',
  'ZYTEA': 'The signature, played from left to right.',
  'Tonight': 'The Sun, the Moon and tonight’s planets, each where it stands.',
  'Yours': 'Now it is yours. The link brings it back.'
};
const many = [...Array(STEPS).keys()], colour = k => `--c:var(--c${k});--d:var(--d${k});--t:var(--t${k})`, isNote = (k, i) => k > 2 && sound.on(k, i), fix = v => +v.toFixed(1);
// what stands in the ring of a button that plays something, or copies it
const NOTE = '<svg class="note" viewBox="0 0 18 18" aria-hidden="true"><path d="M6.5 14.2V3.2L15 1.5v11"/><circle cx="4.4" cy="14.4" r="2.3"/><circle cx="12.9" cy="12.7" r="2.3"/></svg>',
  COPY = '<svg class="note" viewBox="0 0 18 18" aria-hidden="true"><path d="M11.5 5.5V2.2a1 1 0 0 0-1-1H2.2a1 1 0 0 0-1 1v8.3a1 1 0 0 0 1 1h3.3M7.5 6.5h8.3a1 1 0 0 1 1 1v8.3a1 1 0 0 1-1 1H7.5a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1z"/></svg>',
  go = (cls, says, sign, more = '') => `<button type="button" class="go ${cls}"><span>${says}</span>${more}${sign}</button>`;

/* ---------- the stage. The painting lies on the same frame as the orbits. --her: her outline, so that light can fall on the clock behind
   her, or on her alone, and an orbit can pass behind her head */
const word = (text, more = '') => `<span${more}>${head(text, { tag: 'span', weight: .7 })}</span>`,
  plays = html`${word('Play')}${word('Stop', ' hidden')}`;
/* the name of an instrument stands on the near side of its orbit, in the middle between two steps, like the height on a line of a
   map. at: between which ones. On a phone one sees only the middle of the orbits, so there it stands further to the left */
const names = (at, cls) => html`
  <g class="${cls}">
    ${FAR.map((r, k) => {
      const o = oval(r), a = round(o, place(r, at)), on = d => [o.cx + o.rx * Math.cos(a + d), o.cy + o.ry * Math.sin(a + d)],
        // how long the line is from one angle to another: a flat oval has more of it on one side of the middle than on the other
        long = (from, to) => [...Array(40).keys()].reduce((s, i) => { const [p, q] = [i, i + 1].map(n => on(from + (to - from) * n / 40)); return s + Math.hypot(q[0] - p[0], q[1] - p[1]); }, 0);
      return `<path id="${cls}${k}" d="M${on(.7).map(fix).join(' ')}A${fix(o.rx)} ${fix(o.ry)} 0 0 0 ${on(-.7).map(fix).join(' ')}"/><text style="${colour(k)}" dy=".34em"><textPath href="#${cls}${k}" startOffset="${fix(100 * long(.7, 0) / long(.7, -.7))}%">${sound.tracks[k].name}</textPath></text>`;
    })}
  </g>`;
const stage = site => html`
  <section class="stage" data-menu="">
    <div class="scene">
      ${site.pictures.clock && picture(site, 'clock', { eager: true, sizes: '(max-aspect-ratio: 1/1) 314vw, 131vw', more: ' fetchpriority="high"', alt: `Astesia plays the viola, standing on a great clock` })}
      <i class="tint"></i><i class="lift"></i><i class="flash"></i><i class="flash is-far"></i><canvas class="glow" aria-hidden="true"></canvas>
    </div>
    <div class="round">
      <svg class="orbits" viewBox="0 0 1600 860" aria-hidden="true">
        ${FAR.map((r, k) => {
          const o = oval(r);
          return `<ellipse cx="${o.cx}" cy="${fix(o.cy)}" rx="${fix(o.rx)}" ry="${fix(o.ry)}" style="${colour(k)}"/>`;
        }).join('')}
      </svg>
      <canvas class="show" aria-hidden="true"></canvas>
      <div class="lights" aria-hidden="true">
        ${FAR.map((r, k) => many.map(i => {
          const p = place(r, i);
          return `<i class="s${sound.on(k, i) ? ' is-on' : ''}${isNote(k, i) ? ' is-note' : ''}${p.x < MID[0] ? ' is-left' : ''}" style="--x:${fix(p.x)};--y:${fix(p.y)};--z:${p.s.toFixed(3)};${colour(k)}${isNote(k, i) ? `;--n:${sound.sign(k, i)}` : ''}"></i>`;
        }).join('')).join('')}
      </div>
      <svg class="names" viewBox="0 0 1600 860" aria-hidden="true">${names(5.5, 'wide')}${names(6.5, 'tall')}</svg>
    </div>
    <div class="says">
      ${head('Signal', { weight: .62 })}
      <p class="told" aria-live="polite">${FIRST}</p>
      <p class="needs">The instrument needs JavaScript. This is its pattern ${STILL}, standing still.</p>
    </div>
    <div class="name">
      <div class="wire">${head(STILL, { tag: 'p', most: 84, weight: .62 })}</div>
      <p class="at"></p>
      <button type="button" class="link"><span>Copy a link to this tune</span></button>
    </div>
    <div class="console">
      <button type="button" class="play">${plays}</button>
      <div class="sets" role="group" aria-label="Patterns">
        ${[...sound.sets, 'Yours'].map(name => `<button type="button" data-say="${esc(SAYS[name])}" aria-pressed="${name === STILL}"${name === 'Yours' ? ' hidden' : ''}>${esc(name)}</button>`)}
      </div>
      <label class="tempo"><span><b>${sound.bpm}</b> BPM</span><input type="range" min="70" max="180" value="${sound.bpm}" aria-label="Tempo"></label>
    </div>
  </section>`;

/* ---------- the table: a row for each instrument, and all rows lie on the slope of the signature, so that a step is one leaning line
   through all of them. A note fills its cell as high as it sounds. On both sides the pattern begins again, fainter and fainter, until
   the window ends, or where the name of the row stands. --i: which step, --g: how many groups of four lie before it */
const SIGNS = html`<svg class="defs" aria-hidden="true"><defs>
  ${[...Array(10).keys()].map(n => `<symbol id="s${n}" viewBox="-.5 -.5 9 5"><path d="${digit(n, .8)}" fill="currentColor"/></symbol>`).join('')}
</defs></svg>`;
const inside = (k, i) => `<svg viewBox="0 0 9 5" aria-hidden="true"><use${isNote(k, i) ? ` href="#s${sound.sign(k, i)}"` : ''}/></svg>`,
  states = (k, i) => `${sound.on(k, i) ? ' is-on' : ''}${isNote(k, i) ? ' is-note' : ''}`,
  spot = (k, i, at = i) => `--i:${at};--g:${at >> 2}${isNote(k, i) ? `;--n:${sound.sign(k, i)}` : ''}`,
  table = part => html`
  <section class="score" id="${part.id}" data-menu="">
    ${SIGNS}
    <div class="lead">${part.title}</div>
    <div class="rows" role="group" aria-label="The tune as a table" data-now="0">
      ${sound.tracks.map((t, k) => html`
        <div class="row" role="group" aria-label="${t.name}" style="${colour(k)}">
          <button type="button" class="hear"><i></i><span>${t.name}</span></button>
          ${many.map(i => `<button type="button" class="cell${states(k, i)}" style="${spot(k, i)}" tabindex="-1" disabled>${inside(k, i)}</button>`)}
          ${[...[-4, -3, -2, -1].slice(k), 16, 17, 18, 19, 20].map(at => {
            const i = (at + 16) % 16;
            return `<i class="ghost${states(k, i)}" data-i="${i}" style="${spot(k, i, at)};--far:${at < 0 ? -at : at - 15}">${inside(k, i)}</i>`;
          })}
        </div>`)}
      <i class="beam"></i><i class="beam"></i>
    </div>
    <p class="code" aria-hidden="true"></p>
    <div class="carry text">
      ${part.rest}
      ${go('copy', 'Copy the link', COPY)}
    </div>
  </section>`;

/* ---------- the record, and she stands on its edge and plays. The wave of a kick comes out of the outermost groove at the top and runs to
   the edge of the window: the first LONG seconds of it. Above it is the sky of the table, below it another one. A bundle of lines
   goes with it, as in the groove. Its quiet end is drawn larger than it is, or nobody would see it */
const LONG = .135, HIGH = 150, FINE = 560,
  // a line of light: one stroke over the other, the lower ones wider and fainter
  shine = id => [[64, .06], [46, .1], [32, .15], [21, .26], [12, .5], [4.4, 1]].map(([w, o]) => `<use href="#${id}" style="--w:${w};--o:${o}"/>`).join('');
function wave() {
  const line = [...Array(FINE + 1).keys()].map(i => `${fix(i / FINE * 1600)} ${fix(-HIGH * kick(i / FINE * LONG, .42))}`).join('L'),
    box = 'viewBox="0 -300 1600 600" preserveAspectRatio="none" aria-hidden="true"';
  return {
    // far more of it than one sees, because it is squeezed together while the wave is still flat
    sky: html`<svg class="swing is-sky" ${box}><path d="M${line}V-3800H0Z"/></svg>`,
    light: html`
      <svg class="swing" ${box}>
        <defs><path id="kick" d="M${line}" vector-effect="non-scaling-stroke"/></defs>
        ${[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map(j => `<use href="#kick" class="by" style="--o:${(1 - Math.abs(j) / 6.5).toFixed(2)}" transform="matrix(1 ${(j * .0085).toFixed(4)} 0 ${(1 - Math.abs(j) / 6).toFixed(2)} 0 ${j * 8})"/>`)}
        ${shine('kick')}
      </svg>`,
    // the groove itself, from the edge of the window up to where the wave begins
    rim: html`<svg class="rim" viewBox="0 0 1600 1600" aria-hidden="true"><defs><path id="rim" d="M48 800A752 752 0 0 1 800 48" vector-effect="non-scaling-stroke"/></defs>${shine('rim')}</svg>`
  };
}
const drop = (site, [made, name]) => {
  const w = wave();
  return html`
  <section class="drop is-dark">
    <i class="from is-dark" data-menu="#514a58"></i><i class="from is-dark is-late" data-menu="#1f1f2a"></i>
    ${w.sky}
    <i class="corona"></i>
    <i class="she"${site.pictures.clock && site.pictures['clock-her'] ? ' role="img" aria-label="Astesia, small, stands on the edge of the record and plays"' : ' hidden'}></i>
    <div class="disc">
      <canvas class="turns" role="img" aria-label="A record as wide as the window. It holds the tune that plays, and each of its five grooves swings as one instrument sounds"></canvas>
      <i class="shade"></i>
      ${w.rim}
      <div class="label turns">
        <svg viewBox="-100 -100 200 200" aria-hidden="true">
          <path d="${markPath(.95)}" transform="translate(0 -28) scale(3.7) translate(-19.3 -9)"/>
          <text y="44" class="which">${STILL}</text><text y="60" class="fast">${sound.bpm} beats a minute</text>
          <circle r="5.5"/>
        </svg>
      </div>
      <i class="needle"></i>
      ${sound.tracks.map((t, k) => `<button type="button" class="groove" style="--r:${BANDS[k]};--c:var(--c${k})"><i></i><span>${t.name}</span></button>`)}
    </div>
    ${w.light}
    <div class="made text" id="${made.id}">${made.title}${made.rest}${go('boom', 'Hear a kick', NOTE)}</div>
    <div class="sign text" id="${name.id}">${name.title}${name.rest}${go('mine', 'Play ZYTEA', NOTE)}</div>
  </section>`;
};

/* ---------- this evening: the ring of the zodiac over our heads. Its metal is drawn here, and the light on it by evening.js, where
   the bodies stand. site/img/zodiac.avif is the ink on it */
const tonight = (site, part) => {
  const line = (from, to, up) => { const all = []; for (let a = from; (to - a) * Math.sign(to - from) > -.01; a += (to - from) / 60) { const p = ring(270 - a, up); all.push(`${fix(p.x)} ${fix(p.y)}`); } return all; },
    band = (from, to) => `M${line(from, to, 1).join('L')}L${line(to, from, -1).join('L')}Z`, over = band(-EDGE, EDGE), behind = band(EDGE, 360 - EDGE);
  return html`
  <section class="tonight is-dark" id="${part.id}" data-menu="#1f1f2a">
    <div class="ring">
      <svg class="metal" viewBox="${FRAME.join(' ')}" aria-hidden="true">
        <defs>
          <clipPath id="behind"><path d="${behind}"/></clipPath><clipPath id="over"><path d="${over}"/></clipPath>
          <linearGradient id="brass"><stop offset=".04" stop-color="#4d454b"/><stop offset=".3" stop-color="#8d7f78"/><stop offset=".55" stop-color="#b3a18f"/><stop offset=".8" stop-color="#81746f"/><stop offset="1" stop-color="#4d454b"/></linearGradient>
          <radialGradient id="lamp"><stop offset="0" stop-color="#fff8e8"/><stop offset=".25" stop-color="#f8e2b8"/><stop offset=".55" stop-color="#dcbd8c" stop-opacity=".62"/><stop offset="1" stop-color="#b39a7e" stop-opacity="0"/></radialGradient>
        </defs>
        <path class="behind" d="${behind}"/><g class="lit" clip-path="url(#behind)"></g>
        <path class="over" d="${over}"/><g class="lit" clip-path="url(#over)"></g>
      </svg>
      ${site.pictures.zodiac && picture(site, 'zodiac', { cls: 'ink', sizes: '110vw', alt: 'The ring of the zodiac on a sheet of 1660, with a figure for each of the twelve signs' })}
      <canvas class="rings" aria-hidden="true"></canvas>
      <div class="bodies"></div>
    </div>
    <div class="this text">
      ${head(part.name, { tag: 'h2', weight: .6 })}
      ${part.rest}
      ${go('eve', 'Play Tonight', NOTE, '<span hidden>Stop</span>')}
    </div>
    <p class="when">The sky on <b>${longDate(evening(site.today))}</b> at nine in the evening, UTC+8</p>
  </section>`;
};

export function signalPage(site) {
  const own = site.about.pages.find(p => p.name === 'signal');
  sound.load(STILL);
  const parts = told(own.html).map(({ id, name, html }) => ({
      id, name, title: `<h2 class="set">${name}</h2>`, rest: html.replace(/<h2[^>]*>[^]*?<\/h2>|<\/?section[^>]*>/g, '')
    })), file = p => p ? `url(${site.assets.img}${p.file})` : 'none';
  if (parts.length !== 4) throw Error('content/pages/signal.md has a part for each scene: the table, the record, the name on it, and this evening');
  return {
    'signal/index.html': page(site, {
      path: '/signal/',
      title: 'Signal',
      description: own.summary,
      styles: ['signal'],
      scripts: ['signal.js'],
      cls: 'is-signal',
      dark: true,
      // clock: the painting once more, for the small figure on the record
      look: { ...dress(STILL), her: file(site.pictures['clock-her']), clock: file(site.pictures['clock-small'] || site.pictures.clock) },
      body: html`
        <main id="main">
          ${stage(site)}
          ${table(parts[0])}
          ${drop(site, parts.slice(1, 3))}
          ${tonight(site, parts[3])}
          <div class="bar" inert>
            <button type="button" class="play">${plays}</button>
            <b class="which">${STILL}</b>
            <div class="staff"><canvas aria-hidden="true"></canvas><i></i></div>
          </div>
        </main>
        ${end(site, { path: '/signal/', from: '#1f1f2a', hers: ['clock'] })}`
    })
  };
}
