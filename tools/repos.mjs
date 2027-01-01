/* The page of each repo. (The wall with all of them is in tools/wall.mjs.) It is a record: the front of its cover as large as the window,
   where the Sun goes down, and then its chapters. One of them is the back of the record, with the list of topics on one large thing
   (tools/backs.mjs), one has the live drawing, the others a sketch each (tools/sketches.mjs). In which order they come, and when it gets
   light again, is the score of the page. All its colours come from content/covers.mjs. */
import { idOf, inOrder, longDate, longTerm } from '../site/js/lists.js';
import { called } from '../site/js/repos.js';
import { digit } from '../site/js/type.js';
import { BACKS, PITCH } from './backs.mjs';
import { lch } from './colour.mjs';
import { calmOf, cover, coverOf, far, farOf, lookOf, world } from './covers.mjs';
import { OUT, alive, drawing, end, esc, head, html, line, page, through } from './parts.mjs';
import { told } from './reading.mjs';
import { SKETCHES } from './sketches.mjs';
import { wall } from './wall.mjs';

const pushed = r => longDate(Date.parse(r.pushed)), stars = n => `${n} ${n === 1 ? 'star' : 'stars'}`,
  termOf = r => r.branch ? longTerm(r.branch) : r.group,
  // what a repo is, in a sentence or two
  summaryOf = r => r.own?.summary || !r.branch && r.title || '',
  // no line ends behind the K of K-means
  whole = text => text.replace(/(^|>)[^<]+/g, t => t.replace(/\b\p{Lu}-\p{Ll}+/gu, '<span class="whole">$&</span>')),
  two = n => `<svg viewBox="-.5 -.5 15.7 5" aria-hidden="true">${[...String(n).padStart(2, '0')].map((d, i, all) => `<path transform="translate(${i ? 6.6 : all[1] === '1' ? 3.3 : 0})" d="${digit(d, .56)}"/>`).join('')}</svg>`;

/* The topics of a repo, as they are written in content/repos: "Hashing > lec/5_0_Hashing.md | Sockets > examples/1_Socket/ | TCP". Behind
   the > stands where it is in the repo: a file, a folder (that one ends with a slash), or one part of a file, as GitHub calls it: review.md#12-tcp */
export const topicsOf = (text = '') => text.split('|').map(t => t.split(' > ').map(s => s.trim())).filter(([name]) => name).map(([name, at = '']) => ({ name, at }));
// and its address there. url: that of the repo
export function placeOf(url, at) {
  const [file, part] = at.split('#'), folder = file.endsWith('/');
  return `${url}/${folder ? 'tree' : 'blob'}/main/${file.slice(0, folder ? -1 : undefined).split('/').map(encodeURIComponent).join('/')}${part ? '#' + encodeURIComponent(part) : ''}`;
}

// ---------- one repo
const others = (site, all, here) => html`
  <nav class="others" aria-label="All repos">
    <ol class="prints">${all.map(r => html`<li${r === here && ' class="is-here"'}>${cover(site, r, { cls: `is-small${r === here ? ' is-front' : ''}`, sizes: '18vw', more: r === here ? ' aria-current="page"' : '' })}</li>`)}</ol>
  </nav>`;
// a drawing of tools/sketches.mjs, and the same on an upright sheet, if there is one. What is loud in it lies above the rest, and comes in
// from the left (repo.css)
const sheet = s => html`
  <figure class="sketch${s.tall ? ' has-tall' : ''}">
    ${[s, s.tall && { ...s.tall, say: s.say, cls: ' is-tall' }].filter(Boolean).map(({ w, h, say, svg, over, words, fades, cut, cls }) => html`
    <div class="sheet${cls || ''}${fades ? ` fades-${fades}` : ''}" style="--w:${w};--h:${h}${cut ? `;--left:${cut[0]};--above:${cut[1]}` : ''}">
      <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(say)}">${svg}</svg>
      ${over && html`<svg class="over" viewBox="0 0 ${w} ${h}" aria-hidden="true">${over}</svg>`}
      ${words}
    </div>`)}
  </figure>`;
/* The score of a page: its chapters, in the order in which they are played, as in "1 3 4 / 2". Before the stroke it is night, behind it day.
   The first chapter of a text brings the list of topics along. Whatever is not named follows at the end */
export function scoreOf(text = '1 /', n = 1) {
  const [night, day = ''] = text.split('/').map(t => (t.match(/\d+/g) || []).map(Number).filter(k => k <= n)), rest = many(n).filter(k => !night.includes(k) && !day.includes(k));
  return [...night.map(k => ({ k, dark: true })), ...[...day, ...rest].map(k => ({ k, dark: false }))];
}
const many = n => Array.from({ length: n }, (_, i) => i + 1);

/* The back of the record: what the notes are, and their topics, each of which leads to its place in the repo. In a large window every topic
   hangs on the thing, or they stand in two columns above it; in a small one the thing lies between the two as a strip */
function back(r, q, first, list) {
  const b = BACKS[coverOf(r).art](list.length, summaryOf(r)), [x, y, wide] = b.text, [lx, ly, lw] = b.list, [vx, vy, vw, vh] = b.view, before = b.hang && b.hang(0)[1] < b.hang(0)[0],
    row = i => { const [mark, from] = b.hang(ly + (i + .5) * PITCH); return ` style="--from:${Math.round(before ? 1600 - from : from)};--lead:${Math.round(Math.abs(from - mark))}"`; };
  // the words run round the thing: --flank is its outline, as a shape that floats in their column (repo.css)
  const flank = b.flank && b.flank.filter((_, i, all) => i % 24 === 0 || i === all.length - 1).map(([u, v]) => `calc(100% - ${Math.round(x + wide - u)} * var(--s)) calc(${Math.round(v - y)} * var(--s))`);
  return {
    cls: `back is-dark${b.hang ? ' is-hung' : ' is-listed'}${before ? ' is-before' : ''}${flank ? ' has-flank' : ''}`,
    style: `${flank ? `;--flank:polygon(100% 0,${flank},100% 100%)` : ''};--first:${q.days[0]};--tall:${b.h};--down:${b.down};--pitch:${PITCH};--y:${y};--to:${x + wide}${x < 200 ? '' : `;--in:calc(${x} * var(--s))`};--lx:${lx};--ly:${ly};--lw:${lw};--rows:${Math.ceil(list.length / 2)}`,
    inner: html`
      <figure class="thing sketch" style="--up:${b.up};--all:${b.up + b.h + b.down};--vx:${vx};--vy:${vy + b.up};--vw:${vw};--vh:${vh}">
        <svg viewBox="0 ${-b.up} 1600 ${b.up + b.h + b.down}" role="img" aria-label="${esc(b.say)}">${b.svg}</svg>
        ${b.over && html`<svg class="over" viewBox="0 ${-b.up} 1600 ${b.up + b.h + b.down}" aria-hidden="true">${b.over}</svg>`}
      </figure>
      <div class="tells">
        ${first ? first.html : html`<section><h2>Not written yet</h2><p>Nobody has written about this one so far. What is in it is best seen <a href="${esc(r.url)}">on GitHub</a>.</p></section>`}
      </div>
      ${list.length > 0 && html`
        <div class="tracks" id="topics">
          <h3${b.hang && row(-1)}>Topics</h3>
          <ol>${list.map(({ name, at }, i) => {
            const words = html`${two(i + 1)}<span>${whole(line(name))}</span>`;
            return html`<li${b.hang && row(i)}>${at ? html`<a href="${esc(placeOf(r.url, at))}">${words}${OUT}</a>` : html`<div>${words}</div>`}</li>`;
          })}</ol>
        </div>`}`
  };
}
/* All the chapters in the order of the score. They are of different kinds, so a page never begins two of them in the same way:
     back      the list of topics
     live      the text, and beside it the engraving with its legend. live in content/repos says on which side: right, left or middle
     across    a sketch from one edge of the window to the other. The words stand on it, where it leaves room for them, or else above it
     aside     a sketch that runs out of the window, larger than half of it, and a narrow text
     bare      a chapter without any drawing
   Where the night ends, the ground of that chapter gets light below its drawing, and the drawing stands before the dawn.
   go is the way to the notes: it stands under the words of the last chapter, unless its drawing is as wide as the window.
   A thread runs down the margin, from the mark at the top of the page to every heading that stands there, and ends in it. Where a drawing
   is in its way it begins again behind it, in a small light */
function scenes(site, r, q, told, list, go) {
  const { plate, caption, chapter = 2, drawn = '', score, live: where = 'right' } = r.own || {}, names = drawn.split('|').map(s => s.trim()).filter(Boolean), live = plate && drawing(site, plate, { caption, first: true });
  const kinds = told.map((words, i) => {
    if (!i) return { kind: 'back', words };
    if (live && i === chapter - 1) return { kind: 'live', words, art: live };
    const name = names.shift(), s = name && SKETCHES[name]?.();
    if (name && !s) throw new Error(`content/repos/${r.name}.md: there is no sketch "${name}" in tools/sketches.mjs`);
    return s ? { kind: s.lay, words, art: sheet(s), text: s.text, side: s.side, high: s.high, size: s.lay === 'aside' && `;--shape:${Math.round(s.w / s.h * 1000) / 1000}` } : { kind: 'bare', words };
  });
  if (!kinds.length) kinds.push({ kind: 'back' });
  const all = scoreOf(score, kinds.length).map(({ k, dark }) => ({ ...kinds[k - 1], dark }));
  if (live && chapter - 1 >= kinds.length) all.push({ kind: 'live', art: live, dark: false });
  const nights = [q.deep, q.nights[1], q.nights[0]], open = s => s.kind === 'live' && where !== 'middle' || s.kind === 'bare', hangs = s => s && (s.kind === 'back' ? BACKS[coverOf(r).art](1).text[0] < 200 : s.words && s.kind !== 'aside' && !s.text?.x && !(s.kind === 'live' && where !== 'right'));
  let before = q.deep, held = true, night = 0, day = 0;
  all.forEach(s => { s.ground = s.kind === 'back' ? q.deep : s.dark ? nights[night++ % 3] : q.days[day++ % 3]; });
  const parts = all.map((s, i) => {
    const { dark, ground, kind } = s, after = all[i + 1], ends = dark && !after?.dark, next = after?.ground || q.days[0], { x, y, wide, foot, two: beside } = s.text || {}, own = hangs(s), on = own && hangs(after) && (open(s) || kind === 'back');
    const b = kind === 'back' ? back(r, q, s.words, list) : { cls: `scene ${kind === 'live' ? `has-live is-${where}` : 'is-' + kind}${dark ? ' is-dark' : ''}`, style: s.text ? `;--y:${y};--foot:${foot}${x ? `;--x:${x}` : ''}${wide ? `;--wide:${wide}` : ''}${typeof beside === 'string' ? `;--cols:${beside}` : ''}` : s.size || '' },
      cls = [b.cls, ends && 'dawns', s.text && 'is-over', beside && 'is-two', s.side === 'right' && 'is-right', s.high && 'is-high', !after && kind === 'live' && 'has-go', own && 'hangs', own && !held && 'starts', on && 'goes-on'].filter(Boolean).join(' '), dawn = ends ? [ground, ...q.dawn, next] : [];
    const out = html`
      <section class="${cls}" data-menu="${ground}" style="--ground:${ground}${dark && q.glow !== q.spark ? `;--b:${q.glow}` : ''}${i && before !== ground && dark === all[i - 1].dark ? `;--day:${through([before, ground], { steps: 5 })}` : ''}${ends ? `;--dawn:${through(dawn, { steps: 4 })}` : ''}${b.style}">
        ${open(s) && !dark && far(r, i)}
        ${b.inner || html`${s.words && html`<div class="tells">${s.words.html}${!after && kind === 'aside' && go}</div>`}${s.art}${!after && kind === 'live' && go}`}
        ${ends && html`<i class="dawn" aria-hidden="true">${dawn.slice(1).map((v, k) => html`<i data-menu="${v}"${lch(v)[0] < .6 && ' class="is-dark"'} style="top:${k * 25 + 12}%"></i>`)}</i>`}
      </section>`;
    [before, held] = [ground, on];
    return out;
  });
  return { html: parts, last: all.at(-1).dark ? q.days[0] : before, gone: ['aside', 'live'].includes(all.at(-1).kind), hazy: all.some(s => open(s) && !s.dark) };
}
function repoPage(site, r, all) {
  const after = all[all.indexOf(r) + 1], { topics, html: words } = r.own || {}, c = coverOf(r), q = calmOf(c), summary = summaryOf(r),
    go = cls => html`<a class="go${cls || ''}" href="${esc(r.url)}">Read it on GitHub ${OUT}</a>`,
    // one jumps to the heading and not to the section around it, which has no box of its own on a phone
    parts = told(alive(site, words || '')).map(t => ({ ...t, html: whole(t.html).replace(/^<section id="([^"]*)"><h2/, '<section><h2 id="$1"') })),
    { html: chapters, last, gone, hazy } = scenes(site, r, q, parts, topicsOf(topics), go(' is-main')), night = [...q.dusk, q.deep];
  return page(site, {
    path: r.page,
    title: called(r),
    description: summary || `${called(r)}, one of the repos of ${site.settings.name}`,
    styles: ['cover', 'repo'],
    next: after?.page,
    scripts: ['covers.js'],
    later: r.own?.plate ? ['plates.js', `plates/${r.own.plate}.js`] : [],
    look: lookOf(c),
    dark: !!c.night,
    body: html`
      <main id="main" class="record" style="--b:${q.spark}">
        ${hazy && farOf(r)}
        <section class="opening" data-hop="${r.page}">
          ${world(site, r)}
          <i class="dusk" aria-hidden="true" style="background:linear-gradient(${through(night)})">${night.map((v, i) => html`<i data-menu="${v}"${lch(v)[0] < .6 && ' class="is-dark"'} style="top:${90 - 22 * (night.length - 1 - i)}%"></i>`)}</i>
          <div class="says">
            <nav class="crumbs" aria-label="Where this is"><a href="/repos/">Repos</a><a href="/repos/#${idOf(termOf(r))}">${esc(termOf(r))}</a>${r.branch && html`<span>${esc(r.short)}</span>`}</nav>
            ${head(called(r), { fit: [590, 230], weight: .66 })}
            ${summary && html`<p>${line(summary)}</p>`}
            <div class="links">${go()}<span>Last changed ${pushed(r)}${r.stars > 0 && html`, <span class="whole">${stars(r.stars)}</span>`}</span></div>
          </div>
        </section>
        ${chapters}
        <section class="take${gone ? ' is-short' : ''}" data-menu="${last}" style="--ground:${last}">
          ${!gone && go(' is-main')}
          ${others(site, all, r)}
        </section>
      </main>
      ${end(site, {
        path: r.page, hers: [c.her?.[0]], from: last,
        next: after && { href: after.page, name: after.short || called(after), say: called(after), art: cover(site, after, { as: 'span', sizes: '34vw' }) }
      })}`
  });
}

export function repoPages(site) {
  const all = inOrder(site.repos).filter(r => r.page), pages = { 'repos/index.html': wall(site) };
  for (const r of all) pages[r.page.slice(1) + 'index.html'] = repoPage(site, r, all);
  return pages;
}
