/* On the page of a text: every piece of code gets a button that copies it, and in the margin the moons of Jupiter go on their ways while one reads. */
import { $, $$, clamp, make } from './draw.js';
import { isSeen, moonsAt } from './jupiter.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function begin(root) {
  if (navigator.clipboard) for (const box of $$('.code', root)) {
    const button = make('button', '', 'Copy');
    button.type = 'button';
    button.onclick = async () => {
      try { await navigator.clipboard.writeText($('code', box).textContent.replace(/\n$/, '')); button.textContent = 'Copied'; } catch { button.textContent = 'Not possible here'; }
      setTimeout(() => { button.textContent = 'Copy'; }, 1800);
    };
    box.append(button);
  }
  /* Where the older text follows by itself (onward.js), it need not be announced at the end of this one (writing.css has the rest) */
  const near = $('.near:is(.onto-dark, .onto-light)', root);
  if (near && !calm.matches && !navigator.connection?.saveData) near.classList.add('goes-on');
  /* The almanac (see tools/evenings.mjs) begins below what already stands in the margin beside the beginning */
  const page = $('.almanac', root), beside = $('.is-cover', root);
  if (beside) new ResizeObserver(() => {
    const floats = getComputedStyle(beside).float === 'right';
    page.style.setProperty('--from', floats ? `${Math.round(beside.getBoundingClientRect().bottom - page.parentNode.getBoundingClientRect().top)}px` : '');
  }).observe(beside);
  /* In the middle of the window stand Jupiter and its moons as they are at the time that this place of the margin has. The style sheet holds them there, so only the places of
     the moons on their line have to be found */
  const days = $('.days', page), svg = $('.gone svg', page), now = $('.now', page), moons = $$('.moon', now);
  let asked = 0;
  function stand() {
    asked = 0;
    const { width, bottom } = days.getBoundingClientRect(), whole = svg.getBoundingClientRect();
    if (!width || bottom < 0 || whole.top > innerHeight) return;
    // the drawing is 380 units wide and as high as so many days, whatever part of it one sees
    const unit = whole.width / 380, day = whole.height / page.dataset.days, y = clamp(innerHeight / 2 - whole.top, 0, bottom - whole.top);
    now.classList.toggle('is-first', y < 60);
    moonsAt(+page.dataset.from + y / day * 864e5).forEach((m, i) => {
      // a transform would give each of them a layer, and then a pole could not go by behind another name
      moons[i].style.left = `calc(50% + ${(m.at * page.dataset.radius * unit).toFixed(1)}px)`;
      moons[i].classList.toggle('is-away', !isSeen(m));
      moons[i].classList.toggle('is-front', m.front);
    });
  }
  const ask = () => { asked ||= requestAnimationFrame(stand); };
  if (calm.matches) return;
  page.classList.add('is-moving');
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  stand();
}
begin(document);
