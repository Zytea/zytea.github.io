/* Signal: a planet whose rings are the five tracks of a sequencer, sixteen steps each. The sound itself is in sound.js. */
import { $, $$, PI, TAU, make, mod, setText } from './draw.js';
import { sound } from './sound.js';

const RINGS = [.90, .795, .69, .585, .48], HALF = .043, WIDE = TAU / 16 * .43;
const angle = i => PI - (i + .5) * TAU / 16;

export function signal(section, changed) {
  if (!section) return { lay() {}, draw() {}, toggle() {} };
  const pads = [], lit = new Array(80).fill(0), grid = $('.asp-pads', section), play = $$('.asp-play, .g-play'), tempo = $('.asp-bpm', section);

  // the steps are real buttons, laid over the drawing
  sound.tracks.forEach((track, k) => {
    const row = make('div'); row.setAttribute('role', 'row'); row.setAttribute('aria-label', track.name);
    for (let i = 0; i < 16; i++) { const b = make('button', 'asp-pad'); b.type = 'button'; b.tabIndex = k || i ? -1 : 0; b.setAttribute('role', 'gridcell'); b.setAttribute('aria-label', `${track.name}, step ${i + 1}`); pads.push(b); row.append(b); }
    grid.append(row);
    const item = make('li', '', track.name); item.style.setProperty('--c', `var(--${track.ink})`); $('.asp-tracks', section).append(item);
  });
  for (const name of sound.sets) { const b = make('button', 'asp-set', name); b.type = 'button'; b.addEventListener('click', () => { sound.load(name); sync(); }); $('.asp-sets', section).append(b); }
  grid.addEventListener('click', e => { const n = pads.indexOf(e.target.closest('.asp-pad')); if (n >= 0) { sound.flip(n >> 4, n & 15); sync(); } });
  grid.addEventListener('keydown', e => {
    const n = pads.indexOf(e.target), move = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key]; if (n < 0 || !move) return;
    e.preventDefault(); e.stopPropagation(); pads[n].tabIndex = -1; const next = pads[mod((n >> 4) + move[0], 5) * 16 + mod((n & 15) + move[1], 16)]; next.tabIndex = 0; next.focus();
  });
  for (const b of play) b.addEventListener('click', toggle);
  tempo.addEventListener('input', () => { sound.tempo(+tempo.value); sync(); });
  const share = $('.asp-share', section); share.addEventListener('click', async () => {
    const link = `${location.origin}/signal/#${sound.code()}`; try { await navigator.clipboard.writeText(link); setText(share, 'Link copied'); } catch { location.hash = sound.code(); setText(share, 'It is in the address bar'); }
    setTimeout(() => setText(share, 'Copy a link to this pattern'), 2400);
  });

  function toggle() { sound.playing ? sound.stop() : sound.play(); sync(); }
  function sync() {
    for (const b of play) b.setAttribute('aria-pressed', sound.playing);
    setText($('.asp-play', section), sound.playing ? 'Stop' : 'Play'); tempo.value = sound.bpm; setText($('.asp-bpmv', section), String(sound.bpm));
    for (const b of $$('.asp-set', section)) b.setAttribute('aria-pressed', b.textContent === sound.name);
    pads.forEach((b, n) => b.setAttribute('aria-pressed', sound.on(n >> 4, n & 15))); changed();
  }
  sync();

  const step = (at, a, k, up) => { // the outline of one step of one ring, lifted off it by "up"
    const P = []; for (let i = 0; i <= 5; i++) P.push(at(a - WIDE + 2 * WIDE * i / 5, 0, RINGS[k] - 1 - HALF, -up)); for (let i = 5; i >= 0; i--) P.push(at(a - WIDE + 2 * WIDE * i / 5, 0, RINGS[k] - 1 + HALF, -up)); return P;
  };
  return {
    toggle, sync,
    lay(at) { pads.forEach((b, n) => { const k = n >> 4, a = angle(n & 15), q = at(a, 0, RINGS[k] - 1), r = at(a, .05, RINGS[k] - 1), s = Math.max(20, Math.hypot(q[0] - r[0], q[1] - r[1]) * 1.9); b.style.transform = `translate(${(q[0] - s / 2).toFixed(1)}px,${(q[1] - s / 2).toFixed(1)}px)`; b.style.width = b.style.height = s.toFixed(1) + 'px'; }); },
    draw(back, front, at, alpha, dt, colours) {
      if (sound.playing) sound.struck(lit); for (let i = 0; i < 80; i++) lit[i] *= Math.exp(-dt * 9);
      const beat = sound.playing ? sound.position() : -1;
      for (const near of [false, true]) {
        const c = near ? front : back, half = [...Array(16).keys()].filter(i => (Math.cos(angle(i)) > 0) === near).sort((a, b) => Math.cos(angle(a)) - Math.cos(angle(b))); c.alpha = alpha;
        for (const i of half) for (let k = 0; k < 5; k++) {
          const a = angle(i), up = lit[k * 16 + i] * .16;
          if (!sound.on(k, i)) { const P = step(at, a, k, 0); c.area(P, 'rgba(245,247,248,.42)', false); c.line([...P, P[0]], 1, '#7b7e82'); continue; }
          if (up > .004) for (let q = 0; q < 1; q += .25) c.area(step(at, a, k, up * q), colours.ink);
          const P = step(at, a, k, up > .004 ? up : 0); c.area(P, colours[sound.tracks[k].ink], false); c.line([...P, P[0]], 1.5, colours.ink);
        }
        if (beat >= 0) { const a = PI - beat * TAU / 16; if ((Math.cos(a) > 0) === near) c.line([at(a, 0, -.6), at(a, 0, .1)], 4, colours.red); }
        c.alpha = 1;
      }
    }
  };
}
