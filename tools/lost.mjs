/* The page for an address that does not exist. Nobody is there: she has gone for a drive. The painting `holiday` fills the window,
   its trees in the mist of a morning, and before them stands the 404, in the wind. A second copy of the painting lies before
   that and shows only the car, her hat and her hair. site/js/lost.js looks for what may have been meant.
   And the addresses that have moved. */
import { title } from '../site/js/type.js';
import { ARROW, end, esc, html, page, places, star, view } from './parts.mjs';

/* the outline of the car, her hat and her hair on a field of 1400 by 600, for the leaves whose shadows fall on it (about.mjs). The picture
   holiday-car has the same outline to the hair, and the glass of the windscreen lets a little of what is behind it through */
export const CAR = 'M1400 314L1355 300 1322 293 1295 285 1263 278 1239 273 1199 267 1180 265 1155 250 1133 244 1105 240 1052 236 991 234 984 226 975 216 973 208 965 199 967 192 973 186 980 168 983 146 973 124 959 105 947 92 931 82 918 69 908 63 895 60 880 60 866 64 857 69 843 63 821 41 799 28 779 20 767 15 732 15 720 18 704 26 690 43 690 79 695 95 704 112 724 145 733 160 728 170 723 181 720 192 721 203 725 214 727 217 503 218 500 206 554 56 555 48 541 40 536 28 514 24 476 20 394 18 377 21 363 28 355 39 335 56 280 106 281 118 256 142 175 220 155 234 149 228 151 215 133 207 105 209 78 201 61 200 50 208 -20 209V620H1420V314Z';
export const cutOut = site => site.pictures['holiday-car'] ? `--car:url(${site.assets.img}${site.pictures['holiday-car'].file})` : '';
// where the painting lies on the frame: low enough that the digits look over her hat, and in front of a piece of sky
const AT = [-90, 104, 1720];
/* 404 with its nought behind her hat. The last digit stands closer than in the alphabet, or the hat would hide half of it. Its level
   stroke runs on, and the wind draws thin streaks out of it: where they begin, how high, how strong. They begin on the slope of the
   letters and are gone before the window ends: thicker or cut off by the window they would look like a fourth character */
const DRAWN = [[21.62, .34, .07], [21.1, .98, .15], [20.42, 2.66, .2], [19.72, 3.36, .1], [19.38, 3.86, .06]], to2 = v => +v.toFixed(2),
  drawn = html`<svg class="digits" viewBox="-.7 -.42 23.4 4.84" aria-hidden="true">
    <linearGradient id="coral" gradientUnits="userSpaceOnUse" x1="0" y1="4" x2="24" y2="0"><stop stop-color="#f04a30"/><stop offset=".55" stop-color="#ff5a3c"/><stop offset="1" stop-color="#ff7a58"/></linearGradient>
    <linearGradient id="gone" gradientUnits="userSpaceOnUse" x1="19.8" x2="23.1" y1="0" y2="0"><stop stop-color="#ff6b4a"/><stop offset="1" stop-color="#ff8f70" stop-opacity="0"/></linearGradient>
    ${title('404', { weight: .84, right: 400 }).paths.map((d, i) => html`<path d="${d}" transform="translate(${i < 2 ? .3 : i > 2 ? -.72 : 0})"/>`)}
    ${DRAWN.map(([x, y, w], i) => html`<path class="blown" style="--n:${i}" d="M${to2(x - .75 * w)} ${to2(y + w)}H23.4V${y}H${x}Z"/>`)}
  </svg>`;
// light on the chrome: the corner of the windscreen, the mirror, the lock of the boot
const GLINTS = [[338, 141, 84], [486, 588, 46], [1236, 579, 60]];

export const lostPage = site => {
  const car = view(site, 'holiday', AT, { eager: true });
  return { '404.html': page(site, {
    path: '/404.html',
    title: 'Nobody here',
    description: 'There is nothing at this address.',
    robots: 'noindex',
    styles: ['lost'],
    scripts: ['lost.js'],
    look: { ground: '#a6b4c4', ink: '#1a2230', soft: '#3f495c', glow: '#ffffff' },
    body: html`
      <svg class="defs" aria-hidden="true">
        <filter id="breeze" color-interpolation-filters="sRGB">
          <feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>
          <feComponentTransfer>
            <feFuncR type="table" tableValues=".337 .373 .447 .561 .678 .784 .859 .91 .953 .984"/>
            <feFuncG type="table" tableValues=".396 .435 .51 .627 .729 .82 .878 .914 .945 .98"/>
            <feFuncB type="table" tableValues=".478 .518 .592 .702 .788 .859 .902 .925 .937 .973"/>
          </feComponentTransfer>
        </filter>
      </svg>
      <main id="main" class="lost">
        <div class="drive">
          <div class="frame">${view(site, 'holiday', AT, { cls: 'trees', eager: true, alt: `Astesia drives past in a white convertible, in a hat with a very wide brim` })}</div>
          <i class="rush"></i>
          <h1><span class="vh">404</span>${drawn}</h1>
          <i class="rush is-fast"></i>
          <div class="frame is-car" aria-hidden="true" style="${cutOut(site)}">${car && [car, ...GLINTS.map(([x, y, size], i) => star(x, y, size, { alive: i * 2.3 }))]}</div>
          <i class="shine"></i>
        </div>
        <div class="nobody text">
          <p class="says">Nobody is at this address. <span>She has gone for a drive.</span></p>
          <div class="maybe" hidden><p>You asked for <b></b>. Perhaps you meant</p><ul></ul></div>
          <nav class="ways" aria-label="Places"><a class="go" href="/">Back to the front page ${ARROW()}</a><span class="crumbs">${places(site).map(([name, href]) => html`<a href="${href}">${name}</a>`)}</span></nav>
        </div>
      </main>
      ${end(site, { path: '/404.html', hers: ['holiday'], from: '#e6e3e3' })}`
  }) };
};

// a page at an address that is no longer in use, and leads to the new one
const moved = (site, to) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg"><link rel="canonical" href="${esc(site.settings.address + to)}"><meta http-equiv="refresh" content="0; url=${esc(to)}"></head>
<body><a href="${esc(to)}">This page has moved</a></body></html>
`;
export const movedPages = site => Object.fromEntries([
  ['models', '/atlas/'], ['ship', '/about/'],
  // ten models of the universe stood in the Atlas before the days to come did
  ...['ptolemy', 'tycho', 'copernicus', 'kepler', 'herschel', 'lambda', 'huntian', 'gaitian', 'astrolabe', 'hubble'].flatMap(m => [['models/' + m, '/atlas/'], ['atlas/' + m, '/atlas/']])
].map(([from, to]) => [from + '/index.html', moved(site, to)]));
