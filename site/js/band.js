/* The band: one strip of metal that plays every part on the page. It is the zodiac round her, a ruler of dates,
   the ring of a planet, a dial, the edge of the solar system. White side out: day. Black side in: night.

   A pose of the band:
     cx, cy, r           centre and radius in px
     inc, roll           how far we look down on it, how far it leans (radians)
     bend                1 a closed ring .. 0 a straight ruler
     flare               0 upright like a crown, +90 degrees flat with the white side up, -90 degrees flat with the black side up
     half                half its width, in radians of the ring
     rot                 the longitude that stands in front
     figures, deg, days  how strongly the constellations, the degrees and the days show, 0..1 */
import { PI, TAU, RAD as D, ZONE, clamp, starPoints, wrap } from './draw.js';
import { sunAt, zodiac } from './sky.js';

const EYE = 4.2;                                                     // how far away we stand, in radii
const THICK = .034;                                                  // of the metal, in radii

// Turns a place on the band into a place on the screen. space(pose) returns at(a, v, k, d) -> [x, y, depth, scale]
// a: angle from the front, v: across the band, k: extra radius, d: depth into the metal
export function space(b) {
  const ci = Math.cos(b.inc), si = Math.sin(b.inc), cr = Math.cos(b.roll), sr = Math.sin(b.roll), cf = Math.cos(b.flare || 0), sf = Math.sin(b.flare || 0);
  const B = b.bend ?? 1, flat = B < 1e-3;
  const at = (a, v, k = 0, d = 0) => {
    const s = Math.sin(B * a), c = Math.cos(B * a), off = k - v * sf - d * cf;
    const X = (flat ? a : s / B) + s * off, Z = (flat ? 1 : (c - 1) / B + 1) + c * off, Y = v * cf - d * sf;
    const y = Y * ci - Z * si, z = Y * si + Z * ci, q = EYE / Math.max(.2, EYE - z) * b.r;
    return [b.cx + (X * cr - y * sr) * q, b.cy - (X * sr + y * cr) * q, z, q];
  };
  // which side we see at an angle: 1 straight onto the white side .. -1 straight onto the black side
  at.facing = a => { const c = Math.cos(B * a), s = Math.sin(B * a), k = flat ? 0 : (1 - c) / B; return (EYE * (sf * si + cf * c * ci) - cf * (k + c)) / Math.hypot(flat ? a : s / B, EYE * si, 1 - k - EYE * ci); };
  at.turn = Math.abs(cf) > 1e-6 ? (1 - B * EYE * sf * si / cf) / (B * (EYE * ci - 1) + 1) : 2;      // cosine of the angle where the side changes
  at.depth = a => flat ? 1 : (Math.cos(B * a) - 1) / B + 1;
  at.bend = B; at.cx = b.cx; at.cy = b.cy; at.r = b.r; at.half = b.half;
  return at;
}

// the pieces of the band that show one side and lie on one side of whatever stands in the middle
function pieces(at) {
  const cuts = [-PI, PI], add = cos => { if (cos > -1 && cos < 1) { const t = Math.acos(cos) / Math.max(at.bend, 1e-3); if (t < PI) cuts.push(t, -t); } };
  if (at.bend > 1e-3) { add(1 - at.bend); add(at.turn); }
  cuts.sort((a, b) => a - b);
  const out = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const a = cuts[i], b = cuts[i + 1], m = (a + b) / 2, last = out.at(-1); if (b - a < 1e-4) continue;
    const piece = { a, b, front: at.depth(m) > 0, white: at.facing(m) > 0 };
    if (last && last.front === piece.front && last.white === piece.white) last.b = b; else out.push(piece);
  }
  const first = out[0], last = out.at(-1);
  if (at.bend > .9999 && first !== last && first.front === last.front && first.white === last.white) { last.b = first.b + TAU; out.shift(); }
  return out.sort((x, y) => x.front * 2 + x.white - y.front * 2 - y.white);
}

function metal(white, facing) { // a little darker where it turns away from us
  const m = Math.min(1, Math.abs(facing)), g = white ? 118 + 128 * m ** .55 : 20 + 34 * (1 - m) ** 2.2, tint = white ? [0, 1.5, 2.5] : [0, 1, 5];
  return tint.map(e => g + e | 0);
}

function print(c, at, a, v, text, weight, size, dir, align, colour, halo) { // letters printed on the metal, bent with it
  const o = at(a, v), x = at(a + .01 * dir, v), y = at(a, v - .01), m = size * 100;
  c.text(text, weight, o, [(x[0] - o[0]) * m, (x[1] - o[1]) * m], [(y[0] - o[0]) * m, (y[1] - o[1]) * m], colour, halo, align);
}

/* Draws the band with two pens (pen.js), one for the canvas behind and one for the canvas in front, so that something can stand between its far half and its near half.
   o = { w, h, time, colours, bodies: from sky.js, dates: from yearOf() } */
export function drawBand(back, front, b, o) {
  const eye = space(b), w = b.half, unit = clamp(b.r / 430, .62, 1.5), { ink, paper, red, blue } = o.colours;
  const figures = b.figures ?? 1, degrees = b.deg ?? 1, days = b.days ?? 1;
  const angle = lon => wrap(lon - b.rot), seen = q => q[0] > -260 && q[0] < o.w + 260 && q[1] > -260 && q[1] < o.h + 260;
  const later = [];

  for (const r of pieces(eye)) {
    const c = r.front ? front : back, at = r.white ? eye : Object.assign((a, v, k, d = 0) => eye(a, v, k, d + THICK), { facing: eye.facing });
    const print1 = r.white ? ink : paper, dir = r.white ? 1 : -1, n = Math.max(2, Math.ceil((r.b - r.a) / (2.5 * D))), wide = (r.b - r.a) / n;
    const facing = Array.from({ length: n }, (_, i) => at.facing(r.a + wide * (i + .56))), tone = facing.map(f => metal(r.white, f)), slice = a => clamp(Math.floor(((a < r.a ? a + TAU : a) - r.a) / wide), 0, n - 1);       // in slices of 2.5 degrees
    const on = (a, least) => (a >= r.a && a <= r.b || a + TAU <= r.b) && Math.abs(facing[slice(a)]) > least;
    const edge = (v, k, d) => Array.from({ length: n + 1 }, (_, i) => at(r.a + wide * i, v, k, d));

    // the stars on this piece, constellation by constellation: { s: the star, a: its angle, p: its place on the screen }
    const stars = figures > .02 ? zodiac.map(k => k.stars.map(s => { const a = angle(s.lon); return on(a, .05) ? { s, a: a < r.a ? a + TAU : a, p: at(a, s.lat) } : null; })) : [];
    const links = (thick, colour, within) => stars.forEach((list, k) => { // within: only what lies on the metal
      for (const [i, j] of zodiac[k].lines) {
        const A = list[i], B = list[j]; if (!A || !B || Math.abs(A.a - B.a) > 2 || !seen(A.p) && !seen(B.p)) continue; let from = A.p, to = B.p;
        if (within) {
          const up = B.s.lat - A.s.lat || 1e-9, p = (-w - A.s.lat) / up, q = (w - A.s.lat) / up, f = Math.max(0, Math.min(p, q)), t = Math.min(1, Math.max(p, q)), way = f => [A.p[0] + (B.p[0] - A.p[0]) * f, A.p[1] + (B.p[1] - A.p[1]) * f];
          if (f >= t) continue; from = way(f); to = way(t);
        }
        c.line([from, to], thick, colour);
      }
    });
    const dots = (colour, within) => { for (const list of stars) for (const q of list) if (q && q.s.mag >= 1.75 && !(within && Math.abs(q.s.lat) > w) && seen(q.p)) c.dot(q.p[0], q.p[1], Math.max(1.3, 4.3 - q.s.mag * .72) * unit, colour); };

    // constellations are wider than the band: what sticks out is drawn first, in ink
    if (figures > .02) { c.alpha = figures; if (r.front) links(4 * unit, paper); links(1.35 * unit, ink); dots(ink); c.alpha = 1; }

    for (let i = 0; i < n; i++) { // the metal
      const a0 = r.a + wide * i, a1 = Math.min(r.b, a0 + wide * 1.12), q = [at(a0, -w), at(a1, -w), at(a1, w), at(a0, w)]; if (q.some(seen)) c.area(q, tone[i], false);
    }

    // and what is printed on it
    const thin = Math.max(.8, unit) * (1 + .35 * figures); if (figures > .02) { c.alpha = figures; links(1.35 * unit, print1, true); dots(print1, true); }
    if (degrees > .02) {
      c.alpha = degrees;
      for (let i = 0; i < 360; i++) { const a = angle(i * D); if (!on(a, .04)) continue; const q = at(a, w); if (seen(q)) c.line([q, at(a, w - w * (i % 30 === 0 ? 2 : i % 10 === 0 ? .34 : i % 5 === 0 ? .24 : .14))], thin, print1); }
      for (let i = 0; i < 360; i += 10) { const a = angle(i * D); if (on(a, .13) && seen(at(a, w))) print(c, at, a + dir * w * .10, w * .56, String(i), 480, w * .185, dir, 'left', print1, tone[slice(a)]); }
    }
    if (days > .02) {
      c.alpha = days;
      for (const d of o.dates) { const a = angle(d.lon); if (!on(a, .04)) continue; const q = at(a, -w); if (seen(q)) c.line([q, at(a, -w + w * (d.day === 1 ? .46 : d.day % 5 === 0 && d.day < 30 ? .2 : .11))], thin, print1); }
      for (const d of o.dates) if (d.day === 15) { const a = angle(d.lon); if (on(a, .13) && seen(at(a, 0))) print(c, at, a, -w * .66, d.month, 600, w * .235, dir, 'center', print1, tone[slice(a)]); }
    }
    c.alpha = 1;

    // its edges, and how thick it is
    const top = edge(w); c.line(edge(-w), (r.front ? 3 : 2) * unit, ink); c.strip(top, edge(w, 0, r.white ? THICK : -THICK), ink); c.line(top, 1.2 * unit, ink);

    later.push(() => { // the brightest stars, the Sun, the Moon and the planets lie on top of everything
      if (figures > .02) {
        c.alpha = figures;
        for (const list of stars) for (const q of list) {
          if (!q || q.s.mag > 1.75 || !seen(q.p)) continue; const { s, p: X } = q;
          const h = (66 - s.mag * 17) * unit * X[3] / b.r * (1 + .12 * Math.sin(o.time * 2.2 + s.lon * 40)), P = starPoints(X[0], X[1], h, h * .27);
          c.area(P, r.white ? blue : paper); if (r.white) c.line([...P, P[0]], 1.4 * unit, ink);
        }
        c.alpha = 1;
      }
      for (const s of o.bodies) {
        const a = angle(s.lon); if (!on(a, .04)) continue; const X = at(a, s.lat); if (!seen(X)) continue;
        const size = ({ Sun: 17, Moon: 11, Jupiter: 7.5, Venus: 7.5 }[s.name] || 5.5) * unit, rim = s.name === 'Sun' ? 0 : .8 * unit;
        if (rim) c.dot(X[0], X[1], size + rim, r.white && s.name !== 'Moon' ? paper : ink); c.dot(X[0], X[1], size - rim, s.name === 'Sun' ? red : s.name === 'Moon' || !r.white ? paper : ink);
      }
    });
  }
  for (const draw of later) draw();
}

// every day of the year round a moment, with the Sun's longitude on it
export function yearOf(ms) {
  const y = new Date(ms + ZONE).getUTCFullYear(), out = [], names = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  for (let t = Date.UTC(y, 0, 1); t < Date.UTC(y + 1, 0, 1); t += 864e5) { const d = new Date(t); out.push({ day: d.getUTCDate(), month: names[d.getUTCMonth()], lon: sunAt(t) }); }
  return out;
}
