/* The index: everything there is on this site, as a tree. It is part of every page, so it works without a script too;
   this file opens and closes it. */
import { $, $$ } from './draw.js';

export const index = { open: false };
const sheet = $('.asp-index'), button = $('.asp-more');
if (sheet && button && globalThis.staged()) {
  // the page one is on, and on the front page the scene one is in
  const links = $$('a', sheet), mark = () => {
    const at = location.pathname === '/' && $('.asp-nav [aria-current]')?.pathname || location.pathname;
    for (const a of links) {
      if (a.pathname === at && !a.hash) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    }
  };
  let watch;
  const set = open => {
    index.open = open;
    if (open) mark();
    watch?.destroy();
    watch = null;
    // on a phone the way back closes it, where the browser can do that
    if (open && globalThis.CloseWatcher) Object.assign(watch = new CloseWatcher(), { onclose: () => set(false) });
    document.documentElement.classList.toggle('is-index', open);
    button.setAttribute('aria-expanded', open);
    // while it is open, everything behind it is out of reach
    for (const e of document.body.children) e.inert = e === sheet ? !open : open;
    if (open) {
      // the Tab key goes on from the page one is on. In a small window that may be further down
      const here = $('[aria-current]', sheet) || links[0], { top, bottom } = here.getBoundingClientRect();
      here.focus({ preventScroll: true });
      if (top < 0 || bottom > innerHeight * .85) here.scrollIntoView({ block: 'center' });
    } else if (sheet.contains(document.activeElement)) button.focus({ preventScroll: true });
  };
  set(false);
  button.addEventListener('click', e => { e.preventDefault(); set(!index.open); });
  button.addEventListener('keydown', e => {
    if (e.key === ' ') { e.preventDefault(); set(true); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && index.open) set(false); });
  // a link, the button or an empty place. It stays when a link was opened in a tab of its own
  sheet.addEventListener('click', e => {
    if (!(e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('li > span, .letters'))) set(false);
  });
}
