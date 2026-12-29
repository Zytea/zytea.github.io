/* The pieces that every page shares: the head, the list of scenes, the index, and small helpers for HTML. */
import { MONTHS } from '../site/js/draw.js';
import { markPath } from '../site/js/mark.js';
import { letterSvg, writable } from '../site/js/letters.js';
import { called } from '../site/js/repos.js';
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
export const written = date => {
  const [y, m, d] = date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
// data for the scripts. No "<" may stand in it, or it could end its own element
export const json = (id, data) => {
  const text = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/json" id="${id}">${text}</script>`;
};
export const letters = letterSvg, drawn = writable;

export const SCENES = {
  home: 'Home', repos: 'Repos', writing: 'Writing', ship: 'Ship', signal: 'Signal', now: 'Now', models: 'Models',
  sky: 'Sky', cabin: 'Cabin'
};
// the scenes of the front page, in their order. The cabin is only a page
export const LOOP = Object.keys(SCENES).filter(s => s !== 'cabin');
export const pathOf = scene => ({ home: '/', cabin: '/about/' })[scene] || `/${scene}/`;
export const STAR = '<svg class="asp-star" viewBox="0 0 20 60" aria-hidden="true"><path d="M10 0Q11.2 26.4 19 30Q11.2 33.6 10 60Q8.8 33.6 1 30Q8.8 26.4 10 0Z"/></svg>';

// the colour round a page before its painting has come, and of the bar of a phone: the daylight, but for two rooms.
// In the evening the cabin is dark as well
const LIGHT = '#e9eff7', DARK = { '/now/': '#5a4544', '/sky/': '#22386b' }, EVENING = '#2b356f';

/* The small script in here sets the class "js", which turns the page into a stage. Without it the page is plain text
   that can be read: in an old browser, when a script does not arrive, and with ?plain in the address, for whoever
   wants the words large and nothing that moves. The links on such a page lead to plain pages again. Scripts that
   come after twenty seconds still turn it into a stage, unless somebody has begun to read.
   It also says what the first picture of a page needs: how large everything is (--s, see layout.js), that the stage
   on a page made for reading does not stand yet (is-waking), whether it is evening in the cabin, and whether somebody
   came through the door at the end of another page (is-through, see page.js) */
export function head(
  site,
  {
    // the post, on the page of a post
    title, path, description = site.settings.description, styles, article, robots,
    scripts,                // each of them starts as soon as it is there, with all that it needs
    modules = [],           // what they will ask for later
    early = []              // pictures that they will ask for first
  }
) {
  // over a slow line everything comes in the order in which it stands here: the first script, the painting of her, the
  // letters, the room, all other scripts
  const { settings, assets } = site,
    at = site.brings(scripts[0]),
    rest = site.brings(...scripts, ...modules).filter(m => !at.includes(m)),
    ready = (m, more = '') => `<link rel="modulepreload" href="${assets.js}${m}"${more}>`,
    // here: it has come, or never will. See picture() in draw.js
    here = 'this.here = 1',
    picture = f => `<link rel="preload" href="${assets.img}${f}" as="fetch" crossorigin onload="${here}" onerror="${here}">`,
    full = path === '/' ? settings.name : `${title} · ${settings.name}`,
    url = settings.address + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">` : `<link rel="canonical" href="${esc(url)}">`}
<meta property="og:site_name" content="${esc(settings.name)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(settings.address)}/card.jpg">
<meta property="og:image:alt" content="Astesia with stars in her hair and an orbit round her, painted by ${esc(site.figures.artist)}, ${esc(site.figures.licence)}">
${article?.date ? `<meta property="article:published_time" content="${article.date}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="${DARK[path] || LIGHT}">
<meta name="color-scheme" content="only light">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="alternate" type="application/atom+xml" title="${esc(settings.name)}" href="/feed.xml">
${styles.map(s => `<link rel="stylesheet" href="${assets.css}${s}.css">`).join('\n')}
<script>
const html = document.documentElement;
let whole = true;
function plain(e) {
  if (e) { // the scripts that have begun already must not answer any more
    console.error(e);
    whole = false;
    for (const kind of ['wheel', 'keydown', 'pointerdown', 'click', 'resize'])
      addEventListener(kind, e => e.stopImmediatePropagation(), true);
  }
  html.className = '';
  for (const e of document.querySelectorAll('[inert]')) e.inert = false;
  const stage = document.querySelector('.asp');
  stage?.removeAttribute('style');
  stage?.classList.remove('is-phone', 'is-low');
}
function staged() {
  if (whole && !html.className && scrollY < 90) html.className = 'js';
  return html.classList.contains('js');
}
if (/[?&]plain/.test(location.search)) {
  html.className = 'plain';
  addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (a && a.origin === location.origin) a.search = a.matches('.asp-plain') ? '' : '?plain';
  });
} else if (CSS.supports('color', 'color-mix(in srgb, red, blue)')) {
  html.className = '${styles.includes('page') ? 'js is-waking' : 'js'}';
  const w = innerWidth, h = innerHeight;
  html.style.setProperty('--s', w < 640 && h > 520 || w * 6 <= h * 5 ? Math.min(w / 390, h / 500) : Math.min(w / 1440, h / 900));
  if (window.name === 'through') { html.classList.add('is-through'); window.name = ''; }${path === pathOf('cabin') ? `
  if ((new Date().getUTCHours() + 14) % 24 < 12) {
    html.classList.add('is-evening');
    document.querySelector('[name=theme-color]').content = '${EVENING}';
  }` : ''}
  setTimeout(() => window.aspera || plain(), 20000);
}
</script>
${at.map(m => ready(m)).join('\n')}
${early.slice(0, 1).map(picture).join('')}
${assets.fonts}
${early.slice(1).map(picture).join('')}
${rest.map(m => ready(m, ' fetchpriority="low"')).join('\n')}
<script type="module">
if (html.classList.contains('js')) for (const s of ${JSON.stringify(scripts).replace(/"/g, '\'')})
  import('${assets.js}' + s).catch(plain);
</script>
</head>`;
}

// the list of scenes at the lower edge, and the button that opens the index. dusk: the room behind it is dark
export const nav = ({ order }, current, dusk = 0) => html`
  <nav class="asp-nav${dusk > 0 && ' is-dusk'}" id="scenes" aria-label="Scenes">
    <div class="asp-links">
      ${order.map(s => html`
        <a href="${pathOf(s)}" data-to="${s}"${s === current && ' aria-current="page"'}>${SCENES[s]}</a>`)}
    </div>
    <a class="asp-more" href="#index" role="button" aria-controls="index" aria-expanded="false">Index</a>
  </nav>`;

// everything there is, as a tree. It is part of every page: without a script it simply stands at the end
export function index({ order, inTree, models, posts, steps }) {
  const leaf = (name, href) => html`<li><a href="${href}">${name}</a></li>`,
    branch = (name, kids) => html`<li><span>${name}</span><ul>${kids}</ul></li>`,
    repo = r => leaf(esc(called(r)), r.page || r.url),
    repos = inTree.filter(r => !r.here);
  const kids = {
    // in the order of the tree, the courses under their terms
    repos: repos.map((r, i) => !r.branch ? repo(r)
      : r.branch !== repos[i - 1]?.branch && branch(r.branch, repos.filter(o => o.branch === r.branch).map(repo))),
    writing: posts.slice(0, 8).map(p => leaf(esc(p.title), p.url)),
    models: models.map(m => leaf(esc(m.title), `/models/#${m.plate}`)),
    sky: steps.map(s => leaf(esc(s.name), `/sky/#${s.id}`))
  };
  return html`
    <aside class="asp-index" id="index" aria-label="Everything on this site">
      <div class="asp-index-in">
        ${letters('INDEX')}
        <ul class="asp-all">
          ${order.map(s => html`
            <li>
              <a href="${pathOf(s)}">${SCENES[s]}</a>
              ${kids[s]?.length > 0 && html`<ul>${kids[s]}</ul>`}
            </li>`)}
          ${branch('On board', [
            leaf('Astesia', '/astesia/'),
            leaf('The cabin', '/about/'),
            leaf('Credits', '/credits/')
          ])}
        </ul>
      </div>
      <a class="asp-plain" href="?plain"><span>This page as plain text</span><b>This page as it is meant to be</b></a>
      <button type="button" class="asp-shut">Close</button>
    </aside>`;
}

// the first stop on the way with the Tab key: past everything to the list of scenes, which is always in sight
export const skip = '<a class="asp-skip" href="#scenes">To the list of scenes</a>';
// the name in the upper left corner, which leads back to the start
export const corner = site => html`
  <a class="asp-corner" href="/" aria-label="${esc(site.settings.name)}, back to the start">
    <svg viewBox="0 0 36 18" aria-hidden="true"><path d="${markPath(.66)}"/></svg>
  </a>`;
