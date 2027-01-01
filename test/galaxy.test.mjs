// The Milky Way: do its arms follow the paper, does everything stand where it really is, can every name be read, and
// is the picture light enough to draw?
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD } from '../site/js/draw.js';
import { CENTRE, STEPS, camera, equatorial, galactic, grown, universe } from '../site/js/universe.js';
import { arms, globulars, milkyWay, nurseries, places } from '../site/js/galaxy.js';

// ---------- the same places as others have them
/* galaxy.js keeps longitudes, latitudes and light-years. Here are the numbers of the catalogues, so that a slip of
   the pen shows. The nurseries: right ascension and declination in degrees, parallax in thousandths of an arc second;
   ... (Reid et al. 2019, ApJ 885, 131, table 1) */
const NURSERIES = `
  197.8 -62.8 .25; 253.0 -46.1 .48; 260.0 -39.0 .296; 260.2 -35.8 .752; 266.4 -29.4 .375; 266.8 -28.8 .342;
  270.1 -24.1 .334; 270.5 -23.2 .288; 270.6 -22.5 .049; 271.6 -20.5 .194; 272.3 -20.1 .343; 272.2 -19.9 .117;
  272.6 -19.9 .202; 272.6 -19.4 .246; 274.1 -19.7 .8; 273.5 -18.9 .297; 273.0 -18.5 .106; 273.5 -18.0 .416;
  273.6 -17.9 .343; 273.0 -17.5 .404; 273.6 -17.9 .408; 273.7 -17.9 .396; 273.9 -17.1 .264; 273.6 -16.8 .254;
  274.7 -16.8 .893; 274.8 -16.5 .546; 275.1 -16.2 .499; 275.2 -15.6 .22; 275.3 -14.5 .279; 275.6 -13.5 .669;
  274.5 -12.1 .5; 276.3 -12.5 .297; 276.6 -12.1 .352; 278.7 -9.0 .205; 278.7 -8.8 .239; 278.3 -8.4 .208; 278.7 -8.5 .17;
  278.7 -8.3 .313; 278.8 -8.3 .161; 279.3 -7.5 .242; 279.1 -7.2 .15; 279.1 -7.1 .176; 280.7 -4.3 .158; 281.1 -4.3 .221;
  280.7 -4.0 .231; 281.2 -3.8 .2; 280.9 -3.6 .201; 281.5 -2.8 .221; 281.5 -2.7 .207; 281.4 -2.6 .156; 281.8 -2.5 .212;
  281.8 -2.5 .284; 281.9 -2.3 .253; 281.9 -2.0 .153; 281.9 -2.0 .326; 281.9 -1.9 .321; 282.1 -1.8 .294; 282.2 -1.6 .076;
  282.1 -1.4 .21; 281.9 -1.2 .267; 282.2 -1.2 .183; 282.4 -.8 .198; 282.8 -.2 .126; 283.0 .1 .134; 283.4 .5 .131;
  283.3 1.4 .34; 284.9 1.0 .381; 283.5 2.0 .43; 284.6 1.7 .456; 285.4 1.2 .412; 284.3 2.5 .113; 283.6 4.7 .532;
  285.4 4.5 .242; 286.4 6.4 .297; 285.7 7.0 .078; 286.8 7.2 .125; 286.8 7.3 .113; 286.9 8.2 .071; 287.9 8.8 .13;
  287.6 9.1 .09; 288.0 9.6 .166; 288.6 9.4 .134; 288.3 10.8 .129; 288.6 11.2 .119; 288.5 11.2 .144; 289.1 11.3 .137;
  290.1 13.9 .093; 290.6 14.1 .178; 291.3 13.8 .164; 290.7 14.3 .197; 290.2 14.6 .113; 290.1 14.8 .241; 290.9 14.5 .185;
  290.9 14.7 .218; 290.9 17.5 .165; 293.0 18.7 .231; 294.7 23.1 .299; 295.9 23.3 .535; 295.8 23.7 .463; 295.2 24.1 .242;
  296.5 24.3 .121; 302.5 31.5 .406; 300.2 33.5 .156; 301.9 34.0 .213; 303.2 33.5 .277; 306.3 34.8 .629; 304.1 37.6 .108;
  305.4 37.4 .285; 305.4 37.4 .261; 306.9 37.4 .77; 303.6 41.2 .645; 307.4 40.2 .3; 307.7 41.0 .737; 307.6 41.3 .62;
  309.3 41.6 .687; 309.8 42.4 .666; 309.7 42.6 .772; 315.6 50.1 1.483; 317.3 50.0 .171; 317.3 52.4 .613;
  325.0 50.2 .221; 324.9 51.3 .206; 323.1 55.9 .133; 334.0 52.4 .289; 325.8 66.1 1.129; 335.4 63.9 1.288;
  337.2 64.2 1.092; 342.4 59.9 .227; 345.6 57.0 .309; 343.2 60.0 .405; 344.1 62.0 1.228; 349.0 59.9 .28;
  348.4 61.5 .378; 9.2 63.5 1.077; 11.2 55.8 .46; 13.1 56.6 .355; 13.1 56.6 .421; 36.8 61.9 .512; 40.9 63.0 .167;
  75.4 47.1 .244; 79.3 39.4 .187; 80.1 36.6 .532; 84.8 35.8 .594; 82.7 33.8 .467; 84.5 32.0 1.038; 85.1 23.8 .629;
  92.2 21.6 .476; 89.6 16.5 .66; 93.2 18.0 .601; 93.7 13.8 .242; 83.8 -5.4 2.421; 103.2 1.7 .239; 91.9 -6.4 1.148;
  110.8 -14.7 .218; 113.0 -17.0 .596; 116.1 -20.1 .326; 116.2 -24.1 .187`;
// the globular clusters: right ascension, declination, kiloparsecs; ... (the catalogue of Baumgardt and Vasiliev)
const CLUSTERS = `
  13.2 -26.6 8.99; 15.8 -70.8 8.83; 78.5 -40.0 11.95; 102.2 -36.0 9.83; 138.0 -64.9 10.06; 140.2 -77.3 7.88;
  154.4 -46.4 4.74; 186.4 -72.7 5.71; 189.9 -26.7 10.4; 193.5 -67.2 4.81; 194.9 -70.9 6.48; 205.5 28.4 10.18;
  206.6 -51.4 11.1; 211.4 28.5 16.12; 225.1 -82.2 18.89; 229.4 -21.0 12.55; 229.6 2.1 7.48; 232.0 -50.7 8.27;
  233.9 -50.7 9.64; 236.5 -37.8 10.54; 242.6 -53.7 7.43; 242.8 -55.3 7.9; 244.3 -23.0 10.34; 246.5 -72.2 14.45;
  246.8 -26.0 8.15; 246.9 -38.8 10.04; 247.2 -35.3 7.64; 248.1 -13.1 5.63; 249.9 -28.4 7.39; 251.8 -1.9 5.11;
  253.0 -47.1 9.08; 253.4 -22.2 11.94; 254.3 -4.1 5.07; 254.9 -37.1 7.24; 255.3 -30.1 6.03; 255.7 -26.3 8.34;
  256.1 -24.8 14.21; 256.3 -35.5 11.47; 256.3 -22.7 7.93; 256.4 -47.3 8; 257.5 -26.6 9.19; 257.9 -24.8 15.84;
  258.6 -29.5 6.15; 259.2 -28.1 11.15; 259.3 43.1 8.5; 259.5 -23.8 7.53; 259.8 -18.5 8.3; 260.3 -19.6 8.01;
  260.9 -17.8 15.66; 261.0 -26.4 8.65; 261.4 -48.4 5.54; 261.9 -30.8 7.75; 261.9 -5.1 3.44; 262.7 -31.6 7.59;
  262.8 -30.0 7; 262.8 -39.8 11.09; 263.0 -67.0 7.65; 263.4 -33.4 8.06; 263.6 -39.1 9.61; 263.9 -30.5 5.67;
  264.0 -38.6 6.99; 264.1 -44.7 11.17; 264.4 -3.2 9.14; 264.7 -23.9 7.44; 265.2 -53.7 2.48; 265.9 -26.2 7.05;
  266.2 3.2 20.71; 266.9 -33.1 9.88; 267.0 -24.8 6.62; 267.2 -20.4 8.25; 267.2 -24.2 4.91; 267.6 -37.1 12.73;
  267.7 -31.3 7.27; 267.7 -34.6 10.07; 268.6 -24.1 15.58; 268.7 -24.0 8.08; 269.7 -32.0 8.27; 269.8 -44.3 9.64;
  270.4 -26.8 5.77; 270.5 -27.8 8.76; 270.5 -9.0 9.23; 270.7 -26.1 10.21; 270.9 -30.0 7.29; 271.0 -0.3 6.36;
  271.2 -30.1 7.83; 271.2 -7.6 8.16; 271.5 -27.8 5.91; 271.7 -20.0 6.8; 271.8 -25.0 2.58; 272.0 -43.7 7.61;
  272.1 -19.8 3.37; 272.3 -46.4 20.95; 272.3 -25.9 5.33; 272.4 -20.8 5.5; 272.6 -31.8 7.79; 272.7 -7.2 4.55;
  273.1 -22.7 5.17; 273.4 -31.8 10.53; 273.5 -28.6 6.12; 274.7 -52.2 13.61; 275.9 -30.4 8.02; 276.1 -24.9 5.37;
  277.7 -25.5 9.78; 277.8 -32.3 8.9; 278.0 -23.5 8.05; 278.9 -33.0 9.46; 280.4 -19.8 11.32; 280.8 -32.3 9.36;
  281.4 -5.2 15.85; 283.3 -8.7 7.38; 283.8 -22.7 7.52; 284.9 -36.6 8.27; 286.3 1.9 7.59; 287.7 -60.0 4.12;
  287.8 1.0 8.41; 289.1 30.2 10.43; 289.4 -34.7 24.28; 289.5 18.6 8.94; 295.0 -31.0 5.35; 296.3 -8.0 14.02;
  298.4 18.8 4; 301.5 -21.9 20.52; 308.5 7.4 15.72; 313.4 -12.5 16.66; 322.5 12.2 10.71; 323.4 -0.8 11.69;
  325.1 -23.2 8.46; 326.7 -21.3 18.49`;
// the places with a name: right ascension and declination (SIMBAD), light-years (see the list in galaxy.js)
const PLACES = {
  'Orion Nebula': [83.82, -5.388, 1270],
  'Carina Nebula': [161.259, -59.7, 7700],
  'Eagle Nebula': [274.688, -13.792, 5700],
  'Double Cluster': [35.162, 57.142, 7500],
  'Westerlund 1': [251.76, -45.852, 12300],
  'NGC 3603': [168.741, -61.242, 22500],
  W49: [287.555, 9.103, 36200],
  'Far star nursery': [270.555, -22.472, 66500],
  'Crab Nebula': [83.632, 22.017, 6500],
  'Supernova of 1006': [225.592, -42.097, 7200],
  "Tycho's Supernova": [6.34, 64.141, 9000],
  "Kepler's Supernova": [262.669, -21.487, 16600],
  'Cassiopeia A': [350.858, 58.811, 11000],
  'V838 Monocerotis': [106.02, -3.847, 19200],
  'Cygnus X-1': [299.59, 35.202, 7200],
  'SS 433': [287.957, 4.983, 18000],
  'GRS 1915+105': [288.798, 10.946, 28000],
  'Omega Centauri': [201.697, -47.48, 17700],
  '47 Tucanae': [6.022, -72.081, 14700],
  M13: [250.424, 36.461, 24200],
  M22: [279.1, -23.905, 10800],
  M4: [245.897, -26.526, 6000]
};
/* The arms (table 2 of the paper): name | which of ours it is, and how many degrees farther on its line ours has it |
   where it is measured, from and to | the kink: azimuth, kiloparsecs | the pitch up to the kink and after it */
const ARMS = [
  ['Norma', 0, 0, 5, 54, 18, 4.46, -1, 19.5],
  ['Scutum-Centaurus', 1, 0, 0, 104, 23, 4.91, 14.1, 12.1],
  ['Sagittarius', 2, 0, 2, 97, 24, 6.04, 17.1, 1],
  ['Local', 4, 0, -8, 34, 9, 8.26, 11.4, 11.4],
  ['Perseus', 3, 0, -23, 115, 40, 8.87, 10.3, 8.7],
  ['Outer', 0, 360, -16, 71, 18, 12.24, 3, 9.4]
];

const KPC = 3.26156;                                                  // thousands of light-years in a kiloparsec
const close = (a, b, by, what) => assert.ok(Math.abs(a - b) <= by, `${what}: ${a} should be ${b}`);
const apart = (p, q) => Math.hypot(...p.map((v, i) => v - q[i]));
const rows = list => list.trim().split(/;\s*/).map(s => s.split(' ').map(Number));
// from the sky of universe.js into the galaxy (towards the Sun, the way the disc turns, up), and back
const AXES = [galactic(180, 0), galactic(90, 0), galactic(0, 90)];
const inside = p => AXES.map(a => a.reduce((n, v, i) => n + v * (p[i] - CENTRE[i]), 0) / 1000);
const sky = p => CENTRE.map((c, i) => c + 1000 * AXES.reduce((n, a, j) => n + a[i] * p[j], 0));

// ---------- the shape
test('the arms lie where they were measured, and go on smoothly from there', () => {
  for (const [name, i, on, from, to, kink, radius, before, after] of ARMS)
    for (let b = from; b <= to; b++) {
      const paper = radius * Math.exp((kink - b) * RAD * Math.tan((b > kink ? after : before) * RAD));
      close(arms[i].r(b - on) / KPC / paper, 1, .03, `${name} at ${b} degrees`);
      assert.ok(arms[i].known(b - on), `${name} is measured at ${b} degrees`);
    }
  for (const a of arms) {
    for (let b = a.lo; b <= a.hi; b++) {
      const measured = ARMS.some(([, i, on, from, to]) => arms[i] === a && b + on >= from && b + on <= to);
      assert.equal(a.known(b), measured, `is an arm measured at ${b} degrees?`);
    }
    assert.ok(a.r(a.lo) > a.r(a.hi), 'the farther out, the farther an arm stays behind');
    for (let b = a.lo; b < a.hi - 1; b++) close(a.r(b + 1) / a.r(b), 1, .015, `one degree farther, at ${b}`);
  }
  // all arms that cross an azimuth, from the inside out
  for (let azimuth = 0; azimuth < 360; azimuth++) {
    const r = arms.flatMap(a => {
      const first = azimuth + 360 * Math.ceil((a.lo - azimuth) / 360), out = [];
      for (let b = first; b <= a.hi; b += 360) if (a.k(b) > .2) out.push(a.r(b));
      return out;
    }).sort((p, q) => p - q);
    for (let i = 1; i < r.length; i++) assert.ok(r[i] - r[i - 1] > 1, `two arms meet at ${azimuth} degrees`);
  }
});

test('everything real stands in its own direction and at its own distance', () => {
  const near = (list, p) => Math.min(...list.map(q => apart(p, q)));
  for (const [ra, dec, parallax] of rows(NURSERIES)) {
    const p = inside(equatorial(ra, dec, 1000 * KPC / parallax));
    close(near(nurseries, p), 0, .15, `the nursery at ${ra} ${dec}`);
  }
  for (const [ra, dec, far] of rows(CLUSTERS)) {
    const p = inside(equatorial(ra, dec, 1000 * KPC * far));
    if (Math.hypot(...p) > 4.7) close(near(globulars, p), 0, .15, `the cluster at ${ra} ${dec}`);
  }
  assert.equal(places.length, Object.keys(PLACES).length);
  for (const p of places) {
    const [ra, dec, far] = PLACES[p.key];
    close(apart(p, inside(equatorial(ra, dec, far))), 0, .03 + far * 4e-6, p.key);
  }
  const all = [...nurseries, ...globulars, ...places];
  for (const p of all) {                                              // the words say the same as the picture
    const far = Number(p.more.match(/^([\d,]+) light-years/)?.[1].replaceAll(',', ''));
    close(Math.hypot(p[0] - 26.67, p[1], p[2]), far / 1000, .01, p.more);
  }
  for (const [, , h] of nurseries) assert.ok(Math.abs(h) < 3, 'young stars keep to the disc');
  const names = [...globulars, ...places].map(p => p.key);
  assert.equal(new Set(names).size, names.length, 'a name twice');
});

// ---------- the picture
const COLOURS = { ink: '#f6f3ff', ours: '#7dffb8', gold: '#ffcf74', blue: '#a6c2ff', pink: '#ff86c4', haze: '#b7a4ff', night: '#14042f' };
// the stars of the heart, the nurseries, and the balls of old stars
const old = c => c[2] === 194, pink = c => c[1] === 134, ball = c => c[2] === 206;
const PHONE = { w: 390, h: 844, short: true };
// what the page writes on: its title, the ruler at the right and the line at the bottom
const WORDS = [[0, 0, 389, 306], [1361, 0, 1440, 900], [0, 848, 1440, 900]];

// a pen that draws nothing. It counts, listens for numbers that are none, and keeps the dots, the rings and the
// letters
function pen() {
  const sound = (x, y, size, colour) => {
    const fine = Number.isFinite(x + y + size) && (typeof colour === 'string' || colour.every(Number.isFinite));
    if (!fine || size < 0) assert.fail(`this cannot be drawn: ${[x, y, size, colour]}`);
  };
  const of = (f, i) => typeof f === 'function' ? f(i) : f;
  return {
    quads: 0,
    alpha: 1,
    dots: [],
    rings: [],
    letters: [],
    line(P, w, c) {
      for (const [x, y] of P) sound(x, y, w, c);
      this.quads += P.length - 1;
      if (P.length > 20 && apart(P[0].slice(0, 2), P.at(-1).slice(0, 2)) < .01) {
        this.rings.push([0, 1].map(i => P.slice(1).reduce((n, q) => n + q[i], 0) / (P.length - 1)));
      }
    },
    ribbon(P, w, c) {
      assert.ok(P.length > 1);
      P.forEach(([x, y], i) => sound(x, y, of(w, i), of(c, i)));
      this.quads += P.length - 1;
    },
    glow(x, y, r, c) { sound(x, y, r, c); this.quads++; },
    light(x, y, size, c) { this.glow(x, y, size, c); },
    haze([x, y], a, b, c) { this.glow(x, y, Math.hypot(...a, ...b), c); },
    dot(x, y, r, c) {
      sound(x, y, r, c);
      this.dots.push([x, y, r, c]);
      this.quads++;
    },
    text(l, w, at, right, down, c) {
      sound(at[0], at[1], Math.hypot(...right, ...down), c);
      this.letters.push({ l, x: at[0], y: at[1], right, down });
      this.quads += 2;
    }
  };
}
// draw(z, { time, w, h, short, mouse, avoid, pose }): one picture, as the page orders it
function painter() {
  const layer = milkyWay({ colours: COLOURS, step: STEPS[3], equatorial, galactic, CENTRE });
  return (z, { time = 20, w = 1440, h = 900, mouse = null, short = false, avoid = [], pose = {} } = {}) => {
    const o = {
      z,
      cx: w * (short ? .53 : .615),
      cy: h * (short ? .43 : .455),
      r: short ? w * .45 : Math.min(h * .44, w * .285),
      inc: 52 * RAD,
      roll: 10 * RAD,
      rot: -.6 + time * .012,
      ...pose
    };
    const S = grown(3, z), at = camera(o), back = pen(), front = pen(), names = [];
    const v = {
      ...o,
      at,
      S,
      alpha: 1,
      rest: 1 - Math.min(1, Math.abs(z - 3) * 2.2),
      px: o.r * S,
      time,
      w,
      h,
      mouse,
      short,
      shade: () => 0,
      avoid,
      colours: COLOURS
    };
    layer.draw(
      { back, front, at: d => d > 0 ? front : back },
      v,
      (key, n) => {
        assert.ok(!names.some(m => m.key === key), `two names with the key ${key}`);
        names.push({ ...n, key });
      }
    );
    return {
      ...o,
      at,
      names,
      front,
      quads: back.quads + front.quads,
      dots: [...back.dots, ...front.dots],
      rings: front.rings,
      letters: front.letters,
      called: key => names.find(n => n.key === key)
    };
  };
}
const points = p => ({ at }) => at(sky(p)).slice(0, 2);               // where a place of ours is on the screen
const meet = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
const outside = ([l, t, r, b], x, y) => Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y, y - b, 0));
// does a box lie across the ring that the page draws?
function onRing({ cx, cy, r, inc, roll }, [left, top, right, bottom]) {
  const far = [];
  for (let i = 0; i <= 12; i++)
    for (const y of [top + 2, (top + bottom) / 2, bottom - 2]) {
      const X = (left + (right - left) * i / 12 - cx) / r, Y = (cy - y) / r;
      const e = X * Math.cos(roll) + Y * Math.sin(roll),
        u = (Y * Math.cos(roll) - X * Math.sin(roll)) / Math.sin(inc);
      far.push(Math.hypot(e, u));
    }
  return Math.min(...far) < 1 && Math.max(...far) > 1;
}

test('the bar points to our side of the galaxy, and the disc is bent like a hat', () => {
  const { at, dots } = painter()(3), [ox, oy] = at(CENTRE);
  const [a, b] = [[1, 0, 0], [0, 1, 0]].map(p => { const [x, y] = at(sky(p)); return [x - ox, y - oy]; });
  const flat = a[0] * b[1] - a[1] * b[0], bar = [];
  for (const [x, y, , colour] of dots)
    if (old(colour)) {
      const e = x - ox, u = y - oy, p = [(e * b[1] - u * b[0]) / flat, (u * a[0] - e * a[1]) / flat];
      if (Math.hypot(...p) > 10) bar.push(p);
    }
  assert.ok(bar.length > 30, `${bar.length} stars in the bar`);
  const [co, si] = [Math.cos, Math.sin].map(f => bar.reduce((n, [x, y]) => n + f(2 * Math.atan2(y, x)), 0));
  close(
    Math.atan2(si, co) / 2 / RAD,
    30,
    4,
    'its near end lies where longitudes are small, not where they are large'
  );
  close(Math.max(...bar.map(p => Math.hypot(...p))), 5 * KPC, 1, 'half of its length');
  // seen from the edge, with longitude 90 at the right, the disc goes up there and down on the other side
  const side = painter()(3, { pose: { inc: .5 * RAD, roll: 0, rot: 0 } }), unit = side.r / 54;
  const rise = keep => {
    const list = side.dots.filter(([x, , , c]) => !old(c) && !pink(c) && !ball(c) && keep((x - side.cx) / unit));
    return list.reduce((n, [, y]) => n + side.cy - y, 0) / list.length / unit;
  };
  assert.ok(rise(x => x > 44) > .8, `it rises: ${rise(x => x > 44)}`);
  assert.ok(rise(x => x < -40) < -.5, `it sinks: ${rise(x => x < -40)}`);
  close(rise(x => Math.abs(x) < 20), 0, .1, 'it is flat in the middle');
});

test('it is light enough to draw, in any window', () => {
  for (const size of [{}, { w: 1920, h: 1080 }, { w: 2560, h: 1440 }, PHONE]) {
    const draw = painter();
    for (const time of [20, 200])
      for (let z = 2.35; z < 3.95; z += .05) {
        const { quads, front } = draw(z, { ...size, time, mouse: time > 100 ? [900, 330] : null });
        assert.ok(quads <= 4500, `${quads} at ${z.toFixed(2)}`);
        if (z < 2.93) assert.equal(front.quads, 0, `while we arrive nothing stands before the ring, at ${z.toFixed(2)}`);
      }
  }
  const [a, b] = [painter()(3), painter()(3)];
  assert.ok(a.dots.length > 2600, `${a.dots.length} dots`);
  assert.deepEqual(a.dots, b.dots, 'the same plate every time');
});

// ---------- the names
const WHOLE = [
  '矩尺臂NORMAARM', '盾牌-半人马臂SCUTUM-CENTAURUSARM', '人马臂SAGITTARIUSARM', '英仙臂PERSEUSARM', '猎户支臂LOCALARM', '外缘旋臂OUTERARM'
];
const written = letters => letters.map(({ l }) => l).join('');
// on a phone every name is said in one language only
const wholeOn = short => short ? WHOLE.map(name => name.replace(/^[^A-Z]+/, '')) : WHOLE;
const rest = (text, short) => wholeOn(short).reduce((left, name) => left.replace(name, ''), text);          // without all names that are whole

test('all names are there, and none is in the way of another', () => {
  for (const size of [{}, { w: 1920, h: 1080 }, PHONE]) {
    const draw = painter(), { short, w = 1440 } = size;
    let arms = 0, small = 0, times = 0;
    for (let time = 0; time < 524; time += 13) {
      const o = draw(3, { ...size, time }), text = written(o.letters), what = `at ${time}`;
      times++;
      assert.ok(o.called('sun') && o.called('centre'), what);
      small += ['W49', 'Far star nursery'].filter(o.called).length;
      assert.equal(rest(text, short), '', `the name of an arm is cut in two ${what}`);
      arms += wholeOn(short).filter(name => text.includes(name)).length;
      for (const n of o.names) {
        const [left, top, right, bottom] = n.box, own = `${n.name || n.han} ${what}`;
        assert.ok(left > 4 && right < w - 4, `${own} is not in the window`);
        assert.ok(!onRing(o, n.box), `${own} lies across the ring`);
        const reach = n.key.startsWith('centre') ? o.r * .19 : 24;    // that name keeps clear of the bright heart
        assert.ok(outside(n.box, ...n.at) < reach, `${own} is far from its place`);
        for (const m of o.names) assert.ok(m === n || !meet(n.box, m.box), `${own} lies on ${m.name}`);
        for (const { l, x, y } of o.letters) assert.ok(outside(n.box, x, y) > 4, `${own} lies on the letter ${l}`);
        const letters = [left, top + 2, right - 7, bottom - 2];
        for (const [x, y, r, c] of o.dots)
          if (old(c) && r > .3) {
            assert.ok(outside(letters, x, y) > r / 2, `${own} lies on the stars of the heart`);
          }
      }
      for (const [x, y, , c] of o.dots)
        if (pink(c))
          for (const l of o.letters) {
            assert.ok(Math.hypot(x - l.x, y - l.y) > 4, `the letter ${l.l} cuts a nursery ${what}`);
          }
    }
    assert.ok(arms > times * (short ? 4.8 : 5.8), `${arms / times} arms have a name`);
    if (!short) assert.ok(small > times * 1.9, `${small / times} of the two lesser names`);
  }
});

test('what the pointer is at tells where it is, how far away, and one true thing', () => {
  const draw = painter(), many = {}, bare = text => text.replaceAll('. ', ' ');
  let whole = 0, across = 0, told = 0;
  for (let time = 0; time < 520; time += 26) {
    const quiet = draw(3, { time });
    for (const p of places) {
      const mouse = points(p)(quiet), o = draw(3, { time, mouse }), what = `${p.key} at ${time}`;
      const own = o.names.filter(n => n.key === p.key || n.key.startsWith(p.key + ': '));
      assert.equal(rest(written(o.letters)), '', `the story of ${what} cuts the name of an arm in two`);
      for (const n of o.names)
        for (const m of o.names) {
          assert.ok(m === n || !meet(n.box, m.box), `${n.name} on ${m.name}: ${what}`);
        }
      if (own.length < 1 || own[0].key !== p.key) continue;           // it lies under a word and does not show
      many[p.key] = (many[p.key] || 0) + 1;
      close(apart(own[0].at, mouse), 0, 1.5, what);
      if (!p.near) close(apart(o.rings.at(-1), mouse), 0, 1.5, `the ring round ${what}`);
      own.forEach((n, i) => { if (i) close(n.box[1] - own[i - 1].box[1], 17, .01, 'line under line'); });
      assert.ok(Math.min(...own.map(n => outside(n.box, ...mouse))) < 60, `the story is far from ${what}`);
      told++;
      whole += bare(own.slice(1).map(n => n.name).join(' ')) === bare(p.more);
      across += own.some(n => onRing(o, n.box));
    }
  }
  for (const p of places) assert.ok(many[p.key] >= 10, `${p.key} answers ${many[p.key]} of 20 times`);
  assert.ok(told > places.length * 20 * .85, `${told} answers`);
  assert.ok(whole > told * .99, `${whole} of ${told} tell all of their story`);
  assert.ok(across < told * .01, `${across} of ${told} lie across the ring`);
});

test('the names of the arms can be read from any side, and are there again when we come back', () => {
  for (let time = 5; time < 524; time += 17) {
    const { letters } = painter()(3, { time });
    for (const { l, right, down } of letters) {
      assert.ok(right[0] * down[1] - right[1] * down[0] > 0, `the letter ${l} is a mirror image at ${time}`);
    }
    for (const name of WHOLE) {
      const first = written(letters).indexOf(name), own = first < 0 ? [] : letters.slice(first, first + name.length);
      const lean = own.reduce((n, { right }) => n + right[0] / Math.hypot(...right), 0) / own.length;
      assert.ok(!own.length || lean > -.4, `${name} stands on its head at ${time}`);
    }
  }
  /* On the way in the Sun and the centre have their names first. When the arms get theirs, the others go out of the
     way, and three seconds later all are there */
  for (let start = 26; start < 524; start += 52) {
    const draw = painter();
    let time = start, text = '';
    for (const z of [2.75, ...Array(90).fill(3)]) {
      text = written(draw(z, { time, avoid: WORDS }).letters);
      time += 1 / 30;
    }
    for (const name of WHOLE) assert.ok(text.includes(name), `${name} is missing when we arrive at ${start}`);
  }
});

test('the ink makes room for a story, and comes back when it is over', () => {
  const calm = painter()(3),
    under = (o, [left, top, right, bottom]) => (o.dots.filter(([x, y]) =>
      x > left + 3 && x < right - 10 && y > top && y < bottom));
  let before = 0, after = 0;
  for (const p of places) {
    const told = painter()(3, { mouse: points(p)(calm) });
    for (const n of told.names)
      if (n.key.startsWith(p.key + ': ')) {
        before += under(calm, n.box).length;
        after += under(told, n.box).length;
      }
  }
  assert.ok(before > 300, `the stories cross the arms: ${before}`);
  assert.ok(after < before * .1, `${after} of ${before} dots are left under them`);
  // the same while the clock runs: 30 pictures a second, and the pointer is there from 21 to 22 seconds
  const draw = painter(), M13 = places.find(p => p.key === 'M13'), log = [];
  let story = null;
  for (let time = 20; time < 23; time += 1 / 30) {
    const o = draw(3, { time, mouse: time > 21 && time < 22 ? points(M13)(calm) : null });
    const lines = o.names.filter(n => n.key.startsWith('M13: '));
    if (lines.length) story ??= lines[0].box;
    log.push({ time, says: lines.length > 0, o });
  }
  const says = log.filter(l => l.says).map(l => l.time);
  assert.ok(says[0] > 21 && says[0] < 21.4, `it answers after ${says[0] - 21} seconds`);
  assert.ok(says.at(-1) < 22.05, 'it is silent when the pointer has gone');
  const ink = time => under(log.findLast(l => l.time <= time).o, story).reduce((n, [, , r]) => n + r * r, 0);
  assert.ok(ink(21) > 5, 'there are stars where the story will be');
  assert.ok(ink(21.9) < ink(21) * .1 && ink(21.9) >= 0, 'they are gone while it is told');
  assert.ok(ink(22.9) > ink(21) * .8, 'they come back');
});

/* galaxy.js chooses the seats itself, because the ink has to make room before anything is drawn. universe.js has the
   last word, so here is the real one, in a page of straw: it has to put every name there, and nowhere else */
test('universe.js puts every name where the ink has made room for it', () => {
  let wanted = [], all = 0;
  class Tag {
    kids = [];
    style = {};
    textContent = '';
    classList = { toggle() {} };
    append(...kids) { this.kids.push(...kids); }
    get text() { return this.kids.map(k => k.textContent).join(''); }
    get offsetWidth() {
      const { box } = wanted.find(n => (n.han ?? '') + n.name === this.text) ?? {};
      return box ? box[2] - box[0] : 12 + 9 * this.text.length;
    }
  }
  const { document } = globalThis, layers = STEPS.map(s => s.layer), page = new Tag(), quiet = pen();
  globalThis.document = { createElement: () => new Tag() };
  try {
    STEPS.forEach((s, i) => {
      s.layer = i === 3
        ? tools => {
          const layer = milkyWay(tools);
          return { draw: (c, v, put) => layer.draw(c, v, (key, n) => { wanted.push(n); put(key, n); }) };
        }
        : null;
    });
    const stars = universe(page, { colours: COLOURS });
    const phone = { ...PHONE, avoid: [[0, 0, 390, 110], [0, 557, 390, 844]] };
    for (const { w = 1440, h = 900, short, avoid = WORDS } of [{}, phone]) {
      for (let turn = 0; turn < 360; turn += 40)
        for (const p of [null, ...places]) {
          const pose = {
            z: 3,
            cx: w * (short ? .53 : .615),
            cy: h * (short ? .43 : .455),
            r: short ? w * .45 : h * .44,
            inc: 52 * RAD,
            roll: 10 * RAD,
            rot: turn * RAD
          };
          const mouse = p && camera(pose)(sky(p)).slice(0, 2);
          wanted = [];
          stars.draw(quiet, quiet, {
            ...pose,
            alpha: 1,
            time: 20,
            ms: 0,
            w,
            h,
            short,
            mouse,
            avoid,
            shade: () => 0,
            colours: COLOURS
          });
          for (const { han = '', name, box } of wanted) {
            const what = `${name || han} at ${turn} degrees, asked for ${p?.key}`;
            const tag = page.kids.find(k => k.text === han + name && k.style.visibility === '');
            assert.ok(tag, what);
            const [x, y] = tag.style.transform.match(/-?[\d.]+/g).map(Number);
            close(Math.hypot(x - box[0], y - box[1]), 0, 1, what);
            for (const words of avoid) assert.ok(!meet(box, words), `${what} covers the words of the page`);
            all++;
          }
        }
    }
  } finally {
    STEPS.forEach((s, i) => { s.layer = layers[i]; });
    globalThis.document = document;
  }
  assert.ok(all > 1600, `${all} names`);                            // on a phone the page writes the stories elsewhere
});

test('while the galaxy flies past, the words of the page stay readable', () => {
  const draw = painter(),
    far = ([x, y]) => Math.min(
      ...WORDS.map(([left, top, right, bottom]) => (Math.max(left - x, x - right, top - y, y - bottom, 0)))
    );
  const ink = (dots, keep) => dots.filter(d => keep(far(d))).reduce((n, [, , r]) => n + r * r, 0);
  for (const z of [2.6, 2.7, 2.8, 2.9]) {
    const loud = draw(z).dots, quiet = draw(z, { avoid: WORDS }).dots;
    assert.ok(ink(loud, d => d === 0) > 30, `there is something to quieten at ${z}`);
    assert.ok(ink(quiet, d => d === 0) < ink(loud, d => d === 0) * .3, `too much ink behind the words at ${z}`);
    close(ink(quiet, d => d > 80) / ink(loud, d => d > 80), 1, .01, `everywhere else it stays as it is, at ${z}`);
  }
});

test('the words are short and true', () => {
  for (const p of [...places, ...globulars, ...nurseries]) assert.ok(p.more.length <= 64, p.more);
  const farthest = Math.max(...nurseries.map(([x, y, h]) => Math.hypot(x - 26.67, y, h)));
  close(farthest, 66.5, .1, 'the farthest nursery');
  // once round: 8.15 kiloparsecs from the middle, 236 kilometres a second
  close(2 * Math.PI * 8.15 * 3.0857e16 / 236 / 3.156e7 / 1e6, 212, 2, 'million years for one turn');
});
