/* The front page: the ring with today's sky, the tree that lights up with the cover in front, the stars behind the dome, and
   the light in the menu that says how far one has come. What moves with the scrolling is in home.css. */
import { $, $$, clamp, clock, mod, setText } from './draw.js';
import { fresh } from './github.js';
import { longDate, newest, rowsOf, tree } from './lists.js';
import { markPath } from './mark.js';
import { SIZE, longitude, sky } from './ring.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)'), DAY = 864e5, YEAR = 365.2422,
  first = $('.first'), glide = t => 1 - (1 - t) ** 3;
function play(ms, step) {
  if (calm.matches) return void step(1);
  const from = performance.now();
  requestAnimationFrame(function next(now) {
    const t = clamp((now - from) / ms, 0, 1);
    step(t);
    if (t < 1) requestAnimationFrame(next);
  });
}

// ---------- on arrival the three open ends of the name run out: to the left, to the right, and down
const name = $('.name path');
play(900, t => name.setAttribute('d', markPath(.6, -8 * glide(t), 36 + 10 * glide(t), 18 + 172 * glide(t))));

/* ---------- the ring. It shows the sky of this minute. Drag the Sun and time goes with it, once round is a year. On the way
   down the page the stars wander on for a few months, but the words keep to the day */
const sun = $('.sun'), today = $('.today'), scene = $('.scene');
let own = 0, down = 0, arrive = -46, shown;
// how many days the stars have wandered on after so much scrolling
const wander = y => calm.matches ? 0 : Math.max(0, y / first.offsetHeight - .04) * 150,
  // what stands there already is left alone, or a link in it would lose the focus
  put = (e, text) => { if (e.put !== text) e.innerHTML = e.put = text; };
function show() {
  const off = own + down + arrive, day = own + arrive, now = Date.now(), ms = now + day * DAY, s = sky(now + off * DAY), t = day === off ? s : sky(ms), told = $('.told', first);
  put($('.near', first), s.near);
  put($('.far', first), s.far);
  $('.moon path', told).setAttribute('d', t.moon);
  setText($('time', told), Math.abs(day) < .5 ? clock(ms).hm : clock(ms).day);
  $('.hour', told).hidden = $('.how', told).hidden = !!own;
  put($('.where', told), own ? `${longDate(ms)}<br>${t.words}` : t.words);
  today.hidden = !own;
  for (const e of [sun, scene]) {
    e.style.setProperty(e === sun ? '--x' : '--sx', s.sun.x);
    e.style.setProperty(e === sun ? '--y' : '--sy', s.sun.y);
  }
  sun.classList.toggle('is-far', !s.sun.front);
  sun.setAttribute('aria-valuenow', Math.round(own));
  sun.setAttribute('aria-valuetext', longDate(Date.now() + own * DAY));
  shown = off;
}
play(1300, t => { arrive = -46 * (1 - glide(t)); show(); });
const hour = $('.now time');
setText(hour, clock().hm);
setInterval(() => {
  if (document.hidden) return;
  if (scrollY < innerHeight && !arrive) show();
  setText(hour, clock().hm);
}, 10000);
addEventListener('scroll', () => {
  if (scrollY > first.offsetHeight) return;
  down = wander(scrollY);
  if (Math.abs(own + down + arrive - shown) > .3 || !down && shown !== own) show();
}, { passive: true });
{
  let grip = null;
  const at = e => {
    const box = scene.getBoundingClientRect(), u = $('.globe').offsetWidth / SIZE;
    return longitude((e.clientX - box.left) / u, (e.clientY - box.top - scene.clientTop) / u);
  };
  sun.addEventListener('pointerdown', e => {
    sun.setPointerCapture(e.pointerId);
    grip = at(e);
    e.preventDefault();
    sun.classList.add('is-by-hand');
    sun.focus({ preventScroll: true });
  });
  sun.addEventListener('pointermove', e => {
    if (grip == null) return;
    const now = at(e), by = mod(now - grip + 180, 360) - 180;
    grip = now;
    own += by / 360 * YEAR;
    show();
  });
  for (const t of ['pointerup', 'pointercancel']) sun.addEventListener(t, () => { grip = null; });
  sun.addEventListener('keydown', e => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[e.key];
    if (by) own += by; else if (e.key === 'Home') own = 0; else return;
    sun.classList.remove('is-by-hand');
    e.preventDefault();
    show();
  });
  today.onclick = () => {
    const from = own;
    play(Math.min(900, 300 + Math.abs(from) * 3), t => { own = from * (1 - glide(t)); show(); });
    sun.focus({ preventScroll: true });
  };
}

/* ---------- the repos: whatever cover stands in front lights up the way to its name in the tree. Pointing at a name does the
   same, for as long as one points at it, and its cover comes to the front */
const list = JSON.parse($('#repos-data').textContent), wood = $('.tree'), row = $('.row'), part = $('.repos');
let front = '', held = '';
const path = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
path.setAttribute('class', 'path');
path.setAttribute('aria-hidden', 'true');
path.innerHTML = '<path pathLength="1"/>';
// from the top of the stem down to the term, over on the slope, down again, and over to the name. A term that is one line is its own name
function way(term, leaf) {
  const box = wood.getBoundingClientRect(), mid = e => { const b = e.getBoundingClientRect(); return b.top + b.height / 2 - box.top; }, a = mid(term), b = mid(leaf);
  const x = parseFloat(getComputedStyle(wood).getPropertyValue('--x0')) - 21;
  return `M${21 + x} ${-wood.offsetTop}V${a - 29.3}L${43 + x} ${a}H${50 + x}${term.contains(leaf) ? 'h7' : `V${b - 16}L${66 + x} ${b}H${74 + x}`}`;
}
function point() {
  const id = held || front;
  let leaf;
  for (const a of $$('[data-show]', wood)) if (a.classList.toggle('is-on', !!id && a.dataset.show.split(' ').includes(id))) leaf = a;
  part.style.setProperty('--lit', list.looks[id] || '#ff4410');
  if (path.parentNode !== wood) wood.append(path);
  path.firstChild.setAttribute('d', leaf ? way(leaf.closest('h3') || $('h3', leaf.closest('ul').parentNode), leaf) : '');
}
const covers = $$('.row .cover');
// how far a name that one points at has moved the row by now, on top of what the scrolling does
const pushed = () => row.getBoundingClientRect().left - row.offsetParent.getBoundingClientRect().left - row.offsetLeft - gone();
const gone = () => new DOMMatrix(getComputedStyle(row).transform).m41;
function bring() {
  const c = covers.find(c => c.dataset.of === held), at = c && c.getBoundingClientRect().left - row.getBoundingClientRect().left;
  // where nothing moves by scrolling the row is one that one pushes along
  if (getComputedStyle(row).overflowX !== 'visible') return void (c && row.scrollBy({ left: at, behavior: calm.matches ? 'instant' : 'smooth' }));
  const end = innerWidth - row.offsetParent.getBoundingClientRect().left - row.offsetLeft - row.offsetWidth;
  row.style.translate = c ? `${Math.max(-at, Math.min(0, end)) - gone()}px` : '';
}
function hold(id) {
  if (id === held) return;
  held = id;
  point();
  wear();
  bring();
}
function pass() {
  // the one whose middle is nearest to where the first one stood
  const box = part.getBoundingClientRect();
  if (box.bottom < 0 || box.top > innerHeight) return;
  const at = row.offsetParent.getBoundingClientRect().left + row.offsetLeft + covers[0].offsetWidth * .76 + pushed();
  let best = 1e9, id = front;
  for (const c of covers) {
    const b = c.getBoundingClientRect(), far = b.left > at ? b.left - at : b.right < at ? at - b.right : 0;
    if (far < best - 1) { best = far; id = c.dataset.of; }
  }
  if (id !== front) { front = id; wear(); if (!held) point(); }
  if (held && row.style.translate) bring();
}
const wear = () => { for (const c of covers) c.classList.toggle('is-front', c.dataset.of === (held || front)); };
front = covers[0]?.dataset.of || '';
wear();
point();
row.addEventListener('scroll', pass, { passive: true });
const shows = e => (e.target.closest?.('[data-show]')?.dataset.show || '').split(' ')[0];
wood.addEventListener('pointerover', e => e.pointerType !== 'touch' && hold(shows(e)));
wood.addEventListener('pointerleave', () => hold(''));
wood.addEventListener('focusin', e => hold(shows(e)));
wood.addEventListener('focusout', () => hold(''));
// GitHub may know something newer than the last build
fresh(list.rules).then(repos => {
  if (!repos || repos.every(r => list.pushed.some(([n, p]) => n === r.name && p === r.pushed)) && repos.length === list.pushed.length) return;
  $('.latest', first).innerHTML = newest(repos);
  wood.innerHTML = tree(repos, list.next, () => '');
  part.style.setProperty('--rows', rowsOf(repos, list.next));
  point();
});

/* ---------- how far one has come: the light in the menu stands under the place whose upper edge has passed the middle of the
   window, and the menu takes on the colours of the one that has reached the upper edge. The door has done so when it is open (.is-open) */
const top = $('#top'), links = new Map($$('nav > a', top).map(a => [a.getAttribute('href').replace(/\//g, ''), a])), word = $('.menu span', top),
  DAYS = [['', '#e6e4eb'], ['now', '#a9b4c8'], ['repos', '#bcc1cc'], ['atlas', '#0b0d12', 1], ['sky', '#1c2330', 1], ['writing', '#171d28', 1], ['astesia', '#0b111b', 1], ['astesia', '#253245', 1, '.tip']]
    .map(([id, ground, dark, part]) => ({ id, ground, dark, e: part ? $(part) : id ? document.getElementById(id) : first })).filter(d => d.e),
  opened = $('.worlds .is-open');
let here = null, above = null;
function come() {
  const mid = innerHeight * .45;
  let now = DAYS[0], up = DAYS[0];
  for (const d of DAYS) { const y = d.e.getBoundingClientRect().top; if (y <= mid) now = d; if ((d.id === 'atlas' ? opened.getBoundingClientRect().top - innerHeight * .26 : y) <= 64) up = d; }
  pass();
  if (up !== above) {
    above = up;
    top.classList.toggle('is-dark', !!up.dark);
    top.style.setProperty('--ground', up.ground);
  }
  if (now === here) return;
  here = now;
  for (const [id, a] of links) id === now.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  setText(word, links.get(now.id)?.textContent || 'Menu');
}
// what follows the scrolling has its new place only once the picture is drawn, so one looks then
let due = 0;
addEventListener('scroll', () => { due ||= requestAnimationFrame(() => { due = 0; come(); }); }, { passive: true });
addEventListener('resize', () => { come(); point(); });
come();

// a link in a part that is not on yet: the page goes to where it is
$('.worlds').addEventListener('focusin', e => {
  const layer = e.target.closest('.layer'), at = layer?.classList.contains('atlas') ? '#atlas' : '#sky';
  if (!layer || getComputedStyle(layer).position !== 'absolute') return;
  const y = $(at).getBoundingClientRect().top + scrollY + 92;
  if (Math.abs(scrollY - y) > innerHeight * .5) scrollTo({ top: y, behavior: 'instant' });
});

// the lights on the horizon come out when the morning comes into view
const morning = $('.now');
new IntersectionObserver((all, see) => { if (all.some(a => a.isIntersecting)) { morning.classList.add('is-in'); see.disconnect(); } }, { threshold: .35 }).observe(morning);
// the Dipper is drawn when the red line has come down to it
const foot = $('.dawn');
new IntersectionObserver((all, see) => { if (all.some(a => a.isIntersecting)) { foot.classList.add('is-in'); see.disconnect(); } }, { rootMargin: '99999px 0px -15% 0px' }).observe($('.tip'));
// the pictures on the covers move only while they can be seen
const live = new IntersectionObserver(all => { for (const a of all) a.target.classList.toggle('is-live', a.isIntersecting); });
for (const e of $$('.art')) live.observe(e);
const glow = $('.aurora'), lake = $('.lake'), texts = $('.posts ol');
if (glow) import('./aurora.js').then(m => m.aurora(glow, () => ({ shore: lake.offsetTop + lake.offsetHeight * 130 / 620, top: texts.offsetTop, right: texts.offsetLeft + texts.offsetWidth })));
// the light of the Pole Star falls through the motto. Where the red line passes behind the letters it makes room for them
const motto = $('.motto'), plumb = $('.plumb');
new IntersectionObserver((all, see) => {
  if (!all.some(a => a.isIntersecting)) return;
  see.disconnect();
  import('./shafts.js').then(m => m.shafts($('.shafts'), $('.pole'), $$('.title', motto)));
}, { rootMargin: '1400px' }).observe(motto);
new ResizeObserver(() => {
  const from = plumb.getBoundingClientRect(), gaps = $$('.title', motto).map(e => e.getBoundingClientRect()).filter(b => b.left < from.left && b.right > from.left).map(b => [b.top - from.top - 13, b.bottom - from.top + 13]);
  plumb.style.setProperty('--gaps', `linear-gradient(#000 0,${gaps.map(([a, b]) => `#000 ${a}px,#0000 ${a}px,#0000 ${b}px,#000 ${b}px`).concat('#000 100%')})`);
}).observe(motto);
// the stars behind the dome are the real ones of this minute
const look = $('[data-heaven]');
new IntersectionObserver((all, see) => {
  if (!all.some(a => a.isIntersecting)) return;
  see.disconnect();
  import('./heaven.js').then(m => m.heaven(look));
}, { rootMargin: '900px' }).observe($('.worlds'));
