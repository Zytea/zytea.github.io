/* What can be counted about the days on the chart of the Atlas (content/atlas.mjs) at this very moment. The builder and the
   browser both use this file. The formulas were fitted to the tables of JPL Horizons on 30 December 2026; how well they fit
   stands beside each of them. */
import { ZONE, clock } from './draw.js';

const DAY = 864e5, LIGHT = 299792.458, AU = 149597870.7, YEAR = 365.25,
  many = n => Math.round(n).toLocaleString('en-GB'), plain = (n, d = 1) => n.toFixed(d);

/* Voyager 1: how many kilometres it is from the Earth (not from the Sun: we go round, and so are nearer to it in one half of the
   year). Good to 0.3 million km until 2032 */
export const voyager = ms => { const d = (ms - 1798588800000) / DAY; return (25849.70 + 1.45607 * d - 2.52 + 122.2 * Math.cos(2 * Math.PI * (d - 344) / YEAR)) * 1e6; };
export const light = km => km / LIGHT * 1000;                             // how many milliseconds light needs for that
// hours, minutes and seconds
export const span = ms => { const s = Math.floor(ms / 1000), two = n => String(n).padStart(2, '0'); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };

// Halley: how far from the Sun, in kilometres. An ellipse through the numbers of Horizons, good to 0.014 au until 2063
export function halley(ms) {
  const e = .96683563, a = 17.874, m = .01720209895 / a ** 1.5 * (ms / DAY + 2440587.5 - 2474034.2201);
  let E = Math.sign(m) * Math.min(Math.PI, (6 * Math.abs(m)) ** (1 / 3));
  for (let i = 0; i < 60; i++) { const by = (E - e * Math.sin(E) - m) / (1 - e * Math.cos(E)); E -= Math.max(-.5, Math.min(.5, by)); if (Math.abs(by) < 1e-12) break; }
  return a * (1 - e * Math.cos(E)) * AU;
}

// how much of its way something has behind it that left at `sent`, and gets there at `at` or has `far` light-years to go: 0 to 1
export const way = ({ sent, at, far }, ms = Date.now()) => Math.min(1, (ms - Date.parse(sent)) / (far ? far * YEAR * DAY : Date.parse(at) - Date.parse(sent)));

// how many days there are between today's date and the date of `at`, both as they stand in the calendar of whoever looks
const daysTo = (at, ms) => {
  const now = new Date(ms), [y, m, d] = at.slice(0, 10).split('-').map(Number), n = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY), one = Math.abs(n) === 1 ? 'day' : 'days';
  return n ? [many(Math.abs(n)), n > 0 ? `${one} from now` : `${one} ago`] : ['Today', ''];
};
const when = (ms, now) => { const c = clock(ms), days = Math.floor((ms + ZONE) / DAY) - Math.floor((now + ZONE) / DAY); return `${days === 1 ? 'tomorrow' : c.day} at ${c.hm}`; };

/* How old somebody is on one of these days. They have told no more than the year in which they were born, and whoever was born in 2000 turns 29 at some time in
   2029: that is exactly true, and "you will be 29" may not be. about: nobody knows yet whether it is that year or one beside it */
export const BORN = 2006;                                                // until somebody says when it was
export function turns(year, born, { about, now = new Date().getFullYear() } = {}) {
  const n = year - born, are = born > now ? 'are' : 'were';
  if (n < 0) return n < -1 ? `You ${are} born <b>${-n}</b> years later.` : `You ${are} born a year later.`;
  if (!n) return `That is the year you ${are} born.`;
  return `You ${year < now ? 'turned' : n > 110 ? 'would turn' : 'turn'} <b>${n}</b> ${about ? 'around then' : year === now ? 'this year' : 'that year'}.`;
}

// the line under a day as HTML: the number, and what it is
export function said({ live, at, sent, far }, ms = Date.now()) {
  if (live === 'voyager') {
    const km = voyager(ms), way = light(km);
    return `<b>${span(way)}</b> <span>hours for a call to reach Voyager 1.<span class="is-now"> Ring now, and it rings there ${when(ms + way, ms)}. The answer is back on ${clock(ms + 2 * way).day} (UTC+8), from ${plain(km / 1e9, 2)}&nbsp;billion kilometres away.</span></span>`;
  }
  if (live === 'days') { const [n, what] = daysTo(at, ms); return `<b>${n}</b> <span>${what}</span>`; }
  if (live === 'way') {
    const part = way({ sent, at }, ms);
    return part < 1 ? `<b>${plain(part * 100)} %</b> <span>of the way, ${plain((Date.parse(at) - ms) / DAY / YEAR, 2)} light-years to go</span>` : '<b>Arrived</b> <span>and the answer, if there is one, is on its way</span>';
  }
  if (live === 'laser') return '<b>8.34 s</b> <span>for light to get from one craft to the next, on this page too.</span>';
  if (live === 'halley') {
    const far = halley(ms), faster = Math.round((far - halley(ms + 36e5)) / 100) * 100;
    return `<b>${plain(far / 1e9, 2)} billion</b> <span>kilometres from the Sun tonight, and about ${many(faster)} kilometres nearer every hour</span>`;
  }
  if (live === 'song') return `<b>${plain((ms - Date.parse(sent)) / DAY / YEAR, 2)}</b> <span>of ${far} light-years so far</span>`;
  return '';
}
