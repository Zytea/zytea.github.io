// The patterns of Signal. What they sound like has to be heard
import assert from 'node:assert/strict';
import test from 'node:test';
import { sound } from '../site/js/sound.js';

test('patterns travel in links', () => {
  for (const name of sound.sets) {
    sound.load(name);
    const code = sound.code();
    sound.load('Techno');
    assert.ok(sound.open('#' + code), name);
    assert.equal(sound.code(), code);
    assert.doesNotMatch(code, /[?!.,:*_~]$/, 'a chat cuts such a sign off the end of a link');
  }
  assert.ok(sound.open('#100/x////'), 'a line may end early, and be empty');
  assert.equal(sound.on(0, 0) && !sound.on(0, 15) && !sound.on(4, 0), true);
  for (const wrong of ['#nonsense', '', '#999/' + '.'.repeat(16), '#120/x/x/x/x', '#120/x/x/x/x/<b>'])
    assert.equal(sound.open(wrong), false, wrong);
});
test('Tonight is another pattern every evening, and everybody has a step', () => {
  const all = new Set();
  for (let d = 0; d < 60; d++) {
    const ms = Date.parse('2026-12-01T13:00Z') + d * 864e5, cast = sound.cast(ms);
    assert.deepEqual(cast.map(c => c.name).sort(), ['Jupiter', 'Mars', 'Mercury', 'Moon', 'Saturn', 'Sun', 'Venus']);
    assert.equal(new Set(cast.map(c => `${c.track}/${c.step}`)).size, 7, 'nobody stands on somebody else');
    sound.load('Tonight', ms);
    for (const c of cast) assert.equal(sound.who(c.track, c.step), c.name);
    assert.ok(sound.bpm >= 80 && sound.bpm <= 113, String(sound.bpm));
    all.add(sound.code());
  }
  assert.ok(all.size > 57, `${all.size} of 60 evenings have a pattern of their own`);
});
