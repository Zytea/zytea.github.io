/* The pages made for reading. They scroll like any page. This script adds a few things:

     the line      it hangs from the name in the corner, runs down beside the text and sends a branch to every
                   heading. The red star on it shows how far you have read
     the drawings  plates.js keeps them going while they are in sight
     topics        the topics of a repo are joined to a constellation
     reading on    before a repo or a post ends, the next one is put underneath, and the address goes with you
     the door      at the end of a page with a scene the next room rises, and whoever goes on scrolling walks in
     Sky           on that page the scrolling carries you away through the universe; on the page of her paintings,
                   from one to the next

   A page that begins with a scene has the stage on top of it; main.js runs that. */
import {
  $, $$, TAU, clamp, clock as clockAt, fit, fourStar, make, mix, setText, smooth, stageSize, wrap
} from './draw.js';
import { index } from './index.js';
import { writeMark } from './mark.js';
import { plates } from './plates.js';

const root = document.documentElement;
// too late: the page is plain text by now, see parts.mjs
if (!globalThis.staged()) await new Promise(() => {});
globalThis.aspera ||= {};
const top = $('.asp-top'),
  read = $('.asp-read'),
  trunk = $('.asp-trunk'),
  corner = $('.asp-corner'),
  nav = $('.asp-nav'),
  room = $('.asp-room'),
  walks = document.body.matches('.is-gallery'),
  dive = walks || document.body.matches('.is-dive'),
  scene = $('.asp'),
  door = $('.is-door'),
  dial = $('.asp-dial'),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
aspera.plates = plates();
/* The words end before they reach the list of scenes: the lower edge of the room lies over them there, a second time
   and in the same place, so nobody sees where it begins */
const floor = room && !dive && make('div', 'asp-floor'), rooms = [room];
if (floor) {
  rooms.push(room.cloneNode(true));
  floor.setAttribute('aria-hidden', 'true');
  floor.append(rooms[1]);
  nav?.before(floor);
}

// ---------- the first moment. The painting is there before the stage is; as soon as the stage shows it too, it steps
// back behind the text
if (top) {
  const stands = () => {
    root.classList.add('is-awake');
    setTimeout(() => root.classList.remove('is-waking'), 650);
  };
  const lit = new Promise(ok => addEventListener('dusk', ok, { once: true }));
  Promise.all([lit, $('.asp-room img')?.decode().catch(() => {})]).then(() => setTimeout(stands, 1000));
  import('./main.js').then(
    // whoever came through a door has the name before their eyes already
    () => { if (root.classList.contains('is-through')) aspera.name.finish(); },
    e => globalThis.plain?.(e)
  );
}

// ---------- the line
const [INK, LIGHT, RED, GROUND] = ['--ink', '--light', '--red', '--ground']
    .map(n => getComputedStyle(root).getPropertyValue(n).trim()),
  bar = $('[name=theme-color]'),
  roomy = bar.content;                          // the colour of the room, see parts.mjs
let P = null, stops = [], soft = [], asked = false, shelf = null, ship = null;
function measure() {
  if (!read || !trunk) return;
  const was = P,
    size = stageSize(innerWidth, innerHeight),
    { phone, low } = size,
    // the name is as large as on the stage: L.small in layout.js, and k, how much smaller the stage is shown
    k = top ? size.k : 1,
    u = (phone ? 2.2 * Math.min(1, innerWidth / k / 390) : clamp(innerWidth / k / 460, 2.7, 4)) * k,
    s = size.s * size.k;
  root.style.setProperty('--su', u.toFixed(2) + 'px');
  root.style.setProperty('--s', s.toFixed(4));
  const left = phone ? 14 - 9 * u : 26 * s;
  root.style.setProperty('--left', left.toFixed(1) + 'px');
  const x = left + 9 * u,
    words = $('.asp-words, .asp-rows, .asp-places, .asp-wall, .asp-next', read),
    gap = phone ? 7 : 16,
    to = (words ? words.getBoundingClientRect().left : 60) - gap,
    box = read.getBoundingClientRect(),
    y0 = scrollY;                                       // not before: a page that gets shorter is moved up meanwhile
  // the drawing that stands between the line and this heading
  const between = e => {
    const drawing = !phone && $('.asp-plate', e.closest('.is-left') || e);
    return drawing && drawing.getBoundingClientRect().left < e.getBoundingClientRect().left - 40 && drawing;
  };
  const knots = $$('h2, h3, [data-knot]', read)
    .filter(e => e.offsetParent && !e.closest('.asp-no-knot, details:not([open])') &&
      !(e.tagName === 'H3' && between(e)))
    .map(e => {
      // a repo stands where there is room: the branch goes there, or to its drawing when that comes first
      const place = e.closest('.asp-place'),
        plate = between(e),
        // a drawing that stays while its text goes by counts where it starts
        r = (plate && plate.closest('.asp-part') || plate || e).getBoundingClientRect(),
        size = parseFloat(getComputedStyle(e).fontSize),
        // the middle of a drawn letter is 2.6 units below the edge of its picture
        lines = !plate && $('.letters', e),
        drawn = lines && lines.getBoundingClientRect();
      return {
        y: y0 + (lines
          ? drawn.top + drawn.height / lines.style.getPropertyValue('--h') * 2.6
          : r.top + (plate ? plate.offsetHeight : e.dataset.knot === 'middle' ? r.height : Math.min(r.height, size * 1.2)) / 2),
        to: plate ? r.left + 4 : place ? r.left - gap : to,
        deep: e.tagName === 'H3' && !place ? 1 : 0
      };
    })
    .sort((a, b) => a.y - b.y);
  P = {
    phone,
    low,
    u,
    x,
    knots,
    from: box.top + y0,
    end: (door || read).getBoundingClientRect()[door ? 'top' : 'bottom'] + y0,
    last: root.scrollHeight - innerHeight,
    stage: top ? top.offsetHeight : 0,
    dial: !phone && dial ? dial.getBoundingClientRect().top + y0 : 1e9,
    navH: nav?.offsetHeight || 46,
    wide: Math.ceil(Math.max(to, ...knots.map(k => k.to)) + 6),
    w: root.clientWidth,
    h: innerHeight,
    y: y0
  };
  if (door) hang();
  if (dive) chapters();
  ship?.();
  P.marks = marks();
  if (was && was.w !== P.w) goOn(was);
  Object.assign(trunk.style, { width: (dive ? innerWidth : P.wide) + 'px', height: P.h + 'px' });
  draw();
}
// what can be found again whatever the width, each with its height: the stage, the texts, where the parts of a journey
// begin and end, and the door
function marks() {
  const texts = $$(':is(h1, h2, h3, p, li, pre, table):not(.is-door *)', read).map(e => {
    const { top, height } = e.getBoundingClientRect();
    return height && [top + scrollY, height];
  });
  return [top && [0, P.from], ...texts, ...stops.flatMap(([from, to]) => [[from, 0], [to, 0]]), door && [P.last, 0]];
}
// Another width, other lines: a phone was turned, or a window pulled narrower. The words one was reading stay where they
// were in the window. was: how everything stood before
function goOn({ y, h, last, marks }) {
  const far = Math.min(.4, y / h), at = y + far * h;                          // at this height one reads
  let to = P.last - (last - y) / h * P.h;                                     // the door: as far open as before
  if (!door || at < last) {
    // the text that stands there; or else the last one above and the first one below
    let on = null, above = [0, 0, 0, 0], below = null;
    marks.forEach((m, i) => {
      const now = P.marks[i];
      if (!m || !now) return;
      const pair = [m[0], m[1], ...now];
      if (m[0] > at) { if (!below || m[0] < below[0]) below = pair; }
      else if (m[0] + m[1] > at) { if (!on || m[0] >= on[0]) on = pair; }
      else if (m[0] + m[1] >= above[0] + above[1]) above = pair;
    });
    const from = above[2] + above[3], gone = at - above[0] - above[1];
    to = (on ? on[2] + (at - on[0]) / on[1] * on[3]
      : below ? mix(from, Math.max(from, below[2]), gone / (below[0] - above[0] - above[1]))
      : from + gone) - far * P.h;
  }
  scrollTo({ top: to, behavior: 'instant' });
}
function draw() {
  asked = false;
  if (!P) return;
  P.y = scrollY;
  const { x, knots, phone, h, u, navH } = P,
    y = scrollY,
    // how far the door is open, and where the light or the dark behind it ends above: from nothing to all of it
    open = door ? clamp(1 - (P.last - y) / h, 0, 1) : 0,
    edge = [(1 - 1.5 * open) * h, (1.5 - 1.5 * open) * h],
    dark = door?.matches('.is-dark'),
    risen = at => at > (edge[0] + edge[1]) / 2;
  if (y > 8) root.classList.remove('is-waking');
  if (door) {
    door.classList.toggle('is-near', P.last - y < h * 2.6);
    door.firstChild.classList.toggle('is-dusk', dark && open > .44);
    root.style.setProperty('--open', open.toFixed(3));
    // a title at the left edge first stands beside the line, and goes to its place when the name has passed
    if (P.title) P.title.style.translate = `${(P.aside * (1 - smooth(.68, .96, open))).toFixed(1)}px 0`;
  }
  // the list of scenes at the bottom: light in a room at dusk, dark in the daylight that comes up with the text
  const moved = y > 3,
    dusk = dive ? !walks : scene?.classList.contains('is-dusk') && !moved,
    night = risen(h - navH / 2) ? dark : dusk;
  if (top && !walks) nav.classList.toggle('is-dusk', night);
  // a line that stands before the light and before the dark at once: ink in the one, light in the other
  const across = (c, above, below, at = y => y) => {
    const g = c.createLinearGradient(0, at(edge[0]), 0, at(edge[1]));
    g.addColorStop(.3, above);
    g.addColorStop(.7, below);
    return g;
  };
  if (dive) {
    if (door) home(open, across);
    travel();
    return;
  }
  floor?.classList.toggle('is-on', (!top || moved) && !risen(h - navH / 2));
  // where the name on the stage has moved up to the corner, the one in the corner takes over. At the door it slides
  // down along the line, to where it stands on the next page
  const c = fit(trunk, P.wide, h, 2),
    colour = dark && open ? across(c, INK, LIGHT) : INK,
    end = Math.max(1, P.end - h - P.from + (top ? h * .5 : 0)),
    k = clamp((y - (top ? P.from - h * .5 : 0)) / end, 0, 1),
    gone = !top || y > P.stage - navH - 11 * u - 22,
    slid = smooth(.2, 1, open) * (h - navH - 11 * u - 22),
    down = phone ? -20 : gone ? 22 + 18 * u + slid : -20,
    // the line hangs on the name: on the stage first, then in the corner. On a phone it begins with the text
    first = Math.max(-20, gone && !phone ? down : top ? P.stage - y - (phone ? 0 : 2) : phone ? 14 + 18 * u - y : down),
    last = door ? h + 99 : knots.length ? knots.at(-1).y - y : h,
    from0 = phone ? .16 : .24,
    star = Math.min(
      h
        * (
          shelf
            ? from0 + (.46 - from0) * smooth(0, h * 2, y)
              + (read.dataset.next ? 0 : .36 * smooth(P.end - h * 3.4, P.end - h, y))
            : mix(from0, .82, k) + .3 * smooth(.3, .9, open)
        ),
      last
    ),
    slope = phone ? 9 : 14;
  if (first < h) { // read: a full line. Not yet read: a thin one
    const there = phone ? 1 - smooth(.25, .6, open) : 1;          // on a phone the next page has no line here
    const run = (a, b, wide, alpha) => {
        if (b <= a) return;
        c.globalAlpha = alpha * there;
        c.lineWidth = wide;
        c.strokeStyle = colour;
        c.lineCap = 'butt';
        c.beginPath();
        c.moveTo(x, a);
        c.lineTo(x, b);
        c.stroke();
      },
      tail = last - slope * 4 / 3,
      from = Math.max(first, -20);
    run(from, Math.min(star, tail, h + 20), phone ? 1.5 : 1.9, 1);
    run(Math.max(star, from), Math.min(tail, h + 20), 1.1, .3);
    c.lineJoin = 'miter';
    for (const n of knots) {
      const at = n.y - y;
      if (at < -40 || at > h + 40) continue;
      const seen = at <= star + 2, soft = phone ? 1 : smooth(down - 10, down + 34, at - slope * 4 / 3);
      if (soft <= 0) continue;
      c.globalAlpha = (seen ? 1 : .34) * soft;
      c.lineWidth = seen ? (phone ? 1.5 : 1.9) : 1.1;
      c.strokeStyle = colour;
      c.beginPath();
      c.moveTo(x, at - slope * 4 / 3);
      c.lineTo(x + slope, at);
      c.lineTo(n.deep && !phone ? n.to - 14 : n.to, at);
      c.stroke();
    }
    if (star > first + 4) {
      c.globalAlpha = there;
      const g = c.createRadialGradient(x, star, 0, x, star, 26);
      g.addColorStop(0, 'rgba(255,196,120,.42)');
      g.addColorStop(1, 'rgba(255,214,140,0)');
      c.fillStyle = g;
      c.fillRect(x - 26, star - 26, 52, 52);
      c.beginPath();
      fourStar(c, x, star, phone ? 12 : 17, phone ? 4 : 5.4);
      c.fillStyle = RED;
      c.fill();
    }
  }
  c.globalAlpha = 1;
  if (corner) {
    corner.classList.toggle('is-on', gone);
    corner.classList.toggle('is-light', !!dark && risen(22 + 9 * u + (phone ? 0 : slid)));
    corner.style.transform = slid && !phone ? `translateY(${slid.toFixed(1)}px)` : '';
  }
  if (top) {
    scene.classList.toggle('is-past', gone && !phone);
    scene.classList.toggle('is-read', y > 40);
    // the bar round the page on a phone: like the room, until the daylight has come up to it
    const tone = y > P.stage / 2 ? GROUND : roomy;
    if (bar.content !== tone) bar.content = tone;
  }
  // the room goes with the scene. On Now it comes back later: the courses stand round the clock that is painted there
  const away = clamp(y / h, 0, 1) * (1 - .8 * smooth(h, h * .2, P.dial - y));
  for (const r of room ? rooms : []) {
    r.style.setProperty('--gone', away.toFixed(3));
    if (!top && !still) r.style.transform = `translateY(${(-Math.min(y, h * 6) * .025).toFixed(1)}px)`;
  }
}
const soon = () => {
  if (!asked) { asked = true; requestAnimationFrame(draw); }
};
addEventListener('scroll', () => { soon(); if (shelf) follow(); }, { passive: true });
addEventListener('dusk', measure);
addEventListener('resize', measure);
if (read) new ResizeObserver(measure).observe(read);
document.fonts.ready.then(measure);
measure();

// ---------- Sky, and her paintings: each chapter belongs to one step. Between two of them you travel, and beside the
// words about what lies on the way you drift past it. The ruler takes you to a chapter
if (dive) {
  const chapters = $$('.asp-chapter:not(.is-way)');
  $$('.asp-ruler button').forEach((b, i) => b.addEventListener('click', () => chapters[i]?.scrollIntoView({
    behavior: still ? 'auto' : 'smooth'
  })));
}
// the words fade before they reach the list of scenes below, and what stands above. A mask does it that stays where
// the window is
function chapters() {
  const y = scrollY;
  root.style.setProperty('--h', P.h + 'px');
  soft = $$('.asp-chapter .asp-words, .asp-next:not(.is-door), .asp-foot', read).map(e => {
    e.classList.add('is-soft');
    const r = e.getBoundingClientRect();
    return { e, y: r.top + y, h: r.height };
  });
  // where each begins and ends on the page, and where one is then on the journey. The title of the page is at 0
  let n = 0;
  stops = soft.filter(s => s.e.matches('.asp-words')).map(s => {
    const pad = parseFloat(getComputedStyle(s.e).paddingTop),
      [a, b] = s.e.parentElement.dataset.stay?.split(' ').map(z => +z + 1) || [++n, n];
    return [s.y + pad, s.y + s.h - pad, s.e, a, b];
  });
}
function travel() {
  for (const s of soft) {
    const y = scrollY - s.y;
    if (y > -P.h * 1.5 && y < s.h + P.h * .5) s.e.style.setProperty('--y', y.toFixed(0) + 'px');
  }
  // can one read words in the window? The first and the last 60 pixels of a piece are empty, and a line has half its
  // strength 146 pixels above the lower edge and 137 under the upper one (--veil in page.css). Under the ring of a phone
  // the words are in nobody's way: one looks at the picture together with the title
  const [low, high] = P.phone ? [P.h * .42, 137] : P.low ? [80, 67] : [146, 137];
  document.body.classList.toggle(
    'is-over',
    soft.some(s => s.y + 66 < scrollY + P.h - low && s.y + s.h - 66 > scrollY + high)
  );
  if (!stops.length || !aspera.scroll) { if (!aspera.scroll) setTimeout(soon, 120); return; }
  const eye = scrollY + P.h * (P.phone ? .9 : .8);
  let t = 0;
  if (eye < stops[0][0]) t = clamp(scrollY / (stops[0][0] - eye + scrollY), 0, 1);
  else
    for (let i = 0; i < stops.length; i++) {
      const [from, to, , a, b] = stops[i], next = stops[i + 1];
      t = mix(a, b, clamp((eye - from) / (to - from), 0, 1));
      if (!next || eye <= to) break;
      if (eye < next[0]) {
        // while its words are there one stays where they are about. The journey begins when the last line has left
        const way = next[0] - to, k = (eye - to) / way;
        t = mix(b, next[3], walks ? smooth(.4, .96, k) : smooth((eye - scrollY - high + 17) / way, 1, k));
        break;
      }
    }
  if (!travel.begun) { travel.begun = true; aspera.scroll.jump(t); }
  aspera.scroll.go(t);
  // whoever stops between two of her paintings gets one of them, and not the empty light in between
  // and the words go with their painting
  if (walks) {
    clearTimeout(travel.rest);
    travel.rest = setTimeout(() => aspera.scroll.go(Math.round(t)), 180);
    stops.forEach(([, , e], i) => e.classList.toggle('is-gone', Math.round(t) !== i + 1));
  }
}

// ---------- the ship goes past the words about it
const decks = $('.asp-decks');
if (decks) import('./flyby.js').then(({ flyby }) => { ship = flyby(decks, still); ship(); });

// ---------- the clock with the courses of this term: its hand goes from one to the next, and the drawing there wakes
// up. It comes to the one you point at
const hours = $$('.asp-hours li');
if (hours.length) {
  const clock = $('.asp-hours'), n = hours.length;
  let on = 0, turn = 0, held = false;
  const go = i => {
    on = i;
    turn += wrap(((i + .5) / n - turn) * TAU) / TAU;                          // the short way round
    clock.style.setProperty('--turn', turn.toFixed(4));
    hours.forEach((e, j) => $('.asp-plate', e)?.classList.toggle('is-up', j === i));
  };
  go(0);
  hours.forEach((e, i) => {
    e.addEventListener('pointerenter', () => { held = true; go(i); });
    e.addEventListener('pointerleave', () => { held = false; });
    e.addEventListener('focusin', () => go(i));
  });
  if (!still) setInterval(() => { if (!held && !clock.contains(document.activeElement)) go((on + 1) % n); }, 4200);
}

// the chronometer among the credits shows the time that the site goes by
const hands = $('.asp-hands');
if (hands) {
  const set = () => {
    const [h, m] = clockAt(Date.now()).hm.split(':');
    hands.style.setProperty('--h', ((h % 12) / 12 + m / 720).toFixed(4));
    hands.style.setProperty('--m', (m / 60).toFixed(4));
  };
  set();
  setInterval(set, 20000);
}

// ---------- reading on. After the last one there is a real end: the link that stands there leads to the first
let pause = 0, busy = false;
if (read?.dataset.next && !top) {
  shelf = [{ e: $('.asp-part', read), path: location.pathname, title: document.title }];
  history.scrollRestoration = 'manual';
  // come back to where you were: after a reload, and with Back or Forward after a footnote
  const into = history.state?.into;
  if (into > 0) requestAnimationFrame(() => scrollTo(0, into));
  addEventListener('popstate', ({ state }) => {
    // the parts of a page that was put underneath carry its name before their own
    const p = shelf.find(p => p.path === location.pathname),
      name = decodeURIComponent(location.hash.slice(1)),
      part = document.getElementById(location.pathname.split('/').at(-2) + '--' + name) || document.getElementById(name);
    clearTimeout(pause);
    if (!p) location.reload();
    // the browser itself goes to whatever has that name, right after this. So this has to wait for a moment
    else if (state?.into === undefined && part) requestAnimationFrame(() => part.scrollIntoView());
    else scrollTo(0, scrollY + p.e.getBoundingClientRect().top + (state?.into || 0));
  });
}
// which one is being read? The address in the browser is always the one you can pass on, also with the Share button
// of a phone
function follow() {
  if (P && scrollY + innerHeight * 2.6 > P.end) more();
  clearTimeout(pause);
  pause = setTimeout(
    () => {
      const top = p => p.e.getBoundingClientRect().top,
        p = shelf.findLast(p => top(p) < innerHeight * .4) || shelf[0],
        own = $('link[rel=canonical]');
      history.replaceState(
        { into: Math.round(-top(p)) },
        '',
        p.path + (p.path === location.pathname ? location.hash : '')
      );
      document.title = p.title;
      if (own) own.href = new URL(p.path, own.href);
    },
    160
  );
}
async function more() {
  const path = read.dataset.next;
  if (busy || !path) return;
  if (shelf.some(p => p.path === path)) { delete read.dataset.next; return; }
  busy = true;
  try {
    const res = await fetch(path);
    if (!res.ok) throw Error(res.status);
    const doc = new DOMParser().parseFromString(await res.text(), 'text/html'),
      e = document.adoptNode($('.asp-part', doc)),
      link = $('.asp-next', doc),
      next = $('.asp-read', doc).dataset.next,
      key = path.split('/').at(-2) + '--';
    // two pages in one: no name may be there twice
    for (const a of $$('a[href^="#"]', e)) {
      const to = a.getAttribute('href');
      a.setAttribute('href', a.matches('.here') ? path + to : '#' + key + to.slice(1));
    }
    for (const n of $$('[id]', e)) n.id = key + n.id;
    const h1 = $('h1', e), h2 = make('h2');
    if (h1) {
      for (const { name, value } of h1.attributes) h2.setAttribute(name, value);
      h2.append(...h1.childNodes);
      h1.replaceWith(h2);
    }
    const end = $('.asp-next', read);
    end.before(e);
    link ? end.replaceWith(link) : end.remove();
    if (next) read.dataset.next = next; else delete read.dataset.next;
    shelf.push({ e, path, title: doc.title });
    dress(e);
    plates(e);
  } catch { delete read.dataset.next; }
  // no connection: the plain link is still there
  busy = false;
}

// ---------- the door. Behind it is a page of its own, with an address of its own. Its title is measured where it
// stands there, and comes up with the text until it is in that place
function hang() {
  door.firstChild.classList.toggle('is-phone', P.phone);
  door.firstChild.classList.toggle('is-low', P.low);
  door.style.setProperty('--nh', P.navH + 'px');
  const t = $('.asp-title', door);
  if (!t) return;
  t.style = 'position: absolute';
  const x = t.offsetLeft, y = t.offsetTop, w = Math.ceil(t.getBoundingClientRect().width);
  t.style = `inset: ${y}px auto auto; margin-left: ${x}px; width: ${w}px`;
  P.title = t;
  P.aside = Math.max(0, parseFloat(getComputedStyle($('.asp-foot', read)).marginLeft) - x);
}
// the door after Sky leads home, and the name is written while you go through it, where it stands on the front page
function home(open, across) {
  const { mark: m, stem, k: z } = aspera.layout || {}, k = clamp((open - .42) / .56, 0, 1),
    c = fit(trunk, innerWidth, P.h, 2);
  if (!m || !k) return;
  // writeMark counts in units of the name. In a small window all of the stage is shown smaller
  c.fillStyle = k < 1 ? across(c, LIGHT, INK, y => (y / z - m.y) / m.u) : INK;
  c.save();
  c.scale(z, z);
  writeMark(c, { ...m, w: .52 }, { l: -20, r: innerWidth / z + 20, b: stem }, k);
  c.restore();
}
// whoever goes on scrolling walks in, as soon as the wheel or the finger rests. Not after a jump to the end, with the
// End key or the scroll bar, and not when somebody wants nothing to move by itself: then it is a link
let pushed = -1e4, rest = 0, touching = false;
function enter() {
  // with Back you come to the last lines again, and not to the open door
  history.scrollRestoration = 'manual';
  history.replaceState({ out: true }, '');
  // a word for the next page, which reads it and forgets it: see parts.mjs
  window.name = 'through';
  location.assign($('a', door).href);
}
function back() {
  if (!history.state?.out) return;
  history.replaceState(null, '');
  const lines = () => scrollTo(0, root.scrollHeight - innerHeight * 2.05);
  lines();
  document.fonts.ready.then(lines).then(() => { history.scrollRestoration = 'auto'; });
}
if (door) {
  // the page behind it is fetched when you come near, so that nobody stands before a closed door
  new IntersectionObserver(([{ isIntersecting }], near) => {
    if (!isIntersecting) return;
    near.disconnect();
    Object.assign(document.head.appendChild(make('link')), { rel: 'prefetch', href: $('a', door).href });
  }, { rootMargin: '150% 0px' }).observe(door);
  const waits = () => {
      clearTimeout(rest);
      rest = setTimeout(() => {
        if (!touching && !index.open && scrollY > P.last - 2 && performance.now() - pushed < 4000) enter();
      }, 360);
    },
    push = () => { pushed = performance.now(); waits(); },
    how = { passive: true };
  if (!still) {
    addEventListener('wheel', e => { if (e.deltaY > 0 && !e.ctrlKey) push(); }, how);
    // a finger that goes up, not one that goes to the side
    let from = null;
    addEventListener('touchstart', ({ touches: [a, b] }) => { from = b ? null : [a.clientX, a.clientY]; }, how);
    addEventListener('touchmove', ({ touches: [a] }) => {
      touching = true;
      if (from && from[1] - a.clientY > Math.abs(a.clientX - from[0])) push();
    }, how);
    addEventListener('touchend', () => { touching = false; waits(); }, how);
    // with any other key one wants to go somewhere else
    addEventListener('keydown', e => { if (['ArrowDown', 'PageDown', ' '].includes(e.key)) push(); else pushed = -1e4; });
    addEventListener('scroll', waits, how);
  }
  $('a', door).addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    enter();
  });
  addEventListener('pageshow', back);
  back();
}

// ---------- a name further down is drawn when you get there, and a picture on the wall is hung up
const arrives = new IntersectionObserver(list => {
  for (const { target: e, isIntersecting } of list)
    if (isIntersecting) { e.classList.remove('is-ahead'); arrives.unobserve(e); }
}, { rootMargin: '0px 0px -9%' });

function dress(root) {
  for (const e of $$('.asp-read .letters, .asp-wall li', root))
    if (!still && e.getBoundingClientRect().top > innerHeight) { e.classList.add('is-ahead'); arrives.observe(e); }

  // ---------- topics: a line from star to star, as far as they stand in one row
  for (const list of $$('.asp-path', root)) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
      path = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path'));
    svg.setAttribute('aria-hidden', 'true');
    list.append(svg);
    new ResizeObserver(() => {
      let d = '', row = null, was = null;
      for (const li of $$('li', list)) {
        const x = li.offsetLeft + 5, y = li.offsetTop + parseFloat(getComputedStyle(li).getPropertyValue('--y')) + 9;
        if (row !== null && Math.abs(li.offsetTop - row) < 6) {
          const l = Math.hypot(x - was[0], y - was[1]), a = (x - was[0]) / l, b = (y - was[1]) / l;
          d += `M${(was[0] + a * 9).toFixed(1)} ${(was[1] + b * 9).toFixed(1)}L${(x - a * 9).toFixed(1)} ${(y - b * 9).toFixed(1)}`;
        }
        row = li.offsetTop;
        was = [x, y];
      }
      path.setAttribute('d', d);
    }).observe(list);
  }

  // ---------- small conveniences: copy a program with one click
  for (const box of $$('.code', root)) {
    const b = make('button', '', 'Copy');
    b.type = 'button';
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText($('code', box).textContent);
        setText(b, 'Copied');
      } catch { setText(b, 'Select it by hand'); }
      setTimeout(() => setText(b, 'Copy'), 1600);
    });
    box.append(b);
  }
}
dress(document);
