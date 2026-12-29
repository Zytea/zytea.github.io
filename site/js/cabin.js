/* The cabin: a painted room in which everything leads somewhere. A line goes from the words to the thing they are
   about; it makes a tour by itself until you point at something. What stands in it is written in content/cabin.mjs.
   Alive in here: the tree on the monitor, the steam over the mug, the lamp, and at night the stars in the window. */
import { $, $$, TAU, chance, clamp, clock, mix, setText, smooth } from './draw.js';
import { star } from './orbit.js';
import { constellations, house } from './sky.js';
import { sound } from './sound.js';
import { treeOf } from './repos.js';

// seconds for each thing at least, a long text gets more; seconds of peace after you pointed at one; the name as
// notes, see sound.js
const EVERY = 5.2,
  REST = 9,
  TUNE = '9742566554455444',
  DAY = [247, 250, 254],
  NIGHT = [42, 48, 98],
  WARM = [255, 214, 150];
const WINDOW = [.2005, .2, .160], MUG = [.034, .668], LAMP = [.581, .388];
// the glass of the monitor is bent and seen from the side: a, b from 0 to 1 -> a place in the painting
const bow = (p, m, q, t) => [0, 1].map(i => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * m[i] + t * t * q[i]),
  deeper = a => a * 1.68 / (a * 1.68 + 1 - a);
const glass = (a, b) => {
  const t = deeper(a),
    p = bow([.0411, .4316], [.1137, .4821], [.1862, .4822], t),
    q = bow([.0578, .6418], [.1265, .6002], [.1951, .6074], t);
  return [mix(p[0], q[0], b), mix(p[1], q[1], b)];
};

const late = () => +(clock().hh < 6 || clock().hh >= 18);

export function cabin(section, room, wake) {
  if (!section) return {};
  const all = $$('.asp-things a', section).map(e => ({
    e,
    x: +e.dataset.x,
    y: +e.dataset.y,
    does: e.dataset.does,
    name: $('b', e).textContent,
    say: $('span', e).textContent,
    href: e.getAttribute('href'),
    way: e.dataset.way
  }));
  const things = $('.asp-things', section),
    words = $('.asp-about', section),
    dim = $('.asp-evening'),
    roll = chance(77),
    sky = Array.from({ length: 70 }, () => [Math.sqrt(roll()), roll() * TAU, .5 + roll() ** 3 * 1.3, roll() * TAU]);
  let on = 0,
    since = -2,
    held = false,
    end = null,
    hour = late(),
    evening = hour,
    light = hour,
    tree = null,
    note = 0,
    drag = null,
    pan = null,
    box,
    top = 0,
    shown = -1,
    struck = 0;

  function turn(i, mine) {
    if (mine) since = -REST; else since = 0;
    on = i;
    wake();
  }
  for (const [i, t] of all.entries()) {
    t.e.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return;
      held = true;
      turn(i, true);
    });
    t.e.addEventListener('pointerleave', () => { held = false; });
    t.e.addEventListener('focus', () => turn(i, true));
    t.e.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      const first = on !== i || shown !== i;
      turn(i, true);
      // on a touch screen the first tap says what it is, the second one goes there
      if (t.does) e.preventDefault();
      else if (matchMedia('(hover: none)').matches && first) return e.preventDefault();
      if (t.does === 'keys') { sound.strike(4, TUNE[note++ % 16]); struck = 1; }
      if (t.does === 'tape') {
        sound.toggle();
        tell();
      }
      if (t.does === 'lamp') { evening = 1 - evening; wake(); }
    });
  }
  words.addEventListener('pointerenter', () => { held = true; });
  words.addEventListener('pointerleave', () => { held = false; since = -REST / 2; });
  let sky0 = '';
  function tell() {
    const t = all[on];
    shown = on;
    setText($('b', words), t.name);
    setText($('span', words), t.say.replace('{moon}', sky0));
    const a = $('a', words);
    a.href = t.href;
    setText(a, t.does === 'tape' && sound.playing ? `${t.way}, playing` : t.way);
    all.forEach((q, i) => q.e.classList.toggle('is-on', i === on));
  }

  return {
    set(repos) { tree = treeOf(repos, { user: '', next: '', most: 14 }); },
    lay(L) {
      box = L.look.cabin;
      top = L.phone ? L.top.cabin + 30 : 0; // on a phone the line ends below the first words
      pan = null;
      things.style.width = box.w + 'px';
      things.style.height = box.h + 'px';
      end = null;
      shown = -1;
    },
    draw(back, front, F, L) {
      if (F.name !== 'cabin') return;
      if (!held && !F.calm && !document.activeElement?.closest?.('.asp-things')) {
        since += F.dt;
        if (since > Math.max(EVERY, words.textContent.length / 17)) turn((on + 1) % all.length);
      }
      const b = F.bodies,
        moon = `Tonight the Moon is in ${house(b[1].lon)}, ${(b.lit * 100).toFixed(0)}% lit and ${b.phase < 180 ? 'waxing' : 'waning'}.`;
      if (shown !== on || sky0 !== moon) {
        sky0 = moon;
        words.classList.remove('is-new');
        void words.offsetWidth;
        if (shown !== on) words.classList.add('is-new');
        tell();
      }
      if (late() !== hour) evening = hour = late();
      light += (evening - light) * (1 - Math.exp(-F.dt * 3.2));
      if (F.calm || Math.abs(evening - light) < .002) light = evening;
      const lit = light;
      room.all.cabin.dusk = lit;
      room.all.cabin.floor = DAY.map((v, i) => mix(v, NIGHT[i], lit));
      dim.style.opacity = lit;

      // a tall window sees only a part of the room, and looks where the words are
      if (L.phone) {
        const to = clamp(L.w * .5 - all[on].x * box.w, L.w - box.w * .80, 0);
        pan = pan === null ? to : pan + (to - pan) * (1 - Math.exp(-F.dt * 2.6));
        box.x = pan;
      }
      const X = u => box.x + u * box.w - F.px * 9,
        Y = v => box.y + v * box.h - F.py * 6,
        at = ([u, v]) => [X(u), Y(v)],
        k = box.w / 1600;
      things.style.transform = `translate(${X(0).toFixed(1)}px,${Y(0).toFixed(1)}px)`;
      dim.style.setProperty('--lx', X(LAMP[0]).toFixed(1) + 'px');
      dim.style.setProperty('--ly', Y(LAMP[1]).toFixed(1) + 'px');

      // the monitor: the tree, seen from across the room. At night its light falls into the room
      if (lit > .01) {
        front.alpha = lit;
        const edge = b => Array.from({ length: 13 }, (_, i) => at(glass(.012 + i / 12 * .976, b)));
        front.strip(edge(.012), edge(.988), [196, 212, 248, .62]);
        const [x, y] = at(glass(.5, .5));
        front.glow(x, y, box.w * .17, [150, 180, 255, .34]);
        front.alpha = 1;
      }
      if (tree) {
        const deep = Math.max(...tree.nodes.map(n => n.depth)),
          A = d => .08 + d / deep * .56,
          B = row => .1 + (row + .5) / tree.rows * .8,
          ink = F.INK;
        front.alpha = .9;
        for (const n of tree.nodes) {
          if (n.parent >= 0) {
            const p = tree.nodes[n.parent], b0 = B(p.row), b1 = B(n.row), s = Math.min(Math.abs(b1 - b0) * .5, .1);
            front.line(
              [at(glass(A(p.depth), b0)), at(glass(A(n.depth) - s, b0)), at(glass(A(n.depth), b1))],
              1.25 * k,
              ink
            );
          }
          if (!n.kids.length) {
            const [x, y] = at(glass(A(n.depth), B(n.row)));
            front.dot(x, y, 2 * k, ink);
            front.line(
              [
                at(glass(A(n.depth) + .025, B(n.row))),
                at(glass(A(n.depth) + .025 + n.name.length * .0125, B(n.row)))
              ],
              2.1 * k,
              [...ink, .34]
            );
          }
        }
        const first = tree.nodes.find(n => n.repo && !n.kids.length);
        if (first) {
          const [x, y] = at(glass(A(first.depth), B(first.row))), h = (7 + Math.sin(F.time * 3)) * k;
          front.line([[x, y - h], [x, y + h]], 1.4 * k, F.RED);
          front.line([[x - h * .5, y], [x + h * .5, y]], 1.4 * k, F.RED);
        }
        front.alpha = 1;
      }
      // the window: by night the stars come out, and the sign in which the Moon stands
      if (lit > .2) {
        const [u, v, r] = WINDOW,
          cx = X(u),
          cy = Y(v),
          R = r * box.w,
          a = smooth(.2, 1, lit),
          // where the sign stands in the window, and its size. On a phone the title is in front of the upper left
          [sx, sy, wide] = L.phone ? [.47, .17, .54] : [-.3, -.26, .82],
          sign = constellations.find(c => c.name === house(F.bodies[1].lon)) || constellations[0],
          S = sign.stars,
          lon = S.map(s => s.lon),
          mid = Math.atan2(lon.reduce((n, l) => n + Math.sin(l), 0), lon.reduce((n, l) => n + Math.cos(l), 0)),
          P = S.map(s => [-(((s.lon - mid + TAU * 1.5) % TAU) - TAU / 2), -s.lat]),
          xs = P.map(p => p[0]),
          ys = P.map(p => p[1]),
          big = R * wide / Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 1.1),
          mx = (Math.max(...xs) + Math.min(...xs)) / 2,
          my = (Math.max(...ys) + Math.min(...ys)) / 2,
          Q = P.map(p => [cx + R * sx + (p[0] - mx) * big, cy + R * sy + (p[1] - my) * big]);
        for (const [d, e, s, w] of sky) {
          const x = cx + Math.cos(e) * d * R * .97, y = cy + Math.sin(e) * d * R * .97;
          if (y > cy + R * .36 || x > cx + R * .30 && y < cy + R * .12 || y < 0) continue;
          front.alpha = a * (L.phone ? .5 : 1) * (.55 + .35 * Math.sin(F.time * 1.3 + w));
          front.dot(x, y, s * k * 1.15, F.LIGHT);
        }
        front.alpha = a * .62;
        for (const l of sign.lines) front.line(l.map(i => Q[i]), 1.1 * k, F.LIGHT);
        S.forEach((s, i) => {
          const h = clamp(5 - s.mag, .8, 5) * 2.6 * k;
          front.alpha = a;
          front.glow(...Q[i], h * 3, [190, 210, 255, .5]);
          front.dot(...Q[i], h * .28 + .5, F.LIGHT);
          front.line([[Q[i][0], Q[i][1] - h], [Q[i][0], Q[i][1] + h]], .9, F.LIGHT);
        });
        front.alpha = 1;
      }
      // steam, and the bulb
      if (!F.calm)
        for (let j = 0; j < 3; j++) {
          const [x, y] = at([MUG[0] + (j - 1) * .008, MUG[1]]),
            h = (80 + j * 14) * k,
            P = Array.from(
              { length: 16 },
              (_, i) => {
                const s = i / 15;
                return [x + Math.sin(s * 5 + F.time * .9 + j * 2.1) * 9 * k * s, y - s * h];
              }
            );
          front.ribbon(P, i => (3 + i * .9) * k, i => [255, 255, 255, .34 * Math.sin(i / 15 * Math.PI)], true);
        }
      if (lit > .01) {
        const [x, y] = at(LAMP);
        front.alpha = lit;
        front.glow(x, y, 180 * k, [...WARM, .42]);
        front.glow(x, y, 50 * k, [255, 240, 210, .95]);
        front.alpha = 1;
      }
      if (struck > .01) {
        const [x, y] = at([.226 + (note * .37 % 1) * .10, .648]);
        front.glow(x, y, 40 * k, [...WARM, .8 * struck]);
        struck *= Math.exp(-F.dt * 5);
      }
      if (sound.playing) {
        const [x, y] = at([.146, .71]), p = sound.position() % 4 / 4;
        front.alpha = 1 - p;
        for (const s of [0, .5]) {
          const r = (26 + (p + s) % 1 * 60) * k;
          front.line(
            Array.from(
              { length: 41 },
              (_, i) => [x + Math.cos(i / 40 * TAU) * r, y + Math.sin(i / 40 * TAU) * r * .8]
            ),
            1.2,
            F.LIGHT
          );
        }
        front.alpha = 1;
      }

      // every thing has a small star; the line goes to the one that the words are about
      const spot = q => [X(q.x), Math.max(Y(q.y), top)], [x1, y1] = spot(all[on]);
      end = end ? end.map((v, i) => v + ([x1, y1][i] - v) * (F.calm ? 1 : 1 - Math.exp(-F.dt * 5.5))) : [x1, y1];
      const near = 1 - smooth(4, 60, Math.hypot(end[0] - x1, end[1] - y1)), [ex, ey] = end;
      all.forEach((q, i) => {
        if (i === on) return;
        star(front, spot(q), 11 + 2 * Math.sin(F.time * 1.6 + i * 1.9), 1, {
          base: F.INK,
          light: F.LIGHT,
          thin: .3
        });
      });
      // on a phone the line comes up from the middle, or from nearer by when the thing lies too low for its slope
      const foot = words.offsetTop - 12,
        reach = Math.max(0, foot - ey - 14) / 1.333,
        from = L.phone
          ? [clamp(L.w * .5, ex - reach, ex + reach), foot]
          : [words.offsetLeft - 16, words.offsetTop + 13],
        ring = 12 + 2 * Math.sin(F.time * 2),
        P = L.phone
          ? [from, [from[0], ey + Math.abs(from[0] - ex) * 1.333 + ring], [ex, ey + ring]]
          : (() => {
            const dy = from[1] - ey,
              bend = clamp(ex + Math.abs(dy) * .75, ex, from[0] - 20),
              d = Math.hypot(bend - ex, dy) || 1;
            return [from, [bend, from[1]], [ex + (bend - ex) / d * ring, ey + dy / d * ring]];
          })();
      front.line(P, 4.2, [...DAY, .62 * (1 - lit)]);
      front.line(P, mix(1.35, 1.7, lit), F.ink);
      front.glow(ex, ey, 46, [...WARM, .55 * near]);
      const O = Array.from(
        { length: 37 },
        (_, i) => [ex + Math.cos(i / 36 * TAU) * ring, ey + Math.sin(i / 36 * TAU) * ring]
      );
      front.line(O, 4, [...DAY, .55 * (1 - lit)]);
      front.line(O, mix(1.35, 1.7, lit), F.ink);
      front.dot(ex, ey, 2.4, F.RED);
    }
  };
}
