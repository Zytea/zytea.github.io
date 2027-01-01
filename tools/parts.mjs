/* What every page is made of: the head, the menu, the end, the large titles, pictures and lights, and small helpers for
   HTML. */
import { MONTHS, chance } from '../site/js/draw.js';
import { COLOURS } from '../site/js/light.js';
import { markPath } from '../site/js/mark.js';
import { canWrite, fitting, inLetters, titleSvg } from '../site/js/type.js';
import { lch } from './colour.mjs';
import { scenes } from './ends.mjs';
import { markdown } from './markdown.mjs';

/* html`…` is HTML on several lines. Line breaks and indents next to a tag are taken out again, so that they leave
   no gaps on the page. A list is put together, and false, null and undefined leave nothing. */
const flat = v => Array.isArray(v) ? v.map(flat).join('') : v === false || v == null ? '' : String(v);
export function html(texts, ...values) {
  let out = '';
  texts.forEach((text, i) => {
    out += text.replace(/\n\s*/g, (gap, at) => {
      const before = at ? text[at - 1] : out.at(-1), after = text[at + gap.length];
      return before && before !== '>' && after && after !== '<' ? ' ' : '';
    }) + flat(values[i]);
  });
  return out;
}

export const esc = s => String(s ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');
// Markdown within one line
export const line = text => markdown(text).html.replace(/^<p>([^]*)<\/p>$/, '$1');
export const written = (date, short) => {
  const [y, m, d] = date.slice(0, 10).split('-').map(Number);
  return short ? `${d} ${MONTHS[m - 1]}` : `${d} ${MONTHS[m - 1]} ${y}`;
};
// data for the scripts. No "<" may stand in it, or it could end its own element
export const json = (id, data) =>
  `<script type="application/json" id="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const round = v => +v.toFixed(2);
export const css = values => Object.entries(values)
  .filter(([, v]) => v != null)
  .map(([k, v]) => `${k}:${typeof v === 'number' ? round(v) : v}`)
  .join(';');

// ---------- small drawings
export const OUT = '<svg class="out" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 15L15 3M6 3h9v9"/></svg>';
export const ARROW = back => `<svg class="arrow" viewBox="0 0 24 18" aria-hidden="true"><path d="${
  back ? 'M23 9H2M9 1.7L2 9l7 7.3' : 'M1 9h21M15 1.7L22 9l-7 7.3'}"/></svg>`;
// a light by itself, see .star in base.css. alive: it goes out and comes back, that many seconds later than the others
export const star = (x, y, s, { cls = '', alive, more = '' } = {}) =>
  `<i class="star${alive != null ? ' is-alive' : ''}${cls && ' ' + cls}" style="${css({ '--x': x, '--y': y, '--s': typeof s === 'number' ? s + 'px' : s, '--at': alive == null ? null : -alive + 's' })}" aria-hidden="true"${more}></i>`;
export const mark = (weight = .95, ends = []) => `<path d="${markPath(weight, ...ends)}"/>`;

/* ---------- large titles, in the letters of the signature. What they cannot write stands in the typeface of the text.
     head('Repos', { right: 90 })                      see type.js for right, left, row
     head('Operating Systems', { fit: [742, 178] })    broken into the rows that make it largest in that place. --fit:
                                                       how large then, --tw: how wide it is, for style sheets */
export function head(text, { tag = 'h1', id, fit, weight = .66, say = text, ...more } = {}) {
  const words = inLetters(text), at = id ? ` id="${id}"` : '';
  const { left, right } = more;
  if (!canWrite(text)) return `<${tag}${at} class="set">${esc(text)}</${tag}>`;
  const best = fit && fitting(words, ...fit),
    own = best && {
      ...more, most: best.most, ...right != null && { right: right / best.size }, ...left != null && { left: left / best.size }
    };
  return html`
    <${tag}${at} class="drawn"${best && ` style="${css({ '--fit': best.size, '--wide': best.w, '--rows': best.rows })}"`}>
      <span class="vh">${esc(say)}</span>${titleSvg(words, { weight, ...own || more })}
    </${tag}>`;
}

// ---------- a picture from site/img, by its name. Beside name.avif there may be name-small.avif and name-tiny.avif. sizes: how
// wide it is shown, so that the browser takes the one that fits
export function picture(site, name, { alt = '', cls = '', style = '', sizes = '50vw', eager, more = '' } = {}) {
  const { img } = site.assets, big = site.pictures[name];
  if (!big?.width) throw Error(`Please look at the pictures: there is no site/img/${name}.avif`);
  const all = ['-tiny', '-small'].map(s => site.pictures[name + s]).filter(p => p?.width < big.width).concat(big),
    set = all.length > 1 ? ` srcset="${all.map(p => `${img}${p.file} ${p.width}w`).join(', ')}" sizes="${sizes}"` : '';
  return `<img${cls && ` class="${cls}"`} src="${img}${big.file}"${set} width="${big.width}" height="${big.height}" alt="${
    esc(alt)}"${eager ? '' : ' loading="lazy"'} decoding="async"${style && ` style="${style}"`}${more}>`;
}

/* a painting that fills the window lies on a frame of 1600 by 860 units (.frame in base.css): how far from its left and upper edge,
   and how wide. The frame covers the window, so it may be much wider than that (sizes). One that is not there leaves its place empty */
export const view = (site, name, [x, y, w], { cls = '', sizes = `max(${Math.ceil(w / 16)}vw, ${Math.ceil(w / 8.6)}vh)`, ...more } = {}) => site.pictures[name]
  ? picture(site, name, { cls: `view${cls && ' ' + cls}`, sizes, style: css({ '--x': x, '--y': y, '--w': w }), ...more }) : '';

// her breath on that cold morning, a small cloud of its own: where it lies in the painting, and how wide it is, in widths of that
export const BREATH = [.46286, .17333, .05714];

// whose a print is: its entry in content/pictures.mjs, and the page that it comes from
export const TERMS = { CC0: 'https://creativecommons.org/publicdomain/zero/1.0/', 'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/' };
export function origin(site, print) {
  const p = site.prints.find(q => q.prints.includes(print));
  if (!p) throw Error(`Please look at content/pictures.mjs: it does not say whose ${print} is`);
  const { from = '' } = p;
  return {
    ...p,
    href: from.replace(/^nasa:/, 'https://images.nasa.gov/details/').replace(/^commons:/, 'https://commons.wikimedia.org/wiki/File:'),
    at: from.startsWith('nasa:') ? 'NASA' : from.startsWith('commons:') ? 'Wikimedia Commons' : from && new URL(from).host
  };
}

// ---------- a live drawing with its caption (site/js/plates). bare: without one. first: on a phone it says what one can do before the drawing and not after it
export function drawing(site, name, { caption, cls = '', bare, first } = {}) {
  const p = site.drawings[name];
  if (!p) return '';
  return html`
    <figure class="live${cls && ' ' + cls}" data-plate="${name}" style="--ratio:${p.ratio}">
      ${first && p.hint && html`<b class="tap">${esc(p.hint.replace(/, rest on .*/, ''))}.</b>`}
      <canvas tabindex="0" role="img" aria-label="${esc(p.label)}"></canvas>
      ${!bare && html`<figcaption>${caption && line(caption)}${p.hint && `<b>${esc(p.hint)}.</b>`}</figcaption>`}
    </figure>`;
}
// ![](plate:name "caption") in a text is such a drawing
export const alive = (site, text) => text.replace(
  /<figure><img[^>]*?src="plate:([\w-]+)"[^>]*>(?:<figcaption>([^]*?)<\/figcaption>)?<\/figure>/g,
  (_, name, caption) => {
    const d = drawing(site, name);
    return caption ? d.replace('<figcaption>', () => `<figcaption>${caption} `) : d;
  }
);
// the list of sources at the end of a text folds away
export function sources(text) {
  const i = text.search(/<h2[^>]*id="sources"/);
  if (i < 0) return text;
  const list = text.slice(i).replace(/^<h2[^]*?<\/h2>/, '');
  return `${text.slice(0, i)}<details class="sources"><summary>Where this comes from</summary>${list}</details>`;
}

/* ---------- mist, drawn as a page of notes: flat bars on rows of the same height, thin and few where it begins, long and many where
   it is thick. Three layers of them drift past each other while the page moves (.mist in base.css) */
export function mist(seed, { w = 1600, h = 260, n = 150, row = 8, cls = '' } = {}) {
  const any = chance(seed), layers = ['', '', ''];
  for (let i = 0; i < n; i++) {
    const deep = any() ** .62, y = Math.round(deep * h / row) * row, long = (30 + 560 * any() ** 2.4) * (.5 + deep), x = any() * (w + 300) - 150 - long / 2, thick = [2, 4, 4, row, row][Math.floor(any() * 5)];
    layers[i % 3] += `M${Math.round(x)} ${y}h${Math.round(long)}v${thick}h${-Math.round(long)}z`;
  }
  return `<svg class="mist${cls && ' ' + cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${layers.map((d, i) => `<path style="--i:${i}" d="${d}"/>`).join('')}</svg>`;
}

// ---------- the menu: the places in the order of the day. A place without anything in it is left out
export const places = site => [
  ['Now', '/now/'], ['Repos', '/repos/'], ['Atlas', '/atlas/'], ['Sky', '/sky/'],
  ...site.posts.length ? [['Writing', '/writing/']] : [], ['Astesia', '/astesia/']
];
const LATER = [['Signal', '/signal/'], ['About', '/about/'], ['Credits', '/credits/']],
  hub = site => `https://github.com/${esc(site.settings.repos.user)}`,
  FOLD = '<svg viewBox="0 0 15 11" aria-hidden="true"><path d="M1.5 2l6 7 6-7"/></svg>';
const isAt = (href, path) => path.startsWith(href), here = (href, path) => isAt(href, path) && ` aria-current="${path === href ? 'page' : 'true'}"`;
export const top = (site, path) => {
  // one of the other pages stands in the menu for as long as one is there
  const all = [...places(site), ...LATER.filter(([, href]) => isAt(href, path))], [name] = all.find(([, href]) => isAt(href, path)) || ['Menu'];
  return html`
    <header class="top" id="top">
      <a class="home" href="/" aria-label="${esc(site.settings.name)}, home"><svg viewBox="0 0 36 18" aria-hidden="true"><path d="${markPath(1, -160, 2400)}"/></svg></a>
      <nav aria-label="Main" id="nav" style="--n:${all.length}">
        ${all.map(([name, href]) => html`<a href="${href}"${here(href, path)}>${name}</a>`)}
        <p>${[...LATER.filter(([, href]) => !isAt(href, path)), ['GitHub', hub(site)]].map(([name, href]) => html`<a href="${href}">${name}</a>`)}</p>
      </nav>
      <button class="tool find" type="button" hidden>Search</button>
      <a class="tool hub" href="${hub(site)}">GitHub</a>
      <button class="tool menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="nav" hidden><span>${name}</span>${FOLD}</button>
    </header>`;
};

/* ---------- from one colour to another along the rainbow instead of through grey, as a list for a gradient. way: 1 or -1, which way
   round; without it the shorter one. The steps are taken in OKLCH, and a colour that no screen can show gets paler until one can.
   It starts and arrives slowly, or one would see a line there */
const linear = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, screen = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
function toLch(hex) {
  const [r, g, b] = hex.match(/[\da-f]{2}/gi).map(h => linear(parseInt(h, 16))),
    [l, m, s] = [[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]].map(([x, y, z]) => Math.cbrt(x * r + y * g + z * b)),
    A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)];
}
function toHex([L, C, h]) {
  for (;; C -= .008) {
    const a = C * Math.cos(h), b = C * Math.sin(h),
      [l, m, s] = [[.3963377774, .2158037573], [-.1055613458, -.0638541728], [-.0894841775, -1.291485548]].map(([x, y]) => (L + x * a + y * b) ** 3),
      rgb = [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s];
    if (C <= 0 || rgb.every(v => v > -.002 && v < 1.002)) return '#' + rgb.map(v => Math.round(screen(Math.min(1, Math.max(0, v)))).toString(16).padStart(2, '0')).join('');
  }
}
export function through(colours, { steps = 6 } = {}) {
  const all = colours.map(toLch), n = colours.length - 1, out = [];
  all.slice(1).forEach((b, i) => {
    const a = all[i], turn = 2 * Math.PI;
    // a colour that is nearly white or black has no hue of its own to go to
    const by = a[1] < .025 || b[1] < .025 ? 0 : ((b[2] - a[2] + Math.PI) % turn + turn) % turn - Math.PI;
    const from = a[1] < .025 ? b[2] : a[2];
    for (let k = i ? 1 : 0; k <= steps; k++) { const t = k / steps; out.push(k % steps ? toHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, from + by * t]) : colours[i + k / steps]); }
  });
  // where the step k of all has its place, from 0 to 1
  const N = n * steps, place = k => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const p = (lo + hi) / 2; if (.35 * p + .65 * p * p * (3 - 2 * p) < k / N) lo = p; else hi = p; } return lo; };
  return out.map((c, k) => `${c} ${(100 * place(k)).toFixed(1)}%`).join(',');
}

/* ---------- the round doors. Through each one sees the place that it leads to: a picture, how much wider than the door it is, and
   which point of it lies in the middle. ground: the colour in which that page begins, where there is no picture. say: what is there */
const DOORS = {
  '/': { name: 'First light', say: 'Back to the front page', see: ['autumn', 1.9, .3, .3], ground: '#dee1e9' },
  '/now/': { name: 'Now', say: 'What I do these days', see: ['snow', 4.2, .55, .36], ground: '#a4b2c8' },
  '/repos/': { name: 'Repos', say: 'Notes, one repo for each course', ground: '#c3cad6' },
  '/atlas/': { name: 'Atlas', say: 'Days that have not come yet', see: ['station', 5.4, .365, .31], ground: '#1e2930' },
  '/sky/': { name: 'Sky', say: 'As far as anybody can see', see: ['dome', 4.6, .42, .3], ground: '#161e2d' },
  '/writing/': { name: 'Writing', say: 'Texts, written at night', see: ['winter', 2, .4, .36], ground: '#131822' },
  '/astesia/': { name: 'Astesia', say: 'Her story, from the game Arknights', see: ['autumn', 1.9, .3, .3], ground: '#cfc9d4' },
  '/signal/': { name: 'Signal', say: 'A small music machine', see: ['clock', 5.6, .492, .2], ground: '#212833' },
  '/about/': { name: 'About', say: 'Who I am, and how this is made', see: ['smile', 1.8, .44, .335], ground: '#bfcac9' }
};
// what is seen through a door that is as wide as `size` (for the browser, that takes the smallest picture that fits)
export function door(site, href, { size, art } = {}) {
  const [name, wide, x, y] = DOORS[href]?.see || [], pic = site.pictures[name];
  return html`<i class="door" aria-hidden="true"${!art && !pic && DOORS[href] && ` style="background:${DOORS[href].ground}"`}>${
    art || pic && picture(site, name, { sizes: `calc(${wide} * ${size})`, style: css({ width: wide * 100 + '%', left: 50 - x * wide * 100 + '%', top: 50 - y * wide * 100 * pic.height / pic.width + '%' }) })}</i>`;
}
export const doorTo = (site, href) => DOORS[href];
const nextOf = (site, path) => {
  const way = ['/now/', '/repos/', '/atlas/', '/sky/', ...site.posts.length ? ['/writing/'] : [], '/astesia/', '/signal/', '/about/', '/'];
  // the last page of a kind leads to the next kind, and whatever is not part of the day leads back to its beginning
  const at = way.findIndex(place => place === '/' ? path === place : path.startsWith(place));
  return at < 0 ? '/' : way[at + 1] || '/';
};

/* ---------- the end of a page is a picture of the next place, seen from far away: ends.mjs has one for every place.
     path     this page             from     the colour in which it ends
     hers     the paintings on this page, by the names of their files; every page says whose they are
     more     what else has to be said, as HTML
     next     another page than the one that comes next in the order of the day: { href, name, say, art }, or false: then there is only
              the foot, on `from` */
export function credit(site, hers) {
  const f = site.figures, any = [...Object.values(f.scenes), ...f.paintings].some(s => s.file.split(' ').some(n => hers.includes(n) && site.pictures[n]));
  return any && html`<p>Astesia painted by <a href="${f.profile}">${f.artist}</a>, <a class="whole" href="${f.terms}">${f.licence}</a>, adapted. Arknights © Hypergryph.</p>`;
}
export const links = (site, path = '') => html`
  <p class="more">${[...LATER, ['GitHub', hub(site)], ['RSS feed', '/feed.xml']].map(([name, href]) => html`<a href="${href}"${here(href, path)}>${name}</a>`)}</p>`;
const dark = hex => lch(hex)[0] < .6,
  foot = (site, path, hers, more) => html`
    <div class="foot text">
      <nav class="arm" aria-label="Places">${places(site).map(([name, href]) => html`<a href="${href}"${here(href, path)}>${name}</a>`)}${links(site, path)}</nav>
      ${more && html`<div class="also">${more}</div>`}
      ${credit(site, hers)}
    </div>`;
export function end(site, { path = '', hers = [], more = '', from = '#eff1f4', next } = {}) {
  if (next === false) return html`
  <footer class="end is-bare${dark(from) ? ' is-dark' : ''}" style="--to:${from};--ground:${from}">${foot(site, path, hers, more)}</footer>`;
  const to = next || { href: nextOf(site, path), ...DOORS[nextOf(site, path)] },
    far = scenes[/^\/repos\/./.test(to.href) ? '/repos/*' : to.href](site, { from, path, to }), air = through(far.air);
  return html`
  <footer class="end is-afar to-${far.name}${far.dark ? ' is-dark' : ''}" style="--from:${from};--to:${far.ground};--ground:${far.ground};--air:${air};--fall:${far.fall}">
    <i class="far-air" data-menu data-falls="${air}"></i>
    <div class="afar" aria-hidden="true">${far.back}</div>
    <a class="next" href="${to.href}"><b><span class="vh">Next: ${esc(to.name)}</span>${far.word}</b><span class="go">${esc(to.say)} ${ARROW()}</span></a>
    ${foot(site, path, [...hers, ...far.hers || []], more)}
  </footer>`;
}

/* ---------- a whole page.
     styles, scripts    names in site/css and site/js; base.css and page.js are on every page
     later              scripts that will be asked for soon
     article            the post, on the page of a post
     next               the address of the page that one goes on with. It follows by itself (site/js/onward.js)
     wind               the scenes in content/figures.mjs whose paintings move on this page (see wind.js)
     dark               it begins in the dark: white words, white lights
     look               the colours of the page: { ground, ink, soft, paper, deep, quiet, mark, card, glow }, see base.css */
export function page(site, {
  path, title, description = site.settings.description, styles = [], scripts = [], later = [], article, robots, next,
  cls = '', body, data = '', wind = [], dark, look = {}, expect
}) {
  const { settings: s, assets } = site, full = path === '/' ? s.name : `${title} · ${s.name}`, url = s.address + path,
    own = path.split('/').filter(Boolean).join('-'), card = site.cards?.includes(own) ? `/cards/${own}.jpg` : '/card.jpg',
    all = ['page.js', ...scripts];
  return `<!doctype html>
<html lang="en"${cls || dark ? ` class="${[cls, dark && 'is-dark'].filter(Boolean).join(' ')}"` : ''}${Object.keys(look).length ? ` style="${Object.entries(look).map(([k, v]) => `--${k}:${v}`).join(';')}"` : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">` : `<link rel="canonical" href="${esc(url)}">`}
<meta property="og:site_name" content="${esc(s.name)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(s.address)}${card}">
<meta property="og:image:alt" content="The top of ${card === '/card.jpg' ? 'the front page' : 'this page'}">
${article?.date ? `<meta property="article:published_time" content="${article.date}">\n` : ''}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${look.ground || '#dfe2e9'}">
<meta name="color-scheme" content="only light">
${next ? `<link rel="next" href="${next}">\n` : ''}${expect ? `<link rel="expect" href="#${expect}" blocking="render">\n` : ''}<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="alternate" type="application/atom+xml" title="${esc(s.name)}" href="/feed.xml">
${assets.fonts}
<script>${AGAIN}</script>
${['base', ...styles, ...body.includes('class="end is-afar') ? ['ends'] : []].map(f => `<link rel="stylesheet" href="${assets.css}${f}.css">`).join('\n')}
<script>${BEFORE}</script>
${site.brings(...all, ...later).map(m => `<link rel="modulepreload" href="${assets.js}${m}">`).join('\n')}
${all.map(m => `<script type="module" src="${assets.js}${m}"></script>`).join('\n')}
<script type="speculationrules">{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}</script>
</head>
<body>
<svg class="defs" aria-hidden="true"><defs>${COLOURS}</defs></svg>
<a class="skip" href="#main">Skip to the content</a>
${top(site, path)}
${body}
${data}${wind.length ? json('strands', Object.fromEntries(wind.map(s => [s, site.figures.scenes[s].strands.replace(/^\s+/gm, '')]))) : ''}
</body>
</html>
`;
}
/* A browser keeps a page for ten minutes. If a new version of the site came online meanwhile, the styles and scripts that
   the kept page asks for are gone: then the page is fetched once more, at most once in a minute */
const AGAIN = `addEventListener('error', e => {
const t = e.target;
if ((t.rel === 'stylesheet' || t.tagName === 'SCRIPT') && navigator.onLine && Date.now() - (sessionStorage.getItem('again') || 0) > 6e4) { sessionStorage.setItem('again', Date.now()); location.reload(); }
}, true);`;
/* Runs before the first picture of a page: it measures how far 100vw is too wide, because some browsers count the scroll
   bar in it and others do not, and carries a poster or a wheel over from the page before (pages with the class "js" have
   scripts; without them everything is there too) */
const BEFORE = `{
const h = document.documentElement, all = document.createElement('i');
all.style.cssText = 'position:absolute;visibility:hidden;width:100vw';
const bar = () => { h.append(all); h.style.setProperty('--bar', Math.max(0, all.offsetWidth - h.clientWidth) + 'px'); all.remove(); };
h.classList.add('js'); bar(); addEventListener('resize', bar);
// only what one can see takes part. It may stand on a page more than once: then it is the one that was clicked, or the one nearest to the middle
let by; addEventListener('click', e => { by = e.target.closest('a'); }, true);
const path = u => u && new URL(u, location).pathname;
const off = e => { const r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight ? by?.contains(e) ? -1 : Math.abs(r.top + r.bottom - innerHeight) : 1e9; };
const find = u => [...document.querySelectorAll('[data-hop]')].filter(e => path(e.dataset.hop) === path(u) && off(e) < 1e9).sort((a, b) => off(a) - off(b))[0];
const hop = e => { if (!e) return; e.style.viewTransitionName = 'hop'; setTimeout(() => { e.style.viewTransitionName = ''; }, 1800); };
const going = v => { if (v) { h.classList.add('is-going'); v.finished.catch(() => {}).then(() => h.classList.remove('is-going')); } };
addEventListener('pageshow', () => h.classList.remove('is-going'));
// a round door opens: the next page is seen through it at first, and then everywhere
addEventListener('pageswap', e => {
  if (!e.viewTransition) return;
  going(e.viewTransition);
  const r = by?.querySelector('.door')?.getBoundingClientRect();
  if (r && r.bottom > 0 && r.top < innerHeight) sessionStorage.setItem('door', [r.left + r.width / 2, r.top + r.height / 2, r.width / 2]);
  else hop(find(e.activation?.entry?.url) || find(location.href));
});
addEventListener('pagereveal', e => {
  going(e.viewTransition);
  const door = sessionStorage.getItem('door');
  sessionStorage.removeItem('door');
  if (door && e.viewTransition) {
    door.split(',').forEach((v, i) => h.style.setProperty('--door-' + 'xyr'[i], v + 'px'));
    h.classList.add('is-door');
    e.viewTransition.finished.finally(() => h.classList.remove('is-door'));
    return;
  }
  const way = e.viewTransition, to = way && (find(location.href) || find(window.navigation?.activation?.from?.url));
  if (!to) return;
  hop(to);
  to.classList.add('has-come');
});
}`;
