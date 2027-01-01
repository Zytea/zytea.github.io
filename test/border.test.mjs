/* The first two ways of the sky: does everything stand where it stands on that day, is the bubble as large as the two
   Voyagers have found it, do the words say the right numbers, and can it all be drawn? */
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD } from '../site/js/draw.js';
import { CENTRE, camera, equatorial, galactic, reach } from '../site/js/universe.js';
import { figures } from '../site/js/near.js';
import { lengthOf } from '../site/js/deep.js';
import { border, edge, neighbours } from '../site/js/border.js';

const AU = 1 / 63241.077;                                             // in light-years
const day = (year, month, date) => Date.UTC(year, month - 1, date);
const long = a => Math.hypot(...a), times = (a, k) => a.map(v => v * k);
const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} should be ${b}`);
const read = row => row.split('|').map((s, i) => i ? +s : s);

/* name | x | y | z on 31 December 2036, in AU from the Sun along the axes of the Earth's equator. From JPL Horizons
   (ssd.jpl.nasa.gov/horizons). border.js works them out from an orbit, or from a place and a speed */
const OUT_THERE = [
  'Voyager 1|-36.61|-200.3|44.19',
  'Voyager 2|48.98|-69.83|-154.66',
  'Pioneer 10|26.73|147.97|73.63',
  'Pioneer 11|37.8|-134.84|-22',
  'New Horizons|32.22|-82.91|-32.3',
  'Pluto|29.03|-19.89|-14.95',
  'Eris|83.08|44.71|4.46',
  'Haumea|-30.75|-36.62|8.7',
  'Makemake|-44.46|-24.95|13.66',
  'Gonggong|85.43|-31.69|-12.17',
  'Quaoar|17.87|-37.03|-9.9',
  'Sedna|29.28|73.57|14.27',
  '2012 VP113|39.37|76.61|13.55',
  'Leleākūhonua|65.52|18.17|23.54',
  '2017 OF201|69.85|47.74|49.38',
  "Halley's Comet|-16.34|27.87|2.41",
  'Hale-Bopp|5.74|-4.37|-61.74',
  'NEOWISE|-24.4|-15.95|-20.73',
  'Donati|-97.35|11.11|-119.22'
].map(read);
/* name | right ascension | declination | light-years | how far off it may be, in parts of the distance. From the
   articles on Wikipedia. The far ones are not known better than that. The two groups at the end: the middle of the
   five stars that border.js names for each */
const NEXT_DOOR = [
  'Vega|279.23|38.78|25|.02',
  'Fomalhaut|344.41|-29.62|25|.02',
  'Arcturus|213.92|19.18|37|.02',
  'Capella|79.17|46|43|.02',
  'Aldebaran|68.98|16.51|66|.03',
  'Spica|201.3|-11.16|250|.02',
  'Canopus|95.99|-52.7|310|.02',
  'Polaris|37.95|89.26|447|.02',
  'Betelgeuse|88.79|7.41|548|.02',
  'Antares|247.35|-26.43|550|.02',
  'TRAPPIST-1|346.63|-5.04|40.7|.02',
  '51 Pegasi|344.37|20.77|50.6|.02',
  'TOI-700|97.1|-65.58|101.6|.02',
  'K2-18|172.56|7.59|124|.02',
  'Hyades|66.73|15.87|153|.03',
  'Coma Star Cluster|185.6|25.85|280|.03',
  'Pleiades|56.85|24.12|444|.03',
  'Alpha Persei Cluster|51.5|49.1|570|.03',
  'Praesepe|130.1|19.68|610|.03',
  'Ursa Major Group|184.7|56.2|81|.02',
  'Scorpius-Centaurus|224.9|-44.9|332|.05'
].map(read);

const COLOURS = { ink: '#f6f3ff', ours: '#7dffb8', gold: '#ffcf74', blue: '#a6c2ff', pink: '#ff86c4', haze: '#b7a4ff', night: '#070a3a' };
const NOW = day(2026, 12, 29), LAST = day(2036, 12, 31);
// a pen that only counts and remembers its dots
function pen() {
  const sound = (...all) => {
    for (const n of all.flat(2)) {
      if (!Number.isFinite(n)) assert.fail('a place that is no number');
      p.sum = (p.sum * 31 + n) % 1e9;
    }
  };
  const tint = c => {
    const right = typeof c === 'string' ? /^#[0-9a-f]{6}$/.test(c) : c.every(n => n >= 0) && !(c[3] > 1);
    if (!right) assert.fail(`a colour that is none: ${c}`);
  };
  const of = (value, i) => typeof value === 'function' ? value(i) : value;
  const p = {
    alpha: 1,
    quads: 0,
    sum: 0,
    dots: [],
    line(P, thick, colour) { p.ribbon(P, thick, colour); },
    ribbon(P, thick, colour) {
      sound(P);
      P.forEach((_, i) => {
        sound(of(thick, i));
        tint(of(colour, i));
      });
      p.quads += P.length - 1;
    },
    glow(x, y, r, colour) {
      sound(x, y, r);
      tint(colour);
      if (!(r > 0)) assert.fail('a dot without a size');
      p.quads++;
    },
    dot(x, y, r, colour) {
      p.glow(x, y, r, colour);
      p.dots.push({ x, y, r, colour });
    },
    light(x, y, size, colour) {
      p.glow(x, y, size, colour);
      p.dots.push({ x, y, r: size / 16, colour });
    }
  };
  return p;
}
// somebody who draws one of the two ways
function painter(way) {
  const layer = way.layer({ colours: COLOURS, equatorial, galactic, CENTRE });
  return ({ z, rot = .4, ms = NOW, time = 20, mouse = null, short = false }) => {
    const [w, h] = short ? [390, 844] : [1440, 900], r = short ? w * .45 : h * .44;
    const [cx, cy] = short ? [w * .49, h * .43] : [w * .615, h * .455];
    const pose = { z, rot, r, cx, cy, inc: 52 * RAD, roll: 10 * RAD }, at = camera(pose);
    const back = pen(), front = pen(), names = new Map();
    const view = {
      ...pose,
      ...{ at, w, h, mouse, short, time, ms, colours: COLOURS, S: 1, alpha: 1, rest: 1, px: r, scale: r / reach(z) },
      avoid: short ? [[0, 0, w, h * .13], [0, h * .8, w, h]] : [[0, 0, w * .27, h * .34], [w * .945, 0, w, h]],
      shade: (x, y) => +(!short && x < 380 && y > 340)
    };
    layer.draw({ back, front, at: depth => depth > 0 ? front : back }, view, (key, n) => {
      assert.ok(!names.has(key), `two names with the key ${key} at ${z}`);
      assert.ok(n.name && [n.x, n.y, n.rank].every(Number.isFinite), `${key} has no place`);
      assert.ok(!/undefined|NaN|\s\s|\n| [.,]/.test(`${n.name} ${n.more}`), `${key} says: ${n.more}`);
      names.set(key, n);
    });
    assert.equal(back.alpha + front.alpha, 2, 'the pens are given back as they were');
    return {
      at,
      names: [...names.values()],
      dots: [...back.dots, ...front.dots],
      quads: back.quads + front.quads,
      sum: back.sum + front.sum,
      scale: view.scale
    };
  };
}
const zoom = far => {                                                // where does the ring hold so many light-years?
  let z = 0;
  while (reach(z) < far) z += .002;
  return z;
};
/* Points at a place that was looked up elsewhere, from two sides, so that all three of its numbers count. What
   answers there, and how far beside it does it stand, in parts of its distance? */
function meet(draw, name, place, ms, hint = '') {
  const far = long(place), z = zoom(far * 1.5);
  return [.4, 2].map(rot => {
    const { at, scale } = draw({ z, rot, ms }), [x, y] = at(place);
    const { names, dots } = draw({ z, rot, ms, mouse: [x, y] });
    const n = names.find(n => n.name === name) ?? assert.fail(`${name} is not there. ${hint}`);
    const dot = dots.filter(d => Math.hypot(d.x - n.x, d.y - n.y) < .01).sort((a, b) => b.r - a.r)[0];
    return { ...n, off: Math.hypot(n.x - x, n.y - y) / scale / far, dot };
  });
}

test('worlds, comets and spacecraft stand where they will be in ten years', () => {
  const draw = painter(border);
  for (const [name, ...place] of OUT_THERE) {
    for (const { off } of meet(draw, name, times(place, AU), LAST)) close(off, 0, .004, name);
  }
});

test('stars, clusters and far worlds stand where they stand', () => {
  const draw = painter(neighbours), met = {};
  for (const [name, ra, dec, ly, by] of NEXT_DOOR) {
    const both = met[name] = meet(draw, name, equatorial(ra, dec, ly), NOW);
    for (const { off } of both) close(off, 0, by, name);
  }
  // the class and the motion of a star stand in another list than its place. If they got mixed up, the colours would:
  // hot stars are blue, and cool ones are not
  const blue = name => met[name][0].dot.colour[2] - met[name][0].dot.colour[0];
  for (const name of ['Betelgeuse', 'Antares', 'Aldebaran', 'Arcturus']) assert.ok(blue(name) < 0, `${name} is not hot`);
  for (const name of ['Vega', 'Spica', 'Fomalhaut']) assert.ok(blue(name) > 30, `${name} is hot`);
});

test('every figure of near.js has the motions of its stars in border.js', () => {
  const draw = painter(neighbours);
  for (const { name: figure, stars } of figures) {
    // one star of each is enough to know: the nearest one that this way draws
    const s = stars.filter(s => s.name && s.ly > 15).reduce((a, b) => b.ly < a.ly ? b : a);
    if (s.ly > 300) continue;
    const hint = `MOVES in border.js wants one entry for each star of ${figure}, in the same order`;
    for (const { off } of meet(draw, s.name, times(s.d, s.ly), NOW, hint)) close(off, 0, .001, s.name);
  }
});

test('the first bubble is about as large as the two Voyagers have found it', () => {
  // how far out they were when they left it, and in which direction: longitude and latitude, from JPL Horizons
  const on = (lon, lat) => equatorial(lon, lat), nose = on(255.7, 5.1);
  for (const [name, far, lon, lat] of [['Voyager 1', 121.6, 254.9, 34.9], ['Voyager 2', 119, 290.1, -36.5]]) {
    const angle = Math.acos(on(lon, lat).reduce((sum, v, i) => sum + v * nose[i], 0)) / RAD;
    close(edge(angle), far, 8, name);
  }
  for (let a = 5; a < 170; a += 5) assert.ok(edge(a) > edge(a - 5), 'it is nearest at the nose and open at the tail');
});

test('the words say the right numbers', () => {
  const first = painter(border), second = painter(neighbours);
  // in the middle of November 2026 light began to need more than a day for the way to Voyager 1
  const hours = ms => {
    const [{ more }] = meet(first, 'Voyager 1', times([-32.3, -165.8, 36.6], AU), ms);
    const [, h, min] = more.match(/(\d+) h (\d+) min/);
    return +h + min / 60;
  };
  close(hours(day(2026, 11, 16)), 24, .05, 'a day of light');
  assert.ok(hours(day(2026, 10, 25)) < 24 && hours(day(2026, 12, 5)) > 24, 'it goes away from us');

  const radio = ms => second({ z: 1.6, ms }).names.find(n => n.name.startsWith('Our radio has got this far')).name;
  assert.match(radio(NOW), /: 120 light-years$/);
  assert.match(radio(day(2030, 6, 1)), /: 123 light-years$/);
  // stars at 36 and at 392 light-years
  const [denebola] = meet(second, 'Denebola', equatorial(177.26, 14.57, 36), NOW);
  assert.match(denebola.more, /in 1990, and it hears our radio of 1990$/);
  const [hadar] = meet(second, 'Hadar', equatorial(210.96, -60.37, 392), NOW);
  assert.match(hadar.more, /in 1634$/);

  // 17 km a second are 3.5 AU a year. Seen from the side it is where it is, otherwise it looks nearer
  const ways = [0, 1, 2, 3, 4, 5].map(rot => {
    const { names, scale, at } = first({ z: .55, rot }), [x, y] = at([0, 0, 0]);
    const then = names.find(n => n.name === 'Voyager 1 in 1,000 years');
    return then ? Math.hypot(then.x - x, then.y - y) / scale / AU : 0;
  });
  close(Math.max(...ways), 3650, 150, 'Voyager 1 in 1,000 years');
});

test('no spacecraft has its name next to the star of another one', () => {
  const draw = painter(border), craft = OUT_THERE.slice(0, 5);
  let seen = 0;
  for (const short of [true, false]) for (const rot of [0, 1, 2, 3, 4, 5]) for (let z = .08; z < .4; z += .01) {
    const { at, names } = draw({ z, rot, ms: LAST, short });
    for (const [name] of craft) {
      const n = names.find(n => n.name === name);
      if (!n) continue;
      const [x, y, part] = n.seat, l = lengthOf(n), left = x - l * part;
      seen++;
      for (const [other, ...place] of craft) {
        const [X, Y] = at(times(place, AU)), far = Math.hypot(Math.max(left - X, 0, X - left - l), Y - y);
        assert.ok(other === name || far > 13, `${name} stands next to ${other} at ${z.toFixed(2)}`);
      }
    }
  }
  assert.ok(seen > 400, `only ${seen} names`);
});

test('there is something to see at every moment, and not too much of it', () => {
  for (const [way, from, to, most, few] of [[border, .04, .92, 10, 4], [neighbours, 1.08, 1.9, 13, 5]]) {
    const draw = painter(way), again = painter(way);
    for (let z = from, i = 0; z < to; z += .02, i++) {
      const rot = i * 1.3, time = i * 7.7, desk = draw({ z, rot, time }), phone = draw({ z, rot, time, short: true });
      const when = `at ${z.toFixed(2)}`;
      for (const { quads } of [desk, phone]) assert.ok(quads > 100 && quads < 2800, `${quads} quads ${when}`);
      assert.ok(desk.names.length <= most && phone.names.length <= few, `too many names ${when}`);
      assert.ok(phone.names.every(n => !n.han), 'a phone has only room for one name of each thing');
      assert.equal(again({ z, rot, time }).sum, desk.sum, 'the same picture every time');
    }
  }
  assert.equal(painter(border)({ z: 0 }).quads, 0, 'the planets have the first step for themselves');
});
