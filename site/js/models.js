/* Models: how people have pictured the universe. The pictures hang on the orbit in the order of time, and the
   exhibition shows itself: when nobody points at one, a star goes from one to the next. The live drawing of the one
   it has reached stands in the middle of the hall. The list is written by the builder, from content/models/. */
import { $, $$, clamp, mix, setText, smooth } from './draw.js';
import { miniature } from './miniature.js';
import { orbit, star } from './orbit.js';

const TURN = 10;                                          // so long each of them shows itself, in seconds

// linesOf(element): where its lines of text are. Gives boxes: the words that change here, for them the orbit steps
// back
export function models(section, wake, linesOf) {
  const beads = section ? $$('.asp-bead', section).map((e, i, all) => ({ e, i, a: 0, hot: 0, n: all.length })) : [];
  let own = -1, since = 0, shown = -1, room = [0, 0], place = () => {};
  for (const b of beads) {
    const on = () => {
        own = b.i;
        since = 0;
        wake();
      },
      off = () => { if (own === b.i) own = -1; };
    b.e.addEventListener('pointerenter', on);
    b.e.addEventListener('focus', on);
    b.e.addEventListener('pointerleave', off);
    b.e.addEventListener('blur', off);
  }
  const say = section && $('.asp-show', section),
    canvas = say && $('canvas', say),
    picture = say && miniature(canvas, wake);
  // whoever looks at the drawing keeps it
  say?.addEventListener('pointerenter', () => { own = shown; });
  say?.addEventListener('pointerleave', () => { own = -1; since = 0; });

  const api = {
    boxes: [],
    lay(L) {
      // as far apart as each other from the left edge to the right one, seen from the front
      const margin = L.phone ? 24 : Math.max(62, L.w * .052),
        reach = Math.min(1, (L.w / 2 - margin) / L.orbits.models.r);
      for (const b of beads) {
        b.a = Math.asin(reach * (beads.length > 1 ? mix(-1, 1, b.i / (beads.length - 1)) : 0));
        b.half = b.e.offsetWidth / 2;
        // where the line climbs, the name hangs lower, so that the line does not run through it
        const at = orbit(L.orbits.models), [x, y] = at(b.a), X = inside(b, x, L);
        b.low = 0;
        for (let a = -1.57; a < 1.57; a += .02) {
          const p = at(a);
          if (Math.abs(p[0] - X) < b.half + 5) b.low = Math.max(b.low, p[1] - y + 9);
        }
        b.x = X;
      }
      // names that would touch each other: every second one hangs a little lower, counted from both ends, where the
      // line climbs
      if (!L.phone && beads.some((b, i) => i && b.x - beads[i - 1].x < b.half + beads[i - 1].half + 6))
        for (const b of beads) if (Math.min(b.i, beads.length - 1 - b.i) % 2) b.low = Math.max(b.low, 34) + 17;
      shown = -1;
      if (!say) return;
      // where a year would lie on the line that runs from the name, there are none. The words in the ring say it, too
      section.classList.remove('is-short');
      const ends = b => orbit(L.orbits.models)(b.a)[1] + hang(b, 1, L) + b.e.offsetHeight;
      section.classList.toggle('is-short', !L.phone && Math.max(...beads.map(ends)) > L.signs.models.jy);
      /* The drawing stands inside the ring, high enough for the star over the names in front. In a wide window the
         words about it are over it, just under the far side of the ring. On a phone they begin under the lowest name,
         and on one that lies on its side they stay in their corner */
      const at = orbit(L.orbits.models), far = at(Math.PI)[1], close = at(0)[1], over = !L.phone && !L.low;
      const under = L.phone && Math.max(...beads.map(ends)) + 9,
        from = over
          ? far + 21 * L.s + say.offsetHeight
          : Math.max((L.phone && L.top?.models || 0) + 14, far - (close - far) * .28),
        to = close - dot(beads[0], 1, L) - 45 - 8 * L.s;
      room = [L.low ? 250 : Math.min(L.w * .8, 640 * L.s), to - from];
      place = () => {
        if (over) say.style.top = Math.round(far + 13 * L.s) + 'px';
        else say.style.top = L.phone ? Math.min(under, L.h - L.navH - 8 - say.offsetHeight) + 'px' : '';
        Object.assign(canvas.parentElement.style, {
          left: Math.round(at.cx - say.offsetLeft) + 'px',
          top: Math.round((from + to) / 2 - say.offsetTop) + 'px'
        });
      };
      place();
    },
    draw(back, front, F, L) {
      const d = F.from('models'), alpha = smooth(.45, .08, Math.abs(d));
      if (!beads.length || alpha <= 0) return;
      const at = F.ring, { INK, LIGHT, RED, BRASS } = F;
      if (own < 0 && !F.calm && F.rest < .01) {
        since += F.dt;
        if (since > TURN) { since = 0; auto = (auto + 1) % beads.length; }
      }
      const now = own >= 0 ? (auto = own) : auto;
      if (now !== shown) {
        shown = now;
        const e = beads[now].e;
        for (const b of beads) b.e.classList.toggle('is-on', b.i === now);
        if (say) {
          say.href = e.href;
          setText($('i', say), e.dataset.when);
          setText($('b', say), e.dataset.title);
          setText($('span', say), e.dataset.who);
          place();
          say.classList.remove('is-new');
          void say.offsetWidth;
          say.classList.add('is-new');
          api.boxes = $$('i, b, span', say).flatMap(linesOf);
        }
      }
      if (say && Math.abs(d) < .3) {
        const nameOf = i => beads[i % beads.length].e.hash.slice(1);
        if (since > TURN * .6) picture.fetch(nameOf(now + 1));
        canvas.style.opacity = picture.draw(F, nameOf(now), room, L.s).toFixed(3);
      }
      for (const b of beads) {
        b.hot += ((b.i === now ? 1 : 0) - b.hot) * (1 - Math.exp(-F.dt * 9));
        const [x, y] = at(b.a), r = dot(b, b.hot, L);
        front.alpha = alpha;
        front.glow(x, y, r * 4.5, [255, 255, 255]);
        front.dot(x, y, r + 1.3, INK);
        front.dot(x, y, r, b.hot > .5 ? RED : BRASS);
        front.dot(x - r * .3, y - r * .35, r * .32, [255, 255, 255, .7]);
        // the name hangs on a thin line
        const down = hang(b, b.hot, L);
        front.line([[x, y + r + 4], [x, y + down - 3]], 1, INK);
        if (b.hot > .02)
          star(front, [x, y - r - 24], 21 * b.hot, alpha * b.hot, { base: INK, light: RED, thin: .24 });
        // the name stays inside the window. The dot can be clicked too: --dx and --dy lead from the name to it
        const X = inside(b, x, L);
        b.e.style.transform = `translate(${X.toFixed(1)}px,${(y + down).toFixed(1)}px) translateX(-50%)`;
        b.e.style.setProperty('--dx', (x - X).toFixed(1) + 'px');
        b.e.style.setProperty('--dy', (-down).toFixed(1) + 'px');
      }
      front.alpha = 1;
    }
  };
  return api;
}
const inside = (b, x, L) => b.half * 2 < L.w ? clamp(x, b.half + 6, L.w - b.half - 6) : x,
  // how large the dot is, and how far below it the name begins. hot: 1 for the one that is shown
  dot = (b, hot, L) => (L.phone ? 5 : 7) * (1 + hot * .5),
  hang = (b, hot, L) => {
    const r = dot(b, hot, L);
    return r + 7 + Math.max(L.phone ? 13 : 20, (L.phone ? hot : 1) * (b.low - r - 7)) + hot * 7;
  };
let auto = 0;
