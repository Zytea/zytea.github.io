/* Where we are. t counts scenes: 0 is the first, 1 the next, and after the last one comes the first again, for ever, both ways.
   Whatever can move the page ends up here: the wheel, a finger, the keys, a link. They move goal; t follows it.

   A second thing can be dragged: the ring. It moves the date, so that the sky of another day comes round. */
import { TAU, clamp, mix, mod } from './draw.js';

export function scroller(root, n, { calm, ring, woken }) {
  const s = { t: 0, goal: 0, day: 0, gust: 0, thrust: 0, intro: false, moving: false };      // gust and thrust: how fast we go, for the wind and the engines
  let way = 1, idle = 1, drift = 0, drag = null, dragged = -1e9;

  s.jump = k => { s.t = s.goal = k; idle = 1; s.intro = false; };
  s.go = k => { const a = Math.round(s.goal); s.goal = a + mod(k - mod(a, n) + 3, n) - 3; way = s.goal < a ? -1 : 1; idle = 1; s.intro = false; woken(); };     // the short way round
  s.enter = () => { s.t = -.62; s.goal = 0; s.intro = true; };       // the opening: she is drawn and the name is written
  s.today = () => { s.day = drift = 0; woken(); };
  s.turnTo = day => { s.day = day; drift = 0; woken(); };

  s.step = dt => {
    idle += dt;
    if (idle > .2) { // nobody pushes: roll on to the next scene in the same direction, or back if it was only a nudge
      const a = Math.floor(s.goal), f = s.goal - a, to = way > 0 ? a + (f > .07) : a + (f >= .93);
      s.goal = mix(s.goal, to, 1 - Math.exp(-dt * 7)); if (Math.abs(s.goal - to) < .001) s.goal = to;
    }
    const was = s.t; s.t = calm() ? Math.round(s.goal) : s.t + (s.goal - s.t) * (1 - Math.exp(-dt * (s.intro ? 2.1 : 7.5)));
    if (Math.abs(s.goal - s.t) < 1e-4) { s.t = s.goal; s.intro = false; }
    const speed = Math.abs(s.t - was) / dt; s.gust = mix(s.gust, clamp(speed * 1.2, 0, 1.6), 1 - Math.exp(-dt * 5)); s.thrust = mix(s.thrust, clamp(speed * .9, 0, 1), 1 - Math.exp(-dt * 7));
    s.day += drift * dt; drift *= Math.exp(-dt * 3); if (Math.abs(drift) < .02) drift = 0;
    s.moving = s.t !== s.goal || drift !== 0 || !!drag?.on || s.gust > .01;
  };
  const push = by => { way = by < 0 ? -1 : 1; s.goal += by; idle = 0; s.intro = false; woken(); };

  root.addEventListener('wheel', e => {
    if (e.ctrlKey) return; e.preventDefault();                       // with ctrl it is the browser's zoom
    const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 32 : 1); if (d) push(clamp(d, -160, 160) / 900);
  }, { passive: false });

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.('input')) return;
    const by = { ArrowRight: 1, ArrowDown: 1, PageDown: 1, ArrowLeft: -1, ArrowUp: -1, PageUp: -1 }[e.key] || (e.key === ' ' && !e.target.closest?.('a, button') ? 1 : 0);
    if (by) { s.goal = Math.round(s.goal) + by; way = by; idle = 1; s.intro = false; woken(); e.preventDefault(); } else if (e.key === 'Home') s.go(0); else if (+e.key >= 1 && +e.key <= n) s.go(e.key - 1);
  });

  root.addEventListener('pointerdown', e => {
    if (e.button || drag || e.target.closest('input')) return; drift = 0;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, goal: s.goal, day: s.day, on: false, turns: ring.under(e.clientX, e.clientY), lastX: e.clientX, lastT: e.timeStamp };
  });
  root.addEventListener('pointermove', e => {
    if (e.pointerId !== drag?.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) { if (Math.hypot(dx, dy) < 7) return; drag.on = true; root.setPointerCapture(drag.id); root.classList.add('is-drag'); if (Math.abs(dy) > Math.abs(dx) * 1.4) drag.turns = false; }
    woken(); idle = 0; s.intro = false;
    if (!drag.turns) { const to = drag.goal - (Math.abs(dx) > Math.abs(dy) ? dx : dy) / (e.pointerType === 'touch' ? 300 : 520); way = to < s.goal ? -1 : 1; s.goal = to; return; }
    const each = 365.25 / (ring.radius() * TAU) * .82, dt = Math.max(.008, (e.timeStamp - drag.lastT) / 1000);      // days for each pixel
    s.day = drag.day - dx * each; drift = -(e.clientX - drag.lastX) * each / dt * .5; drag.lastX = e.clientX; drag.lastT = e.timeStamp;
  });
  for (const end of ['pointerup', 'pointercancel']) root.addEventListener(end, e => { if (e.pointerId !== drag?.id) return; if (drag.on) { root.classList.remove('is-drag'); idle = 0; dragged = e.timeStamp; } drag = null; });
  root.addEventListener('click', e => { if (e.timeStamp - dragged < 90) { e.preventDefault(); e.stopPropagation(); } }, true);      // a drag may start on a link, and must not open it
  root.addEventListener('dragstart', e => e.preventDefault());
  return s;
}
