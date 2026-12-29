/* The HTML of the stage: the front page with all scenes, or one scene as the top of its page. Everything a visitor
   can read is in the HTML itself: search engines and browsers without JavaScript get all of it. */
import { markPath } from '../site/js/mark.js';
import { inWords } from '../site/js/draw.js';
import { latest, treeOf } from '../site/js/repos.js';
import { SCENES, STAR, corner, esc, head, html, index, json, letters, line, nav, pathOf, skip } from './parts.mjs';

// what a scene is about, for search engines and for the card that a link turns into
const ABOUT = {
  repos: 'What I am doing on GitHub, as a tree. Every name has a page that tells what is inside.',
  ship: 'How this site flies: no server, no tracker, nothing to install.',
  writing: 'Things I wrote.',
  signal: 'Five orbits, sixteen steps. Tap a step and it sounds.',
  now: 'The hour, the Moon, the latest courses, and what is on repeat.',
  models: 'How people have pictured the universe, from a lid over the earth to a sky that flies apart.',
  sky: 'From the planets to the edge of all that can be seen, every star and galaxy in its place.',
  cabin: 'Whose ship this is, and how its name is made.'
};
const HAN = {
  home: '众星环极', repos: '传之其人', writing: '见字如面', ship: '循此苦旅', signal: '天籁', now: '此刻', models: '天问', sky: '太虚',
  cabin: '斗室'
};
// her, for those who cannot see the picture
const SEEN = {
  home: 'Astesia from the side, with stars in her night-blue hair and an orbit round her.',
  ship: 'Astesia in a white dress plays a black violin beside the starship.',
  signal: 'Astesia in dark blue, hung with pearls, plays a silver viola inside the five orbits.',
  now: 'Astesia in blue silk with golden plum blossoms, in front of a great clock.',
  sky: 'Astesia looks up in wonder, and the universe turns before her.'
};
// what is written on the way from a scene to its page. It leads to the words there: whoever comes from a scene has
// just seen what is over them
const OPEN = {
  repos: 'Inside each repo',
  writing: 'All posts',
  ship: 'How it is built',
  signal: 'How it works',
  now: 'What is on the desk',
  sky: 'All the way out'
};

const capital = text => text[0].toUpperCase() + text.slice(1);
const courses = n => `${inWords(n)} ${n === 1 ? 'course' : 'courses'}`;

const way = (name, text = OPEN[name]) => `<a class="asp-open" href="${pathOf(name)}#read">${text}</a>`;
const title = (name, say, { only, more, open } = {}) => html`
  <header class="asp-title">
    ${letters(SCENES[name])}
    <h2 class="vh">${SCENES[name]}</h2>
    <p class="asp-han" lang="zh" aria-hidden="true">${HAN[name]}</p>
    ${say && `<p class="asp-say">${say}</p>`}
    ${more}
    ${!only && way(name, open)}
  </header>`;

// ---------- what is in each scene. The scripts of the same name bring it to life
const scenes = {
  home({ settings, posts, models, assets, pictures }) {
    const picture = name => {
      const { width, height } = pictures[name];
      return `<img src="${assets.img}${name}.avif" width="${width}" height="${height}" alt="" loading="lazy" draggable="false">`;
    };
    const instrument = (kit, href, to, name, text, live) => html`
      <a class="g" data-kit="${kit}" href="${href}"${to && ` data-to="${to}"`}>
        <span class="g-body">${picture(kit)}${live && '<canvas aria-hidden="true"></canvas>'}</span>
        <b>${name}</b>
        <i>${text}</i>
      </a>`;
    return html`
      <div class="asp-lead"><p>${line(posts.length ? settings.lead : settings.leadWithoutPosts)}</p></div>
      <p class="asp-han asp-motto" lang="zh" aria-hidden="true">${HAN.home}</p>
      <a class="asp-note" href="/sky/" data-to="sky"><b></b><span></span></a>
      <div class="asp-kit">
        ${instrument('display', '/repos/', 'repos', 'Repos', 'What I push', true)}
        <div class="g" data-kit="tape">
          <button type="button" class="g-body g-play" aria-label="Play the pattern" aria-pressed="false">
            ${picture('tape')}<canvas aria-hidden="true"></canvas>
          </button>
          <a href="/signal/" data-to="signal"><b>Signal</b><i>Press play</i></a>
        </div>
        ${instrument('chronometer', '/now/', 'now', 'Now', '', true)}
        ${instrument('sphere', '/models/', 'models', 'Models', `${inWords(models.length)} universes`)}
        ${instrument('model', '/ship/', 'ship', 'Ship', 'How this site flies')}
        ${posts.length
          ? instrument('notes', '/writing/', 'writing', 'Writing', esc(posts[0].title))
          : instrument('notes', '/about/', '', 'Cabin', 'Whose ship this is')}
      </div>`;
  },

  repos({ repos, settings }, more) {
    const tree = treeOf(repos, { ...settings.repos, most: Infinity });
    const branch = i => {
      const { name, repo: r, kids } = tree.nodes[i];
      return html`
        <li>
          ${r ? `<a href="${esc(r.page || r.lead || r.url)}">${esc(r.name)}</a>${r.title && `, ${esc(r.title)}`}` : esc(name)}
          ${kids.length > 0 && html`<ul>${kids.map(branch)}</ul>`}
        </li>`;
    };
    return html`
      ${title('repos', 'What I am doing on GitHub. Every name has a page that tells what is inside.', more)}
      <div class="asp-tree"><ul>${tree.nodes[0].kids.filter(k => !tree.nodes[k].open).map(branch)}</ul></div>
      <a class="asp-inside" href="/repos/" tabindex="-1" aria-hidden="true">
        <canvas aria-hidden="true"></canvas>
        <b></b>
        <span></span>
        <i></i>
      </a>`;
  },

  writing: ({ posts, today }, more) => html`
    ${title('writing', 'Things I wrote, the newest first.', more)}
    <ol class="asp-posts">
      ${posts.slice(0, 6).map(p => html`
        <li>
          <a href="${p.url}"${p.lang && ` lang="${p.lang}"`}>
            <time datetime="${p.date}">
              ${p.date.slice(5).replace('-', '.')}
              ${p.date.slice(0, 4) !== today.slice(0, 4) && `<small>${p.date.slice(0, 4)}</small>`}
            </time>
            <b>${esc(p.title)}</b>
            <span>${esc(p.summary)}</span>
          </a>
        </li>`)}
    </ol>`,

  // x, y: where on the ship, in hundredths of its picture. up: the note stands above it. level: how high up. is-flat:
  // all on one line
  ship(site, more) {
    const part = (x, y, up, level, name, text, cls = '') => html`
      <li${cls && ` class="${cls}"`} data-x="${x}" data-y="${y}" data-up="${up}" data-level="${level}">
        <b>${name}</b> <span>${text}</span>
      </li>`;
    return html`
      ${title('ship', 'How this site flies.', more)}
      <ul class="asp-notes">
        ${part(5.7, 50, 1, .20, 'Bridge', 'No server. Plain files on GitHub Pages.')}
        ${part(23.9, 12.5, 1, -.02, 'Habitat', 'One Markdown file for each text.', 'is-flat')}
        ${part(52.6, 31, 1, .07, 'Dish', 'Asks GitHub for the repo list every night, and again when you arrive.')}
        ${part(44, 60, 0, 1.0, 'Hold', 'The repos of the latest term, in containers.')}
        ${part(80, 30, 1, -.02, 'Sails', 'The sky, the light and the sound are made here, live.')}
        ${part(94.5, 66, 0, .90, 'Engines', 'A push puts it online.')}
      </ul>`;
  },

  signal: (site, more) => html`
    ${title('signal', 'Five orbits, sixteen steps. Tap one.', more)}
    <div class="asp-pads" role="grid" aria-multiselectable="true" aria-label="Sixteen steps, five instruments"></div>
    <div class="asp-desk">
      <button type="button" class="asp-play" aria-pressed="false"><span>Play</span></button>
      <label class="asp-tempo">
        <b class="asp-bpmv"></b>
        <span>BPM</span>
        <input class="asp-bpm" type="range" min="70" max="180" aria-label="Tempo">
      </label>
      <div class="asp-sets" aria-label="Patterns"></div>
      <ul class="asp-tracks"></ul>
      <p>
        <button type="button" class="asp-share">Copy a link to this pattern</button>
        ${!more?.only && way('signal')}
      </p>
    </div>`,

  now({ now, repos }, more) {
    const { inTerm, term } = latest(repos);
    return html`
      ${title('now', '', more)}
      <div class="asp-face" role="img"></div>
      <dl class="asp-list">
        <dt class="live">Today</dt><dd class="live asp-date"></dd>
        <dt class="live">Sky</dt><dd class="live asp-moonline"></dd>
        ${inTerm > 0 && `<dt>Latest term</dt><dd class="asp-term">${courses(inTerm)}, ${term}</dd>`}
        ${now.html}
      </dl>`;
  },

  models: ({ models }, more) => {
    // of one person it says where, too. Of several only the names
    const who = m => esc(m?.who.includes(';') ? m.who.split(';').map(s => s.split(',')[0].trim()).join(', ') : m?.who);
    return html`
      ${title('models', html`
        <span lang="zh">圜则九重，孰营度之</span><br>
        Round heaven has nine layers.<br>
        Who measured them out?<br>
        <span class="soft">Qu Yuan, about 300 BCE</span>`, {
        ...more,
        open: `${capital(inWords(models.length))} pictures of the universe`
      })}
      <a class="asp-show" href="/models/" tabindex="-1" aria-hidden="true">
        <div><canvas aria-hidden="true"></canvas></div>
        <i>${esc(models[0]?.when)}</i><b>${esc(models[0]?.title)}</b><span>${who(models[0])}</span>
      </a>
      <div class="asp-beads">
        ${models.map(m => html`
          <a class="asp-bead" href="/models/#${m.plate}"
            data-title="${esc(m.title)}" data-when="${esc(m.when)}" data-who="${who(m)}">
            <b lang="zh">${esc(m.han)}</b> <em>${esc(m.short)}</em> <i>${m.year < 0 ? `${-m.year} BCE` : m.year}</i>
            ${' '}<span class="vh">${esc(m.title)}</span>
          </a>`)}
      </div>`;
  },

  sky({ steps, settings }, more) {
    // the first step has a slider: it moves the planets to another day
    const date = html`
      <p class="asp-date-row">
        <b class="asp-when"></b>
        <button type="button" class="asp-today">Today</button>
        <input class="asp-days" type="range" min="-400" max="400" step="1" value="0" aria-label="Days from today">
      </p>`;
    const chapters = html`
      <div class="asp-steps">
        ${steps.map(s => html`
          <div class="asp-step">
            <h3>${esc(s.name)} <span lang="zh">${s.han}</span></h3>
            <p>${s.short}</p>
            ${s.id === 'planets' && date}
            ${s === steps.at(-1) && html`
              <p class="asp-verse">
                ${settings.epigraph.short.map(esc).join('<br>')}<br>
                <span class="soft">${esc(settings.epigraph.source)}</span>
              </p>`}
          </div>`)}
      </div>`;
    return html`
      ${title('sky', '', { ...more, more: chapters })}
      <div class="asp-tags" aria-hidden="true"></div>
      <p class="asp-reach" aria-hidden="true"></p>
      <div class="asp-ruler" role="group" aria-label="How far you have moved away">
        <p class="asp-hand" aria-hidden="true"></p>
        ${steps.map(s => html`
          <button type="button"><span lang="zh">${s.han}</span> <i>${esc(s.name)}</i></button>`)}
      </div>
      <p class="asp-couplet" lang="zh">${settings.epigraph.lines.map(esc).join('<br>')}</p>`;
  },

  cabin: (site, more) => html`
    ${title('cabin', 'Whose ship this is. Everything in here leads somewhere.', more)}
    <ul class="asp-things">${things(site)}</ul>
    <p class="asp-about" aria-hidden="true"><b></b><span></span><a class="asp-open" href="/" tabindex="-1"></a></p>`
};

// what stands in the cabin (content/cabin.mjs). The numbers in the sentences are counted here
function things({ cabin, repos, models }) {
  const { inTerm, term } = latest(repos),
    fill = text => text.replace('{repos}', capital(inWords(repos.filter(r => r.page).length)))
      .replace('{courses}', inWords(inTerm).toLowerCase())
      .replace('{term}', term)
      .replace('{models}', capital(inWords(models.length))),
    exists = url => !url.startsWith('/repos/') || url === '/repos/' || repos.some(r => r.page === url),
    percent = v => `${(v * 100).toFixed(2)}%`;
  return cabin.filter(t => exists(t.to[0])).map(({
    name, at: [x, y], size: [w, h], say, to: [url, way], does
  }) => html`
    <li>
      <a href="${esc(url)}" data-x="${x}" data-y="${y}" data-way="${esc(way)}"${does && ` data-does="${does}"`}
        style="left:${percent(x - w / 2)};top:${percent(y - h / 2)};width:${percent(w)};height:${percent(h)}">
        <b>${esc(name)}</b> <span>${esc(fill(say)).replace(' {moon}', '<i hidden> {moon}</i>')}</span>
      </a>
    </li>`);
}

// late: nobody sees it yet, so ship.js fetches it a little later
const vessel = ({ assets, pictures }, late) => {
  const { width, height } = pictures.vessel, small = pictures['vessel-small'].width, at = assets.img;
  return html`
    <img class="asp-vessel"
      ${late ? 'data-' : ''}srcset="${at}vessel-small.avif ${small}w, ${at}vessel.avif ${width}w"
      sizes="(max-width: 639px) 210vw, min(82vw, 136vh)"
      width="${width}" height="${height}" alt="" draggable="false" aria-hidden="true">`;
};
const CANVAS = {
  back: '<canvas class="asp-back" aria-hidden="true"></canvas>',
  front: '<canvas class="asp-front" aria-hidden="true"></canvas>',
  ink: '<canvas class="asp-ink" aria-hidden="true"></canvas>',
  trunk: '<canvas class="asp-trunk" aria-hidden="true"></canvas>'
};

// the two paintings that come first: she, and the room she is in
const early = ({ figures, rooms }, scene) => [figures.scenes[scene], rooms[scene]]
  .filter(Boolean)
  .map(p => p.file + '-small.avif');

/* The page with the stage on it.
     first    the scene that is open when the page arrives
     only     nothing but this scene is on the stage, and "below" follows under it
     behind   what stands behind the text, for a page that has some */
export function stage(
  site,
  first,
  { only = false, below = '', script = 'main.js', styles = ['base', 'stage'], cls = '', behind = '' } = {}
) {
  const { settings, repos, assets, figures } = site,
    order = only ? [first] : site.order,
    name = first === 'home' ? settings.name : SCENES[first];
  // main.js shows this wherever one of the paintings is
  const painter = order.some(s => figures.scenes[s])
    ? `<p class="asp-by"><a href="/astesia/">Astesia</a> by <a href="/credits/">${esc(figures.artist)}</a></p>`
    : '';
  const section = s => html`
    <section class="asp-s${s === first && ' is-first'}" data-scene="${s}" aria-label="${SCENES[s]}">
      ${SEEN[s] && `<p class="vh always">${SEEN[s]}</p>`}
      ${scenes[s](site, { only })}
    </section>`;
  const data = {
    img: assets.img,
    figures: figures.scenes,
    titles: Object.fromEntries(site.order.map(s => [
      s,
      s === 'home' ? settings.name : `${SCENES[s]} · ${settings.name}`
    ])),
    repos: repos.map(({ own, ...r }) => r),
    rules: { ...settings.repos, pages: repos.filter(r => r.page).map(r => r.name) },
    // the drawing of each repo and what it is about, see inside.js
    ...order.includes('repos') && {
      inside: Object.fromEntries(repos.filter(r => r.own?.plate).map(r => [r.name, [r.own.plate, r.own.summary]]))
    }
  };
  return `${head(site, {
    title: name,
    path: pathOf(first),
    description: ABOUT[first],
    styles,
    scripts: ['first.js', script],
    modules: ['main.js', ...first === 'sky' ? ['universe.js'] : []],
    early: early(site, first)
  })}
<body${only ? ` class="is-page${cls && ' ' + cls}"` : ''}>
${only ? `${skip}\n${corner(site)}\n${CANVAS.trunk}\n${behind}\n<main>\n<div class="asp-top">` : ''}
<${only ? 'div' : 'main'} class="asp is-early${site.rooms[first].dusk ? ' is-dusk' : ''}" data-first="${first}">
<h1>
<span class="vh always">${esc(name)}</span>
<svg viewBox="0 0 36 18" aria-hidden="true"><path d="${markPath()}"/></svg>
</h1>
${CANVAS.back}
${order.includes('ship') ? vessel(site, first !== 'ship') : ''}
${order.includes('cabin') ? '<div class="asp-evening" aria-hidden="true"></div>' : ''}
${CANVAS.front}
${CANVAS.ink}
${STAR}
${order.map(section).join('\n')}
${only
    ? `<a class="asp-down" href="#read">Read on</a>${painter && '\n' + painter}`
    : `${painter}\n${nav(site, first)}\n<p class="asp-told vh always" role="status"></p>`}
</${only ? 'div' : 'main'}>
${only ? `</div>\n${below}\n</main>\n${nav(site, first, site.rooms[first].dusk)}` : ''}
${index(site)}
${json('page', data)}
</body>
</html>
`;
}

/* The page of her paintings: the stage with nothing on it but her, the rooms and the line. page.js moves it on while
   the words scroll past.     walk: what to say, the words, and the scenes whose paintings hang here */
export function gallery(site, { say, words, scenes: walk }) {
  const { assets, figures, rooms, settings } = site, name = 'Astesia';
  const heading = html`
    <header class="asp-title">
      ${letters('ASTESIA')}
      <p class="asp-han" lang="zh">星极</p>
      ${say && `<p class="asp-say">${say}</p>`}
    </header>`;
  return `${head(site, {
    title: name,
    path: '/astesia/',
    description: say || undefined,
    styles: ['base', 'stage', 'page'],
    scripts: ['first.js', 'page.js'],
    modules: ['main.js'],
    early: early(site, walk[0])
  })}
<body class="is-page is-gallery">
${skip}
${corner(site)}
${CANVAS.trunk}
<main>
<div class="asp-top">
<div class="asp is-early" data-first="${walk[0]}">
<h1><span class="vh always">${name}</span></h1>
${CANVAS.back}
${CANVAS.front}
${CANVAS.ink}
${STAR}
${walk.map((s, i) => html`
  <section class="asp-s${!i && ' is-first'}" data-scene="${s}">${!i && heading}</section>`).join('\n')}
<a class="asp-down" href="#read">Walk on</a>
</div>
</div>
<div class="asp-read" id="read">
${words}
</div>
</main>
${nav(site, '')}
${index(site)}
${json('page', { img: assets.img, figures: figures.scenes, titles: {}, repos: [], rules: { ...settings.repos, pages: [] } })}
</body>
</html>
`;
}
