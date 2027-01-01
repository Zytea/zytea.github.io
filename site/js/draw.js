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
export function make(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/* What the window remembers until it is closed: put(name, value), and take(name), which forgets it as well. A browser may be
   told to remember nothing, and then it throws */
export const put = (name, value) => { try { sessionStorage.setItem(name, value); } catch {} };
export const take = name => { try { const value = sessionStorage.getItem(name); sessionStorage.removeItem(name); return value; } catch { return null; } };

// how many pixels to draw for each CSS pixel; more than two cannot be seen and costs a lot
export const density = (most = 2) => Math.min(most, globalThis.devicePixelRatio || 1);

/* Soft shapes on a canvas, as soft as a blur of r units would make them. paint(d) fills them, each in the colour d.shadowColor. Safari knows no
   blur here, and it makes wide shadows too hard. So the shapes lie beside a small picture, only their shadows fall into it, 4 pixels soft, and
   it is laid over c enlarged */
let small;
export function softly(c, r, paint) {
  small ??= document.createElement('canvas');
  const t = c.getTransform(), q = Math.min(1, 4 / (r * t.a)), d = small.getContext('2d');
  small.width = Math.ceil(c.canvas.width * q) + 4;
  small.height = Math.ceil(c.canvas.height * q) + 4;
  const away = 2 * small.width + 1000;
  d.setTransform(t.a * q, 0, 0, t.d * q, t.e * q + 2 - away, t.f * q + 2);
  d.shadowOffsetX = away;
  d.shadowBlur = 2 * r * t.a * q;
  paint(d);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(small, -2 / q, -2 / q, small.width / q, small.height / q);
  c.restore();
}

// a light with eight points, h high on each side: up and down it reaches farthest. A small one has thicker rays, or it would vanish
export function glint(c, x, y, h, v = h < 7 ? .24 : .13) {
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8 - Math.PI / 2, l = h * (i % 2 ? v : [1, .34, .64, .34][i / 2 % 4]);
    c[i ? 'lineTo' : 'moveTo'](x + l * Math.cos(a), y + l * Math.sin(a));
  }
  c.closePath();
}
export function fourStar(c, x, y, h, w) {
  const k = .13;
  c.moveTo(x, y - h);
  c.quadraticCurveTo(x + w * k, y - h * k, x + w, y);
  c.quadraticCurveTo(x + w * k, y + h * k, x, y + h);
  c.quadraticCurveTo(x - w * k, y + h * k, x - w, y);
  c.quadraticCurveTo(x - w * k, y - h * k, x, y - h);
}

// chance that comes out the same every time for the same seed
export function chance(seed) {
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
export const seedOf = text => {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.codePointAt(0), 16777619);
  return h >>> 0;
};

// The wall clock in UTC+8. That zone has no summer time, so it is a fixed shift.
export const ZONE = 8 * 36e5;
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function clock(ms = Date.now()) {
  const d = new Date(ms + ZONE), two = n => String(n).padStart(2, '0');
  const hh = two(d.getUTCHours()),
    mm = two(d.getUTCMinutes()),
    ss = two(d.getUTCSeconds()),
    day = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`,
    year = d.getUTCFullYear();
  return { hh, mm, ss, hm: `${hh}:${mm}`, second: d.getUTCSeconds(), day, year, date: `${day} ${year}` };
}
export const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const WORDS = 'no one two three four five six seven eight nine ten eleven twelve'.split(' ');
export const inWords = n => WORDS[n] || String(n);

/* Is a picture there, so that it can be drawn? It says no as well when another size of it is fetched while it is on its way: then it is
   asked again */
export async function ready(img) {
  for (let i = 0; i < 5; i++) {
    if (await img.decode().then(() => true, () => false)) return true;
    await new Promise(on => setTimeout(on, 200 << i));
  }
  return false;
}
