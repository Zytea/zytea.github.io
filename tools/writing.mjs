/* The texts: the list of all of them, and the page of each one. What marks a text is the evening of its day: where Jupiter and its
   four large moons stood at nine (tools/evenings.mjs draws it). In the list one sees them from as far away as the light of that evening
   has come since; on its own page they are the cover, as large as the window, under one of the skies of content/skies.mjs. */
import { chance, clamp } from '../site/js/draw.js';
import { evening } from '../site/js/jupiter.js';
import { longDate } from '../site/js/lists.js';
import { title, titleSvg } from '../site/js/type.js';
import { DAY, SKIES, almanac, beside, cover, planet, poster } from './evenings.mjs';
import { ARROW, alive, css, drawing, end, esc, head, html, line, page, star, through, view } from './parts.mjs';
import { contents, told } from './reading.mjs';

// how long it takes to read: about 230 words or 380 characters in a minute
export function minutes({ html: text }) {
  const plain = text.replace(/<(math|svg|style)[^]*?<\/\1>/g, ' x ').replace(/<[^>]+>/g, ' '),
    n = Math.max(1, Math.round((plain.match(/[\p{L}\p{N}][\p{L}\p{N}’'.-]*/gu) || []).filter(w => !/\p{Script=Han}/u.test(w)).length / 230
      + (plain.match(/\p{Script=Han}/gu) || []).length / 380));
  return `${n} ${n === 1 ? 'minute' : 'minutes'}`;
}
// the night in which she looks up. The page of every text ends in it as well. DAWN: the one in which one is back at Jupiter
const NIGHT = '#131822', DAWN = '#2b3546';
// from here on the menu wears another colour, because what lies below it has turned into that one (site/js/wear.js)
const turn = (colour, dark) => `<i class="turn${dark ? ' is-dark' : ''}" data-menu="${colour}"></i>`;
const day = p => longDate(evening(p.date)), tongue = p => p.lang && ` lang="${esc(p.lang)}"`,
  when = (p, all) => html`<p class="when"><time datetime="${p.date}">${day(p)}</time><span>${minutes(p)}</span>${all && [p.kind && `<span>${esc(p.kind)}</span>`, p.draft && '<b>Draft</b>']}</p>`;

/* ---------- the skies. They are given out from the oldest text on, so that a text keeps its own when new ones come. No two
   neighbours have the same */
const NAMES = Object.keys(SKIES);
export function skiesOf(posts) {
  const own = posts.map(p => SKIES[p.sky] ? p.sky : ''), out = [];
  let next = 0;
  for (let i = posts.length - 1; i >= 0; i--) {
    let sky = own[i];
    while (!sky) {
      const name = NAMES[next++ % NAMES.length];
      if (name !== out[i + 1] && name !== own[i - 1]) sky = name;
    }
    out[i] = sky;
  }
  return out;
}
// what a cover wears, on its own page and wherever else it stands
const worn = s => ({ sky: s.sky, base: s.ground, words: s.ink, air: s.air, melt: s.melt, ...Object.fromEntries(s.globe.map((c, i) => [`j${i + 1}`, c])) }),
  lookOf = s => ({ ground: s.ground, ink: s.ink, soft: s.ink, paper: s.paper, deep: s.deep, quiet: s.quiet, mark: s.mark, card: s.card, dim: s.dim, glow: s.melt, plate: s.plate[0], stress: s.plate[1], ...worn(s) });
export const wears = s => css(Object.fromEntries(Object.entries(worn(s)).map(([k, v]) => [`--${k}`, v])));

/* ---------- how large a title can be: as large as its place allows.
     wide: how much room a row has whose lower edge is at y    most, least: the sizes to try    up: how many rows it may have
     good: whether a size will do
     -> { big, rows, across: how wide the rows are once the browser has made them even, loose }
   The letters are about this wide, in parts of their height. A Chinese title breaks behind its commas; only if it would get smaller than
   small that way, or has none, it breaks anywhere (loose) */
const HAN = /\p{Script=Han}/u, WIDTHS = [
    [/[\s.,:;'’]/, .175], [/[ijlI!|]/, .235], [/[frt1J()“”/-]/, .35], [/[svyzTLY?7]/, .5], [/w/, .755], [/[ABCDGHKNOQRUX&]/, .725], [/[mMW%—]/, .9],
    [/\p{Script=Han}|[，。：；！？、]/u, .98]
  ], wideness = word => [...word].reduce((sum, ch) => sum + (WIDTHS.find(([kind]) => kind.test(ch))?.[1] || .58), 0),
  // from one row to the next, in parts of the height of a letter: a Chinese one fills all of it (see h1 in writing.css)
  lead = text => HAN.test(text) ? 1.14 : .95;
function fits(text, { wide, most, least = 60, small = most * .55, up = 4, good }) {
  const row = lead(text);
  // how many rows the words need. 0: one of them is wider than its row
  const rowsOf = (words, big, room) => {
    let rows = 1, x = 0;
    for (const [w, gap] of words) {
      if (x && (x + w) * big > room(rows * row * big)) { rows++; x = 0; }
      if (w * big > room(rows * row * big)) return 0;
      x += w + gap;
    }
    return rows;
  };
  const set = (parts, down, loose) => {
    const words = parts.map(w => [wideness(w.trimEnd()), w.endsWith(' ') ? .175 : 0]);
    for (let big = most; big > down; big -= 2) {
      const rows = rowsOf(words, big, wide);
      if (!rows || rows > up) continue;
      let across = wide(rows * row * big);
      while (rowsOf(words, big, () => across - 10) === rows) across -= 10;
      if (good({ big, rows, across })) return { big, rows, across, loose };
    }
  };
  const words = text.split(/\s+/).map(w => w + ' ');
  if (!HAN.test(text)) return set(words, least) || { big: least, rows: up, across: wide(0) };
  return set(words.flatMap(w => w.split(/(?<=[，。：；！？、])/)), small)
    || set(words.flatMap(w => HAN.test(w) ? w.trimEnd().match(/.[，。：；！？、]?/gu) : [w]), least, true) || { big: least, rows: up, across: wide(0), loose: true };
}
/* The title of a cover stands over the line of the moons, and it reaches over Jupiter, which dissolves there into the sky. So a very
   large title costs a part of Jupiter: this looks for the room that is best for both.
     gone, whole    where Jupiter begins to be seen, on a line through it from the words to the other side, and from where on it is all
                    there. A light belt behind white words has to go further than a dark one behind dark words */
function besideJupiter(text, { side, own, moons }, dark) {
  const left = side === 'left', cx = own['--cx'], TOP = 160, LINE = 572, row = lead(text),
    // the line falls towards the words, by 5 degrees
    line = x => LINE + (left ? cx - x : x - cx) * .0875,
    good = ({ big, rows, across }) => {
      const foot = TOP + rows * row * big - .12 * big, from = left ? 124 : 1544 - across, to = from + across;
      return rows * row * big <= 390 && foot + 30 <= line(left ? to : from)
        && moons.every(({ own: m }) => { const x = cx + m['--d']; return x + 60 < from || x - 60 > to || foot + 16 <= line(x) - m['--big'] / 2; });
    };
  let best;
  for (let room = left ? 1080 : 900; room >= 480; room -= 30) {
    const { big, rows, across, loose } = fits(text, { wide: () => room, most: 190, good }),
      x = left ? 124 + across - cx : cx - 1544 + across, y = TOP + rows * row * big - LINE,
      gone = clamp(.5 + (x * .809 + y * .588) / (2.794 * own['--r']) - (dark ? .07 : .19), .24, .56),
      worth = big / 190 - .9 * Math.max(0, gone - .28) - .02 * rows;
    if (!best || worth > best.worth) best = { worth, big, loose, room: across, gone, whole: gone + .34 + Math.max(0, .38 - gone) * .8 };
  }
  return best;
}
const share = v => `${Math.round(100 * v)}%`;

/* ---------- the list. A winter night: she looks up, and the light of her phone is the second I of the word */
// the frame is as wide as the painting here, so everything on it has its place on the painting: 2007 wide in its own measure, a little larger here
const LARGE = 1.087, HIGH = -66, onIt = (x, y) => [+(x * LARGE).toFixed(1), +(HIGH + y * LARGE).toFixed(1)], PHONE = onIt(1378.6, 760);
// the word without its second I: the beam stands there. Small windows have the whole word, and a phone has it in two rows
function wordmark() {
  const k = .46, size = (w, h) => [w + 2 * k, h + 2 * k].map(v => +v.toFixed(2)),
    one = title('WRITING', { weight: .42, right: 54 }), two = title('WRI TING', { weight: .52, most: 28 }), [W, H] = size(one.w, one.h), [W2, H2] = size(two.w, two.h);
  return html`
    <h1 class="word drawn" style="${css({ '--tw': W, '--th': H, '--tw2': W2, '--th2': H2 })}">
      <span class="vh">Writing</span>
      <svg class="title" viewBox="${-k} ${-k} ${W} ${H}" aria-hidden="true">
        <radialGradient id="lit" gradientUnits="userSpaceOnUse" cx="27.4" cy="3.6" r="33"><stop offset="0" stop-color="#fffdf6"/><stop offset=".12" stop-color="#fff0d0"/><stop offset=".3" stop-color="#f3ddb6"/><stop offset=".52" stop-color="#d5dbe4"/><stop offset=".8" stop-color="#a9b5c7"/><stop offset="1" stop-color="#93a0b6"/></radialGradient>
        ${one.paths.map((d, i) => `<path${i === 6 ? ' class="is-beam"' : ''} d="${d}"/>`)}
      </svg>
      <svg class="title is-tall" viewBox="${-k} ${-k} ${W2} ${H2}" aria-hidden="true"><path d="${two.paths.join('')}"/></svg>
    </h1>`;
}
/* The stem of the signature is the line of time: it has a mark for each evening between two texts. Where they would stand too close, one for each week or month */
const marked = (evenings, high) => {
  const [days, size] = [[1, 9], [7, 13], [30.44, 18]].find(([d]) => evenings / d <= high / 6) || [365.25, 24];
  return evenings ? { '--marks': +(evenings / days).toFixed(2), '--mark-size': `${size}px` } : {};
};
/* One flies away from Jupiter while the list goes by (site/js/flight.js), and always by the same part of the way: so the room between two texts follows from how many times
   as far away the older one is */
const flown = (newer, older) => Math.log((older + 2) / (newer + 2));
/* The stars at the end of a text, where it gets night. A dot is a line without any length that has round ends, so all of one size are one path. most(x, y): the largest star that
   may stand at a place, from 0 to 1 */
function stars(most) {
  const any = chance(1610), sizes = [[1.3, .42, ''], [1.8, .6, ''], [2.6, .8, '']];
  for (let i = 0; i < 130; i++) {
    const x = any() * 1600, y = 520 + any() * 410, size = any();
    if (size < most(x, y)) sizes[size < .72 ? 0 : size < .94 ? 1 : 2][2] += `M${Math.round(x)} ${Math.round(y)}h0`;
  }
  return html`<svg class="stars" viewBox="0 0 1600 930" preserveAspectRatio="none" aria-hidden="true">${sizes.map(([wide, o, d]) => `<path stroke-width="${wide}" opacity="${o}" d="${d}"/>`)}</svg>`;
}
/* Jupiter and its moons above the page (site/js/flight.js), and at the end as they stand tonight.
     words: what stands before that, and newest: the text with which it begins    from: the evening from which they run on to this one, where there is only one text
     fall: the colours through which the page above sinks into this night, and menu: those that the menu has meanwhile */
const above = (site, { words, newest, from, fall, menu }) => html`
        <div class="flight${words ? '' : ' is-short'}${fall ? ' is-end is-dark' : ''}"${from && ` data-from="${from}"`}${fall && ` style="--fall:${fall}"`}>
          <script>if (!matchMedia('(forced-colors: active)').matches) document.currentScript.parentNode.classList.add('flies')</script>
          ${menu && menu.map((c, i) => turn(c, i === menu.length - 1))}
          <div class="stage" aria-hidden="true"><div class="behind"><canvas aria-hidden="true"></canvas><i class="light"></i></div></div>
          <div class="front" aria-hidden="true"><div class="ahead"><canvas aria-hidden="true"></canvas>${newest && poster(evening(newest.date))}</div></div>
          ${words}
          <section class="tonight">
            <div class="scene">
              <noscript>${poster(evening(site.today))}</noscript>
              <div class="titles">
                ${head('Tonight', { tag: 'h2', weight: .44 })}
                <p>Jupiter and its four large moons, as they stand <b><span>on ${longDate(evening(site.today))}</span> <span>at nine.</span></b> <i hidden>Drag them through the days.</i></p>
                <p>With a feed reader the next text comes to you.</p>
                <a class="go" href="/feed.xml">RSS feed ${ARROW()}</a>
              </div>
            </div>
          </section>
        </div>`;
function list(site) {
  const { posts } = site, years = [...new Set(posts.map(p => p.date.slice(0, 4)))],
    [newest, ...older] = posts, words = newest ? newest.title : 'Nothing is written yet.',
    // the newest title stands to the left of the beam, and its rows get shorter as the beam comes nearer. room: how much of it is beside her.
    // The day has to have its place below it as well
    large = (room, more) => fits(words, { wide: y => Math.min(room, 390 - .75 * y), most: 62, least: 28, good: ({ big, rows }) => rows * lead(words) * big <= 240, ...more }),
    // in a window that is nearly square it is less
    big = large(390), big2 = large(220, { up: 6, small: 28 }),
    // how wide the painting is shown, and she alone
    wide = (part, small) => `(max-width: 699px) ${small}vh, max(${part}vw, ${Math.round(part * 1.86)}vh)`,
    night = view(site, 'winter-night', [0, HIGH, 2007 * LARGE], { alt: `Astesia looks up on a winter night`, eager: true, sizes: wide(137, 153), more: ' fetchpriority="high"' }),
    her = view(site, 'winter', [...onIt(592.32, 158.14), 833.85 * LARGE], { cls: 'her', eager: true, sizes: wide(57, 64), more: ' data-wind="sky"' }),
    // how old each text is, in days, and how much room lies at least between two of them
    ages = posts.map(p => (evening(site.today) - evening(p.date)) / 864e5), least = clamp(1300 / posts.length, 34, 110), sizes = ages.map(age => Math.round(clamp(72 * ((ages[0] + 2) / (age + 2)) ** .2, 38, 72))),
    rows = posts.map((p, i) => {
      const says = i < 4 && p.summary, last = i === posts.length - 1, big = sizes[i],
        // the line of the moons of the newest one comes down to the stem below its words, so there the next one has to wait
        gap = Math.round(last ? 120 : Math.max(i ? 0 : 236, least + 330 * flown(ages[i], ages[i + 1]))),
        // a Chinese title breaks behind its commas if it can
        set = fits(p.title, { wide: () => 760, most: big, small: big - 1, least: big - 1, up: 9, good: () => true });
      return {
        year: p.date.slice(0, 4),
        html: html`
        <li class="entry${set.loose ? ' is-loose' : ''}" style="${css({ '--big': big, '--gap': gap, '--next': sizes[i + 1], ...marked(!last && Math.round(ages[i + 1] - ages[i]), gap + 100) })}">
          <h2${tongue(p)}><a href="${p.url}"><span>${esc(p.title)}</span></a></h2>
          ${when(p, true)}
          ${says && html`<p class="sum"${tongue(p)}>${line(says)}</p>`}
        </li>`
      };
    });
  // with a single text there is nothing to fly through: it stands in the painting, and Jupiter runs on from its evening to this one
  const flies = posts.length > 1;
  return page(site, {
    path: '/writing/',
    title: 'Writing',
    description: posts.length ? `Everything that ${site.settings.name} has written, the newest first.` : 'Nothing is written yet.',
    styles: ['writing'],
    scripts: ['writing.js'],
    robots: posts.length ? '' : 'noindex',
    dark: true,
    wind: ['sky'],
    look: { ground: NIGHT },
    body: html`
      ${planet('planet', 'night', 'net', 'io', 'europa', 'ganymede', 'callisto')}
      <main id="main">
        <section class="lamp">
          <div class="frame">
            ${night}
            <i class="tint"></i><i class="dusk"></i>${night && '<i class="breath is-lilac"></i><i class="breath is-bright"></i>'}<i class="glow"></i><i class="fan"></i>
            <i class="beam"></i>
            ${her}
          </div>
          ${wordmark()}
          <div class="frame"><i class="shine"></i>${star(...PHONE, 'calc(260 * var(--f))', { alive: 0 })}</div>
          <div class="newest">
            <div class="is-new${big.loose ? ' is-loose' : ''}${big2.loose ? ' is-loose2' : ''}" style="${css({ '--big': big.big, '--big2': big2.big })}">
              ${newest ? html`<h2${tongue(newest)}><a href="${newest.url}">${esc(words)}</a></h2>${when(newest)}` : html`<h2>${words}</h2>`}
            </div>
            ${older.length > 0 && html`<ol>${older.slice(0, 2).map(p => html`<li><h3${tongue(p)}><a href="${p.url}">${esc(p.title)}</a></h3>${when(p)}</li>`)}</ol>`}
          </div>
        </section>
        ${above(site, flies ? { newest, words: html`
          <section class="evenings" aria-label="All texts">
            <div class="says">
              <p>A text that is ten days old stands ten light days from Jupiter. From there one sees Jupiter and its four large moons as they stood that evening.</p>
              ${years.length > 1 && html`<nav aria-label="Years">${years.map(y => `<a href="#y${y}" aria-label="${y}">${titleSvg(y, { weight: .5 })}</a>`)}</nav>`}
            </div>
            ${years.map((y, i) => html`
              ${i ? html`<div class="year">${head(y, { tag: 'h2', id: `y${y}`, weight: .3 })}</div>` : `<h2 class="vh" id="y${y}">${y}</h2>`}
              <ol>${rows.filter(r => r.year === y).map(r => r.html)}</ol>`)}
          </section>` } : { from: newest?.date })}
      </main>
      ${end(site, { path: '/writing/', from: DAWN, hers: ['winter-night', 'winter'] })}`
  });
}

/* ---------- one text. Its notes stand in the margin where there is room for them, beside the line that has the number, and
   at the end everywhere else */
function notesBeside(text) {
  const notes = Object.fromEntries([...text.matchAll(/<li id="fn-(\d+)">([^]*?) <a href="#fnref-\d+" class="back"/g)].map(([, n, words]) => [n, words.replace(/<\/?p>/g, ' ').trim()]));
  return text.replace(/<(p|ul|ol|blockquote|h[2-6])(?=[\s>])[^]*?<\/\1>/g, part => {
    const all = [...part.matchAll(/<a href="#fn-(\d+)" id="fnref-\d+"/g)].map(m => m[1]).filter(n => notes[n]);
    return all.map(n => `<small class="aside"><b>${n}</b> ${notes[n].replace(/<sup class="fn">[^]*?<\/sup>/g, '')}</small>`).join('') + part;
  });
}
// a live drawing or a picture beside the beginning
function besideStart(site, p) {
  if (!p.cover) return '';
  if (typeof p.cover === 'string') return drawing(site, p.cover, { cls: 'is-cover' });
  const { src, width, height } = p.cover;
  return html`<figure class="is-cover"><img src="${esc(src)}"${width && ` width="${width}" height="${height}"`} alt=""></figure>`;
}
/* How many days the almanac in its margin needs: it has to be longer than the text, and what is too much is cut away. A row has about 72 letters */
const daysOf = text => Math.ceil(((text.replace(/<(math|svg|style)[^]*?<\/\1>/g, ' x ').replace(/<[^>]+>/g, '').length / 72 * 33 + (text.match(/<(figure|table|pre|blockquote|h2|h3)/g) || []).length * 260) * 1.5 + 900) / DAY);
/* The end: the texts written before and after it, each with its own evening, in one sky. The newer one is nearer, as in the list. The words stand in what is left of the
   day, and below them it gets night.
   Where the older text follows by itself (site/js/onward.js), the end is another one (is-between in writing.css): the sky turns into the one of its cover, and its Jupiter rises behind
   the last words of this page. So these stand on the side that is free there, and only the newer text is still announced */
function neighbours(site, i, covers) {
  const { posts } = site, { sky } = covers[i], next = covers[i + 1], around = [[i + 1, 'Written before this one', 148, 196], [i - 1, 'Written after this one', 226, 236]].filter(([j]) => posts[j]), alone = around.length === 1,
    size = text => fits(text, alone ? { wide: () => 610, most: 104, least: 44, up: 4, good: ({ big, rows }) => rows * big <= 392 } : { wide: () => 610, most: 80, least: 40, up: 3, good: ({ big, rows }) => rows * big <= 204 }).big,
    // from: where its half of the window begins, high: how high the middle of its Jupiter stands in the field of the stars
    near = around.map(([j, word, r, r2], k) => {
      const place = alone ? { r: 270, wide: 1420, x: 890, r2: 236 } : { r, wide: 690, r2 };
      return { q: posts[j], word, older: j > i, r: place.r, from: 124 + 730 * k, high: alone ? 556 : 574, ...beside(evening(posts[j].date), posts[j].url, place) };
    }),
    // one sees through what the Sun does not reach, but there is no star before a planet, and none among the words below
    clear = (x, y) => y < 890 && (y < 780 || x < 640 || x > 960) && near.every(n => Math.hypot(x - n.from - n.x, y - n.high) > n.r + 34),
    onto = next && (next.sky.dark ? [sky.paper, sky.fall[0], sky.fall[2], next.sky.ground] : [sky.paper, next.sky.ground]);
  return html`
        <section class="near${alone ? ' is-alone' : ''}${next ? ` is-${next.side} onto-${next.sky.dark ? 'dark' : 'light'}` : ''}" style="${css({ '--fall': through([sky.paper, ...sky.fall, NIGHT], { steps: 2 }), ...(next && { '--onto': through(onto, { steps: 3 }), '--next': next.sky.ground, '--room': next.set.room }) })}">
          ${stars((x, y) => clear(x, y) && (y - 520) / 260)}
          ${turn(sky.fall[1])}${turn(sky.fall[2])}${turn(sky.fall[4], true)}${turn(NIGHT, true)}
          ${next && (next.sky.dark ? [[sky.fall[1]], [sky.fall[3], true], [next.sky.ground, true]] : [[`color-mix(in oklab, ${sky.paper}, ${next.sky.ground})`], [next.sky.ground]]).map(c => turn(...c).replace('turn', 'turn is-onto'))}
          ${near.length > 0 && html`<nav aria-label="The texts before and after this one">${near.map(n => html`
            <a class="${n.older ? 'is-older' : 'is-newer'}" href="${n.q.url}">
              <span class="titles">
                <small>${n.word}</small>
                <b style="--big:${size(n.q.title)}"${tongue(n.q)}><span>${esc(n.q.title)}</span></b>
                <small>${day(n.q)}</small>
              </span>
              ${n.html}
            </a>`)}</nav>`}
          <p class="is-dark"><a class="go" href="/writing/">All texts ${ARROW()}</a></p>
        </section>`;
}
function textPage(site, p, i, covers) {
  const { posts } = site, { sky, name, side, set } = covers[i], parts = told(notesBeside(alive(site, p.html))), alone = posts.length === 1;
  if (parts[0]) parts[0].html = parts[0].html.replace(/^(<section[^>]*>)/, (_, open) => open + besideStart(site, p));
  return page(site, {
    path: p.url,
    title: p.title,
    description: p.summary,
    styles: ['read', 'writing'],
    scripts: ['read.js', 'post.js', alone && 'writing.js'].filter(Boolean),
    next: posts[i + 1]?.url,
    article: p,
    robots: p.draft ? 'noindex' : '',
    look: lookOf(sky),
    dark: sky.dark,
    // Jupiter comes from the page before and lands on the cover, so the cover has to be there before anything is shown
    expect: 'cover',
    body: html`
      ${planet('planet', 'night', 'net', 'io', 'europa', 'ganymede', 'callisto')}
      <main id="main">
        <section id="cover" class="opening is-${side} is-${name}" style="${css({ '--gone': share(set.gone), '--whole': share(set.whole), '--room': set.room })}">
          <i class="sky"></i><i class="trunk" aria-hidden="true"></i>
          ${covers[i].html}
          <div class="titles">
            <p class="crumbs"><a href="/writing/">Writing</a>${p.kind && `<span>${esc(p.kind)}</span>`}<time datetime="${p.date}">${day(p)}</time><span>${minutes(p)}</span>${p.draft && '<b>Draft</b>'}</p>
            <h1 class="set${set.loose ? ' is-loose' : ''}" style="${css({ '--big': set.big, '--big2': fits(p.title, { wide: () => 832, most: 168, good: ({ big, rows }) => rows * big < 600 }).big })}"${tongue(p)}>${esc(p.title)}</h1>
          </div>
          ${turn(`color-mix(in srgb, ${sky.dim} 17%, ${sky.paper})`)}
        </section>
        <section class="read is-post">
          ${turn(sky.paper)}
          ${contents(parts)}
          <article class="story text"${tongue(p)}>
            ${parts.map(q => q.html)}
            ${p.updated && p.updated !== p.date && html`<section class="later" lang="en"><p>Last changed on ${longDate(evening(p.updated))}.</p></section>`}
          </article>
          ${almanac(evening(p.date), daysOf(p.html))}
        </section>
        ${alone ? above(site, { from: p.date, fall: through([sky.paper, ...sky.fall, NIGHT], { steps: 2 }), menu: [sky.fall[1], sky.fall[3], '#2b3749'] }) : neighbours(site, i, covers)}
      </main>
      ${end(site, { path: p.url, from: alone ? DAWN : NIGHT, next: false }).replace('style="', `style="--room:${covers[i + 1]?.set.room || 0};`)}`
  });
}

export const writingPages = site => {
  const skies = skiesOf(site.posts), covers = site.posts.map((p, i) => { const sky = SKIES[skies[i]], own = cover(evening(p.date), p.url); return { ...own, name: skies[i], sky, set: besideJupiter(p.title, own, sky.dark) }; });
  return {
    'writing/index.html': list(site),
    ...Object.fromEntries(site.posts.map((p, i) => [`writing/${p.slug}/index.html`, textPage(site, p, i, covers)]))
  };
};
