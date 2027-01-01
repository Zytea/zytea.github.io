/* On every page: the menu, what is laid down when it comes into view, and whatever else a page has of the live
   drawings, the wind in her hair, the search, a page that follows and a way for the Tab key. All but the first two come when they are
   needed. */
import { $, $$, take } from './draw.js';

// a link within the page takes one along the way, one from elsewhere leads straight to its place
const here = () => setTimeout(() => document.documentElement.classList.add('is-here'), 400);
if (document.readyState === 'complete') here(); else addEventListener('load', here);

/* ---------- the menu stays at the top of the window, in the colours of what it lies on (wear.js; the front page and the Atlas do
   that themselves). Where the signature stands large at the beginning of a page, the small one waits until that is gone */
const top = $('#top'), menu = $('.menu'), late = document.documentElement.matches('.at-home, .is-about') ? 260 : 20;
const fold = open => {
  top.classList.toggle('is-open', open);
  menu.setAttribute('aria-expanded', open);
};
const pass = () => top.classList.toggle('is-past', scrollY > Math.min(late, innerHeight * .4));
addEventListener('scroll', pass, { passive: true });
pass();
if (!document.documentElement.classList.contains('at-home') && !$('.chart')) import('./wear.js').then(m => m.wear());
menu.hidden = false;
// the menu stands before its button, so the way through it begins with the first link and ends when one goes on
menu.onclick = () => {
  const open = !top.classList.contains('is-open');
  fold(open);
  if (open) $('nav a', top).focus({ preventScroll: true });
};
top.addEventListener('click', e => { if (e.target.closest('nav a')) fold(false); });
top.addEventListener('focusout', e => { if (e.relatedTarget && !top.contains(e.relatedTarget)) fold(false); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && top.classList.contains('is-open')) { fold(false); menu.focus(); }
});

// ---------- what comes into view for the first time is laid down
const sees = new IntersectionObserver(all => {
  for (const { isIntersecting, target } of all)
    if (isIntersecting) { target.classList.add('is-in'); sees.unobserve(target); }
}, { rootMargin: '0px 0px -18% 0px' });
export function begin(root) {
  for (const e of $$('[data-in]', root)) sees.observe(e);
  if ($('[data-plate]', root)) import('./plates.js').then(m => m.plates(root));
}
begin(document);

// ---------- what not every page has
if ($('[data-wind]')) import('./wind.js').then(m => m.wind());

/* ---------- the page that follows (onward.js). One that was read below another one and is loaded again, or come back to, opens
   where one left it */
if ($('link[rel=next]')) import('./onward.js');
const at = take(`at ${location.pathname}`);
if (at && performance.getEntriesByType('navigation')[0]?.type !== 'navigate') {
  history.scrollRestoration = 'manual';
  scrollTo({ top: +at, behavior: 'instant' });
  addEventListener('load', () => setTimeout(() => { history.scrollRestoration = 'auto'; }));
}

// ---------- what one goes to with the Tab key comes into sight (reach.js)
addEventListener('focusin', e => { if (e.target.matches?.('main :focus-visible, .end :focus-visible')) import('./reach.js').then(m => m.reach(e.target)); });

// ---------- the search, by its button, by "/" and by Ctrl K
const find = $('.find'), seek = () => import('./search.js').then(m => m.search());
find.hidden = false;
find.onclick = seek;
find.onpointerenter = () => import('./search.js').then(m => m.ready());
addEventListener('keydown', e => {
  const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
  if (e.key === '/' && !typing && !e.ctrlKey && !e.metaKey && !e.altKey || e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    seek();
  }
});
