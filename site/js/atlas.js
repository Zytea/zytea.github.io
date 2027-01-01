/* The Atlas: which year one is in, what is counted there while one looks, when the three pictures are drawn that are too rich for lines (days.js), and the
   day that somebody puts on the chart. How the worlds follow each other is in atlas.css. */
import { $, $$ } from './draw.js';
import { BORN, light, said, span, turns, voyager, way } from './days-to-come.js';
import { slide } from './rail.js';
import { titleSvg, canWrite, fitting, inLetters } from './type.js';

const days = $$('.day'), rail = $('.years'), top = $('#top'), years = new Map($$('a', rail).map(a => [a.hash.slice(1), a])), end = $('.end'), born = $('.born');

/* ---------- what stands behind a place in the window. A world comes in through a mask, and the mask itself says how much of the world one sees at a place:
   so its shape is written down in atlas.css and nowhere else. The answer is a function of x and y, from 0 to 1 */
const cut = (text, by) => { let deep = 0; const out = ['']; for (const c of text) { deep += (c === '(') - (c === ')'); if (c === by && !deep) out.push(''); else out[out.length - 1] += c; } return out.map(t => t.trim()); },
  // calc(50% - 30px) of so many pixels
  size = (text, all) => [...text.matchAll(/([+-]?) ?(-?[\d.]+)(px|%)/g)].reduce((sum, [, sign, n, unit]) => sum + (sign === '-' ? -n : +n) * (unit === '%' ? all / 100 : 1), 0);
function through(e, late = 0) {
  const { visibility, maskImage } = getComputedStyle(e), box = e.getBoundingClientRect(), { left, width: w, height: h } = box;
  if (visibility === 'hidden') return () => 0;
  if (maskImage === 'none') return (x, y) => +(y >= box.top + late && y <= box.bottom + late);
  const [shape, from, to] = cut(maskImage.slice(maskImage.indexOf('(') + 1, -1), ','), [a, b] = [from, to].map(t => parseFloat(t.split(' ').at(-1)) / 100), opens = from.startsWith('rgba');
  let at;
  if (shape.endsWith('deg')) {
    const turn = parseFloat(shape) * Math.PI / 180, [s, c] = [Math.sin(turn), Math.cos(turn)], long = Math.abs(w * s) + Math.abs(h * c);
    at = (x, y) => ((x - w / 2) * s - (y - h / 2) * c) / long + .5;
  } else {
    const [mx, my] = cut(shape.split(' at ')[1], ' ').map((t, i) => size(t, i ? h : w)), long = Math.hypot(Math.max(mx, w - mx), Math.max(my, h - my));
    at = (x, y) => Math.hypot(x - mx, y - my) / long;
  }
  return (x, y) => { const t = Math.min(1, Math.max(0, (at(x - left, y - box.top) - a) / (b - a))); return opens ? t : 1 - t; };
}

/* ---------- where one is, and in which ink the menu and every mark of the stem are written: white or dark, for each by how bright it is behind it. That is told by
   the grounds of the worlds that stand there, each as much as one sees of it. DARK: how bright a dark ground is, EVEN: where both inks are read equally well */
let here = null, gone = false, inks = [];
const upright = matchMedia('(max-aspect-ratio: 5/4)'), DARK = 34, EVEN = 124,
  // the browser gives a colour back as #a3b1c4 or as rgb(163, 177, 196)
  bright = (e, which) => { const c = getComputedStyle(e).getPropertyValue(which), [r, g, b] = c.includes('(') ? c.match(/[\d.]+/g) : c.match(/[\da-f]{2}/gi).map(n => parseInt(n, 16)); return .3 * r + .59 * g + .11 * b; },
  // a bright sky is brighter below than above
  sky = e => { const [a, b] = [bright(e, '--ground'), bright(e, '--b')]; return y => a + (b - a) * Math.min(1, y / innerHeight / .6); };
// where the marks stand in the window. That changes only with its size
const measure = () => { inks = $$('li', rail).map(e => { const { left, top, width, height } = $('a', e).getBoundingClientRect(); return { e, x: left + width / 2, y: top + height / 2 }; }); };
function come() {
  const high = innerHeight, tall = days[1].offsetHeight > high * 1.5,
    // where the worlds stand below each other, the upper part of each has the colour in which the one above it ends
    seen = days.filter(d => { const { top, bottom } = d.getBoundingClientRect(); return top < high && bottom > 0; }).map(d => {
      const day = $('.is-day', d), frame = $('.frame', d).getBoundingClientRect(), tells = $('.tells', d), [wide, poster = wide] = d.dataset.land?.split(',') ?? [],
        // from here on a bright world is dark: where its ground begins, or upright the shade under its words
        land = day && upright.matches ? tells.getBoundingClientRect().top + parseFloat(getComputedStyle(tells, '::before').top) + 44
          : wide ? frame.top + frame.height * (upright.matches ? poster : wide) / 860 : Infinity;
      return { d, day, land, cover: through($('.hold', d), tall ? 0 : 40), light: day && through(day), sky: d.classList.contains('is-dark') ? () => DARK : sky(d), high: day && sky(day) };
    }),
    behind = (x, y) => seen.findLast(w => w.cover(x, y) >= .5) ?? seen[0],
    level = (w, x, y) => y > w.land ? DARK : w.day ? w.sky(y) + (w.high(y) - w.sky(y)) * w.light(x, y) : w.sky(y),
    isDark = (x, y) => seen.reduce((sum, w, i) => sum + (level(w, x, y) - sum) * (i ? w.cover(x, y) : 1), DARK) < EVEN;
  rail.classList.toggle('is-over', end.getBoundingClientRect().top < high * .55);
  // the end of the page begins in the colour of the last world and ends in that of the next page
  const over = end.getBoundingClientRect().top + (innerWidth > 859 ? innerWidth * .19 : 280) <= 44;
  if (seen.length) {
    for (const { e, x, y } of inks) e.classList.toggle('is-dark', isDark(x, y));
    // the menu lies on the ground of one world, and its ink goes with that. Where the worlds stand below each other, the land of one may pass under it
    const x = innerWidth * .6, w = behind(x, 26), dark = level(w, x, 26) < EVEN, look = getComputedStyle(over ? end : w.day && !dark ? w.day : w.d);
    top.classList.toggle('is-dark', dark);
    top.classList.toggle('is-bright', !dark);
    top.style.setProperty('--ground', look.getPropertyValue(!over && w.land < 26 ? '--d' : '--ground'));
    dark ? top.style.removeProperty('--ink') : top.style.setProperty('--ink', look.getPropertyValue('--ink'));
  }
  const now = seen.length ? behind(innerWidth / 2, high * (tall ? .5 : .4)).d : here;
  if (now === here && over === gone) return;
  here = now;
  gone = over;
  yours();
  for (const [id, a] of years) id === now.dataset.day ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  for (const d of days) d.classList.toggle('is-live', d === now);
  count();
}
// while somebody says when they were born, the stem tells the ages instead of the names
function yours() { rail.classList.toggle('is-yours', here === days[0] && born.contains(document.activeElement)); }
// one frame later than the page has moved: only then do the masks know it
let due = 0;
const soon = () => { due ||= requestAnimationFrame(() => requestAnimationFrame(() => { due = 0; come(); })); };
addEventListener('scroll', soon, { passive: true });
addEventListener('resize', () => { measure(); soon(); });

// ---------- what is counted: only in the world that one looks at
const clock = $('.at-tonight .year'), ages = $$('.age[data-year]'), told = new Map($$('[data-live]').map(e => [e.closest('.day'), e]));
let shown = '';
function count() {
  if (document.hidden) return;
  const e = told.get(here), ms = Date.now();
  if (e) {
    const { live, at, sent, far } = e.dataset, text = said({ live, at, sent, far }, ms);
    if (e.put !== text) e.innerHTML = e.put = text;
  }
  if (here === days[0]) {
    const now = span(light(voyager(ms)));
    if (now !== shown) clock.innerHTML = titleSvg(shown = now, { weight: .5 });
  }
}
setInterval(count, 250);
// and how far the music has come by today, and the song
for (const [day, e] of told) if (e.dataset.sent) day.style.setProperty('--part', way(e.dataset).toFixed(4));
measure();
come();
slide($('ol', rail), [...years.values()]);
// a light that is still on begins anew
const glint = list => { for (const e of [...ages, ...years.values()]) e.classList.remove('glints'); void rail.offsetWidth; for (const e of list) e.classList.add('glints'); };

/* ---------- the Earth, the comet and the turning stars are drawn when they come near, or as soon as somebody presses the link to their day. After the window
   has changed, once more */
const drawn = $$('[data-draws]'), draw = async e => {
  const m = await import('./days.js');
  e.wide = e.offsetWidth;
  // it is not seen while it is made, and then comes softly
  e.style.visibility = 'hidden';
  if (!await m[e.dataset.draws](e)) return;
  e.style.visibility = '';
  e.animate([{ opacity: 0, offset: 0 }], { duration: 700, easing: 'ease-out' });
};
const begin = d => { near.unobserve(d); for (const e of $$('[data-draws]', d)) if (!e.wide) draw(e); },
  near = new IntersectionObserver(all => { for (const { isIntersecting, target } of all) if (isIntersecting) begin(target); }, { rootMargin: '1200px' });
for (const d of new Set(drawn.map(e => e.closest('.day')))) near.observe(d);
rail.addEventListener('click', e => { const a = e.target.closest('a'); if (a) begin($(a.hash).closest('.day')); });
let wait = 0;
addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { for (const e of drawn) if (e.wide && Math.abs(e.offsetWidth - e.wide) > 60) draw(e); }, 400); });

// ---------- a link in a world that is not in the window yet: the page goes there
$('.chart').addEventListener('focusin', e => {
  const day = e.target.closest('.day');
  if (!day || day === here) return;
  const y = $('.at', day).getBoundingClientRect().top + scrollY;
  if (Math.abs(scrollY - y) > innerHeight * .4) scrollTo({ top: y, behavior: 'instant' });
});

/* ---------- a day of one's own, in the letters of the signature. The last mark of the stem says it too, in every world. It is kept in this browser and nowhere else */
const own = $('.own'), mine = $('.mine'), KEY = 'my day', word = $('input', own), open = years.get('open'), someday = $('b', open).textContent, name = open.ariaLabel,
  keep = text => { try { text ? localStorage.setItem(KEY, text) : localStorage.removeItem(KEY); } catch {} };
function write(text) {
  const t = text.trim(), T = inLetters(t);
  // broken into lines so that the letters get as large as they can
  mine.innerHTML = t && canWrite(t) ? titleSvg(T, { weight: .56, most: fitting(T, 480, 112, 12).most }) : '';
  mine.firstChild?.setAttribute('preserveAspectRatio', 'xMinYMid');
  if (t && !mine.firstChild) mine.append(Object.assign(document.createElement('b'), { className: 'set', textContent: t }));
  open.classList.toggle('is-own', !!t);
  $('b', open).textContent = t || someday;
  open.ariaLabel = t ? `${someday}: ${t}` : name;
}
own.hidden = false;

/* ---------- how old one will be on each of these days. In the first world one says when one was born: then all the lines follow, the stem tells
   the ages for as long as one is at it, and the nearest line glints once, as soon as one is there */
const since = $('input', born), answer = $('output', born), asks = answer.textContent, marks = $$('[data-turns]'), last = ages.at(-1).dataset.year,
  isYear = y => +y > 1899 && +y < 2101;
function tell(changed) {
  const y = +since.value, known = isYear(y), now = new Date().getFullYear(), n = year => year - y, sure = year => known && n(year) > 0 && n(year) <= 110;
  for (const e of ages) e.innerHTML = known ? turns(+e.dataset.year, y, { about: 'about' in e.dataset }) : '';
  for (const e of marks) e.textContent = sure(e.dataset.turns) ? `you turn ${n(e.dataset.turns)}` : '';
  if (!changed) return;
  const from = days.indexOf(here), next = ages.find(e => days.indexOf(e.closest('.day')) >= from && +e.dataset.year >= now), to = next?.dataset.year;
  answer.textContent = sure(to) && sure(last) && to !== last ? `You turn ${n(to)} in ${to}, and ${n(last)} in ${last}.` : asks;
  glint(next && sure(to) ? [next, years.get(next.closest('.day').dataset.day)] : []);
}
born.hidden = false;
try { const kept = localStorage.getItem('born'); since.value = isYear(kept) ? kept : BORN; } catch {}
tell();
since.addEventListener('input', () => { tell(true); try { isYear(since.value) && +since.value !== BORN ? localStorage.setItem('born', since.value) : localStorage.removeItem('born'); } catch {} });
for (const what of ['focusin', 'focusout']) born.addEventListener(what, () => setTimeout(yours));
// nobody was born in no year, or in the year 12: whoever leaves that there reads again what it said at first
since.addEventListener('change', () => { if (!isYear(since.value)) { since.value = BORN; tell(); answer.textContent = asks; } });
born.addEventListener('submit', e => { e.preventDefault(); since.blur(); });
try { word.value = localStorage.getItem(KEY) || ''; } catch {}
write(word.value);
word.addEventListener('input', () => { write(word.value); keep(word.value.trim()); });
word.addEventListener('change', () => glint(word.value.trim() ? [open] : []));
own.addEventListener('submit', e => { e.preventDefault(); word.blur(); });
