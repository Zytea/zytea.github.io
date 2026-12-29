/* The stage. One line round one figure, and rooms that follow each other for ever: go on after the last and you are
   home again. The front page strings all scenes together. Every scene is also the top of a page of its own; there the
   page scrolls on below it.

     first.js     the first second: the name, the words and her, before everything else has come
     layout.js    where everything stands in each scene      <- start here to move something
     rooms.js     the painted rooms and their light
     scroll.js    which scene we are in, and between which two
     sky.js       where the real stars and planets are
     orbit.js mark.js signature.js her.js                    the line, your name, and Astesia
     kit.js tree.js inside.js ship.js signal.js hours.js models.js atlas.js cabin.js      what each scene adds
     universe.js  what Sky shows. It is large and comes later: see atlas.js
     pen.js       draws what is new in every picture, with the graphics chip
     this file    brings them together, sixty times a second */
import { dive, first, gallery, measure, nav, only, order, page, scenes, stage } from './first.js';
import { $, $$, RAD, clamp, clock, density, fit, inWords, mix, mod, place, setText, smooth, wrap } from './draw.js';
import { bodies, house, moonLine, sunAt } from './sky.js';
import { drawOrbit, orbit } from './orbit.js';
import { edge } from './mark.js';
import { penOn } from './pen.js';
import { porthole, rooms } from './rooms.js';
import { scroller } from './scroll.js';
import { signature } from './signature.js';
import { repoTree } from './tree.js';
import { inside } from './inside.js';
import { cast } from './her.js';
import { captions, instruments } from './kit.js';
import { signal } from './signal.js';
import { sound } from './sound.js';
import { vessel } from './ship.js';
import { hours } from './hours.js';
import { models } from './models.js';
import { atlas } from './atlas.js';
import { cabin } from './cabin.js';
import { latest } from './repos.js';
import { fresh } from './github.js';
import { index } from './index.js';

// so late that the page has become plain text, and somebody reads it: then it stays that, see parts.mjs
if (!globalThis.staged()) await new Promise(() => {});
globalThis.aspera ||= {};

const reads = only && !dive && !gallery,      // the text comes up under the scene, see daylight()
  still = matchMedia('(prefers-reduced-motion: reduce)'),
  calm = () => still.matches,
  links = $$('a', nav),
  INK = [20, 26, 51],
  LIGHT = [255, 250, 238],
  RED = [200, 36, 43],
  BRASS = [172, 131, 62];
const back = penOn($('.asp-back'), !reads), front = penOn($('.asp-front')), ink = $('.asp-ink');

let L,
  repos = [],
  news = {},
  last = 0,
  asked = 0,
  most = 2,
  pace = 16,
  before = 0,
  trial = 0,
  long = 0,                                // for so many ms it has been too slow
  had = 2,
  awake = 0,
  here = -1,
  second = '',
  seen = true,
  dusk = null,
  // the opening of the page: 0 the name is being written, 1 the first room is there. alone: she was there before it,
  // and how much of her
  begun = 1,
  waited = 0,
  alone = 0,
  line = 0,
  fine = devicePixelRatio;
// at: what is pointed at. A finger points at what it has tapped, until the next touch or the next scene
const pointer = { x: 0, y: 0, at: null, hovers: false }, soft = { x: 0, y: 0 }, wake = () => { awake = performance.now(); };

// ---------- who plays
const scene = name => gallery ? undefined : scenes[order.indexOf(name)],
  room = rooms(back, page.img, wake),
  her = cast(front, page.figures, page.img, wake);
const tree = repoTree($('.asp-tree'), stage, page.rules, () => { name.changed(); wake(); }),
  name = signature($('.asp-star'), { tree, sound }),
  kit = instruments($('.asp-kit'), sound),
  drawer = inside($('.asp-inside'), page.inside, tree, wake);
const parts = [
  signal(scene('signal'), wake),
  vessel(scene('ship'), $('.asp-vessel')),
  hours(scene('now')),
  models(scene('models'), wake, linesOf),
  atlas(scene('sky'), { wake, dive, soon: order[0] === 'sky' || location.hash === '#sky' }),
  cabin(scene('cabin'), room, wake)
];
const scroll = scroller(stage, {
  count: () => L?.count || 1,
  only,
  calm,
  covered: () => index.open,
  woken: wake,
  ring: {
    radius: () => (L.orbits[order[here]] || L.orbits.home).r,
    under: (x, y) => order[here] === 'sky' && parts[4].step() < .5
  }
});

Object.assign(parts[4], {
  go: i => scroll.go((L.first.sky || 0) + i),
  slide: i => scroll.slide((L.first.sky || 0) + i),
  today: scroll.today,
  turnTo: scroll.turnTo
});

if (gallery) for (const r of Object.values(room.all)) if (r.walk) Object.assign(r, { haze: r.walk, narrow: null });

// ---------- repos: the list that came with the page, then the newest one from GitHub
function showRepos(list) {
  repos = list;
  news = latest(repos);
  if (scene('repos')) tree.set(repos);
  drawer.set?.(repos);
  kit.set(repos, news.last);
  parts[5].set?.(repos);
  parts[1].load?.(repos.filter(r => r.branch && r.branch === news.term));
  setText(
    $('.asp-term'),
    news.inTerm ? `${inWords(news.inTerm)} ${news.inTerm === 1 ? 'course' : 'courses'}, ${news.term}` : ''
  );
  if (L) resize();
  wake();
}
showRepos(page.repos);
fresh(page.rules).then(list => { if (list && JSON.stringify(list) !== JSON.stringify(repos)) showRepos(list); });

// ---------- the size of the window
function resize() {
  const now = measure();
  if (!now) return;
  L = now;
  for (const [n, f] of Object.entries(L.her)) {
    const g = her.all[n], [x, y, wide] = g.head;
    g.at = { x: f.x + x * f.w, y: f.y + y * f.w, r: wide * f.w / 2 };
  }
  if (scene('repos')) { tree.lay(L); L.list.forEach(p => { p.sign = L.signs[p.scene]; }); }
  sharpen();
  // the list of scenes is one word for the line, or it would shine through between the names
  const list = $$('a', nav).flatMap(linesOf), end = L.h - L.navH, clock = L.list[L.first.now]?.orbit,
    facts = $$('.asp-list :is(dt, dd:not(.many), li)', stage).flatMap(linesOf),
    names = [[Math.min(...list.map(b => b[0])), end + L.navH * .3, Math.max(...list.map(b => b[2])), L.h]];
  L.words = Object.fromEntries(order.map((n, i) => [
    n,
    // what Sky says changes with every step, and stands far from the line. Only its scale is near
    [
      ...$$(n === 'sky' ? '.asp-ruler button > *' : '.asp-title > *', scenes[i]),
      ...by && page.figures[n] ? [by] : []
    ].flatMap(linesOf).concat(names, n === 'now' ? facts : [])
  ]));
  // in a narrow window the facts of Now reach into the clock, and need more haze
  if (clock) room.all.now.reach = smooth(-.02, .07, (Math.max(...facts.map(b => b[2])) - clock.cx + clock.r) / L.w);
  // in Writing only as many posts as have room above the line
  stage.style.setProperty('--shelf', (L.h - L.shelf).toFixed(1) + 'px');
  const posts = $('.asp-posts');
  for (const e of posts?.children || [])
    e.style.visibility = e.offsetTop + e.offsetHeight > posts.clientHeight ? 'hidden' : '';
  name.lay(L, news.last);
  kit.lay(L);
  for (const p of parts) p.lay?.(L);
  wake();
}
// where words stand, line by line, as [left, top, right, bottom]. An arrow behind them belongs to them
function linesOf(e) {
  const all = document.createRange(), o = stage.getBoundingClientRect(),
    end = e.matches('.asp-open') ? e.getBoundingClientRect().right : 0;
  all.selectNodeContents(e);
  return [...all.getClientRects()].filter(b => b.width > 1).map(b => [
    b.left - o.left, b.top - o.top, Math.max(b.right, end) - o.left, b.bottom - o.top
  ].map(v => v / L.k));
}
// a large screen has pixels enough
function sharpen() {
  L.sharp = Math.min(most, L.w * L.h > 1.6e6 ? 1.5 : 2);
  fit(ink, L.w, L.h, L.sharp);
  name.changed();
}

// ---------- one frame
const between = (a, b, f, late = {}) => {
  const o = {};
  for (const n in a)
    o[n] = typeof a[n] === 'number' ? mix(a[n], b[n], late[n] ? late[n](f, a[n], b[n]) : smooth(.08, .92, f)) : a[n];
  return o;
};
const fade = (f, a, b) => b < a ? smooth(.04, .42, f) : smooth(.58, .96, f),
  LATE = {
    ticks: fade,
    figures: fade,
    stars: fade,
    bodies: fade,
    lead: (f, a, b) => b < a ? smooth(0, .4, f) : smooth(.6, 1, f)
  };

function frame(dt, time) {
  scroll.step(dt);
  const N = L.count,
    at = only ? clamp(scroll.t, 0, N - 1) : mod(scroll.t, N),
    k = Math.min(Math.floor(at), L.list.length - 2),
    f = at - k,
    a = L.list[k],
    b = L.list[k + 1],
    near = f < .5 ? a : b,
    now = Date.now(),
    ease = 1 - Math.exp(-dt * 6);
  soft.x += (pointer.x - soft.x) * ease;
  soft.y += (pointer.y - soft.y) * ease;
  const F = {
    dt,
    at,
    k,
    f,
    a,
    b,
    name: near.scene,
    step: near.step,
    rest: a.scene === b.scene ? 0 : Math.min(f, 1 - f),
    calm: calm(),
    time: calm() ? 0 : time,
    now,
    px: calm() ? 0 : soft.x,
    py: calm() ? 0 : soft.y,
    mouse: pointer.at,
    gust: scroll.gust,
    thrust: scroll.thrust,
    ms: now + scroll.day * 864e5,
    // how far we are from a scene: 0 there, -1 one scene before it, 1 one scene after it
    from(n) {
      const i = L.first[n];
      if (i === undefined || i < 0) return 9;
      const j = L.last[n];
      let best = 99;
      for (const x of only ? [at] : [at - N, at, at + N]) {
        const d = x < i ? x - i : x > j ? x - j : 0;
        if (Math.abs(d) < Math.abs(best)) best = d;
      }
      return best;
    }
  };
  F.home = gallery ? 0 : Math.max(0, 1 - Math.abs(F.from('home')));
  F.dusk = room.dusk(a.scene, b.scene, f);
  F.ink = INK.map((v, i) => mix(v, LIGHT[i], F.dusk));
  F.css = `rgb(${F.ink.map(Math.round)})`;
  F.sharp = L.sharp;
  F.bodies = bodies(F.ms);
  F.z = parts[4].step(F);
  F.rise = reads ? clamp(scrollY / L.page, 0, 1.5) : 0;
  Object.assign(F, { INK, LIGHT, RED, BRASS });

  // the rooms
  const g = back.begin(L.w, L.h, L.sharp), v = front.begin(L.w, L.h, L.sharp);
  // the pictures of the scene one is in come first, and after them those of its neighbours
  const px = L.w * L.sharp, wantHer = n => !L.her[n] || her.want(n, L.her[n].w * L.sharp);
  if ([room.want(F.name, px), wantHer(F.name)].every(Boolean) || F.rest > .001)
    for (const n of order) {
      if (n === a.scene || n === b.scene) room.want(n, px);
      if (Math.abs(F.from(n)) <= 1.2) wantHer(n);
    }
  if (a.scene === 'sky' || b.scene === 'sky' && f > .6) room.wantNight(F.z, L.w * L.sharp);
  const seenFrom = n => {
    const d = F.from(n),
      o = L.look[n],
      z = 1 + .085 * smooth(0, .55, Math.abs(d)),
      x = L.w * .5,
      y = L.h * .45,
      sink = n === 'sky' ? smooth(0, 1.6, F.z) : 0,
      q = z * (1 + sink * .8),
      loose = 1 - smooth(0, .1, F.rise);
    return {
      x: x + (o.x - x) * q - F.px * 9 * loose,
      // the painted dusk sinks until its upper edge stands in the middle of the window, however wide that is
      y: y + (o.y - y) * q - F.py * 6 * loose + sink * (L.h * .84 - o.y * 1.8) + F.rise * L.h,
      w: o.w * q,
      h: o.h * q
    };
  };
  // where the line runs: the next room opens inside it. The first room opens in the light, as soon as its pictures
  // have come
  if (begun < 1) {
    waited += dt;
    if (begun || waited > 9 || room.ready('home') && her.ready('home')) begun = Math.min(1, begun + dt / 1.9);
    // the room takes long: she comes without it
    if (!begun && her.ready('home') && waited > 1.2) alone = 1;
    if (F.rest || F.name !== 'home') begun = 1;
  }
  const o = between(a.orbit, b.orbit, f, LATE);
  name.pose(F, L);
  o.cx += F.px * 11 * F.home;
  o.cy += F.py * 6 * F.home;
  o.inc += (F.py * 2.2 + Math.sin(F.time * .35) * .5) * RAD * F.home;
  o.roll += (F.px * 1.4 + Math.sin(F.time * .27) * .35) * RAD * F.home;
  o.rot += sunAt(F.ms);
  let ring = orbit(o);
  if (F.home > 0 && !L.phone) {
    o.cx += (name.now.jx - ring.stemX) * smooth(.5, 1, F.home);
    ring = orbit(o);
    F.stem = ring.stemY + 1.5;
  }
  F.ring = ring;
  F.pose = o;
  name.pose({ ...F, dt: 0 }, L);
  const opens = begun < 1 ? 'home' : b.scene,
    from = begun < 1 ? '' : a.scene,
    go = begun < 1 ? begun : from === opens ? 0 : f,
    // the first room opens at her eyes, and from there grows round the line
    eyes = begun < 1 && her.all.home?.at,
    far = smooth(.25, .8, begun),
    hole = porthole(eyes ? { ...o, cx: mix(eyes.x, o.cx, far), cy: mix(eyes.y, o.cy, far) } : o, go);
  // on a page of its own the painting behind the text is there first. It stays until the stage has the same one, which
  // then does not come out of the light a second time
  const own = paper && !F.dusk && room.all[F.name];
  if (own?.image && !own.there && paper.complete) own.there = .7;
  if (!own || own.image) room.draw({
    from,
    to: opens,
    f: go,
    boxFrom: seenFrom(from || opens),
    boxTo: seenFrom(opens),
    hole,
    z: F.z,
    time: F.time,
    dt,
    phone: L.phone
  });

  // she
  const light = F.dusk > .5 ? (F.name === 'now' ? [1, .86, .66] : [.80, .88, 1])
    : F.name === 'signal' ? [1, .92, .78]
    : [1, 1, 1];
  her.begin();
  for (const n of order) {
    const p = L.her[n], d = F.from(n), early = begun < 1 && alone;
    if (!p || Math.abs(d) >= 1 || !begun && !alone) continue;
    her.draw(
      n,
      {
        x: p.x - F.px * 15 - d * L.w * .10,
        y: p.y - F.py * 8,
        w: p.w,
        // whoever leaves dissolves in the light, whoever comes is seen through the opening
        show: dive ? 1 - smooth(.1, .7, at) : n === opens ? 1 : smooth(.36, .03, go),
        through: go > 0 && n === opens && !early,
        hole,
        far: go
      },
      {
        dt,
        time: F.time,
        // the light that comes in is a wind, too
        gust: F.calm ? 0 : F.gust + (early ? Math.sin(Math.PI * begun) : 1 - begun) * 1.1,
        push: [F.px * .5, F.py * .3],
        light,
        hem: L.hem[n],
        side: L.side[n],
        glow: F.dusk > .5 ? .22 : .62,
        rim: F.dusk > .5 || n === 'signal' ? .42 : .3,
        tint: n === 'sky' ? [.90, .94, 1.04] : n === 'now' ? [1.02, .98, .93] : [1, 1, 1]
      }
    );
  }

  if (!page.figures[F.name] || her.there(F.name) >= 1 || F.rest > .02) first.clear();

  // the line
  line = Math.min(1, line + dt / 1.1);
  F.shade = her.shade;
  F.covers = her.covers;
  if (F.home > .3) kit.orbits(g, F, her.covers);
  // on the way out through Sky the line gets smaller with all that it holds, and the next one comes from outside
  for (const [r, seen] of a.scene === 'sky' && b.scene === 'sky' ? parts[4].lines() : [[1, 1]])
    drawOrbit(g, v, r === 1 ? ring : orbit({ ...o, r: o.r * r }), {
      pose: o,
      ink: INK,
      light: LIGHT,
      brass: BRASS,
      red: RED,
      dusk: F.dusk,
      alpha: seen * o.there * clamp((name.written - .35) * 2.2, 0, line),
      time: F.time,
      dt: F.calm ? 0 : dt,
      s: L.phone ? 1 : clamp(L.s, .8, 1.7),
      least: L.least,
      shade: her.shade,
      free: (x, y, pen) => free(F, x, y, pen === g),
      mouse: F.mouse,
      words: [...L.words[F.name], ...{ ship: parts[1], models: parts[3] }[F.name]?.boxes || []],
      quiet: smooth(.2, .04, F.rest),
      bodies: F.bodies,
      rot: o.rot
    });
  haze(g, v, F);
  for (const p of parts) p.draw?.(g, v, F, L);
  drawer.draw?.(F, L);
  glints(v, F);
  if (reads) daylight(g, v, F);
  name.rail(g, F.ink, RED);
  g.end();
  v.end();
  name.draw(ink.getContext('2d'), F, L, F.css, `rgb(${RED})`);
  name.star(F, L, `rgb(${F.dusk > .5 ? [255, 214, 150] : RED})`);
  words(F, now);
}
// Whether a constellation can be seen at a place: behind her only where she is not, before her only on her dark hair.
// Not where the words stand, and not on the name
function free(F, x, y, behind) {
  if (x < 10 || y < 10 || x > L.w - 10 || y > L.h - L.navH * 1.7) return false;
  if (F.home > .2) {
    const { jx, jy, u, y: bar } = name.now, right = x - jx + (9 - edge((y - jy) / u + 11)) * u;
    if (L.phone ? y > jy - 5.6 * u || y > bar && Math.abs(right) < 15 : right > -15) return false;
    if (Math.abs(y - bar) < 13 && x < jx + 60) return false;
  }
  if (F.name === 'home') {                    // in the corner of the painting stands a machine, too dark for ink
    const hall = L.look.home, u = (x - hall.x) / hall.w;
    if (u < .3 && (y - hall.y) / hall.h > .69 + .72 * u) return false;
  }
  const [from, to] = L.column[F.name] || [];
  if (x > from && x < to) return false;
  const she = her.covers(x, y);
  return behind ? she < .4 : she < .3 || her.shade(x, y) > .5;
}
// light lies on the floor, so that the names of the scenes can be read, and she herself dissolves in it
function haze(g, v, F) {
  const { mist, floor } = room.all[F.name],
    k = smooth(.42, .1, F.rest),                               // not on the way from one room to the next
    from = L.h - L.navH * 3.1,
    n = 12;
  g.ribbon(Array.from({ length: n + 1 }, (_, i) => [L.w / 2, Math.round(mix(from, L.h, i / n))]), L.w + 4, i => [
    ...floor || mist,
    k * .88 * smooth(0, 1, i / n)
  ]);
  // beside the ship she is there down to her shoes
  if (F.name === 'ship' && !gallery) return;
  v.alpha = k * .96;
  v.fade(from, L.h - L.navH * .4);
  v.alpha = 1;
}
/* On a page of its own the painted room stays where it is while the text comes up. She and the words of the scene go
   with the page, and daylight rises over the room from below: there the same painting is seen that stands behind the
   text */
const paper = reads && $('.asp-room img');
let lit = '';
function daylight(g, v, F) {
  const { x, y, w, h } = L.look[F.name],
    box = [x, y, w, h].map(n => (n * L.k).toFixed(1) + 'px'),
    k = smooth(0, .05, F.rise),
    to = L.h * (1 - 1.15 * F.rise),
    from = to - L.h * .5,
    now = [...box, k && from.toFixed(0), k && to.toFixed(0)].join(' ');
  if (now !== lit) {
    lit = now;
    if (paper) [paper.style.left, paper.style.top, paper.style.width, paper.style.height] = box;
    stage.classList.toggle('is-lit', k > 0);
    stage.style.setProperty('--dim', from.toFixed(0) + 'px');
    stage.style.setProperty('--lit', to.toFixed(0) + 'px');
  }
  if (!k) return;
  g.alpha = v.alpha = k;
  g.fade(from, to);
  v.fade(from, to);
  g.alpha = v.alpha = 1;
  // the name goes with the page until it stands in the corner: light in the dusk, dark in the light
  F.ink = F.ink.map((c, i) => mix(c, INK[i], k));
  F.css = `rgb(${F.ink.map(Math.round)})`;
}
function glints(v, F) { // a few stars in her hair catch the light, one after another
  const s = Math.abs(F.from('home')) < .4 && !F.calm && her.glints('home');
  if (!s) return;
  for (let i = 0; i < s.points.length; i += 2) {
    const k = Math.max(0, Math.sin(F.time * .8 + i * 2.4)) ** 14;
    if (k < .05) continue;
    const x = s.x + s.points[i] * s.w, y = s.y + s.points[i + 1] * s.w;
    v.alpha = k;
    v.glow(x, y, 16, LIGHT);
    v.line([[x - 7 * k, y], [x + 7 * k, y]], .9, LIGHT);
    v.line([[x, y - 12 * k], [x, y + 12 * k]], .9, LIGHT);
    v.alpha = 1;
  }
}

// ---------- everything that is plain HTML
const note = $('.asp-note'), by = $('.asp-by'), face = $('.asp-face');
function words(F, now) {
  const i = order.indexOf(F.name), rests = F.rest < (F.name === 'home' ? .09 : .2), c = clock(now);
  if ((F.dusk > .5) !== dusk) {
    dusk = F.dusk > .5;
    stage.classList.toggle('is-dusk', dusk);
    if (gallery) nav.classList.toggle('is-dusk', dusk);
    dispatchEvent(new Event('dusk'));
  }
  scenes.forEach((e, j) => {
    const on = j === i && rests && (only || name.written > .4);      // a page of its own can be read at once
    // first.js may have shown it already, but only here it can be used
    if (on === e.classList.contains('is-on') && e.inert === !on) return;
    e.classList.toggle('is-on', on);
    e.inert = !on;
  });
  // the painter is named wherever one of their paintings is
  if (dive || gallery) stage.classList.toggle('is-away', F.at > .35);
  const hers = !!page.figures[F.name] && !(dive && F.at > .35);          // on the page of Sky she stays above
  by?.classList.toggle('is-on', rests && hers && (only || name.written >= 1));
  if (i !== here) {
    here = i;
    pointer.at = null;
    if (F.name !== 'sky') scroll.today();                                // the day that was chosen belongs to Sky
    for (const a of links)
      a.dataset.to === F.name && !gallery
        ? a.setAttribute('aria-current', 'page')
        : a.removeAttribute('aria-current');
  }
  if (!only && F.rest < .01 && !scroll.moving) settle(i);
  // on the first screen she herself leads to her page. Not for a finger: that may only have come to rest on her
  stage.classList.toggle(
    'is-hers',
    F.home > .95 && !only && pointer.hovers && !!pointer.at && her.covers(...pointer.at) > .5
  );
  if (F.home > .3 && scene('home')) {
    kit.draw(F, L);
    const s = F.bodies[0], q = F.ring(wrap(s.lon - F.pose.rot));
    const x = clamp(q[0], 60, L.w - 240), y = Math.min(q[1], L.h - L.navH - 62);
    place(note, x, y);
    note.classList.toggle('is-over', her.shade(x + 50, y + 26) > .42);
    note.style.opacity = smooth(.8, 1, F.home) * clamp((name.written - .8) * 5, 0, 1);
    setText($('b', note), clock(F.ms).day);
    setText($('span', note), 'Sun in ' + house(s.lon));
  }
  if (c.ss !== second) {
    second = c.ss;
    captions($('.asp-kit'), news, now);
    for (const e of $$('.asp-moonline')) setText(e, moonLine(F.bodies));
    setText($('.asp-date'), c.date.replace(/ /g, '\u00a0') + ', UTC+8');
    if (face && face.ariaLabel !== c.hm) face.ariaLabel = c.hm;
  }
}

// ---------- on the front page every scene has a name behind the address, so that a link can lead there
const told = $('.asp-told');
const title = i => {
    document.title = page.titles?.[order[i]] || document.title;
    if (told) setText(told, document.title.split(' · ')[0]);           // for screen readers
  },
  address = i => i > 0 ? '#' + order[i] : location.pathname + location.search;
function settle(i) {
  if ((location.hash.slice(1) || order[0]) === order[i] || sound.open(location.hash)) return;
  history.replaceState(null, '', address(i));
  title(i);
}
if (!only) stage.addEventListener('click', e => {
    if (stage.matches('.is-hers') && !e.target.closest('a, button')) location.href = '/astesia/';
    const a = e.target.closest('a[data-to]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    const i = order.indexOf(a.dataset.to);
    // you are there already: the second click opens its page
    if (i < 0 || i === here && scroll.t === scroll.goal && a.closest('.asp-nav') && i) return;
    e.preventDefault();
    if ((location.hash.slice(1) || order[0]) !== order[i]) history.pushState(null, '', address(i));
    title(i);
    scroll.go(L.first[order[i]]);
  });
addEventListener('popstate', () => {
  if (only) return;
  const i = Math.max(0, order.indexOf(location.hash.slice(1)));
  title(i);
  scroll.go(L.first[order[i]]);
});
// another pattern of Signal behind the same address
addEventListener('hashchange', () => { if (sound.open(location.hash)) parts[0].sync?.(); });
addEventListener('pageshow', e => { if (e.persisted) wake(); });
if (reads) addEventListener('scroll', wake, { passive: true });

// ---------- the clockwork: full speed while something moves, half speed when nobody touches anything, nothing at all when nobody can see it
const point = e => {
  const r = stage.getBoundingClientRect(), u = (e.clientX - r.left) / r.width, v = (e.clientY - r.top) / r.height;
  pointer.hovers = e.pointerType !== 'touch';
  if (pointer.hovers) { pointer.x = u - .5; pointer.y = v - .5; }
  pointer.at = stage.matches('.is-drag') || !L ? null : [u * L.w, v * L.h];
  wake();
};
for (const kind of ['pointermove', 'pointerdown']) stage.addEventListener(kind, point);
document.documentElement.addEventListener('pointerleave', e => {
  if (e.pointerType === 'touch') return;
  pointer.x = pointer.y = 0;
  pointer.at = null;
  wake();
});
// a computer that cannot keep up gets fewer pixels, not fewer pictures. When that does not help, it gets them back
function watch(took) {
  took = Math.min(took, 250);
  // on average, how long one picture takes, and for how long that has been too much: a short stall is no reason
  pace += (took - pace) * (1 - Math.exp(-took / 300));
  long = pace > 36 ? long + took : 0;
  if (trial < 0) return;
  if (trial) {
    if (!--trial && pace > before * .85) {
      most = had;
      trial = -1;
      sharpen();
    }
  } else if (long > 3000 && density(L.sharp) > 1) {
    long = 0;
    before = pace;
    had = most;
    most = Math.max(1, density(L.sharp) - .5);                           // fewer than are drawn now
    trial = 50;
    sharpen();
  }
}
function tick(t) {
  requestAnimationFrame(tick);
  if (!seen || index.open) { asked = t; return; }
  const slow = t - awake > 1200 && !scroll.moving && !sound.playing && name.written >= 1;
  if (t > 2500) watch(t - asked);
  asked = t;
  // 9.5: every picture up to 100 a second, every second one on faster screens
  const sleepy = slow && calm();              // for somebody who wants no motion, twice a second is enough
  if (t - last < (sleepy ? 500 : slow ? 31 : 9.5)) return;
  const dt = clamp((t - last) / 1000, .001, sleepy ? .6 : .12);
  last = t;
  if (L && fine !== devicePixelRatio) { fine = devicePixelRatio; sharpen(); }          // on a screen with other pixels
  if (L) frame(dt, t / 1000);
}

for (const e of scenes) e.inert = !e.classList.contains('is-on');
await Promise.all([back.ready(), front.ready()]);
name.write(first.leave());
alone = first.shown;
if (location.hash && sound.open(location.hash)) parts[0].sync?.();
if (only) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }).observe(stage);
// a new size empties the canvases, so they are drawn again before anybody sees them
const again = () => {
  if (!document.documentElement.classList.contains('js')) return;       // the plain page has no stage
  resize();
  if (L && last) frame(.001, last / 1000);
};
new ResizeObserver(again).observe(only ? stage.parentElement : document.body);
resize();
const start = Math.max(0, order.indexOf(location.hash.slice(1)));
if (start) title(start);
if (start || calm() || only) scroll.jump(L.first[order[start]]);
else begun = 0;
// the first second has shown her already: she does not come out of the light a second time
if (alone) her.all[order[start]].there = alone;
// letters that were written before their typeface had come are written again
const rewrite = () => {
  back.renew();
  front.renew();
  again();
};
document.fonts.ready.then(rewrite);
document.fonts.addEventListener('loadingdone', rewrite);
requestAnimationFrame(tick);

// for trying things out in the console: aspera.hold(2.5) stops between two scenes
globalThis.aspera = {
  ...globalThis.aspera,
  scroll,
  name,
  her,
  get layout() { return L; },
  get here() { return order[here]; },
  frame,
  hold(t) {
    scroll.jump(typeof t === 'string' ? L.first[t] : t);
    scroll.step = () => {};
    name.finish();
    scroll.moving = true;
  }
};
