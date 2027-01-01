/* The sky of this minute, as somebody sees it who looks up towards the south somewhere on the meridian of UTC+8: the stars of
   sky.js with the lines between them, and the Milky Way where it really runs. The dust in it is only drawn. */
import { RAD, TAU, chance } from './draw.js';
import { northAt } from './north.js';
import { bodies, constellations } from './sky.js';
import { equatorial, galactic } from './universe.js';

export function heaven(canvas, ms = Date.now()) {
  const c = canvas.getContext('2d'), ra = northAt(ms) * RAD, dec = 26 * RAD,
    // the way out of the middle, to the west (right) and to the north (up)
    O = [Math.cos(dec) * Math.cos(ra), Math.cos(dec) * Math.sin(ra), Math.sin(dec)], R = [Math.sin(ra), -Math.cos(ra), 0], U = [-Math.sin(dec) * Math.cos(ra), -Math.sin(dec) * Math.sin(ra), Math.cos(dec)],
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let w = 0, h = 0;
  const at = v => { const k = 1 + dot(v, O); return k < .5 ? null : [w / 2 + dot(v, R) / k * h * 1.36, h * .5 - dot(v, U) / k * h * 1.36]; },
    glow = (x, y, r, colour, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, colour); g.addColorStop(1, colour + '00'); c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); },
    // four thin rays, crosswise: a bright star has two of these, the shorter one between the longer ones
    rays = (x, y, l, wide, turn) => { c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); for (let k = 0; k < 4; k++) { c.moveTo(-wide, 0); c.lineTo(0, -l); c.lineTo(wide, 0); c.rotate(Math.PI / 2); } c.fill(); c.restore(); };
  function draw() {
    const much = Math.min(2, devicePixelRatio || 1), box = canvas.getBoundingClientRect();
    w = canvas.offsetWidth || box.width; h = canvas.offsetHeight || box.height;
    canvas.width = w * much; canvas.height = h * much;
    c.scale(much, much);
    c.globalCompositeOperation = 'lighter';
    const luck = chance(7), bell = () => (luck() + luck() + luck() + luck() - 2) * 1.1;
    for (let k = 0; k < 260; k++) {                                   // light, thicker towards the middle of the galaxy
      const l = luck() * 360, p = at(galactic(l, bell() * 5)), near = Math.cos(l * RAD) * .5 + .5;
      if (p) glow(...p, h * (.07 + luck() * .16), near > .6 ? '#a3a9ba' : '#66758f', .035 + near * .05);
    }
    c.fillStyle = '#e6eaf2';
    for (let k = 0; k < 5200; k++) {
      const p = at(galactic(luck() * 360, bell() * (luck() < .7 ? 7 : 40)));
      if (!p) continue;
      c.globalAlpha = .12 + luck() ** 3 * .75;
      const s = .5 + luck() ** 4 * 1.1;
      c.fillRect(p[0], p[1], s, s);
    }
    c.globalCompositeOperation = 'source-over';
    c.strokeStyle = '#bac8da'; c.lineWidth = 1.2; c.globalAlpha = .55; c.beginPath();
    const all = constellations.map(k => k.stars.map(s => ({ ...s, p: at(equatorial(s.ra / RAD, s.dec / RAD)) })));
    constellations.forEach((k, i) => { for (const [a, b] of k.lines) { const p = all[i][a].p, q = all[i][b].p; if (p && q) { c.moveTo(...p); c.lineTo(...q); } } });
    c.stroke();
    c.fillStyle = '#fff';
    for (const s of all.flat()) {
      if (!s.p) continue;
      const r = Math.max(1, 4.4 - s.mag * .72);
      glow(...s.p, r * 5, '#a9c0dc', .7);
      c.globalAlpha = 1; c.fillStyle = '#fff';
      if (s.mag < 1.7) { rays(...s.p, r * 8, r * .28, 0); rays(...s.p, r * 3, r * .24, Math.PI / 4); }
      c.beginPath(); c.arc(...s.p, r * .62, 0, TAU); c.fill();
    }
    for (const b of bodies(ms).slice(1)) {                            // the Moon and the planets of tonight
      if (!b.lon) continue;
      const e = 23.4393 * RAD, v = [Math.cos(b.lon), Math.sin(b.lon) * Math.cos(e), Math.sin(b.lon) * Math.sin(e)], p = at(v), big = b.name === 'Moon';
      if (!p) continue;
      glow(...p, h * (big ? .09 : .04), '#f0dcb4', .75);
      c.globalAlpha = 1; c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(...p, big ? h * .017 : 3.4, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }
  draw();
  let wait = 0;
  addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(draw, 200); });
  return draw;
}
