/* What lies on the way from the clusters to the edge of all we can see: does it stand where it stands, is it as far
   away as its redshift says, and can it be drawn? */
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD } from '../site/js/draw.js';
import { CENTRE, camera, equatorial, galactic, reach } from '../site/js/universe.js';
import { crowds, lamps, named, quasars, walls } from '../site/js/walls.js';

const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0), long = a => Math.hypot(...a);
const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
const apart = (a, b) => long(a.map((v, i) => v - b[i]));
const middle = list => [0, 1, 2].map(i => list.reduce((sum, p) => sum + p[i], 0) / list.length);

// the axes in which the lists count, and how many billion light-years a redshift is (flat, H0 = 67.7, 31 % matter)
const UP = galactic(47.37, 6.32), X = galactic(137.37, 0), AXES = [X, cross(UP, X), UP];
const far = z => {
  let sum = 0;
  for (let i = 0; i < 2000; i++) sum += 1 / Math.sqrt(.31 * (1 + (i + .5) / 2000 * z) ** 3 + .69);
  return sum / 2000 * z * 977.792 / 67.7;
};
const placed = (ra, dec, z) => AXES.map(axis => dot(equatorial(ra, dec, far(z)), axis));

/* Famous clusters of galaxies: name | the supercluster they belong to | right ascension | declination | redshift.
   From another catalogue than the lists: MCXC (Piffaretti et al. 2011, A&A 534, A109) */
const FAMOUS = [
  'Abell 3558|389|201.99|-31.5|.048',
  'Abell 3562|389|203.4|-31.66|.049',
  'Abell 2147|H|240.58|16.02|.0353',
  'Abell 2151|H|241.15|17.72|.037',
  'Abell 3128|117|52.5|-52.6|.0624',
  'Abell 3158|117|55.72|-53.64|.059',
  'Abell 2061|463|230.32|30.64|.0777',
  'Abell 2065|463|230.61|27.71|.0723',
  'Abell 1795|414|207.22|26.6|.0622',
  'Abell 1831|414|209.82|27.97|.0612',
  'Abell 1291|310|173.08|55.98|.0527',
  'Abell 1377|310|176.84|55.74|.051',
  'Abell 1436|310|180.09|56.23|.065',
  'Abell 2554|574|348.09|-21.5|.1108',
  'Abell 1650|W|194.67|-1.76|.0845',
  'Abell 1750|W|202.71|-1.87|.0852',
  'Abell 2631|S4|354.42|.28|.2779'
].map(row => row.split('|').map((s, i) => i > 1 ? +s : s));

test('the superclusters stand where they stand', () => {
  for (const [name, key, ra, dec, z] of FAMOUS) {
    const p = placed(ra, dec, z), off = Math.min(...crowds[key].map(c => apart(c.map(v => v / 100), p)));
    assert.ok(off < .045, `${name} should be in ${key}, but the next one is ${(off * 1000).toFixed()} million away`);
  }
  // the BOSS Great Wall (Lietzen et al. 2016), and one of the 73 quasars (Clowes et al. 2013)
  assert.ok(apart(middle(crowds.B).map(v => v / 100), placed(162, 52, .47)) < .15);
  assert.ok(Math.min(...crowds.Q.map(c => apart(c.map(v => v / 100), placed(160.413, 14.592, 1.2164)))) < .02);
  assert.equal(crowds.Q.length, 73);
  for (const [key, list] of Object.entries(crowds)) {
    for (const p of list) assert.ok(p.length === 3 && p.every(Number.isInteger), `${key}: ${p}`);
    const ways = list.map(long);
    assert.ok(Math.min(...ways) > 35 && Math.max(...ways) < 1500, `${key} is not on this way`);
  }
});

test('what has a name says how far away it is', () => {
  for (const { name, key, rank, more } of named) {
    assert.ok(crowds[key], `${name} has no clusters`);
    assert.ok(rank > 0 && more.length > 20);
    const says = more.match(/^about ([\d.]+) (b|m)illion|^([\d.]+) (b|m)illion/i);
    if (!says || /end to end|over 4/.test(more)) continue;
    const [, a, b, c, d] = says, told = (a || c) / ((b || d) === 'm' ? 1000 : 1);
    const is = long(middle(crowds[key])) / 100;
    assert.ok(Math.abs(told / is - 1) < .1, `${name} says ${told} billion light-years, but it is ${is.toFixed(2)}`);
  }
  // from one end of the Sloan Great Wall to the other
  const wall = crowds.W, wide = Math.max(...wall.map(p => Math.max(...wall.map(q => apart(p, q))))) / 100;
  assert.ok(Math.abs(wide - 1.4) < .25, `${wide} billion light-years long`);
});

test('the quasars are as far away as their redshift says', () => {
  // name, where it is on the sky and its redshift: Wikipedia, December 2026
  for (const [name, ra, dec, z] of [
    ['3C 273', 187.278, 2.052, .1583],
    ['OJ 287', 133.704, 20.109, .306],
    ['3C 48', 24.421, 33.159, .367],
    ['Twin Quasar', 150.337, 55.899, 1.413],
    ['Einstein Cross', 340.126, 3.359, 1.695],
    ['APM 08279+5255', 127.924, 52.755, 3.911],
    ['J0529-4351', 82.316, -43.864, 3.962],
    ['J1504+6252', 226.218, 62.873, 8.129]
  ]) {
    const q = lamps.find(l => l.name === name);
    assert.ok(Math.abs(q.far - far(z)) < .02, `${name}: ${q.far} should be ${far(z)}`);
    assert.ok(apart(equatorial(q.ra, q.dec), equatorial(ra, dec)) < .001, name);
  }
  assert.equal(quasars.length, 1038);
  for (const p of quasars) {                                          // the telescope is in New Mexico
    const [ra, up, plane] = [[1, 0, 0], [0, 0, 1], galactic(0, 90)].map(axis => dot(axis, AXES.reduce((sum, a, i) => (
      sum.map((v, j) => v + a[j] * p[i])
    ), [0, 0, 0])) / long(p));
    assert.ok(Number.isFinite(ra) && up > Math.sin(-25 * RAD), 'it never saw so far south');
    assert.ok(Math.abs(plane) > Math.sin(12 * RAD), 'our own galaxy hides what lies there');
    assert.ok(long(p) > 5 && long(p) < 300, `${long(p)} hundred million light-years`);
  }
});

test('all of it can be drawn, at every turn, and is light enough', () => {
  const colours = { ink: '#f6f3ff', ours: '#7dffb8', gold: '#ffcf74', blue: '#a6c2ff', pink: '#ff86c4', haze: '#b7a4ff', night: '#200a02' };
  const layer = walls.layer({ colours, equatorial, galactic, CENTRE }), said = new Set();
  let quads = 0, worst = 0;
  const some = (n, ...numbers) => {
    quads += n;
    for (const v of numbers.flat(2)) if (!Number.isFinite(v)) assert.fail('a place that is no number');
  };
  const pen = {
    line: (P, thick) => some(P.length - 1, P, thick),
    ribbon: (P, thick) => some(P.length - 1, P, P.map((_, i) => typeof thick === 'function' ? thick(i) : thick)),
    dot: (...all) => some(1, all.slice(0, 3)),
    glow: (...all) => some(1, all.slice(0, 3)),
    light: (...all) => some(1, all.slice(0, 3)),
    area: P => some(P.length * 1.5, P),
    text: (letter, weight, ...all) => some(2, all.slice(0, 3))
  };
  for (const [w, h, short] of [[1440, 900, false], [390, 844, true]])
    for (let z = walls.span[0] + .01; z < walls.span[1]; z += .06)
      for (const rot of [-.4, 1.6, 3.4]) {
        const r = short ? w * .45 : h * .44, now = [];
        const pose = { z, r, cx: w * .6, cy: h * .45, inc: 52 * RAD, roll: 10 * RAD, rot };
        const v = { ...pose, w, h, short, S: 1, alpha: 1, rest: 1, time: z * 90 + rot, avoid: [], shade: () => 0 };
        quads = 0;
        const view = { ...v, at: camera(pose), scale: r / reach(z) };
        layer.draw({ back: pen, front: pen }, view, (key, n) => now.push(n));
        worst = Math.max(worst, quads);
        assert.ok(now.length <= (short ? 3 : 6), `${now.length} names at once`);
        for (const n of now) said.add(n.name);
      }
  assert.ok(worst > 500 && worst < 4000, `${worst} pieces`);
  for (const { name, rank } of named) if (rank < 3) assert.ok(said.has(name), `${name} never has its name`);
});
