// The nearest stars and the constellations: are they where they really are, and can they be drawn?
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD } from '../site/js/draw.js';
import { constellations } from '../site/js/sky.js';
import { STEPS, camera, equatorial, grown, universe } from '../site/js/universe.js';
import { figures, lanes, nearest, signs, systems } from '../site/js/near.js';

/* The nearest stars once more, from other places than the list in near.js, so that a slip of the pen shows:
     name | Han name | right ascension and declination in degrees | light-years | how bright it looks | planets
   Places, distances and brightness: Reylé and others, "The 10 parsec sample in the Gaia era" (2021). Four double
   stars were hard for Gaia then: Alpha Centauri from Akeson and others (2021), Luyten 726-8, Kruger 60 and Wolf 424
   from Gaia DR4. Planets: NASA Exoplanet Archive without the disputed ones, December 2026. Han names: the Chinese
   Wikipedia */
const STARS = [
  'Alpha Centauri|南门二|219.90 -60.83|4.34|0.01|0',
  'Proxima|比邻星|217.43 -62.68|4.25|11.13|2',
  "Barnard's Star|巴纳德星|269.45 4.69|5.96|9.51|4",
  'Luhman 16||162.33 -53.32|6.50||0',
  'WISE 0855−0714||133.82 -7.25|7.43||0',
  'Wolf 359||164.12 7.01|7.86|13.51|0',
  'Lalande 21185||165.83 35.97|8.30|7.52|2',
  'Sirius|天狼星|101.29 -16.72|8.60|-1.46|0',
  'Luyten 726-8||24.76 -17.95|8.80||0',
  'Ross 154||282.46 -23.84|9.71|10.43|0',
  'Ross 248||355.48 44.18|10.31||0',
  'Epsilon Eridani|天苑四|53.23 -9.46|10.50|3.73|1',
  'Lacaille 9352||346.47 -35.85|10.72|7.34|4',
  'Ross 128||176.93 0.80|11.01|11.15|1',
  'EZ Aquarii||339.64 -15.30|11.11|12.38|0',
  '61 Cygni||316.72 38.75|11.40|5.21|0',
  'Procyon|南河三|114.83 5.22|11.46|0.37|0',
  'Struve 2398||280.69 59.63|11.49||2',
  'Groombridge 34||4.60 44.02|11.62||1',
  'DX Cancri||127.46 26.78|11.68||0',
  'Epsilon Indi|波斯七|330.84 -56.79|11.87|4.69|1',
  'Tau Ceti|天仓五|26.02 -15.94|11.91|3.5|0',
  'GJ 1061||54.00 -44.51|11.98|13.07|3',
  'YZ Ceti||18.13 -17.00|12.12|12.07|3',
  "Luyten's Star|鲁坦星|111.85 5.23|12.35|9.87|2",
  "Teegarden's Star|蒂加登星|43.25 16.88|12.50||3",
  "Kapteyn's Star|卡普坦星|77.92 -45.02|12.83|8.85|0",
  'Lacaille 8760||319.31 -38.87|12.95|6.68|0',
  'SCR 1845−6357||281.27 -63.96|13.06|17.4|0',
  'DENIS J1048−3956||162.06 -39.94|13.19|17.53|0',
  'Kruger 60||337.00 57.70|13.20||0',
  'Ross 614||97.35 -2.81|13.42|11.07|0',
  'UGPS J0722−0540||110.61 -5.68|13.43||0',
  'Wolf 1061||247.58 -12.66|14.05|10.07|3',
  "Van Maanen's Star|范马南星|12.29 5.39|14.07|12.37|0",
  'Gliese 1||1.35 -37.36|14.17|8.56|0',
  'Wolf 424||188.32 9.02|14.25|12.47|0',
  'TZ Arietis||30.05 13.05|14.58|12.3|1',
  'Gliese 687||264.11 68.34|14.84||2',
  'Gliese 674||262.17 -46.90|14.85|9.41|1',
  'LHS 292||162.05 -11.34|14.87|15.78|0'
].map(row => {
  const [name, han, where, ly, looks, planets] = row.split('|'), [ra, dec] = where.split(' ').map(Number);
  return { name, han, ra, dec, ly: +ly, looks: looks && +looks, planets: +planets };
});

/* How much every star of the figures seems to move while we go round the Sun, in thousandths of an arc second, in
   the order of sky.js: 3262 divided by it are light-years. From Hipparcos (van Leeuwen 2007). The list in near.js is
   mostly from Gaia, and the two agree to a quarter */
const HIPPARCOS = {
  Aries: [49.56, 55.6, 19.88, 19.69, 19.22],
  Taurus: [48.94, 24.36, 7.33, 22.24, 20.96, 20.19, 21.69, 6.74, 8.09, 11.21],
  Gemini: [64.12, 96.54, 29.84, 3.86, 14.08, 8.48, 53.94, 2.37, 32.33, 10.16],
  Cancer: [17.32, 24.98, 18, 9.85, 10.75],
  Leo: [41.13, 2.57, 25.07, 11.9, 26.28, 13.22, 55.82, 19.76, 90.91],
  Virgo: [13.06, 85.58, 29.76, 16.44, 44.03, 91.5, 12.29, 44.97, 54.73],
  Libra: [43.03, 17.62, 19.99, 11.31],
  Scorpius: [5.89, 8.19, 6.64, 5.57, 4.68, 6.88, 51.19, 6.51, 24.65, 44.39, 10.86, 1.69, 6.75, 5.71],
  Ophiuchus: [67.13, 36.91, 8.91, 19.06, 39.85, 35.66, 7.48, 18.84],
  Sagittarius: [22.76, 14.32, 36.98, 9.38, 41.72, 13.63, 26.82, 33.67, 6.4],
  Capricornus: [30.82, 9.98, 68.13, 3.87, 8.46, 84.27, 20.77, 20.11],
  Aquarius: [6.07, 6.23, 19.92, 35.5, 19.43, 8.47, 20.31, 15.7, 17.4],
  Pisces: [21.66, 9.33, 7.99, 23.64, 72.92, 31.26, 10.48, 17.94, 10.73, 11.67, 7.31, 21.25],
  Orion: [6.55, 3.78, 12.92, 4.71, 1.65, 4.43, 5.04, 2.97],
  'Canis Major': [379.21, 6.62, 2.03, 8.05, 1.64, 1.18],
  'Canis Minor': [284.56, 20.17],
  Auriga: [76.2, 40.21, 19.7, 6.61, 1.53, 24.36],
  Perseus: [6.44, 36.27, 13.41, 6.32, 5.11, 4.34],
  Andromeda: [33.62, 30.91, 16.52, 8.3],
  Pegasus: [24.46, 16.64, 33.62, 8.33, 4.73, 15.96, 35.34],
  Cassiopeia: [59.58, 14.29, 5.94, 32.81, 7.92],
  'Ursa Major': [26.54, 40.9, 39.21, 40.51, 39.51, 38.01, 31.38],
  'Ursa Minor': [7.54, 18.95, 10.73, 8.84, 24.91, 6.7, 33.63],
  Boötes: [88.83, 16.1, 37.58, 14.48, 26.78, 87.75, 20.37],
  Lyra: [130.23, 3.39, 5.26, 4.43, 20.89],
  Cygnus: [2.31, 1.78, 44.86, 19.77, 7.51, 24.17],
  Aquila: [194.95, 8.26, 73, 64.41, 39.28, 26.37, 11.39]
};
// where a later look has moved a star by more than that, in light-years: Gaia DR4, or the star's own article
const LATER = {
  'Orion 3': 1250,
  'Orion 4': 1250,
  'Orion 5': 1260,
  'Cygnus 0': 2000,
  'Auriga 4': 3300,
  'Taurus 9': 216,
  'Capricornus 3': 624,
  'Perseus 5': 992
};

const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} should be ${b}`);
const apart = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const system = name => systems.find(s => s.name === name);
const figure = name => figures.find(f => f.name === name);

test('the nearest stars are where others have found them', () => {
  assert.deepEqual(systems.slice(1).map(s => s.name), STARS.map(s => s.name), 'a new star needs a line here as well');
  for (const { name, han, ra, dec, ly, looks, planets } of STARS) {
    const s = system(name), M = s.stars.map(q => q.M);
    assert.equal(s.han, han, name);
    assert.equal(s.planets, planets, 'the planets of ' + name);
    close(s.ly / ly, 1, .01, 'how far ' + name + ' is');
    const off = apart(s.p.map(v => v / s.ly), equatorial(ra, dec)) / RAD * 60;
    close(off, 0, 2, 'minutes of arc between the two places of ' + name);
    if (looks === '') continue;
    // some double stars were measured one by one, and some as one star
    const real = looks + 5 - 5 * Math.log10(ly / 3.26156),
      all = -2.5 * Math.log10(M.reduce((n, m) => n + 10 ** (-.4 * m), 0));
    close(Math.min(Math.abs(M[0] - real), Math.abs(all - real)), 0, .25, 'how bright ' + name + ' is');
  }
  assert.equal(systems[0].name, 'Sun');
  assert.equal(system('Sirius').more, 'Sirius: 8.60 light-years, a white star and a white dwarf, the brightest of our nights');
});

test('the lanes are the shortest net', () => {
  // found in another way: always take the shortest lane that joins two groups
  const list = systems.filter(s => !s.part), group = new Map(list.map(s => [s, s]));
  const top = s => group.get(s) === s ? s : top(group.get(s));
  const pairs = list.flatMap((a, i) => list.slice(i + 1).map(b => [apart(a.p, b.p), a, b])).sort((a, b) => a[0]
    - b[0]);
  let least = 0;
  for (const [l, a, b] of pairs) {
    if (top(a) === top(b)) continue;
    group.set(top(a), top(b));
    least += l;
  }
  assert.equal(lanes.length, list.length - 1);
  close(lanes.reduce((n, e) => n + e.l, 0), least, 1e-9, 'all lanes together');
  for (const e of lanes) close(e.b.way - e.a.way, apart(e.a.p, e.b.p), 1e-9, 'the way to ' + e.b.name);
});

test('the stars of the figures are as far away as two satellites say', () => {
  for (const c of constellations) {
    const f = figure(c.name), all = HIPPARCOS[c.name];
    assert.ok(
      f && all?.length === c.stars.length,
      `${c.name} is new in sky.js: near.js and this test need its stars`
    );
    all.forEach((parallax, i) => {
      const { ly } = f.stars[i], later = LATER[`${c.name} ${i}`], name = `star ${i} of ${c.name}`;
      close(ly / (later || 3261.56 / parallax), 1, later ? .05 : .25, 'how far ' + name + ' is');
    });
  }
  const { stars } = figure('Ursa Major');
  for (const s of stars.slice(1, 6)) close(s.ly, 82, 2, s.name + ' travels with its sisters');
  for (const more of [
    'Orion: Bellatrix and Alnitak are about 1,000 light-years apart',
    'Cygnus: Aljanah and Deneb are about 2,000 light-years apart',
    'Ursa Major: Merak and Dubhe are about 40 light-years apart'
  ])
    assert.ok(figures.some(f => f.more === more), more);
});

// ---------- drawing without a screen
const DESK = { w: 1440, h: 900, avoid: [[0, 0, 470, 120]] };
// a phone, as the page really is there: words above and below, the ruler on the right, and she sits high up
const PHONE = {
  w: 390,
  h: 844,
  cy: 363,
  r: 175,
  short: true,
  tell() {},                                                         // the page writes elsewhere what is told
  avoid: [[20, 24, 390, 220], [368, 211, 381, 726], [195, 734, 366, 748], [0, 557, 390, 844]],
  shade: (x, y) => +(x < 174 && y > 450)
};
const COLOURS = { ink: '#f6f3ff', ours: '#7dffb8', gold: '#ffcf74', blue: '#a6c2ff', pink: '#ff86c4', haze: '#b7a4ff', night: '#0a0c2c' };
const OURS = '125,255,184', GOLD = '255,207,116', SUN = '250,237,206';
// how the ring lies on the screen, about as on the page
const pose = (z, { w, h, short, cy = h * .46, r = Math.min(h * .45, w * .29) }, time) => ({
  z,
  cx: w * (short ? .5 : .6),
  cy,
  r,
  inc: 52 * RAD,
  roll: 10 * RAD,
  rot: -.6 + time * .012
});
// a pen that only writes down what it is asked to draw, and counts how much that is
function pen() {
  const log = [], p = { alpha: 1, log, quads: 0 };
  const note = (quads, ...what) => {
    p.quads += quads;
    log.push(what);
  };
  return Object.assign(p, {
    line: (P, wide, colour) => note(P.length - 1, 'line', P, wide, colour),
    ribbon: (P, wide, colour) => note(P.length - 1, 'ribbon', P, wide, colour),
    glow: (x, y, r, colour) => note(1, 'glow', [[x, y]], r, colour),
    light: (x, y, size, colour) => note(1, 'light', [[x, y]], size, colour),
    area: (P, colour) => note(P.length * 1.5, 'area', P, colour),
    dot: (x, y, r, colour) => note(1, 'dot', [[x, y]], r, colour),
    text: (words, weight, at, along, up, colour) => note(2, 'text', [at], words, colour)
  });
}
// one of the two pictures alone: { log, quads, names, at(place), r }
function painter(i, size = DESK, colours = COLOURS) {
  const layer = [, nearest, signs][i]({ colours, step: STEPS[i] });
  return (time, z = i, more = {}) => {
    const o = pose(z, size, time), S = grown(i, z), at = camera(o), back = pen(), front = pen(), names = new Map();
    const rest = 1 - Math.min(1, Math.abs(z - i) * 2.2);
    layer.draw(
      { back, front },
      { ...o, at, S, alpha: 1, rest, px: o.r * S, time, short: false, shade: () => 0, mouse: null, ...size, ...more },
      (key, n) => {
        assert.ok(!names.has(key), 'two names with the key ' + key);
        names.set(key, n);
      }
    );
    return { log: [...back.log, ...front.log], quads: back.quads + front.quads, names, at, r: o.r };
  };
}
// the middle of every sign for a star: dots, and the circles round those with planets
const marks = ({ log }) => {
  const signs = log.filter(([kind, P]) => kind === 'dot' || P.length > 7 && apart(P[0], P.at(-1)) < 25);
  return signs.map(([, P]) => {
    const whole = P.length > 1 && apart(P[0], P.at(-1)) < 1e-6 ? P.slice(1) : P;
    return [0, 1].map(j => whole.reduce((n, p) => n + p[j], 0) / whole.length);
  });
};
const near = (all, [x, y]) => all.reduce((least, q) => Math.min(least, Math.hypot(q[0] - x, q[1] - y)), Infinity);
const inside = ([x, y], { w, h } = DESK) => x > 0 && x < w && y > 0 && y < h;

// where a near star is on the screen
const placeOf = (name, o) => {
  const { ra, dec, ly } = STARS.find(s => s.name === name);
  return o.at(equatorial(ra, dec, ly)).slice(0, 2);
};

test('every near star is drawn where it is', () => {
  const o = painter(1)(20), all = marks(o), sun = o.at([0, 0, 0]);
  for (const { name } of STARS)
    if (name !== 'Proxima') close(near(all, placeOf(name, o)), 0, o.r * .012, `pixels between ${name} and its dot`);
  close(near(all, sun), 0, .01, 'the Sun in the middle');

  // Proxima is pushed aside, but in its own direction
  const [a, b] = ['Alpha Centauri', 'Proxima'].map(name => placeOf(name, o)), l = apart(a, b);
  const away = all.filter(p => {
    const [x, y] = [p[0] - a[0], p[1] - a[1]], [u, w] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return Math.abs(x * w - y * u) < 1 && x * u + y * w > 14 && x * u + y * w < 26;
  });
  assert.ok(away.length, 'Proxima does not stand beside Alpha Centauri');

  // the brighter a star really is, the larger its dot. Round those that have planets there is a circle
  const sizes = ['Sirius', 'Procyon', 'Tau Ceti', 'Lalande 21185', 'Ross 128', 'Wolf 359'].map(name => {
    const p = placeOf(name, o), dots = o.log.filter(([kind, [q]]) => kind === 'dot' && apart(q, p) < 5),
      circle = o.log.some(([kind, P]) => kind === 'line' && P.length > 7 && P.every(q => apart(q, p) < 16));
    assert.equal(circle, STARS.find(s => s.name === name).planets > 0, `${name} and its circle`);
    return Math.max(...dots.map(([, , r]) => r));
  });
  assert.ok(sizes.every((r, i) => !i || r < sizes[i - 1]), 'the dots have the wrong sizes: ' + sizes);

  // once in every turn 61 Cygni passes right before the Sun. The Sun stays on top
  const pass = painter(1)(16), middle = pass.at([0, 0, 0]);
  const pile = pass.log.filter(([kind, [q]]) => kind === 'dot' && apart(q, middle.slice(0, 2)) < 9);
  close(apart(placeOf('61 Cygni', pass), middle.slice(0, 2)), 0, 3, 'pixels between 61 Cygni and the Sun');
  assert.ok(String(pile.at(-1).at(-1)).startsWith(SUN), 'another star hides the Sun');
});

const ourLines = o => o.log.filter(([kind, , , colour]) => kind === 'line' && String(colour).startsWith(OURS));

test('light runs along the lanes, a year in every second', () => {
  const draw = painter(1), way = s => lanes.filter(e => e.b === s).reduce((n, e) => way(e.a) + e.l, 0);
  let seen = 0, all = 0;
  for (const time of [26, 29, 32, 35, 38, 41, 44]) {                 // it sets out from the Sun every 24 seconds
    const o = draw(time), ends = ourLines(o).flatMap(([, P]) => [P[0], P.at(-1)]);
    for (const { a, b, l } of lanes) {
      const t = (time - way(a)) % 24 / l;
      if (t < .3 || t > .9 || b.name === 'Proxima' || a.name === 'Proxima') continue;
      const [p, q] = [a, b].map(s => s.ly ? placeOf(s.name, o) : o.at([0, 0, 0]));
      all++;
      seen += near(ends, [0, 1].map(i => p[i] + (q[i] - p[i]) * t)) < 1;
    }
  }
  // now and then a name or another lane stands before it
  assert.ok(all > 20 && seen > all * .6, `the light is where it should be in ${seen} of ${all} lanes`);
});

test('the pointer lights the lanes of a star in our own colour', () => {
  const lit = (o, a, b) => { // how much of the way between two places has it
    const l = apart(a, b), off = p => Math.abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l;
    return ourLines(o).filter(([, P]) => P.every(p => off(p) < .5)).reduce((n, [, P]) => n + apart(P[0], P.at(-1)), 0)
      / l;
  };
  const rest = painter(1)(20),
    sun = rest.at([0, 0, 0]).slice(0, 2),
    star = placeOf("Barnard's Star", rest),
    held = painter(1)(20, 1, { mouse: star });
  // in the middle of the lane stands a number
  assert.ok(lit(held, sun, star) > .3, 'the lane to the Sun is not lit');
  assert.ok(lit(rest, sun, star) < .15, 'at rest only a light runs in it');
});

test('the globe rests, one figure comes apart, then all of them, and everything comes back', () => {
  const draw = painter(2), stars = figures.flatMap(f => f.stars.map(s => ({ ...s, f })));
  const pictures = [];                                               // two in every second: a very slow machine
  for (let n = 0; n <= 90; n++) pictures.push(draw(100 + n / 2));
  // how many stars are on the globe then, and how many at their real places?
  const after = seconds => {
    const o = pictures[seconds * 2], all = marks(o);
    const count = far => stars.filter(s => {
      const p = o.at(s.d.map(v => v * far(s)));
      return inside(p) && near(all, p) < .5;
    }).length;
    return {
      globe: count(() => 1000),
      real: count(s => s.ly),
      seen: stars.filter(s => inside(o.at(s.d.map(v => v * s.ly)))).length,
      lit: o.log.some(what => String(what.at(-1)).startsWith(GOLD)),
      // how much light there is in all the stars together that belong to no lit figure
      light: o.log.filter(([kind]) => kind === 'dot')
        .map(what => what.at(-1))
        .reduce((n, colour) => n + (String(colour).startsWith(GOLD) || String(colour).startsWith(OURS) ? 0 : colour[3]), 0)
    };
  };
  const all = stars.length, first = after(0), rest = after(6), one = after(12), out = after(24), back = after(45);
  assert.equal(first.globe, all, 'the globe is whole when you arrive');
  assert.ok(rest.globe === all && !rest.lit, 'at first it rests');
  assert.ok(one.lit && one.globe > all * .85, 'one figure is lit, the others stay');
  assert.ok(one.light > rest.light * .5 && one.light < rest.light * .8, `the others step back, but not too far: ${one.light} of ${rest.light}`);
  assert.ok(one.real > rest.real, 'its stars have gone to their places');
  assert.equal(out.real, out.seen, 'all stars are where they really are');
  assert.equal(back.globe, all, 'the globe is whole again');
  assert.ok(back.light > rest.light * .9, 'and as strong as before');

  // the pointer at the Sun sends all of them out, and when the clock stands still they are there at once
  const o = painter(2)(20, 2, { mouse: [864, 414] }), there = marks(o);
  for (const s of stars) {
    const p = o.at(s.d.map(v => v * s.ly));
    if (inside(p)) close(near(there, p), 0, .5, s.name);
  }
});

test('they can be drawn, and are light enough', () => {
  const whole = what => Array.isArray(what) ? what.every(whole) : typeof what === 'string' || Number.isFinite(what);
  for (const i of [1, 2])
    for (const size of [DESK, { ...DESK, w: 1920, h: 1080 }, PHONE])
      for (const mouse of [null, [700, 400], [size.w * .6, size.h * .46]]) {
        const draw = painter(i, size);
        for (let n = 0; n < 16; n++) {
          const { log, quads } = draw(40 + n / 5, i - .3 + n / 12, { mouse });
          assert.ok(whole(log), 'a number is missing');
          assert.ok(quads < 4500, quads + ' pieces are too many');
        }
      }
});

test('the same moment gives the same picture, and nothing large hides the sky behind it', () => {
  const night = { ...COLOURS, night: '#010203' };
  for (const i of [1, 2]) {
    const [a, b] = [painter(i, DESK, night), painter(i, DESK, night)];
    for (let n = 0; n < 20; n++) {
      const [p, q] = [a, b].map(draw => draw(30 + n / 5)), text = o => JSON.stringify([o.log, [...o.names]]);
      assert.ok(text(p) === text(q), 'two pictures of one moment');
      const dark = p.log.filter(what => /^(1,2,3|#010203)/.test(String(what.at(-1))));
      for (const [kind, , wide] of dark) assert.ok(kind !== 'area' && wide < 16, `a ${kind} in the colour of the night, ${wide} wide`);
    }
    // for somebody who wants no motion the clock stands still. When the pointer has gone everything is as it was
    const calm = painter(i), names = o => JSON.stringify([...o.names]), first = names(calm(0));
    assert.notEqual(names(calm(0, i, { mouse: [864, 414] })), first, 'the pointer at the Sun changes nothing');
    assert.equal(names(calm(0)), first, 'the pointer has left something behind');
  }
});

// ---------- the real universe.js, with elements that are only made up
class Element {
  constructor(tag) {
    const has = new Set();
    Object.assign(this, { tag, kids: [], textContent: '', style: {}, has });
    this.classList = { toggle: (name, on) => on ? has.add(name) : has.delete(name) };
  }
  append(...kids) { this.kids.push(...kids); }
  get words() { return this.kids.map(k => k.textContent).join(' ').trim(); }
  get offsetWidth() { // as in sky.css: 5 px behind the Han name, 7.5 px at the end
    const [b, u] = ['b', 'u'].map(tag => this.kids.find(k => k.tag === tag)?.textContent || ''),
      strong = this.has.has('is-strong');
    const size = strong ? 13.4 : 12.5;
    return (b ? b.length * size + 5 : 0) + u.length * size * .6 + 7.5;
  }
}
const QUIET = Object.fromEntries(['line', 'ribbon', 'area', 'dot', 'glow', 'light', 'haze', 'text'].map(what => [what, () => {}]));
function page(size) {
  globalThis.document ||= { createElement: tag => new Element(tag) };
  const box = new Element('div'), sky = universe(box, { colours: COLOURS });
  const usual = { alpha: 1, ms: 0, short: false, shade: () => 0, mouse: null, colours: COLOURS, ...size };
  let told = [];
  if (size.short) usual.tell = (name, words) => { told = [name, ...words].map(words => ({ words, box: [0, 0, 0, 0] })); };
  return (time, z, more = {}) => {
    told = [];
    sky.draw({ ...QUIET }, { ...QUIET }, { ...usual, ...pose(z, size, time), time, ...more });
    return box.kids.filter(e => e.style.visibility !== 'hidden' && e.style.opacity > .5).map(e => {
      const [x, y] = e.style.transform.match(/-?[\d.]+/g).map(Number);
      return { words: e.words, box: [x, y, x + e.offsetWidth - 7.5, y + 16] };
    }).concat(more.mouse ? told : []);
  };
}
const meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

const isSun = ({ words }) => /^(太阳 )?Sun$/.test(words);
test('the names stand in the window, and never on each other', () => {
  for (const [size, least] of [[DESK, 9], [PHONE, 5]])
    for (const i of [1, 2]) {
      const draw = page(size);
      const alone = painter(i, size);
      let sun = 0, total = 0, asked = 0, covered = 0;
      for (let n = 0; n < 80; n++) {
        const o = alone(60 + n / 4), names = draw(60 + n / 4, i), what = `after ${n / 4} seconds of step ${i}: `;
        names.forEach(({ words, box }, j) => {
          const [l, t, r, b] = box;
          assert.ok(l > 0 && t > 0 && r < size.w && b < size.h, what + words + ' leaves the window');
          assert.ok(!size.avoid.some(b => meet(b, box)), what + words + ' stands on the words of the page');
          for (const n of names.slice(j + 1)) assert.ok(!meet(box, n.box), what + words + ' and ' + n.words);
        });
        // on a phone every name is said in one language only
        const long = names.filter(n => size.short && /[一-龥]/.test(n.words)).map(n => n.words);
        assert.equal(long.length, 0, what + 'too long for a phone: ' + long);
        if (i === 1) assert.ok(names.length >= least, what + 'only ' + names.map(n => n.words));
        sun += names.some(isSun);
        asked += o.names.size;
        total += names.length;
        if (i !== 1 || n % 10) continue;
        const dots = marks(o);
        for (const { box: [l, t, r, b] } of names)
          covered += dots.some(([x, y]) => x > l && x < r && y > t + 3 && y < b - 3);
      }
      if (i === 1) assert.equal(sun, 80, 'the Sun always has its name');
      assert.ok(covered < 3, covered + ' names lie on a star');
      // near.js finds the seats. If universe.js leaves names out, the two no longer agree about what is free
      assert.ok(total >= asked * .99, `only ${total} of ${asked} names are shown`);
    }
  // nor do they often stand so close under each other that two of them read like one
  let pairs = 0;
  for (let time = 10; time < 530; time += 10)
    page(DESK)(time, 1).forEach(({ box: [l, t, r, b] }, j, all) => {
      pairs += all.slice(j + 1).filter(n => meet([l, t - 4, r, b + 4], n.box)).length;
    });
  assert.ok(pairs < 6, pairs + ' times in 52 pictures two names stand directly under each other');
});

test('when all stars are out, a thread leads from the Sun to its name', () => {
  const check = (o, names, what) => {
    const [X, Y] = o.at([0, 0, 0]),
      { box } = names.find(isSun) || {},
      thread = ourLines(o).find(([, P]) => P.every(p => Math.abs(p[0] - X) < .1))?.[1];
    assert.ok(box && thread, what + (box ? 'the thread' : 'the name') + ' is missing');
    const [x, y] = thread.at(-1);
    const gap = ([l, t, r, b]) => Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y, y - b, 0));
    assert.ok(Math.abs(y - Y) > o.r * .2 && gap(box) < 14, what + 'the thread leads to nothing');
    const [number] = o.log.find(([kind]) => kind === 'text')[1], line = [X, Math.min(y, Y), X, Math.max(y, Y)];
    for (const { words, box: b } of names) {
      assert.ok(b === box || !meet(line, [b[0], b[1] + 3, b[2], b[3] - 3]), what + 'it runs through ' + words);
      assert.ok(!meet(b, [...number, ...number]), what + words + ' covers the number in the circle');
    }
  };
  // while a figure comes apart close to it the Sun makes room for the numbers there, and keeps its name
  const sky = page(DESK);
  for (let n = 0; n < 30; n++) {
    const names = sky(100 + n / 2, 2).map(n => n.words);
    if (n > 25) assert.ok(names.includes('太阳 Sun'), `no name for the Sun after ${n / 2} seconds: ` + names);
  }

  for (const size of [DESK, PHONE]) {
    // by itself, with a running clock: once where the usual place is taken, once where names come near the number
    for (const start of [512, 141]) {
      const draw = painter(2, size), shown = page(size);
      for (let n = 0; n <= 56; n++) {
        const time = start + n / 2, [o, names] = [draw(time), shown(time, 2)];
        if (n > 42) check(o, names, `${n / 2} seconds after ${start}: `);
      }
    }
    // and at once, with the pointer at the Sun
    for (let time = 20; time < 540; time += 40) {
      const mouse = painter(2, size)(time).at([0, 0, 0]).slice(0, 2);
      check(painter(2, size)(time, 2, { mouse }), page(size)(time, 2, { mouse }), `at ${time} seconds: `);
    }
  }
});

test('under the pointer a name becomes larger, and does not grow over its star', () => {
  let left = 0;
  for (const size of [DESK, PHONE])
    for (let time = 20; time < 540; time += size.short ? 104 : 130) {
      const o = painter(1, size)(time);
      for (const { name, han } of systems.filter(s => s.told && s.ly && !s.part)) {
        const draw = page(size), mouse = placeOf(name, o), [x, y] = mouse, called = [name, han, `${han} ${name}`];
        const box = names => names.find(n => called.includes(n.words))?.box;
        const before = box(draw(time, 1)), after = box(draw(time + .3, 1, { mouse }));
        if (!before) continue;                                       // there was no room for it
        const what = `${name} at ${time}: `;
        assert.ok(after?.[2] - after?.[0] > before[2] - before[0], what + 'its name has not become larger');
        const [l, t, r, b] = after, gap = Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y, y - b, 0));
        assert.ok(gap > 3 && gap < 60, what + `its name is ${gap.toFixed(1)} px away from it`);
        left += r < x;
      }
    }
  assert.ok(left > 20, `only ${left} of the names stand on the left, where it goes wrong most easily`);
});

test('the pointer can be at a name as well, and holds it as long as it rests', () => {
  for (const [i, name, sentence] of [
    [1, '南门二 Alpha Centauri', 'Alpha Centauri: 4.34 light-years, a yellow star and an orange star, 80 years for one turn'],
    [1, 'Lalande 21185', system('Lalande 21185').more],
    [2, '天鹰 Aquila', figure('Aquila').more],
    [2, '太阳 Sun', 'Sun: seen from here the figures are whole']
  ]) {
    const draw = page(DESK), [l, t, r, b] = draw(60, i).find(n => n.words === name).box;
    // at the end of the name that is farther away from its star
    const o = painter(i)(60), [x] = i === 1 ? placeOf(name.replace(/^\P{ASCII}+ /u, ''), o) : [l];
    const mouse = [x < (l + r) / 2 ? r - 4 : l + 4, (t + b) / 2];
    for (let n = 1; n < 100; n++) {
      const all = draw(60 + n / 5, i, { mouse }).map(q => q.words);
      if (n % 9 === 1) assert.ok(all.includes(sentence), `"${sentence}" is missing after ${n / 5} seconds: ` + all);
    }
    const all = draw(80, i, { mouse: [700, 860] }).map(q => q.words);
    assert.ok(!all.includes(sentence), `"${sentence}" is still there when the pointer has gone`);
  }
  // so it can walk along a lit lane, from a star to the name at the other end
  const draw = page(DESK),
    told = [],
    go = mouse => {
      const all = draw(60 + told.length / 5, 1, { mouse });
      told.push(all.map(q => q.words));
      return all;
    };
  go(null);
  const [l, t, r, b] = go(placeOf("Barnard's Star", painter(1)(60))).find(q => q.words === 'Ross 154').box;
  go([(l + r) / 2, (t + b) / 2]);
  assert.ok(told[2].some(w => w.startsWith('Ross 154: 9.71 light-years')), 'it does not get to Ross 154: ' + told[2]);
});

test('the star under the pointer says who it is, and which number is not its own distance', () => {
  // on a phone as well. On her no name may stand
  let hidden = 0;
  for (let time = 20; time < 540; time += 52) {
    const { at } = painter(1, PHONE)(time), all = systems.map(s => ({ ...s, q: at(s.p) }));
    for (const s of all) s.behind = PHONE.shade(s.q[0], s.q[1]) > .25 && s.q[2] < 0;
    for (const { name, han, part, behind, q } of all) {
      const mouse = q.slice(0, 2);
      if (han && !part && !PHONE.shade(...mouse)) {
        const told = page(PHONE)(time, 1, { mouse }).map(n => n.words);
        assert.ok(told.includes(name), `${name} at ${time} has no name on a phone: ` + told);
      }
      // what she hides, the pointer does not find
      if (!behind || all.some(s => !s.behind && Math.hypot(s.q[0] - q[0], s.q[1] - q[1]) < 50)) continue;
      hidden++;
      const words = [...painter(1, PHONE)(time, 1, { mouse }).names.values()].find(n => n.rank === -2);
      assert.equal(words, undefined, `${name} at ${time} is hidden, and gives an answer`);
    }
  }
  assert.ok(hidden > 1, `only ${hidden} stars were hidden`);
  // the length of a lane stands in the lane when there is room, and seldom right above or below the name of the star,
  // where it looks like the distance of that one
  let numbers = 0, close = 0, beyond = 0;
  for (let time = 20; time < 540; time += 52) {
    const { at } = painter(1)(time);
    for (const { name, p } of systems.filter(s => s.told && s.ly)) {
      const mouse = at(p).slice(0, 2);
      const all = page(DESK)(time, 1, { mouse }), own = all.find(n => n.words.endsWith(name))?.box;
      for (const { words, box: [l, t, r, b] } of all)
        close += !!own && /^\d+\.\d ly$/.test(words) && meet([l, t - 13, r, b + 13], own);
      for (const [key, { seat }] of painter(1)(time, 1, { mouse }).names) {
        const lane = lanes.find(e => key.startsWith(`hop ${e.a.name} ${e.b.name}`));
        if (!lane) continue;
        numbers++;
        beyond += apart(seat.slice(0, 2), mouse) > apart(
          at((lane.a.name === name ? lane.b : lane.a).p).slice(0, 2),
          mouse
        );
      }
    }
  }
  assert.ok(numbers > 150 && close < numbers * .13, `${close} of ${numbers} lengths stand close to the name`);
  assert.ok(beyond < numbers * .25, `${beyond} of ${numbers} lengths stand behind the far end of their lane`);
});

test('the pointer brings more words', () => {
  const star = 'Gliese 687', words = page(DESK)(20, 1, { mouse: placeOf(star, painter(1)(20)) }).map(n => n.words);
  for (const w of [star, system(star).more]) assert.ok(words.includes(w), `"${w}" is missing: ` + words);
  assert.ok(!page(DESK)(20, 1).some(n => n.words.startsWith('Gliese')), 'at rest it has no name');

  const { best, more, han, name } = figure('Cygnus'),
    [X, Y] = painter(2)(20).at(best.d.map(v => v * 1000)),
    said = page(DESK)(20, 2, { mouse: [X, Y] }).map(n => n.words);
  for (const w of [`${han} ${name}`, more]) assert.ok(said.includes(w), `"${w}" is missing: ` + said);

  // on a phone there is little room, but there is some, beside her
  for (const [i, p, ...told] of [
    [1, system('Sirius').p, 'Sirius', '8.60 ly, a white star'],
    [1, system("Barnard's Star").p, "Barnard's Star", '5.96 ly, 4 planets'],
    [2, best.d.map(v => v * 1000), 'Cygnus', '2,000 ly from end to end'],
    [2, [0, 0, 0], 'Sun', 'From here they are whole']
  ])
    for (const time of [20, 60, 540]) {
      const where = painter(i, PHONE), draw = page(PHONE);
      let all = draw(time, i);                                       // the pointer comes later, and stays for a while
      for (let t = time + .2; t < time + 5; t += .2)
        all = draw(t, i, { mouse: where(t).at(p).slice(0, 2) }).map(n => n.words);
      for (const w of told) assert.ok(all.includes(w), `"${w}" is missing on a phone at ${time}: ` + all);
    }

  // a lit lane tells how long it is, and the star at its other end has its name, on a phone as well
  for (const [size, star, ends] of [
    [DESK, 'Ross 154', ["巴纳德星 Barnard's Star", 'Wolf 1061', 'Lacaille 8760', '5.5 ly', '7.4 ly', '8.2 ly']],
    [DESK, 'Sirius', ['南河三 Procyon', 'WISE 0855−0714', '4.7 ly', '5.3 ly']],
    [PHONE, 'Sirius', ['Procyon', 'WISE 0855−0714']]
  ]) {
    const all = page(size)(60, 1, { mouse: placeOf(star, painter(1, size)(60)) }).map(n => n.words);
    for (const w of ends) assert.ok(all.includes(w), `the pointer is at ${star}, and "${w}" is missing: ` + all);
  }

  // what stays only for a moment pushes nobody away who could stand elsewhere, and still be nearest to its own star
  const later = painter(2)(60).at(best.d.map(v => v * 1000)).slice(0, 2);
  assert.ok(page(DESK)(60, 2, { mouse: later }).some(n => n.words === '太阳 Sun'), 'the Sun has lost its name');
  const others = page(DESK)(500, 1, { mouse: placeOf('Epsilon Eridani', painter(1)(500)) }).map(n => n.words);
  for (const w of ['天狼星 Sirius', '南门二 Alpha Centauri', '61 Cygni', '卡普坦星 Kapteyn\'s Star'])
    assert.ok(others.includes(w), `"${w}" had to go: ` + others);
  let stood = 0, gone = 0;
  for (const time of [60, 180, 300, 420, 500]) {
    const before = page(DESK)(time, 1).map(n => n.words), o = painter(1)(time);
    for (const { name } of systems.filter(s => s.told && s.ly && !s.part)) {
      const after = page(DESK)(time, 1, { mouse: placeOf(name, o) }).map(n => n.words);
      stood += before.length;
      gone += before.filter(w => !after.some(a => a === w || w.endsWith(a) && a.length > 3)).length;
    }
  }
  assert.ok(gone < stood * .03, `${gone} of ${stood} names had to go`);
});
