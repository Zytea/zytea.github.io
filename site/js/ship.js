/* The ship. Far away it is a speck that crosses the Moon; then it comes, a skyline along the bottom, and flies through the gate.
   Its notes say how this site runs, its hull carries this term's repos, and its engines answer your scrolling. */
import { $, $$, clamp, make, mix, show, smooth } from './draw.js';

// the blank plates on the hull: left, top, width, height in px of the picture, 6420 x 1424
const PLATES = [[2987, 572, 186, 48], [3476, 583, 172, 44], [3946, 566, 202, 50], [3342, 798, 174, 42], [3782, 806, 156, 46, 'dark'], [4322, 811, 160, 48]];
const FIRST = [2, 0, 1, 5, 3, 4];                                    // which notes stay when there is not room for all

export function shipOn(ship, labels) {
  const notes = $$('li', labels).map((el, i) => ({ el, rank: FIRST[i] ?? i, at: parseFloat(el.style.left) / 100, left: el.classList.contains('left'), up: el.classList.contains('up') })); let S;
  return {
    load(repos) {
      for (const b of $$('b', ship)) b.remove();
      repos.slice(0, PLATES.length).forEach((r, i) => { const [x, y, w, h, cls = ''] = PLATES[i], b = make('b', cls, r.short); b.style.cssText = `left:${x / 64.2}%;top:${y / 14.24}%;width:${w / 64.2}%;height:${h / 14.24}%`; ship.append(b); });
    },
    lay(L) {
      S = L.ship; for (const el of [ship, labels]) { el.style.width = S.w.toFixed(1) + 'px'; el.style.height = S.h.toFixed(1) + 'px'; } ship.style.setProperty('--sh', S.h.toFixed(1) + 'px');
      // a note needs room of its own: on the side of its pole it was written for, or on the other one. They all move together, so this only changes with the window
      const taken = [], free = ([x0, y0, x1, y1]) => y0 > 6 && y1 < L.h - L.navH - 6 && !taken.some(q => x0 < q[2] + 8 && x1 > q[0] - 8 && y0 < q[3] + 8 && y1 > q[1] - 8);
      for (const n of [...notes].sort((a, b) => a.rank - b.rank)) {
        const w = n.el.offsetWidth, h = n.el.offsetHeight, pole = parseFloat(getComputedStyle(n.el, '::before').height) || 44, y = S.at.ship.y + parseFloat(n.el.style.top) / 100 * S.h + (n.up ? -pole - h : pole);
        const box = left => { const x = n.at * S.w - (left ? w : 0); return [x, y, x + w, y + h]; }, left = free(box(n.left)) ? n.left : !n.left; n.box = box(left); n.room = free(n.box); if (n.room) taken.push(n.box); n.el.classList.toggle('left', left);
      }
    },
    draw(F, L) {
      const home = F.from('home'), a = home < 0 ? home : F.at, gone = L.order.findIndex(n => S.at[n]?.gone ?? !S.at[n]); if (!show(ship, a > -.6 && a < gone)) return;
      const i = Math.max(0, Math.floor(a)), f = smooth(i ? 0 : .06, 1, a - i), own = smooth(.8, .1, Math.abs(F.from('ship'))), near = a < 0 ? 0 : a < 1 ? f ** 1.6 : 1, from = S.stops[i], to = S.stops[i + 1];
      let x = a < 0 ? from.x - smooth(.02, .5, -a) * (L.moon.d + 90 + L.moon.x) : mix(from.x, to.x, f), y = a < 0 ? from.y : mix(from.y, to.y, f);
      const look = clamp(-F.px * 2.3 + Math.sin(F.time * .16) * (L.phone ? .95 : .16), -1, 1);                           // it is longer than the screen: the pointer looks along it
      x += own * look * S.room - F.px * 12 * near * (1 - own) + (1 - near) * F.px * 14; y += F.py * -5 * near + own * Math.sin(F.time * .5) * 4;
      const at = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; labels.style.transform = at;
      ship.style.transform = at + (near < 1 ? ` rotate(${(12 * (1 - near)).toFixed(2)}deg) scale(${mix(S.far, 1, near).toFixed(4)})` : ''); ship.style.filter = near < 1 ? `brightness(${mix(.13, 1, smooth(0, .55, near)).toFixed(3)})` : '';
      ship.style.setProperty('--fire', (Math.max(F.thrust, own * .16) * near * (.92 + .08 * Math.sin(F.time * 47))).toFixed(3));
      if (own > .5) for (const n of notes) n.el.classList.toggle('off', !n.room || x + n.box[0] < 6 || x + n.box[2] > L.w - 6);
    }
  };
}
