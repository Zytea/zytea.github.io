/* The stem of years under a thumb, on phones and tablets. A short tap on a mark is a link like any other, and a thumb that moves at once scrolls the page, as
   everywhere else. But whoever lets the thumb rest on the stem takes hold of it: then the mark beside it says its year and its name in large letters (.is-held
   in atlas.css), the thumb goes on from mark to mark, and where it lets go, there the page goes. */
const REST = 180, STILL = 8;                                                // so many milliseconds make a rest, and so many pixels are no movement yet

export function slide(rail, marks) {
  let held = null, timer = 0, from = 0;
  const middle = a => { const { top, height } = a.getBoundingClientRect(); return top + height / 2; },
    nearest = y => marks.reduce((a, b) => Math.abs(middle(b) - y) < Math.abs(middle(a) - y) ? b : a),
    hold = a => { if (a === held) return; held?.classList.remove('is-held'); held = a; held?.classList.add('is-held'); },
    release = () => { clearTimeout(timer); hold(null); };
  rail.addEventListener('touchstart', e => {
    release();
    if (e.touches.length > 1) return;
    from = e.touches[0].clientY;
    timer = setTimeout(() => hold(nearest(from)), REST);
  }, { passive: true });
  // not passive: as long as the stem is held, the page must not move
  rail.addEventListener('touchmove', e => {
    const y = e.touches[0].clientY;
    if (held) { e.preventDefault(); hold(nearest(y)); } else if (Math.abs(y - from) > STILL) clearTimeout(timer);
  }, { passive: false });
  rail.addEventListener('touchend', e => { const to = held; release(); if (to) { e.preventDefault(); to.click(); } });
  rail.addEventListener('touchcancel', release);
  // a long touch on a link would open the menu of the browser
  rail.addEventListener('contextmenu', e => { if (held) e.preventDefault(); });
  // a mouse only has to point at a mark. (A thumb "leaves" as well, right before its touch ends, but that is not to let go of the mark)
  rail.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') hold(e.target.closest('a')); });
  rail.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') release(); });
}
