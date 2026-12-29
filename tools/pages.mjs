/* The HTML of every page apart from the front page. There are two kinds:

     scenes   the top is the stage with one scene (stage.mjs), and what there is to read follows under it
     texts    the painted room stays far behind, and the text begins at once

   Both are made of parts: a head, a live drawing, a text (see page.css). The words themselves are in content/. */
import { chance, clock, inWords, seedOf } from '../site/js/draw.js';
import { called } from '../site/js/repos.js';
import {
  SCENES, corner, drawn, esc, head, html, index, letters, line, nav, pathOf, skip, written
} from './parts.mjs';
import { gallery, stage } from './stage.mjs';

const day = iso => clock(Date.parse(iso)).date;
const when = iso => { const c = clock(Date.parse(iso)); return `${c.date}, ${c.hm}`; };
const stars = n => `${n} ${n === 1 ? 'star' : 'stars'}`;
const pixiv = work => `https://www.pixiv.net/artworks/${work}`;

// ---------- pieces
// a name in lines, if all of its letters can be drawn that way, and a title made of one
const inLines = (text, most) => drawn(text)
  ? `<span class="vh always">${esc(text)}</span>${letters(text, { most })}`
  : `<span class="asp-name">${esc(text)}</span>`;
const title = (text, tag = 'h2', most = 92) => `<${tag}>${inLines(text, most)}</${tag}>`;
const lede = text => text && `<p class="asp-lede">${line(text)}</p>`;

// a live drawing with its caption. quiet: it holds still until somebody points at it. quiet: 'middle': or until it
// stands in the middle of the window
function drawing(site, name, { caption, quiet } = {}) {
  const p = site.drawings[name];
  if (!p) return '';
  const asleep = quiet && ` data-quiet${quiet === true ? '' : `="${quiet}"`}`,
    start = html`<figure class="asp-plate" data-plate="${name}"${asleep} style="--ratio:${p.ratio}">`;
  if (quiet) return `${start}<canvas aria-hidden="true"></canvas></figure>`;
  return html`
    ${start}
      <canvas tabindex="0" role="img" aria-label="${esc(p.label)}"></canvas>
      <p class="nojs">${esc(p.label)}</p>
      <figcaption>${caption && line(caption)}${p.hint && ` <i>${esc(p.hint)}</i>`}</figcaption>
    </figure>`;
}
// ![](plate:paths "What it shows") in a text becomes the live drawing
const alive = (site, text) => text.replace(
  /<figure><img[^>]*?src="plate:([\w-]+)"[^>]*>(?:<figcaption>([^]*?)<\/figcaption>)?<\/figure>/g,
  (all, name, caption) => {
    const d = drawing(site, name);
    return caption ? d.replace('<figcaption>', () => `<figcaption>${caption} `) : d;
  }
);
// a text in pieces: what stands before the first heading, then one piece for each heading
function pieces(text) {
  const at = text.search(/<h2/);
  return at < 0 ? [text] : [text.slice(0, at), ...text.slice(at).split(/(?=<h2)/)];
}
// the list of sources at the end of a text folds away
function sources(text) {
  const i = text.search(/<h2[^>]*id="sources"/);
  if (i < 0) return text;
  const list = text.slice(i).replace(/^<h2[^]*?<\/h2>/, '');
  return `${text.slice(0, i)}<details class="asp-sources"><summary>Sources</summary>${list}</details>`;
}
// the first paragraphs of a long text are open, the rest is there for whoever unfolds it
function story(text, open) {
  let at = 0;
  for (let i = 0; i < open; i++) at = text.indexOf('</p>', at) + 4;
  const rest = text.slice(at).trim();
  return !rest || /^<details/.test(rest)
    ? text
    : `${text.slice(0, at)}\n<details class="asp-tale"><summary>The whole story</summary>${rest}</details>`;
}
// the topics of a repo, strung on a line that goes up and down
function constellation(topics) {
  const roll = chance(seedOf(topics));
  return html`
    <ol class="asp-path" aria-label="What is in it">
      ${topics.split('|').map(t => `<li style="--y:${Math.round(roll() * 13)}px">${line(t.trim())}</li>`)}
    </ol>`;
}
/* the painted room, far behind the text. How much of it lies to the left of the window, in parts of its width: so
   much that no ladder, no lamp and no window frame is under the words */
const BEHIND = { archive: .24, reading: .43, dusk: .07 };
function room({ assets, pictures }, name, { style, sizes = '100vw', how = 'decoding="async" fetchpriority="low"' } = {}) {
  const at = assets.img + name;
  return html`
    <div class="asp-room" aria-hidden="true"${style && ` style="${style}"`}>
      <img src="${at}-small.avif"
        srcset="${at}-small.avif ${pictures[name + '-small'].width}w, ${at}.avif ${pictures[name].width}w"
        sizes="${sizes}" alt="" ${how}>
    </div>`;
}
/* The same room as the stage shows it: the light that rooms.js mixes with the graphics chip, said once more in CSS.
   So the painting is there from the first moment, before any script, and the page before can show it at its end.
   walk: as on the page of her paintings. late: it is fetched when it is needed */
function litRoom(site, scene, { walk, late } = {}) {
  const r = site.rooms[scene];
  const veil = ([x, y, from, to, much] = [0, 1, 0, 1, 0]) => {
    const start = x + y < 0 ? 1 : 0,
      place = i => +((start + from + (to - from) * i / 4) * 100).toFixed(1),
      stops = [0, .16, .5, .84, 1].map((k, i) =>
        `rgb(${r.mist.join(' ')} / ${+(k * much).toFixed(3)}) ${place(i)}%`);
    return `linear-gradient(${Math.round(Math.atan2(x, -y) * 180 / Math.PI)}deg, ${stops.join(', ')})`;
  };
  const light = {
    x: r.at[0], y: r.at[1], 'phone-x': r.phone[0], 'phone-y': r.phone[1], keep: r.colour, air: r.air,
    mist: r.mist.join(' '), haze: veil(walk && r.walk || r.haze), tall: veil(r.tall)
  };
  return room(site, r.file, {
    style: Object.entries(light).map(([k, v]) => `--${k}:${v}`).join(';'),
    sizes: 'max(105vw, 187vh)',
    // over a slow line the small painting, which the stage asks for first, stands in for the large one
    how: late ? 'loading="lazy"'
      : `decoding="sync" fetchpriority="low" style="background-image:url(${site.assets.img + r.file}-small.avif)"`
  });
}

const part = ({ id, cls, head: top, plate, text }) => html`
  <section class="asp-part${!plate && ' is-plain'}${cls && ' ' + cls}"${id && ` id="${id}"`}>
    <header class="asp-words asp-head">${top}</header>
    ${plate}
    <div class="asp-words asp-text prose">${text}</div>
  </section>`;
// stay: where in the journey through Sky this is read, from here to there. Without it, at the next whole step
const chapter = ({ id, cls = '', stay, head: top, text }) => html`
  <section class="asp-chapter${cls && ' ' + cls}"${id && ` id="${id}"`}${stay && ` data-stay="${stay.join(' ')}"`}>
    <div class="asp-words prose">
      ${top != null && `<header>${top}</header>`}
      ${text}
    </div>
  </section>`;

const onward = (href, small, name, lines = drawn(name)) => html`
  <nav class="asp-next" aria-label="Where to go next">
    <a href="${href}">
      <small data-knot="middle">${small}</small>
      ${lines
        ? `<span class="vh always">${esc(name)}</span>${letters(name, { most: 120 })}`
        : `<b class="asp-name">${esc(name)}</b>`}
    </a>
  </nav>`;
/* The same at the end of a page that begins with a scene, as a door: the next room rises under the last lines, its
   title comes to where it stands on its own page, and whoever goes on scrolling walks in. page.js opens it; without
   scripts it is a link like any other. page: the HTML of the next page, which has the title */
function door(site, { href, small, name, scene, walk, page }) {
  const cut = (piece, text = page) => piece.exec(text)?.[0],
    title = cut(/<header class="asp-title">[^]*?<\/header>/) || '',
    lines = cut(/<svg[^]*?<\/svg>/, title),
    down = /<a class="asp-down"[^>]*>(.*?)<\/a>/.exec(page)?.[1],
    by = page.includes('class="asp-by"') && `Astesia by ${esc(site.figures.artist)}`,
    cls = (walk ? ' is-gallery' : '') + (site.rooms[scene].dusk > 0 ? ' is-dark' : '');
  return html`
    <nav class="asp-next is-door${cls}" aria-label="Where to go next">
      <a href="${href}">
        <small>${small}</small> <span class="vh asp-name">${esc(name)}</span>
        <div class="asp-s is-on" data-scene="${scene}" aria-hidden="true">
          ${lines
            ? html`
              ${litRoom(site, scene, { walk, late: true })}
              <div class="asp-title">
                ${lines}
                ${cut(/<p class="asp-han".*?<\/p>/, title)}
                ${cut(/<p class="asp-say">.*?<\/p>/, title)}
              </div>
              <span class="asp-down">${down}</span>${by && `<span class="asp-by">${by}</span>`}`
            // the line about her painter only keeps its place: it is seen when she is, on the next page.
            // home has no title. There the name is written in the light, see page.js
            : '<div class="asp-room"></div>'}
        </div>
      </a>
    </nav>`;
}
const foot = ({ figures: f }) => html`
  <footer class="asp-foot">
    Astesia is painted by <a href="${f.profile}">${esc(f.artist)}</a>,
    ${' '}<a href="${f.terms}">${f.licence}</a>, changed for this site.
    ${' '}Everything else is in <a href="/credits/">the credits</a>.
  </footer>`;

// ---------- a page that begins with its text
function page(
  site,
  {
    // the scene that is marked in the list below
    // the page that follows when somebody reads on past the end
    path, title: name, description, room: behind = 'archive', body, article, robots, here = '', next = ''
  }
) {
  return `${head(site, {
    title: name,
    path,
    description: description || undefined,
    article,
    robots,
    styles: ['base', 'page'],
    scripts: ['page.js'],
    modules: ['plates/kit.js']
  })}
<body class="is-read">
${skip}
${room(site, behind, { style: `--off:${BEHIND[behind]}` })}
${corner(site)}
<canvas class="asp-trunk" aria-hidden="true"></canvas>
<main class="asp-read" id="read"${next && ` data-next="${next}"`}>
${body}
</main>
${nav(site, here)}
${index(site)}
</body>
</html>
`;
}

// ---------- repos
function repoPage(site, r, next) {
  const { plate, caption, topics, html: words } = r.own || {}, name = called(r),
    summary = r.own?.summary || !r.branch && r.title || '';
  const nothing = html`
    <p>Nobody has written about this one yet. What is in it is best seen <a href="${esc(r.url)}">on GitHub</a>.</p>`;
  const top = html`
    <p class="asp-way"><a href="/repos/">Repos</a><span>${esc(r.branch || r.group)}</span></p>
    ${title(name, 'h1')}
    ${lede(summary)}
    <dl class="asp-facts">
      <div><dt>Repo</dt><dd><a href="${esc(r.url)}">${esc(r.name)}</a></dd></div>
      <div><dt>Last push</dt><dd>${when(r.pushed)}</dd></div>
      ${r.stars > 0 && `<div><dt>GitHub</dt><dd>${stars(r.stars)}</dd></div>`}
    </dl>`;
  return page(site, {
    path: r.page,
    title: name,
    description: summary || `${name}: one of the repos of ${site.settings.name}.`,
    here: 'repos',
    next: next.page,
    body: [
      part({
        id: r.name.toLowerCase(),
        head: top,
        plate: plate && drawing(site, plate, { caption }),
        text: (topics ? constellation(topics) : '') + (words ? alive(site, words) : nothing)
      }),
      onward(next.page, 'Next in the tree', called(next)),
      foot(site)
    ].join('\n')
  });
}

/* Every repo is a place on the trunk: its name in lines, a sentence, and its drawing, once on the right and once on
   the left. Repos without a drawing are names only; they come last in their term. The newest ones stand close to you,
   and what comes after CLOSE of them stands further away, so that the page can take in many years */
const CLOSE = 14;
function reposBelow(site) {
  const repos = site.inTree.filter(r => r.page),
    group = r => r.branch || r.group,
    groups = [...new Set(repos.map(group))].map(g => repos.filter(r => group(r) === g));
  let before = 0;
  const side = i => (i % 2 ? ' is-left' : '') + (++before > CLOSE ? ' is-far' : '');
  const place = (r, cls, most, look) => {
    const say = r.own?.summary || !r.branch && r.title;
    return html`
      <article class="asp-place${cls}">
        <div class="asp-words">
          <h3><a href="${r.page}">${inLines(called(r), most)}</a></h3>
          <p class="asp-when">
            ${r.branch && `${esc(r.name)}<br>`}
            Pushed ${day(r.pushed)}${r.stars > 0 && `, ${stars(r.stars)}`}
          </p>
          ${say && `<p>${line(say)}</p>`}
        </div>
        ${look}
      </article>`;
  };
  const term = list => {
    const name = group(list[0]),
      drawings = list.map(r => r.own?.plate && drawing(site, r.own.plate, { quiet: 'middle' })),
      seen = list.map((r, i) => [r, drawings[i]]).filter(([, look]) => look),
      bare = list.filter((r, i) => !drawings[i]);
    return html`
      <section>
        <h2 id="${name.toLowerCase().replace(/\s+/g, '-')}">${inLines(name)}</h2>
        ${seen.map(([r, look], i) => place(r, side(i), 84, look))}
        ${bare.length > 0 && html`<div class="asp-bare">${bare.map(r => place(r, '', 112))}</div>`}
      </section>`;
  };
  return html`<div class="asp-places">${groups.map(term)}</div>`;
}

// ---------- models. Every second one has its drawing on the other side
const modelsBelow = site => site.models.map((m, i) => part({
  id: m.plate || m.name,
  cls: i % 2 ? 'is-left' : '',
  head: html`
    <p class="asp-way"><span>${esc(m.when)}</span></p>
    <h2 class="asp-name">${esc(m.title)}</h2>
    <p class="asp-han" lang="zh">${esc(m.han)}</p>
    ${lede(m.summary)}`,
  plate: plateOf(site, m),
  text: story(sources(alive(site, m.html)), 1)
})).join('\n');

// ---------- Sky: the stage stays, and a chapter for each step scrolls past it. Between two of them stands a shorter
// one about what lies on the way. The last word has the couplet
function skyBelow(site) {
  const { lines, meaning, source } = site.settings.epigraph;
  const name = (name, han) => `<h2><span>${esc(name)}</span> <span lang="zh">${han}</span></h2>`;
  const steps = site.steps.map(s => chapter({
    id: s.id,
    head: name(s.name, s.han) + (s.reach ? `<p class="asp-far">${line(s.reach)}</p>` : ''),
    text: s.html ? sources(alive(site, s.html)) : `<p>${line(s.short || '')}</p>`
  }));
  const ways = site.ways.map(w => chapter({
    id: w.name,
    cls: 'is-way',
    stay: [w.from, w.to],
    head: name(w.title, w.han || ''),
    text: sources(alive(site, w.html))
  }));
  const end = chapter({
    cls: 'is-end',
    text: html`
      <p class="asp-verse" lang="zh">${lines.map(esc).join('<br>')}</p>
      <p>${esc(meaning)}</p>
      <p class="asp-far">${esc(source)}</p>`
  });
  const after = i => ways.filter((_, j) => Math.floor(site.ways[j].from) === i);
  return [...steps.flatMap((s, i) => [s, ...after(i)]), end].join('\n');
}

// ---------- her paintings: content/pages/astesia.md has a part for each of them, named like its file
// the name of one. Where the painter puts a hyphen, a new line may begin instead
const nameOf = name => name.split('-').map(t =>
  `<span lang="${/[\u4e00-\u9fff]/.test(t) ? 'zh' : 'fr'}">${esc(t)}</span>`).join(' ');
// one as a plain picture. sizes: how wide it is shown
const picture = ({ assets, pictures }, { file, means, size: [w, h] }, sizes, cls = '') => html`
  <img${cls && ` class="${cls}"`} src="${assets.img}${file}-small.avif"
    srcset="${assets.img}${file}-small.avif ${pictures[file + '-small'].width}w, ${assets.img}${file}.avif ${w}w"
    sizes="${sizes}" width="${w}" height="${h}" alt="${esc(means)}" loading="lazy">`;
function walk(site) {
  const { figures: f } = site,
    p = own(site, 'astesia'),
    scenes = ['home', 'ship', 'signal', 'now', 'sky'],
    [first, ...rest] = pieces(p?.html || ''),
    words = Object.fromEntries(rest.map(h => [/id="([^"]+)"/.exec(h)?.[1], h.replace(/^<h2[^]*?<\/h2>/, '')]));
  const painting = s => {
    const { file, title: name, means, work, changed } = f.scenes[s],
      side = s === 'signal' || s === 'now' ? 'is-left' : 'is-right';           // where she leaves room
    return chapter({
      id: file,
      cls: side + (site.rooms[s].dusk ? ' is-late' : ''),
      head: html`
        <h2>${nameOf(name)}</h2>
        ${means && `<p class="asp-means">${esc(means)}</p>`}
        <p class="asp-far">
          ${esc(f.artist)}, <a href="${pixiv(work)}">pixiv ${work}</a>. Here ${esc(changed)}
        </p>`,
      // on the stage she stands beside the words. The picture is for a page without one, and for paper
      text: picture(site, f.scenes[s], '46em', 'asp-hung') + (words[file] || '')
    });
  };
  return {
    scenes,
    say: p?.summary || '',
    words: [
      chapter({ id: 'who', cls: 'is-right', text: first }),
      ...scenes.map(painting),
      onward('/credits/', 'Who made what', 'Credits'),
      foot(site)
    ].join('\n')
  };
}

/* Favourite pictures by other people, in the cabin. They are not ours to show, so they hang with their faces to the
   wall: of each one sees the back of its canvas, with a label, and each leads to where the picture was published. They
   are listed in content/now.md. SIZES has their size in pixels, by the number in the link, as pixiv gives it; so a
   canvas has the proportions of its picture. One that is not in the list gets a usual size */
const SIZES = {
  114248039: [5600, 3150],
  95499772: [4000, 1714],
  110937066: [6874, 4664],
  75738530: [1000, 1637],
  124951437: [6000, 2483],
  76877538: [2450, 1144]
};
const USUAL = [[16, 9], [3, 2], [4, 3], [3, 4], [5, 7]];
// all are equally large in area: 1 is a hundredth of the side of a square one
const spread = ([across, down]) => {
  const w = Math.sqrt(across / down) * 100;
  return `--w:${w.toFixed(1)};--h:${(1e4 / w).toFixed(1)}`;
};
// it has the slope of the name, 3 to 4
const WIRE = html`
  <svg class="asp-wire" viewBox="-18 -13.5 36 13.5" aria-hidden="true">
    <path pathLength="1" d="M0-13.5-18 0M0-13.5 18 0"/>
    <path class="is-nail" d="M0-17.1l.6 3 3 .6-3 .6-.6 3-.6-3-3-.6 3-.6Z"/>
  </svg>`;
const onTheWall = site => site.now.rows.find(r => r.label === 'Pictures')?.items;
function wall(site) {
  const pictures = onTheWall(site), { img } = site.assets;
  if (!pictures) return '';
  const picture = (text, i) => {
    const [, name, href, who] = /^\[(.+)\]\((\S+)\)\s*(.*)$/.exec(text) || [, text, '', ''],
      roll = chance(seedOf(text)), size = SIZES[href.match(/\d+$/)] || USUAL[Math.floor(roll() * USUAL.length)];
    return html`
      <li${i % 2 > 0 && ' class="is-old"'} style="${spread(size)};--y:${Math.round(roll() * 40)}px;--r:${(roll() * 3 - 1.5).toFixed(1)}deg">
        <a href="${esc(href)}">
          ${WIRE}
          <span class="asp-canvas"><span class="asp-label"><b>${esc(name)}</b> <span>${esc(who)}</span></span></span>
        </a>
      </li>`;
  };
  const n = pictures.length;
  return html`
    <section class="asp-wall" aria-labelledby="on-the-wall" style="${
      ['canvas', 'canvas-old', 'label', 'label-old'].map(f => `--${f}:url(${img}${f}.avif)`).join(';')}">
      <h2 class="asp-name" id="on-the-wall">On the wall</h2>
      <p class="asp-lede">
        ${n > 1
          ? `${inWords(n)} pictures by other people, turned to the wall: they are not mine to show.
        Tap one to see it where its painter hung it.`
          : `A picture by somebody else, turned to the wall: it is not mine to show.
        Tap it to see it where its painter hung it.`}
      </p>
      <ol>${pictures.map(picture)}</ol>
    </section>`;
}

/* the newest term, for the page of Now: its courses are the hours of the painted clock, the one pushed last first. The hand
   goes from one to the next (page.js). The courses come from GitHub, everything else from content/now.md */
const CLOCK = [.7068, .4548];                                   // the middle of the clock in site/img/clock.avif
function desk(site) {
  const pictures = onTheWall(site), [x, y] = site.rooms.now.at,
    // the newest term, also when somebody has just pushed to an older one
    newest = Math.max(...site.repos.map(r => r.age)),
    courses = site.repos.filter(r => r.page && r.branch && r.age === newest), n = courses.length;
  if (!n) return '';
  const { branch: term, pushed } = courses[0], last = day(pushed);
  // how far the upper half of the clock reaches to the left, measured in its radius: the words stop before it
  const turns = courses.map((_, i) => (i + .5) / n * 2 * Math.PI).filter(a => Math.cos(a) > .1),
    reach = Math.max(.5, ...turns.map(a => -Math.sin(a)));
  const place = Object.entries({ n, x, y, cx: CLOCK[0], cy: CLOCK[1], reach: reach.toFixed(2) });
  const hour = (r, i) => html`
    <li style="--at:${((i + .5) / n).toFixed(4)}">
      <a href="${r.page}">
        ${r.own?.plate && drawing(site, r.own.plate, { quiet: true })}
        <b>${esc(called(r))}</b>
        ${day(r.pushed) !== last && `<small>Pushed ${day(r.pushed)}</small>`}
      </a>
    </li>`;
  return html`
    <section class="asp-dial" aria-labelledby="on-the-desk">
      <div class="asp-dial-in" style="${place.map(([k, v]) => `--${k}:${v}`).join(';')}">
        <header>
          <h2 class="asp-name" id="on-the-desk">On the desk</h2>
          <p class="asp-lede">
            ${n === 1 ? 'One course' : `${inWords(n)} courses`} of ${esc(term)}. Behind ${n === 1 ? 'its' : 'each'} name are the notes.
          </p>
        </header>
        <div class="asp-hours">
          <svg class="asp-ring" viewBox="-1 -1 2 2" aria-hidden="true"><circle r="1" pathLength="1"/></svg>
          <i class="asp-needle"></i>
          <p class="asp-middle">${inLines(term)}<span>Last push ${last}</span></p>
          <ol>${courses.map(hour)}</ol>
        </div>
        <dl class="asp-facts">
          ${site.now.rows.filter(r => r.value).map(r => html`
            <div><dt>${esc(r.label)}</dt><dd>${line(r.value)}</dd></div>`)}
          ${pictures && html`
            <div>
              <dt>Pictures</dt>
              <dd><a href="/about/#on-the-wall">${inWords(pictures.length)} of them, on the wall of the cabin</a></dd>
            </div>`}
        </dl>
      </div>
    </section>`;
}

// ---------- a page of its own, or what stands under a scene: content/pages/<name>.md
const own = (site, name) => site.about.pages.find(p => p.name === name);
const plateOf = (site, p) => p?.plate && drawing(site, p.plate, { caption: p.caption });
// open: so many paragraphs of it can be read at once, and the others unfold. Without it, all of them
function below(site, name, open) {
  const p = own(site, name), text = p && sources(alive(site, p.html));
  return p
    ? part({
      head: p.title && html`<h2 class="asp-name">${esc(p.title)}</h2>${lede(p.summary)}`,
      plate: plateOf(site, p),
      text: open ? story(text, open) : text
    })
    : '';
}
/* The ship beside the words about it. Its painting goes past while one reads (flyby.js), and rests where a heading
   names a part; where a window has no room for that, every part stands under its heading. The first word of a heading
   in content/pages/ship.md finds its line here. Places are hundredths of the painting's width and height, as for the
   notes of the scene in stage.mjs:
     at      where the thin line from the heading ends
     look    what stands in the middle of the picture
     large   1: one pixel of the painting is one on the screen, in a window of 1440 by 900
     ratio   how wide the picture under the heading is for its height, when 1.2 is not right */
const DECKS = {
  Bridge: { at: [5.7, 50], look: [9.2, 57], large: 1.16, shows: 'A ball of glass in a cage of brass, at the bow' },
  Habitat: { at: [23.9, 12.5], look: [21.4, 50], large: .8, ratio: .86, shows: 'A tall wheel round the hull' },
  Dish: { at: [52.6, 31], look: [50.5, 41], large: 1.2, shows: 'A large white dish that looks up' },
  Hold: { at: [51.9, 60.5], look: [50.5, 58], large: 1.5, ratio: 1.8, shows: 'Blue, red and white containers' },
  Sails: { at: [80, 30], look: [80, 36], large: .96, shows: 'Three white sails on slanted masts' },
  Engines: { at: [94.5, 66], look: [92.6, 58], large: 1.36, shows: 'Four blue engines at the stern' }
};
function shipBelow(site) {
  const p = own(site, 'ship');
  if (!p) return '';
  const { width, height } = site.pictures.vessel, painting = site.assets.img + 'vessel.avif',
    [first, ...parts] = pieces(alive(site, p.html));
  const look = ({ look: [x, y], large, ratio }) =>
    `--x:${x};--y:${y};--k:${large}${ratio ? `;--ratio:${ratio}` : ''}`;
  const deck = text => {
    // "Bridge: nobody at the helm": the name in lines, and what it says under it
    const [, id, name, say, rest] = /^<h2[^>]*id="([^"]+)"[^>]*>([^:<]+)(?:: ([^<]+))?[^]*?<\/h2>([^]*)$/.exec(text),
      d = DECKS[name.split(' ')[0]];
    return html`
      <section class="asp-deck"${d && ` style="${look(d)}" data-at="${d.at}"`}>
        <div class="asp-words prose">
          <h2 id="${id}">${inLines(name)}${say && ` <span>${say}</span>`}</h2>
          ${d && html`
            <figure class="asp-hull">
              <img src="${painting}" width="${width}" height="${height}" alt="${d.shows}" loading="lazy">
            </figure>`}
          ${rest}
        </div>
      </section>`;
  };
  const head = html`<h2 class="asp-name">${esc(p.title)}</h2>${lede(p.summary)}`;
  return html`
    ${part({ cls: 'is-aboard', head, plate: plateOf(site, p), text: first })}
    <div class="asp-decks">${parts.map(deck)}</div>`;
}

// ---------- who made what: content/pages/credits.md. Where it says {paintings} the five of her stand together as at
// the end of a play, and the parts in "beside" have something to look at next to them
/* Where each of her paintings stands in the group and how high it is, in hundredths of the width of the group. The
   two who play stand further back. A new painting gets the place over its title until it has one here */
const TOGETHER = {
  violin: { at: [11.2, 1], high: 34 },
  viola: { at: [33.2, 5], high: 30 },
  autumn: { at: [-.6, 9.4], high: 27.6, front: true },
  'new-year': { at: [58.6, 9.4], high: 27.6, front: true },
  winter: { at: [75.4, 10], high: 27, front: true }
};
function together(site) {
  const all = Object.entries(site.figures.scenes), n = all.length;
  const one = ([scene, figure], i) => {
    const { file, title: name, means, changed, work, size: [w, h] } = figure,
      { at: [x, y], high, front } = TOGETHER[file] || { at: [i * 100 / n, 9.4], high: 27.6, front: true },
      wide = (high * w / h).toFixed(1), from = (x - i * 100 / n).toFixed(1);
    return html`
      <li${front && ' class="is-front"'} style="--x:${from};--y:${y};--high:${high};--broad:${wide}">
        ${picture(site, figure, `max(${Math.round(wide * 10.6)}px, ${Math.round(wide * .86)}vw)`)}
        <a href="${pixiv(work)}">${nameOf(name)}</a>
        <span>${esc(means)}</span>
        <small>In <a href="${pathOf(scene)}">${SCENES[scene]}</a>: ${esc(changed)}</small>
      </li>`;
  };
  return html`<div class="asp-cast"><ol style="--n:${n}">${all.map(one)}</ol></div>`;
}
// the painted instruments from the front page, each with the scene it leads to. page.js sets the hands of the
// chronometer
const KIT = {
  display: 'repos', notes: 'writing', model: 'ship', tape: 'signal', chronometer: 'now', sphere: 'models'
};
function instruments({ assets, pictures, order }) {
  const one = ([name, scene]) => {
    const { width, height } = pictures[name];
    return html`
      <li>
        <a href="${pathOf(scene)}">
          <img src="${assets.img}${name}.avif" width="${width}" height="${height}" alt="" loading="lazy">
          ${name === 'chronometer' && '<i class="asp-hands"></i>'}
          ${SCENES[scene]}
        </a>
      </li>`;
  };
  return html`<ul class="asp-six">${Object.entries(KIT).filter(([, scene]) => order.includes(scene)).map(one)}</ul>`;
}
function creditsPage(site) {
  const p = own(site, 'credits') || { html: '' }, heading = p.title || 'Credits',
    [first, ...parts] = pieces(alive(site, p.html)),
    beside = {
      'the-rooms': instruments(site),
      'the-sky': drawing(site, 'astrolabe', { quiet: true }),
      'the-letters': drawing(site, 'name', { quiet: true })
    };
  const credit = text => {
    const [words, after] = text.split('<p>{paintings}</p>'), look = beside[/id="([^"]+)"/.exec(text)[1]];
    return html`
      <section class="asp-credit">
        <div class="asp-words prose">${words}</div>
        ${look}
        ${after && html`${together(site)}<div class="asp-words prose">${after}</div>`}
      </section>`;
  };
  return page(site, {
    path: '/credits/',
    title: heading,
    description: p.summary,
    body: [
      part({ head: title(heading, 'h1') + (lede(p.summary) || ''), text: first }),
      ...parts.map(credit),
      onward('/', 'Back to the start', 'Home')
    ].join('\n')
  });
}

// ---------- writing
// what stands beside a post: a live drawing, or a picture of its own
function cover(site, { cover: c }, more) {
  if (typeof c === 'string') return drawing(site, c, more);
  if (!c?.src) return '';
  const size = c.width && ` width="${c.width}" height="${c.height}"`;
  return html`<figure class="asp-plate is-picture is-ready"><img src="${esc(c.src)}"${size} alt=""></figure>`;
}
const inLanguage = p => p.lang && ` lang="${p.lang}"`;
function postPage(site, p, next) {
  const top = html`
    <p class="asp-way">
      <a href="/writing/">Writing</a>
      <time datetime="${p.date}">${written(p.date)}</time>
      ${p.kind && `<span>${esc(p.kind)}</span>`}
      ${p.draft && `<span>${p.waits ? `Comes out on ${written(p.date)}` : 'Draft, not on the site'}</span>`}
    </p>
    <h1 class="asp-name"${inLanguage(p)}>${esc(p.title)}</h1>`;
  return page(site, {
    path: p.url,
    title: p.title,
    description: p.summary,
    article: p,
    room: 'reading',
    robots: p.draft ? 'noindex' : '',
    here: 'writing',
    next: next?.url,
    body: [
      part({ id: p.slug, head: top, plate: cover(site, p), text: alive(site, p.html) }),
      next ? onward(next.url, `Before that, ${written(next.date)}`, next.title, false) : '',
      foot(site)
    ].join('\n')
  });
}
function writingBelow(site) {
  const year = p => p.date.slice(0, 4), years = [...new Set(site.posts.map(year))];
  const row = p => html`
    <a class="asp-row" href="${p.url}"${inLanguage(p)}>
      <div>
        <b>${esc(p.title)}</b>
        <small>${written(p.date)}${p.kind && `, ${esc(p.kind)}`}</small>
        <span>${esc(p.summary)}</span>
      </div>
      ${cover(site, p, { quiet: true })}
    </a>`;
  return html`
    <div class="asp-rows">
      ${years.map(y => html`<h2 id="y${y}">${inLines(y)}</h2>${site.posts.filter(p => year(p) === y).map(row)}`)}
    </div>`;
}

// ---------- nothing at this address
function lostPage(site) {
  // she looks up, as in Sky
  const file = site.figures.scenes.sky.file + '-small', { width, height } = site.pictures[file];
  const her = html`
    <img class="asp-lost" src="${site.assets.img}${file}.avif" width="${width}" height="${height}" alt="">`;
  const words = part({
    head: html`
      ${title('Lost', 'h1')}
      ${lede('There is no star at this address. It may have moved, or it was never on the chart.')}`,
    text: '<p><a href="/">Back to the start</a>, or open the index below: it lists everything there is.</p>'
  });
  return page(site, {
    path: '/404.html', title: 'Lost', robots: 'noindex', room: 'dusk', body: `${her}${words}\n${foot(site)}`
  });
}

// ---------- all of them: { 'where/index.html': the page }
export function everyPage(site) {
  const { order, posts } = site, repos = site.inTree.filter(r => r.page), pages = {};
  const put = (path, text) => { pages[decodeURI(path).slice(1) + 'index.html'] = text; };
  // the scene at the top, words under it, and at the end the door to the next one
  const scene = (name, words, { next, cls } = {}) => {
    const after = order[(order.indexOf(name) + 1) % order.length];
    put(
      pathOf(name),
      stage(site, name, {
        only: true,
        script: 'page.js',
        styles: ['base', 'stage', 'page'],
        behind: litRoom(site, name),
        cls,
        below: `<div class="asp-read has-door" id="read">
${words}
${foot(site)}
${door(site, next || {
          href: pathOf(after),
          small: 'Next scene',
          name: SCENES[after],
          scene: after,
          page: after === 'home' ? '' : stage(site, after, { only: true })
        })}
</div>`
      })
    );
  };
  const hers = gallery(site, walk(site)).replace('<main>', () => `${litRoom(site, 'home', { walk: true })}\n<main>`);

  scene('repos', reposBelow(site), { cls: 'is-open' });
  scene('models', modelsBelow(site));
  scene('sky', skyBelow(site), { cls: 'is-dive' });
  scene('ship', shipBelow(site));
  scene('signal', below(site, 'signal'));
  scene('now', desk(site) + '\n' + below(site, 'now', 2), { cls: 'is-warm' });
  if (posts.length) scene('writing', writingBelow(site));
  scene('cabin', below(site, 'about') + '\n' + wall(site), {
    next: { href: '/astesia/', small: 'Who else is on board', name: 'Astesia', scene: 'home', walk: true, page: hers }
  });
  repos.forEach((r, i) => put(r.page, repoPage(site, r, repos[(i + 1) % repos.length])));
  posts.forEach((p, i) => put(p.url, postPage(site, p, posts[i + 1])));
  put('/astesia/', hers);
  put('/credits/', creditsPage(site));
  pages['404.html'] = lostPage(site);
  return pages;
}

// every Han character that is set in the song face: in the pages, and in the names that the scripts write
const han = text => (text.match(/[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/g) || []).join('');
export const HAN = (pages, scripts) => [
    ...pages.matchAll(/lang="zh"[^>]*>([^]{1,160}?)<\/(?:p|b|a|span|h\d)>/g)
  ].map(m => han(m[1])).join('')
  + han(scripts);

// ---------- for machines
export function feed({ settings: s, posts }) {
  const midnight = date => `${date}T00:00:00+08:00`,
    changed = p => p.updated || p.date;
  // a feed reader knows neither the addresses of this site nor its live drawings
  const plain = text => text.replace(/(src|href)="\//g, `$1="${s.address}/`)
    .replace(/<a class="here"[^]*?<\/a>/g, '')
    .replace(/<figure><img[^>]*?src="plate:[^>]*>([^]*?)<\/figure>/g, '');
  const entry = p => `<entry>
<title>${esc(p.title)}</title>
<link href="${s.address}${p.url}"/>
<id>${s.address}${p.url}</id>
<published>${midnight(p.date)}</published>
<updated>${midnight(changed(p))}</updated>
<summary>${esc(p.summary)}</summary>
<content type="html">${esc(plain(p.html))}</content>
</entry>`;
  return `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
<title>${esc(s.name)}</title>
<subtitle>${esc(s.description)}</subtitle>
<link href="${s.address}/feed.xml" rel="self"/>
<link href="${s.address}/"/>
<id>${s.address}/</id>
<updated>${midnight(posts.map(changed).sort().at(-1) || '2026-12-29' /* when this site began */)}</updated>
<author><name>${esc(s.name)}</name></author>
${posts.slice(0, 20).map(entry).join('\n')}
</feed>
`;
}
export function sitemap({ settings }, pages) {
  const paths = [
    '/',
    ...pages.filter(p => p.endsWith('/index.html')).map(p => '/' + p.slice(0, -'index.html'.length))
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(p => `<url><loc>${esc(settings.address + encodeURI(p))}</loc></url>`).join('\n')}
</urlset>
`;
}

// "Label: value" lines; a label with nothing behind it is followed by a list
export function readNow(text, today, warn = () => {}) {
  const rows = [];
  for (const l of text.replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const item = /^\s*[-*]\s+(.*)$/.exec(l), row = /^([^:：]{1,40})[:：]\s*(.*)$/.exec(l);
    if (item && rows.length) (rows.at(-1).items ||= []).push(item[1]);
    else if (row) rows.push({ label: row[1].trim(), value: row[2].trim() });
    else if (l.trim())
      warn(`content/now.md: I cannot read the line "${l.trim()}". It should look like "On repeat: something"`);
  }
  // from a list, the stage shows another entry every day
  const n = Math.floor(Date.parse(today) / 864e5);
  const list = items => html`
    <ul class="many">
      ${items.map((t, i) => `<li${i === n % items.length ? ' class="today"' : ''}>${line(t)}</li>`)}
    </ul>`;
  return {
    rows,
    html: rows.map(r => `<dt>${esc(r.label)}</dt><dd>${r.items ? list(r.items) : line(r.value)}</dd>`).join('')
  };
}
