/* The wheel at the head of the wall: one module after the other wears the colour of its cover, and its name is underlined with it.
   Whoever points at a module or a name decides which one, and a module leads where its name leads (an older one has none there: it
   leads where its cover on the wall leads). In a small window only the
   modules that can be seen take part, because only one name stands there. Without motion the first of them keeps its colour. */
import { $, $$ } from './draw.js';
import { calm } from './watch.js';

const works = $('.works'), names = works ? $$('.call', works).map(e => e.dataset.m) : [],
  part = id => $(`.m[data-m="${id}"]`, works),
  inside = id => { const r = part(id).getBoundingClientRect(), x = (r.left + r.right) / 2; return x > 0 && x < innerWidth; };
let at = 0, held = false, seen = false, timer = 0;

const light = id => { for (const e of $$('[data-m]', works)) e.classList.toggle('is-lit', e.dataset.m === id); };
function step(n) {
  for (let i = 0; i < names.length; i++, n++) if (inside(names[n % names.length])) { light(names[at = n % names.length]); return; }
}
function go() {
  clearInterval(timer);
  if (seen && !held && !calm) timer = setInterval(() => step(at + 1), 2600);
}

if (names.length) {
  const of = e => e.target.closest('[data-m]')?.dataset.m;
  for (const kind of ['pointerover', 'focusin']) works.addEventListener(kind, e => { const id = of(e); if (id) { held = true; at = names.indexOf(id); light(id); go(); } });
  for (const kind of ['pointerleave', 'focusout']) works.addEventListener(kind, () => { held = false; go(); });
  works.addEventListener('click', e => { if (e.target.closest('.m')) $(`.call[data-m="${of(e)}"], .cover[href$="/${of(e)}/"]`)?.click(); });
  new IntersectionObserver(list => { seen = list.at(-1).isIntersecting; go(); }).observe(works);
  step(0);
}
