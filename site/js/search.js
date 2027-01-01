/* The search: a sheet that comes down from the top. It knows all that is written here, part by part, and it finds the
   beginnings of words. What it knows is in search.json (tools/machines.mjs), which comes when somebody reaches for it. */
import { $, $$ } from './draw.js';

const MOST = 8, FIRST = 6;                                           // how many it shows, and how many before anything is typed
// without accents and capitals. Every letter stays one letter, so that a place in one text is a place in the other
const plain = text => text.normalize('NFC').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const safe = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const HAN = /\p{Script=Han}/u, LETTER = /[\p{L}\p{N}]/u;

// where a word begins in a text, or -1. Chinese has no gaps between its words
function at(text, word) {
  for (let i = text.indexOf(word); i >= 0; i = text.indexOf(word, i + 1))
    if (!i || HAN.test(word) || !LETTER.test(text[i - 1])) return i;
  return -1;
}

let all = [], pictures = [], coming;
export const ready = () => coming ||= fetch('/search.json').then(r => r.json()).then(d => {
  pictures = d.posters;
  all = d.all.map(e => ({
    ...e, low: plain(e.name), other: plain(`${e.also || ''} ${e.kind}`),
    parts: (e.text || []).map(([id, text]) => ({ id, text, low: plain(text), head: id ? plain(text.split('. ')[0]) : '' }))
  }));
}).catch(() => { coming = null; });

/* How well an entry fits: every word has to be somewhere in it. A name counts more than what else it is called, that more
   than a heading, and that more than the text. What is small (1 or 3, see tools/machines.mjs) stands behind the pages */
function weigh(e, words, whole) {
  let sum = e.small > 1 ? 0 : e.low === whole ? 300 : e.low.startsWith(whole) ? 160 : 0;
  const held = e.parts.map(() => 0);
  for (const w of words) {
    let most = at(e.low, w) >= 0 ? 60 : at(e.other, w) >= 0 ? 34 : 0;
    e.parts.forEach((p, i) => {
      const n = p.head && at(p.head, w) >= 0 ? 24 : at(p.low, w) >= 0 ? 8 : 0;
      held[i] += n;
      most = Math.max(most, n);
    });
    if (!most) return null;
    sum += most;
  }
  // where all the words stand side by side is the better place
  if (words.length > 1) e.parts.forEach((p, i) => { if (held[i] && at(p.low, whole) >= 0) held[i] += 40; });
  const most = Math.max(...held, 0), best = most ? held.indexOf(most) : -1;
  return { e, sum: sum + (most > 40 ? 30 : 0) - (e.small || 0) * 14, part: e.parts[best], inName: words.every(w => at(e.low, w) >= 0) };
}
function find(text) {
  const words = plain(text).split(/[\s,.;:!?]+/).filter(Boolean);
  if (!words.length) return { words, found: all.filter(e => !e.small && e.show != null).slice(0, FIRST).map(e => ({ e })) };
  const found = all.map(e => weigh(e, words, words.join(' '))).filter(Boolean).sort((a, b) => b.sum - a.sum), seen = new Set();
  return { words, found: found.filter(({ e, part }) => {
    const to = e.to + (part?.id || '');
    return !seen.has(e.name + to) && seen.add(e.name + to);
  }).slice(0, MOST) };
}

// ---------- a line out of the text, with the words that were looked for
function quote({ low, text }, words) {
  const whole = at(low, words.join(' ')), first = whole >= 0 ? whole : Math.min(...words.map(w => at(low, w)).filter(i => i >= 0));
  let from = Math.max(0, first - 44), to = Math.min(text.length, from + 128);
  if (from) from = text.indexOf(' ', from) + 1;
  if (to < text.length) to = Math.max(first + 20, text.lastIndexOf(' ', to));
  const marks = [];
  for (const w of words)
    for (let i = from; i < to; i++)
      if (low.startsWith(w, i) && (!i || HAN.test(w) || !LETTER.test(text[i - 1]))) marks.push([i, i + w.length]);
  let out = from ? '… ' : '', pos = from;
  for (const [a, b] of marks.sort((p, q) => p[0] - q[0])) {
    if (a < pos) continue;
    out += `${safe(text.slice(pos, a))}<mark>${safe(text.slice(a, b))}</mark>`;
    pos = b;
  }
  return out + safe(text.slice(pos, to)) + (to < text.length ? ' …' : '');
}

// ---------- nothing found: which words that are known are spelled much like it
function far(a, b, most) { // how many letters are different, missing or swapped
  let before, row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    if (Math.min(...next) > most) return 99;
    [before, row] = [row, next];
  }
  return row.at(-1);
}
const named = (e, words) => words.every(w => at(`${e.low} ${e.other}`, w) >= 0);
// two: from how many letters on two of them may be wrong. names: only what a page is called counts, and no heading
function alike(words, two = 5, names = false) {
  const known = new Map();
  for (const e of all)
    for (const w of [e.low, e.other, ...names ? [] : e.parts.map(p => p.head)].join(' ').split(/[^\p{L}\p{N}]+/u))
      if (w.length > 2) known.set(w, (known.get(w) || 0) + 1);
  const lost = words.find(w => !all.some(e => names ? named(e, [w]) : weigh(e, [w], w)));
  if (!lost) return [];
  const most = lost.length < two ? 1 : 2;
  return [...known.keys()].map(w => [Math.min(far(lost, w, most), far(lost, w.slice(0, lost.length), most) + .5), w]).filter(([n]) => n <= most)
    .sort((a, b) => a[0] - b[0] || known.get(b[1]) - known.get(a[1])).slice(0, 3).map(([, w]) => words.map(q => q === lost ? w : q).join(' '));
}

/* The places that somebody may have meant, at most three, for the page that says that there is nothing at an address.
   parts: the words between the strokes of the address, a list for each part. The last part says the most, and a word that is
   not known may be a known one with a slip in it. Only names count, not what a text or a heading happens to say */
export async function guess(parts) {
  await ready();
  const found = new Map(), take = text => {
    const hits = find(text).found.filter(f => named(f.e, plain(text).split(' ')));
    for (const { e } of hits) if (found.size < 3 && !found.has(e.to)) found.set(e.to, e);
    return hits.length;
  };
  for (const words of parts.map(p => p.map(plain)).filter(p => p.length).reverse()) {
    if (take(words.join(' '))) continue;
    for (const w of words) if (w.length > 2 && !take(w) && w.length > 4) alike([w], 10, true).some(take);
  }
  return [...found.values()];
}

// ---------- the sheet
let box, input, list, side, results = [], on = 0, shown = null;
function build() {
  box = document.createElement('dialog');
  box.className = 'seek';
  box.setAttribute('aria-label', 'Search');
  box.innerHTML = `<div><form role="search"><input type="text" role="combobox" aria-expanded="true" aria-controls="found" aria-autocomplete="list" aria-label="Search" placeholder="Trees, Halley, Orion" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="go"><button type="button">Close</button></form><div><ul id="found" role="listbox" aria-label="What was found"></ul></div><div class="pic" aria-hidden="true"></div></div>`;
  document.body.append(box);
  // the covers of the repos are shown here too, and not every page has their colours
  const base = $('link[href*="/base.css"]')?.href;
  if (base && !$('link[href*="/cover.css"]')) document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href: base.replace('/base.css', '/cover.css') }));
  [input, list, side] = [$('input', box), $('ul', box), $('.pic', box)];
  input.oninput = look;
  $('form button', box).onclick = () => box.close();
  $('form', box).onsubmit = e => { e.preventDefault(); $$('a', list)[on]?.click(); };
  input.onkeydown = e => {
    const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (!by || !results.length) return;
    e.preventDefault();
    point((on + by + results.length) % results.length);
    $$('a', list)[on].scrollIntoView({ block: 'nearest' });
  };
  list.addEventListener('pointermove', e => {
    const i = $$('a', list).indexOf(e.target.closest('a'));
    if (i >= 0 && i !== on) point(i);
  });
  // a link closes the sheet, also one that leads to a place on the same page. So does the ground beside it
  box.addEventListener('click', e => {
    const other = e.target.closest('[data-try]');
    if (other) { input.value = other.textContent; look(); input.focus(); return; }
    if (e.target === box || e.target.closest('li a')) box.close();
  });
}
function point(n) {
  on = n;
  $$('a', list).forEach((a, i) => { a.classList.toggle('is-on', i === n); a.setAttribute('aria-selected', i === n); });
  if (results.length) input.setAttribute('aria-activedescendant', `found-${n}`); else input.removeAttribute('aria-activedescendant');
  const show = results[n]?.e.show ?? null;
  if (show === shown) return;
  shown = show;
  side.innerHTML = show == null ? '' : `<span class="shown">${pictures[show]}</span>`;
}
function look() {
  const { words, found } = find(input.value);
  results = found;
  list.innerHTML = found.map(({ e, part, inName }, i) => {
    const deep = part && !inName && words.some(w => at(part.low, w) >= 0), to = deep && part.id && !e.to.includes('#') ? `${e.to}#${part.id}` : e.to;
    return `<li role="presentation"><a href="${to}" role="option" id="found-${i}"><b>${safe(e.name)}</b><span>${safe(e.kind)}</span>${deep ? `<i>${quote(part, words)}</i>` : ''}</a></li>`;
  }).join('');
  if (!found.length && all.length) {
    const near = alike(words);
    list.innerHTML = `<li class="none" role="presentation">Nothing here says “${safe(input.value.trim())}”.${near.length ? ` Perhaps ${near.map(w => `<button type="button" data-try>${safe(w)}</button>`).join(' or ')}?` : ''}</li>`;
  }
  point(0);
}
export function search() {
  if (!box) build();
  if (box.open) return;
  box.showModal();
  input.select();
  look();
  ready().then(look);
}
