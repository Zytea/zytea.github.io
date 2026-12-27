/* The HTML of every page. The stage is one page that is written once for each scene, so that every scene has an address of its own;
   posts, the list of posts and the page for wrong addresses are plain sheets of paper.
   Everything a visitor can read is in the HTML itself: search engines and browsers without JavaScript get all of it. */
import { markPath } from '../site/js/mark.js';
import { MONTHS, count, inWords } from '../site/js/draw.js';
import { latest, treeOf } from '../site/js/repos.js';
import { markdown } from './markdown.mjs';

export const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const line = text => markdown(text).html.replace(/^<p>([^]*)<\/p>$/, '$1');                  // Markdown within one line
const written = d => { const [y, m, n] = d.split('-').map(Number); return `${n} ${MONTHS[m - 1]} ${y}`; }, writtenShort = (d, year) => d.startsWith(year) ? written(d).slice(0, -5) : written(d);

const kindOf = p => p.draft ? p.kind ? p.kind + ', draft' : 'Draft' : p.kind;

export const SCENES = { home: 'Home', repos: 'Repos', ship: 'Ship', writing: 'Writing', signal: 'Signal', now: 'Now', sky: 'Sky' };
const STAR = '<svg class="asp-star" viewBox="0 0 20 60" aria-hidden="true"><path d="M10 0Q11.2 26.4 19 30Q11.2 33.6 10 60Q8.8 33.6 1 30Q8.8 26.4 10 0Z"/></svg>';
export const pathOf = scene => scene === 'home' ? '/' : `/${scene}/`;

const ABOUT = { repos: 'What I am doing on GitHub, as a tree.', ship: 'How this site runs, flown through a gate of stars.', writing: 'Things I wrote, each hanging from its own day.', signal: 'Five instruments, sixteen steps, one planet. Press play.', now: 'What is on right now.', sky: 'The planets, where they stand tonight.' };

export function head(site, { title, path, canonical = path, description = site.settings.description, styles, script, modules, image = '/card.jpg', article, robots }) {
  const { settings, assets } = site, full = path === '/' ? settings.name : `${title} · ${settings.name}`, url = settings.address + path;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">${robots ? `\n<meta name="robots" content="${robots}">` : `\n<link rel="canonical" href="${esc(settings.address + canonical)}">`}
<meta property="og:site_name" content="${esc(settings.name)}">
<meta property="og:type" content="${article ? 'article' : 'website'}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(settings.address + image)}">${article ? `\n<meta property="article:published_time" content="${article.date}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#d1d4d6">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="alternate" type="application/atom+xml" title="${esc(settings.name)}" href="/feed.xml">
${assets.fonts}
${styles.map(s => `<link rel="stylesheet" href="${assets.css}${s}.css">`).join('\n')}
<script>if (CSS.supports('color', 'color-mix(in srgb, red, blue)')) { document.documentElement.className = 'js'; setTimeout(() => window.aspera || (document.documentElement.className = ''), 9000) }</script>
${modules.map(m => `<link rel="modulepreload" href="${assets.js}${m}">`).join('\n')}
<script type="module" src="${assets.js}${script}" onerror="document.documentElement.className = ''"></script>
</head>`;
}
const json = (id, data) => `<script type="application/json" id="${id}">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const nav = (order, current) => `<nav class="asp-nav" aria-label="Scenes">${order.map(s => `<a href="${pathOf(s)}"${s === current ? ' aria-current="page"' : ''}>${SCENES[s]}</a>`).join('')}</nav>`;
const cover = (p, more = '') => typeof p.cover === 'object' ? `<img src="${esc(p.cover.src)}" alt=""${p.cover.width ? ` width="${p.cover.width}" height="${p.cover.height}"` : ''} decoding="async"${more}>` : `<canvas data-cover="${esc(p.cover)}" data-date="${p.date}" data-title="${esc(p.title)}" aria-hidden="true"${more}></canvas>`;

// ---------- the stage
export function stage(site, first) {
  const { settings, order, posts, repos, now, assets, figure, today } = site, { epigraph: e } = settings, year = today.slice(0, 4), news = latest(repos), h2 = t => `<h2 class="vh">${t}</h2>`, newest = posts[0];
  const section = (name, html, label = SCENES[name]) => order.includes(name) ? `\n<section class="asp-s${name === first ? ' is-first' : ''}" data-scene="${name}" aria-label="${label}">${html}</section>\n` : '';

  const tree = treeOf(repos, { ...settings.repos, most: Infinity }), branch = i => { const n = tree.nodes[i], r = n.repo; return `<li>${r ? `<a href="${esc(r.url)}">${esc(r.name)}</a>${r.title ? `, ${esc(r.title)}` : ''}` : esc(n.name)}${n.kids.length ? `<ul>${n.kids.map(branch).join('')}</ul>` : ''}</li>`; };
  const card = (p, i) => `<li><a class="asp-card${i ? '' : ' is-new'}" href="${p.url}" data-date="${p.date}"${p.lang ? ` lang="${p.lang}"` : ''}><span>${cover(p)}<b>${esc(p.title)}</b>${i ? '' : `<small>${esc(p.summary)}</small>`}<i><em>${esc(kindOf(p))}</em><time datetime="${p.date}">${writtenShort(p.date, year)}</time></i></span></a></li>`;

  const titles = Object.fromEntries(order.map(s => [s, s === 'home' ? settings.name : `${SCENES[s]} · ${settings.name}`]));
  const modules = ['main.js', ...site.modules.filter(m => m !== 'main.js' && m !== 'post.js')];
  return head(site, { title: first === 'home' ? settings.name : SCENES[first], path: pathOf(first), canonical: '/', description: ABOUT[first], styles: ['base', 'stage'], script: 'main.js', modules }) + `
<body>
<main class="asp" data-first="${first}">
<h1><span class="vh always">${esc(settings.name)}</span><svg viewBox="0 0 36 18" aria-hidden="true"><path d="${markPath()}"/></svg></h1>

<div class="asp-moon" aria-hidden="true"><canvas></canvas></div>
<div class="asp-ship" aria-hidden="true"><i></i><i></i><i></i><img src="${assets.img}ship-half.webp" srcset="${assets.img}ship-half.webp 3210w, ${assets.img}ship.webp 6420w" sizes="(max-width: 719px) 154vh, min(235vh, 181vw)" alt="" draggable="false"></div>
<div class="asp-red" aria-hidden="true"><b class="han" data-scene="home" lang="zh">众星环极</b><b class="side" data-scene="repos">Repos</b><b class="drop" data-scene="ship">Ship</b><b class="side" data-scene="writing">Writing</b><b class="drop" data-scene="signal">Signal</b><b class="drop top" data-scene="now">Now</b></div>
<canvas class="asp-back" aria-hidden="true"></canvas>
<img class="asp-giant" src="${assets.img}giant.webp" alt="" draggable="false" aria-hidden="true">
<canvas class="asp-her" aria-hidden="true"></canvas>
<canvas class="asp-front" aria-hidden="true"></canvas>
<canvas class="asp-ink" aria-hidden="true"></canvas>
${STAR}
${section('home', `
<p class="asp-lead">${line(posts.length ? settings.lead : settings.leadWithoutPosts)}</p>
<p class="asp-tip-moon"><a href="/sky/"><span class="asp-moonline"></span></a></p>
<div class="asp-tip-sun" aria-hidden="true"><div><b></b><span></span></div></div>
<div class="asp-kit">
  <a class="g g-repos" href="/repos/"><b>Repos</b><span></span><canvas aria-hidden="true"></canvas></a>
  <div class="g g-signal"><button type="button" class="g-play" aria-label="Play the pattern" aria-pressed="false"><canvas aria-hidden="true"></canvas></button><a class="g-go" href="/signal/"><b>Signal</b><span>Sixteen steps, press play</span></a></div>
  <a class="g g-now" href="/now/"><b>Now</b><i class="asp-clock"></i><span>${esc(now.teaser)}</span></a>
  ${newest ? `<a class="g g-card" href="/writing/">${cover(newest)}<b>Writing</b><span>${esc(newest.title)}</span></a>` : `<a class="g g-card" href="/sky/"><canvas data-cover="planets" data-title="${today}" aria-hidden="true"></canvas><b>Sky</b><span>The planets, where they stand tonight</span></a>`}
</div>
`)}${section('repos', `
${h2('What I am doing on GitHub')}
<div class="asp-tree"><ul>${tree.nodes[0].kids.filter(k => !tree.nodes[k].open).map(branch).join('')}</ul></div>
`)}${section('ship', `
${h2('How this site runs')}
<ul class="asp-labels">
<li class="down left" style="left:17.3%;top:63.1%"><b>Bridge</b>No server. Plain files on GitHub Pages.</li>
<li class="up" style="left:26.2%;top:1.3%"><b>Habitat</b>One Markdown file for each post.</li>
<li class="up left" style="left:45.1%;top:16.3%"><b>Dish</b>Asks GitHub for the repo list every night, and when you arrive.</li>
<li class="down" style="left:66.1%;top:65.4%;--p:116px"><b>Hold</b>This term’s repos, printed on the hull.</li>
<li class="up" style="left:78.4%;top:24.1%"><b>Sails</b>The sky and the sound are made here, live.</li>
<li class="down left" style="left:91.6%;top:74.6%"><b>Engines</b>A push puts it online.</li>
</ul>
`)}${section('writing', `
${h2('Writing')}
<ol class="asp-line">${posts.slice(0, 7).map(card).join('\n')}</ol>${posts.length > 7 ? `\n<p class="asp-all"><a href="/writing/all/">All ${posts.length} posts</a></p>` : ''}
`)}${section('signal', `
${h2('Signal, a step sequencer')}
<div class="asp-pads" role="grid" aria-label="Sixteen steps, five instruments"></div>
<div class="asp-desk">
  <button type="button" class="asp-play" aria-pressed="false">Play</button>
  <div class="asp-sets"></div>
  <label class="asp-tempo"><b class="asp-bpmv"></b><span>BPM</span><input class="asp-bpm" type="range" min="70" max="180" aria-label="Tempo"></label>
  <ul class="asp-tracks"></ul>
  <p class="asp-hint soft">Five rings, five instruments. Click a step to switch it on. The last pattern plays the shape of the name.</p>
  <button type="button" class="asp-share">Copy a link to this pattern</button>
</div>
`)}${section('now', `
${h2('Now')}
<div class="asp-col">
  <div class="asp-time" aria-hidden="true"><span class="asp-hh"></span><span class="asp-mm"></span><small class="asp-ss"></small></div>
  <dl class="asp-list">
    <dt class="live">Today</dt><dd class="live asp-date"></dd>${news.inTerm ? `\n    <dt>This term</dt><dd class="asp-term">${inWords(news.inTerm)} ${news.inTerm === 1 ? 'course' : 'courses'}, ${news.term}</dd>` : ''}
    ${now.html}
  </dl>
</div>
<p class="asp-corner"><span class="asp-moonline"></span></p>
`)}${section('sky', `
${h2('The sky at this hour')}
<div class="asp-tags" aria-hidden="true"></div>
<div class="asp-datebox"><b class="asp-when"></b><p>The planets where they stand on this day. Drag the ring to move the date.</p><input class="asp-days" type="range" min="-400" max="400" step="1" value="0" aria-label="Days from today"><button type="button" class="asp-today">Back to today</button></div>
<p class="asp-couplet" lang="zh">${e.lines.map(esc).join('<br>')}</p>
<p class="asp-trans">${esc(e.meaning)} <span class="soft">${esc(e.source)}</span></p>
`)}
<a class="asp-tag" href="/" aria-label="${esc(settings.name)}, back to the start"></a>
${nav(order, first)}
</main>
${json('page', { img: assets.img, figure, titles, repos, rules: settings.repos })}
<script type="speculationrules">{"prerender":[{"where":{"href_matches":"/writing/*"},"eagerness":"moderate"}]}</script>
</body>
</html>
`;
}

// ---------- sheets of paper: everything that is made for reading
function sheet(site, { title, path, description, image, article, robots, date = '', here = 'writing', plate = 'Writing', contents = '', main }) {
  const { order, figure } = site;
  return head(site, { title, path, description, image, article, robots, styles: ['base', 'post'], script: 'post.js', modules: ['post.js', 'draw.js', 'sky.js', 'band.js', 'mark.js', 'layout.js', 'covers.js'] }) + `
<body data-date="${date}" data-here="${here}">
<canvas class="ruler" aria-hidden="true"></canvas>
<div class="asp-red" aria-hidden="true"><b class="side">${plate}</b></div>
<a class="asp-tag" href="/" aria-label="${esc(site.settings.name)}, back to the start"></a>
<svg class="corner" viewBox="0 0 36 18" aria-hidden="true"><path d="${markPath(.92)}"/></svg>
${contents}
<main class="page">
<svg class="string" aria-hidden="true"><path/><circle r="3.2"/></svg>
${main}
</main>
${STAR}
${nav(order, here)}
${json('page', { order, figure })}
</body>
</html>
`;
}

export function post(site, p, i) {
  const { posts } = site, parts = p.headings.filter(h => h.level === 2), other = (q, word) => q ? `<a href="${q.url}">${cover(q)}<span class="soft">${word}</span><b>${esc(q.title)}</b></a>` : '';
  const contents = parts.length > 1 ? `<nav class="contents" aria-label="In this post"><ol>${parts.map(h => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>` : '';
  return sheet(site, {
    title: p.title, path: p.url, description: p.summary, article: p, image: typeof p.cover === 'object' && /\.(jpe?g|png|webp)$/i.test(p.cover.src) ? p.cover.src : undefined, date: p.date, contents,
    main: `<article class="sheet"${p.lang ? ` lang="${p.lang}"` : ''}>
<header>${cover(p, ' class="cover"')}
<p class="meta soft">${esc(kindOf(p))}${kindOf(p) && ', '}<time datetime="${p.date}">${written(p.date)}</time>${p.updated ? `, changed <time datetime="${p.updated}">${written(p.updated)}</time>` : ''}</p>
<h1>${esc(p.title)}</h1></header>
<div class="prose">
${p.html}
</div>
</article>
${posts.length > 1 ? `<nav class="more" aria-label="Other posts">${other(posts[i + 1], 'Before this')}${other(posts[i - 1], 'After this')}<a class="every" href="/writing/all/">All ${count(posts.length, 'post')}</a></nav>` : ''}`
  });
}

export function everyPost(site) {
  const { posts } = site, years = [...new Set(posts.map(p => p.date.slice(0, 4)))];
  return sheet(site, {
    title: 'Everything written here', path: '/writing/all/',
    main: `<article class="sheet"><header><h1>Everything written here</h1></header>
<div class="every-post">${years.map(y => `<h2>${y}</h2>\n<ol>${posts.filter(p => p.date.startsWith(y)).map(p => `<li><a href="${p.url}"${p.lang ? ` lang="${p.lang}"` : ''}><time datetime="${p.date}">${written(p.date).slice(0, -5)}</time><b>${esc(p.title)}</b><span class="soft">${esc(kindOf(p))}</span></a></li>`).join('\n')}</ol>`).join('\n')}</div>
</article>`
  });
}

export const nowhere = site => sheet(site, { title: 'Nothing at this address', path: '/404.html', robots: 'noindex', here: '', plate: 'Nowhere', main: `<article class="sheet"><header><h1>There is nothing at this address</h1></header>
<div class="prose"><p>It was moved, or it never existed. The line below leads everywhere else.</p></div></article>` });

// ---------- for machines
export function feed(site) {
  const { settings: s, posts, today } = site, full = html => html.replace(/(src|href)="\//g, `$1="${s.address}/`).replace(/<a class="here"[^]*?<\/a>/g, '');
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>${esc(s.name)}</title>
<subtitle>${esc(s.description)}</subtitle>
<link href="${s.address}/feed.xml" rel="self"/>
<link href="${s.address}/"/>
<id>${s.address}/</id>
<updated>${posts[0]?.updated || posts[0]?.date || today}T00:00:00+08:00</updated>
<author><name>${esc(s.name)}</name></author>
${posts.slice(0, 20).map(p => `<entry>
<title>${esc(p.title)}</title>
<link href="${s.address}${p.url}"/>
<id>${s.address}${p.url}</id>
<published>${p.date}T00:00:00+08:00</published>
<updated>${p.updated || p.date}T00:00:00+08:00</updated>
<summary>${esc(p.summary)}</summary>
<content type="html">${esc(full(p.html))}</content>
</entry>`).join('\n')}
</feed>
`;
}
export const sitemap = site => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['/', ...(site.posts.length ? ['/writing/all/'] : []), ...site.posts.map(p => p.url)].map(u => `<url><loc>${esc(site.settings.address + u)}</loc></url>`).join('\n')}
</urlset>
`;

// "Label: value" lines; a label with nothing behind it is followed by a list
export function readNow(text, today) {
  const rows = []; for (const l of text.replace(/^\uFEFF/, '').split(/\r?\n/)) { const item = /^\s*[-*]\s+(.*)$/.exec(l), row = /^([^:\n]{1,40}):\s*(.*)$/.exec(l); if (item && rows.length) (rows.at(-1).items ||= []).push(item[1]); else if (row) rows.push({ label: row[1].trim(), value: row[2].trim() }); }
  const day = Math.floor(Date.parse(today) / 864e5), first = rows.find(r => r.value);
  return {
    teaser: first ? `${first.label}: ${first.value.replace(/\[((?:[^[\]]|\[[^\]]*\])*)\]\([^)]*\)/g, '$1').replace(/[*_=`]/g, '')}` : '',
    html: rows.map(r => `<dt>${esc(r.label)}</dt><dd>${r.items ? `<ul class="many">${r.items.map((t, i) => `<li${i === day % r.items.length ? ' class="today"' : ''}>${line(t)}</li>`).join('')}</ul>` : line(r.value)}</dd>`).join('\n    ')
  };
}
