/* The chapters of /sky/ tell in numbers what Sky shows. When a test here fails, a star or a galaxy has been added or
   moved: write the new number into content/sky/. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { readAll } from '../tools/content.mjs';
import { border, neighbours } from '../site/js/border.js';
import { halo } from '../site/js/halo.js';
import { shore } from '../site/js/shore.js';
import { walls } from '../site/js/walls.js';
import { systems } from '../site/js/near.js';
import { MOON, grown, placed, reach } from '../site/js/steps.js';
import { STEPS, camera } from '../site/js/universe.js';
import { nurseries, places } from '../site/js/galaxy.js';
import { ageOf, crowds, dwarfs, farthest, groups, voids } from '../site/js/deep.js';

const chapter = step => fs.readFileSync(`content/sky/${step}.md`, 'utf8');
const says = (step, words) =>
  assert.ok(chapter(step).includes(words), `content/sky/${step}.md should say "${words}"`);
// a number out of a table: the row, and which column after it. "162,000" and "2.5 million" are numbers too
function cell(step, name, column = 1) {
  const row = chapter(step).split('\n').find(line => line.startsWith(`| ${name} |`));
  assert.ok(row, `content/sky/${step}.md has no row "${name}"`);
  const text = row.split('|')[column + 1].trim();
  return parseFloat(text.replace(/,/g, '')) * (/million/.test(text) ? 1e6 : 1);
}
const near = (a, b, part, what) => assert.ok(Math.abs(a / b - 1) <= part, `${what}: the page says ${a}, Sky has ${b}`);
const called = (list, name) => list.find(p => p.name === name) || assert.fail(`${name} is not in the list`);

test('the nearest stars', () => {
  const others = systems.slice(1), all = others.flatMap(s => s.stars);
  const brown = all.filter(s => /^[LTY]/.test(s.type)).length, red = all.filter(s => s.type[0] === 'M').length;
  assert.equal(others.filter(s => !s.part).length, 40, 'content/sky/nearest.md says "forty" twice');
  says('nearest', 'The forty nearest star systems');
  says('nearest', `Within this ring ${others.reduce((n, s) => n + s.planets, 0)} planets have been found`);
  says('nearest', `Of the ${all.length - brown} out here, ${red} are red dwarfs`);
  for (const name of ['Proxima', 'Barnard\'s Star', 'Sirius', 'Epsilon Eridani', 'Lacaille 9352', 'Tau Ceti', 'Luyten\'s Star']) {
    near(cell('nearest', name), called(others, name).ly, .005, name);
    if (called(others, name).planets) assert.equal(cell('nearest', name, 2), called(others, name).planets, name);
  }
});

test('the Milky Way', () => {
  const far = p => Math.hypot(...p.map((v, i) => v - [26.67, 0, 0][i])) * 1000;
  near(cell('galaxy', 'W49'), far(called(places, 'W49')), .01, 'W49');
  near(cell('galaxy', 'Orion Nebula'), far(called(places, 'Orion Nebula')), .15, 'the Orion Nebula');
  near(cell('galaxy', 'The farthest'), Math.max(...nurseries.map(far)), .01, 'the farthest nursery');
});

test('the Local Group and the clusters', () => {
  says('group', `There are ${dwarfs.length + 3} galaxies on this map`);       // with ours and the two large ones
  for (const name of ['LMC', 'SMC', 'Segue 1']) near(cell('group', name), called(dwarfs, name).far * 1000, .01, name);
  const dots = Math.floor((crowds.length + groups.length) / 50) * 50;
  says('clusters', `There are more than ${dots} others`);
  for (const name of ['Virgo', 'Perseus', 'Coma']) {
    assert.equal(cell('clusters', name), called(crowds, name + ' Cluster').far, name);
  }
  assert.equal(cell('clusters', 'Shapley'), called(crowds, 'Shapley Supercluster').far);
  const { x, y, z, r } = called(voids, 'Boötes Void');
  near(cell('clusters', 'Boötes Void'), Math.hypot(x, y, z), .01, 'the Boötes Void');
  near(300, 2 * r, .05, 'how wide the Boötes Void is');
});

test('all we can see', () => {
  for (const name of ['TON 618', 'Earendel', 'MoM-z14']) {
    const { r } = called(farthest, name);
    assert.equal(cell('all', name, 2), r, name);
    near(cell('all', name), ageOf(r), .01, `how long the light of ${name} was on its way`);
  }
});

test('what lies on the way is read while it is in the window', () => {
  const ways = { border, neighbours, halo, shore, walls }, texts = readAll('content/sky/ways');
  assert.deepEqual(texts.map(t => t.name).sort(), Object.keys(ways).sort());
  for (const { name, from, to } of texts) {
    const [a, b] = ways[name].span;
    assert.ok(+from > a && +from < +to && +to < b, `content/sky/ways/${name}.md: it can be seen from ${a} to ${b}`);
  }
});

test('the seven steps of the universe', () => {
  assert.equal(STEPS.length, 7);
  for (let i = 1; i < STEPS.length; i++) assert.ok(STEPS[i].ly > STEPS[i - 1].ly * 10, 'every step goes at least ten times as far');
  assert.equal(new Set(STEPS.map(s => s.id)).size, STEPS.length);
  STEPS.forEach((s, i) => {
    assert.ok(Math.abs(reach(i) / s.ly - 1) < 1e-9, s.name);
    assert.ok(Math.abs(grown(i, i) - 1) < 1e-9);
    assert.ok(s.han && s.name);
    if (i) assert.ok(placed(s.ly) > placed(STEPS[i - 1].ly), 'on the ruler, too');
  });
  assert.ok(Math.abs(placed(STEPS.at(-1).ly) - 1) < 1e-9 && placed(MOON) === 0 && placed(STEPS[0].ly, true) === 0);
  const see = camera({ z: 3, cx: 500, cy: 400, r: 300, inc: 1, rot: 0 }), q = see([0, 0, 0]);
  assert.ok(q.slice(0, 2).every(Number.isFinite));
});
