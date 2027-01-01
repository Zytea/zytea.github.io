// The alphabet of the titles, and the name that it was drawn after
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import settings from '../content/settings.mjs';
import { lettering, writable } from '../site/js/letters.js';
import { SLOPES, folded, line, numbers, rope } from '../site/js/name.js';
import { canWrite, digit, fitting, inLetters, title, titleSvg } from '../site/js/type.js';
import { places } from '../tools/parts.mjs';

test('the letters of the titles', () => {
  const names = [
    ...places({ posts: [1] }).map(([name]) => name), ...Object.values(settings.repos.names || {}), 'Signal', 'About', 'Credits', 'Feed', 'Lost',
    'C++ & more', 'Café 9/10', 'Don’t panic', 'ABC1234'
  ];
  for (const t of names) {
    assert.ok(writable(t) && canWrite(t), t);
    const { lines, w, h } = lettering(t, 92);
    assert.ok(lines.length && w > 0 && h >= 4, t);
    assert.ok(lines.flat(2).every(Number.isFinite), t);
    assert.ok(title(inLetters(t), { right: 200, left: -50 }).paths.every(p => /^M[-\d. L]+Z$/.test(p)), `${t}: solid, with open ends`);
  }
  for (const t of ['星极', '月面ツアー', 'α and ω', '!?', '']) assert.ok(!canWrite(t), t);
  assert.ok(lettering('Probability and statistics', 40).h > 4, 'a long title gets a second row');
  assert.match(titleSvg('REPOS'), /^<svg class="title" viewBox="[-\d. ]+" style="--tw:[\d.]+;--th:[\d.]+" aria-hidden="true"><path d="M/);
  for (let n = 0; n < 10; n++) assert.match(digit(n), /^M/, String(n));
});
test('a title is broken where it gets largest', () => {
  for (const t of ['OPERATING SYSTEMS', 'SPEECH AND LANGUAGE', 'SKY', 'A-VERY-LONG-\u200bNAME-\u200bWITH-\u200bHYPHENS']) {
    const { most, size, w, h, rows } = fitting(t, 742, 178);
    assert.ok(size * w <= 742.1 && size * h <= 178.1, t + ' stays in its place');
    assert.equal(Math.round((title(t, { most }).h - 4) / 7) + 1, rows, t);
  }
  assert.ok(fitting('SKY', 742, 178).rows === 1 && fitting('SPEECH AND LANGUAGE', 742, 178).rows > 1);
  assert.equal(lettering('ABC-\u200bDEF', 12).h, 11, 'a hyphen may end a row');
  assert.equal(lettering('ABC-DEF', 12).h, 4, 'but only where the name allows it');
});
test('every slanted stroke of the name is the long side of a triangle of 3, 4 and 5', () => {
  SLOPES.forEach((_, i) => {
    const [c, a, b] = numbers(i).map(([n]) => +n);
    assert.ok(c === 5 && a + b === 7 && a * b === 12, `${a}, ${b} and ${c}`);
    const knots = rope(i), gaps = knots.map((k, j) => Math.hypot(k[0] - knots[(j + 1) % 12][0], k[1] - knots[(j + 1) % 12][1]));
    assert.equal(knots.length, 12);
    // twelve even parts: at the corners there is always a knot, so each gap lies on one side
    assert.ok(Math.max(...gaps) - Math.min(...gaps) < .01, 'the knots are even');
  });
});
test('the name folds up into the line on which it stands', () => {
  const [open, half, shut] = [0, .5, 1].map(how => folded(how, 200)), near = (a, b, by, why) => a.flat(2).forEach((v, i) => assert.ok(Math.abs(v - b.flat(2)[i]) < by, why)),
    // the first stroke of all comes in from far outside of the window, and there nobody sees where it ends
    seen = lines => [lines[0].slice(1), ...lines.slice(1)], long = P => P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])),
    // the line at the right begins at the foot of the A, and this moves
    strokes = lines => seen(lines).map((P, i) => i === 2 ? long(P)[0] : long(P));
  near(seen(open), seen(line(-60, 200, 12).filter((_, i) => i !== 3)), 1e-9, 'before that it is the name, without the stem');
  near(strokes(half), strokes(open), .08, 'every stroke keeps its length');
  near(shut.map(P => P.map(([, y]) => y)), shut.map(P => P.map(() => 11)), 1e-9, 'in the end everything lies on one line');
  const parts = shut.map(P => P.map(([x]) => x)).map(x => [Math.min(...x), Math.max(...x)]).sort((a, b) => a[0] - b[0]);
  assert.equal(parts[0][0], 9, 'which begins at the stem');
  assert.equal(parts.reduce((to, [from, end]) => (assert.ok(from <= to, `nothing is missing after ${to}`), Math.max(to, end)), 9), 200, 'and goes on to the right edge');
});
test('the icon has the corners of the mark', () => {
  // the lower end of the Z, the joint of the Y, and the foot of the T: 6 to 8, 4 to 3 and 3 to 4 on the grid of mark.js
  const [from, x, y, a, b, c, d] = /h([\d.]+)L([\d.]+) ([\d.]+)l([\d.]+) ([\d.]+) ([\d.]+)(-[\d.]+)H/.exec(fs.readFileSync('site/root/favicon.svg', 'utf8')).slice(1).map(Number),
    unit = a / 4, same = (is, should) => assert.ok(Math.abs(is - should * unit) < .01, `${is} should be ${should * unit}`);
  same(from - 2 - x, 6);
  same(y - 8.2, 8);
  same(b, 3);
  same(c, 3);
  same(d, -4);
});
