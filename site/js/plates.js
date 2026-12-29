/* Runs the live drawings of a page. Each one only while it is in sight, and with a clock of its own, so that it
   begins when you get there. What a drawing is made of is written in plates/kit.js; here it gets its size, its time
   and your hand.

     <figure class="asp-plate" data-plate="paths"><canvas></canvas></figure>
       a drawing that runs
     <figure class="asp-plate" data-plate="paths" data-quiet>…
       one that holds still until you point at it; on a touch screen, until it is in the middle of the window
     <figure class="asp-plate" data-plate="paths" data-quiet="middle">…
       the same, and it wakes up in the middle on every screen */
import { $, $$, clamp } from './draw.js';
import { kit, sheet } from './plates/kit.js';

// a quiet drawing holds still at this second: by then there is something to see
const BEGIN = 5;

export function plates(root = document) {
  const still = matchMedia('(prefers-reduced-motion: reduce)'),
    touch = matchMedia('(hover: none)'),
    // a post may have a picture in this place instead
    all = $$('.asp-plate[data-plate]', root).map(box => ({
      box,
      canvas: $('canvas', box),
      name: box.dataset.plate,
      quiet: 'quiet' in box.dataset,
      middle: box.dataset.quiet === 'middle',
      over: false,
      seen: false,
      shown: false,
      time: 0,
      drag: [0, 0],
      push: [0, 0],                                                         // what the arrow keys still ask for
      pointer: null,
      held: null,
      tap: false,
      dirty: true,
      w: 0,
      h: 0,
      zoom: 1,
      cost: 4,
      skip: false
    }));
  if (!all.length) return;
  let last = 0, running = false;

  async function load(p) {
    if (p.asked) return;
    p.asked = true;
    try {
      const { default: plate } = await import(`./plates/${p.name}.js`);
      p.memory = plate.start();
      p.plate = plate;
      p.time = p.quiet ? BEGIN : 0;
      p.c = p.canvas.getContext('2d');
      p.k = kit(p.c);
      size(p);
      p.box.classList.add('is-ready');
      run();
    } catch (e) { console.error(`The drawing ${p.name} did not start:`, e); p.box.classList.add('is-broken'); }
  }
  function size(p) {
    if (!p.plate) return;
    const w = p.canvas.clientWidth,
      h = p.canvas.clientHeight;
    if (!w || !h) return;
    Object.assign(p, sheet(p.c, w, h, Math.min(w * h > 7e5 ? 1.5 : 2, devicePixelRatio || 1)));
    p.dirty = true;
    run();
  }
  function paint(p, dt, calm = still.matches) {
    const moves = !calm && p.awake;
    if (moves) p.time += dt;
    else if (!p.dirty && !p.pointer && ![...p.drag, ...p.push].some(Boolean)) return;
    // an arrow key pushes like a hand, a little in every picture
    p.push.forEach((far, i) => {
      const now = calm || Math.abs(far) < .3 ? far : far * (1 - Math.exp(-dt * 16));
      p.drag[i] += now;
      p.push[i] -= now;
    });
    const t0 = performance.now();
    p.c.setTransform(p.d, 0, 0, p.d, 0, 0);
    p.c.clearRect(0, 0, p.w, p.h);
    p.c.globalAlpha = 1;
    try {
      p.plate.draw(p.k, p.memory, {
        w: p.w,
        h: p.h,
        time: calm ? 0 : p.time,
        dt: moves ? dt : 0,
        drag: p.drag,
        pointer: p.pointer,
        tap: p.tap,
        held: !!p.held,
        still: calm,
        small: p.w < 480,
        go: href => { location.href = href; }
      });
    } catch (e) { console.error(`The drawing ${p.name} stopped:`, e); p.plate = null; }
    p.drag = [0, 0];
    p.tap = p.dirty = false;
    p.shown = true;
    // a finger that has left was still there for this picture, and for no other
    if (p.leaves) {
      p.leaves = false;
      p.pointer = null;
      p.dirty = true;
    }
    p.cost += (performance.now() - t0 - p.cost) * .05;
  }
  function tick(t) {
    // 9.5: at most 100 pictures a second
    const dt = clamp((t - last) / 1000, .001, .05);
    if (t - last < 9.5) return void requestAnimationFrame(tick);
    last = t;
    let any = false, best = null, least = innerHeight * .3;
    for (const p of all)
      if (p.seen && (p.middle || p.quiet && touch.matches)) {
        const r = p.canvas.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - innerHeight / 2);
        if (d < least) { least = d; best = p; }
      }
    for (const p of all) p.awake = !p.quiet || p.over || p === best || p.box.matches('.is-up');
    // a heavy drawing gets every second picture
    for (const p of all)
      if (p.seen && p.plate) {
        any = true;
        if (p.cost > 9 && (p.skip = !p.skip)) { p.owes = (p.owes || 0) + dt; continue; }
        paint(p, dt + (p.owes || 0));
        p.owes = 0;
      }
    if (any) requestAnimationFrame(tick); else running = false;
  }
  function run() {
    if (!running) {
      running = true;
      last = performance.now() - 16;
      requestAnimationFrame(tick);
    }
  }

  const sees = new IntersectionObserver(
    list => {
      for (const e of list) {
        const p = all.find(p => p.canvas === e.target);
        p.seen = e.isIntersecting;
        if (p.seen) { p.dirty = true; run(); }
      }
    },
    { rootMargin: '30px' }
  );
  const nears = new IntersectionObserver(
    list => {
      for (const e of list)
        if (e.isIntersecting) { load(all.find(p => p.canvas === e.target)); nears.unobserve(e.target); }
    },
    { rootMargin: '700px' }
  );
  const sizes = new ResizeObserver(list => {
    for (const e of list) size(all.find(p => p.canvas === e.target));
  });

  for (const p of all) {
    const c = p.canvas,
      at = e => {
        const r = c.getBoundingClientRect();
        return [(e.clientX - r.left) / p.zoom, (e.clientY - r.top) / p.zoom];
      };
    sees.observe(c);
    nears.observe(c);
    sizes.observe(c);
    let from = null, near = true, finger = false;
    c.addEventListener('pointerdown', e => {
      if (e.button) return;
      p.held = from = [e.clientX, e.clientY];
      finger = e.pointerType === 'touch';
      p.pointer = at(e);
      p.leaves = false;
      c.setPointerCapture(e.pointerId);
      c.classList.add('is-held');
      run();
    });
    c.addEventListener('pointermove', e => {
      p.pointer = at(e);
      if (p.held) {
        p.drag[0] += (e.clientX - p.held[0]) / p.zoom;
        p.drag[1] += (e.clientY - p.held[1]) / p.zoom;
        p.held = [e.clientX, e.clientY];
      }
    });
    c.addEventListener('pointerup', e => {
      near = !!from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 7;
      p.held = from = null;
      c.classList.remove('is-held');
    });
    // a tap is what the browser takes for one. A finger that only stops the page as it glides is none
    c.addEventListener('click', e => {
      if (near) { p.pointer = at(e); p.tap = p.dirty = true; p.leaves = finger; run(); }
      near = true;
    });
    c.addEventListener('pointercancel', () => { p.held = from = p.pointer = null; c.classList.remove('is-held'); });
    // after a touch, the drawing still gets to see where it was
    c.addEventListener('pointerleave', e => {
      if (e.pointerType === 'touch') p.leaves = true; else p.pointer = null;
      p.dirty = true;
    });
    // a quiet one also wakes up when you point at the name it belongs to
    const host = p.box.closest('a, .asp-place') || p.box;
    if (p.quiet) {
      host.addEventListener('pointerenter', e => { p.over = e.pointerType !== 'touch'; });
      host.addEventListener('pointerleave', () => { p.over = false; });
      host.addEventListener('focusin', () => { p.over = true; });
      host.addEventListener('focusout', () => { p.over = false; });
    }
    c.addEventListener('keydown', e => {
      const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (by) {
        p.push[0] += by[0] * 16;
        p.push[1] += by[1] * 16;
        p.dirty = true;
        run();
        e.preventDefault();
      } else if (e.key === 'Enter' || e.key === ' ') {
        p.pointer = [p.w / 2, p.h / 2];
        p.tap = p.dirty = p.leaves = true;
        e.preventDefault();
      }
    });
  }
  document.fonts.ready.then(() => {
    for (const p of all) p.dirty = true;
  });
  // on paper a drawing that nobody has come to yet would be a blank: it goes there finished and still
  addEventListener('beforeprint', () => {
    for (const p of all)
      if (p.plate && p.w && !p.shown) {
        paint(p, 0, true);
        p.memory = p.plate.start();                                         // on the screen it has not begun
        p.shown = false;
        p.dirty = true;
      }
  });
  return { all, load };
}
