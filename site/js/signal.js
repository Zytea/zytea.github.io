/* Signal: five thin orbits round her, one for each instrument, with sixteen steps on each of them. A step that is on
   shines like a planet; a ray of light goes round and makes it sound. The sound itself is in sound.js. */
import { $, $$, PI, TAU, make, mod, setText, smooth, wrap } from './draw.js';
import { ROOMS, veil } from './rooms.js';
import { sound } from './sound.js';

// how wide each orbit is, and the colour of its beads
const RINGS = [1, .872, .744, .616, .488],
  INKS = [[20, 26, 51], [200, 36, 43], [255, 255, 255], [172, 131, 62], [43, 79, 198]];
const angle = i => wrap(PI - (i + .5) * TAU / 16);

export function signal(section, changed) {
  const play = $$('.asp-play, .g-play');
  for (const b of play) b.addEventListener('click', e => { e.preventDefault(); toggle(); });
  const pads = [],
    lit = new Array(80).fill(0),
    waves = [],
    grid = section && $('.asp-pads', section),
    tempo = section && $('.asp-bpm', section);

  function toggle() { sound.toggle(); sync(); }
  function sync() {
    for (const b of play) {
      b.setAttribute('aria-pressed', sound.playing);
      if (b.classList.contains('asp-play')) setText($('span', b) || b, sound.playing ? 'Stop' : 'Play');
    }
    changed();
    if (!section) return;
    tempo.value = sound.bpm;
    setText($('.asp-bpmv', section), String(sound.bpm));
    for (const b of $$('.asp-set', section)) b.setAttribute('aria-pressed', b.textContent === sound.name);
    pads.forEach((b, n) => b.setAttribute('aria-selected', sound.on(n >> 4, n & 15)));
  }
  if (section) {
    sound.tracks.forEach((track, k) => { // the steps are real buttons, laid over the drawing
      const row = make('div');
      row.setAttribute('role', 'row');
      row.setAttribute('aria-label', track.name);
      for (let i = 0; i < 16; i++) {
        const b = make('button', 'asp-pad');
        b.type = 'button';
        b.tabIndex = k || i ? -1 : 0;
        b.setAttribute('role', 'gridcell');
        b.setAttribute('aria-label', `${track.name}, step ${i + 1}`);
        pads.push(b);
        row.append(b);
      }
      grid.append(row);
      const item = make('li', '', track.name);
      item.style.setProperty('--c', `rgb(${INKS[k]})`);
      $('.asp-tracks', section).append(item);
    });
    for (const name of sound.sets) {
      const b = make('button', 'asp-set', name);
      b.type = 'button';
      b.addEventListener('click', () => { sound.load(name); sync(); });
      $('.asp-sets', section).append(b);
    }
    grid.addEventListener('click', e => {
      const n = pads.indexOf(e.target.closest('.asp-pad'));
      if (n >= 0) {
        sound.flip(n >> 4, n & 15);
        lit[n] = 1;
        sync();
      }
    });
    grid.addEventListener('keydown', e => {
      const n = pads.indexOf(e.target),
        move = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
      if (n < 0 || !move) return;
      e.preventDefault();
      e.stopPropagation();
      pads[n].tabIndex = -1;
      const next = pads[mod((n >> 4) + move[0], 5) * 16 + mod((n & 15) + move[1], 16)];
      next.tabIndex = 0;
      next.focus();
    });
    tempo.addEventListener('input', () => { sound.tempo(+tempo.value); sync(); });
    const share = $('.asp-share', section);
    share.addEventListener('click', async () => {
      const link = `${location.origin}/signal/#${sound.code()}`;
      try {
        await navigator.clipboard.writeText(link);
        setText(share, 'Link copied');
      } catch { location.href = link; setText(share, 'It is in the address bar'); }
      setTimeout(() => setText(share, 'Copy a link to this pattern'), 2400);
    });
  }
  sync();

  let placed = '';
  return {
    toggle,
    sync,
    draw(back, front, F, L) {
      const alpha = smooth(.42, .08, Math.abs(F.from('signal')));
      if (!section || alpha <= 0) return;
      back.alpha = alpha;
      veil(back, L, ROOMS.signal.mist, .56, .27);
      const at = F.ring, { INK, LIGHT, RED } = F, R = at.r;
      const key = [at.cx, at.cy, at.r, at.inc].map(v => v.toFixed(0)).join();
      if (key !== placed && F.rest < .01) {
        placed = key;
        const s = Math.max(24, R * .1);
        pads.forEach((b, n) => {
          const q = at(angle(n & 15), 0, RINGS[n >> 4]);
          b.style.transform = `translate(${(q[0] - s / 2).toFixed(1)}px,${(q[1] - s / 2).toFixed(1)}px)`;
          b.style.width = b.style.height = s.toFixed(1) + 'px';
        });
      }
      if (sound.playing) {
        const was = lit.slice();
        sound.struck(lit);
        lit.forEach((v, n) => { if (v === 1 && was[n] < .9) waves.push({ n, t: 0 }); });
      }
      for (let i = 0; i < 80; i++) lit[i] *= Math.exp(-F.dt * 6);
      const beat = sound.playing ? sound.position() : -1,
        tone = (x, y, pen) => pen === front && F.shade(x, y) > .5 ? LIGHT : INK;

      for (const pen of [back, front]) {
        const near = pen === front, from = near ? -PI / 2 : PI / 2;
        pen.alpha = alpha;
        for (let k = 1; k < 5; k++) {
          const P = Array.from({ length: 73 }, (_, i) => at(from + PI * i / 72, 0, RINGS[k]));
          pen.alpha = alpha * (near ? .8 : .42);
          pen.ribbon(P, near ? 1.3 : .9, i => tone(P[i][0], P[i][1], pen));
        }
        if (beat >= 0) {
          const a = angle(beat - .5);
          if (Math.cos(a) >= 0 === near) {
            const P = Array.from({ length: 12 }, (_, i) => at(a, 0, .40 + i * .062));
            pen.alpha = alpha * .9;
            pen.ribbon(P, i => 8 + i * 3, [255, 214, 150, .9], true);
            pen.ribbon(P, 1.4, RED);
          }
        }
        for (let k = 0; k < 5; k++)
          for (let i = 0; i < 16; i++) {
            const a = angle(i);
            if (Math.cos(a) > 0 !== near) continue;
            const n = k * 16 + i,
              [x, y, z] = at(a, 0, RINGS[k]),
              size = R * .0165 * (1 + z * .28),
              on = sound.on(k, i),
              up = lit[n];
            pen.alpha = alpha * (near ? 1 : .7);
            if (!on) {
              pen.dot(x, y, size * .42 + .9, tone(x, y, pen));
              pen.dot(x, y, size * .42 - .2, [246, 248, 252]);
              continue;
            }
            pen.alpha *= .55 + up * .45;
            pen.glow(
              x,
              y,
              size * (3.2 + up * 5),
              k === 2 ? [255, 255, 255]
                : k === 1 ? [255, 150, 130]
                : k === 3 ? [255, 214, 150]
                : k === 4 ? [150, 180, 255]
                : [180, 196, 230]
            );
            pen.alpha = alpha;
            const r = size * (1 + up * .55);
            pen.dot(x, y, r + 1.4, tone(x, y, pen) === LIGHT ? LIGHT : INK);
            pen.dot(x, y, r, INKS[k]);
            if (k !== 2) pen.dot(x - r * .3, y - r * .34, r * .3, [255, 255, 255, .55]);
          }
        for (const w of waves) {
          const k = w.n >> 4, a = angle(w.n & 15);
          if (Math.cos(a) > 0 !== near) continue;
          const [x, y] = at(a, 0, RINGS[k]),
            r = R * (.02 + w.t * .11),
            P = Array.from(
              { length: 25 },
              (_, i) => [x + Math.cos(i * TAU / 24) * r, y + Math.sin(i * TAU / 24) * r * .55]
            );
          pen.alpha = alpha * (1 - w.t) ** 2 * .8;
          pen.ribbon(P, 1.1, k === 2 ? INK : INKS[k]);
        }
        pen.alpha = 1;
      }
      for (const w of waves) w.t += F.dt * 1.7;
      while (waves.length && waves[0].t >= 1) waves.shift();
    }
  };
}
