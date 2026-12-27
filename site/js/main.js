/* The stage. One ring, a few actors, and scenes that never end: scroll on after the last and you are home again.
   Every actor stays on the page the whole time and only changes its pose, so nothing ever cuts.

     layout.js    where everything stands in each scene      <- start here to move something
     scroll.js    which scene we are in, and between which two
     sky.js       where the real stars and planets are
     band.js mark.js her.js moon.js ship.js tree.js signal.js writing.js orrery.js covers.js      the actors
     pen.js       draws what is new in every picture, with the graphics chip
     this file    brings them together, sixty times a second */
import { $, $$, RAD, clamp, clock, colours, fit, inWords, mix, mod, place, setText, show, smooth, wrap } from './draw.js';
import { bodies, house, moonLine, sunAt } from './sky.js';
import { drawBand, space, yearOf } from './band.js';
import { penOn } from './pen.js';
import { finish, layout, stageSize } from './layout.js';
import { scroller } from './scroll.js';
import { signature } from './signature.js';
import { repoTree } from './tree.js';
import { writing } from './writing.js';
import { signal } from './signal.js';
import { sound } from './sound.js';
import { shipOn } from './ship.js';
import { orrery } from './orrery.js';
import { portrait } from './her.js';
import { moonOn } from './moon.js';
import { smallSteps, smallTree } from './gadgets.js';
import { paintCover, paintLater, paintNext } from './covers.js';
import { latest } from './repos.js';
import { fresh } from './github.js';

const page = JSON.parse($('#page').textContent), stage = $('.asp'), nav = $('.asp-nav'), scenes = $$('.asp-s'), links = $$('a', nav);
const order = scenes.map(e => e.dataset.scene), N = order.length, paths = links.map(a => a.pathname), C = colours();
const still = matchMedia('(prefers-reduced-motion: reduce)'), calm = () => still.matches;
const back = penOn($('.asp-back')), front = penOn($('.asp-front')), ink = $('.asp-ink'), her = $('.asp-her'), plate = $('.asp-red'), moonBox = $('.asp-moon'), giant = $('.asp-giant');

let L, year = yearOf(Date.now()), repos = [], news = {}, small = () => {}, last = 0, asked = 0, most = 2, pace = 16, before = 0, trial = 0, near = 9, paintAt = 0, awake = 0, moonKey = '', here = -1, second = '', gadgetsAt = -1;
const pointer = { x: 0, y: 0 }, wake = () => { awake = performance.now(); };

// ---------- the actors
const scene = name => scenes[order.indexOf(name)], sheets = writing(scene('writing'), stage), tree = repoTree($('.asp-tree'), stage, page.rules, () => { name.changed(); wake(); }), pads = signal(scene('signal'), wake);
const name = signature($('.asp-star'), { tree, sheets, colours: C, sound }), ship = shipOn($('.asp-ship'), $('.asp-labels')), solar = orrery($('.asp-tags'), giant, page.img + 'terra.webp', C);
const figure = page.figure.src ? portrait(her, page.figure.src, page.figure.wind) : null, moon = moonOn($('canvas', moonBox), page.img + 'moon.avif'); figure?.loaded.then(wake); moon.loaded.then(() => { moonKey = ''; wake(); });
const scroll = scroller(stage, N, {
  calm, woken: wake,
  ring: { radius: () => L.bandAt.home.r, under(x, y) { const b = L.bandAt.home; return order[here] === 'sky' || order[here] === 'home' && Math.abs(x / L.k - b.cx) < b.r * 1.3 && Math.abs(y / L.k - b.cy - b.r * .35) < b.r * .45; } }
});

// ---------- repos: the list that came with the page, then the newest one from GitHub
function showRepos(list) {
  repos = list; news = latest(repos); tree.set(repos); small = smallTree(repos, news.last); ship.load(repos.filter(r => r.branch && r.branch === news.term));
  if (news.last) setText($('.g-repos span'), `Last push ${clock(Date.parse(news.last.pushed)).day}, ${clock(Date.parse(news.last.pushed)).hm}`);
  setText($('.asp-term'), news.inTerm ? `${inWords(news.inTerm)} ${news.inTerm === 1 ? 'course' : 'courses'}, ${news.term}` : ''); if (L) resize(); wake();
}
showRepos(page.repos); fresh(page.rules).then(list => { if (list && JSON.stringify(list) !== JSON.stringify(repos)) showRepos(list); });

// ---------- the size of the window
function resize() {
  const { w, h, k, phone } = stageSize(document.body.clientWidth, document.body.clientHeight); if (!w) return;
  Object.assign(stage.style, { width: w + 'px', height: h + 'px', transform: k < 1 ? `scale(${k})` : '' }); stage.style.setProperty('--vw', w / 100 + 'px'); stage.style.setProperty('--vh', h / 100 + 'px');
  stage.classList.toggle('is-phone', phone); stage.classList.toggle('is-tight', w < 1180); stage.classList.toggle('is-moon', !page.figure.src);
  L = layout(w, h, { order, figure: page.figure, nav, phone }); L.k = k; tree.lay(L); finish(L); sharpen();
  const m = L.mark, now = L.bandAt.now, size = Math.min(1240, L.her.w * Math.min(2, devicePixelRatio)); her.width = size; her.height = size * L.her.h / L.her.w; her.style.width = L.her.w + 'px'; her.style.height = L.her.h + 'px';
  for (const [k, v] of Object.entries({ mx: m.x, my: m.y, mu: m.u, rw1: L.plateAt.repos.w, rw3: L.plateW, su: L.small, rb: L.ruler, nh: L.navH, dt: now.cy - now.r * 1.06 })) stage.style.setProperty('--' + k, v.toFixed(1) + 'px');
  name.lay(L, news.last); ship.lay(L); sheets.lay(L); pads.lay(space(L.bandAt.signal)); solar.lay(); for (const c of $$('.asp-kit canvas[data-cover]')) c.painted ? paintLater(c) : paintCover(c);
  L.navX = L.phone ? L.w : nav.offsetLeft; L.tip = 0; moonKey = ''; gadgetsAt = -1; wake();
}

function sharpen() { L.sharp = Math.min(most, L.w * L.h > 1.6e6 ? 1.5 : 2); fit(ink, L.w, L.h, L.sharp); name.changed(); }             // a large screen has pixels enough

// ---------- one frame
const between = (list, F, ease) => { const a = list[F.k], b = list[F.k + 1], o = {}; for (const n in a) o[n] = typeof a[n] === 'number' ? mix(a[n], b[n], ease(n, F.f, a, b)) : a[n]; return o; };
function bandEase(n, f, a, b) {
  const less = b[n] < a[n];
  if (n === 'bend') return less ? smooth(.08, .62, f) : smooth(.36, .92, f);
  if (n === 'figures' || n === 'deg' || n === 'days') return less ? smooth(.05, .4, f) : smooth(.6, .95, f);
  if (n === 'bodies') return less ? smooth(0, .2, f) : smooth(.8, 1, f);
  return n === 'cx' || n === 'cy' || n === 'r' || n === 'half' ? smooth(.14, .84, f) : smooth(.08, .92, f);
}
function plateEase(n, f, a, b) { // a plate shortens to a square before it turns into the Sun, so it is never an egg
  const tall = n === 'h' || n === 'y';
  if (b.round > a.round) return n === 'round' ? smooth(.66, .92, f) : tall ? smooth(.05, .62, f) : smooth(.16, .66, f);
  if (a.round > b.round) return n === 'round' ? smooth(.04, .22, f) : tall ? smooth(.34, .94, f) : smooth(.16, .62, f);
  return tall ? smooth(.3, .9, f) : smooth(.06, .74, f);
}

function frame(dt, time) {
  scroll.step(dt);
  const at = mod(scroll.t, N), k = Math.floor(at) % N, f = at - Math.floor(at), nearest = scroll.intro ? 0 : Math.round(at) % N, now = Date.now();
  const F = {
    dt, at, k, f, name: order[nearest], rest: Math.abs(at - Math.round(at)), calm: calm(), time: calm() ? 0 : time, px: calm() ? 0 : pointer.x, py: calm() ? 0 : pointer.y, gust: scroll.gust, thrust: scroll.thrust, ms: now + scroll.day * 864e5,
    from: n => { const i = order.indexOf(n); return i < 0 ? 9 : mod(at - i + N / 2, N) - N / 2; }                         // how many scenes we are away from one: 0 there, -1 just before it
  };
  F.home = Math.max(0, 1 - Math.abs(F.from('home'))); near = F.from('writing');

  const b = F.band = between(L.band, F, bandEase), g = back.begin(L.w, L.h, L.sharp), v = front.begin(L.w, L.h, L.sharp); b.rot += sunAt(F.ms);
  b.cx += F.px * 14 * F.home; b.cy += F.py * 8 * F.home; b.inc += (F.py * 2.4 + Math.sin(F.time * .35) * .5) * RAD * F.home; b.roll += (F.px * 1.6 + Math.sin(F.time * .27) * .35) * RAD * F.home;
  F.bodies = bodies(F.ms); F.ring = space(b); name.pose(F, L);

  const sky = clamp(1 - Math.abs(F.from('sky')) * 2.4, 0, 1), play = clamp(1 - Math.abs(F.from('signal')) * 2.6, 0, 1);
  if (sky) solar.draw(g, v, F.ring, sky, F, b.rot, L); if (play) pads.draw(g, v, F.ring, play, dt, C);
  drawBand(g, v, b, { w: L.w, h: L.h, time: F.time, colours: C, bodies: b.bodies > .5 ? F.bodies : [], dates: year });
  name.rail(g); g.end(); v.end(); drawFigure(F); drawPlate(F); name.draw(ink.getContext('2d'), F, L); name.star(F); drawMoon(F); drawGiant(F); ship.draw(F, L); words(F, now);
}

// She exists only to the left of the line that hangs from the Y: it draws her when it sweeps right, and takes her away when it sweeps left.
// On a phone that line hangs below her, so the red plate does it.
function sweep(F) {
  const a = Math.abs(F.from('home')), r = L.phone && between(L.plate, F, plateEase), edge = r ? r.x + r.w : name.now.jx, x = L.her.x - F.px * 10 - smooth(.3, 1, a) * L.her.w * .42;
  return { a, edge, x, end: mix(Math.min(L.cut, edge), x - 4, smooth(.62, .93, a)) };
}
function drawFigure(F) {
  const s = sweep(F), { w } = L.her; if (!show(her, !!figure?.ready && s.a < .93)) return;
  figure.draw({ time: F.time, gust: F.calm ? 0 : F.gust, edge: (s.end - s.x) / w, smear: F.calm ? 0 : .34 * smooth(0, w * .3, L.cut - s.edge) * (1 - smooth(.66, .93, s.a)), push: [F.px * .5, F.py * .3] });
  place(her, s.x, L.her.y - F.py * 6); her.style.clipPath = `inset(0 ${clamp(s.x + w - s.end, 0, w).toFixed(1)}px 0 0)`;
}
function drawPlate(F) {
  const r = between(L.plate, F, plateEase), e = plate.style; place(plate, r.x, r.y); e.width = r.w.toFixed(1) + 'px'; e.height = r.h.toFixed(1) + 'px'; e.borderRadius = r.round > .01 ? r.round * 50 + '%' : '0';
  plate.classList.toggle('is-on', F.rest < .2);
}
function drawMoon(F) { // behind her at home, or in her place; large inside the dial at Now
  const h = Math.abs(F.from('home')), n = Math.abs(F.from('now')), home = h < .6 || !figure && h < .93, b = L.bandAt.now; if (!show(moonBox, home || n < .45)) return;
  const g = home ? L.moon : { x: b.cx - b.r * .855, y: b.cy - b.r * .855, d: b.r * 1.71 }, s = !figure && home && sweep(F);
  const x = g.x + (s ? F.px * 6 - smooth(.3, 1, h) * g.d * .3 : home ? F.px * 8 - smooth(.02, .5, h) * (g.d + 60 + g.x) : (1 - smooth(.45, 0, n)) * L.w * .5);
  place(moonBox, x, g.y - (s ? F.py * 4 : 0)); moonBox.style.zIndex = home && figure ? 1 : 4; moonBox.style.clipPath = s && h > .001 ? `inset(0 ${clamp(x + g.d - s.end, 0, g.d).toFixed(1)}px 0 0)` : '';
  const key = [F.bodies.phase.toFixed(1), g.d.toFixed(0), home].join(); if (key === moonKey) return; moonKey = key;
  const c = $('canvas', moonBox); moonBox.style.width = moonBox.style.height = g.d.toFixed(1) + 'px'; c.width = c.height = Math.min(1400, g.d * Math.min(2, devicePixelRatio)); moon.draw({ phase: F.bodies.phase, tilt: home ? 23.4 : 0 });
}
function drawGiant(F) { // the planet the sequencer turns round
  const a = F.from('signal'), e = smooth(.62, .06, Math.abs(a)); if (!show(giant, e > 0)) return;
  const g = L.bandAt.signal, d = g.r * .76; giant.style.width = giant.style.height = d.toFixed(1) + 'px'; place(giant, g.cx - d / 2, g.cy - d / 2 + (1 - e) * L.h * .9 * (a < 0 ? 1 : -1));
}

// ---------- everything that is plain HTML
const tip = $('.asp-tip-sun'), days = $('.asp-days'), kit = { tree: $('.g-repos canvas'), steps: $('.g-signal canvas') };
function words(F, now) {
  const i = order.indexOf(F.name), rests = F.rest < .24, c = clock(now), day = clock(F.ms);
  scenes.forEach((e, j) => { const on = j === i && rests; if (on === e.classList.contains('is-on')) return; e.classList.toggle('is-on', on); e.inert = !on; });
  if (i !== here) { here = i; links.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); for (const b of $$('b', plate)) b.classList.toggle('on', b.dataset.scene === F.name); }
  if (F.rest < .01 && !scroll.moving) settle(i);
  $('.asp-tag').classList.toggle('is-on', !L.phone && F.at > order.indexOf('repos') + .55 && F.at < N - .7);
  if (F.name === 'home' && rests) {
    const s = F.bodies[0], q = F.ring(wrap(s.lon - F.band.rot), -F.band.half); setText($('b', tip), day.date); setText($('span', tip), 'Sun in ' + house(s.lon));      // the note on the Sun, kept clear of the list of scenes
    L.tip ||= tip.firstElementChild.offsetWidth; place(tip, q[0], q[1]); tip.style.setProperty('--tx', Math.min(34, L.navX - 6 - L.tip - q[0]).toFixed(0) + 'px'); tip.style.setProperty('--ty', Math.min(45, L.h - 56 - q[1]).toFixed(0) + 'px');
    if (gadgetsAt < 0 || F.time - gadgetsAt > (L.phone ? .12 : .03)) { gadgetsAt = F.time; small(kit.tree, F.time); smallSteps(kit.steps, sound, F.time); }
  }
  if (F.name === 'writing' && F.rest < .3) sheets.swing(F.time);
  if (F.name === 'sky') { setText($('.asp-when'), day.date + (Math.abs(scroll.day) > .5 ? '' : ', now')); if (document.activeElement !== days || scroll.moving) days.value = clamp(scroll.day, -400, 400); }
  for (const e of $$('.asp-moonline')) setText(e, moonLine(F.bodies));
  if (c.ss !== second) { second = c.ss; setText($('.asp-hh'), c.hh); setText($('.asp-mm'), c.mm); setText($('.asp-ss'), ':' + c.ss); setText($('.asp-date'), c.date + ', UTC+8'); setText($('.asp-clock'), c.hm); }
}

// ---------- every scene has an address
const sceneAt = path => paths.indexOf(path), title = i => document.title = page.titles[order[i]];
function settle(i) { if (location.pathname === paths[i]) return; history.replaceState(null, '', paths[i]); title(i); }
stage.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || a.origin !== location.origin || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
  const i = sceneAt(a.pathname); if (i >= 0) { e.preventDefault(); if (i !== here) { history.pushState(null, '', paths[i]); title(i); } scroll.go(i); return; }
  const card = a.closest('.asp-card'); if (card) card.style.viewTransitionName = 'sheet';                              // the sheet you click becomes the page you read
});
addEventListener('popstate', () => { const i = sceneAt(location.pathname); if (i >= 0) { title(i); scroll.go(i); } if (location.hash && sound.open(location.hash)) pads.sync(); });
addEventListener('pageshow', e => { if (e.persisted) { for (const c of sheets.cards || []) c.style.viewTransitionName = ''; wake(); } });
addEventListener('pagereveal', e => { // and shrinks into its sheet again when you come back
  const card = e.viewTransition && sheets.cards?.find(c => c.href === globalThis.navigation?.activation?.from?.url); if (!card) return;
  card.style.viewTransitionName = 'sheet'; e.viewTransition.finished.finally(() => { card.style.viewTransitionName = ''; });
});
$('.asp-today').addEventListener('click', scroll.today); days.addEventListener('input', () => scroll.turnTo(+days.value));

// ---------- the clockwork: full speed while something moves, half speed when nobody touches anything, nothing at all when nobody can see it
stage.addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth - .5; pointer.y = e.clientY / innerHeight - .5; wake(); });
document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; wake(); });
function watch(took) { // a computer that cannot keep up gets fewer pixels, not fewer pictures. When that does not help, it gets them back
  pace += (Math.min(took, 90) - pace) * .06; if (trial < 0) return;                                                     // on average, how long one picture takes
  if (trial) { if (!--trial && pace > before * .85) { most += .5; trial = -1; sharpen(); } } else if (pace > 36 && most > 1) { before = pace; most -= .5; trial = 50; sharpen(); }
}
function tick(t) {
  requestAnimationFrame(tick); const slow = t - awake > 1200 && !scroll.moving && !sound.playing && name.written >= 1; if (t > 2500) watch(t - asked); asked = t;
  if (t - last < (slow ? 31 : 9.5)) return;                             // 9.5: every picture up to 100 a second, every second one on faster screens
  const dt = clamp((t - last) / 1000, .001, .05); last = t; if (!L) return; frame(dt, t / 1000);
  if (Math.abs(near) < 1.4 || !scroll.moving && t > paintAt) { paintNext(); paintAt = t + 250; }                         // the covers of the posts, one at a time: at once when we are on the way to them
}

if (location.hash && sound.open(location.hash)) pads.sync();
for (const e of scenes) e.inert = true;
const first = Math.max(0, sceneAt(location.pathname)); if (first || calm()) { scroll.jump(first); name.finish(); } else scroll.enter();
new ResizeObserver(resize).observe(document.body); document.fonts.ready.then(() => { back.renew(); front.renew(); resize(); }); setInterval(() => { year = yearOf(Date.now()); }, 36e5); requestAnimationFrame(tick);

// for trying things out in the console: aspera.hold(2.5) stops between two scenes
Object.assign(globalThis, { aspera: { scroll, name, get layout() { return L; }, frame, hold(t) { scroll.jump(t); scroll.step = () => {}; name.finish(); scroll.moving = true; } } });
