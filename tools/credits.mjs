/* The page of credits is the end titles of this site. She waits for the sunset in the opening, and while one reads, the day
   ends: ivory, rose, mauve, slate, night, and all of it is grey. The stem of the signature leans over to the middle of the window
   and becomes the axis: on its left what somebody did, on its right the name. Then it goes down through a dark room in which all her
   paintings hang, one after the other from day to night, after them every other picture, and the rest of the text. At the very end
   stands the painting that goes on where the first one stopped.

   The words are in content/pages/credits.md: what is **strong** in its table of names is written in large letters. Whose the
   other pictures are stands in content/pictures.mjs. On which pages a painting is, is not written down anywhere: this file looks
   for it in all of them. */
import { chance } from '../site/js/draw.js';
import { markPath } from '../site/js/mark.js';
import { canWrite, inLetters, titleSvg } from '../site/js/type.js';
import { OUT, TERMS, css, end, esc, head, html, origin, page, picture, star, view } from './parts.mjs';
import { told } from './reading.mjs';

// words that lead out of this site. The arrow behind them never stands alone on a line
const away = words => esc(words).replace(/[^\s\u4e00-\u9fff]+$|.$/, last => `<span class="last">${last}${OUT}</span>`);
// "Now, Sky and Astesia"
const listed = all => all.length < 2 ? all.join('') : `${all.slice(0, -1).join(', ')} and ${all.at(-1)}`;
// a part of the text without its heading
const inside = part => part.html.replace(/^<section[^>]*>|<\/section>$/g, '').replace(/<h2[^]*?<\/h2>/, '');

/* ---------- on which pages a picture is, `on` them or only in their `ends`: { name of the picture: [addresses] }. The end of a page
   is a picture of the next one, so it counts only for what stands nowhere else. Nothing leads to a page that is kept out of search
   engines, except here to the one that finds whoever is lost */
function whereIs(pages) {
  const END = /<footer class="end[^]*?<\/footer>/g, on = {}, ends = {};
  for (const [file, text] of Object.entries(pages)) {
    if (!file.endsWith('.html') || file !== '404.html' && text.includes('name="robots" content="noindex')) continue;
    for (const [all, part] of [[on, text.replace(END, '')], [ends, (text.match(END) || []).join('')]])
      for (const [, name] of part.matchAll(/\/([\w-]+?)(?:-small|-tiny)?\.(?:avif|webp)/g)) (all[name] ||= new Set()).add(file);
  }
  return { on, ends };
}
// "On" those of several pictures together, in the order of the pages, as links with their names. For the pages of single repos stands Repos
function seenOn(names, where, pages) {
  const links = all => [...new Set(Object.keys(pages).filter(file => names.some(n => all[n]?.has(file))).map(file => file.replace(/^repos\/.+/, 'repos/index.html')))].map(file => {
      const name = file === 'index.html' ? 'the front page' : file === '404.html' ? 'the page for lost visitors' : /<title>([^<]*?)(?: · [^<·]*)?<\/title>/.exec(pages[file])[1];
      return `<a href="/${file.replace(/index\.html$/, '')}">${name}</a>`;
    }), on = links(where.on), all = on.length ? on : links(where.ends);
  return all.length > 0 && `${on.length ? 'On' : 'At the end of'} ${listed(all)}`;
}

/* ---------- her paintings, from day to night. Each is wider than its place, and passes slowly behind it while one scrolls.
     at      how much of the window's width its place takes, and `side`: the edge that it lies at. Without them: all of it
     wide    how wide the painting is, counted in its place. The height follows from that
     full    it is as high as the window
     cut     how much of its height is shown, from the top
     drop    how far below the one before it begins, in units. Where that is less than nothing, both dissolve into each other
     her     where the middle of her is, from the left. In a narrow window that part is shown
     way     which way it passes: -1 to the left, 1 to the right
     half    it shares the row with the next one
     small   it hangs alone, with much dark round it
     lit     a light stands behind it, for figures that are as dark as the room
     tells   the words stand in the painting, where it is empty
     steps   she was cut out of a painting, and stands before it: the name, how far from its left and upper edge, and how high, in
             parts of the whole
     behind  what one sees through a hole in it */
const SHOTS = {
  europa: { at: .74, side: 'left', wide: 1.2, her: .39, way: -1 },
  holiday: { at: .74, side: 'right', wide: 1.2, her: .56, way: 1, drop: -130 },
  'smile-her': { half: true }, smile: { half: true }, 'new-year': { half: true },
  // the page begins with the same head of her, so this one hangs some way down
  summer: { wide: 1.06, her: .66, way: 1, steps: { name: 'autumn', left: .45, top: -.12, high: 1.12 } },
  lives: { wide: 1.5, her: .4, way: -1, lit: true, drop: 110 },
  snow: { full: true, wide: 1.06, her: .57, way: -1, steps: { name: 'snow-her', left: 0, top: 0, high: 1 } },
  beams: { at: .74, side: 'left', wide: 1.2, her: .4, way: 1 },
  dome: { at: .74, side: 'right', wide: 1.2, her: .45, way: -1, drop: -130, behind: 'linear-gradient(160deg, #1b2433, #5d6f88)' },
  'winter-night': { wide: 1.07, her: .47, way: 1, tells: true, drop: 40, steps: { name: 'winter', left: .2948, top: .1836, high: .8164 } },
  clock: { full: true, wide: 1.05, her: .5, way: -1, drop: -40, steps: { name: 'viola', left: .3818, top: .0793, high: .6424 } },
  moon: { wide: 1.07, her: .47, way: 1, cut: .69 },
  station: { full: true, wide: 1.06, her: .42, way: -1, steps: { name: 'violin', left: .2285, top: .2337, high: .765 } }
};
// the last one stands at the end of the page
const CLOSES = 'titan';

/* every work once: the whole painting and the figure that was cut out of it belong together, and so do those of her birthdays,
   which stand beside each other in one picture */
function works(site) {
  const { scenes, paintings, lives } = site.figures, all = new Map();
  for (const f of [...paintings, ...Object.values(scenes)]) {
    const w = all.get(f.work) || { ...f, files: [], also: [] };
    w.files.push(...f.file.split(' '));
    all.set(f.work, w);
  }
  const there = [...all.values()].map(w => ({ ...w, shown: w.files.filter(f => site.pictures[f]) })).filter(w => w.shown.length),
    row = there.find(w => w.shown.includes(lives?.file)), beside = w => row && w !== row && w.title.startsWith(row.title);
  row?.also.push(...there.filter(beside));
  return there.filter(w => !beside(w));
}
const pixiv = w => `<a href="https://www.pixiv.net/artworks/${w.work}" class="is-named" lang="zh">${away(w.title)}</a>`;
function caption(w, where, pages, tag = 'h3') {
  const all = [w, ...w.also], on = seenOn(all.flatMap(o => o.files), where, pages);
  return html`
    <div class="tells text">
      ${star(0, 0, '96px')}
      ${all.map((o, i) => html`
        <${tag}>${esc(o.means)}</${tag}>
        <div><p class="named">${pixiv(o)}</p>${i === all.length - 1 && on && html`<p>${on}</p>`}</div>`)}
    </div>`;
}
function shot(site, w, name, where, pages, next) {
  const { width, height } = site.pictures[name], { at = 1, side, half, small, full, lit, tells, wide = 1.1, cut, drop, her = .5, way = 1, steps, behind } = SHOTS[name] || {}, shape = width / height,
    figure = small || name.endsWith('-her') || [...Object.values(site.figures.scenes), site.figures.lives].some(s => s?.file === name), before = steps && site.pictures[steps.name],
    // how wide it is shown: 260vw in a narrow window (credits.css). Of who stands before it: how wide she is, in widths of the painting
    broad = (part = 1) => `(max-width: 859px) ${Math.round(260 * part)}vw, ${full ? `max(${Math.round(100 * at * wide * part)}vw, ${Math.round(100 * shape * part)}vh)` : `${Math.round(100 * at * wide * part)}vw`}`;
  return html`
    <li class="shot${next < 0 && ' is-joined'}${side ? ` is-${side}` : half ? ' is-half' : small ? ' is-small' : ' is-wide'}${figure && ' is-figure'}${full && ' is-full'}${lit && ' is-lit'}${tells && ' is-told'}" id="${name}" style="${css({
      '--place': at, '--broad': wide, '--shape': shape.toFixed(4), '--her': her, '--way': way, '--cut': cut, '--drop': drop, '--next': next, '--behind': behind
    })}">
      <a class="screen" href="https://www.pixiv.net/artworks/${w.work}" tabindex="-1" aria-hidden="true">
        <span>
          ${picture(site, name, { cls: 'whole', sizes: half ? '(max-width: 859px) 80vw, 45vw' : small ? '(max-width: 859px) 80vw, 34vw' : broad() })}
          ${before && picture(site, steps.name, { cls: 'steps', sizes: broad(steps.high * before.width / before.height / shape), style: css({ '--left': steps.left.toFixed(4), '--top': steps.top.toFixed(4), '--tall': steps.high.toFixed(4) }) })}
        </span>
      </a>
      ${caption(w, where, pages)}
    </li>`;
}
function ribbon(site, all, where, pages) {
  const order = Object.keys(SHOTS),
    named = all.map(w => [w, order.find(n => w.shown.includes(n)) || w.shown[0]]),
    // who stands before another painting is named there, and not shown alone as well
    host = ([w]) => named.find(([o, n]) => o !== w && w.shown.includes(SHOTS[n]?.steps?.name));
  for (const one of named) host(one)?.[0].also.push(one[0]);
  const row = named.filter(one => !host(one)).sort((a, b) => order.indexOf(a[1]) - order.indexOf(b[1])),
    // how far below it the next row begins: so long is the axis there. After the last one nothing follows
    next = i => { const after = row.slice(i + 1).find(([, n]) => !(SHOTS[row[i][1]]?.half && SHOTS[n]?.half)); return after && (SHOTS[after[1]]?.drop ?? 60); };
  return row.map(([w, name], i) => shot(site, w, name, where, pages, next(i)));
}

/* ---------- the other pictures, in rows that fill the width. In a row all are equally high, and how high that is
   depends on where the rows are broken: here it comes as close as it can to `goals`, one after the other, so that high and low rows
   follow each other. shapes: how wide each picture is, counted in its height. goals: the heights, and least: the least width of a
   picture, both counted in the width of the page. Gives [part of the row, how many others are in it] for each picture */
function rows(shapes, goals, least) {
  const ways = [[{ cost: 0, parts: [] }]];                             // the best way to every picture, for every number of rows
  for (let to = 1; to <= shapes.length; to++) {
    ways[to] = [];
    for (let from = Math.max(0, to - 7); from < to; from++) {
      const row = shapes.slice(from, to), high = 1 / row.reduce((a, b) => a + b);
      ways[from].forEach((way, n) => {
        const slim = row.reduce((sum, w) => sum + Math.max(0, least / (w * high) - 1), 0),
          cost = way.cost + Math.log(high / goals[n % goals.length]) ** 2 + 6 * slim ** 2;
        if (!(cost >= ways[to][n + 1]?.cost)) ways[to][n + 1] = { cost, parts: [...way.parts, ...row.map(w => [w * high, row.length - 1])] };
      });
    }
  }
  return ways.at(-1).filter(Boolean).sort((a, b) => a.cost - b.cost)[0].parts;
}
function originals(site, where, pages) {
  // one that is not here as a whole is shown as it stands on the pages
  const shows = p => site.pictures['credit-' + p.prints[0]] ? 'credit-' + p.prints[0] : p.prints[0],
    used = site.prints.filter(p => p.prints.some(n => where.on[n] || where.ends[n])).sort((a, b) => b.year - a.year),
    shapes = used.map(p => { const { width, height } = site.pictures[shows(p)]; return width / height; }),
    wide = rows(shapes, [.36, .27, .42], .24), middle = rows(shapes, [.5, .62, .44], .4);
  return used.map((p, i) => {
    const { licence } = p, { href, at } = origin(site, p.prints[0]), link = (href, words) => `<a href="${esc(href)}">${away(words)}</a>`;
    return html`
      <li id="cut-${p.prints[0]}" style="${css({ '--a': wide[i][0].toFixed(5), '--m': wide[i][1], '--b': middle[i][0].toFixed(5), '--n': middle[i][1], '--shape': shapes[i].toFixed(4) })}">
        ${picture(site, shows(p), { alt: p.what, sizes: `(max-width: 699px) 92vw, ${Math.round(100 * wide[i][0])}vw` })}
        <div class="tells text">
          <h3>${esc(p.what)}</h3>
          <p>${esc(p.by)}${!p.what.includes(p.year) && `, ${p.year}`}. ${licence && link(TERMS[licence], licence.replaceAll(' ', '\u00a0'))}${at && html`${licence ? ', from ' : 'From '}${link(href, at)}`}</p>
        </div>
      </li>`;
  });
}

/* ---------- the names. A name in strong letters is written like the signature, as far as its alphabet goes, and the one of Zytea is
   the signature: the axis comes down into it and goes on as its stem, STEM units far, to the light of the next name */
const STEM = 34, LARGE = /(?:<a href="([^"]*)">)?<strong>([^]*?)<\/strong>(?:<\/a>)?,?\s*/g;
const names = table => [...table.matchAll(/<tr>\s*<td>([^]*?)<\/td>\s*<td>([^]*?)<\/td>\s*<\/tr>/g)].map(([, role, by]) => ({
  role, large: [...by.matchAll(LARGE)].map(([, href, name]) => ({ href, name })), more: by.replace(LARGE, '').trim()
}));
// a bank of mist between one name and the next: bars of different lengths, most of them in its middle
const BANK = (() => {
  const any = chance(1077), layers = ['', '', ''];
  for (let i = 0; i < 170; i++) {
    const deep = (any() + any() + any()) / 3, thick = [2, 4, 4, 8][Math.floor(any() * 4)], long = Math.round((30 + 640 * any() ** 2.2) * (1.1 - 1.7 * Math.abs(deep - .5)));
    layers[i % 3] += `M${Math.round(any() * 1900 - 150 - long / 2)} ${Math.round(deep * 26) * 8}h${long}v${thick}h${-long}z`;
  }
  return `url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 216" preserveAspectRatio="none">${layers.map((d, i) => `<path opacity="${[.34, .6, .9][i]}" d="${d}"/>`).join('')}</svg>`)}&quot;)`;
})();
function named({ role, large, more }) {
  const [{ href, name }] = large, text = large.map(l => l.name).join(', '), sign = name === 'Zytea', rows = large.length > 1 ? large.map(l => l.name) : name.split(' '),
    drawn = html`<span class="vh">${esc(text)}</span>${sign
      ? `<svg class="sign" viewBox="0 0 36 18" aria-hidden="true"><path d="${markPath(.62, -400, 400, STEM)}"/></svg>`
      : rows.map(t => canWrite(t) ? titleSvg(inLetters(t), { weight: .5, right: 300 }) : `<b>${esc(t)}</b>`)}`;
  return html`
    <div${sign ? ' class="signs"' : text.length > 11 && rows.length === 1 && ' class="is-long"'}>
      <dt>${role}</dt>
      <dd>${href ? `<a href="${href}">${drawn}</a>` : drawn}${more && html`<p>${more}</p>`}</dd>
      ${star(0, 0, '120px')}
    </div>`;
}

/* ---------- the sun goes down behind the hills in the sky of `summer`: their ridge, on the frame of the opening (1600 by 860). WISPS:
   where a few of the painted clouds pass before the sun, so that neither it nor its glow is drawn there. HEAD: what stands before the
   letters at the end, the top of her head, in parts of a hundred of the last painting */
const soft = (box, d, blur) => `url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box}" preserveAspectRatio="none"><filter id="a"><feGaussianBlur stdDeviation="${blur}"/></filter><path filter="url(#a)" fill-rule="evenodd" d="${d}"/></svg>`).replace(/'/g, '%27')}&quot;)`;
const RIDGE = 'M-40 -40H1640V560L1100 520L960 545L840 562L800 612L786 637L740 628L675 611L602 613L545 598L495 584L440 588L400 570L357 548L280 498L200 526L140 512L30 546L-40 552Z',
  WISPS = 'M404 499C424 497 432 492 448 491C462 485 478 488 490 485C506 477 524 481 536 487C552 484 566 488 580 492C606 491 640 496 676 499C640 503 612 502 590 505C560 509 530 506 500 508C470 506 440 504 404 499ZM556 540C580 536 600 534 622 533C640 525 662 523 680 528C700 520 730 519 752 526C780 524 800 529 822 533C846 534 862 536 880 538C850 542 826 543 800 543C770 548 740 546 712 548C680 552 650 548 622 547C600 545 580 543 556 540ZM440 567C462 564 480 563 500 562C520 556 548 555 566 560C590 559 612 562 640 565C660 566 670 567 684 568C660 571 636 571 610 573C580 577 550 574 520 574C492 573 466 570 440 567ZM668 463C690 460 704 459 722 458C740 452 764 453 782 458C804 458 822 461 848 463C820 466 800 466 776 467C750 471 724 468 700 467C690 466 680 465 668 463ZM690 513C706 510 720 508 736 508C750 509 760 511 772 513C756 516 740 517 726 517C712 517 700 515 690 513Z',
  HEAD = 'M42 60L41 36L42.5 30L43.2 27.6L43.8 24.6L44.8 23.6L46 23.4L46.3 22L48.2 21.1L49.8 19.8L51.1 19.8L53.3 21.6L54.2 21.8L55.4 25.6L56.8 28.6L57 31.2L58 36L60 60Z';

/* ---------- the room in which her paintings hang gets darker all the way down, never lighter, and the rest of the page stays as dark as
   it is at its end */
const NIGHT = '#1b1e29', ROOM = `#4c4a60 0%, #3b3c50 10%, #2c2f3f 32%, #21242f 68%, ${NIGHT} 100%`;

// ---------- the page
export function creditsPage(site, pages) {
  const own = site.about.pages.find(p => p.name === 'credits'), [intro, who, hers, others, ...rest] = told(own.html), [first, second, ...more] = inside(intro).match(/<p>[^]*?<\/p>/g) || [],
    where = whereIs(pages), all = works(site), last = all.find(w => w.shown.includes(CLOSES)), ends = [-204, 0, 2007];
  if (!second || more.length) throw Error('Please look at content/pages/credits.md: before its first heading stand two paragraphs, who painted her and what one may do with it');
  return {
    'credits/index.html': page(site, {
      path: '/credits/',
      title: own.title,
      description: own.summary,
      styles: ['credits'],
      later: ['wind.js'],
      wind: ['home'],
      look: { ground: '#cdbfbb', ink: '#262029', soft: '#514753', glow: '#f8ecda', night: NIGHT },
      body: html`
        <svg class="defs" aria-hidden="true">
          <filter id="evening" color-interpolation-filters="sRGB">
            <feColorMatrix values=".3 .59 .11 0 0 .3 .59 .11 0 0 .3 .59 .11 0 0 0 0 0 1 0"/>
            <feComponentTransfer>
              <feFuncR type="table" tableValues=".302 .353 .42 .502 .588 .678 .765 .847 .91 .953 .984"/>
              <feFuncG type="table" tableValues=".282 .329 .388 .463 .541 .624 .71 .792 .867 .922 .969"/>
              <feFuncB type="table" tableValues=".341 .384 .435 .494 .557 .624 .694 .765 .835 .894 .949"/>
            </feComponentTransfer>
          </filter>
        </svg>
        <main id="main">
          <div class="evening">
            <div class="sky" aria-hidden="true">
              <div class="frame">${view(site, 'summer', [-204, -150, 2007], { cls: 'clouds', eager: true })}</div>
              <i class="dusk"></i>
              <div class="frame">
                <div class="west" style="--open:${soft('0 0 1600 860', 'M-40 -40H1640V900H-40Z' + WISPS, 3)}"><i class="bloom"></i></div>
                <div class="west" style="--open:${soft('0 0 1600 860', RIDGE + WISPS, 3)}"><i class="sun"></i></div>
              </div>
            </div>
            <section class="opens">
              <i class="trunk" aria-hidden="true"></i>
              <i class="turns" data-menu="#b7a7a6"></i>
              ${head(own.title, { weight: .6, right: 300 })}
              <div class="frame">${view(site, 'autumn', [800, 150, 960], { cls: 'her', eager: true, sizes: '62vw', alt: `Astesia looks into the evening sun`, more: ' data-wind="home"' })}</div>
              <div class="says text">
                ${first}
                <nav class="crumbs" aria-label="On this page">${[who, hers, others, rest[0]].map(p => html`<a href="#${p.id}">${p.name}</a>`)}</nav>
              </div>
            </section>
            <div class="crosses text" data-menu="#a3949a"><i class="leans" aria-hidden="true"></i>${second}</div>
            <section class="names is-dark" id="${who.id}" aria-label="${who.name}">
              <i class="turns is-dark" data-menu="#6b6478"></i>
              <dl style="--bank:${BANK}">${names(who.html).map(named)}</dl>
            </section>
          </div>
          <section class="hers is-dark" style="--room:${ROOM}" data-menu data-falls="${ROOM}" aria-labelledby="${hers.id}">
            <div class="begins text">${head(hers.name, { tag: 'h2', id: hers.id, weight: .56, most: 70 })}${inside(hers)}</div>
            <ol>${ribbon(site, all.filter(w => w !== last), where, pages)}</ol>
          </section>
          <section class="others is-dark" data-menu="${NIGHT}" aria-labelledby="${others.id}">
            <div class="begins text">${head(others.name, { tag: 'h2', id: others.id, weight: .56, most: 70 })}${inside(others)}</div>
            <ol>${originals(site, where, pages)}</ol>
          </section>
          <section class="rest is-dark text" data-menu="${NIGHT}">
            ${rest.map(p => html`<div id="${p.id}"><h2>${p.name}</h2>${inside(p)}</div>`)}
          </section>
          ${last && html`
            <section class="closes is-dark" data-menu="${NIGHT}">
              <div class="frame">${view(site, CLOSES, ends, { cls: 'far', alt: `Astesia looks back over her shoulder in the last light of the day` })}</div>
              <i class="down" aria-hidden="true"></i>${star(0, 0, '150px')}
              <h2 class="drawn"><span class="vh">The end</span>${[70, 30].map(most => titleSvg('THE END', { weight: .6, most }))}</h2>
              <div class="frame is-front" aria-hidden="true" style="--her:${soft('0 0 100 100', HEAD, .12)}">${view(site, CLOSES, ends)}</div>
              ${caption(last, where, pages, 'p')}
            </section>`}
        </main>
        ${end(site, { path: '/credits/', hers: all.flatMap(w => w.shown), from: NIGHT })}`
    })
  };
}
