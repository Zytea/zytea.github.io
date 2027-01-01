/* The covers of the repos: their pictures move only while they can be seen (cover.css), and on a wall only the one nearest to the middle of
   the window wears its colours. */
import { $$ } from './draw.js';

const live = new IntersectionObserver(all => { for (const a of all) a.target.classList.toggle('is-live', a.isIntersecting); });
export const begin = root => { for (const e of $$('.art', root)) live.observe(e); };
begin(document);

const wall = $$('.term .cover:not(.is-lying)');
let front = null, due = 0;
function pass() {
  due = 0;
  const x = innerWidth * .5, y = innerHeight * .52;
  let best = 1e9, next = front;
  for (const c of wall) {
    const b = c.getBoundingClientRect();
    if (b.bottom < 0 || b.top > innerHeight) continue;
    // how far the middle of the window is from the cover, and then from its middle
    const far = Math.hypot(Math.max(b.left - x, 0, x - b.right) * .5, Math.max(b.top - y, 0, y - b.bottom)) + .12 * Math.hypot(b.left + b.width / 2 - x, b.top + b.height / 2 - y);
    if (far < best) { best = far; next = c; }
  }
  if (next === front) return;
  front?.classList.remove('is-front');
  (front = next)?.classList.add('is-front');
}
if (wall.length) {
  for (const t of ['scroll', 'resize']) addEventListener(t, () => { due ||= requestAnimationFrame(pass); }, { passive: true });
  pass();
}
