// The page Signal: what is drawn there is what sounds, and the engraving lies where the page thinks it does
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { EDGE, FAR, FRAME, LIGHTS, STEPS, dress, place, ring, under } from '../site/js/orbits.js';
import { sound } from '../site/js/sound.js';
import { RATE, kick, strongest, stroke } from '../site/js/strokes.js';

test('a finger finds the step that is drawn there', () => {
  for (const r of FAR) for (let i = 0; i < STEPS; i++) {
    const p = place(r, i), [far, at] = under(p.x, p.y);
    assert.ok(Math.abs(far - r) < .5 && Math.abs(at - i) < .01, `${r}, step ${i}: ${far}, ${at}`);
  }
});
test('the ring of the evening fits its engraving', () => {
  const [left, top, wide, high] = FRAME;
  for (let turn = 0; turn < 360; turn++) for (const up of [-1, 0, 1]) {
    const p = ring(turn, up);
    assert.ok(p.x >= left && p.x <= left + wide && p.y >= top && p.y <= top + high, `${turn} degrees: ${p.x}, ${p.y}`);
  }
  assert.ok(ring(270).front && !ring(90).front && ring(270 + EDGE - 1).front && !ring(270 + EDGE + 1).front);
  // site/img/zodiac.avif was bent with these numbers: how far the eye is, how far below, how large the ring is and how high. Others need another picture
  assert.deepEqual(/FROM = ([\d.]+), BELOW = ([\d.]+) \* RAD, LARGE = ([\d.]+), TALL = ([\d.]+)/.exec(fs.readFileSync('site/js/orbits.js', 'utf8')).slice(1).map(Number), [2.6, 19, 1760, .15]);
  assert.deepEqual(FRAME, [-740, -420, 1480, 624]);
});
test('every pattern has its light, and every word can be read in it', () => {
  const parts = c => c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number),
    lum = c => parts(c).map(v => v / 255 <= .04045 ? v / 255 / 12.92 : ((v / 255 + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0),
    contrast = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  assert.deepEqual(Object.keys(LIGHTS), [...sound.sets, 'Yours']);
  for (const [name, { ground, low, tracks, deep }] of Object.entries(LIGHTS)) {
    const page = dress(name), read = (word, on, what) => assert.ok(contrast(word, on) >= 4.5, `${name}, ${what}: ${contrast(word, on).toFixed(2)}`);
    for (const sky of [ground, low]) {
      read('#ffffff', sky, 'white words');
      for (let k = 0; k < 5; k++) read(page['t' + k], sky, `the name of instrument ${k}`);
    }
    // the tabs of a phone, and the number on a note
    deep.forEach((c, k) => read('#ffffff', c, `tab ${k}`));
    tracks.forEach((c, k) => { read('#1a2230', c, `chosen tab and number ${k}`); });
  }
});
test('the wave of the kick is the kick that sounds', () => {
  const heard = stroke(0);
  // the click at its beginning is noise, and gone after a moment
  for (let t = .02; t < .2; t += .0007) assert.ok(Math.abs(kick(t) - heard[Math.round(t * RATE)]) < .12, `${t} s`);
  for (const k of [0, 1, 2, 3, 4]) {
    const wave = strongest(stroke(k, 5), 2000);
    assert.ok(wave.every(v => Math.abs(v) <= 1) && wave.some(v => Math.abs(v) > .99), String(k));
  }
});
