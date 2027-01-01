/* The lists of repos on the front page, as HTML: the newest three, and the tree. The builder writes them into the page,
   and home.js writes them anew when GitHub knows something newer. */
import { clock } from './draw.js';
import { called } from './repos.js';

const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const LONG = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' };
export const longDay = ms => { const c = clock(ms), [d, m] = c.day.split(' '); return `${d} ${LONG[m] || m}`; };
export const longDate = ms => `${longDay(ms)} ${clock(ms).year}`;
// "Fall 26" -> "Fall 2026"
export const longTerm = t => t.replace(/ (\d\d)$/, ' 20$1');
// a phone has room for "26 Dec" only
const split = day => day.replace(/^(\d+ \S{3})(\S+)$/, '$1<i>$2</i>');
const wordsOf = r => ({ name: called(r), code: r.branch ? r.short : '' });
const href = r => r.page || r.url;

export function newest(repos, n = 3) {
  let before = '';
  return repos.filter(r => !r.here).slice(0, n).map(r => {
    const ms = Date.parse(r.pushed), day = longDay(ms), same = day === before, { name, code } = wordsOf(r);
    before = day;
    return `<li><a href="${esc(href(r))}"><time datetime="${esc(r.pushed)}"${same ? ' class="is-same"' : ''}>${split(day)}</time><b>${esc(name)}</b><span>${esc(code)}</span></a></li>`;
  }).join('');
}

/* The stem carries the terms, every term carries its repos. A repo that is no course stands under what it is about */
export function branches(repos) {
  const all = new Map();
  for (const r of repos.filter(r => !r.here)) {
    const name = r.branch ? longTerm(r.branch) : r.group;
    if (!all.has(name)) all.set(name, { name, age: r.age, list: [] });
    all.get(name).list.push(r);
  }
  return [...all.values()].sort((a, b) => b.age - a.age);
}
// the repos as they stand there, from top to bottom
export const inOrder = repos => branches(repos).flatMap(b => b.list);
// where a term stands on the wall
export const idOf = name => name.toLowerCase().replace(/\s+/g, '-');
/* The tree on the front page has room for so many rows (a repo takes one, a term HEAD of them, as .tree in site/css/home.css has it).
   The newest term is always written out, and the earlier ones as long as they fit. From then on a term is one line that leads to
   its place on the wall */
const ROOM = 16, HEAD = 1.16;
function fold(repos, next) {
  const all = branches(repos);
  let rows = HEAD * (all.length + (next ? 1 : 0)), open = true;
  const parts = all.map((b, i) => {
    open &&= !i || rows + b.list.length <= ROOM;
    if (open) rows += b.list.length;
    return { ...b, open };
  });
  return { parts, rows };
}
export const rowsOf = (repos, next) => +fold(repos, next).rows.toFixed(2);
const shut = b => `<li><h3><a href="/repos/#${esc(idOf(b.name))}" data-show="${esc(b.list.map(r => r.name).join(' '))}">${esc(b.name)} <span>${b.list.length} repo${b.list.length === 1 ? '' : 's'}</span></a></h3></li>`;
// look(r): the small picture for the row of a repo, as HTML. Only phones show it
export const tree = (repos, next, look) => `<ul>${fold(repos, next).parts.map(b => !b.open ? shut(b) : `<li><h3>${esc(b.name)}</h3><ul>${b.list.map(r => {
  const { name, code } = wordsOf(r);
  return `<li><a href="${esc(href(r))}" data-show="${esc(r.name)}"><b>${esc(name)}</b><span>${esc(code)}</span>${look(r)}</a></li>`;
}).join('')}</ul></li>`).join('')}</ul>${next ? `<p class="open">${esc(next)}</p>` : ''}`;
