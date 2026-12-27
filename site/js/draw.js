/* Small tools that every part of the page uses. */

export const PI = Math.PI, TAU = PI * 2, RAD = PI / 180;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const mod = (a, n) => ((a % n) + n) % n;
// an angle, brought into -180..180 degrees
export const wrap = a => mod(a + PI, TAU) - PI;
// 0 before a, 1 after b, a soft curve in between
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export const $ = (q, el = document) => el.querySelector(q);
export const $$ = (q, el = document) => [...el.querySelectorAll(q)];
export const setText = (el, s) => { if (el && el.textContent !== s) el.textContent = s; };
export function make(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
export function place(el, x, y) { el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
export function show(el, on) { el.style.visibility = on ? '' : 'hidden'; return on; }

// the colours are written once, in base.css
let palette;
export const colours = () => palette ||= (css => Object.fromEntries(['ground', 'paper', 'ink', 'red', 'blue', 'grey'].map(n => [n, css.getPropertyValue('--' + n).trim()])))(getComputedStyle(document.documentElement));

// how many pixels to draw for each CSS pixel; more than two cannot be seen and costs a lot
export const density = (most = 2) => Math.min(most, globalThis.devicePixelRatio || 1);

// gets a canvas ready to be drawn on, in CSS pixels
export function fit(canvas, w, h, most) {
  const d = density(most), W = Math.round(w * d), H = Math.round(h * d), c = canvas.getContext('2d');
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  return c;
}

// a line through points
export function line(c, points) { points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); }

// a star with four points, h high and w wide on each side
export function fourStar(c, x, y, h, w) {
  const k = .13; c.moveTo(x, y - h);
  c.quadraticCurveTo(x + w * k, y - h * k, x + w, y); c.quadraticCurveTo(x + w * k, y + h * k, x, y + h);
  c.quadraticCurveTo(x - w * k, y + h * k, x - w, y); c.quadraticCurveTo(x - w * k, y - h * k, x, y - h);
}

// the same star as a list of points, for the pen
export const starPoints = (x, y, h, w, k = .13) => [[0, -h], [w, 0], [0, h], [-w, 0]].flatMap(([ax, ay], i, tips) => {
  const [bx, by] = tips[(i + 1) % 4]; return [0, 1, 2, 3, 4, 5].map(j => { const t = j / 6, s = 1 - t, m = 2 * s * t * k; return [x + s * s * ax + m * (ax + bx) + t * t * bx, y + s * s * ay + m * (ay + by) + t * t * by]; });
});

// chance that comes out the same every time for the same seed
export function chance(seed) {
  return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
export const seedOf = text => { let h = 2166136261; for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619); return h >>> 0; };

// The wall clock in UTC+8. That zone has no summer time, so it is a fixed shift.
export const ZONE = 8 * 36e5;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function clock(ms = Date.now()) {
  const d = new Date(ms + ZONE), two = n => String(n).padStart(2, '0');
  const hh = two(d.getUTCHours()), mm = two(d.getUTCMinutes()), ss = two(d.getUTCSeconds()), day = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`, year = d.getUTCFullYear();
  return { hh, mm, ss, hm: `${hh}:${mm}`, second: d.getUTCSeconds(), day, year, date: `${day} ${year}` };
}
// a day as people write it: the year only when it is not this one
export const shortDate = ms => { const c = clock(ms); return c.year === clock().year ? c.day : c.date; };
export const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
export const inWords = n => WORDS[n] || String(n);
