/* What is made for machines: the feed, the list of pages for search engines, the index for the search of the site, and
   the Han characters that a typeface is needed for. And the lines of content/now.md are read here. */
import { PRINTS } from '../content/sky.mjs';
import { called } from '../site/js/repos.js';
import { titleSvg } from '../site/js/type.js';
import { STOPS } from './atlas.mjs';
import { cover } from './covers.mjs';
import { esc, mark, picture, places, written } from './parts.mjs';
import { orion } from './sky.mjs';
import { SKIES } from './evenings.mjs';
import { skiesOf, wears } from './writing.mjs';

// every Han character on the pages, and in the names that the scripts write
export const HAN = (pages, scripts) =>
  ((pages.replace(/<(?:script|style)[^]*?<\/(?:script|style)>/g, '') + scripts).match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/g) || []).join('');

/* ---------- the search. An entry has a name, the kind it is of, where it leads, other words it can be found by, the
   words that stand there, part by part: [id of the heading, text], and which of the pictures shows it */
const plain = html => html.replace(/<details[^]*?<\/details>/g, ' ').replace(/<a class="here"[^]*?<\/a>/g, '')
  .replace(/<(?:svg|math|script|style)[^]*?<\/(?:svg|math|script|style)>/g, ' ')
  .replace(/<\/(?:h\d|p|li|figcaption|td|th|dt|dd|tr)>/g, m => /h\d/.test(m) ? '. ' : m === '</tr>' ? '; ' : ' ').replace(/ ;/g, ';')
  .replace(/<[^>]+>/g, '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  .replace(/([.?!:])\.(?=\s)/g, '$1').replace(/\s+/g, ' ').trim();
// (a heading right below another one is the line that one reads on the page of Astesia; the other one is the name of its scene)
const parts = html => (html || '').replace(/<h2([^>]*)>[^]*?<\/h2>\s*<h3[^>]*>([^]*?)<\/h3>/g, '<h2$1>$2</h2>').split(/(?=<h[23][^>]*\sid=")/).map(t => [/^<h[23][^>]*\sid="([^"]+)"/.exec(t)?.[1] || '', plain(t)])
  .filter(([id, t]) => t && id !== 'sources');
export function searchIndex(site, pages) {
  // a page goes by the word that stands for it in the menu, and what it is titled is one more way to find it
  const page = name => site.about.pages.find(p => p.name === name),
    whole = (name, to, also = '') => ({ name, kind: 'Page', to, also: `${page(name.toLowerCase())?.title || ''} ${also}`, text: parts(page(name.toLowerCase())?.html) });
  const posters = [], shows = print => print && posters.push(print) - 1, sized = { eager: true, sizes: '30vw' };
  const repos = site.repos.filter(r => r.page || !r.here).map(r => ({
    name: called(r), kind: r.branch ? r.short : r.group, to: r.page || r.url, also: [r.branch, r.name, r.own?.also, r.own?.summary].filter(Boolean).join(' '),
    show: shows(cover(site, r, { as: 'span', ...sized })), text: parts(r.own?.html)
  }));
  return {
    posters,
    all: [
      ...repos,
      ...places(site).filter(([name]) => !page(name.toLowerCase())).map(([name, to]) => ({ name, kind: 'Page', to })),
      { name: 'GitHub', kind: 'Elsewhere', to: `https://github.com/${site.settings.repos.user}`, also: 'code' },
      { name: 'RSS feed', kind: 'Feed', to: '/feed.xml', also: 'atom subscribe' },
      ...site.repos.filter(r => r.own?.topics).flatMap(r => r.own.topics.split('|').map(t => ({
        name: t.split(' > ')[0].trim(), kind: called(r), to: r.page + '#topics', show: repos.findIndex(e => e.to === r.page), small: 1
      }))),
      ...STOPS.map(s => ({
        name: s.name, kind: s.when ? `Atlas, ${s.when}` : 'Atlas', to: `/atlas/#${s.id}`, also: s.year, show: s.picture && site.pictures[s.picture[0]] && shows(picture(site, s.picture[0], sized)), text: parts(s.text)
      })),
      ...site.steps.map(s => ({
        name: s.title, kind: 'Sky', to: `/sky/#${s.id}`, also: `${s.name} ${s.han} ${s.also || ''}`, show: shows(PRINTS[s.id] ? picture(site, PRINTS[s.id], sized) : orion(true)), text: parts(s.html)
      })),
      ...site.ways.map(w => ({ name: w.title, kind: 'Sky', to: `/sky/#${w.name}`, also: w.han || '', text: parts(w.html) })),
      ...Object.values(site.figures.scenes).map(f => ({
        // wherever a painting stands, its painter and the licence stand beside it
        name: f.title, kind: `Painted by ${site.figures.artist}, ${site.figures.licence}`, to: `/astesia/#${f.file}`, also: `Astesia ${f.means}`,
        show: shows(picture(site, f.file, sized))
      })),
      // the originals on the page of credits
      ...site.prints.filter(p => pages['credits/index.html'].includes(`id="cut-${p.prints[0]}"`)).map(p => ({
        name: p.what, kind: 'Original', to: `/credits/#cut-${p.prints[0]}`, also: `${p.by} ${p.year}`, small: 3
      })),
      whole('Astesia', '/astesia/', '星极 Arknights'), whole('Now', '/now/', 'this term, courses, Moon'), whole('Signal', '/signal/', 'sequencer, music, sound, drums'),
      whole('About', '/about/', 'Zytea, wordmark, contact'), whole('Credits', '/credits/', 'licence, sources, pictures'),
      ...site.posts.map(p => ({ name: p.title, kind: 'Writing', to: p.url, also: [p.kind, p.date, p.summary].filter(Boolean).join(' '), text: parts(p.html) }))
    ].filter(e => e.to)
  };
}

/* ---------- the feed. Between its lines stands what makes a page of it for somebody who opens it without a reader: a
   heading, and every text in the sky of its cover, in the language of web pages. A reader passes over them. The looks are in
   site/css/feed.css */
const XHTML = 'xmlns="http://www.w3.org/1999/xhtml"', SVG = '<svg xmlns="http://www.w3.org/2000/svg"';
export function feed({ settings: s, posts }) {
  const midnight = date => `${date}T00:00:00+08:00`,
    changed = p => p.updated || p.date;
  // a feed reader knows neither the addresses of this site nor its live drawings
  const bare = text => text.replace(/(src|href)="\//g, `$1="${s.address}/`)
    .replace(/<a class="here"[^]*?<\/a>/g, '')
    .replace(/<figure><img[^>]*?src="plate:[^>]*>([^]*?)<\/figure>/g, '');
  const skies = skiesOf(posts), entry = (p, i) => `<entry>
<title>${esc(p.title)}</title>
<link href="${s.address}${p.url}"/>
<id>${s.address}${p.url}</id>
<div ${XHTML} style="${wears(SKIES[skies[i]])}"><h2${p.lang ? ` lang="${esc(p.lang)}"` : ''}><a href="${p.url}">${esc(p.title)}</a></h2><p>${written(p.date)}</p></div>
<published>${midnight(p.date)}</published>
<updated>${midnight(changed(p))}</updated>
<summary>${esc(p.summary)}</summary>
<content type="html">${esc(bare(p.html))}</content>
</entry>`;
  return `<?xml version="1.0" encoding="utf-8"?>
<?xml-stylesheet href="/feed.css" type="text/css"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>${esc(s.name)}</title>
<subtitle>${esc(s.description)}</subtitle>
<link href="${s.address}/feed.xml" rel="self"/>
<link href="${s.address}/"/>
<id>${s.address}/</id>
<updated>${midnight(posts.map(changed).sort().at(-1) || '2026-12-29' /* when this site began */)}</updated>
<author><name>${esc(s.name)}</name></author>
<meta ${XHTML} name="viewport" content="width=device-width, initial-scale=1"/>
<header ${XHTML}>
<a class="mark" href="/" aria-label="${esc(s.name)}, the front page">${SVG} viewBox="-1 -1 38 20" aria-hidden="true">${mark()}</svg></a>
<h1 aria-label="Feed">${titleSvg('Feed').replace('<svg', SVG)}</h1>
<div class="says"><p>Give this address to a feed reader, and what is new in Writing comes to you by itself.</p><p><code>${s.address}/feed.xml</code></p></div>
</header>
${posts.slice(0, 20).map(entry).join('\n')}
</feed>
`;
}

export function sitemap({ settings }, pages) {
  const paths = pages.filter(p => p.endsWith('index.html')).map(p => '/' + p.slice(0, -'index.html'.length));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `<url><loc>${esc(settings.address + encodeURI(p))}</loc></url>`).join('\n')}
</urlset>
`;
}

// "Label: value" lines; a label with nothing behind it is followed by a list
export function readNow(text, warn = () => {}) {
  const rows = [];
  for (const l of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const item = /^\s*[-*]\s+(.*)$/.exec(l), row = /^([^:：]{1,40})[:：]\s*(.*)$/.exec(l);
    if (item && rows.length) (rows.at(-1).items ||= []).push(item[1]);
    else if (row) rows.push({ label: row[1].trim(), value: row[2].trim() });
    else if (l.trim())
      warn(`content/now.md: I cannot read the line "${l.trim()}". It should look like "On repeat: something"`);
  }
  return { rows };
}
