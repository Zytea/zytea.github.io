/* A record as wide as the ring of a planet, for the end of the page before Signal (tools/ends.mjs). site/img/far-record.avif is the disc
   (tools/scenes/disc.py), and what plays on it is drawn here: the five orbits of the machine, its tunes on the far side, and in front a
   name. A name is only one from here: its letters are cut by the orbits, so each level stroke of a letter is a long note, and each
   slope a few short ones. From any other side they would be notes and nothing else, as the stars of a constellation are only stars.

   The camera is the one of the picture: 0 0 is the middle of the disc, one unit is as long there as in the plane, the eye is D away
   and looks down on it by EL. */
import { lettering } from '../site/js/letters.js';
import { SETS } from '../site/js/sound.js';

const D = 3600, EL = 21 * Math.PI / 180, S = Math.sin(EL), C = Math.cos(EL), IN = 612, OUT = 936, STEP = (OUT - IN) / 5;
export const orbits = Array.from({ length: 5 }, (_, i) => IN + (i + .5) * STEP);

const n1 = v => +v.toFixed(1);
// a place in the plane, r from the axis and a round it (0: in front, to the right)
export function seen(r, a) {
  const x = r * Math.sin(a), z = r * Math.cos(a), far = D - z * C;
  return [D * x / far, D * z * S / far];
}
// a circle round the axis is an ellipse here
function oval(r) {
  const [, front] = seen(r, 0), [, back] = seen(r, Math.PI), [x, y] = seen(r, Math.PI / 2), cy = (front + back) / 2, ry = (front - back) / 2;
  return { cy, ry, rx: x / Math.sqrt(1 - ((y - cy) / ry) ** 2) };
}
const ovals = orbits.map(oval), at = (o, x) => o.cy + o.ry * Math.sqrt(1 - (x / o.rx) ** 2);
const note = (o, from, to) => `M${n1(from)} ${n1(at(o, from))}A${n1(o.rx)} ${n1(o.ry)} 0 0 0 ${n1(to)} ${n1(at(o, to))}`;

// where the letters meet the orbits. A letter is 4 units high, so there is an orbit at each unit
function notes(text, unit) {
  const { lines, w } = lettering(text, Infinity, () => 1.15), rows = orbits.map(() => []), put = (row, a, b) => rows[row].push([a, b]);
  for (const l of lines) for (let i = 1; i < l.length; i++) {
    const [[x0, y0], [x1, y1]] = [l[i - 1], l[i]];
    if (y0 === y1) { put(Math.round(y0), Math.min(x0, x1), Math.max(x0, x1)); continue; }
    if (l.length === 2 && y0 === 2 && y1 === 4) { put(3, x0 - .5, x1 - .5); continue; }      // the short stroke of an A lies level here, or one would read three slopes
    for (let y = Math.ceil(Math.min(y0, y1)); y <= Math.max(y0, y1); y++) { const x = x0 + (x1 - x0) * (y - y0) / (y1 - y0); put(y, x - .27, x + .27); }
  }
  // notes that touch are one
  return rows.map(row => row.sort((a, b) => a[0] - b[0]).reduce((all, [a, b]) => {
    const last = all.at(-1);
    if (last && a <= last[1] + .05) last[1] = Math.max(last[1], b); else all.push([a, b]);
    return all;
  }, []).map(p => p.map(v => (v - w / 2) * unit)));
}

export function record(text, unit = 27.5) {
  const word = notes(text, unit), end = Math.max(...word.flat(2)), start = Math.min(...word.flat(2)),
    // the four tunes stand behind the name, each once round its part of the disc
    kinds = ['', '', '', '', ''], tunes = Object.values(SETS).filter(Boolean), wide = 224 / 64;
  tunes.forEach(([, ...rows], t) => rows.forEach((row, j) => [...row].forEach((ch, k) => {
    if (ch === '.') return;
    const a = (68 + (t * 16 + k + .5) * wide) * Math.PI / 180, r = orbits[4 - j], [x0, y0] = seen(r, a - .012), [x1, y1] = seen(r, a + .012);
    kinds[4 - j] += `M${n1(x0)} ${n1(y0)}L${n1(x1)} ${n1(y1)}`;
  })));
  const line = r => { const o = oval(r); return `<ellipse cy="${n1(o.cy)}" rx="${n1(o.rx)}" ry="${n1(o.ry)}"/>`; }, rim = oval(OUT + 20),
    // the angle on the screen at which the arm stands, clockwise from the right
    turned = x => Math.atan2(at(ovals[4], x), x) * 180 / Math.PI;
  return {
    from: turned(start - unit * .8), to: turned(end + unit * .9),
    svg: `<svg class="far-roll" viewBox="-1150 -372 2300 900"><defs><clipPath id="far-round"><ellipse cy="${n1(rim.cy)}" rx="${n1(rim.rx)}" ry="${n1(rim.ry)}"/></clipPath></defs>
      <g class="orbits">${orbits.map(line).join('')}</g><g class="tunes">${kinds.map(d => `<path d="${d}"/>`).join('')}</g></svg>
      <svg class="far-roll is-played" viewBox="-1150 -372 2300 900"><defs><filter id="far-soft" filterUnits="userSpaceOnUse" x="-690" y="80" width="1380" height="448" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9"/></filter></defs>${[' soft" filter="url(#far-soft)', ''].map(c => `<g class="notes${c}">${word.map((row, i) => `<path d="${row.map(([a, b]) => note(ovals[i], a, b)).join('')}"/>`).join('')}</g>`).join('')}</svg>
      <svg class="far-roll" viewBox="-1150 -372 2300 900"><g clip-path="url(#far-round)"><g class="arm"><path d="M14 0H1500"/><path d="M14 0H1500"/></g></g></svg>`
  };
}
