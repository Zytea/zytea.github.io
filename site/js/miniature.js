/* A live drawing on the stage, one out of several: beside the tree of Repos, and in the middle of the hall of Models.
   The drawings are the same as on the pages (plates/). Each is fetched when it is its turn, and the old one goes
   before the new one comes. */
import { clamp, density, smooth } from './draw.js';

// at this second there is already something to see in every drawing
const BEGIN = 5;

// canvas: where they are drawn. wake(): something has changed that one can see
export function miniature(canvas, wake) {
  const c = canvas.getContext('2d'), made = new Map();
  let kit, here = null, seen = 0, size = '', at = null;

  const me = {
    w: 0,
    h: 0,
    // which one is there
    get name() { return here; },
    // gets one ready before it is its turn
    async fetch(name) {
      if (made.has(name)) return;
      made.set(name, null);
      try {
        const [{ default: plate }, tools] = await Promise.all([
          import(`./plates/${name}.js`),
          import('./plates/kit.js')
        ]);
        kit ||= { ...tools, k: tools.kit(c) };
        made.set(name, { plate, memory: plate.start(), time: BEGIN, owes: 0, cost: 2, skip: false });
        wake();
      } catch { setTimeout(() => made.delete(name), 8000); }            // no network just now: ask again later
    },
    // name: the one whose turn it is. room: as wide and as high as it may be. s: how large the letters round it are
    // compared with a usual window. Gives how much of it is there, 0 to 1
    draw(F, name, room, s) {
      me.fetch(name);
      const goes = here !== name || !made.get(name);
      seen = F.calm ? +!goes : clamp(seen + F.dt * (goes ? -5 : 2.2), 0, 1);
      if (!seen) here = name;
      const now = made.get(here), show = smooth(0, 1, seen) * smooth(.24, .02, F.rest);
      if (!now) return 0;
      const wide = Math.min(room[0], room[1] * now.plate.ratio),
        [w, h] = [wide, wide / now.plate.ratio].map(v => 2 * Math.round(v / 2)),            // even, so it stays sharp
        d = density();
      if (size !== (size = [w, h, d].map(v => v.toFixed(1)).join())) {
        Object.assign(canvas.style, { width: w + 'px', height: h + 'px' });
        Object.assign(me, { w, h });
        at = kit.sheet(c, w, h, d, clamp(Math.min(s, w / 380), 1, 2));
        now.skip = true;                                                  // the new sheet is empty: draw at once
      }
      if (show < .01) return 0;
      if (!F.calm) { now.time += F.dt; now.owes += F.dt; }
      // a heavy drawing gets every second picture
      if (now.cost > 5 && (now.skip = !now.skip)) return show;
      const began = performance.now();
      c.setTransform(at.d, 0, 0, at.d, 0, 0);
      c.clearRect(0, 0, at.w, at.h);
      c.globalAlpha = 1;
      try {
        now.plate.draw(kit.k, now.memory, {
          w: at.w,
          h: at.h,
          time: F.calm ? 0 : now.time,
          dt: now.owes,
          drag: [0, 0],
          pointer: null,
          tap: false,
          held: false,
          still: F.calm,
          small: true,
          go() {}
        });
      } catch (e) { // a drawing that breaks must not take the stage with it
        console.error(`The drawing ${here} stopped:`, e);
        made.set(here, null);
        return 0;
      }
      now.owes = 0;
      now.cost += (performance.now() - began - now.cost) * .05;
      return show;
    }
  };
  return me;
}
