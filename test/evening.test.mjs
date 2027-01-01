// The Sun, the Moon and the planets of tonight, against dates that every almanac has
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD } from '../site/js/draw.js';
import { evening, isSeen, moonsAt, placed } from '../site/js/jupiter.js';
import { mapAt, northAt } from '../site/js/north.js';
import { GLOBE, longitude, sky } from '../site/js/ring.js';
import { bodies, house, sunAt } from '../site/js/sky.js';
import { tonight } from '../site/js/tonight.js';
import { headings } from '../tools/evenings.mjs';

const near = (a, b, by, what) => assert.ok(Math.abs(((a - b) % 360 + 540) % 360 - 180) <= by, `${what}: ${a} should be ${b}`),
  ms = when => Date.parse(when);

test('the sky is the real one', () => {
  for (const [when, degrees] of [
    ['2026-03-20T14:46Z', 0], ['2026-06-21T08:24Z', 90], ['2026-09-23T00:05Z', 180], ['2026-12-21T20:50Z', 270]
  ])
    near(sunAt(ms(when)) / RAD, degrees, .1, 'the Sun on ' + when);
  for (const [when, phase] of [
    ['2026-12-09T00:52Z', 0], ['2026-12-24T01:28Z', 180], ['2026-08-12T17:37Z', 0], ['2026-08-28T04:18Z', 180]
  ])
    near(bodies(ms(when)).phase, phase, 1.5, 'the Moon on ' + when);
  const at = (name, when) => bodies(ms(when)).find(b => b.name === name).lon / RAD;
  near(at('Jupiter', '2026-01-10T08:00Z') - at('Sun', '2026-01-10T08:00Z'), 180, 1.5, 'Jupiter opposite the Sun');
  near(at('Saturn', '2026-10-04T12:00Z') - at('Sun', '2026-10-04T12:00Z'), 180, 1.5, 'Saturn opposite the Sun');
  assert.equal(house(275 * RAD), 'Sagittarius');
  assert.equal(house(0), 'Pisces');
});
test('which planets shine tonight', () => {
  assert.match(tonight(ms('2026-01-10T13:00Z')), /Jupiter all night/);
  // Venus was farthest east of the Sun on 15 August 2026 and passed before it on 24 October
  assert.match(tonight(ms('2026-08-15T13:00Z')), /^Up tonight: Venus,/);
  assert.match(tonight(ms('2026-12-30T13:00Z')), /Venus[^,]* before sunrise/);
  for (let d = 0; d < 2600; d += 3) {
    const says = tonight(ms('2026-01-01T13:00Z') + d * 864e5), names = says.match(/Mercury|Venus|Mars|Jupiter|Saturn/g);
    assert.match(says, /^Up tonight: [A-Z][\w, ]+\w$/);
    assert.equal(new Set(names).size, names.length, says);
    assert.doesNotMatch(says, /and and|, ,|and then|(?:evening|night), then/, says);
  }
});
test('the engraved ring on the front page', () => {
  for (let d = 0; d < 366; d += 5) {
    const t = ms('2026-01-01T13:00Z') + d * 864e5, { sun, near: a, far: b, words, moon } = sky(t);
    near(longitude(sun.x, sun.y), sunAt(t) / RAD, .8, 'the place of the Sun gives its longitude, day ' + d);
    assert.ok(Math.hypot(sun.x - GLOBE.x, sun.y - GLOBE.y) < GLOBE.r, 'within the globe');
    assert.equal((a + b).split('<g class="light"').length - 1, 7, 'the Sun, the Moon and five planets');
    assert.match(words, /Sun sign \w+<\/a>, <a[^>]*>Moon sign \w+/);
    assert.ok(!/NaN|undefined/.test(a + b + moon));
  }
  assert.match(sky(ms('2026-12-30T13:00Z')).words, /Sun sign Capricorn/);
});
test('what stands above the pole', () => {
  // at midnight the part of the sky opposite the Sun does. The clock and the Sun differ by up to four degrees
  near(northAt(ms('2026-09-23T00:00+08:00')), 0, 4, 'in September');
  near(northAt(ms('2026-12-22T00:00+08:00')), 90, 4, 'in December');
  const t = ms('2026-12-22T00:00+08:00');
  near(mapAt(t + 6 * 36e5) - mapAt(t), -90.25, .1, 'the map turns once a day');
});
test('the moons of Jupiter', () => {
  // the example in Meeus, Astronomical Algorithms, chapter 44: 16 December 1992, 0 h
  const moons = moonsAt(ms('1992-12-16T00:00Z'));
  assert.deepEqual(moons.map(m => m.name), ['Io', 'Europa', 'Ganymede', 'Callisto']);
  moons.forEach((m, i) => assert.ok(Math.abs(m.at - [-3.44, 7.44, 1.24, 7.08][i]) < .06, `${m.name}: ${m.at}`));
  assert.equal(new Date(evening('2026-12-30')).toISOString(), '2026-12-30T13:00:00.000Z');
  // one that is behind Jupiter cannot be seen, one before it can
  assert.deepEqual([[2, false], [.5, true], [.5, false]].map(([at, front]) => isSeen({ at, front })), [true, true, false]);
});
test('Jupiter keeps clear of the words at the end of the list', () => {
  // as site/js/flight.js asks for it. down: how far the words end above the middle of Jupiter, in windows of several heights
  for (const down of [-90, 0, 31, 120])
    for (let h = 0; h < 365 * 24; h += 3) {
      const t = ms('2026-12-31T00:00Z') + h * 36e5, words = { from: 124, wide: 620, down }, [{ x, r }] = placed(moonsAt(t), [{ r: [240, 470], step: [9, 27], words }]),
        // from the middle of Jupiter to the nearest corner of the words, which stand on the side where it is not
        aside = (x > 800 ? x : 1600 - x) - words.from - words.wide, clear = Math.hypot(Math.max(0, aside), Math.max(0, down)) - r;
      assert.ok(clear > 39.9, `${new Date(t).toISOString()}: ${clear.toFixed(1)} between them`);
    }
});
test('the names above the almanac of a text', () => {
  for (let d = 0; d < 730; d++) {
    const t = evening('2026-09-01') + d * 864e5, names = headings(t), on = new Date(t).toISOString().slice(0, 10);
    assert.equal(names?.length, 5, `no room for them on ${on}`);
    // from the left to the right as the moons stand, and none on another one
    names.forEach((n, i) => names.slice(0, i).forEach(o => {
      assert.ok(o.x <= n.x && o.to < n.to, `${o.name} and ${n.name} change places on ${on}`);
      assert.ok(o.level !== n.level || o.to + o.half < n.to - n.half, `${o.name} touches ${n.name} on ${on}`);
    }));
  }
});
