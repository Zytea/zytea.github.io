// Every picture that a list names is there in two sizes, and none is heavier than it must be
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import figures from '../content/figures.mjs';
import prints, { OWN } from '../content/pictures.mjs';
import { pictureSize } from '../tools/pictures.mjs';

const files = new Map(fs.readdirSync('site/img').map(f => [f.replace(/\.\w+$/, ''), 'site/img/' + f])),
  all = [...files.keys()].filter(n => !/-(small|tiny)$/.test(n)), size = name => pictureSize(files.get(name));
const twice = name => {
  const big = size(name);
  for (const s of ['-small', ...files.has(name + '-tiny') ? ['-tiny'] : []]) {
    const small = size(name + s);
    assert.ok(small.width < big.width, name);
    // at most one point is lost where its width or its height was rounded
    const k = big.width / big.height, off = Math.min(Math.abs(small.height * k - small.width), Math.abs(small.width / k - small.height));
    assert.ok(off <= 1.01, `${name} has one shape`);
  }
};

test('her paintings', () => {
  for (const f of [figures.artist, figures.profile, figures.licence, figures.terms]) assert.ok(f);
  assert.match(figures.licence, /BY-NC-SA/);
  for (const f of Object.values(figures.scenes)) {
    for (const k of ['file', 'title', 'means', 'shows', 'work', 'head', 'strands']) assert.ok(f[k], `${f.file} has no ${k}`);
    const { width, height } = size(f.file);
    assert.deepEqual([width, height], f.size, f.file);
    twice(f.file);
  }
});
test('the prints', () => {
  const named = prints.flatMap(p => p.prints);
  assert.deepEqual(named.filter((n, i) => named.indexOf(n) !== i), [], 'each belongs to one original');
  for (const p of prints) {
    for (const k of ['what', 'by', 'year']) assert.ok(p[k], `${p.what} has no ${k}`);
    if (p.from) assert.match(p.from, /^(nasa:|commons:|https:\/\/)\S+$/, p.what);
    for (const n of p.prints) assert.ok(files.has(n), `${p.what}: there is no picture ${n} in site/img`);
  }
  for (const [n, how] of Object.entries(OWN)) assert.ok(files.has(n) && fs.existsSync(how), `${n} is made by ${how}`);
});
test('two sizes have one shape, and nothing is too heavy', () => {
  for (const n of all.filter(n => files.has(n + '-small'))) twice(n);
  let sum = 0;
  for (const f of fs.readdirSync('site/img')) {
    const { size } = fs.statSync('site/img/' + f);
    sum += size;
    assert.ok(size < 700e3, `${f}: ${Math.round(size / 1e3)} kB`);
  }
  assert.ok(sum < 18e6, `all together: ${Math.round(sum / 1e5) / 10} MB`);
});
