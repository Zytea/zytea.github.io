/* The pages that are made for reading. They scroll like any page. This script lays the ruler across the top, turned to the day of the post,
   hangs the sheet from that day, and sends the star of the name down a line at the side to show how far you have read. */
import { $, $$, RAD, clamp, colours, make, setText, smooth, mix } from './draw.js';
import { bodies, sunAt } from './sky.js';
import { drawBand, yearOf } from './band.js';
import { penOn } from './pen.js';
import { layout, stageSize } from './layout.js';
import { markPath } from './mark.js';
import { paintCover } from './covers.js';

document.documentElement.className = 'js'; globalThis.aspera = {};
const { order, figure } = JSON.parse($('#page').textContent), nav = $('.asp-nav'), sheet = $('.sheet'), star = $('.asp-star'), { date, here } = document.body.dataset, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const day = date ? Date.parse(date + 'T04:00Z') : Date.now(), now = Date.now(), year = yearOf(day), parts = $$('.contents a').map(a => ({ a, li: a.parentElement, h: document.getElementById(decodeURIComponent(a.hash.slice(1))) }));
const way = document.body.appendChild(make('div', 'way')), pen = penOn($('.ruler')); let L, turned = still ? 1 : 0, top = 0, long = 0, chosen = null, reading = false, home = [0, 0];

function place() {
  const upright = stageSize(innerWidth, innerHeight).phone; L = layout(innerWidth, innerHeight, { order, figure, nav, phone: upright && innerWidth < 720 }); const w = document.documentElement.clientWidth, s = L.signAt[here] || { ...L.signAt.now, r: L.stops[0] - 44 }, root = document.documentElement.style;
  const room = w - L.plateAt.repos.w, wide = L.phone ? w : Math.min(780, room - 60), left = L.phone ? 0 : w > 1080 ? Math.max((room - wide) * .60, 290) : Math.max(44, (room - wide) / 2);
  for (const [k, v] of Object.entries({ rb: L.ruler, nh: L.navH, su: L.small, rw1: L.plateAt.repos.w, sheet: left, 'wide-sheet': wide })) root.setProperty('--' + k, v.toFixed(1) + 'px');
  document.documentElement.classList.toggle('is-narrow', !L.phone && (upright || left + 70 < 50 * L.small + 34));         // no room beside the text: the name in the corner steps aside
  if (!L.phone) { const u = s.u, x = 24, y = L.h - L.navH - 11 * u; $('.corner path').setAttribute('d', markPath(.92, -x / u - 1, (s.r - x) / u, (L.h - y) / u + 1)); }

  // the string: from its day on the ruler to the hole in the sheet
  const hole = wide / 2, tick = hole - (L.phone ? 46 : 74), from = L.ruler, to = sheet.offsetTop + 9; $('.string path').setAttribute('d', `M${tick} ${from - 10}V${from + 1}L${hole} ${to}`); const dot = $('.string circle'); dot.setAttribute('cx', hole); dot.setAttribute('cy', to);
  L.tick = left + tick; for (const c of $$('canvas[data-cover]')) paintCover(c);

  // the star sits on the list of scenes, as it does on the stage, unless there is something to read
  reading = !!date && sheet.offsetHeight > innerHeight; way.hidden = !reading; home = [L.phone && !here ? L.w / 2 : s.r, L.h - L.navH];

  // the line at the side, as long as the text is: every part of the post is a mark on it. On a phone it lies on the list of scenes
  top = L.ruler + 44; long = L.phone ? w : L.h - 11 * L.small - L.navH - 50 - top; way.replaceChildren();
  Object.assign(way.style, L.phone ? { left: 0, top: L.h - L.navH - 1 + 'px', width: w + 'px', height: '' } : { left: left - 24 + 'px', top: top + 'px', width: '', height: long + 'px' });
  let last = -99; for (const p of parts) { // no two names on top of each other
    p.at = p.h ? clamp((p.h.getBoundingClientRect().top + scrollY - sheet.offsetTop) / sheet.offsetHeight, 0, 1) : 0; way.appendChild(make('i')).style[L.phone ? 'left' : 'top'] = p.at * long + 'px';
    last = Math.max(p.at * long, last + p.li.offsetHeight + 4); p.li.style.transform = `translateY(${(last + 4).toFixed(1)}px)`;
  }
  drawRuler(); read();
}

function drawRuler() {
  const pose = { ...L.bandAt.writing || L.bandAt.repos }, w = document.documentElement.clientWidth, c = pen.begin(w, L.ruler + 4, 2), at = ms => sunAt(ms) - (L.tick - w / 2) / L.perRadian;
  pose.cx = w / 2; pose.rot = mix(at(day) - Math.min(40 * RAD, Math.abs(now - day) / 864e5 * RAD) * (day < now ? -1 : 1), at(day), smooth(0, 1, turned)); drawBand(c, c, pose, { w, h: L.ruler, time: 0, colours: colours(), bodies: bodies(day), dates: year }); c.end();
}
function read() { // where the star is. Your eyes are at the top of the window at first and at the bottom of it at the end
  const from = L.phone ? 0 : L.ruler, end = sheet.offsetTop + sheet.offsetHeight - innerHeight * .8, eyes = scrollY + from + clamp(scrollY / Math.max(1, end), 0, 1) * (innerHeight - from - L.navH), p = clamp((eyes - sheet.offsetTop) / sheet.offsetHeight, 0, 1), size = L.phone ? 10 : 15, [x, y] = !reading ? home : L.phone ? [8 + p * (long - 16), L.h - L.navH] : [parseFloat(way.style.left) + .7, top + p * long]; star.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${size / 30})`;
  let on = chosen; if (!on) for (const q of parts) if (q.at <= p + .002) on = q; for (const q of parts) q === on ? q.a.setAttribute('aria-current', 'true') : q.a.removeAttribute('aria-current');
}

for (const box of $$('.code')) { const b = make('button', '', 'Copy'); b.type = 'button'; b.addEventListener('click', async () => { await navigator.clipboard.writeText($('code', box).textContent); setText(b, 'Copied'); setTimeout(() => setText(b, 'Copy'), 1600); }); box.append(b); }
for (const p of parts) p.a.addEventListener('click', () => { chosen = p; }); for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, () => { chosen = null; }, { passive: true });      // the part you click stays the one that is lit until you move on
addEventListener('scroll', () => requestAnimationFrame(read), { passive: true }); new ResizeObserver(place).observe(document.body); addEventListener('resize', place); place(); $('.ruler').addEventListener('webglcontextrestored', drawRuler); document.fonts.ready.then(() => { pen.renew(); place(); });
if (!still) { const t0 = performance.now(), roll = t => { turned = clamp((t - t0) / 1100, 0, 1); drawRuler(); if (turned < 1) requestAnimationFrame(roll); }; requestAnimationFrame(roll); }
