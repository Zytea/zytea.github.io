/* The galaxies next door: do they stand where they stand, do they show the face that they have, and can it all be
   drawn? */
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD, mix } from '../site/js/draw.js';
import { lengthOf } from '../site/js/deep.js';
import { COUNCIL, FACES, likeness, nearby, shore } from '../site/js/shore.js';
import { camera, equatorial, galactic, grown, reach } from '../site/js/universe.js';

const less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const long = a => Math.hypot(...a), place = g => equatorial(...g.at);
const angle = (a, b) => Math.acos(Math.min(1, dot(a, b) / long(a) / long(b))) / RAD;       // on the sky, in degrees
const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} should be ${b}`);
const called = name => FACES.find(g => g.name === name) || assert.fail(`${name} is missing`);

/* name | right ascension | declination | million light-years | how far off it may be, in parts of the distance. From
   the articles on Wikipedia, so that a slip of the pen in shore.js shows; the distances of Maffei 1 and of M51 from
   the papers that are named there. Everybody measures a little differently */
const PLACES = [
  'Sculptor Galaxy|11.888|-25.288|11.4|.02',
  'Maffei 1|39.148|59.655|18.7|.01',
  'IC 342|56.702|68.096|10.7|.04',
  'M81|148.888|69.065|12|.02',
  'M82|148.97|69.68|11.9|.02',
  'M94|192.721|41.121|16|.11',
  'M64|194.182|21.683|17.3|.18',
  'M83|204.254|-29.866|14.7|.1',
  'Centaurus A|201.365|-43.019|12|.02',
  'M101|210.802|54.349|21.7|.05',
  'M51|202.47|47.195|28|.01',
  'Sombrero|189.998|-11.623|31.1|.01',
  'M106|184.74|47.304|23.7|.06',
  'NGC 6946|308.718|60.154|25.2|.01',
  'NGC 4565|189.087|25.988|38.2|.02',
  'M74|24.174|15.784|30|.07',
  'M87|187.706|12.391|53.5|.02'
].map(row => row.split('|').map((s, i) => i ? +s : s));

test('the galaxies stand where they stand', () => {
  for (const [name, ra, dec, far, by] of PLACES) {
    const g = called(name);
    close(angle(place(g), equatorial(ra, dec)), 0, .02, `degrees from the other place of ${name}`);
    close(g.at[2] / far, 1, by, `how far ${name} is`);
  }
  FACES.forEach(({ name, beside }, i) => {
    if (beside) assert.ok(FACES.indexOf(called(beside[0])) < i, `${beside[0]} must stand before ${name} in the list`);
  });

  // what has a face, and what is bright, is not drawn a second time
  const { small, large } = nearby, all = [...FACES, ...small.filter(g => g.light > .9), ...large.filter(g => !g.old)];
  all.forEach((g, i) => all.slice(i + 1).forEach(o => {
    if (o.at[2] !== g.at[2]) assert.ok(angle(place(g), place(o)) > .05, `${g.at} and ${o.at} are the same galaxy`);
  }));
  const virgo = place(called('M87'));
  for (const g of large.filter(g => g.swarm)) assert.ok(angle(place(g), virgo) < 7, `${g.at} is not in Virgo`);
  for (const { at } of [...small, ...large]) assert.ok(at[2] > 9 && at[2] < 80, `${at} is not on this way`);
});

test('twelve of them stand in a ring round us', () => {
  const middle = galactic(...COUNCIL.middle), axle = galactic(...COUNCIL.axle);
  const twelve = FACES.filter(g => g.council), across = p => less(p, axle.map(v => v * dot(p, axle)));
  assert.equal(twelve.length, 12);
  // McCall 2014: 3.75 million parsecs to the ring. The Maffeis have been found to be farther away since then
  close(COUNCIL.r / 3.2616, 3.75, .01, 'how large the ring is');
  for (const g of twelve) {
    const p = less(place(g), middle), far = g.name.startsWith('Maffei');
    close(long(across(p)), far ? 19.7 : COUNCIL.r, 2.3, `million light-years from ${g.name} to the axle of the ring`);
    close(dot(p, axle), 0, 1.3, `million light-years from ${g.name} to the plane of the ring`);
  }
  // we stand inside, and so does Andromeda. The two old round ones look at each other from both sides
  for (const p of [[0, 0, 0], equatorial(10.685, 41.269, 2.5)]) assert.ok(long(less(p, middle)) < COUNCIL.r / 2);
  const [maffei, centaurus] = ['Maffei 1', 'Centaurus A'].map(name => across(less(place(called(name)), middle)));
  assert.ok(angle(maffei, centaurus) > 140, `${angle(maffei, centaurus)} degrees between Maffei 1 and Centaurus A`);
});

test('each shows the face that it has', () => {
  for (const g of FACES) {
    let [xx, yy, xy] = [0, 0, 0];
    const arms = [];
    for (const { P, x, y, r = 0, w = 0, k, px, fine } of likeness(g)) {
      for (const p of P || [[x, y]]) assert.ok(Math.hypot(...p) < 1.3, `${g.name}: a stroke lies far outside`);
      assert.ok([w, k, r].flat().every(n => n >= 0), `${g.name}: a stroke with less than no light`);
      if (P && !px) P.forEach(([x, y], i) => {
        const light = k[i] * w[i];
        [xx, yy, xy] = [xx + light * x * x, yy + light * y * y, xy + light * x * y];
      });
      if (P && px && !fine) arms.push(P.slice(1).reduce((sum, [x, y], i) => sum + P[i][0] * y - P[i][1] * x, 0));
    }
    // the light lies as the galaxy lies: from north, which is up, over east, which is left
    const lies = Math.atan2(2 * xy, yy - xx) / 2 / RAD, off = ((lies - g.lie) % 180 + 270) % 180 - 90;
    if (g.flat < .6 && !g.bar) close(off, 0, 12, `${g.name} lies at ${g.lie} degrees`);
    // outwards the arms of a Z run against the clock, and those of an S with it
    if (g.turn) assert.ok(arms.length && arms.every(a => a > 0 === (g.turn === 'S')), `${g.name} is a ${g.turn}`);
    for (const star of g.seen ? g.seen.split(',') : []) {
      const [year, left, up] = star.trim().split(/\s+/).map(Number);
      assert.ok(year > 1904 && year < 2027 && Math.hypot(left, up) < 100, `${g.name}: the star of ${year}`);
    }
  }
  // Iye and others, 2019
  for (const [turn, names] of [['S', ['M51', 'M81', 'M101', 'M106']], ['Z', ['M74', 'M83', 'M94', 'NGC 1365']]])
    for (const name of names) assert.equal(called(name).turn, turn, name);
  // two of the exploding stars that everybody looked at: in M81 in 1993, in M101 in 2023
  assert.ok(called('M81').seen.includes('1993') && called('M101').seen.includes('2023'));
});

// a pen that only counts. There is none for what lies in front: no line may cross her face
function counter() {
  const sound = (...numbers) => {
    for (const n of numbers.flat(2)) if (!Number.isFinite(n)) assert.fail('a place that is no number');
    pen.quads++;
  };
  const tint = c => assert.ok(c.length === 4 && c.every(n => n >= 0) && c[3] <= 1, `a colour that is none: ${c}`);
  const round = (x, y, r, colour) => {
    sound(x, y, r);
    tint(colour);
    assert.ok(r > 0, 'a dot without a size');
  };
  const pen = {
    quads: 0,
    dot: round,
    glow: round,
    area(P, colour) {
      sound(P);
      tint(colour);
      pen.quads += P.length * 1.5 - 1;
    },
    line(P, thick, colour) {
      sound(P, thick);
      tint(colour);
      pen.quads += P.length - 2;
    },
    ribbon(P, thick, colour) {
      P.forEach((p, i) => {
        sound(p, typeof thick === 'function' ? thick(i) : thick);
        tint(typeof colour === 'function' ? colour(i) : colour);
      });
      pen.quads--;
    }
  };
  return pen;
}

const DESK = {
  w: 1440,
  h: 900,
  cx: 886,
  cy: 410,
  r: 396,
  avoid: [[45, 56, 370, 330], [1330, 60, 1420, 750], [0, 840, 1440, 900]],
  shade: (x, y) => +(x < 345 && y > 340)
};
const PHONE = {
  w: 390,
  h: 844,
  cx: 210,
  cy: 354,
  r: 165,
  short: true,
  avoid: [[0, 0, 390, 160], [368, 211, 390, 726], [0, 557, 390, 844]],
  shade: (x, y) => +(x < 185 && y > 465)
};
const layer = shore.layer({ equatorial, galactic });
function draw(page, z, time, mouse = null) {
  const o = { ...page, z, time, mouse, inc: 52 * RAD, roll: 10 * RAD, rot: -.6 + time * .012 }, at = camera(o);
  const back = counter(), names = [], taken = [...page.avoid], when = `at ${z.toFixed(2)}`;
  const own = .6 * o.r * grown(4, z);                                 // so far reaches the ring of the Local Group
  layer.draw({ back }, { ...o, at, px: o.r, scale: o.r / reach(z) }, (key, n) => {
    const [x, y, part] = n.seat, w = lengthOf(n, n.more), what = `${n.name} ${when}`;
    const box = [x - w * part, y - 8, x + w * (1 - part), y + 8], [a, b, c, d] = box;
    assert.ok(a > 3 && b > 3 && c < o.w - 3 && d < o.h - 3, `${what}: outside of the window`);
    assert.ok(taken.every(q => a >= q[2] || c <= q[0] || b >= q[3] || d <= q[1]), `${what}: on another name`);
    assert.ok(![0, .5, 1].some(t => o.shade(mix(a, c, t), y)), `${what}: on her`);
    assert.ok(mouse || a > o.cx + own || c < o.cx - own || b > o.cy + own || d < o.cy - own, `${what}: on our group`);
    assert.ok(!page.short || !n.han, 'a phone has only room for one name of each thing');
    taken.push(box);
    names.push({ key, ...n });
  });
  assert.ok(back.quads > 500 && back.quads < 6000, `${back.quads} quads ${when}`);       // half of what pen.js takes at once
  assert.ok(names.length <= (page.short ? 8 : 16), `${names.length} names ${when}`);
  return { at, names };
}

test('it can be drawn, and the names cover nothing', () => {
  const told = new Set();
  for (const page of [DESK, PHONE])
    for (let z = 4.07, time = 0; z < 4.95; z += .01, time += page.short ? .4 : 1.5) {
      const { names } = draw(page, z, time);
      for (const { key } of names) told.add(key);
      if (z > 4.66) assert.equal(names.length, 0, 'now the step of the clusters has the names');
    }
  for (const key of ['us', 'council', 'Sculptor Galaxy', 'Centaurus A', 'M81', 'M83', 'M101', 'M51', 'M87'])
    assert.ok(told.has(key), `${key} is never told`);
});

test('what the pointer is at says something about itself', () => {
  for (const g of FACES.filter(g => !g.beside)) {
    let asked = 0, spoke = 0;
    for (const z of [4.2, 4.3, 4.4, 4.5]) for (let time = 0; time < 500; time += 60) {
      const [x, y] = draw(DESK, z, time).at(place(g).map(v => v * 1e6));
      if (x < 420 || x > 1300 || y < 70 || y > 800) continue;
      asked++;
      const said = draw(DESK, z, time, [x, y]).names.filter(n => n.more && !['us', 'council'].includes(n.key));
      assert.ok(said.length < 2, `${said.map(n => n.name).join(' and ')} speak at once`);
      if (said[0]?.key === g.name) spoke++;
    }
    // now and then another one stands in front of it
    assert.ok(asked && spoke > asked * .6, `${g.name} was asked ${asked} times and spoke ${spoke} times`);
  }
});
