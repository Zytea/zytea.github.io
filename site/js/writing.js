/* The list of the texts, and the end of a text that is the only one: tools/writing.mjs has the pages. */
import { $ } from './draw.js';

// her breath drifts, and the light runs up the beam, only while somebody can see it
const lamp = $('.lamp'), all = $('.flight');
if (lamp) new IntersectionObserver(([e]) => lamp.classList.toggle('is-live', e.isIntersecting)).observe(lamp);

/* Jupiter comes into the window when the page moves, so it is drawn when somebody moves it, or when the browser has nothing else to do. Where the page has said that nothing
   flies (tools/writing.mjs), or if it does not succeed, there are the words and the first of the pictures */
let asked = false;
function go() {
  if (asked) return;
  asked = true;
  import('./flight.js').catch(why => { all.classList.remove('flies'); console.warn(why); });
}
if (all.matches('.flies')) {
  addEventListener('scroll', go, { passive: true, once: true });
  if (scrollY) go(); else (window.requestIdleCallback || setTimeout)(go, { timeout: 2000 });
}
