/* Which planets shine tonight, and when, as a sentence: "Up tonight: Saturn, then Mars and Jupiter, and Venus before sunrise". How far a
   planet stands from the Sun decides that, and it does so for everybody on the Earth: east of the Sun it is an evening star, west of it
   a morning star. The builder and the browser both use this. */
import { RAD, wrap } from './draw.js';
import { bodies } from './sky.js';

const WHEN = [['all night', e => Math.abs(e) > 168], ['in the evening', e => e > 15], ['later at night', e => e < -90], ['before sunrise', e => e < -15]];

export function tonight(ms) {
  const [sun, , ...rest] = bodies(ms), all = new Map(WHEN.map(([name]) => [name, []]));
  for (const p of rest.slice(0, 5)) {                                          // those that one sees without a telescope
    const east = wrap(p.lon - sun.lon) / RAD, at = WHEN.find(([, is]) => is(east));
    if (at) all.get(at[0]).push(p.name);
  }
  const [night, evening, late, early] = [...all.values()].map(names => names.join(', ').replace(/, (\w+)$/, ' and $1')),
    parts = [
      night && `${night} all night`,
      evening && (night || !late ? `${evening} in the evening` : evening),
      late && (evening && !night ? `then ${late}` : `${late} later at night`),
      early && `${early} before sunrise`
    ].filter(Boolean);
  if (!parts.length) return '';
  const last = parts.pop(), before = parts.map(p => p + ', ').join('');
  return `Up tonight: ${before}${before && !last.startsWith('then') ? 'and ' : ''}${last}`;
}
