/* The page about the ship: its painting goes past while one reads, large, from the bow to the engines. It rests where
   a heading names one of its parts, and a thin line leads from the heading to that part, as the notes do on the
   stage. Where to look is written in the HTML, in hundredths of the painting (DECKS in tools/pages.mjs):

     <section class="asp-deck" style="--x:9.2;--y:57;--k:1.16" data-at="5.7,50">
       x, y: the middle of the picture      k: how large it is      at: where the line ends

   In a window without room beside the words nothing moves: there every part stands under its heading. */
import { $, $$, clamp, make, mix, smooth } from './draw.js';

const SVG = 'http://www.w3.org/2000/svg', ROOM = matchMedia('(min-width: 900px) and (min-aspect-ratio: 11/10)');
// a heading this far down, in parts of the window: the ship sets out for its part, and has arrived. To the first part
// it comes later: before that the map stands there, and fades while the ship comes in
const LEAVES = .97, THERE = .6, FIRST = [.64, .32];

export function flyby(box, still) {
  const decks = $$('.asp-deck[data-at]', box);
  if (!decks.length) return () => {};
  const view = make('div', 'asp-flyby'),
    ship = make('div'),
    fire = make('i'),
    img = $('.asp-hull img', box).cloneNode(),
    map = $('.is-aboard > .asp-plate'),
    svg = document.createElementNS(SVG, 'svg'),
    path = svg.appendChild(document.createElementNS(SVG, 'path')),
    dot = svg.appendChild(document.createElementNS(SVG, 'circle')),
    long = +img.getAttribute('width'),
    high = +img.getAttribute('height');
  view.setAttribute('aria-hidden', 'true');
  img.alt = '';
  view.hidden = true;
  ship.append(fire, img);
  view.append(make('div'), svg);
  view.firstChild.append(ship);
  box.before(view);
  let D = [], stops = [], end = 0, at = null, last = 0, running = false, mid = [0, 0], s = 1;

  function measure() {
    if (!ROOM.matches) {
      view.hidden = true;
      if (map) map.style.opacity = '';
      D = [];
      return;
    }
    const w = innerWidth, h = innerHeight, y0 = scrollY;
    s = Math.min(w / 1440, h / 900);
    D = decks.map(e => {
      const style = getComputedStyle(e), n = name => +style.getPropertyValue(name),
        h2 = $('h2', e), head = h2.getBoundingClientRect(), name = $('svg', h2)?.getBoundingClientRect() || head;
      return {
        x: n('--x') / 100,
        y: n('--y') / 100,
        k: n('--k') * s,
        dot: e.dataset.at.split(',').map(v => v / 100),
        top: head.top + y0,
        words: $('.asp-words', e).getBoundingClientRect().right,
        from: name.right + 14 * s,
        line: name.top + name.height / 2 + y0
      };
    });
    const edge = D[0].words;
    view.style.setProperty('--from', (edge + 20 * s).toFixed(0) + 'px');
    mid = [(edge + w) / 2 + 12 * s, h * .465];
    end = box.getBoundingClientRect().bottom + y0;
    // before the first part it is out on the right, below the edge of the window. After the last one it climbs away
    const half = (w - mid[0]) / long, a = D[0], b = D.at(-1), up = h / high;
    stops = [
      { ...a, x: -half / a.k - .02, y: a.y - up * .4 / a.k },
      ...D,
      { ...b, x: 1.12 + half / b.k, y: b.y + up * .3 / b.k }
    ];
    go();
  }
  // how far one has read: 0 before the first part, 1 at it, 2 at the second, and one more when it has gone
  function read() {
    const h = innerHeight;
    let t = smooth(.9, .36, (end - scrollY) / h);
    D.forEach((d, i) => { t += smooth(...i ? [LEAVES, THERE] : FIRST, (d.top - scrollY) / h); });
    return still ? Math.round(t) : t;
  }
  function go() {
    if (running || !D.length) return;
    if (scrollY > 9) img.loading = 'eager';                      // somebody is on the way here
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }
  function tick(now) {
    running = false;
    if (!D.length) return;
    const dt = clamp((now - last) / 1000, 0, .05), to = read();
    last = now;
    at = at === null || still ? to : at + (to - at) * (1 - Math.exp(-dt * 7));
    if (Math.abs(to - at) < .0005) at = to;
    if (map) map.style.opacity = 1 - smooth(.35, .8, at);
    const there = at > 0 && at < stops.length - 1;
    view.hidden = !there;
    if (there) paint(now / 1000);
    // while it is in sight it rides the air a little
    if (there && !still || at !== to) { running = true; requestAnimationFrame(tick); }
  }
  function paint(time) {
    const i = Math.min(Math.floor(at), stops.length - 2),
      a = stops[i],
      b = stops[i + 1],
      f = at - i,
      k = a.k * (b.k / a.k) ** f,
      x = mix(a.x, b.x, f),
      y = mix(a.y, b.y, f),
      bob = still ? 0 : Math.sin(time * .55) * 5 * s,
      X = mid[0] - x * long * k,
      Y = mid[1] - y * high * k + bob;
    ship.style.transform = `translate(${X.toFixed(2)}px,${Y.toFixed(2)}px) scale(${k.toFixed(4)})`;
    // the faster one scrolls, the harder it burns
    fire.style.scale = `${(1 + Math.min(1.2, Math.abs(read() - at) * 2.4)).toFixed(3)} 1`;
    // the line: level from the name, at the slope of the letters, and upright into the place
    const n = Math.round(at) - 1, d = D[n], near = 1 - Math.abs(at - Math.round(at)) * 5;
    const from = d ? d.line - scrollY : 0,
      seen = d ? clamp(near, 0, 1) * smooth(.02, .09, from / innerHeight) : 0;
    svg.style.opacity = seen.toFixed(3);
    if (seen <= 0) return;
    const px = X + d.dot[0] * long * k,
      py = Y + d.dot[1] * high * k,
      far = Math.abs(py - from),
      turn = Math.max(d.words + 6 * s, px - far * .75),
      bend = from + Math.sign(py - from) * (px - turn) * 4 / 3;
    const way = ['M', d.from, ' ', from, 'H', turn, 'L', px, ' ', bend, 'V', py];
    path.setAttribute('d', way.map(v => v.toFixed?.(1) ?? v).join(''));
    dot.setAttribute('cx', px.toFixed(1));
    dot.setAttribute('cy', py.toFixed(1));
    dot.setAttribute('r', 3);
  }
  addEventListener('scroll', go, { passive: true });
  return measure;
}
