/* What follows the scrolling.

     watch(part, now => { … })                      is called whenever the page moves while the part is in the window, or nearly
     watch(part, now => { … }, { always: true })    is called for every picture while it is there: for what moves by itself. If the
                                                     system asks for less motion, only when the page moves
     near(part, '1200px').then(…)                    once, as soon as the part is no farther from the window than that
     how(part)                                       how far the part has gone by: 0 when its upper edge comes in below, 1 when its
                                                     lower edge has left above */
import { clamp } from './draw.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const how = el => { const b = el.getBoundingClientRect(); return clamp((innerHeight - b.top) / (innerHeight + b.height), 0, 1); };

const tasks = [];
let next = 0;
export function soon() {
  next ||= requestAnimationFrame(now => {
    next = 0;
    let more = false;
    for (const t of tasks) if (t.seen) { t.draw(now); more ||= t.always && !calm; }
    if (more && !document.hidden) soon();
  });
}
export function watch(el, draw, { always } = {}) {
  const t = { draw, always, seen: false };
  new IntersectionObserver(l => { t.seen = l.at(-1).isIntersecting; if (t.seen) soon(); }, { rootMargin: '120px' }).observe(el);
  new ResizeObserver(() => soon()).observe(el);
  tasks.push(t);
}
export const near = (part, distance) => new Promise(ok => { const o = new IntersectionObserver(l => { if (l.at(-1).isIntersecting) { o.disconnect(); ok(); } }, { rootMargin: distance }); o.observe(part); });
addEventListener('scroll', soon, { passive: true });
document.addEventListener('visibilitychange', soon);
