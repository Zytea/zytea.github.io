/* The two steps next to the planets. universe.js turns them, zooms them and writes the names.

     nearest   every known star within 15 light-years, where it really is. Lanes join them into the shortest net
     signs     the constellations of sky.js. Seen from here they are figures on a globe. Now and then the stars slide
               out to their real distances, and then hardly a figure is left
     systems, lanes, figures   the same stars, worked out. The test looks at them

   In this order: the lists, what follows from them, tools for drawing, the seats of the names, the two pictures. */
import { RAD as D, TAU, clamp, count, inWords, mix, mod, smooth, wrap } from './draw.js';
import { constellations } from './sky.js';
import { onRim } from './deep.js';
import { TINTS, here as marked, rgb, shades } from './star.js';

/* The nearest stars, the nearest first. Add a star by adding a line:
     name | Han name | right ascension: hours, minutes | declination: degrees, minutes | light-years
       | its stars: class and absolute magnitude of each | known planets | one thing to know
   + in front: it belongs to the star above it and stands a little apart. * in front: its name always shows, as it
   does with every star that has a Han name; the others wait for the pointer. A class with a D is a white dwarf. A
   star with no magnitude is a brown dwarf, too dim to have one.
   Places, distances and classes: Wikipedia, "List of nearest stars"; Sirius, Kruger 60 and Wolf 424: Hipparcos and
   Gaia DR4. Planets: the NASA Exoplanet Archive without the disputed ones. All as of 28 December 2026. */
const STARS = [
  'Alpha Centauri|南门二|14 39.6|-60 50|4.344|G2 4.38, K1 5.71|0|80 years for one turn',
  '+Proxima|比邻星|14 29.7|-62 41|4.2465|M5.5 15.53|2|the nearest of all',
  "Barnard's Star|巴纳德星|17 57.8|4 42|5.963|M4 13.22|4|the fastest in our sky",
  'Luhman 16||10 49.3|-53 19|6.510|L8, T1|0|the nearest brown dwarfs',
  'WISE 0855−0714||8 55.2|-7 15|7.430|Y4|0|the coldest one known: 3 °C',
  '*Wolf 359||10 56.5|7 1|7.856|M6 16.55|0|one of the faintest near us',
  '*Lalande 21185||11 3.3|35 58|8.304|M2 10.44|2|coming closer',
  'Sirius|天狼星|6 45.1|-16 43|8.60|A1 1.42, DA2 11.34|0|the brightest of our nights',
  'Luyten 726-8||1 39.0|-17 57|8.770|M5.5 15.40, M6 15.85|0|both of them flare',
  'Ross 154||18 49.8|-23 50|9.706|M3.5 13.07|0|it flares',
  'Ross 248||23 41.9|44 11|10.306|M5.5 14.79|0|Voyager 2 passes in 40,000 years',
  'Epsilon Eridani|天苑四|3 32.9|-9 28|10.475|K2 6.19|1|belts of dust',
  'Lacaille 9352||23 5.9|-35 51|10.724|M0.5 9.75|4|two new in 2026',
  'Ross 128||11 47.7|0 48|11.007|M4 13.51|1|',
  'EZ Aquarii||22 38.6|-15 18|11.109|M5 15.64, M 15.58, M 16.34|0|three red dwarfs',
  '*61 Cygni||21 6.9|38 45|11.404|K5 7.49, K7 8.31|0|the first whose distance was measured, 1838',
  'Procyon|南河三|7 39.3|5 14|11.463|F5 2.66, DQZ 12.98|0|41 years for one turn',
  'Struve 2398||18 42.8|59 38|11.491|M3 11.16, M3.5 11.95|2|one round each of them',
  'Groombridge 34||0 18.4|44 1|11.619|M1.5 10.32, M3.5 13.30|1|',
  'DX Cancri||8 29.8|26 47|11.680|M6.5 16.98|0|it flares',
  'Epsilon Indi|波斯七|22 3.4|-56 47|11.867|K5 6.89, T1, T6|1|seen by Webb',
  'Tau Ceti|天仓五|1 44.1|-15 56|11.912|G8.5 5.68|0|alone, and much like the Sun',
  'GJ 1061||3 36.0|-44 31|11.984|M5.5 15.26|3|',
  'YZ Ceti||1 12.5|-17 0|12.122|M4.5 14.17|3|',
  "Luyten's Star|鲁坦星|7 27.4|5 14|12.349|M3.5 11.97|2|we called in 2017",
  "Teegarden's Star|蒂加登星|2 53.0|16 53|12.497|M6.5 17.22|3|",
  "Kapteyn's Star|卡普坦星|5 11.7|-45 1|12.831|M1.5 10.87|0|a visitor from the halo",
  'Lacaille 8760||21 17.3|-38 52|12.947|M0 8.69|0|brightest red dwarf in our sky',
  'SCR 1845−6357||18 45.1|-63 58|13.064|M8.5 19.41, T6|0|',
  'DENIS J1048−3956||10 48.2|-39 56|13.193|M8.5 19.37|0|not found before 2000',
  'Kruger 60||22 28.0|57 42|13.20|M3 11.76, M4 13.38|0|43 years for one turn',
  'Ross 614||6 29.4|-2 49|13.363|M4.5 13.09, M5.5 16.17|0|',
  'UGPS J0722−0540||7 22.5|-5 41|13.430|T9|0|perhaps a planet without a star',
  'Wolf 1061||16 30.3|-12 40|14.050|M3 11.93|3|',
  "Van Maanen's Star|范马南星|0 49.2|5 23|14.072|DZ7 14.21|0|the nearest lone white dwarf",
  'Gliese 1||0 5.4|-37 21|14.175|M1.5 10.35|0|',
  'Wolf 424||12 33.3|9 1|14.25|M5.5 14.97, M7 14.96|0|',
  'TZ Arietis||2 0.2|13 3|14.578|M4.5 14.03|1|',
  'Gliese 687||17 36.4|68 20|14.840|M3 10.89|2|',
  'Gliese 674||17 28.7|-46 54|14.849|M3 11.09|1|',
  'LHS 292||10 48.2|-11 20|14.871|M6.5 17.32|0|it flares'
];

// their classes, in the same order: how hot they are, and so what colour. From SIMBAD and the articles about the stars, December 2026
const CLASSES = {
  Aries: 'KAABG', Taurus: 'KBBGGGABBG', Gemini: 'AKAGMMFGAK', Cancer: 'AKAGK', Leo: 'BAKFKGAAA', Virgo: 'BFGMAFAFF', Libra: 'ABGM',
  Scorpius: 'MBBBBBKBKFFFBB', Ophiuchus: 'AAOMKKBA', Sagittarius: 'BBAKKBKKF', Capricornus: 'GGFMGFFA', Aquarius: 'GGAFBMABG',
  Pisces: 'AGBGFFKGKGKA', Orion: 'MBBOBOBO', 'Canis Major': 'ABFBBB', 'Canis Minor': 'FB', Auriga: 'GAAKAB', Perseus: 'FBGBBB',
  Andromeda: 'BKMK', Pegasus: 'AMBBKBA', Cassiopeia: 'FKBAB', 'Ursa Major': 'GAAAAAB', 'Ursa Minor': 'FAGAKAF', 'Boötes': 'KKAGGGK',
  Lyra: 'ABBMA', Cygnus: 'AFKBKK', Aquila: 'AKGFABB'
};

/* How far away the stars of the figures are, in light-years, in the order of sky.js. A constellation that is new
   there needs a line here, or it is left out. From Gaia DR4 where it saw the star well, otherwise from Hipparcos
   (2007). For double stars and for the great far ones, which are hard for both, the value in the star's own article
   in Wikipedia. The far ones are known to a tenth or so. */
const FAR = {
  Aries: [66, 59, 166, 166, 165],
  Taurus: [67, 134, 489, 149, 161, 150, 150, 465, 440, 216],
  Gemini: [49, 34, 109, 813, 245, 385, 60, 1226, 99, 376],
  Cancer: [188, 135, 174, 339, 325],
  Leo: [79, 1578, 130, 255, 125, 236, 58, 167, 36],
  Virgo: [250, 39, 109, 186, 73, 36, 248, 72, 61],
  Libra: [76, 185, 162, 281],
  Scorpius: [550, 466, 440, 451, 568, 474, 64, 500, 135, 73, 329, 1930, 483, 571],
  Ophiuchus: [49, 88, 418, 168, 83, 88, 436, 173],
  Sagittarius: [143, 228, 88, 348, 78, 239, 122, 97, 444],
  Capricornus: [110, 388, 48, 624, 386, 39, 150, 149],
  Aquarius: [584, 540, 130, 95, 174, 380, 141, 238, 190],
  Pisces: [157, 286, 412, 136, 45, 108, 299, 186, 346, 256, 392, 161],
  Orion: [548, 848, 252, 1246, 1250, 1262, 647, 1187],
  'Canis Major': [8.6, 493, 1600, 405, 2000, 3440],
  'Canis Minor': [11.5, 162],
  Auriga: [43, 81, 166, 440, 3300, 134],
  Perseus: [506, 90, 243, 516, 619, 992],
  Andromeda: [97, 106, 197, 393],
  Pegasus: [133, 196, 97, 418, 690, 214, 92],
  Cassiopeia: [55, 228, 549, 99, 463],
  'Ursa Major': [123, 80, 83, 81, 83, 81, 104],
  'Ursa Minor': [447, 182, 320, 359, 131, 487, 97],
  Boötes: [37, 210, 87, 235, 120, 37, 161],
  Lyra: [25, 966, 634, 816, 156],
  Cygnus: [2029, 1800, 73, 154, 434, 139],
  Aquila: [16.7, 395, 45, 51, 83, 127, 247]
};
// what the ends of a figure are called that have no name in sky.js. The number is the star's place in the list there
const LETTERS = {
  'Aries 3': '41 Ari',
  'Cancer 3': 'ι Cnc',
  'Leo 1': 'η Leo',
  'Scorpius 11': 'ι¹ Sco',
  'Ophiuchus 6': 'θ Oph',
  'Capricornus 3': 'ω Cap',
  'Aquarius 3': 'ζ Aqr',
  'Pisces 4': 'ι Psc',
  'Canis Major 5': 'ο² CMa',
  'Cassiopeia 2': 'γ Cas',
  'Ursa Minor 6': 'η UMi'
};
// the best known. Their names choose their seats first, and they come apart first
const TOUR = [
  'Orion', 'Cygnus', 'Scorpius', 'Cassiopeia', 'Leo', 'Ursa Major', 'Taurus', 'Pegasus', 'Sagittarius', 'Aquila',
  'Gemini', 'Virgo'
];
// single stars that many know and that are far enough from us. They have their names while no figure is left
const LANDMARKS = {
  Betelgeuse: '参宿四',
  Rigel: '参宿七',
  Antares: '心宿二',
  Spica: '角宿一',
  Polaris: '北极星',
  Deneb: '天津四',
  Alcyone: '昴宿六'
};

// ---------- what follows from the lists. Places are in light-years from the Sun, along the axes of the equator
const TILT = 23.4393 * D,
  // the plane of the Earth's path: two directions in it, and the one that stands on it
  ZERO = [1, 0, 0],
  QUARTER = [0, Math.cos(TILT), Math.sin(TILT)],
  UP = [0, -Math.sin(TILT), Math.cos(TILT)];
const spot = (ra, dec, ly = 1) => [
  Math.cos(dec) * Math.cos(ra) * ly,
  Math.cos(dec) * Math.sin(ra) * ly,
  Math.sin(dec) * ly
];
const above = p => p[1] * UP[1] + p[2] * UP[2];                      // how high a place lies above the plane
const apart = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// "-16 43" are 16 degrees and 43 minutes, south
const minutes = text => {
  const [a, b] = text.split(' ').map(Number);
  return (Math.abs(a) + b / 60) * (text[0] === '-' ? -1 : 1);
};
const commas = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
// far away the last digits mean nothing: from 200 light-years on there are only two
const about = ly => commas(ly < 200 ? +ly.toFixed(ly < 20 ? 1 : 0) : +ly.toPrecision(2));

/* A system. p: its place, foot: the point of the plane below or above it, high: how far that is. told: its name
   always shows, small: on a phone as well. more: the sentence about it, brief: what a phone has room for */
function system({ name, p, ly, stars, facts = [], short = facts, note, ...rest }) {
  const high = above(p), say = (...parts) => `${name}: ${parts.flat().filter(Boolean).join(', ')}`;
  return {
    ...rest,
    name,
    p,
    ly,
    stars,
    high,
    foot: p.map((v, i) => v - high * UP[i]),
    small: stars[0].M < 7 || ly < 6,
    more: say(ly && `${ly.toFixed(2)} light-years`, facts, note),
    brief: ly ? `${ly.toFixed(2)} ly, ${short.filter(Boolean).at(-1) || note}` : say(note)
  };
}
// the class of a star in plain words
const KIND = {
  A: 'a white star',
  F: 'a yellow star',
  G: 'a yellow star',
  K: 'an orange star',
  M: 'a red dwarf',
  D: 'a white dwarf',
  L: 'a brown dwarf',
  T: 'a brown dwarf',
  Y: 'a brown dwarf'
};
const kinds = stars => {
  const all = stars.map(s => KIND[s.type[0]]), many = k => all.filter(a => a === k).length;
  return [...new Set(all)].map(k => many(k) > 1 ? k.replace(/^an?/, inWords(many(k)).toLowerCase()) + 's' : k).join(
    ' and '
  );
};
const read = row => {
  const [called, han, ra, dec, ly, all, planets, note] = row.split('|');
  const stars = all.split(', ').map(text => {
    const [type, M = 20] = text.split(' ');
    return { type, M: +M };
  });
  return system({
    name: called.replace(/^[+*]/, ''),
    han,
    p: spot(minutes(ra) * 15 * D, minutes(dec) * D, +ly),
    ly: +ly,
    stars,
    planets: +planets,
    // the one thing to know may say it already
    facts: [!/dwarf/.test(note) && kinds(stars), +planets && count(+planets, 'planet')],
    short: [!/dwarf/.test(note) && kinds(stars.slice(0, 1)), +planets && count(+planets, 'planet')],
    note,
    part: called[0] === '+',
    told: called[0] === '*' || !!han
  });
};
const sun = {
  name: 'Sun',
  han: '太阳',
  p: [0, 0, 0],
  ly: 0,
  stars: [{ type: 'G2', M: 4.83 }],
  planets: 8,
  note: 'we are here',
  told: true
};
export const systems = [system(sun), ...STARS.map(read)];

/* The lanes. Begin at the Sun and always add the star that is nearest to the net: no other net that joins them all
   is shorter. a, b: the two ends, l: how long it is, load: how many stars hang on it.
   way, of a star: how far it is from the Sun along the lanes */
export const lanes = [];
{
  const net = [systems[0]], left = systems.filter(s => s.ly && !s.part), load = new Map();
  net[0].way = 0;
  while (left.length) {
    let best = { l: Infinity };
    for (const a of net)
      for (const b of left) {
        const l = apart(a.p, b.p);
        if (l < best.l) best = { a, b, l };
      }
    best.b.way = best.a.way + best.l;
    lanes.push(best);
    net.push(best.b);
    left.splice(left.indexOf(best.b), 1);
  }
  for (const e of [...lanes].reverse()) {
    e.load = 1 + (load.get(e.b) || 0);
    load.set(e.a, (load.get(e.a) || 0) + e.load);
  }
}

/* The constellations, the best known first. near, far: the two ends of a figure, gap: how far they are apart, best:
   its brightest star. Of a star: d, its direction, mag, how bright it looks, and real, how bright it is; type: its class;
   shared: it belongs to another figure as well */
const where = s => `${s.ra} ${s.dec}`, once = new Set(), twice = new Set();
for (const s of constellations.flatMap(f => f.stars)) (once.has(where(s)) ? twice : once).add(where(s));
export const figures = constellations
  .filter(({ name, stars }) => FAR[name]?.length === stars.length)
  .map(({ name, han, stars: all, lines }) => {
    const stars = all.map((s, i) => {
      const ly = FAR[name][i];
      return {
        name: LETTERS[`${name} ${i}`] || s.name,
        mag: s.mag,
        real: s.mag + 5 - 5 * Math.log10(ly / 3.26156),              // how bright it would look from 32.6 ly
        d: spot(s.ra, s.dec),
        ly,
        type: CLASSES[name]?.[i] || 'A',
        shared: twice.has(where(s))
      };
    });
    const order = [...stars].sort((a, b) => a.ly - b.ly),
      near = order[0],
      far = order.at(-1),
      gap = apart(near.d.map(v => v * near.ly), far.d.map(v => v * far.ly)),
      wide = commas(+gap.toPrecision(gap < 100 ? 1 : 2));
    return {
      name,
      han,
      lines,
      stars,
      near,
      far,
      gap,
      best: stars.reduce((a, b) => b.mag < a.mag ? b : a),
      known: TOUR.indexOf(name) + 1 || 20,
      more: `${name}: ${near.name} and ${far.name} are about ${wide} light-years apart`,
      brief: `${wide} ly from end to end`
    };
  })
  .sort((a, b) => a.known - b.known);

// ---------- tools for drawing
// a star by its class
const TINT = Object.fromEntries(Object.entries(TINTS).map(([type, colour]) => [type, shades(colour)]));
// half a circle as pairs of sine and cosine, and whole ones: a small one, and one as large as the globe
const arc = n => Array.from(
  { length: n + 1 },
  (_, i) => {
    const a = (i / n - .5) * Math.PI;
    return [Math.sin(a), Math.cos(a)];
  }
);
const disc = n => Array.from({ length: n + 1 }, (_, i) => [Math.cos(i / n * TAU), Math.sin(i / n * TAU)]);
const HALF = arc(40), COIN = disc(24), LIMB = disc(100);
const length = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
const plus = (a, b) => [a[0] + b[0], a[1] + b[1]];
const between = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
const part = (a, b, from, to) => [between(a, b, from), between(a, b, to)];

// how many seconds have gone by since the last picture. After an absence, and when the clock stands still, none
const ticker = () => {
  let last = 0;
  return time => {
    const dt = time - last;
    last = time;
    return dt > 0 && dt < 1 ? dt : 0;
  };
};
// follow glides towards a goal, slide goes from 0 to 1 and back in so many seconds. With a still clock both jump
const follow = (now, goal, dt, speed = 7) => dt ? now + (goal - now) * (1 - Math.exp(-dt * speed)) : goal;
const slide = (now, on, dt, seconds) => dt ? clamp(now + (on ? dt : -dt) / seconds, 0, 1) : +on;

// a place, when the whole picture has turned on by the angle a round the pole of the plane
const turned = (p, a) => {
  const c = Math.cos(a), s = Math.sin(a), up = above(p) * (1 - c);
  return [
    p[0] * c - (UP[1] * p[2] - UP[2] * p[1]) * s,
    p[1] * c - UP[2] * p[0] * s + UP[1] * up,
    p[2] * c + UP[1] * p[0] * s + UP[2] * up
  ];
};
/* How the picture lies on the screen, now, or when it has turned on by the angle ahead.
     at(place, how far)   the same as v.at, but quicker for many places
     ring(P, Q)           the circle through two directions that stand square on each other. side: its way across the
                          screen, near: its way towards us
     o, r, unit           the middle, the radius of the ring that the page draws, and how large signs are */
function lie(v, ahead = 0) {
  const o = v.at([0, 0, 0]),
    [x, y, z] = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => v.at(turned(e, ahead)).map((n, i) => n - o[i])),
    r = v.px / v.S;
  const at = ([a, b, c], l = 1) => [
    o[0] + (a * x[0] + b * y[0] + c * z[0]) * l,
    o[1] + (a * x[1] + b * y[1] + c * z[1]) * l,
    (a * x[2] + b * y[2] + c * z[2]) * l
  ];
  const ring = (P, Q) => {
    const a = at(P), b = at(Q), t = Math.atan2(b[2], a[2]), co = Math.cos(t), si = Math.sin(t);
    const A = [a[0] - o[0], a[1] - o[1]], B = [b[0] - o[0], b[1] - o[1]];
    const side = [B[0] * co - A[0] * si, B[1] * co - A[1] * si];
    return { side: side[0] < 0 ? side.map(n => -n) : side, near: [A[0] * co + B[0] * si, A[1] * co + B[1] * si] };
  };
  return { o, at, ring, r, unit: clamp(r / 430, .62, 1.5) };
}
// how far out in the plane a point of the screen lies. 1: so many light-years
function flat({ o }, { side, near }, ly) {
  const d = (side[0] * near[1] - side[1] * near[0]) * ly;
  return (x, y) => {
    const a = x - o[0], b = y - o[1];
    return Math.hypot((a * near[1] - b * near[0]) / d, (side[0] * b - side[1] * a) / d);
  };
}

// which piece of a line lies in a box, or in a circle: from where to where, 0 is its start and 1 its end
function under(a, b, box) {
  let s = 0, e = 1;
  for (const i of [0, 1]) {
    const d = b[i] - a[i];
    if (Math.abs(d) < 1e-9) {
      if (a[i] < box[i] || a[i] > box[i + 2]) return null;
      continue;
    }
    const p = (box[i] - a[i]) / d, q = (box[i + 2] - a[i]) / d;
    s = Math.max(s, Math.min(p, q));
    e = Math.min(e, Math.max(p, q));
  }
  return s < e ? [s, e] : null;
}
function within(a, b, [x, y], r) {
  const dx = b[0] - a[0], dy = b[1] - a[1], ux = a[0] - x, uy = a[1] - y;
  const A = dx * dx + dy * dy || 1e-9, B = ux * dx + uy * dy, d = B * B - A * (ux * ux + uy * uy - r * r);
  if (d <= 0) return null;
  const s = (-B - Math.sqrt(d)) / A, e = (-B + Math.sqrt(d)) / A;
  return e > 0 && s < 1 ? [s, e] : null;
}
// where two lines cross: how far along the first one and along the second, and the sine of the angle between them
function crossing(a, b, p, q) {
  const x = b[0] - a[0], y = b[1] - a[1], u = q[0] - p[0], w = q[1] - p[1], d = x * w - y * u;
  if (Math.abs(d) < 1e-6) return null;
  const s = ((p[0] - a[0]) * w - (p[1] - a[1]) * u) / d, t = ((p[0] - a[0]) * y - (p[1] - a[1]) * x) / d;
  return s > .01 && s < .99 && t > .01 && t < .99
    ? [s, t, Math.abs(d) / (Math.hypot(x, y) * Math.hypot(u, w))]
    : null;
}
/* A straight line that steps aside. It leaves out what lies in the boxes, so nothing runs through a name, and the
   holes, which are pieces of it as under() and within() give them. Crumbs between two gaps are left out as well */
function stroke(pen, a, b, wide, colour, boxes, holes = []) {
  const all = [...holes];
  for (const q of boxes) {
    const h = under(a, b, q);
    if (h) all.push(h);
  }
  if (!all.length) return pen.line([a, b], wide, colour);
  const crumb = 5 / length(a, b);
  let from = 0;
  for (const [s, e] of [...all.sort((p, q) => p[0] - q[0]), [1, 1]]) {
    if (s - from > crumb) pen.line(part(a, b, from, Math.min(1, s)), wide, colour);
    from = Math.max(from, e);
  }
}
// a line through many points. clear: a round place that it leaves out, as x, y and radius
function curve(pen, P, wide, colour, boxes = [], clear) {
  for (let i = 1; i < P.length; i++) {
    const h = clear && within(P[i - 1], P[i], clear, clear[2]);
    stroke(pen, P[i - 1], P[i], wide, colour, boxes, h ? [h] : []);
  }
}
// half a circle that lies in the picture, r wide. way 1: the half in front, -1: the half behind
function half(pen, [x, y], { side, near }, r, way, wide, colour, boxes, clear) {
  const P = HALF.map(([a, b]) => [
    x + (side[0] * a + near[0] * b * way) * r,
    y + (side[1] * a + near[1] * b * way) * r
  ]);
  curve(pen, P, wide, colour, boxes, clear);
}

// how many pixels a text takes. Where there is no page, as in the test, a letter is about .6 as wide as it is high
const ruler = globalThis.document?.createElement('canvas').getContext('2d'), widths = new Map();
function wide(text, high = 12.5, weight = 500) {
  if (!ruler) return text.length * high * .6;
  const font = `${weight} ${high}px "Mona Sans"`, known = widths.get(font + text);
  if (known) return known;
  ruler.font = font + ', sans-serif';
  const w = ruler.measureText(text).width;
  if (document.fonts.check(font)) widths.set(font + text, w);
  return w;
}
/* The number of a circle, engraved in the half in front: the line leaves a gap there. size: how high the letters
   are. Gives { box, clear: what the line leaves out, draw(pen, colour) } */
function engraved(text, [x, y], { side, near }, r, size) {
  const h = size / Math.hypot(...side), long = wide(text, 25) / 50, a = Math.cos(-.62), b = Math.sin(-.62);
  const out = [near[0] * a + side[0] * b, near[1] * a + side[1] * b],
    on = [side[0] * a - near[0] * b, side[1] * a - near[1] * b],
    place = [x + out[0] * r, y + out[1] * r],
    X = size * (long + .3),
    Y = size * .8;
  return {
    box: [place[0] - X, place[1] - Y, place[0] + X, place[1] + Y],
    clear: [...place, (long + .42) * h * Math.hypot(...on)],
    draw(pen, colour) {
      pen.text(text, 480, place, on.map(n => n * h), out.map(n => n * h), colour, [0, 0, 0, 0], 'center');
    }
  };
}
// what the pointer is at: the nearest place that is less than 34 px away
function pointed(mouse, list, places) {
  let best = null, least = 34;
  if (mouse)
    for (const o of list) {
      const d = length(places[o.i], mouse);
      if (d >= least) continue;
      least = d;
      best = o;
    }
  return best;
}

// ---------- the seats of the names
/* universe.js takes the first free side of a place. Here the stars and the lines are known as well, and so is the
   way in which the picture turns. So a name looks ahead, takes the side that stays free longest, and keeps it. When
   something comes near it glides round its star to another side, in good time. A name that finds no seat stays away
   until there is one that lasts.

     view(i)      the picture as it will be when it has turned on by AHEAD[i]
     names        [{ key, han, name, strong, rank, hot, guest, moves, places }], small ranks choose first
                    key     whose name it is
                    hot     the pointer is there. When nothing is free it takes any seat that the page allows, and
                            when both its names are too long for that, the English one alone
                    guest   it stays only for a moment. The others keep their seats and hide where it stands, and so
                            they do for a hot one
                    moves   it looks for another seat rather than hide behind a guest: so does the Sun
                    kin     whose star it belongs to as well
                    places  [{ id, at(view, width), gap, near, tall, sides, cost, thread }], the best first
                              at      gives a point, or null when there is none now
                              gap     how far the name keeps away from it at its side, near: at its corners, tall:
                                      above and below
                              cost    it stands there only for want of a better place
                              inside  the place is in the middle of what the name belongs to
                              thread  the box of the line on which it hangs there. No other name may cover that
     words        { text, at, box }, the sentence about the star under the pointer
     stars(view)  boxes that no name may cover: left, top, right, bottom, the key of the name that belongs to it, and
                  whether that one has to keep away from it as well
     lines(view)  [from, to, weight] of the lines. A name breaks them, so it had better lie where there are few
     taken        boxes that are never free
     dt           the seconds since the last picture. 0: the clock stands still, so everything finds its seat at once

   Gives the boxes of all the names, so that the lines can step aside for them, and tells every name that shows where
   it stands: in seat, the id of its place.

     at(mouse)    whose name the pointer is at. While it rests that stays so: the names may go on gliding under it */
// how high a name is. TYPE: how much larger than at first the page writes it, in this window
let HIGH = 16, TYPE = 1;
const typed = v => {
  TYPE = v.type || 1;
  HIGH = 16 * TYPE;
};
const AHEAD = [0, .03, .07, .12, .19, .28, .4, .55],
  SIDES = [
    [1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1], [0, 1], [.6, -1], [.6, 1], [-.6, -1], [-.6, 1]
  ],
  // two names in one row stand at least so far apart, otherwise universe.js leaves one of them out
  APART = 4;
const boxAt = ([x, y], w) => [x - w / 2, y - HIGH / 2, x + w / 2, y + HIGH / 2];
const meets = (a, b, x = 0, y = 0) => a[0] < b[2] + x && a[2] > b[0] - x && a[1] < b[3] + y && a[3] > b[1] - y;
// from a place to the middle of the name that stands on this side of it
const beside = ({ gap = 8, near = gap, tall = gap }, [a, b], w) => {
  if (!b) return [a * (w / 2 + gap), 0];
  const corner = Math.abs(a) === 1;
  return [a * (w / 2 + (corner ? near : 0)), b * (HIGH / 2 + (corner ? near * .8 : tall - 2))];
};
// on the way from one side of a place to another: round it and not across it. To another place it goes straight on
const round = (a, b, t, w) => {
  const X = w / 2 + 10, Y = HIGH, from = Math.atan2(a[1] / Y, a[0] / X);
  const angle = from + wrap(Math.atan2(b[1] / Y, b[0] / X) - from) * t,
    far = mix(Math.hypot(a[0] / X, a[1] / Y), Math.hypot(b[0] / X, b[1] / Y), t);
  return [Math.cos(angle) * far * X, Math.sin(angle) * far * Y];
};

function seating() {
  const kept = new Map();                                            // by key: { id, side, ... } or { away }
  const write = (v, put, { view, names, words, stars, lines, taken, dt }) => {
    const boxes = [], guests = [], own = [], ahead = [], threads = [];
    const gap = v.short ? 3 : 6;                                     // how far a name keeps from stars at its ends
    // only few names look round in one picture: that is light. One that finds nothing waits, at the least for one
    // picture, and those without a seat take no turn from those whose seat has just been lost, on a slow machine either
    const still = !dt, wait = Math.max(.4, dt * 1.5);
    if (still) for (const [key, s] of kept) if (!s.must && !s.brief) kept.delete(key);        // then only what is there now counts
    const looks = still ? { here: 1e3, away: 1e3 } : { here: 2, away: 1 };

    // how long a name is: a little more than the style sheet says, for air
    const long = ({ han, name, strong }) => {
      const size = strong ? 14 : 13, first = han ? han.length * size + (name ? 5 : 0) : 0;
      return first * TYPE + (name ? wide(name, size * TYPE, strong ? 600 : 500) : 0);
    };
    // the page keeps some room behind every name (.tags in sky.css: 5 px behind the Han name, 7.5 px at the end)
    const tail = n => (n.han && !n.name ? 12.5 : 7.5) * TYPE, full = (b, n) => [b[0], b[1], b[2] + tail(n), b[3]];
    // hand: which end of the name is held, however long it comes out: 1 its left one, -1 its right one, 0 its middle
    const say = (n, [x, y], hand = 0, rank = n.rank) => {
      const { key, han, name, strong, w } = n, part = (1 - hand) / 2;
      // universe.js writes and measures a name only once. In other letters it is another name there
      put([key, han, name, strong].join(), {
        han,
        name,
        strong,
        rank,
        seat: [x - hand * w / 2 + tail(n) * part, y, part]
      });
      boxes.push([x - w / 2 - 4, y - HIGH / 2, x + w / 2 + 4, y + HIGH / 2]);
    };

    // everything that can be in the way at the moment i: the stars, and the names that have their seats already
    const scene = i => {
      const s = ahead[i] ||= { view: view(i), names: [] };
      s.stars ||= stars(s.view);
      while (s.names.length < own.length) {
        const { place, to, n } = own[s.names.length], p = place.at(s.view, n.w);
        s.names.push(p ? full(boxAt(plus(p, to), n.w), n) : [0, 0, 0, 0]);
      }
      return s;
    };
    const onRing = b => onRim(b, v, [v.S]);
    // at so many points of the name as universe.js looks, or the two would not agree
    const onHer = b => !!v.shade
      && [0, .1, .2, .3, .4, .5, .6, .7, .8, .9, 1].some(t => v.shade(mix(b[0], b[2], t), (b[1] + b[3]) / 2) > .25);
    // where the page lets nobody stand
    const barred = f => f[0] < 8
      || f[2] > v.w - 6
      || f[1] < 6
      || f[3] > v.h - 6
      || taken.some(t => meets(f, t, APART));
    // the letters are lower than the box, so a star may come a little closer from above and from below
    const blocked = (b, n, { thread }, i, air = 0) => {
      const s = scene(i), f = full(b, n);
      if (n.must) return barred(f) || onHer(b);
      return barred(f)
        || threads.some(t => meets(f, t, 3))
        || thread && guests.some(g => meets(thread, g, 3))
        || s.names.some(t => meets(f, t, APART + air, .5))
        || s.stars.some(t => (t[4] !== n.key || t[5]) && meets(b, t, gap + air, air / 3 - 2))
        || (n.guest || n.moves) && guests.some(g => meets(f, g, APART, .5))
        || onRing(b)
        || onHer(b);
    };
    // how many pixels of the lines a name would hide
    const covered = b => lines(scene(0).view).reduce(
      (sum, [p, q, weight = 1]) => {
        const h = under(p, q, b);
        return h ? sum + (h[1] - h[0]) * length(p, q) * weight : sum;
      },
      0
    );

    // for how many views a seat stays free, and where the name is in the first one
    const lasting = (n, place, to, at) => {
      let i = 0, first = null;
      for (; i < AHEAD.length; i++) {
        if (at[i] === undefined) at[i] = place.at(scene(i).view, n.w);
        if (!at[i]) break;
        const b = boxAt(plus(at[i], to), n.w);
        first ||= b;
        if (blocked(b, n, place, i, i ? 0 : 1)) break;
      }
      return [i, first];
    };
    // the best seat for a name, among those that stay free for at least so many views. from: where it stands now, if
    // it has to leave its place
    const look = (n, least, from) => {
      let best = null, most = -1e9;
      const others = [...kept.values()].filter(s => s.key !== n.key && s.box);
      // beside a star it has to be nearer to it than to that of somebody else, or it would be taken for the name of
      // that one. Only on a thread, in the middle of its figure, or when the pointer asks for it, everybody knows
      const off = (b, t) => Math.hypot(Math.max(t[0] - b[2], b[0] - t[2], 0), Math.max(t[1] - b[3], b[1] - t[3], 0));
      const strange = (b, place, [x, y]) => {
        if (n.hot || n.guest || place.thread || place.inside) return false;
        const its = t => t[4] === n.key || t[4] === n.kin || x >= t[0] && x <= t[2] && y >= t[1] && y <= t[3];
        const to = own => Math.min(...scene(0).stars.filter(t => its(t) === own).map(t => off(b, t)));
        return to(false) + 1 < Math.min(to(true), off(b, [x, y, x, y]));
      };
      n.places.forEach((place, order) => {
        const at = [];
        (place.sides || SIDES).forEach((side, j) => {
          const [views, first] = lasting(n, place, beside(place, side, n.w), at);
          if (views < least || !first || strange(first, place, at[0])) return;
          // it had better not stand right above or below another name, nor behind a guest, nor so near to a star that
          // it could be taken for the name of that one
          const crowd = others.some(s => meets(first, s.box, 12, n.guest ? 14 : 5)) ? 45 : 0,
            hidden = guests.some(g => meets(full(first, n), g, APART, .5)) ? 100 : 0,
            doubt = scene(0).stars.some(t => t[4] !== n.key && meets(first, t, 14, 3)) ? 40 : 0,
            far = from && place.id !== from.id ? length(from.at, plus(at[0], beside(place, side, n.w))) * .15 : 0,
            worse = (place.cost || 0) + far + order * 2 + j * .6,
            score = AHEAD[views - 1] * 90 - covered(first) * .2 - crowd - hidden - doubt - worse;
          if (score <= most) return;
          most = score;
          best = { place, side };
        });
      });
      return best;
    };

    const seat = n => {
      const at = (place, i = 0) => place.at(scene(i).view, n.w);
      let s = kept.get(n.key), place = s?.side && n.places.find(p => p.id === s.id), clean = 0;
      n.must = n.hot && s?.must;
      if (n.hot && s?.brief) n.han = '';
      n.w = long(n);
      if (place && !at(place)) place = null;
      while (place && clean < 2) { // is its seat free, now and a little later?
        const p = at(place, clean);
        if (p && blocked(boxAt(plus(p, beside(place, s.side, n.w)), n.w), n, place, clean)) break;
        clean++;
      }
      // when it stands somewhere only for want of a better place, it goes back to that one as soon as there is room
      const poor = clean > 1 && place.cost > 0;
      const turn = place || n.hot || n.guest ? 'here' : 'away';
      if ((clean < 2 || poor) && looks[turn] > 0 && (still || n.hot || !(v.time < s?.later))) {
        looks[turn]--;
        // where it stands. When it has just become larger, the end at its star has stayed where it was
        const stood = () => place && plus(at(place), [s.now[0] + s.side[0] * (n.w - s.w) / 2, s.now[1]]),
          from = place && { id: place.id, at: stood() };
        // it comes back, or moves in good time, only for a seat that lasts. When it is hit it takes what there is,
        // and so do the guests, the Sun, and the name under the pointer when they have none
        let best = look(n, n.guest || still ? 1 : s?.away ? n.moves || n.hot ? 1 : 6 : clean ? 5 : 1, from);
        if (n.hot && !best && !clean) {
          n.must = true;
          best = look(n, 1, from);
          if (!best && n.han) { // both names together are too long for this place
            n.han = '';
            n.w = long(n);
            best = look(n, 1, from);
          }
        }
        if (best && !(poor && best.place.cost > 0)) {
          const p = at(best.place), to = plus(p, beside(best.place, best.side, n.w)), was = stood();
          const start = was && boxAt(was, n.w);
          // it glides there. When it is far, or when it may not stand here any more, it is there at once
          const glides = was
            && (place === best.place || length(was, to) < 250)
            && !barred(full(start, n))
            && !onHer(start);
          s = {
            key: n.key,
            id: best.place.id,
            side: best.side,
            must: n.must,
            brief: n.hot && !n.han,
            from: glides && [was[0] - p[0], was[1] - p[1]],
            path: place === best.place ? round : between,
            since: v.time,
            time: clean ? 2.2 : 1.2
          };
          place = best.place;
        } else if (clean) s.later = v.time + wait;
        else {
          s = { key: n.key, away: true, later: v.time + wait };
          place = null;
        }
        kept.set(n.key, s);
      }
      if (!place) return;
      const { side } = s, to = beside(place, side, n.w);
      const t = s.from && !still ? smooth(0, s.time, v.time - s.since) : 1;
      s.now = t < 1 ? s.path(s.from, to, t, n.w) : to;
      s.w = n.w;
      const middle = plus(at(place), s.now), b = s.box = boxAt(middle, n.w);
      if (place.thread) threads.push(place.thread);
      if (n.hot || n.guest) guests.push(full(b, n));
      else {
        own.push({ place, to, n });
        if (guests.some(g => meets(full(b, n), g, APART, .5))) return;
      }
      n.seat = place.id;
      say(n, middle, t < 1 ? 0 : side[0], t < 1 ? Math.min(n.rank, 8) : n.rank);
    };

    if (words) {
      const n = { key: words.text, name: words.text, rank: -2, w: words.box[2] - words.box[0] };
      guests.push(full(words.box, n));
      say(n, words.at, -1);
    }
    // first the name under the pointer, then the guests, then all the others
    const turn = n => n.hot ? -2 : n.guest ? -1 : n.rank;
    names.sort((a, b) => turn(a) - turn(b)).forEach(seat);
    const asked = new Set(names.map(n => n.key));
    for (const key of kept.keys()) if (!asked.has(key)) kept.delete(key);
    return boxes;
  };
  let rests = [];                                                    // the pointer: x, y, and whose name was there
  write.at = mouse => {
    const [x, y] = mouse || [];
    if (x !== rests[0] || y !== rests[1])
      rests = [x, y, [...kept.values()].find(s => s.box && meets(s.box, [x, y, x, y], 2))?.key];
    return rests[2];
  };
  return write;
}
// the place of the one sentence about what the pointer is at: below the globe, and as far to the right as it goes
function wordsAt(v, { o, r }, text) {
  const w = wide(text, 12.5 * TYPE), taken = v.avoid || [];
  const floor = Math.min(v.h, ...taken.filter(b => b[0] < o[0] && b[2] > o[0] && b[1] > o[1]).map(b => b[1])),
    y = Math.min(o[1] + r + 20, floor - HIGH / 2 - 6),
    right = Math.min(v.w, ...taken.filter(b => b[0] > o[0] && b[1] < y && b[3] > y).map(b => b[0])) - 12;
  let x = Math.min(o[0] + r, right) - w / 2;
  while (x + w / 2 < right && v.shade?.(x - w / 2 - 8, y) > .2) x += 8;
  return { text, at: [x, y], box: boxAt([x, y], w) };
}

// ---------- the first picture: the nearest stars
export function nearest({ colours }) {
  const ink = shades(colours.ink), us = shades(colours.ours), sky = shades(colours.blue), OURS = rgb(colours.ours);
  const names = seating(), tick = ticker();
  // a dot is as large as its star is really bright
  const size = M => 1.2 + 8.6 * clamp((20 - M) / 18.6, 0, 1.1) ** 1.8;
  /* How large a star is drawn. r: its dots, rays: how far the light of the brightest ones reaches beyond them, rim: the dot
     with its circle, reach: everything */
  const list = systems.map((s, i) => {
    const r = s.stars.map(q => size(q.M)),
      M = s.stars[0].M,
      rays = s.ly && M < 6.6 ? (7 - M) * 5.4 : 0,
      rim = r[0] + (s.planets ? 4.4 : 0);
    return { ...s, s, i, r, rays, rim, reach: Math.max(rim + 2, r[0] + (r[1] ? r[1] * 2 : 0) + 2, r[0] + rays + 1) };
  });
  const [, centauri, proxima] = list, of = new Map(list.map(o => [o.s, o]));
  const net = lanes.map(e => ({
    a: of.get(e.a),
    b: of.get(e.b),
    l: e.l,
    way: e.a.way,
    wide: .6 + 1.9 * Math.sqrt(e.load / 25),                         // wider where more stars hang on it
    glow: 0                                                          // 1 while the pointer is at one of its ends
  }));

  // where all of them are. Proxima would hide behind its big sisters, so it is pushed a little to the side
  const places = (L, k) => {
    const Q = list.map(o => L.at(o.p)),
      a = Q[centauri.i],
      b = Q[proxima.i],
      l = length(a, b),
      least = (centauri.r[0] + 15) * k;
    if (l < least) for (const i of [0, 1]) b[i] = a[i] + (b[i] - a[i]) / l * least;
    return Q;
  };
  // what no name may cover: the dot with its circle, its sister, its rays
  const boxes = (Q, k) => list.flatMap(o => {
    const [x, y] = Q[o.i], r = (o.rim + 1) * k, all = [[x - r, y - r, x + r, y + r, o.name]];
    if (o.r[1]) all.push([x, y - (o.r[0] + o.r[1] + 1) * k, x + (o.r[0] + o.r[1] * 2) * k, y, o.name + '+']);
    if (o.rays) {
      const l = (o.r[0] + o.rays) * k;
      all.push([x - l, y - 1, x + l, y + 1, o.name], [x - 1, y - l, x + 1, y + l, o.name]);
    }
    return all;
  });

  return {
    draw(c, v, put) {
      typed(v);
      const dt = tick(v.time),
        L = lie(v),
        plane = L.ring(ZERO, QUARTER),
        k = L.unit * clamp(v.S, .2, 1.4) ** .6,                      // how large the signs are
        fine = smooth(.3, .75, v.S),                                 // when the picture gets small the fine lines go
        come = mix(.3, 1, smooth(7, 2, v.S)),                        // on the way there the lanes are faint
        Q = places(L, k),
        mouse = v.rest > .3 ? v.mouse : null,
        whose = names.at(mouse);
      const deep = z => clamp(.5 + z / v.px * .5, 0, 1),
        out = p => length(L.o, p),
        away = p => p[0] < -60 || p[0] > v.w + 60 || p[1] < -60 || p[1] > v.h + 60;
      // what lies in front of the middle is drawn over her. Outside the ring everything stays behind her
      const pen = (p, z = p[2]) => z > 0 && out(p) < L.r * 1.02 ? c.front : c.back,
        hidden = p => pen(p) === c.back && v.shade?.(p[0], p[1]) > .25,
        hot = list.find(o => o.name === whose) || pointed(mouse, list.filter(o => !hidden(Q[o.i])), Q);
      const letters = Math.max(v.least || 0, 12 * L.unit) * clamp(v.S, .5, 2),
        rounds = [5, 10].map(r => ({ r, ...engraved(`${r} ly`, L.o, plane, r, letters) }));
      for (const e of net) e.glow = follow(e.glow, e.a === hot || e.b === hot ? 1 : 0, dt);

      const clear = v.rest > .02 ? write() : [];
      circles();
      stalks();
      roads();
      const [here, ...there] = list;
      for (const o of there.sort((a, b) => Q[a.i][2] - Q[b.i][2])) light(o);
      light(here);                                                   // on top: no star that passes hides the Sun

      function write() {
        const view = i => ({ Q: i ? places(lie(v, AHEAD[i]), k) : Q });
        const rank = o => !o.ly ? 0
          : o === centauri ? .5
          : o === proxima ? .6
          : (o.han ? 1 : 3) + o.ly / 15 - (o.rays > 12 ? .5 : 0);
        // the stars at the other ends of the red lanes have their names as well
        const usual = o => v.short ? o.small && o.han : o.told,
          ends = new Set(net.filter(e => e.a === hot || e.b === hot).flatMap(e => [e.a, e.b]));
        const told = list.filter(o => usual(o) || o === hot || ends.has(o)).map(o => ({
          key: o.name,
          han: v.short ? '' : o.han,                                 // on a phone one name is enough
          name: o.name,
          strong: !o.ly || o === hot,
          hot: o === hot,
          guest: !usual(o) && o !== hot,
          kin: { [proxima.name]: centauri.name, [centauri.name]: proxima.name }[o.name],
          moves: !o.ly || ends.has(o),
          rank: rank(o),
          places: [
            { id: 0, at: w => w.Q[o.i], gap: Math.max(8, o.reach * k + 3), near: Math.max(5, o.rim * k * .75 + 4) }
          ]
        }));
        if (hot) v.tell?.(hot.name, [hot.more, hot.brief]);
        return names(v, put, {
          view,
          names: [...told, ...lengths()],
          words: hot && !v.short && wordsAt(v, L, hot.more),
          stars: w => boxes(w.Q, k),
          lines: w => net.map(e => [w.Q[e.a.i], w.Q[e.b.i], e.a === hot || e.b === hot ? 3 : 1]),
          taken: [...v.avoid || [], ...rounds.map(m => m.box)],
          dt
        });
      }
      // how long the lanes of the star under the pointer are. A number stands in its lane. Only when there is no room
      // in it the number goes behind the far end
      function lengths() {
        return net.filter(e => e.a === hot || e.b === hot).map(e => {
          const other = e.a === hot ? e.b : e.a;
          const at = where => (w, width) => {
            const a = w.Q[hot.i], b = w.Q[other.i], l = length(a, b), dx = (b[0] - a[0]) / l, dy = (b[1] - a[1]) / l;
            const from = hot.reach * k,
              to = l - other.reach * k,
              half = Math.min(width / Math.abs(dx || 1e-6), HIGH / Math.abs(dy || 1e-6)) / 2 + 6,
              t = where < 1 ? mix(from, to, where) : l + other.reach * k + half;
            if (where < 1 && (t - from < half || to - t < half)) return null;         // the lane is too short for it
            return [a[0] + dx * t, a[1] + dy * t];
          };
          return {
            key: `hop ${e.a.name} ${e.b.name}`,
            name: e.l.toFixed(1) + ' ly',
            guest: true,
            rank: -1,
            places: [.5, .4, .6, .3, .7, 1].map(t => ({ id: t, at: at(t), sides: [[0, 0]], cost: t < 1 ? 0 : 60 }))
          };
        });
      }

      function circles() { // the plane: two circles in it. The ring of the page is the third one
        if (fine < .02) return;
        for (const m of rounds) {
          half(c.back, L.o, plane, m.r, -1, .8, sky(.34 * fine), clear);
          half(c.front, L.o, plane, m.r, 1, 1, sky(.62 * fine), clear, m.clear);
          m.draw(c.front, ink(.9 * fine * smooth(3, 1.5, v.S)));
        }
      }

      function stalks() { // how high above the plane a star stands, or how deep below it
        if (fine < .02) return;
        const [x, y] = plane.side.map(n => n / Math.hypot(...plane.side) * 2.6);
        for (const o of list) {
          const q = Q[o.i], f = L.at(o.foot);
          if (!o.ly || o.part || away(q) && away(f)) continue;
          const to = pen(f), loud = o === hot || o.rays > 12, t = (loud ? .62 : .2 + .2 * deep(f[2])) * fine;
          if (o.high > 0) stroke(to, q, f, .8, ink(t), clear);
          else { // below the plane it is broken, as hidden edges are in a drawing
            const n = Math.min(60, Math.round(length(q, f) / 6));
            for (let i = 0; i < n; i++) stroke(to, ...part(q, f, i / n, (i + .55) / n), .8, ink(t + .08), clear);
          }
          to.line([[f[0] - x, f[1] - y], [f[0] + x, f[1] + y]], 1, ink(t + .25));
        }
      }

      function roads() { // the lanes
        const all = net.map(e => {
          const a = Q[e.a.i], b = Q[e.b.i], long = length(a, b);
          // it stops before its own two stars, and runs into no other one
          const holes = [[-1, (e.a.rim * k + 3) / long], [1 - (e.b.rim * k + 3) / long, 2]];
          for (const o of list) {
            const h = o !== e.a && o !== e.b && within(a, b, Q[o.i], (o.rim + 3.5) * k);
            if (h) holes.push(h);
          }
          return { e, a, b, long, holes, z: (a[2] + b[2]) / 2 };
        }).sort((p, q) => p.z - q.z);
        // where two of them cross, the farther one leaves a gap
        all.forEach((p, i) => {
          for (const q of all.slice(i + 1)) {
            const h = crossing(p.a, p.b, q.a, q.b);
            if (!h) continue;
            const behind = mix(p.a[2], p.b[2], h[0]) < mix(q.a[2], q.b[2], h[1]),
              far = behind ? p : q,
              t = behind ? h[0] : h[1],
              gap = Math.min(12, 4 / h[2]) / far.long;
            far.holes.push([t - gap, t + gap]);
          }
        });
        for (const { e, a, b, long, holes, z } of all) {
          if (away(a) && away(b)) continue;
          const to = pen(out(a) > out(b) ? a : b, z), wide = e.wide * Math.min(1, k + .2);
          to.ribbon([a, b], (wide + 1) * 5, sky(.3 * come * deep(z)), true);
          stroke(to, a, b, wide * mix(.5, .85, come), sky((.5 + .5 * deep(z)) * come), clear, holes);
          if (e.glow > .03) stroke(to, a, b, wide + .5, us(e.glow), clear, holes);
          // light runs along the lanes, away from the Sun: a year in every second. It sets out every 24 seconds
          const head = mod(v.time - e.way, 24) / e.l, tail = clamp(head - 26 * k / long, 0, 1);
          if (tail < 1) stroke(to, a, b, 2.2 * k, us(1), clear, [...holes, [-1, tail], [clamp(head, 0, 1), 2]]);
          if (head < 1) to.glow(...between(a, b, head), 13 * k, us(.8));
        }
      }

      function light(o) { // a star, in the colour of its class
        const p = Q[o.i], [x, y] = p, to = o.ly ? pen(p) : c.front, first = o.r[0] * k, colour = TINT[o.stars[0].type[0]];
        if (away(p)) return;
        if (!o.ly) { // we are here
          to.glow(x, y, first * 9, TINT.K(.8));
          marked(to, x, y, Math.max(o.rim * k, first + 5), 1, OURS);
          to.light(x, y, first * 5.4, TINT.K(1));
          to.dot(x, y, first, TINT.G(1));
          return;
        }
        // a circle round every star that has planets
        if (o.planets && fine > .02) to.line(COIN.map(([a, b]) => [x + a * o.rim * k, y + b * o.rim * k]), 1.2, sky(fine));
        to.glow(x, y, (first + 1.4) * 4.4, colour(.6));
        if (o.rays && fine > .02) to.light(x, y, first * 1.6 + o.rays * k * 1.5, colour(fine));
        o.stars.forEach((s, n) => { // sisters touch each other
          const r = o.r[n] * k, turn = n === 1 ? -.62 : 2.5, d = n ? first + r + .5 : 0;
          const X = x + Math.cos(turn) * d, Y = y + Math.sin(turn) * d;
          to.dot(X, Y, r, TINT[s.type[0]](1));
          to.dot(X, Y, r * .5, ink(.8));
        });
      }
    }
  };
}

// ---------- the second picture: the constellations
// its life, in seconds: the globe rests, one figure comes apart, then all of them do, and everything comes back.
// On arrival the first rest is shorter
const REST = 20, FIRST = 8, ALONE = 7, ALL = 14;
// where the Sun has too many neighbours its name hangs on a thread. How far down, in radii of the ring, or up
const THREADS = [.3, .38, .46, .54, -.3, -.38, -.46, -.54];

export function signs({ colours, step }) {
  const ink = shades(colours.ink), us = shades(colours.ours), sky = shades(colours.blue), lit = shades(colours.gold), OURS = rgb(colours.ours);
  const names = seating(), tick = ticker();
  // six circles through the poles, as on every globe of the sky
  const SEAMS = [0, 1, 2, 3, 4, 5].map(i => {
    const a = i * 30 * D;
    return ZERO.map((n, j) => n * Math.cos(a) + QUARTER[j] * Math.sin(a));
  });
  /* Copies, because the stars are moved about here. Of a figure: middle, glow: how much it is lit, open: how far it has
     come apart, leave: whether its stars are to leave the globe */
  const list = figures.map(f => {
    const stars = f.stars.map(s => ({ ...s })), its = s => stars[f.stars.indexOf(s)];
    const own = {
      ...f,
      stars,
      near: its(f.near),
      far: its(f.far),
      best: its(f.best),
      middle: [0, 1, 2].map(i => stars.reduce((n, s) => n + s.d[i], 0) / stars.length),
      glow: 0,
      open: 0,
      leave: false
    };
    for (const s of stars) s.f = own;
    return own;
  });
  const stars = list.flatMap(f => f.stars), before = [];
  // clock: how old the picture is, guest: the figure that comes apart by itself, open, leave: as above, for all
  // hung: how far below the Sun its name hangs, drop: how long the thread is that leads there
  let clock = REST - FIRST, guest = null, open = 0, leave = false, hung = 0, drop = 0;

  return {
    draw(c, v, put) {
      typed(v);
      const dt = tick(v.time),
        L = lie(v),
        [X, Y] = L.o,
        R = L.r,
        ring = L.ring(ZERO, QUARTER),
        here = v.rest > .9,
        unit = v.px / step.ly,                                       // one light-year in pixels
        // the globe comes down to the ring from outside, and later it shrinks together with it
        large = v.S > 1 ? R * (1 + 1.4 * smooth(3.5, 12, v.S)) : v.px,
        shell = large / unit,                                        // the same in light-years
        k = L.unit * clamp(v.S, .1, 1) ** .6,                        // how large the signs are
        fine = smooth(.25, .8, v.S);                                 // when the picture gets small the fine lines go
      const out = p => length(L.o, p),
        pen = (p, z = p[2]) => z > 0 && out(p) < R * 1.02 ? c.front : c.back,
        // what lies on our side of the globe is strong, the other side is pale
        tone = z => mix(.36, 1, smooth(-.2, .3, z / large));
      const inside = ([x, y]) => x > 16
        && x < v.w - 16
        && y > 14
        && y < v.h - 14
        && !(v.avoid || []).some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])
        && !(v.shade?.(x, y) > .25);
      // where words stand the far stars are quiet
      const said = [...v.avoid || []];
      const hush = p => {
        if (out(p) <= R) return 1;
        const near = ([l, t, r, b]) => Math.hypot(Math.max(l - p[0], p[0] - r, 0), Math.max(t - p[1], p[1] - b, 0));
        return mix(.2, 1, Math.min(1, ...said.map(b => smooth(0, 70, near(b)))));
      };
      // the brightest star of a figure is a light: how far its points reach
      const points = s => s.r * 4 + 4 * k;

      /* Where the stars are. g: where we see it on the globe, q: where it is now, t: how far it has come on its way
         from there to its real place, r: how large its dot is: first as bright as it looks, then as it is */
      const move = () => {
        for (const s of stars) {
          s.t = smooth(0, 1, Math.max(open, s.f.open)) * smooth(.5, .9, v.rest);
          s.q = L.at(s.d, mix(shell, s.ly, s.t));
          s.r = mix(Math.max(1, 3.8 - s.mag * .62), Math.max(.9, 1.7 - s.real * .76), s.t) * k;
        }
      };
      for (const s of stars) s.g = L.at(s.d, shell);
      move();
      const mouse = v.rest > .4 ? v.mouse : null,
        whose = names.at(mouse),
        atSun = whose ? whose === 'Sun' : !!mouse && length(mouse, L.o) < (v.short ? 22 : 13),
        hot = atSun ? null : touched(),
        shown = live();                                              // the figure that is lit
      move();
      const torn = smooth(0, 1, open) * smooth(.5, .9, v.rest),      // how far all the stars are on their way
        whole = torn < .03,
        // while one figure is lit the others step back
        one = Math.max(...list.map(f => f.glow)) * (1 - torn),
        calm = f => 1 - .36 * one * (1 - f.glow),
        mark = torn > .5 && engraved('500 ly', L.o, ring, 500, Math.max(v.least || 0, 12 * L.unit)),
        clear = v.rest > .02 ? write() : [];
      globe();
      for (const f of list) if (f.glow > .03) ghost(f);
      for (const f of list) lines(f);
      for (const s of [...stars].sort((a, b) => a.q[2] - b.q[2])) star(s);
      drop = follow(drop, clear.length ? hung * R : 0, dt);
      if (Math.abs(drop) > 6 * k) stroke(c.front, [X, Y], [X, Y + drop], 1.3, us(1), clear);
      c.front.glow(X, Y, 44 * k, TINT.K(.7));                        // we are here
      marked(c.front, X, Y, 9.4 * k, 1, OURS);
      c.front.dot(X, Y, 4.4 * k, TINT.G(1));

      // the star under the pointer. A figure that has come apart can still be held where we see it on the globe
      function touched() {
        if (whose) return list.find(f => f.name === whose)?.best || stars.find(s => s.name === whose);
        let best = null, least = 30;
        if (mouse)
          for (const s of stars) {
            const seen = open < .5 || s.f.glow > .5 ? length(s.g, mouse) : 1e9,
              d = Math.min(length(s.q, mouse), seen) + (s.q[2] < 0 ? 9 : 0);
            if (d >= least) continue;
            least = d;
            best = s;
          }
        return best;
      }

      // what happens by itself. While the pointer holds something, time stands still. Gives the figure that is lit
      function live() {
        if (!here) {
          clock = REST - FIRST;
          guest = null;
        } else if (!hot && !atSun && !v.apart) clock += dt;
        if (clock > REST + ALONE + ALL) {
          clock = 0;
          guest = null;
        }
        if (clock > REST && !guest) guest = next();
        const one = hot?.f || guest;
        leave = here && (v.apart || atSun || clock > REST + ALONE);
        open = slide(open, leave, dt, here ? 3.6 : .5);
        for (const f of list) {
          f.glow = follow(f.glow, f === one || f.open > .02 ? 1 : 0, dt, 5);
          f.leave = f === one && f.glow > .6;
          f.open = slide(f.open, f.leave, dt, here ? 2.8 : .5);
        }
        return one;
      }
      // the best known figure on our side that was not shown lately and stays in the picture when it comes apart
      function next() {
        const fits = f => L.at(f.middle, 1)[2] > .2 * unit
          && f.stars.every(s => inside(s.g))
          && inside(L.at(f.far.d, f.far.ly));
        const f = list.find(f => fits(f) && !before.includes(f)) || list.find(fits) || null;
        if (f) before.push(f);
        if (before.length > 7) before.shift();
        return f;
      }

      function write() {
        const label = (han, name, more) => ({ key: name, han: v.short ? '' : han, name, ...more });
        // how far a name keeps away from a star
        const air = s => {
          const h = s === s.f.best ? points(s) : s.r;
          return {
            gap: Math.max(8, h * .3 + 5, s.r + 5),
            near: Math.max(5, h * .3 + 3, s.r * .8 + 3),
            tall: Math.max(8, h + 3)
          };
        };
        const told = [],
          sun = label('太阳', 'Sun', {
            strong: true,
            hot: atSun,
            moves: true,
            rank: 0,
            places: [
              ...whole ? [{ id: 0, at: () => [X, Y], gap: 11, near: 7 }] : [],
              ...THREADS.map(n => ({
                id: n,
                thread: [X - 1, Y + Math.min(0, R * n), X + 1, Y + Math.max(0, R * n)],
                at: () => [X, Y + R * n],
                gap: 4,
                sides: [[0, 1], [1, 1], [-1, 1], [1, 0], [-1, 0]].map(([a, b]) => [a, b * Math.sign(n)]),
                cost: whole ? 45 : 0
              }))
            ]
          });
        // while the stars are on their way there are no names
        if (whole || torn > .97) told.push(sun);
        for (const f of whole ? list : [shown]) if (f) told.push(...figure(f));
        if (torn > .97)
          for (const s of new Set(stars.filter(s => LANDMARKS[s.name] && s.f !== shown)))
            if (inside(s.q) && out(s.q) > R * .16)
              told.push(label(LANDMARKS[s.name], s.name, {
                rank: 4,
                places: [{ id: 0, at: w => w.at(s.d, s.ly), ...air(s) }]
              }));
        // how far away the two ends of the lit figure are
        if (shown && Math.max(shown.open, open) > .96)
          for (const s of [shown.near, shown.far])
            if (inside(s.q))
              told.push({
                key: `ly ${shown.name} ${s.name}`,
                name: `${v.short ? '' : s.name + ' '}${about(s.ly)} ly`,
                guest: true,
                rank: -1,
                places: [{ id: 0, at: w => w.at(s.d, s.ly), ...air(s) }]
              });
        const words = sentence();
        if (words) said.push(words.box);
        const room = names(v, put, {
          view: i => i ? lie(v, AHEAD[i]) : L,
          names: told,
          words,
          stars: w => [
            [X - 7 * k, Y - 7 * k, X + 7 * k, Y + 7 * k, 'Sun'],
            ...stars.flatMap(s => boxes(s, w, s.f.name))
          ],
          lines: w => w === L ? list.flatMap(weights) : [],
          taken: [...v.avoid || [], ...mark ? [mark.box] : []],
          dt
        });
        hung = sun.seat || 0;
        return room;

        // the name of a figure stands in its middle, or beside one of its stars and away from the middle
        function figure(f) {
          const m = L.at(f.middle, shell), bright = f === shown;
          if (!bright && m[2] < .06 * large) return [];
          const at = (d, l) => w => bright || w.at(f.middle, 1)[2] > .02 * unit ? w.at(d, l) : null;
          const outer = s => {
            const dx = s.g[0] - m[0], dy = s.g[1] - m[1], l = Math.hypot(dx, dy) || 1;
            return SIDES.filter(([a, b]) => a * dx / l + b * dy / l > .55);
          };
          return [
            label(f.han, f.name, {
              strong: bright,
              hot: f === hot?.f,
              rank: bright ? 1 : 2 + f.known,
              places: [
                { id: 'm', at: at(f.middle, shell), sides: [[0, 0]], inside: true },
                ...f.stars.flatMap((s, i) => s.shared ? [] : { id: i, at: at(s.d, shell), sides: outer(s), ...air(s) })
              ]
            })
          ];
        }
        // what no name may cover. A look ahead sees a star where it is going. One that only passes by does not count
        function boxes(s, w, key) {
          if (w === L && s.t > 0 && s.t < 1) return [];
          const p = w === L ? s.q : w.at(s.d, leave || s.f.leave ? s.ly : shell),
            r = s.r + 1,
            h = s === s.f.best ? s.r * 4 : r,
            all = [];
          if (p[2] > -.12 * large || s.t > .5) all.push([p[0] - r, p[1] - h, p[0] + r, p[1] + h, key, true]);
          if (s.f === shown && s.t > .02) {
            const g = w === L ? s.g : w.at(s.d, shell);
            all.push([g[0] - 3, g[1] - 3, g[0] + 3, g[1] + 3, key, true]);
          }
          return all;
        }
        function weights(f) { // the lines of the lit figure count more, and its lines of sight as well
          const bright = f === shown;
          if (!bright && L.at(f.middle, 1)[2] <= 0) return [];
          const all = f.lines.map(([a, b]) => [f.stars[a].g, f.stars[b].g, bright ? 3 : 1]);
          return bright ? [...all, ...f.stars.map(s => [L.o, s.g, 1])] : all;
        }
        function sentence() {
          const say = (name, ...words) => { v.tell?.(name, words); return v.short ? null : wordsAt(v, L, words[0]); };
          if (atSun) return say('Sun', 'Sun: seen from here the figures are whole', 'From here they are whole');
          if (hot && shown?.glow > .5) return say(shown.name, shown.more, shown.brief);
          if (shown?.glow > .5 && !v.short) return wordsAt(v, L, shown.more);        // a figure that shows itself
          return torn > .5 ? say('', 'Every star at its real distance', 'At their real distances') : null;
        }
      }

      function globe() { // its edge, the seams, the equator of the Earth, and the path of the Sun, which is the ring
        if (fine < .02) return;
        const over = large > R * 1.02 ? c.back : c.front, loud = 1 - torn;
        const great = (P, Q, wide, near, far) => {
          const way = L.ring(P, Q);
          half(c.back, L.o, way, shell, -1, wide, sky(far * fine), clear);
          half(over, L.o, way, shell, 1, wide, sky(near * fine), clear);
        };
        curve(
          c.back,
          LIMB.map(([a, b]) => [X + a * large, Y + b * large]),
          1,
          sky(mix(.3, .7, loud) * fine),
          clear
        );
        for (const g of SEAMS) great(g, UP, .8, mix(.1, .3, loud), mix(.05, .12, loud));
        great(ZERO, [0, 1, 0], .9, mix(.16, .55, loud), mix(.07, .2, loud));
        // at rest the page draws the ring
        if (Math.abs(v.S - 1) > .02) great(ZERO, QUARTER, 1, .7, .3);
        if (!mark) return;
        const t = smooth(.5, 1, torn) * fine;
        half(c.back, L.o, ring, 500, -1, .8, sky(.34 * t), clear);
        half(c.front, L.o, ring, 500, 1, 1, sky(.7 * t), clear, mark.clear);
        mark.draw(c.front, ink(.9 * t));
      }

      // from one star to the next, a little shorter than the way between them. strong(place): how strong it is there
      function thread(p, q, wide, colour, strong) {
        const l = length(p.q, q.q), from = (p.r + 2.6 * k) / l, to = 1 - (q.r + 2.6 * k) / l;
        if (from >= to) return;
        const n = clamp(Math.ceil(l / 60), 1, 9), at = i => p.q.map((u, j) => mix(u, q.q[j], mix(from, to, i / n)));
        for (let i = 0; i < n; i++) {
          const a = at(i), b = at(i + 1), m = a.map((u, j) => (u + b[j]) / 2), t = strong(m);
          if (t > .03) stroke(pen(m), a, b, wide, colour(t), clear);
        }
      }
      function lines(f) {
        const rest = 1 - f.glow, loud = (f.known < 13 ? 1 : .8) * calm(f), t = f.stars[0].t;
        // the lines between the real places all run towards the Sun. There they are light. Outside the ring they end
        const end = m => hush(m) * smooth(1.35, .95, out(m) / R),
          light = m => .5 * smooth(.02, .3, Math.hypot(m[0] - X, m[1] - Y, m[2]) / R) * end(m),
          strong = m => mix(tone(m[2]) * loud * hush(m), light(m), t);
        for (const [a, b] of f.lines) {
          const p = f.stars[a],
            q = f.stars[b],
            wide = mix(.9, 1.4, clamp(.5 + p.q[2] / large, 0, 1)) * mix(1, .7, t);
          if (rest > .03) thread(p, q, wide, s => sky(s * rest), strong);
          if (f.glow > .03 && t > .03) thread(p, q, 1, s => lit(s * f.glow * .7), end);
        }
      }

      function ghost(f) { // the figure as we see it, and the lines of sight that lead from us to its stars
        for (const s of f.stars) {
          const far = out(s.q) / R;
          stroke(c.back, ...part(L.o, s.g, 12 * k / length(L.o, s.g), 1), .8, lit(.5 * f.glow), clear);
          if (s.ly > shell && s.t > .02 && far < 1.5)
            stroke(c.back, s.g, s.q, .8, lit(.4 * f.glow * smooth(1.5, 1.1, far)), clear);
        }
        for (const [a, b] of f.lines) {
          const to = pen(f.stars[a].g);
          to.ribbon([f.stars[a].g, f.stars[b].g], 26 * k, lit(.42 * f.glow), true);
          stroke(to, f.stars[a].g, f.stars[b].g, 1.9 * k, lit(f.glow), clear);
        }
        for (const s of f.stars) {
          const to = pen(s.g);
          to.glow(s.g[0], s.g[1], 17 * k, lit(.8 * f.glow));
          to.dot(s.g[0], s.g[1], 2.3 * k, lit(f.glow));
        }
      }

      function star(s) {
        const [x, y, z] = s.q, to = pen(s.q), tint = TINT[s.type];
        if (x < -40 || x > v.w + 40 || y < -40 || y > v.h + 40) return;
        const t = hush(s.q) * mix(tone(z) * calm(s.f), .92 * smooth(3, 1.1, out(s.q) / R), s.t);
        to.glow(x, y, s.r * 5 + 2, tint(.62 * t));
        if (s === s.f.best) to.light(x, y, points(s) * 1.35, tint(t));
        to.dot(x, y, s.r, tint(t));
      }
    }
  };
}
