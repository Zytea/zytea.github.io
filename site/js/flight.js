/* The flight behind the list of the texts. One flies away from Jupiter while one scrolls, to where the light of each evening has got by now, and at the end one is back, and it is
   this evening. night.js draws it; here is where one is, and what stands on it in words */
import { $, $$, RAD, TAU, clamp, clock, make, mix, smooth } from './draw.js';
import { evening, moonsAt, placed } from './jupiter.js';
import { night } from './night.js';
import { digit, titleSvg } from './type.js';

const DAY = 864e5, calm = matchMedia('(prefers-reduced-motion: reduce)').matches, tall = matchMedia('(max-aspect-ratio: 1 / 1)'),
  all = $('.flight'), behind = $('.behind', all), ahead = $('.ahead', all), end = $('.tonight', all), words = $('.titles', end), says = $('b', end), rows = $$('.entry', all),
  // one text alone has no row, only its day
  texts = (rows.length ? rows.map(row => $('time', row).dateTime) : all.dataset.from ? [all.dataset.from] : []).map(evening);
// what one sees at the end stands in the sky of whoever looks, so the days and hours there are theirs
const DATE = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }), TIME = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short' }), hour = new Date().getHours();
if (hour > 5 && hour < 18) {
  $('.vh', end).textContent = 'Today';
  $('.title', end).outerHTML = titleSvg('TODAY', { weight: .44 });
}
const sky = await night(behind, ahead);

/* ---------- how far away one is at each text, and what one sees from there. All of it is in pixels but D, which is in light days: r is the radius of Jupiter, x and y its middle,
   step how long one radius of it is on the line of the moons, turn the direction of that line, and from how far it goes to the left. In a window that is taller than it is wide the
   picture has only the upper part of it (.ahead), and the words come up from below */
const age = ms => (Date.now() - ms) / DAY;
let W, H, high, u, at, gone, low, stops, home, written;
function look(ms, i) {
  // as large as it looks from there, if one begins two light days nearer than one says. Only where the texts are of many years one goes away faster
  const near = age(texts[0]) + 2, law = Math.min(1, Math.log(310 / 14) / Math.max(.01, Math.log((age(texts.at(-1)) + 2) / near))), D = Math.max(0, age(ms)), r = 310 * ((D + 2) / near) ** -law, k = r / 310;
  return {
    D, r: r * u, x: tall.matches ? (.42 + .21 * k ** .7) * W : W / 2 + (390 + 205 * k ** .7) * u, y: (tall.matches ? .53 : .45 + .02 * k) * H, step: Math.min(r, 17 + 9 * k ** 1.2) * u,
    turn: (i ? mix(-53.13, -30, smooth(Math.log(100), Math.log(300), Math.log(r))) : -13.5) * RAD, from: (i || calm ? 700 : 1640) * u
  };
}
// tonight it stands beside the words, and never touches them. In a tall window they are below it
function settle() {
  const one = W / (tall.matches ? 960 : 1600), y = (tall.matches ? .54 : .62) * H, foot = words.offsetHeight + parseFloat(getComputedStyle(words).top), most = .4 * H / one,
    p = placed(moonsAt(Date.now()), [{ r: [240, 470], step: [9, 27], words: { from: 124, wide: words.offsetWidth / one, down: (y - foot) / one } }, { r: [Math.min(270, most), Math.min(350, most)] }])[+tall.matches], left = p.x * one > W / 2;
  home = { D: 0, r: p.r * one, x: p.x * one, y, step: p.step * one, turn: (left ? -5 : 5) * RAD, from: 2 * W };
  end.classList.toggle('is-left', left);
  end.classList.toggle('is-right', !left);
}
function fit() {
  [W, H, high] = [ahead.clientWidth, ahead.clientHeight, behind.clientHeight];
  u = tall.matches ? Math.min(.36 * W, .4 * H) / 310 : Math.min(W / 1600, (H + 40) / 832, 1.75);
  const top = all.getBoundingClientRect().top + scrollY, read = (tall.matches ? .64 : .48) * high;
  // where the page is when the title of each text stands where one reads it
  at = rows.length ? rows.map(row => { const b = $('h2', row).getBoundingClientRect(); return b.top + b.height / 2 + scrollY - read; }) : texts.map(() => top);
  low = top + all.offsetHeight - high;                                  // here the last window begins
  // how far the words of the texts reach to the right: [where they begin, where they end, how far]
  written = $$('.says p, .entry h2 span, .entry .when > :last-child, .entry .sum', all).map(e => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY, b.right]; });
  gone = at.length ? at.at(-1) + 90 * u : top;                          // and here one turns round
  settle();
  // one text alone: Jupiter stands where it will be tonight, and only its moons run on
  stops = rows.length ? texts.map(look) : texts.map(ms => ({ ...home, D: age(ms) }));
  const { x, y } = stops.at(-1) || home;
  sky.fit(u, { x, y }, tall.matches ? 0 : Math.max(0, ...written.map(([, , right]) => right))).then(whole => { if (whole) paint(true); });
}

/* ---------- where one is when the page has gone by as far as y. t: how far from one place to the other. Distance and size change always by the same part of what they are, as they do
   for somebody who comes nearer or goes away */
const blend = (a, b, t) => ({ D: (a.D + 2) * ((b.D + 2) / (a.D + 2)) ** t - 2, r: a.r * (b.r / a.r) ** t, ...Object.fromEntries(['x', 'y', 'step', 'turn', 'from'].map(k => [k, mix(a[k], b[k], t)])) });
// the last two days go by when one has arrived
let rest = calm ? 0 : 2;
function where(y) {
  const last = stops.at(-1), i = at.findLastIndex(top => top <= y);
  if (!last) return { ...home, back: 1 };
  if (calm) {
    // nothing flies: one is at the text that is nearest, or back as soon as the words of the end stand in their place
    const one = at.reduce((best, top, j) => Math.abs(top - y) < Math.abs(at[best] - y) ? j : best, 0);
    return y >= low + high - end.offsetHeight ? { ...home, back: 1 } : { ...stops[one], near: one, back: 0 };
  }
  // before the first one Jupiter rises from behind the snow
  if (i < 0) return { ...stops[0], y: stops[0].y + (rows.length ? (tall.matches ? .1 : .35) * (at[0] - y) : 0), near: 0, back: 0 };
  // one flies faster and faster and slows down again, so for a while everything stands still at each of them
  if (i < at.length - 1) {
    const long = at[i + 1] - at[i], still = Math.min(.18, 48 * u / long), p = clamp(((y - at[i]) / long - still) / (1 - 2 * still), 0, 1), q = blend(stops[i], stops[i + 1], p - Math.sin(TAU * p) / TAU);
    // the line lets go of the stem before the next title comes to it
    if (!i) q.from = mix(1640, 700, smooth(0, 120, (y - at[0]) / u)) * u;
    return { ...q, near: i + (p > .5), back: 0 };
  }
  const back = clamp((y - gone) / (low - .34 * high - gone), 0, 1);
  return { ...blend(last, { ...home, D: rest }, smooth(0, 1, back)), near: back ? -1 : i, back };
}

/* ---------- what stands on it in words: the names of the moons, who of them is outside, and how far away one is, in the letters of the signature */
const names = moonsAt(0).map(m => ahead.appendChild(make('b', 'name', m.name))), over = ahead.appendChild(make('p', 'over')), far = ahead.appendChild(make('p', 'far')),
  dates = texts.map(ms => { const c = clock(ms); return `${c.day}${c.year === clock().year ? '' : ' ' + c.year}`; });
far.innerHTML = '<svg></svg><span></span>';
let told = '';
function tell(D) {
  const n = String(Math.round(D));
  if (told === n) return;
  told = n;
  // a 1 is narrow and stands at the right of its place, so it moves closer to what is before it
  let x = -6.8;
  far.firstChild.innerHTML = [...n].map(d => `<path transform="translate(${(x += d === '1' ? 4 : 6.8).toFixed(1)} 0)" d="${digit(d, .4)}"/>`).join('');
  far.firstChild.setAttribute('viewBox', `-.4 -.4 ${(x + 8.8).toFixed(1)} 4.8`);
  far.lastChild.textContent = `light day${n === '1' ? '' : 's'} from Jupiter`;
}
// each name stands beside its moon, below a line that lies and to the right of one that stands, or on the other side if another name is there. It is never on Jupiter, and never
// among other words, which are taken: [x, y, width, height]
function call(moons, { r, x: jx, y: jy, turn, back }, taken, seen) {
  const steep = turn < -40 * RAD, out = [], row = names[0].offsetHeight;
  moons.forEach((m, i) => {
    const e = names[i], wide = e.offsetWidth, to = m.big / 2 + 8,
      // at the height y: under the middle of the moon, or as far beside it as Jupiter and the edge of the window want it
      under = y => {
        const v = y + row / 2 - jy, limb = Math.abs(v) < r ? Math.sqrt(r * r - v * v) + 5 : -W, x = m.x - wide / 2;
        return [clamp(m.d > 0 ? Math.max(x, jx + limb) : Math.min(x, jx - limb - wide), 10, W - wide - 11), y];
      },
      places = steep ? [[m.x + to, m.y - row / 2], [m.x - to - wide, m.y - row / 2]] : [under(m.y + to), under(m.y - to - row)],
      free = m.seen && Math.abs(m.d) > r + m.big / 2 && places.find(([x, y]) => x > 0 && x + wide < W - 10 && x < m.x + to + 1 && x + wide > m.x - to - 1 && Math.hypot(clamp(jx, x, x + wide) - jx, clamp(jy, y, y + row) - jy) > r - 1 && y > 76 && y < H - (tall.matches ? 90 : 30) && taken.every(([a, b, w, h]) => x > a + w + 8 || x + wide < a - 8 || y >= b + h || y + row <= b));
    if (m.seen && m.x - m.big / 2 > W) out.push(m.name);
    e.style.opacity = free ? seen : 0;
    if (!free) return;
    e.style.translate = free.map(v => v.toFixed(1) + 'px').join(' ');
    taken.push([...free, wide, row]);
  });
  over.style.opacity = out.length && !back ? seen * smooth(200, 260, r / u) : 0;
  if (out.length) over.textContent = `${[out.slice(0, -1).join(', '), out.at(-1)].filter(Boolean).join(' and ')} ${out.length > 1 ? 'are' : 'is'} over there`;
}

// by: how many days from now. now: what one sees at this moment. trip: the flight to a text that somebody points at, or back from it. haste: 1 while the page moves, 0 when it rests
let by = 0, now, trip = null, was = '', haste = 0;
function paint(force) {
  const y = scrollY, here = where(y), before = now;
  now = trip ? { ...blend(trip.from, stops[trip.to] || here, trip.t), near: here.near, back: here.back } : here;
  const key = [now.D, now.r, now.x, now.y, now.from, now.back, by, trip ? 0 : haste].map(v => v.toFixed(3)).join();
  if (key === was && force !== true) return;
  was = key;
  const ms = Date.now() + (by - now.D) * DAY, since = texts.length ? (texts[0] - ms) / 36e5 : 0, k = now.r / u, there = now.back === 1, deep = rows.length ? smooth(300, 60, k) : 0,
    // in the painting there are other stars
    come = rows.length ? smooth(620, 160, (at[0] - y) / u) : 1, shine = come * (.42 + .58 * deep),
    // the words that can be read at this moment
    begins = ahead.getBoundingClientRect().top, top = y + begins,
    taken = [...(now.back < .62 ? [far] : now.back > .74 ? [words] : []).map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top - begins, b.width, b.height]; }), ...written.filter(([a, b]) => b > top && a < top + H).map(([a, b, right]) => [0, a - top, right, b - a])],
    // how much time goes by while the page moves by a few pixels, or from one picture to the next. Wherever one stops the moons stand still as well, and have their names
    blur = calm || there ? 0 : (trip ? Math.abs(now.D - before.D) * .7 : Math.abs(where(y + 5).D - where(y - 5).D) * haste) * DAY,
    moons = sky.paint({
      ...now, D: there ? 0 : now.D, from: -now.from, ms, blur, texts: texts.map((t, i) => ({ age: age(t), date: dates[i] })), reach: (tall.matches ? 700 : 560) * u, come,
      clear: (x, y) => Math.min(...taken.map(([a, b, w, h]) => Math.hypot(Math.max(0, a - x, x - a - w), Math.max(0, b - y, y - b - h)))),
      woven: now.back ? 0 : 1 - smooth(1, 16, Math.abs(since)), since, line: 1 - .3 * smooth(120, 60, k), stars: tall.matches && (1 - now.back) * shine
    });
  tell(Math.max(0, now.D));
  call(moons, now, taken, smooth(3, .6, blur / 36e5));
  for (const [name, v] of [['--back', rows.length ? now.back : 1], ['--stars', shine], ['--far', smooth(tall.matches ? 110 : 190, tall.matches ? 70 : 120, k) * smooth(.62, .42, now.back)]]) all.style.setProperty(name, v.toFixed(3));
  all.classList.toggle('is-here', there);
  rows.forEach((row, i) => row.classList.toggle('is-near', i === (trip && trip.to >= 0 ? trip.to : now.near)));
  const said = `<span>${by || now.D > .001 ? `on ${DATE.format(ms)}` : 'right now,'}</span> <span>at ${TIME.format(ms)}.</span>`;
  if (says.innerHTML !== said) says.innerHTML = said;
}

/* ---------- it moves when the page does, and comes to rest a moment after it */
let due = 0, ran = calm, moved = -1e4, last = 0;
const ask = () => { due ||= requestAnimationFrame(next); };
function next(time) {
  due = 0;
  if (!calm) haste = clamp(haste + (performance.now() - moved < 160 ? 1 : -1) * Math.min(50, time - last) / 240, 0, 1);
  last = time;
  paint();
  if (haste) ask();
  if (!ran && now.back === 1) run();
}
// from: where a number stands now. It goes to 0 in so many milliseconds, slower and slower, until set() says that it is wrong
function ease(from, long, set) {
  const began = performance.now();
  requestAnimationFrame(function next(time) {
    const t = clamp((time - began) / long, 0, 1);
    if (set(from * (1 - t) ** 3) !== false && t < 1) requestAnimationFrame(next);
  });
}
// one has arrived for the first time: the last two days go by
function run() {
  ran = true;
  ease(rest, 2600, v => { rest = v; paint(); });
}
// everything has its place before the first picture, and again whenever the page gets longer or the window another size
const again = () => { fit(); paint(true); };
again();
all.classList.add('is-on');
for (const part of [all, behind]) new ResizeObserver(again).observe(part);
document.fonts?.ready.then(again);
addEventListener('scroll', () => { moved = performance.now(); fly(-1); ask(); }, { passive: true });
setInterval(() => { if (!document.hidden && !by && now.back === 1) { settle(); paint(true); } }, 30000);

/* Whoever points at a title flies there, and back when they point at nothing or the page moves on. Whoever comes to it with the keyboard has it where one reads it */
function fly(to) {
  if (calm || to === (trip ? trip.to : -1)) return;
  const own = trip = { from: now, to, t: 0 }, began = performance.now();
  requestAnimationFrame(function next(time) {
    if (own !== trip) return;
    // the last picture is one in which nothing moves any more
    if (own.t === 1) { if (to < 0) trip = null; return paint(true); }
    own.t = smooth(0, 900, time - began);
    paint();
    requestAnimationFrame(next);
  });
}
rows.forEach((row, i) => {
  const name = $('h2', row);
  name.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (e.movementX || e.movementY)) fly(i); });
  name.addEventListener('pointerleave', () => fly(-1));
  name.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) setTimeout(() => scrollTo({ top: at[i] })); });
});

/* ---------- whoever drags the moons of tonight turns the days, and when they let go it is now again. From one edge of the window to the other it is twelve days */
let held = null;
$('i[hidden]', end).hidden = false;
all.addEventListener('pointerdown', e => {
  if (e.button || now.back < 1 || e.target.closest('.titles')) return;
  held = e.clientX;
  all.setPointerCapture(e.pointerId);
  all.classList.add('is-held');
});
all.addEventListener('pointermove', e => {
  if (held == null) return;
  by += (e.clientX - held) / W * 12 || 1e-6;
  held = e.clientX;
  paint();
});
for (const kind of ['pointerup', 'pointercancel'])
  all.addEventListener(kind, () => {
    if (held == null) return;
    held = null;
    all.classList.remove('is-held');
    ease(by, calm ? 1 : 1100, v => { if (held != null) return false; by = v; paint(); });
  });
