/* The page about now: the hour changes with every minute, and so do the date, the signs, the planets and, a few times a day, the
   light. Below, one round light goes with the reader: a world, a record, the ring of the coming moons, a galaxy (see tools/now.mjs). */
import { aurora } from './aurora.js';
import { $, $$, clamp, clock, mix, setText, smooth } from './draw.js';
import { longDate } from './lists.js';
import { realms } from './realms.js';
import { sky } from './ring.js';
import { tonight } from './tonight.js';
import { calm, watch } from './watch.js';

const digits = $$('.pair use'), root = document.documentElement, { looks, laid } = JSON.parse($('#now-data').textContent),
  DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const put = hm => [...hm.replace(':', '')].forEach((n, i) => { if (digits[i].getAttribute('href') !== '#n' + n) digits[i].setAttribute('href', '#n' + n); });

// ---------- the hour
function tell() {
  const ms = Date.now(), t = clock(ms), look = looks.filter(l => +t.hh >= l[0]).pop()[1];
  put(t.hm);
  setText($('.hour time'), t.hm);
  setText($('.day b'), `${DAYS[new Date(ms + 288e5).getUTCDay()]}, ${longDate(ms)}`);
  const signs = $('.signs'), { words } = sky(ms);
  if (signs.innerHTML !== words) signs.innerHTML = words;
  setText($('.planets'), tonight(ms));
  if (!root.classList.contains('at-' + look)) {
    for (const [, l] of looks) root.classList.toggle('at-' + l, l === look);
    root.classList.toggle('is-dark', look === 'night' || look === 'dusk');
  }
  setTimeout(tell, 60000 - ms % 60000 + 20);
}

// on arrival the day runs up to now, in a dozen hard steps
if (calm || scrollY > innerHeight) tell();
else {
  const now = Date.now(), begun = now - (now + 288e5) % 864e5, N = 13;
  let i = 0;
  (function step() {
    if (i >= N) return tell();
    put(clock(begun + (now - begun) * (i / N) ** .8).hm);
    i++;
    setTimeout(step, 52);
  })();
}
addEventListener('visibilitychange', () => { if (!document.hidden) put(clock().hm); });
aurora($('.aurora'));

/* ---------- the parts lie on each other where there is room for it (LAID in tools/now.mjs). How far each of them has come goes to the
   style sheet as --in, and as --out to the one before it */
const parts = $$('.part'), wide = matchMedia(laid), come = new Map(parts.map(p => [p, 1])),
  set = (el, name, v) => { const s = v.toFixed(3); if (el.style.getPropertyValue(name) !== s) el.style.setProperty(name, s); };
function lay() {
  const on = wide.matches, pass = innerHeight * .72;
  root.classList.toggle('is-laid', on);
  parts.forEach((p, i) => {
    const n = on && i ? clamp(-p.getBoundingClientRect().top / pass, 0, 1) : 1;
    come.set(p, n);
    if (i) set(p, '--in', n);
    // the first part has no use for it, and only wants to know how far it still is from its place
    if (i > 1) set(parts[i - 1], '--out', on ? n : 0);
    if (!i) set(p, '--join', on ? clamp(p.getBoundingClientRect().top / innerHeight * 2.4, 0, 1) : 1);
  });
  // what cannot be seen is not drawn either
  parts.forEach((p, i) => $('.hold', p).classList.toggle('is-away', on && (come.get(p) === 0 || !!parts[i + 1] && come.get(parts[i + 1]) === 1)));
}

/* ---------- the names go round the world, and the one at the height of its middle, or under the pointer, says which world it is. In front
   every name is about as wide as all the others, so the short ones get large: MEASURE of the room between the edge and the world */
const MEASURE = .92, SMALL = .72;
function round(part) {
  const rows = $$('li', part), names = rows.map(r => $('b', r)), sun = $('.sun', part), balls = $$('.ball', sun), marks = $$('.mark', sun),
    skies = sun.dataset.skies.split(',').map(s => s.split(' '));
  let held = -1, most = [], shown = -1;
  rows.forEach((r, i) => {
    r.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { held = i; go(); } });
    r.addEventListener('pointerleave', () => { held = -1; go(); });
    r.addEventListener('focusin', () => { held = i; go(); });
    r.addEventListener('focusout', () => { held = -1; go(); });
  });
  function measure() {
    if (!wide.matches) return;
    const room = sun.getBoundingClientRect().left - sun.offsetWidth * .065 - rows[0].getBoundingClientRect().left;
    most = names.map(b => clamp(room * MEASURE / b.offsetWidth, 1, 3.6));
    go();
  }
  function go() {
    if (!wide.matches) return;
    const b = sun.getBoundingClientRect(), R = b.width / 2, middle = b.top + R, by = R * 1.13, pitch = rows[0].offsetHeight || 1,
      heights = rows.map(r => { const q = r.getBoundingClientRect(); return q.top + q.height / 2 - middle; });
    let near = 0;
    heights.forEach((y, i) => { if (Math.abs(y) < Math.abs(heights[near])) near = i; });
    const at = held >= 0 ? held : near;
    rows.forEach((r, i) => {
      const y = heights[i], away = smooth(.08, .62, Math.abs(y) / pitch), a = Math.asin(clamp(y / R / 1.065, -1, 1));
      r.style.setProperty('--by', Math.sqrt(Math.max(by * by - y * y, (R * .3) ** 2)).toFixed(1) + 'px');
      set(r, '--big', mix(most[i] || 1, SMALL, away));
      // a name that has gone round too far would stand where the world, or its ring, comes back below
      set(r, '--dim', i === at ? 1 : mix(1, .74, away) * (1 - smooth(.86, 1.08, Math.abs(y) / R)));
      marks[i].style.setProperty('--a', (-a).toFixed(4) + 'rad');
      marks[i].classList.toggle('is-on', i === at);
      marks[i].classList.toggle('is-off', Math.abs(y) > R * .94);
    });
    if (at === shown) return;
    shown = at;
    balls.forEach((o, i) => { o.classList.toggle('is-on', i === at); o.classList.toggle('is-past', i < at); });
    skies[at].forEach((c, i) => part.style.setProperty(['--sky-top', '--sky-low'][i], c));
  }
  addEventListener('resize', measure);
  document.fonts?.ready.then(measure);
  measure();
  return { go, measure };
}
const rounds = $$('.liked').map(round);
watch($('.later'), () => { lay(); rounds.forEach(r => r.go()); });
lay();
rounds.forEach(r => r.measure());
wide.addEventListener('change', () => { lay(); rounds.forEach(r => r.measure()); });

// ---------- the record turns only while it can be seen
const live = new IntersectionObserver(all => { for (const a of all) a.target.classList.toggle('is-seen', a.isIntersecting); });
for (const e of $$('.repeat')) live.observe(e);

/* ---------- the galaxy, and the realms on it: both lie in the same way, and turn once in five minutes. When it comes, it lies down with the
   ring of the moons and grows */
const late = $('.after');
if (late) {
  const map = $('.galaxy', late), canvas = $('.realms', late);
  realms(canvas, () => {
    const on = wide.matches, style = getComputedStyle(map), side = parseFloat(style.width), box = canvas.getBoundingClientRect(),
      n = on ? come.get(late) : 1, u = on ? innerWidth / 1600 : 1, lean = (innerWidth < 700 ? 54 : 60) * (on ? smooth(0, .95, n) : 1), size = mix(.38, 1, smooth(.1, 1, n)),
      turn = -24 - (calm ? 0 : performance.now() / 1000 * 1.2), much = on ? smooth(.3, .75, n) : 1, far = (innerWidth < 700 ? 900 : 1500 * (side / 2000));
    map.style.transform = `perspective(${far}px) rotateX(${lean}deg) scale(${size}) rotateZ(${turn}deg)`;
    map.style.opacity = much;
    return { x: parseFloat(style.left) + side / 2, y: parseFloat(style.top) + side / 2, r: side / 2 * size, turn, lean, far, much: on ? smooth(.62, 1, n) : 1 };
  }, canvas.dataset.colours.split(' '));
}
