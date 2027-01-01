/* The sky round its pole, as one sees it looking north: a star stands as far from the middle of the drawing as it stands from the
   pole, and one degree is `one` pixels wide. The stars tell the story on the page about her, in five drawings:

     trails()     the way that every star has gone in the last hours
     fading()     a map whose lights go out, one after the other
     measured()   that old map once more, empty, and beside each place the star as it stands today
     map()        the new map, on paper
     night()      the new map as a night, dark at first, then lit from one place outwards

   x, y: the pole on the canvas, turn: how far the sky has turned, in degrees, p: how far the drawing has come, from 0 to 1 */
import { RAD, TAU, chance, clamp, density, glint, mix, smooth } from './draw.js';
import { northAt } from './north.js';
import { constellations } from './sky.js';
import { title } from './type.js';

// where a star stands: how far from the pole, in degrees, and in which direction. Time goes against the clock
const far = s => 90 - s.dec / RAD, angle = (s, ms) => s.ra - (northAt(ms) + 90) * RAD;
// two constellations may share a star: here it is one, and every line knows its two ends
const known = new Map(), same = s => { const key = `${s.ra.toFixed(4)} ${s.dec.toFixed(4)}`; if (!known.has(key)) known.set(key, s); return known.get(key); },
  LINES = constellations.flatMap(k => k.stars.map(same) && k.lines.map(([i, j]) => [same(k.stars[i]), same(k.stars[j])]));
export const stars = [...known.values()];
const POLE = stars.find(s => s.name === 'Polaris');

function fresh(canvas, most) {
  const k = density(most), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const c = canvas.getContext('2d');
  c.setTransform(k, 0, 0, k, 0, 0);
  c.globalAlpha = 1;
  c.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);
  return c;
}
// a light with eight rays, the upright ones longer. inks: its glow and its core
function compass(c, x, y, r, inks) {
  const glow = c.createRadialGradient(x, y, 0, x, y, r * .62);
  inks.forEach((ink, i) => glow.addColorStop(i / (inks.length - 1), ink));
  c.fillStyle = glow;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
  for (let i = 0; i < 8; i++) {
    const long = r * (i % 2 ? .56 : 1), a = i * TAU / 8, wide = r * .021;
    const ray = c.createLinearGradient(x, y, x + long * Math.sin(a), y - long * Math.cos(a));
    ray.addColorStop(0, '#fff'); ray.addColorStop(.45, '#fdf3dc'); ray.addColorStop(1, '#f3ddb400');
    c.fillStyle = ray;
    c.beginPath();
    c.moveTo(x + long * Math.sin(a), y - long * Math.cos(a));
    c.lineTo(x + wide * Math.cos(a), y + wide * Math.sin(a));
    c.lineTo(x - wide * Math.cos(a), y - wide * Math.sin(a));
    c.fill();
  }
}
// a soft round light, drawn once for each colour and laid down in every size
const lamps = new Map();
function lamp(c, ink, x, y, r) {
  let one = lamps.get(ink);
  if (!one) {
    one = document.createElement('canvas');
    one.width = one.height = 128;
    const d = one.getContext('2d'), glow = d.createRadialGradient(64, 64, 0, 64, 64, 64);
    for (const [at, alpha] of [[0, 'ff'], [.12, 'b8'], [.3, '52'], [.6, '16'], [1, '00']]) glow.addColorStop(at, ink + alpha);
    d.fillStyle = glow;
    d.fillRect(0, 0, 128, 128);
    lamps.set(ink, one);
  }
  c.drawImage(one, x - r, y - r, 2 * r, 2 * r);
}
/* no star shines through a word: what lies behind these boxes is wiped out again. [x, y, w, h, how much]. Only the shadows of the boxes fall on the
   drawing, they themselves lie far outside: so nothing has an edge, and round a box all fades over nearly twice as many pixels as soft says */
function hush(c, boxes = [], soft = 84) {
  const k = c.getTransform().a, away = 2 * c.canvas.width + 4000, more = soft * .8;
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.globalAlpha = 1;
  c.shadowBlur = soft * k;
  c.shadowOffsetX = away;
  for (const [x, y, w, h, much = 1] of boxes) { c.shadowColor = `rgba(0,0,0,${much})`; c.fillRect(x - more - away / k, y - more, w + 2 * more, h + 2 * more); }
  c.restore();
}
/* and where single lights stand, none of them is cut in two: a star near a word is not there, nor is a line that would run through one.
   at(): how much of a light is left at a place, along(): of a line between two */
function quiet(boxes = []) {
  const at = (x, y) => { let left = 1; for (const [bx, by, w, h, much = 1] of boxes) left = Math.min(left, 1 - much * (1 - smooth(8, 30, Math.hypot(Math.max(bx - x, 0, x - bx - w), Math.max(by - y, 0, y - by - h))))); return left; };
  return { at, along(ax, ay, bx, by) { let left = 1; for (let i = 0; i < 10 && left > 0; i++) left = Math.min(left, at(mix(ax, bx, i / 9), mix(ay, by, i / 9))); return left; } };
}
// numbers in the alphabet of the signature, high: how high a digit is
const cut = new Map();
function number(c, text, x, y, high) {
  if (!cut.has(text)) { const { paths, w } = title(text, { weight: .62 }); cut.set(text, { path: new Path2D(paths.join('')), w }); }
  const { path, w } = cut.get(text), k = high / 4;
  c.save();
  c.translate(x, y); c.scale(k, k);
  c.fill(path);
  c.restore();
  return w * k;
}
const strong = s => Math.max(0, 5 - s.mag);

/* ---------- one: how wide a degree is, sweep: how far the stars have gone, in degrees */
const INKS = ['#fbf6ea', '#ecd9b4', '#c9d3e0', '#d6b582'];
export function trails(canvas, { x, y, one, sweep, boxes, ms = Date.now() }) {
  const c = fresh(canvas, 1.25);
  compass(c, x, y, one * 78, ['#fff6e0d0', '#f0d9ae70', '#d9bd9428', '#d9bd9400']);
  c.lineCap = 'round';
  stars.forEach((s, i) => {
    const r = far(s) * one, a = angle(s, ms), k = strong(s);
    c.strokeStyle = INKS[i % 4];
    for (const [part, alpha] of [[1, .34], [.62, .34], [.3, .5]]) {
      c.globalAlpha = alpha * (.55 + k * .11);
      c.lineWidth = (.16 + k * .085) * one;
      c.beginPath();
      c.arc(x, y, r, a, a + sweep * part * RAD);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(x + r * Math.cos(a), y + r * Math.sin(a), (.17 + k * .07) * one, 0, TAU);
    c.fill();
  });
  hush(c, boxes);
}

/* ---------- the lights go out, the weak ones first, the pole star at the very end. Where one stood, an empty place is left.
   low: where the ground begins, there the haze swallows them */
const turnOf = new Map([...stars].map((s, i) => [s, s === POLE ? -9 : s.mag + (i * 7919 % 97) / 97 * 2.4]).sort((a, b) => b[1] - a[1]).map(([s], i, all) => [s, s === POLE ? .9 : .04 + .74 * i / all.length]));
export function fading(canvas, { x, y, one, turn, p, low, boxes }) {
  const c = fresh(canvas, 1.5), at = s => { const a = s.ra + turn * RAD, r = far(s) * one; return [x + r * Math.cos(a), y + r * Math.sin(a)]; },
    left = s => 1 - smooth(0, 1, (p - turnOf.get(s)) / .05), clear = py => smooth(low, low - 200 * one / 7, py), calm = quiet(boxes);
  c.strokeStyle = '#f3e9dc';
  c.lineWidth = Math.max(1, one * .17);
  for (const [a, b] of LINES) {
    const on = Math.min(left(a), left(b)), [ax, ay] = at(a), [bx, by] = at(b);
    if (ay > low && by > low) continue;
    c.globalAlpha = (.14 + .36 * on) * clear((ay + by) / 2) * calm.along(ax, ay, bx, by);
    c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
  }
  for (const s of stars) {
    const [px, py] = at(s), seen = clear(py) * calm.at(px, py);
    if (seen <= 0 || px < -40 || px > canvas.clientWidth + 40) continue;
    const u = clamp((p - turnOf.get(s)) / .05, 0, 1), on = left(s), flash = Math.sin(Math.PI * u), k = strong(s);
    if (u > 0) {
      c.globalAlpha = .62 * smooth(.3, 1, u) * seen;
      c.strokeStyle = '#f3e9dc';
      c.beginPath(); c.arc(px, py, (.3 + k * .07) * one, 0, TAU); c.stroke();
      if (u < 1) { c.globalAlpha = (1 - u) * .8 * seen; c.beginPath(); c.arc(px, py, (.6 + u * (2 + k * .7)) * one, 0, TAU); c.stroke(); }
    }
    if (on <= 0) continue;
    const size = (.5 + k * .34) * one * (1 + flash * .9) * Math.sqrt(on);
    c.globalAlpha = .8 * seen;
    lamp(c, s.mag < 1 ? '#ffe2b4' : '#fbf3e6', px, py, size * 1.5);
    c.globalAlpha = seen;
    c.fillStyle = '#fff';
    c.beginPath();
    if (s.mag < 3.1) glint(c, px, py, size * 1.25); else c.arc(px, py, size * .3, 0, TAU);
    c.fill();
  }
}

/* ---------- the old map and the new places. The axis of the Earth swings round once in 26,000 years, and the pole of the sky with it, so
   every map goes out of date. Precession after the IAU of 1976; the map is turned back by as much as the sky has turned
   meanwhile, so that only the way of the pole is left */
const OLD = 100, NOW = 2027;
function stood(ra, dec, year) {
  const T = (year - 2000) / 100, part = RAD / 3600, turned = (2306.2181 * T + .30188 * T * T + .017998 * T ** 3) * part, tilt = (2004.3109 * T - .42665 * T * T - .041833 * T ** 3) * part,
    a = ra + turned, X = Math.cos(tilt) * Math.cos(dec) * Math.cos(a) - Math.sin(tilt) * Math.sin(dec), Y = Math.cos(dec) * Math.sin(a), Z = Math.sin(tilt) * Math.cos(dec) * Math.cos(a) + Math.cos(tilt) * Math.sin(dec);
  return { ra: Math.atan2(Y, X) - turned, dec: Math.asin(clamp(Z, -1, 1)) };
}
// bright stars, and how far they move by themselves, in arc seconds a year towards the pole (Hipparcos)
const OWN = { Polaris: -.012, Vega: .286, Deneb: .002, Capella: -.427, Castor: -.145, Regulus: .006, Arcturus: -1.999, Altair: .386, Aldebaran: -.189, Betelgeuse: .011, Alkaid: -.015, Dubhe: -.035, Alpheratz: -.163, Schedar: -.032, Spica: -.031 };
export const moved = Object.fromEntries(stars.filter(s => s.name in OWN).map(s => {
  const then = stood(s.ra, s.dec + OWN[s.name] * (OLD - 2000) / 3600 * RAD, OLD), now = stood(s.ra, s.dec + OWN[s.name] * (NOW - 2000) / 3600 * RAD, NOW);
  return [s.name, (now.dec - then.dec) / RAD];
}));
const before = new Map(stars.map(s => [s, stood(s.ra, s.dec, OLD)]));
/* rim: the scale round the map, in degrees from the pole; edge: how far the map reaches */
export function measured(canvas, { x, y, one, turn, p, edge = 118, boxes }) {
  const c = fresh(canvas, 1.5), spot = ({ ra, dec }) => { const a = ra + turn * RAD, r = (90 - dec / RAD) * one; return [x + r * Math.cos(a), y + r * Math.sin(a), r]; }, W = canvas.clientWidth, H = canvas.clientHeight,
    // from the pole outwards one star after the other finds its place
    gone = s => smooth(0, 1, (p - .12 - .42 * far(s) / 130) / .2), within = r => smooth(edge + 6, edge - 10, r / one), thin = clamp(one / 5, .6, 1), written = [];
  c.strokeStyle = '#dce3ec';
  c.lineWidth = 1.2;
  // the net: circles every 30 degrees, and the hours
  c.globalAlpha = .3;
  for (const d of [30, 60]) { c.beginPath(); c.arc(x, y, d * one, 0, TAU); c.stroke(); }
  c.beginPath();
  for (let h = 0; h < 24; h += 2) { const a = h * 15 * RAD + turn * RAD, [i, o] = [h % 6 ? 30 : 4, 90]; c.moveTo(x + i * one * Math.cos(a), y + i * one * Math.sin(a)); c.lineTo(x + o * one * Math.cos(a), y + o * one * Math.sin(a)); }
  c.stroke();
  // the scale: a line for each degree on the equator, a number for every second hour
  c.globalAlpha = .85;
  c.beginPath(); c.arc(x, y, 90 * one, 0, TAU); c.stroke();
  c.beginPath(); c.arc(x, y, 94.4 * one, 0, TAU); c.stroke();
  c.beginPath();
  for (let d = 0; d < 360; d++) { const a = (d + turn) * RAD, long = d % 15 ? d % 5 ? 1.3 : 2.4 : 4.4; c.moveTo(x + 90 * one * Math.cos(a), y + 90 * one * Math.sin(a)); c.lineTo(x + (90 + long) * one * Math.cos(a), y + (90 + long) * one * Math.sin(a)); }
  c.stroke();
  c.fillStyle = '#eef1f5';
  for (let h = 0; h < 24; h += 2) {
    const a = h * 15 * RAD + turn * RAD, high = Math.max(11, one * 2.1);
    c.save();
    c.translate(x + 98.6 * one * Math.cos(a), y + 98.6 * one * Math.sin(a)); c.rotate(a + Math.PI / 2);
    number(c, String(h), -high * (h > 9 ? 2 : 1), -high / 2, high);
    c.restore();
  }
  // the old map: pale lines, empty places
  c.lineWidth = 1.5 * thin;
  for (const [s, q] of LINES) {
    const a = spot(before.get(s)), b = spot(before.get(q));
    c.globalAlpha = .55 * within(Math.max(a[2], b[2]));
    if (c.globalAlpha < .01) continue;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  // what she found: gold, and a stroke of her red pen from the old place to it
  const now = new Map(stars.map(s => { const a = spot(before.get(s)), b = spot(s), t = gone(s); return [s, [mix(a[0], b[0], t), mix(a[1], b[1], t), b[2], t, a]]; }));
  c.strokeStyle = '#f3d49a';
  c.lineWidth = 2 * thin;
  for (const [s, q] of LINES) {
    const a = now.get(s), b = now.get(q);
    c.globalAlpha = .9 * smooth(.8, 1, Math.min(a[3], b[3])) * within(Math.max(a[2], b[2]));
    if (c.globalAlpha < .01) continue;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
  for (const [s, [px, py, r, t, old]] of now) {
    const seen = within(r), k = strong(s);
    if (seen <= 0 || px < -60 || px > W + 60 || py < -60 || py > H + 60) continue;
    c.globalAlpha = .9 * seen;
    c.lineWidth = 1.5 * thin;
    c.strokeStyle = '#dce3ec';
    c.beginPath(); c.arc(old[0], old[1], (.34 + k * .08) * one, 0, TAU); c.stroke();
    if (t > 0) { c.lineWidth = 2.6 * thin; c.strokeStyle = '#ff6a48'; c.beginPath(); c.moveTo(old[0], old[1]); c.lineTo(px, py); c.stroke(); }
    const size = (.62 + k * .3) * one;
    c.globalAlpha = .75 * seen;
    lamp(c, '#ffd48a', px, py, size * 1.7);
    c.globalAlpha = seen;
    c.fillStyle = '#fffbe8';
    c.beginPath();
    if (s.mag < 2.6) glint(c, px, py, size * 1.3); else c.arc(px, py, size * .34, 0, TAU);
    c.fill();
    if (s.name in moved && t > .5) {
      const by = moved[s.name], high = Math.max(12, one * 2.5), text = `${by < 0 ? '-' : '+'}${Math.abs(by).toFixed(1)}`, left = px + size * 1.5 + 6, wide = high * text.length * 1.3;
      // on a small map two of them would lie one on the other: the first one stays
      if (written.some(([a, b, w]) => left < a + w && a < left + wide && Math.abs(py - b) < high * 1.5)) continue;
      written.push([left, py, wide]);
      c.globalAlpha = smooth(.6, 1, t) * seen;
      c.fillStyle = '#ffe6bd';
      number(c, text, left, py - high / 2, high);
    }
  }
  hush(c, boxes);
}

/* ---------- the same sky with every star in its place, on paper. inks: { line, ring, star, core }, edge: how far the map reaches */
export function map(canvas, { x, y, one, edge, inks, turn, boxes }) {
  const c = fresh(canvas, 2), calm = quiet(boxes), at = s => { const a = s.ra + turn * RAD, r = far(s) * one; return [x + r * Math.cos(a), y + r * Math.sin(a), r]; };
  c.lineWidth = 1.3;
  c.strokeStyle = inks.ring;
  for (let d = 30; d < edge; d += 30) { c.beginPath(); c.arc(x, y, d * one, 0, TAU); c.stroke(); }
  // the hours, and the scale round it
  c.beginPath();
  for (let h = 0; h < 12; h++) { const a = h * TAU / 12 + turn * RAD; c.moveTo(x + 30 * one * Math.cos(a), y + 30 * one * Math.sin(a)); c.lineTo(x + edge * one * Math.cos(a), y + edge * one * Math.sin(a)); }
  for (let d = 0; d < 360; d++) { const a = (d + turn) * RAD, long = d % 15 ? d % 5 ? 1.2 : 2.2 : 3.6; c.moveTo(x + edge * one * Math.cos(a), y + edge * one * Math.sin(a)); c.lineTo(x + (edge - long) * one * Math.cos(a), y + (edge - long) * one * Math.sin(a)); }
  c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.arc(x, y, edge * one, 0, TAU); c.stroke();
  hush(c, boxes, 60);
  c.save();
  c.beginPath(); c.arc(x, y, (edge - 4.4) * one, 0, TAU); c.clip();
  c.strokeStyle = inks.line;
  c.lineWidth = Math.max(1.6, one * .28);
  c.lineCap = 'round';
  for (const line of LINES) {
    const [p, q] = line.map(at);
    if (Math.min(p[2], q[2]) > edge * one) continue;
    c.globalAlpha = calm.along(p[0], p[1], q[0], q[1]);
    c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
  }
  for (const s of stars) {
    const [px, py, r] = at(s), size = (.42 + strong(s) * .27) * one, seen = calm.at(px, py);
    if (r > edge * one || seen <= 0) continue;
    c.globalAlpha = seen;
    lamp(c, inks.star, px, py, size * 2.5);
    c.fillStyle = inks.star;
    c.beginPath(); c.arc(px, py, size * .62, 0, TAU); c.fill();
    c.fillStyle = inks.core;
    c.beginPath(); c.arc(px, py, size * .36, 0, TAU); c.fill();
  }
  c.restore();
}

/* ---------- the same map, but now it is the night, and it reaches over the whole window. The light goes out from one place, from,
   and has come as far as reach; before that the stars are there, but dark. Between the stars that have a name lie many small ones, which are only
   sown. veil: [y0, y1], nothing is seen below y1 yet, all of it above y0. day: so far down from the upper edge the paper goes over into the night,
   and as long as a star stands on paper it is red */
const roll = chance(1059), DUST = Array.from({ length: 1500 }, () => ({ ra: roll() * TAU, dec: Math.asin(2 * roll() - 1), mag: 3.4 + roll() * 2.6 }));
export function night(canvas, { x, y, one, turn, from, reach, boxes, veil, day = 0 }) {
  const c = fresh(canvas, 1.5), W = canvas.clientWidth, H = canvas.clientHeight, at = s => { const a = s.ra + turn * RAD, r = far(s) * one; return [x + r * Math.cos(a), y + r * Math.sin(a)]; },
    lit = (px, py) => (reach - Math.hypot(px - from[0], py - from[1])) / (22 * one), near = quiet(boxes),
    dark = py => (veil ? smooth(veil[1], veil[0], py) : 1) * (day ? smooth(.44 * day, .74 * day, py) : 1), paper = py => day ? smooth(.62 * day, .36 * day, py) * smooth(0, .2 * day, py) : 0,
    calm = { at: (px, py) => near.at(px, py) * dark(py), along: (ax, ay, bx, by) => near.along(ax, ay, bx, by) * dark((ay + by) / 2) };
  c.lineCap = 'round';
  c.lineWidth = Math.max(1.3, one * .24);
  // what one sees of the map before it is lit, and what is still on paper
  for (const line of LINES) {
    const [[ax, ay], [bx, by]] = line.map(at), seen = near.along(ax, ay, bx, by), mid = (ay + by) / 2;
    if (!seen || Math.max(ax, bx) < 0 || Math.min(ax, bx) > W || Math.max(ay, by) < 0 || Math.min(ay, by) > H) continue;
    for (const [ink, alpha] of [['#b9c5d8', .24 * dark(mid)], ['#7f8aa0', .9 * paper(mid)]]) if (alpha > .01) {
      c.globalAlpha = alpha * seen; c.strokeStyle = ink;
      c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    }
  }
  if (day) for (const s of stars) {
    const [px, py] = at(s), size = (.42 + strong(s) * .27) * one, seen = near.at(px, py) * paper(py);
    if (seen < .01 || px < -40 || px > W + 40 || py < -40) continue;
    c.globalAlpha = seen;
    lamp(c, '#ff5a3c', px, py, size * 2.5);
    for (const [ink, r] of [['#ff5a3c', .62], ['#ffffff', .36]]) { c.fillStyle = ink; c.beginPath(); c.arc(px, py, size * r, 0, TAU); c.fill(); }
  }
  c.strokeStyle = '#eadcc4';
  for (const line of LINES) {
    let [a, b] = line.map(at);
    if (lit(...a) < lit(...b)) [a, b] = [b, a];
    // the line grows from the star that was lit first to the other one
    const t = clamp(lit(...a) - .35, 0, 1);
    if (t <= 0 || Math.max(a[0], b[0]) < 0 || Math.min(a[0], b[0]) > W) continue;
    c.globalAlpha = .62 * calm.along(...a, ...b);
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(mix(a[0], b[0], t), mix(a[1], b[1], t)); c.stroke();
  }
  c.fillStyle = '#e6ebf2';
  for (const s of DUST) {
    const [px, py] = at(s), u = lit(px, py);
    if (u <= 0 || px < 0 || px > W || py < 0 || py > H) continue;
    c.globalAlpha = (6.2 - s.mag) * .24 * smooth(0, .6, u) * calm.at(px, py);
    c.beginPath(); c.arc(px, py, Math.max(.6, (6.4 - s.mag) * .075 * one), 0, TAU); c.fill();
  }
  for (const s of stars) {
    const [px, py] = at(s), u = lit(px, py);
    if (px < -60 || px > W + 60 || py < -60 || py > H + 60) continue;
    const seen = calm.at(px, py);
    if (seen <= 0) continue;
    if (u <= 0) { c.globalAlpha = .62 * seen; c.fillStyle = '#b9c5d8'; c.beginPath(); c.arc(px, py, (.24 + strong(s) * .07) * one, 0, TAU); c.fill(); continue; }
    const on = smooth(0, .3, u), flash = Math.exp(-(((u - .3) / .28) ** 2)), size = (.62 + strong(s) * .34) * one * on * (1 + .8 * flash);
    c.globalAlpha = .8 * seen;
    lamp(c, s.mag < 1.2 ? '#ffd593' : '#fbe9c8', px, py, size * 1.9);
    c.globalAlpha = seen;
    c.fillStyle = '#fff';
    c.beginPath();
    if (s.mag < 3.1) glint(c, px, py, size * 1.35); else c.arc(px, py, size * .32, 0, TAU);
    c.fill();
  }
}
