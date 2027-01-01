/* The way outward, on /sky/. One window stays and the texts go past it. At first it is an observatory at night; one leaves it
   through the opening of the dome, and from there on scrolling is moving away. While a text is there the picture rests at its
   step. Between two of them it travels, and everything on the way passes at its own distance. The farther out, the redder the
   light of the window. The universe itself is in universe.js, and how the page is put together in tools/sky.mjs. */
import { above } from './above.js';
import { $, $$, PI, RAD, ZONE, clamp, density, mix, setText, smooth } from './draw.js';
import { orbit } from './orbit.js';
import { pensOn } from './pen.js';
import { rgb } from './star.js';
import { MOON, STEPS, placed } from './steps.js';
import { CENTRE, camera, galactic, grown, universe } from './universe.js';

// what the layers draw with: see universe.js. The dark behind them is that of their step
const COLOURS = { ink: '#f5f4f2', ours: '#ff6a48', gold: '#ead2a4', blue: '#b6c5db', pink: '#e3a3b5', haze: '#b9b8cc' };
const calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 1000px) and (min-height: 501px)'),
  stage = $('#stage'), cloth = $('#sky'), tags = $('#tags'), ruler = $('#ruler'), hello = $('.hello'), last = $('.return'), gazer = $('.gazer'), quote = $('blockquote', last), told = $('.told', last), sheet = $('.window'),
  steps = $$('.step'), texts = $$('.step, .between'), things = $$('.thing'), painted = $('.of-milky-way'), links = $$('a', ruler), near = $('.near', ruler), far = $('.far', ruler),
  airs = $$('.airs').map(e => [...e.children]),
  { back, front, ...paper } = pensOn(cloth), sky = universe(tags, { colours: COLOURS }), stars = above(),
  LOG = STEPS.map(s => Math.log10(s.ly)), FROM = Math.log10(MOON), LAST = STEPS.length - 1,
  LIGHTS = STEPS.map(s => ({ night: rgb(s.night), glow: rgb(s.glow) }));

let W = 0, H = 0, deep = 0, high = 0, unit = 1, dpr = 1, edge = 0, body = 0,   // the window; deep: how far down its picture goes, edge: where the ruler is, body: how far the words reach
  brief = false,                                                     // in a small ring every name is said in one language only
  type = 1.2,                                                        // how large the names are
  poses = {}, road = [], lean = [], spots = [], rests = [], shots = [], halts = [], stay = 1,
  L = null, z = 0, turn = 0, spin = 0, days = 0, apart = false, mouse = null,
  dirty = true, was = performance.now(), slow = 0, drawn = 0;

// A drawing that is farther away than a window is switched off. Otherwise the browser goes on painting it, thousands of dots, until its room for pictures
// is full, throws it away and begins again, and every turn of the wheel stutters
const away = new IntersectionObserver(l => { for (const e of l) e.target.classList.toggle('is-away', !e.isIntersecting); }, { rootMargin: '100% 0px' });
for (const t of things) away.observe(t);

/* ---------- where the ring is: hello in the opening of the dome, where it comes from; rest beside a text; roam on the way; bye
   at the end, before her eyes. OUT: so far its strokes reach. BALL: the steps that are round from every side.
   VIEWS: from where one looks at each step, so that every one of them is a picture of its own and the window swings round on the way.
     tilt    how far one looks down on its plane, and how far that leans, in degrees
     large   how large it is, against a ring that has room between the words and the ruler
     moved   how far its middle lies to the right and down, as parts of that ring
     lit     where on the ring the light stands: 0 is in front, 90 on the right, in degrees
   The nearest stars stand on stalks, so one sees them almost from the side. The Milky Way is seen from above, and larger than the window */
const OUT = 1.045, BALL = [2, 6], VIEWS = [
    { tilt: [52, 13], lit: 38 },
    { tilt: [30, 8], large: 1.1, moved: [-.02, .16], lit: 30 },
    { tilt: [45, 16], lit: 38 },
    { tilt: [76, 20], large: 1.2, moved: [.16, 0], lit: 10 },
    { tilt: [44, -16], lit: 78 },
    { tilt: [32, -12], large: 1.12, moved: [.03, .04], lit: 60 },
    { tilt: [50, 13], lit: 38 }
  ].map(({ tilt, large = 1, moved = [0, 0], lit }) => ({ tilt: tilt.map(v => v * RAD), large, moved, lit: lit * RAD })),
  // how high the ring of a step is, if it is 1 wide to every side
  FLAT = VIEWS.map(({ tilt: [inc, roll] }) => Math.hypot(Math.sin(inc) * Math.cos(roll), Math.sin(roll)) * OUT);
function size() {
  W = stage.clientWidth;
  H = stage.clientHeight;
  deep = cloth.clientHeight;
  heard = '';
  dpr = density();
  const s = small.matches;
  high = innerHeight;
  unit = s ? W / 960 : Math.min(W / 1600, (H + 40) / 832, 1.75);
  const side = s ? 0 : (W - 1600 * unit) / 2;
  if (s) {
    const free = H - 96, all = FLAT.map((flat, i) => BALL.includes(i) ? Math.min(W * .45, free / 2.06) : Math.min(W * .46, free / (2 * flat))), r = Math.min(...all), ball = all[LAST], cy = 6 + free / 2;
    edge = W;
    body = 0;
    brief = r < 210;
    poses = { rest: all.map(r => ({ cx: W / 2, cy, r })), roam: all.map(r => ({ cx: W / 2, cy, r })), hello: { cx: W / 2, cy, r: r * .3 }, bye: { cx: W / 2, cy, r: ball } };
  } else {
    brief = false;
    edge = $('.along').clientWidth - ruler.offsetWidth;
    body = $('.rim', steps[0]).getBoundingClientRect().right - 20 * unit;
    const r = Math.min((edge - 14 - body + 84 * unit) / 2 / OUT, .53 * H), ball = Math.min(r * .95, .47 * H),
      // at the end it hangs between her face and the couplet, and above its translation
      [o, line, below] = [$('.pane', last), quote, told].map(e => e.getBoundingClientRect()), face = gazer.offsetLeft + .565 * gazer.offsetWidth,
      hung = Math.min(.305 * H, (line.left - o.left - face - 34) / 2, (below.top - o.top - .08 * H - 14) / 2);
    poses = {
      rest: VIEWS.map(({ large, moved: [x, y] }, i) => ({ cx: edge - 14 - r * OUT + x * r, cy: H * .535 + y * r, r: BALL.includes(i) ? ball : r * large })),
      roam: VIEWS.map((_, i) => ({ cx: mix(side, edge, .53), cy: H * .5, r: (BALL.includes(i) ? .47 : .56) * H })),
      hello: { cx: W * .5, cy: H * .47, r: .13 * H },
      bye: { cx: line.left - o.left - 18 - hung, cy: H * .08 + hung, r: hung }
    };
  }
  /* the road: [where the page stands, how far out one is then]. A text begins to be read when its top has come up to the first of
     these parts of the window, and is done when its lower end has passed the second. At a step one stands still meanwhile, and
     between two of them one goes on. In small windows the words lie under the picture. Whoever wants less motion does not
     travel: there the picture changes from one of the halts to the next */
  const [to, from] = s ? [.66, .86] : [.42, .6], box = e => { const t = e.getBoundingClientRect().top + scrollY; return [t, t + e.offsetHeight]; };
  stay = Math.max(hello.offsetHeight - high, .7 * high);
  road = [[0, FROM]];
  spots = [];
  rests = [];
  halts = [[-1, FROM]];
  shots = things.map(box);
  for (const e of $$('.step, .between, .thing')) {
    const [t, b] = box(e), a = t - to * high, d = Math.max(b - from * high, a + 1);
    if (e.matches('.thing')) {
      const l = Math.log10(e.dataset.ly);
      road.push([(t + b) / 2 - high / 2, l]);
      halts.push([t - .6 * high, l]);
      continue;
    }
    const step = e.matches('.step'), [l0, l1] = step ? [LOG[spots.length], LOG[spots.length]] : [e.dataset.from, e.dataset.to].map(Math.log10);
    if (step) spots.push([a, d]);
    rests.push([a, d]);
    road.push([a, l0], [d, l1]);
    halts.push([a, (l0 + l1) / 2]);
  }
  for (let i = 1; i < road.length; i++) road[i][0] = Math.max(road[i][0], road[i - 1][0] + 1);
  // it neither stops nor turns back between two of these places
  const m = road.slice(1).map((p, i) => (p[1] - road[i][1]) / (p[0] - road[i][0]));
  lean = road.map((_, i) => i && i < m.length && m[i - 1] * m[i] > 0 ? 2 * m[i - 1] * m[i] / (m[i - 1] + m[i]) : 0);
  type = W < 700 ? 1.12 : 1.2 * clamp(unit, 1, 1.35);
  tags.style.setProperty('--type', type);
  sky.lay();
  dirty = true;
}

/* where one is now: far, the distance; free: 1 on the way, 0 beside a text; here: 1 within the dome; bye: 1 at the end; shot: how
   much of the window belongs to a photograph */
function where() {
  const y = clamp(scrollY, 0, road.at(-1)[0]);
  let j = 0, i = -1, k = -1;
  while (j < road.length - 2 && y >= road[j + 1][0]) j++;
  while (i < LAST && scrollY >= spots[i + 1][0]) i++;
  while (k < rests.length - 1 && scrollY >= rests[k + 1][0]) k++;
  const [y0, a] = road[j], [y1, b] = road[j + 1], h = y1 - y0, t = clamp((y - y0) / h, 0, 1), t2 = t * t, t3 = t2 * t,
    past = k < 0 ? 1e9 : scrollY - rests[k][1], left = i === LAST ? 0 : rests[k + 1][0] - scrollY;
  return {
    far: calm.matches ? halts.findLast(([y]) => scrollY >= y)[1]
      : a * (2 * t3 - 3 * t2 + 1) + lean[j] * h * (t3 - 2 * t2 + t) + b * (3 * t2 - 2 * t3) + lean[j + 1] * h * (t3 - t2),
    free: i === LAST ? 0 : smooth(high * .15, high * .7, past) * smooth(high * .05, high * .6, left),
    here: 1 - smooth(stay * .45, stay * 1.05, scrollY),
    bye: i === LAST ? smooth(0, high * .8, past) : 0,
    shot: Math.max(...shots.map(([t, b], i) => smooth(t - .6 * high, t - .1 * high, scrollY) * (things[i] === painted && !calm.matches ? smooth(b - .36 * high, b - .72 * high, scrollY) : smooth(b - .45 * high, b - .9 * high, scrollY))))
  };
}
/* The galaxy that is painted and the one that is drawn are the same. As soon as its words have been read, the painting tips back into the plane of
   the drawn one and gets smaller with it, as one moves away. Taken as 130,400 light-years wide and turned by 12 degrees, its arms lie on the
   arms that were measured: that is the best fit of all. Then it fades, and the measured stars are in its place */
const WIDE = 130.4, PLANE = [galactic(180, 0), galactic(90, 0)], COS = Math.cos(-12 * RAD), SIN = Math.sin(-12 * RAD);
function tip(at, core) {
  if (!painted) return;
  // where the page stands was asked at the beginning of the picture: asked once more, the browser would lay out everything again
  const y = draw.at, [t, b] = shots[things.indexOf(painted)], on = !calm.matches && y > t - high && y < b;
  if (on !== tip.on) { tip.on = on; painted.classList.toggle('is-tipping', on); }
  if (!on) return;
  const img = $('img', painted), pane = $('.pane', painted), q = pane.getBoundingClientRect(), o = stage.getBoundingClientRect(), w = img.offsetWidth, x0 = img.offsetLeft + w / 2, y0 = img.offsetTop + img.offsetHeight / 2,
    e = smooth(b - .98 * high, b - .5 * high, y), come = smooth(t - .62 * high, t - .16 * high, y), seen = come * smooth(b - .38 * high, b - .62 * high, y), free = mix(.94, 1.06, clamp((y - t + high) / (b - t), 0, 1)),
    // what a pixel of the painting is in the window, if it lies in the plane: to the right, and down
    [A, B] = PLANE.map(u => at(CENTRE.map((v, i) => v + u[i] * 1000)).map((v, i) => (v - core[i]) * WIDE / w)), [a, c] = [0, 1].map(i => -SIN * A[i] - COS * B[i]), [f, d] = [0, 1].map(i => COS * A[i] - SIN * B[i]),
    // the same as a turn, two lengths, and another turn: so it can begin upright, and nothing collapses on the way
    p = Math.hypot(a + d, c - f) / 2, r = Math.hypot(a - d, c + f) / 2, one = Math.atan2(c + f, a - d), two = Math.atan2(c - f, a + d), lean = (one + two) / 2, turned = (two - one) / 2,
    long = mix(free, p + r, e), high2 = mix(free, p - r, e), [cl, sl, ct, st] = [Math.cos(lean), Math.sin(lean), Math.cos(turned), Math.sin(turned)],
    m = [cl * long * ct - sl * high2 * st, sl * long * ct + cl * high2 * st, -cl * long * st - sl * high2 * ct, -sl * long * st + cl * high2 * ct],
    X = mix(q.left + x0, o.left + core[0], e), Y = mix(Math.max(0, q.top) + y0, o.top + core[1], e);
  img.style.transform = `matrix(${m.map(v => v.toFixed(5))},${(X - q.left - x0).toFixed(2)},${(Y - q.top - y0).toFixed(2)})`;
  painted.style.setProperty('--seen', seen.toFixed(3));
  painted.style.setProperty('--told', (come * smooth(b - .8 * high, b - 1.02 * high, y)).toFixed(3));
  // it hangs in a night of its own, as dark as that of the drawn one
  back.alpha = 1;
  if (seen > .01) back.pool([X - o.left, Y - o.top], [m[0] * w * .58, m[1] * w * .58], [m[2] * w * .58, m[3] * w * .58], [17, 15, 26, .92 * seen], .5);
}
const stepAt = l => {
  if (l <= LOG[0]) return 0;
  let i = 0;
  while (i < LAST - 1 && l > LOG[i + 1]) i++;
  return Math.min(LAST, i + (l - LOG[i]) / (LOG[i + 1] - LOG[i]));
};

/* ---------- the colours of the window: those of the next step come up over those of the last one, and names have an edge of the
   dark they stand on. The menu has the colour of the upper edge: wear.js reads it from here whenever the page moves, so it has to
   be that of the place where the page stands now, and not of the picture, which comes after it */
let shade = -1;
function air(z, to) {
  const i = Math.floor(z), f = z - i, at = Math.round(z), { top } = STEPS[Math.round(stepAt(to))];
  if (sheet.dataset.menu !== top) sheet.dataset.menu = top;
  for (const all of airs) all.forEach((e, j) => {
    const o = j === i ? 1 : j === i + 1 ? f : 0;
    if (e.o === o) return;
    e.o = o;
    e.style.opacity = o.toFixed(4);
    e.style.visibility = o ? 'visible' : 'hidden';
  });
  if (at === shade) return;
  shade = at;
  for (const e of [stage, ruler]) e.style.setProperty('--night', STEPS[at].night);
}

/* ---------- the ring: a round of deeper night, and round it a fine line of light with a stroke for every two degrees, a longer
   one for every ten. It is brightest where a light stands on it. Most steps lie in a plane; the globe of the constellations and
   all there is to see are balls, and there the ring goes round behind and in front. When you leave a step its ring gets as small
   as it really is from there, and that of the next one opens in the ring that comes down to you */
let pose = {}, discs = [];
const PARTS = 90;
function ring(pen, at, r, from, k, colour, light) {
  const angle = i => from + PI * i / PARTS, lit = i => mix(.3, 1, (.5 + .5 * Math.cos(angle(i) - light)) ** 1.5) * k,
    P = Array.from({ length: PARTS + 1 }, (_, i) => at(angle(i))), w = clamp(r / 330, .4, 1.35), white = i => [255, 255, 255, lit(i)];
  pen.alpha = 1;
  pen.ribbon(P, 30 * w, i => [...colour, .62 * lit(i)], true);
  pen.ribbon(P, 1.6 * w, white);
  if (r < 60) return;
  for (let i = 0; i < PARTS; i++) {
    const long = i % 5 === 0;
    if (long || r > 170) pen.line([at(angle(i), 0, 1.01), at(angle(i), 0, long ? OUT : 1.02)], long ? 1.3 * w : .8 * w, white(i));
  }
}
// j: which step, S: how large it is against its ring, open: how far its disc has opened, seen: how much of the ring, o: its middle
function plate(j, S, open, seen, o, alpha, now) {
  const r = pose.r * S, ball = BALL.includes(j), wide = Math.min(pose.r * open, r), { inc, roll } = pose, { night, glow } = LIGHTS[j], { lit } = VIEWS[j];
  if (r < 3 || wide < 2) return;
  const at = orbit({ ...pose, cx: o[0], cy: o[1], r }), far = wide * 1.14,
    axis = a => { const q = at(a); return [(q[0] - o[0]) / r * far, (q[1] - o[1]) / r * far]; },
    [a, b] = ball ? [[far, 0], [0, far]] : [axis(0), axis(PI / 2)];
  back.alpha = 1;
  back.pool(o, a, b, [...night, .84 * alpha * smooth(3, 40, r)], .8);
  back.haze(o, a, b, [...glow, .2 * alpha]);
  if (wide > 12)
    discs.push((x, y) => {
      const X = x - o[0], Y = o[1] - y, up = Y * Math.cos(roll) - X * Math.sin(roll);
      return Math.hypot(X * Math.cos(roll) + Y * Math.sin(roll), ball ? up : up / Math.sin(inc)) < wide;
    });
  const k = seen * alpha * smooth(8, 40, r);
  if (k < .01) return;
  ring(back, at, r, PI / 2, .75 * k, glow, lit);
  ring(front, at, r, -PI / 2, k, glow, lit);
  if (r < 90) return;
  const [x, y] = at(lit);
  front.alpha = k;
  front.light(x, y, (46 + 9 * Math.sin(now * .9)) * clamp(r / 330, .5, 1.3), [255, 255, 255]);
}
const onDisc = (x, y) => discs.some(has => has(x, y));

// ---------- what the names have to keep clear of: the words, the ruler, and at the end her as she stands there
const HER = [
  [.22, .14], [.31, .04], [.42, 0], [.53, .1], [.565, .22], [.565, .35], [.53, .4], [.55, .5], [.615, .62], [.6, .8], [.84, .83], [.98, .84], [.92, .93], [.68, 1],
  [.09, 1], [.06, .75], [0, .6], [.03, .54], [.15, .5], [.22, .4], [.19, .25]
];
function onHer(x, y) {
  const { left, top, width, height } = gazer.box, X = (x - left) / width, Y = (y - top) / height;
  if (X < 0 || Y < 0 || X > 1 || Y > 1) return 0;
  return HER.reduce((on, [a, b], i) => {
    const [c, d] = HER.at(i - 1);
    return b > Y !== d > Y && X < (c - a) * (Y - b) / (d - b) + a ? 1 - on : on;
  }, 0);
}
function avoid() {
  gazer.box = gazer.getBoundingClientRect();
  const all = small.matches ? [[0, H - 88, W, H]] : [[edge - 12, 0, W, H], [0, 0, W, 72]], o = stage.getBoundingClientRect(),
    add = e => {
      const b = e.getBoundingClientRect();
      if (b.width && b.bottom > o.top && b.top < o.bottom) all.push([b.left - 10, b.top - o.top - 6, b.right + 14, b.bottom - o.top + 6]);
    };
  if (small.matches) return all;
  for (const e of texts) for (const c of e.children) add(c.matches('h2') && $('.title', c) || c);
  for (const e of [far, ...last.querySelectorAll('blockquote, .told')]) add(e);
  return all;
}

// ---------- the ruler: a light shows how far out one is, and beside it stands the distance as long as one is on the way
const n = v => (+v.toPrecision(v < 10 ? 2 : 3)).toLocaleString('en');
const said = ly => {
  const km = ly * 9.4607e12, days = ly * 365.25;
  return km < 1e6 ? `${n(km)} km` : km < 1.079e9 ? `${n(km / 1e6)} million km` : days < .995 ? `${n(days * 24)} light hours`
    : ly < .95 ? `${n(Math.round(days))} light day${days < 1.5 ? '' : 's'}` : ly < 1e6 ? `${n(ly)} light-years`
      : ly < 1e9 ? `${n(ly / 1e6)} million light-years` : `${n(ly / 1e9)} billion light-years`;
};
let shown = '';
function hand() {
  const ly = 10 ** L, at = LOG.findIndex(l => Math.abs(l - L) < .05), next = at < 0 ? LOG.findIndex(l => l > L) : -1, key = said(ly) + at + next;
  ruler.style.setProperty('--hand', (clamp(placed(ly), 0, 1) * 100).toFixed(2) + '%');
  ruler.style.setProperty('--flat', (clamp(placed(ly, true), 0, 1) * 100).toFixed(2) + '%');
  if (key === shown) return;
  shown = key;
  setText(far, said(ly));
  setText(near, links[at < 0 ? Math.max(0, next) : at].textContent);
  ruler.classList.toggle('is-moving', at < 0);
  links.forEach((a, i) => {
    a.classList.toggle('is-next', i === next);
    if (i === at) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current');
  });
}

function draw(now) {
  requestAnimationFrame(draw);
  const box = stage.getBoundingClientRect(), dt = Math.min(.3, (now - was) / 1000);
  if (document.hidden || box.bottom < 0 || box.top > innerHeight) { was = now; return; }
  if (laid !== null && Math.abs(scrollY - laid) > 60) lets();
  const place = where(), { far: to, free, shot } = place, [here, bye] = [place.here, place.bye].map(v => calm.matches ? Math.round(v) : v), still = L !== null && Math.abs(to - L) < 1e-4, open = smooth(stay * .4, stay * .85, scrollY);
  // thirty pictures a second are enough when only the sky moves
  if (still && !dirty && scrollY === draw.at && (calm.matches || now - was < 31)) return;
  draw.at = scrollY;
  was = now;
  dirty = false;
  // at first, and for whoever wants less motion, one is simply there
  L = L === null || calm.matches || now < 1200 ? to : L + (to - L) * (1 - Math.exp(-dt * 9));
  if (Math.abs(to - L) < 9e-4) L = to;
  z = stepAt(L);
  if (!calm.matches) turn += dt * .012 * smooth(.6, 1, z);

  const i = Math.floor(z), f = z - i, next = Math.min(LAST, i + 1), { rest, roam } = poses, way = calm.matches ? 0 : free, [inc, roll] = [0, 1].map(k => mix(VIEWS[i].tilt[k], VIEWS[next].tilt[k], smooth(0, 1, f)));
  pose = { inc, roll };
  for (const k of ['cx', 'cy', 'r']) pose[k] = mix(mix(mix(mix(rest[i][k], rest[next][k], f), mix(roam[i][k], roam[next][k], f), way), poses.bye[k], bye), poses.hello[k], here);
  ruler.classList.toggle('is-first', here > .6);
  if (cloth.tabIndex !== (here > .6 ? -1 : 0)) cloth.tabIndex = here > .6 ? -1 : 0;       // the dome hides it, and there are no names yet
  ruler.classList.toggle('is-last', bye > .3);
  ruler.classList.toggle('is-quiet', scrollY < high * .55 || shot > .3);      // the title or a picture says how far it is
  ruler.style.setProperty('--gone', Math.min(scrollY, H) + 'px');
  air(z, to);
  hand();

  // a slow computer gets a coarser picture
  drawn++;
  slow = mix(slow, dt, .05);
  if (drawn > 90 && slow > .034 && dpr > 1) { dpr = Math.max(1, dpr - .5); slow = 0; drawn = 1; }
  // the picture comes out of the words on the left, and goes under the ruler on the right
  paper.begin(W, deep, dpr, small.matches ? [] : [body - 190 * unit, body + 30 * unit, mix(.12, 1, Math.max(way, bye, here)), edge - 30, edge + 40, .3]);
  discs = [];
  const time = calm.matches ? 40 : now / 1000, much = mix(.4, 1, here) * smooth(.9, .15, z) * (1 - shot);
  if (much > .01) stars(back, { w: W, h: small.matches ? high : deep, ms: Date.now(), time, alpha: much });
  if (open) {
    // at the end the words go up through the last picture, and that makes room for them
    const low = small.matches ? H + 80 : poses.bye.cy + poses.bye.r, quiet = Math.max(shot, bye ? smooth(low + 9, low - .27 * H, (small.matches ? quote : told).getBoundingClientRect().top) : 0),
      look = { z, ...pose, rot: turn + spin }, at = camera(look), sun = at([0, 0, 0]), core = at(CENTRE), alpha = open * mix(1, tip.on ? 0 : .06, quiet);
    tip(at, core);
    for (const j of f ? [i + 1, i] : [i]) {
      const S = grown(j, z);
      plate(j, S, S > 1 ? smooth(.26, .015, j - z) : 1, S > 1 ? smooth(1.5, 1.16, S) : 1, j < 3 ? sun : core, alpha, time);
    }
    const words = avoid();
    sky.draw(back, front, {
      ...look, alpha, words: smooth(.35, .05, Math.max(quiet, here)), on: onDisc, time, ms: Date.now() + days * 864e5, w: W, h: deep, low: H,
      avoid: words, shade: onHer, mouse, named, apart, short: brief, tell, type, least: 14
    });
  }
  tells();
  paper.end();
}

/* ---------- what the thing at the pointer has to say. A small ring has no room for it: there it stands above the ruler,
   where the step and the distance have their names, and as much of it as the line holds */
let telling = null, heard = '', speaks = false;
const tell = (name, words) => { telling = [name, words.filter(Boolean).map(t => t.replace(`${name}: `, ''))]; };
function tells() {
  const [name, words] = telling || ['', []], key = brief ? name + words : '', box = $('.tell', ruler), [b, rest] = box.children;
  if (speaks) setText($('#voice'), named ? [name, words[0]].filter(Boolean).join(': ') || $('u', named).textContent : '');
  speaks = false;
  if (key !== heard) {
    heard = key;
    ruler.classList.toggle('is-told', !!key);
    const first = words.map(t => t.split('. ')[0]);
    setText(b, name);
    for (const text of [...words, ...first, ...first.map(t => t.split(', ')[0])]) {
      setText(rest, text);
      if (box.scrollWidth <= box.clientWidth) break;
    }
  }
  telling = null;
}

/* ---------- a mouse points as it passes, and turns the picture when it is held. A finger that taps leaves its point where
   it was, until the next touch or until the page has moved on: laid is where the page stood then */
let held = null, laid = null, named = null, row = null;
const touch = e => e.pointerType !== 'mouse', point = e => {
  const b = stage.getBoundingClientRect();
  mouse = [e.clientX - b.left, e.clientY - b.top];
  dirty = true;
}, lets = () => { mouse = laid = named = row = null; dirty = true; };
cloth.addEventListener('pointerdown', e => {
  held = { x: e.clientX, y: e.clientY, from: spin };
  if (touch(e)) mouse = null;
  cloth.setPointerCapture(e.pointerId);
  stage.classList.add('is-held');
});
addEventListener('pointerdown', e => { if (laid !== null && e.target !== cloth) lets(); });
cloth.addEventListener('pointermove', e => {
  if (!touch(e)) point(e);
  if (held) { spin = held.from - (e.clientX - held.x) / pose.r; dirty = true; }
});
cloth.addEventListener('pointerup', e => {
  if (held && touch(e) && Math.hypot(e.clientX - held.x, e.clientY - held.y) < 10) { point(e); laid = scrollY; }
});
for (const t of ['pointerup', 'pointercancel']) cloth.addEventListener(t, () => { held = null; stage.classList.remove('is-held'); });
cloth.addEventListener('pointerleave', e => { if (!held && !touch(e)) lets(); });
/* the arrow keys go from name to name, from left to right as they stood at the first press: the one that is told about
   gets longer, and others make room for it. They are found again where they stood last. A screen reader says what is
   told when the picture has come to rest */
let soon;
const seen = s => s.style.visibility !== 'hidden' && +(s.style.opacity || 1) > .3, left = s => s.getBoundingClientRect().left;
cloth.addEventListener('keydown', e => {
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key], o = stage.getBoundingClientRect();
  if (e.key === 'Escape' && mouse) lets();
  if (!by) return;
  e.preventDefault();
  row ??= $$('span', tags).filter(seen).sort((a, b) => left(a) - left(b));
  if (!row.length) return void (row = null);
  const i = row.indexOf(named), n = row.length;
  named = row[i < 0 ? by > 0 ? 0 : n - 1 : (i + by + n) % n];
  const b = named.getBoundingClientRect();
  mouse = [b.left + b.width / 2 - o.left, b.top + b.height / 2 - o.top];
  laid = scrollY;
  dirty = true;
  clearTimeout(soon);
  soon = setTimeout(() => { speaks = dirty = true; }, 500);
});
cloth.addEventListener('blur', () => { if (named) lets(); });

// ---------- the day of the planets, and the constellations that come apart
const slide = $('#day'), date = $('#date'), say = () => {
  days = +slide.value;
  setText(date, new Date(Date.now() + ZONE + days * 864e5).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }));
  dirty = true;
};
slide.closest('[hidden]').hidden = false;
slide.addEventListener('input', say);
say();
const pull = $('.apart');
pull.hidden = false;
pull.onclick = () => {
  apart = !apart;
  pull.setAttribute('aria-pressed', apart);
  setText(pull.firstElementChild, apart ? 'Back to the figures' : 'Every star to its real distance');
  dirty = true;
};

// ---------- the way back to the Earth takes some seconds. Any key, wheel or touch ends it
const sign = $('h1', hello);
sign.tabIndex = -1;
$('.go', last).addEventListener('click', e => {
  if (calm.matches) return;
  e.preventDefault();
  const from = scrollY, start = performance.now(), long = 4200, ends = new AbortController(), stop = () => ends.abort();
  for (const t of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(t, stop, { passive: true, signal: ends.signal });
  const go = now => {
    if (ends.signal.aborted) return;
    const t = clamp((now - start) / long, 0, 1), s = t < .5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
    scrollTo({ top: from * (1 - s), behavior: 'instant' });
    if (t < 1) return void requestAnimationFrame(go);
    stop();
    sign.focus({ preventScroll: true });                                     // and the next Tab goes on from there
  };
  requestAnimationFrame(go);
});

size();
addEventListener('resize', size);
document.fonts.ready.then(size);
new ResizeObserver(size).observe($('.flow'));
paper.ready()?.then(() => { dirty = true; });
addEventListener('ready', () => { dirty = true; });                          // the threads and the letters of the far steps (deep.js)
requestAnimationFrame(draw);
