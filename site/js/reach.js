/* Whoever goes through a page with the Tab key has to see where they are. A browser scrolls to where a thing stands, but much here is
   there only for a while: covers go by, words come and go while a picture stays. So this goes on, a little at a time, until what has
   the focus is in the window, can be read and lies under nothing. If that is nowhere, it takes the best place there was. */
const frame = () => new Promise(requestAnimationFrame);

function shown(e) {
  const box = [e, ...e.querySelectorAll('*')].map(n => n.getClientRects()[0]).find(r => r && r.width > 2 && r.height > 2);
  if (!box) return 0;
  // some things are cut by the edge of the window wherever one stands: the more of them can be seen, the better the place
  const { left, right, top, bottom } = box, inside = (Math.min(right, innerWidth) - Math.max(left, 0)) / Math.min(right - left, innerWidth);
  if (top < 48 || Math.min(bottom, top + 160) > innerHeight - 4 || inside < .25) return 0;
  let seen = inside;
  for (let n = e; n; n = n.parentElement) seen *= +getComputedStyle(n).opacity;
  const hit = document.elementFromPoint((Math.max(0, left) + Math.min(innerWidth, right)) / 2, (top + Math.min(bottom, innerHeight - 4)) / 2);
  return seen + (!hit || e.contains(hit) || hit.contains(e) ? 1 : 0);
}

// again: how often it looks once more a moment later, for a picture further up may come in late and push everything down
export async function reach(e, again = 2) {
  const part = e.closest('section, footer') || e.closest('main');
  if (!part || part.closest('dialog')) return;
  // the browser goes there by itself first
  for (let still = 0, was = -1, n = 0; still < 3 && n < 90; n++) {
    await frame();
    still = scrollY === was ? still + 1 : 0;
    was = scrollY;
  }
  const from = scrollY, step = innerHeight * .2, box = part.getBoundingClientRect(), first = Math.max(0, box.top + from - innerHeight * .4), last = Math.min(document.documentElement.scrollHeight - innerHeight, box.bottom + from - innerHeight * .4);
  const places = [];
  for (let y = from + step; y < last + step; y += step) places.push(Math.min(y, last));
  for (let y = first; y < from; y += step) places.push(y);
  let best = shown(e), at = from;
  for (const y of places.slice(0, 80)) {
    if (best > 1.7 || document.activeElement !== e) break;
    scrollTo({ top: y, behavior: 'instant' });
    await frame();
    await frame();
    const now = shown(e);
    if (now > best) { best = now; at = y; }
  }
  if (best <= 1.7 && document.activeElement === e) scrollTo({ top: at, behavior: 'instant' });
  const here = scrollY;
  if (again) setTimeout(() => { if (document.activeElement === e && scrollY === here && shown(e) < Math.min(best, 1.7)) reach(e, again - 1); }, 500);
}
