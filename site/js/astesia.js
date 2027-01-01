/* The page about her. The light walks along the row of her lives, the sky turns round its pole, the Sun sets and the stars go out, they
   are measured, the shell over her world breaks open, and the new map becomes the night. Everything follows the scrolling; what moves
   by itself does so only where somebody can see it. */
import { $, $$, clamp, make, mix, ready, setText, smooth } from './draw.js';
import { fading, map, measured, night, trails } from './pole.js';
import { shell } from './shell.js';
import { calm, how, near, watch } from './watch.js';

const vh = () => innerHeight;

/* ---------- the row. The page scrolls down, the row goes to the left, and the light to the right, from life to life. Whoever points at one
   of them calls the light there; whoever drags the row scrolls the page */
function row() {
  const box = $('.lives'), stage = $('.stage'), strip = $('.row'), light = $('.stage .at'), who = $('.who'), grounds = $('.grounds', stage), all = JSON.parse($('#lives').textContent), last = all.length - 1;
  let V, W, way, top, x = -80, on = -1, called = null, busy = 0, was = 0, changed = 0;
  const measure = () => { V = stage.clientWidth; W = strip.offsetWidth; way = Math.max(1, box.offsetHeight - stage.offsetHeight); top = box.getBoundingClientRect().top + scrollY; };
  const left = () => W > V ? -(W - V) * clamp((scrollY - top) / way, 0, 1) : (V - W) / 2;
  const nearest = at => all.reduce((best, l, i) => Math.abs(l.at - at) < Math.abs(all[best].at - at) ? i : best, 0);
  function choose(i, now) {
    if (i === on) return true;
    if (now - changed < 420) return false;                              // no flicker, however fast somebody scrolls
    changed = now;
    const { says, ground: [a, b] } = all[i], same = on >= 0 && all[on].ground[1] === b, same0 = on < 0;
    on = i;
    setText(who, says);
    if (same) return true;
    // its colour opens over the one before, which goes as soon as nothing of it can be seen
    const ground = make('i', 'ground is-new');
    ground.style.cssText = `--a:${a};--b:${b};--x:${x.toFixed(0)}px`;
    const alone = () => { while (ground.previousSibling) ground.previousSibling.remove(); ground.classList.remove('is-new'); };
    ground.addEventListener('animationend', alone);
    grounds.append(ground);
    if (calm || grounds.childElementCount < 3 && same0) alone();
    $('[data-menu]', box).dataset.menu = `color-mix(in oklab, ${b} 44%, #0d1420)`;
    return true;
  }
  function frame(now) {
    const dt = Math.min(.05, (now - was) / 1000 || .016), from = left(), p = clamp((scrollY - top) / way, 0, 1);
    was = now;
    const first = nearest((V * .43 - (W > V ? 0 : from)) / W), f = mix(first, last, Math.min(1, p / .9)), i = Math.floor(f), at = called != null ? all[called].at : mix(all[i].at, all[Math.min(last, i + 1)].at, f - i), to = from + at * W;
    x = calm ? to : mix(x, to, 1 - Math.exp(-dt * 5.5));
    strip.style.transform = `translateX(${from.toFixed(1)}px)`;
    light.style.transform = `translateX(${x.toFixed(1)}px)`;
    stage.style.setProperty('--lamp', `${x.toFixed(0)}px`);
    stage.style.setProperty('--leave', smooth(.8, .98, p).toFixed(3));
    const done = choose(called ?? nearest((x - from) / W), now);
    who.style.transform = `translateX(${clamp(x - who.offsetWidth / 2, 24, Math.max(24, V - who.offsetWidth - 24)).toFixed(1)}px)`;
    busy = Math.abs(to - x) > .3 || !done ? requestAnimationFrame(frame) : 0;
  }
  const go = () => { if (!busy) { was = performance.now(); busy = requestAnimationFrame(frame); } };
  new ResizeObserver(() => { measure(); go(); }).observe(stage);
  addEventListener('scroll', () => { if (scrollY < top + way + vh()) go(); }, { passive: true });

  let held = null;
  stage.addEventListener('pointermove', e => {
    if (held) { scrollTo({ top: held.y - (e.clientX - held.x) * way / Math.max(1, W - V), behavior: 'instant' }); return; }
    if (e.pointerType !== 'mouse') return;
    const box = strip.getBoundingClientRect(), i = e.clientY > box.top && e.clientY < box.bottom + 30 ? nearest((e.clientX - box.left) / W) : null;
    if (i !== called) { called = i; go(); }
  });
  stage.addEventListener('pointerleave', () => { if (called != null) { called = null; go(); } });
  stage.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.says')) return;
    held = { x: e.clientX, y: scrollY };
    called = null;
    stage.setPointerCapture(e.pointerId);
    stage.classList.add('is-held');
  });
  for (const end of ['pointerup', 'pointercancel']) stage.addEventListener(end, e => {
    if (held && e.type === 'pointerup' && Math.abs(e.clientX - held.x) < 5) { called = nearest((e.clientX - strip.getBoundingClientRect().left) / W); go(); }
    held = null;
    stage.classList.remove('is-held');
  });
  stage.addEventListener('dragstart', e => e.preventDefault());
  measure();
  go();
}
if ($('#lives')) row();

/* ---------- a part that stands still in the window while something happens in it. come: how far it has come over the one before, p: how
   far it has played (--gate, --stay in astesia.css). In a window where nothing stands still, p is null: draw how it ends */
const html = document.documentElement, still = new Set();
function stand(part, draw, more) {
  const held = $('.held', part), pic = $('.pic, .night', part);
  let high = 8, gate = 0, stay = 1, over = 0, moves = false;
  const measure = () => {
    const s = getComputedStyle(part), n = name => parseFloat(s.getPropertyValue(name)) || 0;
    high = (n('--moves') ? pic.clientHeight : innerHeight) / 100; gate = n('--gate'); stay = n('--stay') || 1; over = n('--over'); moves = !calm && !!n('--moves');
  };
  measure();
  new ResizeObserver(measure).observe(part);
  watch(part, now => {
    const t = -held.getBoundingClientRect().top / high, come = moves && gate ? clamp(t / gate, 0, 1) : 1, p = moves ? clamp((t - gate) / stay, 0, 1) : null;
    still[moves && t >= 0 && t < gate + stay + over + (innerWidth > 1000 ? 0 : 82) && come > .5 && (innerWidth > 1000 || pic.getBoundingClientRect().top > -1) ? 'add' : 'delete'](part);
    html.classList.toggle('is-still', still.size > 0);
    if (moves) part.style.setProperty('--p', p.toFixed(4)); else part.style.removeProperty('--p');
    draw({ come, p, now, moves });
  }, more);
}
// where the words of a part stand on its canvas: no star shines through them. much: 1 wipes it all out
function boxes(canvas, list) {
  const o = canvas.getBoundingClientRect(), range = document.createRange();
  return list.flatMap(([all, much, wide = 14]) => all.map(el => {
    if (!(el instanceof SVGElement)) range.selectNodeContents(el);
    const b = (el instanceof SVGElement ? el : range).getBoundingClientRect();
    return [b.left - o.left - wide, b.top - o.top - wide, b.width + 2 * wide, b.height + 2 * wide, much];
  }));
}

const menu = W => W > 1000 ? [W * .56, -20, W * .44, 72, 1] : [0, -20, W, 74, 1];

// ---------- the row stands still as well
if ($('#lives')) {
  const box = $('.lives');
  watch(box, () => { const b = box.getBoundingClientRect(); still[!calm && b.top <= 0 && b.bottom >= innerHeight ? 'add' : 'delete'](box); html.classList.toggle('is-still', still.size > 0); });
}

/* a long night: the trails begin at the pole behind her head and get longer while the part goes by. At the end the stars stand where they stand now */
const first = $('.is-new-year'), way = $('.trails'), her = $('.is-new-year .her');
let gone = { sweep: -9, wide: 0 };
watch(first, () => {
  const b = first.getBoundingClientRect(), h = her.getBoundingClientRect(), p = how(first), wide = h.width, sweep = 12 + 118 * smooth(0, .8, p);
  // they are many: drawn anew only when they have gone on by half a degree
  if (Math.abs(sweep - gone.sweep) > .5 || wide !== gone.wide) { gone = { sweep, wide }; trails(way, { x: h.left - b.left + wide * .4, y: h.top - b.top + wide * .235, one: wide / 104, sweep, boxes: boxes(way, [[$$('.is-new-year .text, .is-new-year .names'), .94, 0], [$$('.is-new-year .drawn svg'), .6, -20]]) }); }
  first.style.setProperty('--two', smooth(.3, .44, p).toFixed(3));
});

/* sunset: the pole of this sky stands over her hair, and one light after the other goes out */
const second = $('.is-autumn'), lights = $('.lights');
let seen = '';
stand(second, ({ p }) => {
  const W = lights.clientWidth, H = lights.clientHeight, upright = W <= 1000, at = p ?? (upright ? .42 : .6), key = `${at.toFixed(3)} ${W} ${H}`;
  if (key === seen) return;
  seen = key;
  fading(lights, { x: W * (upright ? .7 : .735), y: H * (upright ? .2 : .155), one: Math.max(W * .0052, H * .0092), turn: 62, p: at, low: H * .74,
    boxes: [menu(W), ...boxes(lights, [[$$('.is-autumn .drawn svg'), 1, 0], ...upright ? [] : [[$$('.is-autumn .text p'), clamp((at - .42) * 8, 0, 1), 0]]])] });
});

/* steel: the old map stands behind her, and star after star moves to where it really is */
const third = $('.is-violin'), chart = $('.measured');
let found = '';
watch(third, () => {
  const W = chart.clientWidth, H = chart.clientHeight, narrow = W <= 1000, u = $('.is-violin .her').clientWidth / (narrow ? 1420 : 1760), p = calm ? 1 : how(third), key = `${p.toFixed(3)} ${W} ${H}`;
  if (key === found) return;
  found = key;
  const h = $('.is-violin .her').getBoundingClientRect(), o = chart.getBoundingClientRect(), left = h.left - o.left, top = h.top - o.top;
  measured(chart, {
    x: left + 1070 * u * (narrow ? .8 : 1), y: top + 236 * u * (narrow ? .8 : 1), one: 6.7 * u * (narrow ? .8 : 1), turn: 40, p: narrow ? smooth(.1, .62, p) : p * 1.25,
    boxes: boxes(chart, [[$$('.is-violin .drawn svg'), .9, 0], [$$('.is-violin .text'), 1]])
  });
});

/* night: at first the shell is whole. The hole opens while the painting stands still in the window */
const fourth = $('.is-winter'), glass = $('.shell');
const core = () => { const s = getComputedStyle(fourth); return [parseFloat(s.getPropertyValue('--gx')), parseFloat(s.getPropertyValue('--gy'))]; };
if (glass) {
  const img = $('.is-winter .view'), sky = shell(glass, img), words = $('.is-winter .text');
  let t = 40, was = 0, open = 0;
  if (sky) near(fourth, '1400px').then(() => ready(img)).then(() => sky.ready());
  stand(fourth, ({ p, now, moves }) => {
    // without motion it is half open: on a wide window not so far that its edge burns behind the words
    const to = moves ? smooth(.06, .74, p) ** 1.5 * .9 : innerWidth > 1000 ? .1 : .34, by = open / .9;
    t += Math.min(.05, (now - was) / 1000 || 0);
    was = now;
    open = calm || !moves ? to : mix(open, to, .2);
    if (sky?.draw(t, open, { core: core(), words: innerWidth > 1000 && innerWidth > innerHeight * 1.25 ? boxes(glass, [[[words], 1, 0]])[0].slice(0, 4) : undefined })) fourth.classList.add('is-ready');
    if (moves) fourth.style.setProperty('--open-by', (sky ? by : p).toFixed(3));
    fourth.classList.toggle('is-through', moves && (sky ? by : p) > .4);        // the links of the text that is to be seen, not of the one below it
  }, { always: true });
}

/* ivory: the hole is a door. It opens in the middle of the galaxy, and behind it she stands before the new map */
const fifth = $('.is-viola'), paper = $('.paper'), pole = $('.is-viola .map'), leaf = $('.is-viola .leaf'), door = $('.is-viola .scene'), TURN = 118;
let drawn = '';
stand(fifth, ({ come, p, moves }) => {
  const W = paper.clientWidth, key = `${(p ?? 1).toFixed(3)} ${W} ${paper.clientHeight}`;
  if (drawn !== key && (come > 0 || !moves)) {
    drawn = key;
    const o = paper.getBoundingClientRect(), m = pole.getBoundingClientRect();
    // it turns a little, and has come to rest when the night falls: then its stars stand where the ones of the night stand (below)
    map(paper, {
      x: m.left - o.left + m.width / 2, y: m.top - o.top + m.height / 2, one: m.width / 2 / 104, edge: 102, turn: TURN - (1 - (p ?? 1)) * 26, inks: { line: '#7f8aa0', ring: '#c6ccd6', star: '#ff5a3c', core: '#ffffff' },
      boxes: [menu(W), ...boxes(paper, [[$$('.is-viola .drawn svg'), 1, 0], ...W > 1000 ? [[$$('.is-viola .text p, .is-viola .go, .is-viola .plate'), 1, 6]] : []])]
    });
  }
  const open = !moves || come >= 1;
  fifth.classList.toggle('is-open', open);
  // the menu keeps the colours of the night until the door has reached it
  if (come > .79 || !moves) fifth.dataset.menu = '#eeebec'; else delete fifth.dataset.menu;
  if (open) return;
  const [cx, cy] = core(), a = $('.is-winter .view')?.getBoundingClientRect(), b = leaf.getBoundingClientRect(), x = a ? a.left + cx * a.width : innerWidth / 2, y = a ? a.top + cy * a.width : innerHeight * .3,
    r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) * 1.03 * (come <= 0 ? 0 : .02 + .98 * come ** 2.4);
  door.style.setProperty('--dx', `${(x - b.left).toFixed(1)}px`);
  door.style.setProperty('--dy', `${(y - b.top).toFixed(1)}px`);
  door.style.setProperty('--r', `${r.toFixed(1)}px`);
  door.style.setProperty('--r-by', come.toFixed(3));
});
// whoever comes to a link behind the closed door with the keyboard opens it
leaf.addEventListener('focusin', () => {
  const part = getComputedStyle(fifth), b = $('.held', fifth).getBoundingClientRect(), to = b.top + scrollY + (parseFloat(part.getPropertyValue('--gate')) || 0) * innerHeight / 100;
  if (part.getPropertyValue('--moves') && scrollY < to) scrollTo({ top: to + 2, behavior: 'instant' });
});

/* the night comes down behind her while she plays, and its stars are those of the map, but dark. Then somebody small stands there with a lamp, and
   from there the light goes out to them. FALL: how high the night is that comes down, and its hem of last light, in windows (.fall in astesia.css) */
const vow = $('.vow'), dark = $('.night'), place = $('.vow .map'), one = $('.vow .one'), dusk = $('.vow .dusk'), unlit = $('.unlit'), FALL = 1.9, HEM = .9;
stand(vow, ({ come, p, moves }) => {
  vow.style.setProperty('--come', come.toFixed(4));
  fifth.style.setProperty('--fall', moves ? come.toFixed(4) : 0);
  fifth.classList.toggle('is-falling', moves && come > 0);
  vow.classList.toggle('is-open', come > .9);
  if (come > .27 || !moves) vow.dataset.menu = come > .42 ? '#161c29' : '#566074'; else delete vow.dataset.menu;
  if (moves && come > 0 && come < 1) {
    const o = unlit.getBoundingClientRect(), m = pole.getBoundingClientRect(), H = unlit.clientHeight, end = (FALL * come - HEM) * H;
    night(unlit, { x: m.left - o.left + m.width / 2, y: m.top - o.top + m.height / 2, one: m.width / 2 / 104, turn: TURN, from: [0, 0], reach: -1e6, veil: [end + .16 * H, end + .52 * H],
      boxes: [menu(unlit.clientWidth), ...boxes(unlit, [[$$('.vow .latin > span:not(.vh) svg, .vow blockquote > p:not(.latin)'), smooth(.7, .82, come), 0]])] });
  }
  if (moves && come < .7) return;
  const o = dark.getBoundingClientRect(), m = place.getBoundingClientRect(), w = one?.getBoundingClientRect(), W = dark.clientWidth, H = dark.clientHeight, q = p ?? (calm ? 1 : smooth(.2, .8, how(vow))),
    from = w ? [w.left - o.left + w.width * .5, w.top - o.top + w.height * .1] : [W * .1, H * .8], far = Math.hypot(Math.max(from[0], W - from[0]), Math.max(from[1], H - from[1]));
  night(dark, {
    x: m.left - o.left + m.width / 2, y: m.top - o.top + m.height / 2, one: m.width / 2 / 104, turn: TURN + q * 7, from, reach: q <= 0 ? 0 : far * 1.3 * clamp(q / .74, 0, 1) ** .8, day: moves ? 0 : dusk.offsetHeight,
    boxes: [menu(W), ...boxes(dark, [[$$('.vow .latin > span:not(.vh) svg'), 1, 0], [$$('.vow blockquote > p:not(.latin), .vow footer'), 1, 0]])]
  });
});
