/* Beside a longer text: the part that one is reading is marked in the list, and the stem is thick as far as one has read. */
import { $, $$, clamp } from './draw.js';

const small = matchMedia('(max-width: 1000px)');

export function begin(root) {
  const toc = $('.toc', root), done = $('.done', toc), story = $('.story', root), links = $$('a[href^="#"]', toc),
    parts = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  let nodes = [], places = [], last = 0, first = 0;
  function measure() {
    const box = toc.getBoundingClientRect(), top = e => e.getBoundingClientRect().top + scrollY;
    nodes = links.map(a => { const r = a.getBoundingClientRect(); return r.top + r.height / 2 - box.top; });
    places = parts.map(top);
    first = top(story);
    last = first + story.offsetHeight;
    mark();
  }
  function mark() {
    const line = scrollY + innerHeight * .42;
    let i = -1;
    while (i + 1 < places.length && places[i + 1] <= line) i++;
    links.forEach((a, n) => {
      a.classList.toggle('is-on', n === Math.max(0, i));
      if (n === i) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
    // without the list the stem goes down beside the text itself. On a model the list has the years, and it stays as it is
    if (!links.length || !links[0].offsetParent) {
      if ('still' in toc.dataset && !small.matches) { done.style.height = ''; return; }
      const box = toc.getBoundingClientRect(), long = box.height > 60 && small.matches;
      done.style.height = long
        ? clamp(line + innerHeight * .2 - scrollY - box.top, 0, box.height) + 'px'
        : 400 + clamp((line - first) / (last - first || 1), 0, 1) * 60 + 'px';
      return;
    }
    // from one twig to the next while its part is being read
    const from = Math.max(0, i), much = i < 0 ? 0 : clamp((line - places[i]) / ((places[i + 1] ?? last) - places[i]), 0, 1),
      a = nodes[from] - 31, b = (nodes[from + 1] ?? nodes[from] + 40) - 31;
    done.style.height = 400 + (i < 0 ? 0 : a + (b - a) * much) + 'px';
  }
  /* The row at the end of the page is longer than a small window: the present one comes to its middle */
  for (const here of $$('.row [aria-current], .is-geared [aria-current]', root)) {
    const row = here.closest('ol'), a = row.getBoundingClientRect(), b = here.getBoundingClientRect();
    if (row.scrollWidth > row.clientWidth + 4) row.scrollLeft += b.left + b.width / 2 - a.left - a.width / 2;
  }

  measure();
  addEventListener('resize', measure);
  addEventListener('scroll', mark, { passive: true });
  document.fonts.ready.then(measure);
  // the text itself, and what stands above it when it follows another page
  const sizes = new ResizeObserver(measure);
  for (const e of [story, document.body]) sizes.observe(e);
}
begin(document);
