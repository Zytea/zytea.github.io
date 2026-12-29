/* The first second of every page that has a stage. The stage needs all its scripts and its paintings, and over a slow
   line they take a while. This script and the few it needs come before the rest: it measures the window, writes the
   name, shows the words of the scene, and Astesia as soon as her small picture is there. main.js goes on from here,
   with the same measures. */
import { $, $$, fit, make, picture, smooth, stageSize } from './draw.js';
import { layout } from './layout.js';
import { drawMark, rail, writeMark } from './mark.js';
import { orbit } from './orbit.js';

// so late that the page has become plain text, and somebody reads it: then it stays that, see parts.mjs
if (!globalThis.staged()) await new Promise(() => {});

export const page = JSON.parse($('#page').textContent),
  stage = $('.asp'),
  nav = $('.asp-nav'),
  scenes = $$('.asp-s', stage),
  order = scenes.map(e => e.dataset.scene),
  dive = document.body.matches('.is-dive'),
  gallery = document.body.matches('.is-gallery'),
  // a stage on top of a page of its own
  only = order.length === 1 || gallery;

// ---------- how large the window is, and where everything stands in it
export function measure() {
  const box = only ? stage.parentElement : document.body,
    size = stageSize(box.clientWidth, box.clientHeight),
    { w, h, k, phone, low, least } = size,
    tell = (name, value) => stage.style.setProperty('--' + name, value);
  if (!w || !h) return null;
  Object.assign(stage.style, { width: w + 'px', height: h + 'px', transform: k < 1 ? `scale(${k})` : '' });
  tell('vw', w / 100 + 'px');
  tell('vh', h / 100 + 'px');
  tell('s', phone ? w / 390 : Math.min(w / 1440, h / 900));
  tell('least', least.toFixed(2) + 'px');
  stage.classList.toggle('is-phone', phone);
  stage.classList.toggle('is-low', low);
  // on a page of its own the list of scenes stands outside the stage, and does not get smaller with it
  const own = only ? k : 1,
    L = layout(w, h, {
      order,
      high: Object.fromEntries(Object.entries(page.figures).map(([n, { size }]) => [n, size[1] / size[0]])),
      ...size,
      navH: (nav.offsetHeight || 46) / own,
      // a scene that is not in the list: its star stands where the line ends
      stops: order.map(n => {
        const a = $(`[data-to=${n}]`, nav);
        return a ? (nav.offsetLeft + a.offsetLeft + a.offsetWidth / 2) / own : phone ? -99 : w * .5;
      }),
      top: Object.fromEntries(scenes.map(e => {
        const t = $('.asp-title', e);
        return [e.dataset.scene, t ? t.offsetTop + t.offsetHeight : 0];
      })),
      only,
      dive,
      gallery
    }),
    { x: mx, y: my, u: mu } = L.mark,
    { stemX: sx, stemY: sy } = orbit(L.orbits.home);
  for (const [name, v] of Object.entries({ mx, my, mu, su: L.small, nh: L.navH, sx, sy }))
    tell(name, v.toFixed(1) + 'px');
  L.k = k;
  L.page = h * k;
  return L;
}

// ---------- the first second
const at = Math.max(0, order.indexOf(location.hash.slice(1))),
  name = order[at],
  figure = page.figures[name],
  writes = name === 'home' && !gallery,                // elsewhere the name is small and simply there
  still = matchMedia('(prefers-reduced-motion: reduce)').matches,
  colour = stage.matches('.is-dusk') ? '#fffaee' : '#141a33',
  ink = $('.asp-ink');
let L = measure(),
  over = false,
  asked = 0,
  last = 0,
  // whoever comes through the last door has seen it written already
  written = writes && !still && !document.documentElement.classList.contains('is-through') ? 0 : 1,
  sheet = null,
  her = null,
  seen = 0;

// takes away what is there so far: nothing above the height "from", everything below "to"
function fade(c, from, to) {
  const g = c.createLinearGradient(0, from, 0, to);
  g.addColorStop(0, 'rgba(0, 0, 0, 0)');
  g.addColorStop(1, '#000');
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = g;
  c.fillRect(0, from, L.w, L.h - from);
  c.globalCompositeOperation = 'source-over';
}
function draw(t) {
  asked = 0;
  if (over) return;
  const dt = last ? Math.min(.1, (t - last) / 1000) : 0, sign = L.signs[name], u = sign.u;
  last = t;
  written = Math.min(1, written + dt / 1.7);
  if (her && written > .7) seen = still ? 1 : Math.min(1, seen + dt / .9);
  // the name. The line on its left lies behind her
  const m = { ...sign, x: sign.jx - 9 * u, y: sign.jy - 11 * u }, c = fit(ink, L.w, L.h);
  c.fillStyle = c.strokeStyle = colour;
  if (writes) writeMark(c, m, { l: m.x, r: sign.r, b: sign.b }, written);
  // in Repos it stands where the tree begins, and only tree.js knows where that is
  else if (name !== 'repos') drawMark(c, m, sign);
  if (!sheet) {
    sheet = stage.appendChild(make('canvas', 'asp-first'));
    sheet.setAttribute('aria-hidden', 'true');
  }
  const s = fit(sheet, L.w, L.h);
  if (seen) {
    const { x, y, w } = L.her[name], high = w * figure.size[1] / figure.size[0], hem = L.hem[name];
    s.globalAlpha = smooth(0, 1, seen);
    s.drawImage(her, x, y, w, high);
    s.globalAlpha = 1;
    if (hem) fade(s, ...hem);
    // light lies on the floor
    if (name !== 'ship' || gallery) fade(s, L.h - L.navH * 3.1, L.h - L.navH * .4);
  }
  const line = writes && rail(m, sign.l, written);
  if (line) {
    s.globalCompositeOperation = 'destination-over';
    s.fillStyle = colour;
    s.beginPath();
    line.points.forEach(([x, y], i) => s.lineTo(x, y - line.wide(i) / 2));
    line.points.map(([x, y], i) => [x, y + line.wide(i) / 2]).reverse().forEach(p => s.lineTo(...p));
    s.fill();
    s.globalCompositeOperation = 'source-over';
  }
  if (written > .4) scenes[at].classList.add('is-on');
  if (written < 1 || her && seen < 1) ask();
}
const ask = () => { if (L && !over) asked ||= requestAnimationFrame(draw); };
addEventListener('resize', () => {
  if (!over && document.documentElement.matches('.js')) {
    L = measure() || L;
    last = 0;
    ask();
  }
});
if (figure && L?.her[name])
  picture(`${page.img}${figure.file}-small.avif`).then(i => {
    her = i;
    last = 0;
    ask();
  });
ask();

export const first = {
  // main.js takes over: how much of the name is there?
  leave() {
    over = true;
    stage.classList.remove('is-early');
    return written;
  },
  // how much of her has been seen already, 0 to 1
  get shown() { return seen; },
  // the stage has painted her
  clear() {
    if (!sheet) return;
    sheet.classList.add('is-gone');
    setTimeout(e => e.remove(), 700, sheet);
    sheet = null;
  }
};
