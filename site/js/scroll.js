/* Where we are. t counts stops: 0 is the first scene, 1 the next, and after the last one comes the first again, for
   ever, both ways. Whatever can move the page ends up here: the wheel, a finger, the keys, a link. They move goal; t
   follows it. One swipe, of a finger or on a trackpad, never goes further than to the next scene.
   On a page with only one scene the wheel belongs to the page, and t stays where goal is put.

   A second thing can be dragged: the ring in Sky. It moves the date, so that the planets of another day come round.
   */
import { TAU, clamp, mix, mod } from './draw.js';

// covered: does the index lie over the stage right now? Then the keys belong to it
export function scroller(root, { count, only, calm, ring, woken, covered = () => false }) {
  // gust and thrust: how fast we go, for the wind and the engines
  const s = { t: 0, goal: 0, day: 0, gust: 0, thrust: 0, moving: false };
  let way = 1, idle = 1, drift = 0, drag = null, dragged = -1e9;

  s.jump = k => {
    s.t = s.goal = k;
    idle = 1;
  };
  // the short way round
  s.go = k => {
    const n = count(), a = Math.round(s.goal), half = Math.floor((n - 1) / 2);
    s.goal = only ? k : a + mod(k - mod(a, n) + half, n) - half;
    way = s.goal < a ? -1 : 1;
    idle = 1;
    woken();
  };
  s.step1 = by => {
    s.goal = Math.round(s.goal) + by;
    way = by;
    idle = 1;
    woken();
  };
  s.today = () => { s.day = drift = 0; woken(); };
  s.turnTo = day => {
    s.day = day;
    drift = 0;
    woken();
  };

  s.step = dt => {
    idle += dt;
    // nobody pushes: roll on to the next scene in the same direction, or back if it was only a nudge
    if (idle > .2 && !only && !drag?.on) {
      const a = Math.floor(s.goal), f = s.goal - a, to = way > 0 ? a + (f > .07) : a + (f >= .93);
      s.goal = mix(s.goal, to, 1 - Math.exp(-dt * 7));
      if (Math.abs(s.goal - to) < .001) s.goal = to;
    }
    const far = Math.abs(s.goal - s.t), was = s.t;
    s.t = calm()
      ? (only ? s.goal : Math.round(s.goal))
      : s.t + (s.goal - s.t) * (1 - Math.exp(-dt * (far > 1.6 ? 3.4 : 5.2)));
    if (Math.abs(s.goal - s.t) < 1e-4) s.t = s.goal;
    const speed = Math.abs(s.t - was) / dt;
    s.gust = mix(s.gust, clamp(speed * 1.2, 0, 1.6), 1 - Math.exp(-dt * 5));
    s.thrust = mix(s.thrust, clamp(speed * .9, 0, 1), 1 - Math.exp(-dt * 7));
    if (!drag?.on) s.day += drift * dt;
    drift *= Math.exp(-dt * 3);
    if (Math.abs(drift) < .02) drift = 0;
    s.moving = s.t !== s.goal || drift !== 0 || !!drag?.on || s.gust > .01;
  };
  // pulled along the scale of Sky: exactly there, between two stops as well, and there it stays until it is let go of
  s.slide = k => {
    s.goal += k - mod(s.goal, count());
    idle = -1e9;
    woken();
  };
  const push = by => {
    way = by < 0 ? -1 : 1;
    s.goal += by;
    idle = 0;
    woken();
  };

  // Enlarged with two fingers: now one finger moves the view, and the scene has to stay
  const lens = globalThis.visualViewport, enlarged = () => (lens?.scale || 1) > 1.01;
  lens?.addEventListener('resize', () => root.classList.toggle('is-enlarged', enlarged()));

  if (!only) {
    // where and when this turn of the wheel began, when it last moved, how far, and for how many moves it has not
    // slowed down
    let from = 0, began = 0, last = -1e9, was = 0, even = 0;
    root.addEventListener(
      'wheel',
      e => {
        if (e.ctrlKey || enlarged()) return;
        e.preventDefault();                     // with ctrl it is the browser's zoom
        // first the unit (px, lines or pages), because Firefox turns lines into px as soon as somebody reads how many
        const unit = [1, 32, 400][e.deltaMode],
          d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
        if (!d) return;
        even = Math.abs(d) >= Math.abs(was) ? even + 1 : 0;
        // a trackpad rolls on for a second and more after the fingers have left it, slower and slower. A wheel keeps
        // its steps: with that one may go on. One larger step says nothing, a busy browser puts several into one
        const anew = e.timeStamp - last > 150 || d * was < 0,
          steady = Math.abs(s.goal - from) >= 1 && Math.abs(d) > 40 && even > 2 && e.timeStamp - began > 200;
        if (anew) began = e.timeStamp;
        if (anew || steady) from = Math.round(s.goal);
        last = e.timeStamp;
        was = d;
        push(clamp(s.goal + clamp(d, -160, 160) / 900, from - 1, from + 1) - s.goal);
      },
      { passive: false }
    );
    let pressed = 0;
    addEventListener('keydown', e => {
      if (covered() || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input, dialog')) return;
      const by = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key]
        || (e.key === ' ' && !e.target.closest?.('a, button') ? 1 : 0);
      if (by) {
        e.preventDefault();
        // a key that is held down: light and dark rooms must not flash by
        if (e.repeat && e.timeStamp - pressed < 450) return;
        pressed = e.timeStamp;
        s.step1(by);
      } else if (e.key === 'Home') s.go(0);
    });
  }

  root.addEventListener('pointerdown', e => {
    if (drag && e.pointerId !== drag.id) return end(drag, true);           // a second finger: this is no swipe
    // the scale of Sky is for the mouse: atlas.js
    const own = e.pointerType === 'touch' ? 'input' : 'input, .asp-ruler';
    if (e.button || e.ctrlKey || drag || enlarged() || e.target.closest(own)) return;
    const turns = ring.under(e.clientX, e.clientY);
    if (only && !turns) return;
    drift = 0;
    drag = {
      id: e.pointerId, x: e.clientX, y: e.clientY, goal: s.goal, turn: s.goal, day: s.day, on: false, turns,
      lastX: e.clientX, lastT: e.timeStamp
    };
  });
  root.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return;
    if (!e.buttons) return end(e);            // it was let go of outside the window
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.hypot(dx, dy) < 7) return;
      if (Math.abs(dy) > Math.abs(dx) * 1.4) {
        drag.turns = false;
        if (only) { drag = null; return; }
      }
      drag.on = true;
      root.setPointerCapture(drag.id);
      root.classList.add('is-drag');
    }
    woken();
    idle = 0;
    if (!drag.turns) {
      const touch = e.pointerType === 'touch',
        a = Math.round(drag.goal),
        by = drag.goal - (Math.abs(dx) > Math.abs(dy) ? dx : dy) / (touch ? 300 : 520),
        to = touch ? clamp(by, a - 1, a + 1) : by;
      // a hand that lets go shifts a little: only a real move back is a change of mind
      if (Math.abs(to - drag.turn) > .03) { way = to < drag.turn ? -1 : 1; drag.turn = to; }
      s.goal = to;
      return;
    }
    // days for each pixel
    const each = 365.25 / (ring.radius() * TAU) * .82, dt = Math.max(.008, (e.timeStamp - drag.lastT) / 1000);
    s.day = drag.day - dx * each;
    drift = -(e.clientX - drag.lastX) * each / dt * .5;
    drag.lastX = e.clientX;
    drag.lastT = e.timeStamp;
  });
  // back: as if nothing had happened
  function end(e, back) {
    if (e !== drag && e.pointerId !== drag?.id) return;
    if (drag.on) {
      root.classList.remove('is-drag');
      idle = 0;
      dragged = e.timeStamp || performance.now();
      if (back) {
        s.goal = drag.goal;
        s.day = drag.day;
        drift = 0;
      }
    }
    drag = null;
  }
  root.addEventListener('pointerup', e => end(e));
  root.addEventListener('pointercancel', e => end(e, true));
  // a drag may start on a link, and must not open it
  root.addEventListener(
    'click',
    e => {
      if (e.timeStamp - dragged < 90) { e.preventDefault(); e.stopPropagation(); }
    },
    true
  );
  root.addEventListener('dragstart', e => e.preventDefault());
  return s;
}
