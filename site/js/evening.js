/* This evening on the ring of the zodiac (tools/signal.mjs, .tonight in site/css/signal.css): the Sun, the Moon and the five planets
   that one sees without a telescope, each where it stands. They light up the metal round them. When one of them sounds, it flares, and
   a ring of light runs from it along the band to both sides. orbits.js knows where a place on the ring is on the window.

     evening(part, sky)     sky: who sounds when, and where they stand: sound.cast(). Gives back
       flare(name)          this one sounds now
       dim()                all lights go out, until each has sounded once        light()   and all are lit again
       run(now)             draws the rings that are on their way. Gives back whether there are any */
import { $, $$, ZONE, density, make, setText } from './draw.js';
import { FRAME, ring } from './orbits.js';

// their colours, how large they are among themselves, and in which order they come out: the brightest one first. In the morning the
// brightest one is the last to go
const BODIES = { Sun: ['#ffd070', 1.55, 0], Moon: ['#eaf0f8', 1.2, 1], Mercury: ['#d9c8b4', .66, 5], Venus: ['#fffaf0', 1.05, 2], Mars: ['#ff6a48', .86, 6], Jupiter: ['#ecdcc6', 1.1, 3], Saturn: ['#e3cc9c', .9, 4] },
  LONG = 1500, WIDE = 80, SLICES = 26, THIN = .8, [LEFT, TOP, BROAD, HIGH] = FRAME, SVG = 'http://www.w3.org/2000/svg';

export function evening(part, sky) {
  const all = $('.bodies', part), sheet = $('.rings', part), pen = sheet.getContext('2d'), metal = $$('.lit', part), waves = [], still = matchMedia('(prefers-reduced-motion: reduce)');
  const bodies = sky.map(({ name, turn }) => {
    const p = ring(turn), [colour, big, rank] = BODIES[name], e = make('i', 'body is-lit'), lamp = document.createElementNS(SVG, 'circle'), group = document.createElementNS(SVG, 'g');
    Object.assign(e.style, { left: `${(p.x - LEFT) / BROAD * 100}%`, top: `${(p.y - TOP) / HIGH * 100}%` });
    e.style.setProperty('--c', colour);
    e.style.setProperty('--big', (big * p.s ** .5).toFixed(2));
    e.append(make('b', '', name));
    all.append(e);
    for (const [k, v] of Object.entries({ cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: (118 * p.s * big ** .4).toFixed(1), fill: 'url(#lamp)', class: 'is-lit' })) lamp.setAttribute(k, v);
    for (const x of [e, group]) x.style.setProperty('--rank', rank);
    group.append(lamp);
    metal[p.front ? 1 : 0].append(group);
    return { name, turn, colour, e, lamp, b: e.firstChild };
  });
  setText($('.when b', part), new Date(Date.now() + ZONE).toLocaleDateString('en-GB', { dateStyle: 'long', timeZone: 'UTC' }));
  const lit = on => { for (const { e, lamp } of bodies) for (const x of [e, lamp]) x.classList.toggle('is-lit', on); };

  /* a name stands beside its light, where it covers neither another light nor another name, nor the words in the middle */
  function settle() {
    const taken = [...bodies.map(({ e }) => { const b = e.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; return [x - 15, y - 15, x + 15, y + 15]; }),
      ...$$('.this > *, .when', part).map(e => { const b = e.getBoundingClientRect(); return [b.left - 10, b.top - 6, b.right + 10, b.bottom + 6]; })], W = document.documentElement.clientWidth, unit = part.querySelector('.ring').offsetWidth / BROAD;
    const cost = b => taken.reduce((s, t) => s + Math.max(0, Math.min(b[2], t[2]) - Math.max(b[0], t[0])) * Math.max(0, Math.min(b[3], t[3]) - Math.max(b[1], t[1])), 0)
      + 1e4 * (Math.max(0, 14 - b[0]) + Math.max(0, b[2] - W + 14));
    for (const { e, b } of bodies) {
      const box = e.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2, w = b.offsetWidth, h = b.offsetHeight, far = 12 + 14 * unit * e.style.getPropertyValue('--big'),
        spots = [[0, 1], [0, -1], [1, 0], [-1, 0], [.8, .8], [-.8, .8], [.8, -.8], [-.8, -.8]].map(([a, c]) => {
          const X = a * (far + w / 2), Y = c * (far + h / 2 - 4);
          return { X, Y, box: [x + X - w / 2, y + Y - h / 2, x + X + w / 2, y + Y + h / 2] };
        });
      const best = spots.reduce((m, s) => { s.cost = cost(s.box); return s.cost < m.cost - .5 ? s : m; }, { cost: 1e9 });
      b.style.translate = `calc(-50% + ${best.X.toFixed(1)}px) calc(-50% + ${best.Y.toFixed(1)}px)`;
      taken.push(best.box);
    }
  }
  new ResizeObserver(settle).observe(part);
  document.fonts.ready.then(settle);

  function run(now) {
    const w = Math.round(sheet.offsetWidth * Math.min(1.5, density())), k = w / BROAD;
    if (sheet.width !== w) { sheet.width = w; sheet.height = Math.round(w * HIGH / BROAD); }
    pen.setTransform(k, 0, 0, k, -LEFT * k, -TOP * k);
    pen.clearRect(...FRAME);
    pen.globalCompositeOperation = 'lighter';
    for (let n = waves.length; n--;) {
      const { t, turn, colour } = waves[n], age = (now - t) / LONG;
      if (age >= 1) { waves.splice(n, 1); continue; }
      const head = WIDE * (1 - (1 - age) ** 2.2);
      pen.fillStyle = colour;
      // thin slices, bright in the middle: a ring that is soft in front and behind
      for (const way of [1, -1]) for (let i = 0; i < SLICES; i++) {
        const a = head - i * THIN, b = a - THIN;
        if (b < 0) break;
        const [p, q, r, s] = [ring(turn + way * a, 1), ring(turn + way * b, 1), ring(turn + way * b, -1), ring(turn + way * a, -1)];
        if (p.front !== q.front) continue;
        pen.globalAlpha = .8 * (1 - age) ** 1.3 * Math.sin(Math.PI * ((i + .5) / SLICES) ** .7) ** 2;
        pen.beginPath();
        pen.moveTo(p.x, p.y);
        for (const o of [q, r, s]) pen.lineTo(o.x, o.y);
        pen.fill();
      }
    }
    return waves.length > 0;
  }
  return {
    run,
    dim: () => lit(false),
    light: () => lit(true),
    flare(name) {
      const b = bodies.find(p => p.name === name);
      if (!b) return;
      b.e.classList.add('is-lit');
      b.lamp.classList.add('is-lit');
      b.e.animate([{ scale: still.matches ? 1.2 : 2.2 }, { scale: 1 }], { duration: 620, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::before' });
      if (!still.matches) waves.push({ t: performance.now(), turn: b.turn, colour: b.colour });
    }
  };
}
