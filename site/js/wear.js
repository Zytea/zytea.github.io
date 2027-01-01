/* The header stays at the top of the window and wears the colours of the part of the page that it lies on. A part says so by
   data-menu="its colour", with the class "is-dark" as well if its words are white; data-menu="" are the colours of the page
   itself (its ground also with "is-dark"). The end of a page (.end) has the next page's, and a page that follows (.onward) has its own.
   data-falls="#… 0%, …": there the ground changes all the way down, and the header has the colour that is behind it at this moment. A colour
   may also be a --name: then it is the one that this part has under that name. */
import { $, $$ } from './draw.js';

let due = 0, last = 0;
const parts = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), light = c => c.map(v => ((v / 255 + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0);
// the colour of a gradient at a place, t from 0 to 1
function between(list, t) {
  const all = list.split(',').map(s => s.trim().split(' ')).map(([c, p]) => [parts(c), parseFloat(p) / 100]), after = all.findIndex(a => a[1] >= t), i = after < 0 ? all.length - 1 : Math.max(1, after), [a, p] = all[i - 1], [b, q] = all[i];
  return a.map((v, k) => Math.round(v + (b[k] - v) * Math.min(1, Math.max(0, (t - p) / (q - p || 1)))));
}
// white words want a ground that is darker than a middle grey, dark words a lighter one: where the ground comes near to it, the veil goes a little to its own side
function clear(c, white) {
  const l = light(c), t = white ? 2 * Math.max(0, l - .08) : 1.2 * Math.max(0, .32 - l);
  return c.map(v => Math.round(white ? v * (1 - t) : v + (255 - v) * t));
}
function look() {
  due = 0;
  const top = $('#top'), all = $$('main, [data-menu], .onward, .end'),
    // the end of a page still begins in the colour of what is above it
    from = p => p.getBoundingClientRect().top + (p.matches('.end') ? (innerWidth > 859 ? innerWidth * .19 : 280) : 0),
    at = all.findLast(p => from(p) <= 44) || all[0], dark = at.matches('.is-dark'), own = at.matches('main') || at.dataset.menu === '' && !dark;
  if (at.dataset.falls) {
    const r = at.getBoundingClientRect(), own = getComputedStyle(at),
      c = between(at.dataset.falls.replace(/--[\w-]+/g, name => own.getPropertyValue(name).trim()), (44 - r.top) / r.height), white = light(c) < .2;
    top.classList.toggle('is-dark', white);
    top.classList.toggle('is-light', !white);
    top.style.setProperty('--ground', `rgb(${clear(c, white)})`);
    return;
  }
  top.classList.toggle('is-dark', own ? document.documentElement.classList.contains('is-dark') : dark);
  top.classList.toggle('is-light', !own && !dark);
  top.style.setProperty('--ground', own || at.dataset.menu === '' ? '' : at.dataset.menu || getComputedStyle(at).getPropertyValue('--ground'));
}
export function wear() {
  // once more when the page has come to rest: what moves with it may have found its place a moment later
  const soon = () => { due ||= requestAnimationFrame(look); clearTimeout(last); last = setTimeout(look, 240); };
  addEventListener('scroll', soon, { passive: true });
  addEventListener('resize', soon);
  look();
}
