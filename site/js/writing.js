/* Writing: the newest posts are sheets that hang from the ruler, each from its own day. */
import { $, $$, MONTHS, RAD as D, TAU, ZONE, clamp, line, make, wrap } from './draw.js';
import { sunAt } from './sky.js';
import { paintLater } from './covers.js';

const HIGH = [.05, .072, .025, .058], LOW = [.472, .458, .488, .462];

export function writing(section, stage) {
  if (!section) return { lay() {}, strings() {}, swing() {} };
  const cards = $$('.asp-card', section), noon = cards.map(c => Date.parse(c.dataset.date + 'T04:00Z')); let sheets = [];
  const sway = (i, time) => time ? Math.sin(time * .8 + i * 1.7) * .4 : 0;

  function lay(L) {
    const now = Date.now(), base = sunAt(now), rot = L.bandAt.writing.rot, room = L.h - L.ruler, wide = L.w - L.plateAt.writing.w, others = cards.length - 1;
    const first = L.phone && others ? 1.24 : 1, pitch = Math.min(150, (room - 122) / (others + first));               // the newest one is taller on a phone, too
    const big = Math.min(wide * .26, room * .47), left = wide - big - 62, small = L.phone ? wide - 34 : Math.min(left / (Math.max(0, others - 1) * .53 + 1), room * .31), step = others > 1 ? (left - small) / (others - 1) : 0;
    sheets = cards.map((card, i) => {
      const day = L.w / 2 + wrap(sunAt(noon[i]) - base - rot) * L.perRadian, r = (i * 37 % 11) / 10;
      const s = L.phone ? { x: 14 + small / 2, drop: 62 + (i ? i - 1 + first : 0) * pitch, tilt: (r - .5) * 1.8, h: pitch * (i ? 1 : first) - 9, w: small }
        : i ? { x: 20 + left - small / 2 - (i - 1) * step, drop: room * (i % 2 ? LOW : HIGH)[(i >> 1) % 4], tilt: (r - .5) * 3.2, h: room * .365, w: small }
          : { x: wide - 22 - big / 2, drop: room * .05, tilt: -1.2, h: Math.min(room * .76, big * 1.82), w: big };    // the newest is the big one, the rest hang in two rows
      s.day = now - noon[i] > 330 * 864e5 ? 10 : clamp(day, 10, L.w - 10);
      card.style.width = s.w + 'px'; card.style.height = s.drop + s.h + 'px';
      for (const [k, v] of [['cw', s.w], ['s', s.drop], ['x', s.x - s.w / 2], ['y', L.ruler]]) card.style.setProperty('--' + k, v.toFixed(1) + 'px');
      return s;
    });
    stage.classList.toggle('is-short', L.phone && pitch < 74); stage.classList.toggle('is-thin', L.phone && small < 262);
    for (const c of $$('canvas', section)) paintLater(c);
  }

  function strings(c, L, time, ink) {
    c.fillStyle = c.strokeStyle = ink; c.lineWidth = 1.4;
    sheets.forEach((s, i) => {
      const a = (s.tilt + sway(i, time)) * D, r = s.drop + 9, y = L.ruler;
      if (!L.phone) { c.beginPath(); line(c, [[s.day, y - 10], [s.day, y + 1], [s.x - Math.sin(a) * r, y + Math.cos(a) * r]]); c.stroke(); }
      c.beginPath(); c.arc(s.day, y, 3.2, 0, TAU); c.fill();
    });
  }
  const swing = time => cards.forEach((c, i) => c.style.setProperty('--a', (sheets[i].tilt + sway(i, time)).toFixed(2) + 'deg'));
  return { lay, strings, swing, cards };
}
