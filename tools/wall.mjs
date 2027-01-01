/* The wall with the covers of all repos. All colours of a cover come from content/covers.mjs. */
import { inWords } from '../site/js/draw.js';
import { branches, idOf, inOrder } from '../site/js/lists.js';
import { called } from '../site/js/repos.js';
import { HOURS, MORNING, hourOf } from './aboard.mjs';
import { cover, coverOf } from './covers.mjs';
import { OUT, css, end, esc, head, html, line, page, picture, star, through, view } from './parts.mjs';
import { wheel } from './wheel.mjs';

const summaryOf = r => r.own?.summary || !r.branch && r.title || '';
/* It is one picture, as tall as all the covers: at the top the wheel, below it the clouds of a morning, then an
   evening, and at the foot a field of snow at night, where the oldest cover hangs like a screen. The stem of the signature runs
   through all of it and carries the terms. Rows of two, one of them twice as broad, and rows of three take turns; one that is left
   over lies across */
const PAIR = ['two', 'third'], THREE = ['third', 'third', 'third'];
function rows(n, turn = false) {
  const pair = turn ? [...PAIR].reverse() : PAIR;
  return n < 1 ? [] : n === 1 ? [['wide']] : n === 2 ? [pair] : n === 3 ? [THREE] : n === 4 ? [pair, ...rows(2, !turn)] : [pair, THREE, ...rows(n - 5, !turn)];
}
export function wall(site) {
  const terms = branches(site.repos.filter(r => r.page)), all = terms.flatMap(t => t.list), n = all.length, hours = terms.map((_, k) => hourOf(k, terms.length)),
    w = wheel(all.map(r => ({ name: r.short || called(r), id: idOf(r.name), title: called(r), href: r.page, lit: coverOf(r).lit || coverOf(r).ground[0], spark: coverOf(r).spark })));
  let i = 0;
  return page(site, {
    path: '/repos/',
    title: 'Repos',
    description: `All ${n} repos of ${site.settings.name}, each with a cover of its own.`,
    styles: ['cover', 'wall'],
    scripts: ['covers.js', 'wheel.js'],
    look: { ground: MORNING[0], paper: HOURS[hours.at(-1)][1] },
    body: html`
      <main id="main" class="wall">
        <section class="lead" style="--day:${through(MORNING)}">
          <i class="ground" aria-hidden="true"></i>
          <div class="air" aria-hidden="true">${view(site, 'summer', [-330, 0, 2380], { cls: 'deck', sizes: '150vw' })}</div>
          ${head('Repos', { weight: .62 })}
          <p>One repo for each course, ${inWords(n)} so far. A repo is a folder on GitHub: read it, copy it, take whatever helps you.</p>
          <a class="go" href="https://github.com/${esc(site.settings.repos.user)}">All of it on GitHub ${OUT}</a>
          <div class="works">
            ${w.svg}
            ${star(w.spark[0], w.spark[1], 'calc(86 * var(--u))', { alive: 1, cls: 'weld' })}
            <nav aria-label="All repos, newest first">${w.calls.map((k, i) => html`<a class="call${i ? '' : ' is-lit'}" data-m="${k.id}" href="${k.href}" style="${css({ '--x': k.to[0], '--y': k.to[1] })}">${esc(k.title)}</a>`)}</nav>
            <p class="open" style="--y:${w.next[1].toFixed(1)}">${esc(site.settings.repos.next)}</p>
          </div>
        </section>
        ${terms.map((t, k) => {
          const shapes = rows(t.list.length).flatMap(row => row.map((s, j) => [s, j])), hour = hours[k], [first, last] = HOURS[hour], before = k ? HOURS[hours[k - 1]][1] : MORNING[1],
            dark = hour !== 'day', falls = dark && (!k || hours[k - 1] === 'day'), ends = k === terms.length - 1,
            under = hour === 'evening' ? '#1b2433' : last;          // under the menu, that has white words also over bright clouds and covers
          return html`
          <section class="term is-${hour}${dark ? ' is-dark' : ''}${falls ? ' falls' : ''}${ends ? ' is-last' : ''}" id="${idOf(t.name)}"${falls ? '' : ` data-menu="${dark ? under : first}"`} style="--fall:${through(falls ? [before, '#b7b6c1', '#6f788c', first] : [before, first])};--rest:${through([first, last])};--last:${last}">
            <i class="ground" aria-hidden="true"></i>
            <div class="air" aria-hidden="true">${hour !== 'night' && html`<div class="pane">${hour === 'day' ? view(site, 'summer', k % 2 ? [-760, 0, 2640] : [-120, 0, 2640], { sizes: '165vw' }) : view(site, 'evening', [-60, 0, 2900], { sizes: '180vw' })}</div>`}${falls && view(site, 'summer', [-120, 0, 2500], { cls: 'deck', sizes: '156vw' })}${hour === 'evening' && falls && view(site, 'evening', [-60, 0, 1760], { cls: 'dusk', sizes: '110vw' })}${ends && hour === 'night' && html`${view(site, 'winter-sky', [-60, 0, 1720], { cls: 'field', sizes: '108vw' })}<i class="shine"></i><i class="set-down">${star(0, 0, 'calc(72 * var(--wide))', { alive: 1 })}</i>`}</div>
            ${falls && html`<i class="night-falls" data-menu data-falls="${before} 0%,#c6cdd8 26%,#8693a6 42%,${under} 58%,${under} 100%"></i>`}
            <h2>${esc(t.name)}</h2>
            <ol class="prints">${t.list.map((r, k) => { const [s, j] = shapes[k], lies = s !== 'third', summary = summaryOf(r); return html`<li class="is-${s}" style="--i:${j}">${cover(site, r, { shape: lies ? s : '', eager: i++ < 2, sizes: lies ? '100vw' : '(max-width: 699px) 150vw, (max-width: 1100px) 90vw, 58vw' })}${summary && html`<p>${r.branch && html`<b>${esc(r.short)}</b> `}${line(summary)}</p>`}</li>`; })}</ol>
            ${ends && hour === 'night' && site.pictures.visitor && picture(site, 'visitor', { cls: 'visitor', sizes: '120px', alt: 'Astesia, small, stands in the snow before the last cover' })}
          </section>`; })}
      </main>
      ${end(site, { path: '/repos/', from: HOURS[hours.at(-1)][1], hers: ['summer', 'evening', 'winter-sky', 'visitor', ...inOrder(site.repos).filter(r => !r.here).map(r => coverOf(r).her?.[0])] })}`
  });
}
