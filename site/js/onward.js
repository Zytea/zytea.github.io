/* One page leads into the next. When the foot of a repo, a model or a text comes near, the page that follows is fetched and
   stands below it as if one had gone there: with its cover, its text, its own end and its own foot. Between any
   two of them stands who painted what, and the last one ends with the whole foot. Which page follows is said in the head: <link rel="next" href="…">.

   The address and the title are always those of the page that one is reading. Whoever wants less motion or saves data gets
   nothing by itself and takes the link "Next", which is there for everybody.

   Every script of such a page has a begin(root). It calls that for its own page, and here it is called for each one that
   follows. Whatever is new on these pages needs nothing else. */
import { $, $$, make, put, take } from './draw.js';

const follows = doc => $('link[rel=next]', doc)?.getAttribute('href') || '',
  scripts = doc => $$('script[type=module][src]', doc).map(s => s.getAttribute('src')),
  styles = doc => $$('link[rel=stylesheet]', doc).map(l => l.getAttribute('href')),
  // the colours of a page stand on its first element
  look = doc => ({ style: doc.documentElement.getAttribute('style')?.replace(/--bar:[^;]*;?/, '') || '', dark: doc.documentElement.classList.contains('is-dark') }),
  pages = [{ path: location.pathname, title: document.title, parts: [$('main'), $('.end')], top: () => -scrollY, ...look(document) }];
let next = follows(document), here = pages[0], foot = $('.end'), last = foot, near = false, bar = false;

/* A name that is taken already gets that of its page in front, and whatever points to it goes along: the links, and the pieces
   of a drawing. In the address stands the one that it has on its own page */
const POINTS = ['href', 'fill', 'stroke', 'mask', 'clip-path', 'filter'];
function rename(root, path) {
  const now = {};
  for (const e of $$('[id]', root)) if (document.getElementById(e.id)) now[e.id] = e.id = `${path.split('/').at(-2)}-${e.id}`;
  for (const e of $$('svg *', root)) for (const k of POINTS) {
    const [, to] = /^(?:url\()?#([^)]+)\)?$/.exec(e.getAttribute(k) || '') || [];
    if (to && Object.hasOwn(now, to)) e.setAttribute(k, e.getAttribute(k).replace(to, now[to]));
  }
  for (const a of $$('a[href^="#"]', root)) {
    const was = a.hash, to = decodeURIComponent(was.slice(1));
    if (!Object.hasOwn(now, to)) continue;
    a.hash = now[to];
    a.addEventListener('click', () => setTimeout(() => { if (location.hash === a.hash) history.replaceState(history.state, '', path + was); }));
  }
}

async function go() {
  // a page that grows would carry off whoever holds the scroll bar
  if (!next || !near || bar) return;
  const path = next;
  next = '';
  const answer = await fetch(path, { cache: 'no-cache' }).catch(() => null);
  // without a connection it is tried again when the foot comes near the next time
  if (!answer) { next = path; return; }
  if (!answer.ok) return;
  const doc = new DOMParser().parseFromString(await answer.text(), 'text/html'), all = scripts(doc), have = styles(document);
  // the site has changed since this page was opened: what is new would not fit to the files that are here
  if (all[0] !== scripts(document)[0] || styles(doc)[0] !== have[0]) return;
  // and somebody may have taken hold of the bar while it was on its way
  if (bar) { next = path; return; }
  await Promise.all(styles(doc).filter(f => !have.includes(f)).map(f => new Promise(done => {
    const link = Object.assign(make('link'), { rel: 'stylesheet', href: f, onload: done, onerror: done });
    document.head.append(link);
  })));
  const root = make('section', 'onward'), end = $('.end', doc), both = make('div'), [title] = doc.title.split(' · '), own = look(doc);
  root.setAttribute('aria-label', title);
  const main = $('main', doc);
  root.classList.add(...main.classList);
  root.append(...main.children);
  root.style.cssText = `${own.style};${main.getAttribute('style') || ''}`;
  // the end of a page has an ink of its own, so it gets the colours of its page from outside, as on a page that one has opened
  both.style.cssText = `${own.style};display:contents`;
  for (const e of [root, both]) e.classList.toggle('is-dark', own.dark);
  // below the hull of the station the hour changes slowly into the colours of the page (base.css)
  if (foot.matches('.to-module')) { root.classList.add('is-after'); root.style.setProperty('--before', foot.style.getPropertyValue('--to')); }
  rename(root, path);
  both.append(root, end);
  // between two pages that stand together there is no need for the ways to everywhere else (as long as nobody sees them go)
  if (foot.getBoundingClientRect().top > innerHeight) foot.classList.add('is-between');
  last.after(both);
  last = both;
  pages.push({ path, title: doc.title, parts: [root, end], top: () => root.getBoundingClientRect().top, ...own });
  next = follows(doc);
  sees.unobserve(foot);
  foot = end;
  sees.observe(foot);
  for (const file of all) (await import(file)).begin?.(root);
}
const on = () => go().catch(e => console.warn('The next page did not come:', e));

const sees = new IntersectionObserver(list => { near = list.at(-1).isIntersecting; on(); }, { rootMargin: '0px 0px 1000px 0px' });

// ---------- which of them one is reading
function turn() {
  const now = pages.findLast(p => p.top() < innerHeight / 2) || pages[0];
  if (now === here) return;
  here = now;
  document.title = here.title;
  history.replaceState(history.state, '', here.path);
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  sees.observe(foot);
  addEventListener('scroll', turn, { passive: true });
  addEventListener('mousedown', e => { bar = e.clientX >= document.documentElement.clientWidth; });
  addEventListener('pointermove', e => { if (bar && !e.buttons) { bar = false; on(); } }, { passive: true });
  // a page that is loaded again ends sooner than this one, so its own height is kept for it (page.js goes there)
  addEventListener('pagehide', () => { if (here !== pages[0]) put(`at ${here.path}`, Math.round(-here.top())); });
  addEventListener('pageshow', e => { if (e.persisted) take(`at ${here.path}`); });
  // on paper stands the one that one is reading
  addEventListener('beforeprint', () => { for (const p of pages) for (const e of p.parts) e.classList.toggle('is-off', p !== here); });
}
