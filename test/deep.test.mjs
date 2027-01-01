/* The last three steps of the sky: does everything stand where it stands, is the light as old as it says, do the
   names touch nothing, and can it all be drawn? */
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD, chance } from '../site/js/draw.js';
import { orbit } from '../site/js/orbit.js';
import { CENTRE, STEPS, camera, equatorial, galactic, grown } from '../site/js/universe.js';
import {
  LANIAKEA, ageOf, ages, clusters, crowds, dwarfs, everything, farOf, farthest, groups, join, lengthOf,
  localGroup, times, voids
} from '../site/js/deep.js';

const less = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const long = a => Math.hypot(...a), apart = (a, b) => long(less(a, b)), unit = a => a.map(v => v / long(a));
const cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} should be ${b}`);
const called = (list, name) => list.find(g => g.name === name) || assert.fail(`${name} is missing`);

/* name | right ascension | declination | distance | how far off it may be, in parts of the distance. From the
   articles on Wikipedia, so that a slip of the pen in deep.js shows. Everybody measures a little differently. Hydra
   stands where its redshift of .0126 puts it: the 158 of its article do not fit to the redshift beside them */
const read = row => row.split('|').map((s, i) => i ? +s : s);
const GALAXIES = [                                                    // thousands of light-years
  'LMC|80.9|-69.8|163|.05',
  'SMC|13.2|-72.8|203|.03',
  'Fornax Dwarf|40|-34.45|466|.03',
  'Leo I|152.1|12.3|820|.05',
  "Barnard's Galaxy|296.24|-14.8|1630|.03",
  'IC 1613|16.2|2.12|2380|.03',
  'Leo A|149.86|30.75|2600|.04',
  'WLM|.49|-15.46|3226|.03',
  'Sagittarius Irregular|292.5|-17.68|3390|.07',
  'NGC 3109|150.78|-26.16|4350|.05',
  'Sextans A|152.75|-4.69|4586|.03'
].map(read);
const CLUSTERS = [                                                    // millions of light-years
  'Virgo Cluster|186.75|12.72|53.8|.1',
  'Fornax Cluster|54.6|-35.45|62|.08',
  'Hydra Cluster|159.2|-27.5|176|.06',
  'Norma Cluster|243.9|-60.9|221|.06',
  'Perseus Cluster|49.95|41.5|240|.06',
  'Coma Cluster|194.95|28|321|.06',
  'Hercules Cluster|241.3|17.75|500|.03',
  'Abell 2199|247.15|39.52|420|.05',
  'Ophiuchus Cluster|258.1|-23.4|410|.08',
  'Shapley Supercluster|202|-31.5|652|.06',
  'Leo Cluster|176.1|19.8|330|.1'
].map(read);

// the axes in which the groups and the voids are counted: up is away from the plane in which most of them lie
const UP = galactic(47.37, 6.32), X = galactic(137.37, 0), AXES = [X, cross(UP, X), UP];
const turned = g => AXES.map(axis => dot(equatorial(g.ra, g.dec, g.far), axis));

test('galaxies and clusters stand where they stand', () => {
  assert.deepEqual([dwarfs, crowds, groups].map(list => list.length), [121, 35, 524]);
  for (const list of [dwarfs, crowds, voids]) assert.equal(new Set(list.map(g => g.name)).size, list.length);
  const sound = g => assert.ok(g.ra >= 0 && g.ra < 360 && Math.abs(g.dec) <= 90, g.name);
  for (const g of dwarfs) {
    sound(g);
    assert.ok(g.far > 50 && g.far < 5000 && g.size > 0 && g.M < 0 && g.M > -19, g.name);
  }
  for (const g of crowds) {
    sound(g);
    assert.ok(g.far > 10 && g.far < 700 && g.light >= 1 && g.light <= 9, g.name);
  }
  const all = [...GALAXIES.map(row => [dwarfs, ...row]), ...CLUSTERS.map(row => [crowds, ...row])];
  for (const [list, name, ra, dec, far, by] of all) {
    const g = called(list, name), off = apart(equatorial(g.ra, g.dec, g.far), equatorial(ra, dec, far)) / far;
    assert.ok(off < by, `${name} stands at ${g.ra} ${g.dec} ${g.far} and should stand at ${ra} ${dec} ${far}`);
  }
});

test('the great galaxies lie and turn as they do', () => {
  const { faces } = layer(4), [andromeda, triangulum, milky] = faces, sight = g => unit(g.at);
  const compass = ({ at: [x, y, z] }) => {                            // north and east on the sky, seen from here
    const a = Math.atan2(y, x), d = Math.atan2(z, Math.hypot(x, y));
    return [[-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)], [-Math.sin(a), Math.cos(a), 0]];
  };
  // the farther out on an arm, the farther behind the turn. speed: where the stars at the end of u are going
  const trails = (g, speed, what) => {
    for (const arm of g.arms) {
      const [a, r] = arm[0], [b, q] = arm.at(-1);
      if (q !== r) assert.equal(Math.sign((b - a) * (q - r)), -Math.sign(dot(speed, g.w)), `${g.name}: ${what}`);
    }
  };
  for (const g of [andromeda, triangulum]) {
    const [north, east] = compass(g);
    assert.ok(dot(g.u, north) > 0 && dot(g.u, east) > 0, `${g.name}: u leads to the north-east`);
  }
  trails(milky, galactic(90, 0), 'the Sun flies towards 90 degrees of galactic longitude');
  trails(andromeda, sight(andromeda), 'the north-eastern half of Andromeda moves away from us');
  trails(triangulum, sight(triangulum).map(v => -v), 'the northern half of Triangulum comes nearer');
  const { w } = andromeda, [north, east] = compass(andromeda);        // w leads to its far side
  assert.ok(dot(w, sight(andromeda)) > 0 && dot(w, north) < 0 && dot(w, east) > 0, 'its north-west is near to us');

  // the bar of our own galaxy: its near end lies where the longitudes are small, 28 to 33 degrees off our view
  const ends = [1, -1].map(side => milky.at.map((v, i) => (
    v + side * milky.bar * (milky.u[i] * Math.cos(milky.lean) + milky.w[i] * Math.sin(milky.lean))
  )));
  const end = ends.sort((a, b) => long(a) - long(b))[0];
  const longitude = Math.atan2(dot(end, galactic(90, 0)), dot(end, galactic(0, 0))) / RAD;
  close(longitude, 30, 4, 'the near end of the bar');
  close(Math.acos(dot(unit(less(end, milky.at)), sight(milky).map(v => -v))) / RAD, 30.5, 2.5, 'the bar');
  close(dot(milky.up, galactic(0, 90)), 1, 1e-6, 'north is up');
  close(long(milky.at), 26.7, .3, 'the way to the middle of our galaxy');
});

test('the voids are empty, and we belong to Laniakea', () => {
  const all = [...groups.map(g => [g.x, g.y, g.z]), ...crowds.map(turned)];
  for (const { name, x, y, z, r } of voids) {
    assert.equal(all.filter(p => apart(p, [x, y, z]) < r - 1).length, 0, `there is something in the ${name}`);
  }
  const bootes = called(voids, 'Boötes Void'), hercules = called(voids, 'Hercules Void');
  close(long([bootes.x, bootes.y, bootes.z]), 700, 5, 'the way to the Boötes Void');
  close(bootes.r, 145, 8, 'half as wide as the Boötes Void');
  assert.ok(2 * hercules.r >= called(crowds, 'Perseus Cluster').far, 'it would reach from here to Perseus');

  const inside = p => apart(p, [LANIAKEA.x, LANIAKEA.y, LANIAKEA.z]) < LANIAKEA.r;
  assert.ok(inside([0, 0, 0]), 'we');
  for (const name of ['Virgo', 'Fornax', 'Hydra', 'Centaurus', 'Norma']) {
    assert.ok(inside(turned(called(crowds, `${name} Cluster`))), `${name} belongs to it`);
  }
  for (const name of ['Perseus', 'Coma', 'Hercules']) {
    assert.ok(!inside(turned(called(crowds, `${name} Cluster`))), `${name} does not belong to it`);
  }
});

// a flat universe with H0 = 67.7 and 31 percent matter, walked back in time in small steps: billions of (light) years
const H = 67.7 / 977.792, speed = a => a * H * Math.sqrt(.31 / a ** 3 + .69);
function past(stop) {                                                 // until stop(age, size of space) is true
  let a = 1, way = 0, age = 0;
  for (const dt = 5e-4; !stop(age, a); age += dt) {
    const middle = a - speed(a) * dt / 2;
    way += dt / middle;
    a -= speed(middle) * dt;
  }
  return { age, way };
}

test('the light is as old as it says', () => {
  const far = age => past(t => t >= age - 1e-9).way;
  for (const age of [1, 3, 5, 8, 10, 12]) {
    close(farOf(age) / far(age), 1, .005, `light of ${age} billion years`);
    close(ageOf(farOf(age)), age, 1e-9, 'there and back');
  }
  assert.equal(farOf(0), 0);
  assert.ok(farOf(99) < 46.5, 'nothing comes from behind the edge');
  [66, 235, 530].forEach((age, i) => close(times[i].far / far(age / 1000) / 1000, 1, .005, times[i].words));
  [5, 10].forEach((age, i) => close(ages[i].far, farOf(age), .001, ages[i].words));
  // name, where it stands and its redshift: Naidu et al. 2025, Welch et al. 2022, and Wikipedia
  for (const [name, ra, dec, redshift] of [
    ['MoM-z14', 150.0933, 2.2731, 14.44],
    ['Earendel', 24.3468, -8.4645, 5.926],
    ['TON 618', 187.104, 31.477, 2.219]
  ]) {
    const g = called(farthest, name), { way, age } = past((_, a) => a <= 1 / (1 + redshift));
    close(g.r, way, .15, name);
    close(ageOf(g.r), age, .1, `the light of ${name}`);
    assert.ok(apart(equatorial(g.ra, g.dec), equatorial(ra, dec)) < .001, name);
  }
});

// a pen that only counts, and somebody who draws one step
const COLOURS = { ink: '#f6f3ff', ours: '#7dffb8', gold: '#ffcf74', blue: '#a6c2ff', pink: '#ff86c4', haze: '#b7a4ff', night: '#210410' };
function layer(i) {
  return { 4: localGroup, 5: clusters, 6: everything }[i]({ colours: COLOURS, step: STEPS[i], equatorial, galactic, CENTRE });
}
function counter() {
  const sound = (...numbers) => {
    for (const n of numbers.flat(2)) {
      if (!Number.isFinite(n)) assert.fail('a place that is no number');
      pen.sum = (pen.sum * 31 + n) % 1e9;
    }
  };
  const mixed = c => c.length === 4 && c.every(n => n >= 0) && c[3] <= 1;
  const tint = c => {
    if (typeof c === 'string' ? !/^#[0-9a-f]{6}$/.test(c) : !mixed(c)) assert.fail(`a colour that is none: ${c}`);
  };
  const pen = {
    quads: 0,
    sum: 0,
    letters: [],
    line(P, thick, colour) {
      sound(P, thick);
      tint(colour);
      pen.quads += P.length - 1;
    },
    dot(x, y, r, colour) {
      sound(x, y, r);
      tint(colour);
      if (!(r > 0)) assert.fail('a dot without a size');
      pen.quads++;
    },
    glow(...all) { pen.dot(...all); },
    light(...all) { pen.dot(...all); },
    haze(o, a, b, colour) { pen.dot(o[0], o[1], Math.hypot(...a, ...b), colour); },
    area(P, colour) {
      sound(P);
      tint(colour);
      pen.quads += P.length * 1.5;
    },
    ribbon(P, thick, colour) {
      sound(P, typeof thick === 'function' ? P.map((_, i) => thick(i)) : thick);
      P.forEach((_, i) => tint(typeof colour === 'function' ? colour(i) : colour));
      pen.quads += P.length - 1;
    },
    text(letter, weight, at, right, down, colour, halo) {
      sound(at, right, down);
      tint(colour);
      tint(halo);
      pen.quads += 2;
      if (colour[3] > .1) pen.letters.push([letter, ...at]);
    }
  };
  return pen;
}
const HER = [0, 340, 400, 900], HAIR = 10;                            // where the painted girl sits
const within = (x, y, [left, top, right, bottom]) => x > left && x < right && y > top && y < bottom;
const touch = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
function painter(i) {
  const { draw } = layer(i);
  return (z, { time = 20, w = 1440, h = 900, mouse, short = false } = {}) => {
    const r = short ? Math.min(w * .45, h * .27) : Math.min(h * .44, w * .285), S = grown(i, z);
    const pose = {
      z,
      r,
      cx: w * (short ? .49 : .615),
      cy: h * (short ? .43 : .455),
      inc: 52 * RAD,
      roll: 10 * RAD,
      rot: -.6 + time * .012
    };
    // the words, the scale and the line at the bottom, where they stand on the page
    const avoid = short
      ? [[0, 0, w, h * .256], [w * .943, h * .25, w, h], [0, h * .68, w, h]]
      : [[0, 0, w * .267, h * .371], [w * .838, h * .064, w * .982, h * .67], [0, h - 52, w, h]];
    const at = camera(pose), back = counter(), front = counter(), names = new Map();
    const rest = 1 - Math.min(1, Math.abs(z - i) * 2.2), shade = (x, y) => +(!short && within(x, y, HER));
    const type = short ? 1 : Math.max(1, Math.min(1.6, w / 1440, h / 900));
    const view = { ...pose, at, S, alpha: 1, rest, px: r * S, time, w, h, mouse, short, type, avoid, shade };
    draw(
      { back, front },
      view,
      (key, n) => {
        assert.ok(!names.has(key), `two names with the key ${key}`);
        const [left, y] = n.seat;
        names.set(key, { ...n, box: [left, y - 8 * type, left + lengthOf(n, n.more) * type, y + 8 * type] });
      }
    );
    return {
      at,
      S,
      pose,
      avoid,
      names: [...names.values()],
      keys: [...names.keys()],
      letters: front.letters,
      quads: back.quads + front.quads,
      sum: back.sum + front.sum
    };
  };
}

test('a thread joins only neighbours', () => {
  const any = chance(8), most = 30, work = join(any, Array.from({ length: 90 }, (_, i) => (
    { i, at: [any() * 100, any() * 100, any() * 100] }
  )), most);
  let web;
  for (let step = work.next(); !web; step = work.next()) if (step.done) web = step.value;
  const { knots, threads } = web, far = (a, b) => apart(a.at, b.at);
  const tied = new Set(threads.map(({ ends: [a, b] }) => `${a.i} ${b.i}`));
  for (const a of knots) {
    for (const b of knots.slice(a.i + 1)) {                           // no third place may be nearer to both of them
      const alone = knots.every(c => c === a || c === b || Math.max(far(a, c), far(b, c)) >= far(a, b));
      assert.equal(tied.has(`${a.i} ${b.i}`), alone && far(a, b) < most, `${a.i} and ${b.i}`);
    }
  }
  for (const { ends: [a, b], P } of threads) assert.ok(apart(P[0], a.at) + apart(P.at(-1), b.at) < 1e-9);
});

test('it is known how long a name is on the page', () => {
  // measured in Chrome, without the 7.5 px that are left free behind it
  for (const [n, width] of [
    [{ han: '人马座矮不规则星系', name: 'Sagittarius Irregular' }, 235.3],
    [{ han: '', name: 'Earendel' }, 52.1],
    [{ han: '后发座星系团', name: 'Coma Cluster' }, 162.8],
    [{ han: '哈勃超深空', name: 'Hubble Ultra Deep Field' }, 207.5]
  ])
    close(lengthOf(n), width, 3, n.name);
  const n = { han: '本星系群', name: 'Local Group', strong: true };
  close(lengthOf(n, 'We are here, and fall towards Hydra, 620 km every second'), 514.6, 6, 'what is spoken');
});

test('the names touch nothing', () => {
  const look = (i, { at, names, avoid }, when, w = 1440, h = 900) => {
    const [x, y] = at(i === 4 ? CENTRE : [0, 0, 0]), us = [x - 4, y - 4, x + 4, y + 4];
    const taken = [us, ...avoid, ...w > 720 ? [[0, HER[1] + HAIR, HER[2] - HAIR, h]] : []];
    for (const { name, han, box } of names) {
      const what = `${name || han}, step ${i}, ${when}`;
      assert.ok(box[0] > 3 && box[1] > 3 && box[2] < w - 3 && box[3] < h - 3, `${what}: outside of the window`);
      assert.ok(!taken.some(b => touch(box, b)), `${what}: on a name, on our own place, on the page or on her`);
      taken.push(box);
    }
  };
  // so many names at a time, so few on a phone, those that stay while the step grows small, and those that are there
  // nearly all the time, for now and then one stands where there is no room
  for (const [i, most, few, last, always] of [
    [4, 14, 7, ['Milky Way', 'Andromeda'], []],
    [5, 9, 6, ['Local Group'], ['Coma Cluster', 'Perseus Cluster']],
    [6, 9, 6, ['We are here'], ['The oldest light', 'MoM-z14', 'Earendel']]
  ]) {
    const draw = painter(i), seen = [];
    for (let time = 3; time < 524; time += 13) {
      const picture = draw(i, { time }), { names } = picture;
      look(i, picture, `${time} s`);
      assert.ok(names.length > most / 2 && names.length <= most, `${names.length} names, step ${i}, ${time} s`);
      for (const name of last) called(names, name);
      seen.push(names.map(n => n.name));
    }
    for (const name of always)
      assert.ok(seen.filter(l => l.includes(name)).length > seen.length * .75, `${name} is missing too often`);
    for (let time = 3; time < 524; time += 65)
      look(i, draw(i, { time, w: 2560, h: 1440 }), `large window, ${time} s`, 2560, 1440);

    // in motion: a name that takes another seat glides there
    for (let time = 80; time < 85; time += 1 / 25) look(i, draw(i, { time }), `${time.toFixed(2)} s`);

    // every name that was ever there stays in the page, so on one journey there must not be too many
    const keys = new Set();
    for (let z = i - .44; z < Math.min(6, i + .44); z += .01) for (const key of draw(z).keys) keys.add(key);
    assert.ok(keys.size < 40, `${keys.size} names on one journey, step ${i}`);
    // when the step grows small, the lesser names go first
    for (let z = i; z < Math.min(6, i + .9); z += .02) {
      const { S, names } = draw(z);
      if (S < .4) assert.equal(names.length, 0, `names at ${z}`);
      else if (S < .75) assert.ok(names.every(n => last.includes(n.name)), `lesser names at ${z}`);
    }
    const phone = painter(i);
    for (const [w, h] of [[390, 844], [360, 640]])
      for (const time of [20, 200, 350]) {
        const picture = phone(i, { w, h, time, short: true }), { names } = picture;
        look(i, picture, `phone, ${time} s`, w, h);
        assert.ok(names.length > 2 && names.length <= few, `${names.length} names on a phone, step ${i}`);
        for (const name of { 4: ['Milky Way', 'Andromeda'], 5: ['Local Group', 'Virgo Cluster'], 6: ['We are here'] }[i]) called(names, name);
        for (const n of names) assert.ok(!n.han !== !n.name, 'a phone has only room for one name of each thing');
      }
  }
});

// the three spirals of the step in the middle, and how far a place is from a box
const spirals = {
  'Milky Way': CENTRE,
  Andromeda: equatorial(10.685, 41.269, 2.532e6),
  Triangulum: equatorial(23.462, 30.66, 2.802e6)
};
const gap = ([a, b, c, d], [x, y]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d));

// what is said when the pointer is there, or null. It must stand near the pointer, that of a spiral somewhere round
// its edge, and only one thing may speak
function heard(draw, i, mouse, time) {
  const { at, names, letters } = draw(i, { time, mouse }), said = names.filter(n => n.more);
  if (!said.length) return null;
  assert.equal(said.length, 1, `${said.map(n => n.name).join(' and ')} speak at once, step ${i}`);
  const [n] = said, [left, top, right, bottom] = n.box, [x, y] = mouse, great = spirals[n.name];
  const near = great ? gap(n.box, at(great)) < 130 : Math.abs(top + 8 - y) <= 36 && left < x + 80 && right > x - 80;
  assert.ok(near, `${n.name} speaks far from it`);
  assert.ok(left > 3 && right < 1437 && top > 3 && bottom < 897, `${n.name} speaks outside of the window`);
  for (const o of names) assert.ok(o === n || !touch(n.box, o.box), `${n.name} speaks over ${o.name}`);
  return { ...n, letters };
}

test('on the way no name stands on the ring, or nearer to another spiral than to its own', () => {
  for (const i of [4, 5, 6]) for (const [w, h, short] of [[1440, 900, false], [390, 844, true]]) {
    const draw = painter(i);
    for (let z = i - .42; z < Math.min(6, i + .3); z += .01) {
      if (Math.abs(z - i) < .05) continue;                            // while the step rests the great ones may
      const { at, S, pose, names } = draw(z, { w, h, short }), ring = orbit({ ...pose, r: pose.r * S });
      const line = Array.from({ length: 360 }, (_, k) => ring(k * RAD));
      for (const { name, box: [a, b, c, d] } of names) {
        const inner = [a + 2, b + 2, c - 2, d - 2];
        assert.ok(!line.some(([x, y]) => within(x, y, inner)), `${name} stands on the ring at ${z.toFixed(2)}`);
      }
      const n = i === 4 && names.find(n => n.name === 'Andromeda');
      if (!n) continue;
      const [ours, theirs] = [spirals['Milky Way'], spirals.Andromeda].map(p => gap(n.box, at(p)));
      assert.ok(theirs <= ours, `Andromeda is written at our own galaxy at ${z.toFixed(2)}`);
    }
  }
});

test('the pointer finds the right things', () => {
  const inList = (list, k) => list.map(g => [g.name, equatorial(g.ra, g.dec, (g.far ?? g.r) * k)]);
  const middle = o => X.map((_, i) => (o.x * AXES[0][i] + o.y * AXES[1][i] + o.z * AXES[2][i]) * 1e6);
  const places = {
    4: new Map([...Object.entries(spirals), ...inList(dwarfs, 1e3)]),
    5: new Map([['Local Group', [0, 0, 0]], ...inList(crowds, 1e6), ...voids.map(o => [o.name, middle(o)])]),
    6: new Map([['We are here', [0, 0, 0]], ...inList(farthest, 1e9)])
  };
  const painters = { 4: painter(4), 5: painter(5), 6: painter(6) };
  for (const [i, name, says] of [
    [4, 'Milky Way', /^We are here/],
    [4, 'Andromeda', /110 km/],
    [4, 'Triangulum', /^2.8 million/],
    [4, 'NGC 3109', /^4.2\d* million/],
    [4, 'Leo I', /^842,000 light-years/],
    [4, 'LMC', /^162,000/],
    [5, 'Virgo Cluster', /^54 million/],
    [5, 'Perseus Cluster', /B flat/],
    [5, 'Coma Cluster', /1933/],
    [5, 'Abell 2199', /^4\d\d million/],
    [5, 'Local Group', /Hydra/],
    [5, 'Boötes Void', /^290 million/],
    [6, 'MoM-z14', /farthest/],
    [6, 'Earendel', /morning star/],
    [6, 'TON 618', /^18.3 billion/],
    [6, 'Hubble Ultra Deep Field', /10,000/],
    [6, 'We are here', /^In the middle/]
  ]) {
    const all = [], draw = painters[i];
    for (const time of [20, 110, 200, 300, 390]) {
      const { at, names } = draw(i, { time }), [x, y] = at(places[i].get(name));
      if (x < 420 || x > 1330 || y < 30 || y > 820) continue;
      if (names.some(n => n.name !== name && !gap(n.box, [x, y]))) continue;    // another name lies over it
      const said = heard(draw, i, [x, y], time);
      if (!said) continue;
      // where two lie upon each other the more important one speaks. Then it must be there as well
      if (said.name !== name) {
        const other = places[i].get(said.name);
        if (other) assert.ok(apart(at(other).slice(0, 2), [x, y]) < 60, `${said.name} speaks for ${name}, ${time} s`);
      } else all.push(said.more);
    }
    assert.ok(all.some(text => says.test(text)), `step ${i}, ${name} says: ${all.join(' / ')}`);
  }
  // a great spiral speaks wherever on it the pointer is, and also when that is at its name
  const at4 = ([x, y]) => [[x, y], [x + 5, y - 5], [x - 8, y + 4]];
  for (const name of ['Milky Way', 'Andromeda'])
    for (let time = 3; time < 524; time += 26)
      for (let k = 0; k < 4; k++) {
        const { at, names } = painters[4](4, { time }), [a, b, c, d] = names.find(n => n.name === name).box;
        const mouse = [...at4(at(spirals[name])), [(a + c) / 2, (b + d) / 2]][k];
        assert.ok(heard(painters[4], 4, mouse, time), `at ${name} nothing is said, ${time} s, place ${k}`);
      }
  // the oldest light speaks wherever the pointer is on the edge of the ball, but not behind the scale
  const draw = painters[6], [x, y] = draw(6).at([0, 0, 0]), r = 900 * .44;
  for (const a of [-2, -.7, .7, 1.2]) {
    const said = heard(draw, 6, [x + Math.cos(a) * r, y + Math.sin(a) * r], 20);
    assert.match(said.more, /^13.8 billion years on its way/);
  }
});

test('the circles of light tell what happened here', () => {
  for (const [i, list, k] of [[5, times, 1e6], [6, ages, 1e9]]) {
    const told = new Set();
    for (const time of [20, 60, 260]) {
      const draw = painter(i), { at, letters } = draw(i, { time }), all = letters.map(l => l[0]).join('');
      for (const { far, words, more, asked } of list) {
        if (asked) {                                                  // it only shows while the pointer is on it
          for (let a = .1; a < 6.3; a += .5) {
            const p = X.map((v, j) => (v * Math.cos(a) + AXES[1][j] * Math.sin(a)) * far * k), [x, y] = at(p);
            const said = heard(draw, i, [x, y], time + a);
            if (said?.more === `${words}. ${more}` || said?.more === words) told.add(words);
            else if (i === 6 && said?.more.endsWith(more)) told.add(words);
          }
          continue;
        }
        const n = words.replaceAll(' ', '').length, start = all.indexOf(words.replaceAll(' ', ''));
        if (start < 0) continue;                                      // where it is too crowded there are no words
        for (let j = start + 2; j < start + n; j += 4) {
          const [, x, y] = letters[j], said = heard(draw, i, [x, y], time);
          if (!said || said.name) continue;                           // something else lies there
          assert.ok(more.startsWith(said.more), said.more);
          told.add(words);
          for (const [ch, a, b] of said.letters) assert.ok(!within(a, b, said.box), `${more} lies on its own ${ch}`);
        }
      }
    }
    assert.deepEqual([...told].sort(), list.map(t => t.words).sort());
  }
});

test('where there is nothing, the light tells its age for a while', () => {
  const draw = painter(6), age = /^\d+\.\d billion years/, any = chance(3);
  let place = null;
  for (let n = 0; n < 40 && !place; n++) {
    const mouse = [700 + any() * 480, 180 + any() * 480];
    if (age.test(heard(draw, 6, mouse, 20 + n)?.more)) place = [mouse, 20 + n];
  }
  assert.ok(place, 'it never does');
  const [mouse, time] = place;
  assert.ok(heard(draw, 6, mouse, time + .5), 'it goes on');
  assert.equal(heard(draw, 6, mouse, time + 6), null, 'and then it is silent');
});

test('the last steps can be drawn, and are light enough', () => {
  for (const i of [4, 5, 6]) {
    for (const size of [{}, { w: 2560, h: 1440 }, { w: 390, h: 844, short: true }]) {
      const draw = painter(i);
      for (let z = i - .55; z < Math.min(6.001, i + .95); z += .05)
        for (const time of [0, 80, 210]) {
          const { quads, S } = draw(z, { ...size, time });
          assert.ok(quads < (Math.abs(z - i) < .03 ? 4900 : 5500), `${quads} pieces at ${z}`);
          if (S > .1 && S < 5) assert.ok(quads > 200, `only ${quads} pieces at ${z}`);
        }
    }
    assert.equal(painter(i)(i).sum, painter(i)(i).sum, 'chance is the same every time');
  }
});
