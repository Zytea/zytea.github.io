/* What flies round the Milky Way: does it stand where it stands, do the streams run where they run, do the names
   cover nothing, and can it all be drawn? */
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD, chance, mix } from '../site/js/draw.js';
import { lengthOf } from '../site/js/deep.js';
import { globulars } from '../site/js/galaxy.js';
import { halo, naming, orbiters } from '../site/js/halo.js';
import { CENTRE, camera, equatorial, galactic, reach } from '../site/js/universe.js';

const all = orbiters({ equatorial, galactic, CENTRE });
const less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const long = a => Math.hypot(...a), apart = (a, b) => long(less(a, b));
const angle = (a, b) => Math.acos(Math.min(1, dot(a, b) / long(a) / long(b))) / RAD;       // on the sky, in degrees
const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} should be ${b}`);
const called = (list, name) => list.find(g => g.name === name) || assert.fail(`${name} is missing`);

/* name | right ascension | declination | thousand light-years | how far off it may be, in parts of the distance. From
   the articles on Wikipedia, so that a slip of the pen in halo.js shows. Everybody measures a little differently, and
   everybody finds the middle of the two Clouds somewhere else */
const PLACES = [
  'NGC 2419|114.536|38.882|275|.06',
  'Palomar 4|172.32|28.974|326|.03',
  'AM 1|58.761|-49.614|398|.03',
  'NGC 7006|315.373|16.187|137|.08',
  'Crater|174.068|-10.877|473|.03',
  'Palomar 14|242.746|14.962|244|.03',
  'Palomar 5|229.022|-.111|76|.06',
  'M54|283.764|-30.48|80|.08',
  'M53|198.23|18.168|58|.05',
  'M79|81.044|-24.524|42|.04',
  'LMC|80.892|-69.757|163|.02',
  'SMC|13.187|-72.829|203.7|.02',
  'Sagittarius Dwarf|283.831|-30.545|80|.08',
  'Draco Dwarf|260.052|57.915|260|.1'
].map(row => row.split('|').map((s, i) => i ? +s : s));

test('star clusters and small galaxies stand where they stand', () => {
  for (const [name, ra, dec, far, by] of PLACES) {
    const { at } = called([...all.clusters, ...all.companions], name);
    const off = angle(at, equatorial(ra, dec));
    close(off, 0, name.endsWith('MC') ? 1.1 : .25, `degrees from the other place of ${name}`);
    close(long(at) / far, 1, by, `how far ${name} is`);
  }
  // what the step of the Milky Way draws already is not drawn again
  const axes = [galactic(180, 0), galactic(90, 0), all.UP];
  const near = globulars.map(p => all.home.map((v, i) => v + dot(p, axes.map(a => a[i]))));
  for (const { name, at } of all.clusters) assert.ok(near.every(p => apart(p, at) > 2), `${name} is there twice`);
});

test('each has a name of its own and something to say', () => {
  const things = [...all.threads, ...all.clusters, ...all.companions], names = things.map(g => g.name);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], 'two with one name take each other the seat');
  assert.deepEqual(things.filter(g => !g.more).map(g => g.name), [], 'they have nothing to say');
});

test('the streams run where they run', () => {
  const body = called(all.companions, 'Sagittarius Dwarf').at;
  for (const half of [all.ahead, all.behind]) close(apart(half[0], body), 0, 1, 'both halves begin at the dwarf');
  // the pole of their plane: Majewski and others, 2003
  close(Math.abs(dot(all.pole, galactic(273.8, -13.5))), 1, .002, 'the plane of the Sagittarius Stream');

  // the light of these quasars comes to us through the gas of the two Clouds. Longitude and latitude in the Milky Way
  const beside = (K, at) => Math.min(...K.slice(1).flatMap((p, i) => (
    [0, .2, .4, .6, .8, 1].map(t => angle(p.map((v, m) => mix(K[i][m], v, t)), at))
  )));
  for (const [name, l, b] of [
    ['Fairall 9', 295.07, -57.83],
    ['NGC 7469', 83.1, -45.47],
    ['RBS 144', 299.5, -65.8],
    ['NGC 7714', 88.22, -55.56]
  ]) close(beside(all.veil, galactic(l, b)), 0, 6, `degrees between the veil and ${name}`);
  const gas = [...all.arm.slice(1).reverse(), ...all.veil];
  const turned = gas.slice(1).reduce((sum, p, i) => sum + angle(p, gas[i]), 0);
  close(turned, 210, 20, 'so many degrees of our sky are crossed by the gas');

  const { at } = called(all.clusters, 'Palomar 5');
  close(beside(called(all.threads, 'Palomar 5 Stream').K, at), 0, 1, 'the stream of Palomar 5 runs through it');
});

test('the small galaxies came the way they came', () => {
  const step = 15 * .0033356;                                         // so far one gets in a step, at 1 km a second
  const moves = name => {
    const { path } = called(all.companions, name);
    return less(path[0], path[1]).map(v => v / step);
  };
  // Kallivayalil and others 2013, Zivick and others 2018
  close(long(moves('LMC')), 321, 24, 'the speed of the Large Cloud, in km a second');
  close(apart(moves('LMC'), moves('SMC')), 103, 26, 'the speed between the two Clouds');
  const known = all.companions.filter(g => g.path);
  assert.equal(known.length, 45, 'a name in the list of the moves does not stand in deep.js');
  for (const { name, at, path } of known) {
    assert.deepEqual(path[0], at, name);
    for (const p of path) assert.ok(long(less(p, all.home)) < 900, `${name} came from too far away`);
  }
});

const touch = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const boxOf = n => {
  const [x, y, part] = n.seat, w = lengthOf(n, n.more);
  return [x - w * part, y - 8, x + w * (1 - part), y + 8];
};
// no name may touch another one, the edge of the window, the words of the page, or her
function look(names, { w, h, avoid, shade }, when) {
  const taken = [...avoid];
  for (const n of names) {
    const box = boxOf(n), what = `${n.name}, ${when}`;
    assert.ok(box[0] > 3 && box[1] > 3 && box[2] < w - 3 && box[3] < h - 3, `${what}: outside of the window`);
    assert.ok(!taken.some(b => touch(box, b)), `${what}: on another name or on the page`);
    assert.ok(![0, .5, 1].some(t => shade(mix(box[0], box[2], t), n.seat[1])), `${what}: on her`);
    taken.push(box);
  }
}

test('names look for a seat where they cover nothing', () => {
  const any = chance(5), names = naming();
  const v = { w: 1440, h: 900, avoid: [[0, 0, 400, 300]], shade: (x, y) => +(x < 400 && y > 340) };
  const place = rank => ({ name: `Thing ${rank}`, x: any() * 1440, y: any() * 900, rank });
  const things = Array.from({ length: 60 }, (_, i) => place(i));
  const draw = (mouse, time) => {
    const said = [], say = names({ ...v, mouse, time }, (_, n) => said.push(n), [700, 450]);
    for (const n of things) say(n.name, { ...n, w: 9, h: 9, more: 'It speaks', ask: 1, quiet: n.rank > 40 });
    say.done();
    look(said, v, `${time} s`);
    // only what the pointer is at may lie over other things, if there is no other room for all its words
    for (const n of said) for (const { name, x, y, rank } of things) {
      const other = !n.more && name !== n.name && rank <= 40;
      if (other) assert.ok(!touch(boxOf(n), [x, y, x, y]), `${n.name} lies on ${name}`);
    }
    return said;
  };
  const at = draw(null, 1);
  assert.equal(at.length, 16, 'the most important ones find a seat, and there it ends');
  assert.ok(at.every(n => !n.more), 'nobody speaks unasked');
  assert.deepEqual(draw(null, 9).map(n => n.seat), at.map(n => n.seat), 'they stay where they are');
  const seen = things.filter(n => !v.shade(n.x, n.y) && (n.x > 480 || n.y > 340));
  const heard = seen.map(n => draw([n.x, n.y], 10).filter(o => o.more).length);
  assert.ok(heard.every(n => n < 2), 'only one thing speaks at a time');
  assert.ok(heard.filter(n => n).length > seen.length * .95, 'the thing at the pointer speaks');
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

test('it can be drawn, on the desk and on a phone', () => {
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
  const layer = halo.layer({ equatorial, galactic, CENTRE }), told = new Set();
  for (const page of [DESK, PHONE]) for (const mouse of [null, [page.cx + 60, page.cy - 40]])
    for (let z = 3.11, time = 0; z < 3.95; z += .02, time += page.short ? .7 : 3) {
      const o = { ...page, z, time, mouse, inc: 52 * RAD, roll: 10 * RAD, rot: -.6 + time * .012 };
      const back = counter(), names = [];
      layer.draw({ back }, { ...o, at: camera(o), px: o.r, scale: o.r / reach(z) }, (key, n) => {
        names.push(n);
        told.add(key);
      });
      look(names, page, `at ${z.toFixed(2)}`);
      assert.ok(back.quads > 700 && back.quads < 2700, `${back.quads} quads at ${z.toFixed(2)}`);
      if (page.short) assert.ok(names.length < 9 && names.every(n => !n.han), 'a phone has room for few names');
    }
  for (const key of ['sand', 'gas', 'globe', 'LMC', 'SMC', 'Leo I', 'NGC 2419', 'AM 1'])
    assert.ok(told.has(key), `${key} is never told`);
});
