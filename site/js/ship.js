/* Ship: how this site runs, as parts of a starship. The ship is one painted picture; its notes are ordinary HTML and
   hang on it by thin lines. Where a note points is written in the HTML: data-x and data-y, in hundredths of the
   picture. */
import { $, $$, TAU, clamp, mix, smooth } from './draw.js';
import { orbit } from './orbit.js';

// where the engines end, and how wide they are, in parts of the picture
const NOZZLES = [[.985, .490, .030], [.992, .566, .034], [.991, .648, .032], [.985, .712, .026]];

export function vessel(section, img) {
  const notes = section
      ? $$('.asp-notes li', section).map(e => ({
        e,
        x: e.dataset.x / 100,
        y: e.dataset.y / 100,
        up: e.dataset.up === '1'
      }))
      : [],
    HIGH = 1083 / 2257;
  let own, shown = null, tour = 0, slide = null, on = -1, came = 0, there = 0;
  // the picture is large. It comes when somebody is on the way here, or a few seconds after the page has opened
  const fetchShip = () => {
    if (!img?.dataset.srcset) return;
    img.srcset = img.dataset.srcset;
    delete img.dataset.srcset;
  };
  const list = section && $('.asp-notes', section);
  if (section) {
    if (img.complete && img.naturalWidth) came = 1;
    img.addEventListener('load', () => { came = 1; });
    // no network just now: ask again later
    img.addEventListener('error', () => setTimeout(() => { img.dataset.srcset = img.srcset; }, 4000));
    setTimeout(fetchShip, 4000);
  }

  return {
    // where the notes stand, for the stars
    get boxes() { return notes.map(n => [n.left, n.top, n.left + n.w, n.top + n.h]); },
    lay(L) {
      if (!section) { if (img) img.style.display = 'none'; return; }
      own = { ...L.vessel };
      slide = null;
      on = -1;
      for (const n of notes) {
        n.w = n.e.offsetWidth;
        n.h = n.e.offsetHeight;
      }
      const head = $('.asp-title', section);
      if (L.phone) {
        // the ship flies under the title. On a phone its great wheel stands beside the notes. On a tablet they are
        // wider, and it ends over them, next to the name of the part
        const wide = smooth(.6, .68, L.w / L.h),
          end = L.h - L.navH - 8,
          top = Math.min(L.h * mix(.765, .8, wide), end - Math.max(...notes.map(n => n.h))),
          name = $('b', notes[0].e).offsetHeight;
        own.y = head.offsetTop + head.offsetHeight - 12;
        own.w = Math.min(own.w, (mix(end, top + name, wide) - own.y) / HIGH);
        img.style.width = own.w.toFixed(1) + 'px';
        notes.sort((a, b) => a.x - b.x);
        for (const n of notes) {
          n.top = top;
          n.left = L.w * .47;
          n.e.style.transform = `translate(${n.left.toFixed(1)}px,${n.top.toFixed(1)}px)`;
        }
        return;
      }
      img.style.width = own.w.toFixed(1) + 'px';
      const h = own.w * HIGH;
      for (const n of notes) {
        n.px = own.x + n.x * own.w;
        n.py = own.y + n.y * h;
        n.e.classList.add('is-on');
      }
      // the notes stand in one row over the ship and one row under it; each keeps clear of its neighbour
      for (const up of [true, false]) {
        const row = notes.filter(n => n.up === up).sort((a, b) => a.px - b.px);
        let edge = L.w * .02;
        for (const n of row) {
          n.left = Math.max(edge, Math.min(n.px - 14, L.w * .985 - n.w));
          edge = n.left + n.w + 18;
        }
        for (let i = row.length - 1, most = L.w * .985; i >= 0; i--) {
          row[i].left = Math.min(row[i].left, most - row[i].w);
          most = row[i].left - 18;
        }
      }
      const low = head.offsetTop > L.h / 2,
        at = orbit(L.orbits.ship),
        line = Array.from({ length: 360 }, (_, i) => at(i * TAU / 360));
      for (const n of notes) {
        n.top = n.up
          ? Math.max(L.h * .035, own.y + h * (+n.e.dataset.level || 0) - n.h)
          : own.y + h * (+n.e.dataset.level || 1);
        // the title stands down there too
        const most = low && !n.up && n.left + n.w > head.offsetLeft - 12
          ? head.offsetTop - n.h - 30 * L.s
          : L.h - L.navH - n.h;
        n.top = Math.min(n.top, most);
        // clear of the line round her: the nearest place, away from the ship first
        const crossed = top => line.some(([x, y]) =>
          x > n.left - 8 && x < n.left + n.w + 8 && y > top - 13 * L.s && y < top + n.h + 13 * L.s);
        for (let i = 0; i < 60; i++) {
          const top = n.top + (i % 2 === +n.up ? 1 : -1) * Math.ceil(i / 2) * 4;
          if (top > L.h * .02 && top <= most && !crossed(top)) { n.top = top; break; }
        }
        // pushed in from the right edge: the thin line comes to the end of its words
        n.e.classList.toggle('is-right', n.px > n.left + n.w * .6);
        n.e.style.transform = `translate(${n.left.toFixed(1)}px,${n.top.toFixed(1)}px)`;
      }
    },
    draw(back, front, F, L) {
      if (!section) return;
      const d = F.from('ship'), near = Math.abs(d) < .62;
      if (near !== shown) { shown = near; img.style.visibility = near ? 'visible' : 'hidden'; }
      if (!near) return;
      fetchShip();
      // nothing points at a ship that is not there yet
      const before = there;
      there = F.calm && came ? 1 : clamp(there + (came ? F.dt / .6 : 0), 0, 1);
      if (there !== before || !there) list.style.opacity = there;
      // on a narrow screen the ship glides past, and one note after another belongs to the part in the middle
      let home = own.x, away = 0;
      if (L.phone) {
        if (F.rest < .01) tour += F.dt / 5;
        const i = Math.floor(tour) % notes.length,
          to = clamp(L.w * .46 - notes[i].x * own.w, L.w * .93 - own.w, L.w * .4);
        slide = slide === null || F.calm ? to : slide + (to - slide) * (1 - Math.exp(-F.dt * 1.7));
        home = slide;
        away = Math.abs(to - slide);
        if (i !== on) { on = i; notes.forEach((n, j) => n.e.classList.toggle('is-on', j === i)); }
      }
      const h = own.w * HIGH,
        bob = Math.sin(F.time * .55) * 5,
        x = home - F.px * 20 - d * L.w * 1.15,
        y = own.y + bob - F.py * 12 + d * L.h * .12,
        turn = Math.sin(F.time * .4 + 1) * .35 - d * 4;
      img.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${turn.toFixed(3)}deg)`;
      img.style.opacity = smooth(.6, .4, Math.abs(d)) * smooth(0, 1, there);
      // the engines burn behind it
      const alpha = smooth(.55, .2, Math.abs(d)) * there, push = .35 + F.thrust * 1.4 + Math.sin(F.time * 31) * .02;
      for (const [u, v, wide] of NOZZLES) {
        const X = x + u * own.w,
          Y = y + v * h,
          long = own.w * .16 * push,
          P = Array.from({ length: 9 }, (_, i) => [X + long * i / 8, Y + long * i / 8 * (v - .6) * .5]);
        back.alpha = alpha;
        back.ribbon(P, i => own.w * wide * (1.5 - i / 8 * .9), i => [214, 232, 255, (1 - i / 8) ** 1.5 * .9], true);
        back.ribbon(P, i => own.w * wide * .4 * (1 - i / 9), i => [255, 255, 255, (1 - i / 8) ** 2 * .95]);
      }
      back.alpha = 1;
      front.alpha = smooth(.2, .02, Math.abs(d)) * there;
      const dot = (X, Y) => { front.dot(X, Y, 3.4, F.INK); front.dot(X, Y, 2, F.LIGHT); };
      if (L.phone) {
        // when the part has come to rest: down from it, along the slope, and level to the note
        const n = notes[on],
          X = x + n.x * own.w,
          Y = y + n.y * h,
          low = n.top - 14,
          run = Math.min(Math.abs(n.left - X), Math.max(8, (low - Y - 10) * .75)),
          foot = X + Math.sign(n.left - X) * run,
          P = [[X, Y], [X, low - run / .75], [foot, low], [n.left, low], [n.left, n.top + 40]];
        front.alpha *= smooth(26, 4, away);
        front.line(P.filter((p, i) => !i || Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) > 1), 1.2, F.INK);
        dot(X, Y);
      } else
        for (const n of notes) {
          const X = n.px - F.px * 20 - d * L.w,
            Y = n.py + bob - F.py * 12,
            edge = n.up ? n.top + n.h + 5 : n.top - 5,
            side = clamp(X, n.left + 1, n.left + n.w),
            from = Math.abs(X - side) < 9 ? X : side,
            bend = Y + (edge - Y) * .5;
          front.line(
            [[from, edge], [from, bend + (n.up ? -1 : 1) * Math.abs(X - from) * .66], [X, bend], [X, Y]],
            1.2,
            F.INK
          );
          dot(X, Y);
        }
      front.alpha = 1;
    }
  };
}
