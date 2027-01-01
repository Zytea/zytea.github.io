/* From Now to the repos: their name as a frame of girders high above the clouds, in the first light. It is still being built, and while the page
   goes on, a crane lets down the last piece of the S. The pictures are worked out by tools/scenes/girders.py. Here is the same camera once more,
   for what the page adds: the rope, the plan of the last piece in her red, and somebody who walks there. */
import { RAD } from '../site/js/draw.js';
import { title } from '../site/js/type.js';
import { css, html, picture, star } from './parts.mjs';

/* one picture for wide windows and one for upright ones, where the name stands in two rows.
     text    the row in which the last piece belongs        crane   its rope: how far up it begins, how high the piece hangs before
     walks   where she is, and how tall                     piece   where the picture of the last piece belongs, as the script says */
const KINDS = {
  wide: { W: 1600, H: 860, F: 1500, CX: 800, HZ: 300, turn: 31.9, x0: -12.75, eye: 6.1, z0: 27.8, text: 'REPOS', crane: [11.3, 7], walks: [3.5, 1.16], piece: [1306, 466, 164, 52] },
  tall: { W: 800, H: 1240, F: 1000, CX: 400, HZ: 690, turn: 18.8, x0: -11.3, eye: 5.2, z0: 33.3, text: 'POS', crane: [18.4, 13.4], walks: [8.4, 1.5], piece: [508, 800, 162, 40] }
};
const put = p => p.map(v => +v.toFixed(1)).join(' ');
export function girders(site, kind) {
  const { W, H, F, CX, HZ, turn, x0, eye, z0, text, crane, walks, piece } = KINDS[kind], c = Math.cos(turn * RAD), s = Math.sin(turn * RAD),
    // u along the row, v up, w out of the row towards us
    seen = (u, v, w = 0) => { const z = z0 + u * s - w * c; return [CX + F * (x0 + u * c + w * s) / z, HZ - F * (v - eye) / z, F / z]; }, line = (...all) => 'M' + all.map(p => put(seen(...p).slice(0, 2))).join('L');
  // the last stroke of the last letter: its last two points on one side, and on the other
  const all = title(text, { weight: .95 }).paths.at(-1).slice(1, -1).split('L').map(p => p.split(' ').map(Number)), half = all.length / 2, last = [all[half - 2], all[half - 1], all[half], all[half + 1]].map(([x, y]) => [x, 4 - y]),
    mid = last.reduce((sum, p) => sum + p[0] / 4, 0), [x, top] = seen(mid, crane[0], .2), lies = seen(mid, .5, .2)[1], sling = 44, at = seen(walks[0], -.52, .82), joint = seen(...last[0].map((v, i) => (v + last[3][i]) / 2), .05);
  return html`<div class="far-site is-${kind}" style="${css({ '--w': W, '--h': H, '--hang': +(lies - (crane[1] - .5) * seen(mid, 0, .2)[2] - sling - top).toFixed(1), '--down': +(lies - sling - top).toFixed(1), '--up': 34, '--px': piece[0], '--py': piece[1], '--pw': piece[2], '--ax': +at[0].toFixed(1), '--ay': +at[1].toFixed(1), '--tall': +(walks[1] * at[2]).toFixed(1), '--sx': +joint[0].toFixed(1), '--sy': +joint[1].toFixed(1) })}">
      ${picture(site, kind === 'wide' ? 'girders' : 'girders-tall', { cls: 'far-frame', sizes: kind === 'wide' ? '100vw' : '110vw' })}
      ${site.pictures.visitor && picture(site, 'visitor', { cls: 'far-walks', sizes: '60px' })}
      ${picture(site, kind === 'wide' ? 'girders-piece' : 'girders-tall-piece', { cls: 'far-piece', sizes: '12vw' })}
      <svg viewBox="0 0 ${W} ${H}">
        <g class="far-rail">${[[.22, 3], [-.16, 1.8]].map(([v, wide]) => `<path stroke-width="${(wide * at[2] / 52).toFixed(2)}" d="${line([walks[0] - 1, v, 1.5], [walks[0] + 1.6, v, 1.5])}"/>`).join('')}${[0, 1].map(i => `<path stroke-width="${(2.6 * at[2] / 52).toFixed(2)}" d="${line([Math.floor(walks[0]) + i, -.6, 1.5], [Math.floor(walks[0]) + i, .22, 1.5])}"/>`).join('')}</g>
        <path class="far-rope" style="transform-origin:${x.toFixed(1)}px ${top.toFixed(1)}px" d="M${put([x, top])}v100"/>
        <g class="far-hook"><path d="M${put([x, top - 5])}v7"/><path class="far-slings" d="M${put([x, top])}L${put([seen(last[0][0] - .8, 1, .2)[0], top + sling])}M${put([x, top])}L${put([seen(last[1][0] + 1.4, 1, .2)[0], top + sling])}"/></g>
        <path class="far-plan" d="${line(...last.map(p => [...p, .06]))}Z"/>
      </svg>
      ${star(0, 0, 'calc(64 * var(--q))', { cls: 'far-weld', alive: 1.3 })}
    </div>`;
}
