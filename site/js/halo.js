/* On the way from the Milky Way to the Local Group: all that flies round our galaxy, out to a million light years.

     halo        the globe of old stars, the star clusters far outside the disc, the two great streams and some thin
                 ones, and the small galaxies, each with the path it came along
     orbiters    where all of this stands. The test looks at it
     naming      how names find their seats
     plus, less, grow, dot, unit, cross, flat, shades, lens, framed    small tools
   shore.js uses these tools too.

   Measured   The stream of the Sagittarius Dwarf: Ramos et al. 2020, and its far half from the old stars that
              Hernitschek et al. 2017 found in it. The thin streams: galstreams (Mateu 2023). The knots of gas: For
              et al. 2014 and Venzmer et al. 2012. The star clusters: Baumgardt & Vasiliev 2021. How the small
              galaxies move: the Local Volume Database v1.1.3 (Pace 2025). How fast the old stars grow fewer, and how
              far out they go: Feng et al. 2024
   By rule    Each single thread and star. How far away the gas is: nobody has measured it yet, so it lies along the
              road that the Small Cloud came, as the stars do that were found in it (Chandra et al. 2023). The paths
              of the small galaxies: where they were in the last 150 million years, if only our galaxy pulls at them

   Places are counted in thousands of light years from the Sun, along the axes of the Earth's equator. */
import { RAD as D, TAU, chance, clamp, mix, smooth } from './draw.js';
import { grown } from './steps.js';
import { globulars } from './galaxy.js';
import { aside, dwarfs, lengthOf, pointing } from './deep.js';

// ---------- the lists
/* The Sagittarius Dwarf falls apart: its stars run ahead of it and lag behind it, once and a half round our galaxy.
   Places along both halves, from the dwarf outwards: right ascension, declination, thousand light years */
const AHEAD = `269 -27 100, 254 -21 122, 243 -16 145, 232 -10 163, 221 -5 171, 211 2 163, 201 8 143, 190 13 120,
  179 19 103, 167 23 86, 154 27 63`;
const BEHIND = `298 -31 81, 316 -30 76, 334 -27 72, 351 -22 71, 6 -15 75, 21 -8 83, 33 -1 93, 44 6 104, 51 10 114,
  58 14 126, 64 16 138, 72 18 159, 80 21 181, 88 25 212, 96 28 254, 105 30 294, 114 31 300, 124 30 290, 133 28 274,
  141 26 258, 150 25 238, 159 23 215, 167 22 196, 175 19 186`;

/* The gas of the two Clouds, in the coordinates that Nidever et al. 2008 laid along it: degrees behind the Large
   Cloud, degrees beside the middle of the stream, thousand light years. First the veil that trails behind them, then
   the arm that has run ahead */
const VEIL = `-9 -5 178, -16 -8 192, -26 -5 201, -38 -2 209, -50 1 221, -62 1 238, -74 -2 262, -86 -5 288, -98 -4 322,
  -110 1 352, -122 5 382, -134 6 408, -146 4 428`;
const ARM = '-9 -5 178, 0 -7 160, 9 -13 135, 20 -19 112, 31 -18 96, 42 -9 88, 53 -2 82, 64 4 78';
/* The thickest knots of the gas: degrees along, degrees beside, size. The first line is about the veil, the second
   about the arm. How far away they are follows from the lists above */
const KNOTS = `-34 2 10, -78 -2 9, -29 -6 8, -31 2 7, -53 -2 7, -28 -6 6, -24 -4 6, -44 4 5, -24 -2 5, -43 -7 5,
  -32 1 5, -23 -10 5, -26 -1 5, -22 -8 4, -47 0 4, -51 -1 4, -44 2 4, -49 5 4, -39 -4 4, -50 2 4, -32 -1 4,
  -24 5 4, -72 5 4, -48 -3 4, -39 -6 4, -37 4 4, -64 -2 3, -67 6 3, -70 6 3, -72 -1 3, -66 -6 3, -54 7 3, -68 3 2,
  53 -12 10, 56 8 8, 26 -27 8, 15 -21 7, 28 -33 6, 42 -15 6, 43 5 6, 6 -14 6, 15 -24 6, 8 -1 4, 49 13 4, 62 2 4,
  35 -5 4, 16 -4 4, 59 9 3, 12 22 3, 23 29 3, 6 29 3, 62 10 3, 46 -10 3, 43 0 3, 45 -14 3, 23 -27 3, 24 30 3`;

/* Thin streams, each the last of a star cluster or of a small galaxy. Their names show when the pointer is at them.
   Add one by adding a line, with a name that nothing else has:
   Han name | name | places along it: right ascension, declination, thousand light years | one true thing */
const THREADS = [
  '孤儿星流|Orphan Stream|328 -51 119, 313 -65 91, 245 -76 67, 181 -50 54, 165 -11 59, 156 14 83, 150 30 111, '
  + '145 42 140, 141 51 172|Nobody knows for sure from which galaxy it came',
  '|GD-1|123 -10 30, 128 2 28, 134 14 26, 142 28 25, 153 40 25, 168 50 27, 186 56 30, 204 58 34, 220 58 38|'
  + 'What is left of a star cluster that came undone',
  '|Palomar 5 Stream|242 7 72, 235 4 71, 229 0 67, 225 -5 62|A star cluster that is coming undone',
  '悟空|Wukong|145 0 53, 170 -1 51, 191 10 56, 211 21 59, 235 28 59, 260 26 59, 281 17 61, 299 5 62, 316 -6 53|'
  + 'What is left of a small galaxy, named after the Monkey King',
  '|Cetus Stream|13 30 86, 16 17 97, 20 4 105, 23 -8 109, 26 -21 112, 29 -33 113, 33 -45 114, 38 -56 114, '
  + '47 -68 114|What is left of a small galaxy that was torn again and again',
  '|ATLAS Stream|9 -20 62, 17 -25 68, 25 -30 75, 31 -34 83|'
  + 'Bent at one end, perhaps when the Sagittarius Dwarf flew past',
  '|Phoenix Stream|20 -55 57, 23 -52 57, 25 -48 57, 27 -44 57|'
  + 'What is left of a star cluster with less iron than any that still flies round us',
  '|Indus Stream|324 -52 54, 331 -56 54, 340 -61 54, 350 -64 54|'
  + 'What is left of a small galaxy that had a star cluster of its own'
];

/* The star clusters beyond the ring of the Milky Way. galaxy.js knows all the nearer ones. Add one by adding a line:
   name | longitude and latitude in the Milky Way | thousand light years | ten thousand suns | one true thing
   With a ! before it the name is there while there is room, without it when the pointer is near */
const FAR_OUT = [
  '!NGC 2419|180.37|25.24|289|78|Once taken for a wanderer between the galaxies',
  '!AM 1|258.36|-48.47|388|2|',
  '!Palomar 4|202.31|71.8|331|1.5|',
  'Palomar 3|240.14|41.86|309|1.8|',
  'Eridanus|218.11|-41.33|276|.93|',
  'Crater|274.81|47.85|480|1.2|The farthest star cluster of our galaxy',
  'Palomar 14|28.75|42.19|240|1.9|',
  'Sagittarius II|18.94|-22.89|217|3|',
  'Pyxis|261.32|6.99|119|3.2|',
  'Palomar 15|18.85|24.34|144|5.2|',
  '!NGC 7006|63.77|-19.41|128|13|',
  'Whiting 1|161.62|-60.64|100|.14|',
  'Palomar 2|170.53|-9.07|85|22|',
  'NGC 6229|73.64|40.31|98|25|',
  'NGC 5694|331.06|30.36|114|27|',
  'NGC 5824|332.56|22.07|103|75|',
  'Palomar 13|87.1|-42.7|77|.28|',
  'NGC 7492|53.39|-63.48|80|2|',
  'NGC 5634|342.21|49.26|85|25|',
  'Arp 2|8.54|-20.79|94|3.9|',
  'NGC 4147|252.85|77.19|60|4.5|',
  'Terzan 8|5.76|-24.56|90|7.6|',
  'M79|227.23|-29.35|43|18|',
  'M53|332.96|79.76|60|50|',
  'M54|5.61|-14.09|86|160|The heart of the Sagittarius Dwarf',
  'NGC 1261|270.54|-52.12|53|17|',
  'Ruprecht 106|300.89|11.67|68|3.4|',
  'NGC 5053|335.7|78.95|57|6.3|',
  'Palomar 5|.84|45.86|72|1.3|'
];

/* How the small galaxies move, as it was measured. Where they are stands in the list of deep.js. Add one by adding
   it there and here: name, millionths of an arc second a year towards the east and towards the north, km away from
   us every second */
const MOVES = `LMC 1910 229 262, SMC 830 -1210 146, Sagittarius Dwarf -2679 -1394 140, Sculptor Dwarf 100 -158 111,
  Fornax Dwarf 381 -359 55, Draco Dwarf 44 -188 -292, Ursa Minor Dwarf -120 71 -246, Carina Dwarf 532 127 223,
  Sextans Dwarf -409 37 224, Leo I -63 -111 286, Leo II -143 -130 79, Canes Venatici I -96 -116 30,
  Crater II -72 -112 89, Antlia II -93 100 289, Segue 1 -2102 -3375 203, Reticulum II 2377 -1379 64,
  Hercules Dwarf -35 -339 45, Boötes I -385 -1068 103, Draco II 1043 879 -342, Hydrus I 3781 -1496 80,
  Carina III 3095 1395 285, Triangulum II 575 112 -382, Ursa Major II 1731 -1906 -118, Segue 2 1446 -322 -41,
  Carina II 1885 133 477, Willman 1 299 -1097 -13, Bootes II -2426 -414 -128, Coma Berenices 423 -1721 94,
  Pictor II 1160 1180 327, Tucana IV 534 -1707 16, Bootes III -1176 -890 191, Tucana V -140 -1180 -35,
  Grus II 384 -1484 -110, Tucana II 911 -1280 -125, Eridanus IV 250 -100 -32, DELVE 2 970 -950 130,
  Horologium I 847 -607 113, Phoenix II 507 -1199 32, Pegasus IV 330 -210 -271, Ursa Major I -401 -613 -58,
  Bootes V -230 -290 -10, Aquarius II -179 -466 -65, Centaurus I -140 -190 45, Grus I 69 -248 -144,
  Leo IV -192 -69 130`;

// what the two great streams and the globe of old stars say about themselves
const SIGNS = {
  sand: { han: '人马座星流', name: 'Sagittarius Stream', more: 'A small galaxy that ours is pulling apart', strong: true },
  gas: { han: '麦哲伦流', name: 'Magellanic Stream', more: 'Gas that the two Clouds have lost', strong: true },
  globe: { han: '银晕', name: 'Galactic Halo', more: 'Old stars all round us, out to a million light years' }
};

// these small galaxies have their names while there is room, on a phone only the first three; the others when the
// pointer is near
const TOLD = [
  'LMC', 'SMC', 'Sagittarius Dwarf', 'Sculptor Dwarf', 'Fornax Dwarf', 'Draco Dwarf', 'Ursa Minor Dwarf',
  'Carina Dwarf', 'Sextans Dwarf', 'Leo I', 'Leo II'
];

// ---------- small tools
export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const less = (a, b) => plus(a, b, -1);
export const grow = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = a => grow(a, 1 / (Math.hypot(...a) || 1));
export const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const numbers = text => text.split(',').map(p => p.trim().split(/\s+/).map(Number));
const row = text => text.split('|');
const bell = any => Math.sqrt(-2 * Math.log(any() + 1e-9)) * Math.cos(TAU * any());

// one ink in 65 strengths, so that a picture does not have to mix thousands of new ones
export const shades = (r, g, b) => {
  const all = Array.from({ length: 65 }, (_, i) => [r, g, b, i / 64]);
  return k => all[k <= 0 ? 0 : k >= 1 ? 64 : k * 64 + .5 | 0];
};

/* v.at() makes a new list for every place. With thousands of places we ask it only for the Sun and for one step along
   each axis, and work out all the others from that. This is exact, because the picture has no perspective. Places are
   counted in units of so many light years */
export function lens(v, size) {
  const o = v.at([0, 0, 0]);
  const [a, b, d] = [[size, 0, 0], [0, size, 0], [0, 0, size]].map(p => less(v.at(p), o));
  const way = ([x, y, z]) => [0, 1, 2].map(i => x * a[i] + y * b[i] + z * d[i]);
  return {
    o,                                                                // the Sun on the screen
    way,                                                              // where a step in space leads on the screen
    to: p => plus(way(p), o),                                         // where a place lies on the screen
    all(P, Q, from = o) {                                             // the same for a long row of numbers
      for (let i = 0; i < P.length; i += 3) {
        const x = P[i], y = P[i + 1], z = P[i + 2];
        Q[i] = from[0] + x * a[0] + y * b[0] + z * d[0];
        Q[i + 1] = from[1] + x * a[1] + y * b[1] + z * d[1];
        Q[i + 2] = from[2] + x * a[2] + y * b[2] + z * d[2];
      }
      return Q;
    }
  };
}
// a long row of numbers, and the room for where they lie on the screen
export const flat = P => ({ P: Float32Array.from(P.flat()), Q: new Float32Array(P.length * 3) });

// a pen that leaves out what lies outside the window. out: whether a round thing does
export const framed = (pen, { w, h }) => {
  const out = (x, y, r) => x < -r || x > w + r || y < -r || y > h + r;
  return {
    out,
    dot(x, y, r, ink) { if (!out(x, y, r)) pen.dot(x, y, r, ink); },
    glow(x, y, r, ink) { if (!out(x, y, r)) pen.glow(x, y, r, ink); },
    ribbon(P, wide, ink, soft) { if (P.some(([x, y]) => !out(x, y, 60))) pen.ribbon(P, wide, ink, soft); }
  };
};

/* Names that look for their own seats, so that they cover nothing. The important ones choose first. A name keeps its
   seat until another one is much better, and comes slowly to the new one.
     const names = naming()            once, for a layer
     const say = names(v, put, [x, y])  for each picture. Names rather stand on the side that points away from x, y
     say(key, n)    n = { han, name, x, y, ask: whether it shows, 0 to 1. A name is there or not there: it needs more
                    than a half, and comes and goes quickly } and, if needed:
                      w, h     how far the thing reaches to each side, and up and down
                      more     what it says when the pointer is at it; told: it always says that, if there is room
                      quiet    its name shows only when the pointer is at it
                      rank     small numbers choose first; strong: larger letters
                      seats    [x, y, part, cost]: other seats than those round the thing, with the start of the name
                               (part 0), its middle (.5) or its end (1) at x. Such a name never lies over a line
     say.full       boxes [left, top, right, bottom] in which something stands
     say.lines      boxes through which a line runs: a name may touch one of them, but rather not
     say.done()     gives 16 names a seat, on a phone 8, or fewer where all that is left is bad */
export function naming() {
  const stood = new Map(), meet = pointing();                         // where each name stood last, and since when
  // how many boxes of a list a box meets, or comes nearer to than gap. Its own thing does not count
  const hits = (list, [a, b, c, d], gap, most, own = null) => {
    let n = 0;
    for (const q of list)
      if (a < q[2] + gap && c > q[0] - gap && b < q[3] + gap && d > q[1] - gap && q[4] !== own && ++n >= most) break;
    return n;
  };
  return (v, put, [ox, oy]) => {
    // f: how large the letters are, high: how far it is from the middle of a name to its top
    const all = [], full = [], lines = [], told = [], f = v.type ?? 1, high = 8 * f;
    const words = v.avoid.map(([a, b, c, d]) => [a, b < 99 ? 0 : b, c, d]);   // nothing stands over those of the page
    const open = ([a, b, c, d]) => {                                  // is it free, and not before her?
      if (a < 6 || c > v.w - 6 || b < 14 || d > v.h - 6 || hits(words, [a, b, c, d], 12, 1)) return false;
      const n = Math.ceil((c - a) / 60);
      for (let i = 0; i <= n; i++) {
        const x = mix(a - 26, c + 26, i / n);
        if (v.shade(x, b - 4) > .3 || v.shade(x, d + 4) > .3) return false;
      }
      return true;
    };
    // the seats round a thing, and what they cost: the outer side is cheap, the inner one dear
    const round = ({ x, y, w, h }) => {
      const out = clamp((x - ox) / 90, -1, 1), up = clamp((oy - y) / 90, -1, 1);
      const beside = [[1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]].map(([a, b]) => [
        x + a * (b ? w * .7 + 6 : w + 8),
        y + b * (h * .7 + high + 1),
        (1 - a) / 2,
        1.4 - 1.4 * a * out + (b ? .7 + .3 * b * up : 0)
      ]);
      // over it and under it, where the name may reach out more to one side
      const over = [.5, .35, .65, .2, .8, .05, .95].flatMap(part => [-1, 1].map(b =>
        [x, y + b * (h + high + 5), part, 2.2 + .3 * b * up + Math.abs(part - .5)]));
      return [...beside, ...over];
    };
    const say = (key, n) => {
      const ask = smooth(.35, .65, n.ask);
      if (ask < .02 || n.x < -99 || n.x > v.w + 99 || n.y < -99 || n.y > v.h + 99) return;
      all.push({ x: 0, y: 0, w: 3, h: 3, more: '', rank: 5, ...n, ask, key, han: v.short ? '' : n.han });
    };
    say.full = full;
    say.lines = lines;
    say.done = () => {
      let room = v.short ? 8 : 16, hot = null, least = 34;            // for so many names, and what the pointer is at
      const met = meet(v.mouse, all.filter(n => n.more), key => stood.get(key)?.box);
      for (const n of all) {
        const { x, y, w, h } = n;
        if (!n.seats && (!n.quiet || w > 4)) full.push([x - w, y - h, x + w, y + h, n.key]);
        if (!v.mouse || !n.more || n.seats && n !== met) continue;
        const [a, b] = [Math.abs(x - v.mouse[0]), Math.abs(y - v.mouse[1])];
        const far = n === met ? -1 : Math.hypot(Math.max(0, a - w), Math.max(0, b - h)) + .1 * Math.hypot(a, b);
        if (far < least) [least, hot] = [far, n];
      }
      for (const n of all.sort((a, b) => (b === hot) - (a === hot) || a.rank - b.rank)) {
        const { key, rank, strong } = n, asked = n === hot, old = stood.get(key);
        stood.delete(key);
        if (!asked && (n.quiet || !room)) continue;
        const seats = n.seats || round(n), [most, dear] = n.seats ? [1, 99] : [5, .5];
        const limit = n.seats || asked ? 50 : 3.4, speaks = n.more && (n.told || asked);
        /* What stands there already keeps a name away, and so do the names that would stand in rows with it: nobody
           could tell whose they are. Only what is asked for may lie over other things, if it must */
        const taken = box => (asked ? hits(full, box, 3, 5, key) * 1.5 : hits(full, box, 3, 1, key) * 99)
          + hits(told, box, 9, 2) * .9;
        let best = null;
        for (const [more, unsaid] of speaks ? [[n.more, 0], ['', asked ? 9 : 1.5]] : [['', 0]]) {
          if (best?.price < unsaid) break;                            // to leave the rest unsaid costs more
          const long = lengthOf(n, more) * f;
          seats.forEach(([x, y, part, cost], i) => {
            const box = [x - long * part, y - high, x + long * (1 - part), y + high];
            const kept = (old?.i === i ? 1.3 : 0) + (old?.more === more ? 1.2 : 0);
            const least = cost + unsaid - kept;
            if (best && least >= best.price || !open(box)) return;
            const price = least + taken(box) + hits(lines, box, 1, most) * dear;
            if (price < (best?.price ?? limit)) best = { price, i, more, box, seat: [x, y, part] };
          });
        }
        if (!best) continue;
        const { i, more, box, seat } = best, since = old?.i === i ? old.since : v.time;
        full.push(box);
        told.push(box);
        room--;
        stood.set(key, { i, more, since, box: box.map((q, i) => q - (i % 2 ? n.y : n.x)) });
        const ask = n.ask * (v.time ? smooth(-.05, .4, v.time - since) : 1);
        put(key, { han: n.han, name: n.name, more, seat, rank, strong, ask });
      }
    };
    return say;
  };
}

/* A course through space: a smooth curve through the places K, in n pieces, and at each of its points two directions
   across it. One lies in the plane of the stream, the other, up, stands on that plane. piece: how long one piece is,
   about. before: the place from which it comes, so that the two halves of a stream join without a bend */
function course(K, n, up, before = K[0]) {
  const at = i => i < 0 ? before : K[Math.min(i, K.length - 1)], points = [];
  for (let i = 0; i <= n; i++) {
    const f = i / n * (K.length - 1), j = Math.min(K.length - 2, Math.floor(f)), t = f - j;
    const [a, b, c, d] = [at(j - 1), at(j), at(j + 1), at(j + 2)];
    points.push([0, 1, 2].map(m => b[m] + .5 * t * (c[m] - a[m]
      + t * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + t * (3 * (b[m] - c[m]) + d[m] - a[m])))));
  }
  const steps = points.map((_, i) => less(points[Math.min(n, i + 1)], points[Math.max(0, i - 1)]));
  const piece = steps.reduce((sum, p) => sum + Math.hypot(...p) / 2 / n, 0);
  return { n, points, piece, on: flat(points), side: flat(steps.map(p => unit(cross(up, p)))), up };
}

/* The threads and the stars of a stream, given as distances from its course: tight at the body from which they come,
   loose at the far end, where one thread after the other tears off.
   wide(t): how far they stray at t, 0 at the body and 1 at the end; thin: how much less they stray upwards; crowd:
   more than 1 when most of the stars are near the body */
function skein(any, C, { threads, stars, wide, thin = .6, crowd = .85 }) {
  const lines = Array.from({ length: threads }, (_, j) => {
    const a = any() * TAU, out = Math.sqrt((j + .3) / threads), sway = any() * TAU, beat = 3 + any() * 4;
    const end = j < 2 ? 1 : mix(.45, 1, any()), hole = any(), long = .04 + any() * .08, strong = mix(.35, 1, any());
    const off = [], light = [];
    for (let i = 0; i <= C.n * end; i++) {
      const t = i / C.n, w = wide(t), turn = a + t * 1.6;
      off.push([
        w * (out * Math.cos(turn) + .3 * Math.sin(sway + t * beat)),
        w * thin * (out * Math.sin(turn) + .3 * Math.cos(sway + t * beat * 1.3))
      ]);
      const thinner = 1 - .8 * smooth(long, 0, Math.abs(t - hole));   // here and there a thread is nearly torn
      light.push(strong * smooth(0, .03, t) * smooth(end, end - .22, t) * thinner);
    }
    return { off, light };
  });
  const dots = Array.from({ length: stars }, () => {
    const t = any() ** crowd, w = wide(t) * .7;
    return { t, off: [bell(any) * w, bell(any) * w * thin], size: .45 + any() ** 4 * 1.1, light: .3 + any() * .7 };
  });
  return { lines, dots };
}

/* Everything that flies round the Milky Way */
export function orbiters({ equatorial, galactic, CENTRE }) {
  const any = chance(7), home = grow(CENTRE, .001), UP = galactic(0, 90);
  const place = ([ra, dec, far]) => equatorial(ra, dec, far);
  // the directions at a place of the sky: out to it, and east and north of it
  const facing = (ra, dec) => {
    const [a, d] = [ra * D, dec * D];
    return {
      out: equatorial(ra, dec),
      east: [-Math.sin(a), Math.cos(a), 0],
      north: [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)]
    };
  };

  // the stream of the Sagittarius Dwarf. All of it lies nearly in one plane, which stands upright on our disc
  const torn = dwarfs.find(g => g.name === 'Sagittarius Dwarf'), body = place([torn.ra, torn.dec, torn.far]);
  const ahead = [body, ...numbers(AHEAD).map(place)], behind = [body, ...numbers(BEHIND).map(place)];
  const pole = unit(cross(less(behind[8], home), less(behind[14], home)));

  // the gas of the Clouds, along the coordinates of the stream
  const along = galactic(188.5, -7.5), Y = unit(cross(along, galactic(280.47, -32.75))), X = cross(Y, along);
  const inStream = ([l, b, far]) => {
    const [x, y, z] = [Math.cos(b * D) * Math.cos(l * D), Math.cos(b * D) * Math.sin(l * D), Math.sin(b * D)];
    return grow(plus(plus(grow(X, x), Y, y), along, z), far);
  };
  const VEILS = numbers(VEIL), ARMS = numbers(ARM);
  // how far away the gas is at so many degrees along the stream
  const farAt = l => {
    const list = l < -9 ? VEILS : ARMS, up = l < -9 ? -1 : 1;
    const i = clamp(list.findIndex(p => p[0] * up >= l * up), 1, list.length - 1), [p, q] = [list[i - 1], list[i]];
    return mix(p[2], q[2], clamp((l - p[0]) / (q[0] - p[0]), 0, 1));
  };
  const [veil, arm] = [VEILS, ARMS].map(K => K.map(inStream));
  const knots = numbers(KNOTS).map(([l, b, size]) => ({ at: inStream([l, b, farAt(l)]), size }));

  /* The small galaxies, and where each of them was. We step back in time, half a million years at once, and our
     galaxy pulls with the force that keeps the outer stars at 230 km a second near the Sun, a little less far out */
  const KM = .0033356;                                                // 1 km a second is so far in a million years
  const sun = plus(plus(grow(galactic(0, 0), 12.9), galactic(90, 0), 245.6), UP, 7.8);
  const moves = new Map(MOVES.split(',').map(s => {
    const [, name, a, b, c] = s.trim().match(/^(.*?) (-?\d+) (-?\d+) (-?\d+)$/);
    return [name, [+a, +b, +c]];
  }));
  const path = (g, at) => {
    const [a, b, c] = moves.get(g.name), { out, east, north } = facing(g.ra, g.dec), far = g.far / 3.2616 * .00474;
    let v = plus(plus(plus(sun, east, a * far), north, b * far), out, c), p = less(at, home);
    const P = [at], pull = () => {
      const r = Math.hypot(...p);
      return grow(p, -((230 * (r / 26) ** -.12) ** 2) / r / r * KM);
    };
    for (let i = 1; i <= 300; i++) {
      v = plus(v, pull(), -.5);
      p = plus(p, v, -.5 * KM);
      if (i % 30 === 0) P.push(plus(p, home));
    }
    return P;
  };
  const words = (far, fact) => `${far},000 light years${fact && '. '}${fact}`;
  const companions = dwarfs.filter(g => g.far < 1300).map(g => {
    const at = place([g.ra, g.dec, g.far]);
    return { ...g, at, more: words(g.far, g.fact), path: moves.has(g.name) ? path(g, at) : null };
  });
  const clusters = FAR_OUT.map(row).map(([name, l, b, far, weight, fact]) => ({
    name: name.replace('!', ''),
    told: name[0] === '!',
    at: galactic(+l, +b, +far),
    weight: +weight,
    more: words(far, fact || 'A star cluster')
  }));
  const threads = THREADS.map(row).map(([han, name, places, more]) => (
    { han, name, K: numbers(places).map(place), more }
  ));
  return { home, UP, facing, pole, ahead, behind, along, veil, arm, knots, threads, companions, clusters };
}

function layer({ equatorial, galactic, CENTRE }) {
  const any = chance(7), w = orbiters({ equatorial, galactic, CENTRE }), { home, UP } = w;
  const GOLD = shades(255, 208, 138), PEARL = shades(255, 238, 212), COOL = shades(164, 200, 255);
  const WHITE = shades(236, 243, 255);

  // the two streams, each in two halves
  const half = (K, other, n, up, look) => {
    const C = course(K, n, up, other[1]);
    return { C, ...skein(any, C, look) };
  };
  const { pole, along } = w;
  const ahead = half(w.ahead, w.behind, 48, pole, { threads: 7, stars: 140, wide: t => 3 + 15 * t ** .5 });
  const behind = half(w.behind, w.ahead, 80, pole, { threads: 8, stars: 210, wide: t => 3 + 20 * t ** .7 });
  const veil = half(w.veil, w.arm, 48, along, { threads: 8, stars: 60, wide: t => 8 + 30 * t, thin: 1, crowd: 1.4 });
  const arm = half(w.arm, w.veil, 28, along, { threads: 4, stars: 20, wide: t => 7 + 12 * t, thin: 1 });
  // each knot of gas is a small heap of three puffs
  const puffs = w.knots.flatMap(({ at, size }) => [1, .62, .4].map((r, i) => {
    const beside = plus(at, [bell(any), bell(any), bell(any)], i ? size * 1.15 : 0);
    return { at: beside, r: size * 1.5 * r, light: (.1 + size * .024) * (1 + i * .3) };
  }));
  const heaps = flat(puffs.map(p => p.at));
  const threads = w.threads.map(s => ({ ...s, C: course(s.K, (s.K.length - 1) * 3, UP) }));

  // from the middle of the galaxy: away from the Sun, along the way it flies, and up
  const inDisc = (a, b, up) => plus(plus(plus(home, galactic(0, 0), a), galactic(90, 0), b), UP, up);

  /* The globe of old stars. They grow fewer with the power 4.09 of the distance. We sow them more evenly, and a point
     near the middle stands for more of them and shines brighter. They are of the kind that swells and shrinks twice a
     day, quickly up and slowly down: by this beat one knows how bright they are, and so how far away */
  const old = Array.from({ length: 300 }, () => {
    const r = 62 / (1 - any() * .75) ** 2, a = any() * TAU, z = any() * 2 - 1;
    const s = Math.sqrt(1 - z * z), low = mix(.75, 1, smooth(60, 250, r));
    return {
      at: inDisc(Math.cos(a) * s * r, Math.sin(a) * s * r, z * r * low),
      light: (r / 62) ** -.3 * (.55 + .45 * any()),
      beat: any(),
      slow: 5 + any() * 4
    };
  });
  const stars = flat(old.map(p => p.at));

  const inner = flat(globulars.map(p => inDisc(-p[0], p[1], p[2])));
  const paths = w.companions.filter(g => g.path).map(g => flat(g.path));

  /* The two Clouds as we see them: a bar, one arm that starts at its end, and a loose disc round both. size: from the
     middle to the rim, in thousand light years; lie: where the bar points, from north over east; tilt: how far the
     disc leans; thick: how thick it is, in parts of its size */
  const cloud = (name, n, size, lie, tilt, thick) => {
    const g = w.companions.find(g => g.name === name), { out, east, north } = w.facing(g.ra, g.dec);
    const [c, s] = [Math.cos(lie * D), Math.sin(lie * D)], [cs, sn] = [Math.cos(tilt * D), Math.sin(tilt * D)];
    const u = plus(grow(north, c), east, s), across = plus(plus(grow(north, -s * cs), east, c * cs), out, sn);
    const inIt = (x, y, up = 0) => plus(plus(plus(g.at, u, x * size), across, y * size), out, up * size);
    const dots = Array.from({ length: n }, (_, i) => {
      const kind = i % 10, t = any(), up = bell(any) * thick, size = .45 + any() ** 5 * 1.2;
      if (kind < 2) return { at: inIt((t * 2 - 1) * .44, bell(any) * .06, up * .5), light: .95, size };
      const inArm = kind < 6, a = t * (inArm ? 2.4 : TAU);
      const r = inArm ? .44 * Math.exp(a * .33) + bell(any) * .07 : -Math.log(any() * any() + .02) * .26;
      return { at: inIt(Math.cos(a) * r, Math.sin(a) * r, up), light: mix(.95, .4, inArm ? t : r), size };
    });
    return { g, size, dots, bar: [-.46, -.16, .16, .46].map(t => inIt(t, 0)), ...flat(dots.map(d => d.at)) };
  };
  const clouds = [cloud('LMC', 150, 16.1, 139, 35, .1), cloud('SMC', 60, 9.4, 45, 60, .3)];
  const broad = { LMC: 7, SMC: 5, 'Sagittarius Dwarf': 5 };           // the name keeps so far away from the middle

  // a stream: its haze, its threads, and its stars, which run slowly along it
  function run(pen, L, k, { C, lines, dots }, { haze, line, star, strong, wide, flow, time }) {
    const P = L.all(C.on.P, C.on.Q), S = L.all(C.side.P, C.side.Q, [0, 0, 0]), M = L.way(C.up);
    const at = (i, [a, b]) => {
      const j = i * 3;
      return [P[j] + S[j] * a + M[0] * b, P[j + 1] + S[j + 1] * a + M[1] * b];
    };
    const hidden = i => pen.out(P[i * 3], P[i * 3 + 1], wide(1) * k + 40);
    let from = 0, to = C.n;                                           // the piece of it that lies in the window
    while (from < to && hidden(from + 2)) from += 2;
    while (to > from && hidden(to - 2)) to -= 2;
    for (let i = from + 1; i < to; i += 2) {                          // where it comes towards us the glows lie close
      const t = i / C.n, j = i * 3, r = wide(t) * k, step = Math.hypot(P[j + 3] - P[j - 3], P[j + 4] - P[j - 2]);
      pen.glow(P[j], P[j + 1], r, haze(strong * .2 * smooth(1.04, .7, t) * clamp(step / r * 2.2, .3, 1)));
    }
    const hop = C.piece * k < 20 ? 2 : 1;                             // when it is small half of the points will do
    for (const { off, light } of lines) {
      const T = [];
      for (let i = from; i < off.length && i <= to; i += hop) T.push(at(i, off[i]));
      if (T.length > 1) pen.ribbon(T, .8, i => line(strong * .62 * light[from + i * hop]));
    }
    for (const s of dots) {
      const t = (s.t + time * flow + 1) % 1, f = t * (C.n - 1), i = Math.floor(f);
      if (i < from || i >= to) continue;
      const [p, q] = [at(i, s.off), at(i + 1, s.off)], light = s.light * smooth(0, .02, t) * smooth(1, .85, t);
      pen.dot(mix(p[0], q[0], f - i), mix(p[1], q[1], f - i), s.size, star(strong * light));
    }
  }

  const names = naming();
  return {
    // All of it is drawn with the pen for what lies behind: she stands in front, and no line may cross her face
    draw(c, v, put) {
      const L = lens(v, 1000), k = v.scale * 1000, R = v.px, pen = framed(c.back, v), [x, y] = L.to(home);
      const mine = 1 - smooth(14, 2.5, grown(4, v.z));                // the step of the Local Group takes over
      // the names of the streams stay a little longer than all the others, which the next step says again
      const last = smooth(3.74, 3.66, v.z), lesser = smooth(3.66, 3.6, v.z);
      const close = smooth(.7, 1.6, k), quiet = aside(v);
      const nearer = deep => 1 + .2 * clamp(deep / R, -1, 1);

      const say = names(v, put, [x, y]);
      // what is left of a name when its place comes close to the middle of the picture, where the next one waits
      const free = (X, Y) => smooth(.25, .36, Math.hypot(X - x, Y - y) / R);

      // the glow of the globe, and its stars
      for (const [r, a] of [[70, .2], [260, .2], [1000, .24 * smooth(1.2, .5, k)]]) pen.glow(x, y, r * k, WHITE(a));
      L.all(stars.P, stars.Q);
      old.forEach(({ light, beat, slow }, i) => {
        const j = i * 3, t = (beat + v.time / slow) % 1, pulse = smooth(0, .12, t) * Math.exp(-2.6 * t);
        const size = (.7 + .6 * pulse) * nearer(stars.Q[j + 2]);
        pen.dot(stars.Q[j], stars.Q[j + 1], size, WHITE(light * (.42 + .8 * pulse)));
      });

      if (close > .08) for (const { C, han, name, more } of threads) {
        const Q = L.all(C.on.P, C.on.Q), P = C.points.map((_, i) => [Q[i * 3], Q[i * 3 + 1]]);
        const far = p => v.mouse ? Math.hypot(p[0] - v.mouse[0], p[1] - v.mouse[1]) : 99;
        const [X, Y] = P.reduce((a, b) => far(b) < far(a) ? b : a), strong = far([X, Y]) < 34 ? .9 : .45;
        pen.ribbon(P, .8, i => PEARL(strong * close * smooth(0, .15, i / C.n) * smooth(1, .85, i / C.n)));
        say(name, { han, name, more, x: X, y: Y, ask: close, quiet: true });
      }

      const sandy = { time: v.time, haze: GOLD, line: GOLD, star: PEARL, strong: 1 };
      run(pen, L, k, behind, { ...sandy, wide: t => 18 + 40 * t, flow: -.0009 });
      run(pen, L, k, ahead, { ...sandy, wide: t => 18 + 26 * t, flow: .0014 });
      const gassy = { time: v.time, haze: COOL, line: COOL, star: WHITE, strong: .9 };
      run(pen, L, k, veil, { ...gassy, wide: t => 30 + 50 * t, flow: .0008 });
      run(pen, L, k, arm, { ...gassy, wide: t => 26 + 14 * t, flow: .001 });
      L.all(heaps.P, heaps.Q);
      puffs.forEach(({ r, light }, i) =>
        pen.glow(heaps.Q[i * 3], heaps.Q[i * 3 + 1], Math.max(2, r * k), COOL(light)));

      // what is left of the dwarf itself: drawn out along its own road
      const A = ahead.C.on.Q, B = behind.C.on.Q, [dx, dy] = [A[6] - B[6], A[7] - B[7]];
      const long = Math.max(1, 8 * k / Math.hypot(dx, dy));
      for (const [l, wide, a] of [[1, 9, .5], [.55, 5, .6]]) pen.ribbon(
        [-1, -.6, -.2, .2, .6, 1].map(t => [A[0] + dx * long * l * t, A[1] + dy * long * l * t]),
        i => wide * k * [0, .75, 1, 1, .75, 0][i] + 2,
        () => PEARL(a * mine),
        true
      );

      if (mine > .02) for (const { g, size, dots, bar, P, Q } of clouds) {
        const [X, Y] = L.to(g.at), here = mine * quiet(X, Y);
        L.all(P, Q);
        pen.glow(X, Y, size * k * 1.6, COOL(.4 * here));
        pen.glow(X, Y, size * k * .75, WHITE(.3 * here));
        pen.ribbon(bar.map(L.to), i => size * k * [.1, .34, .34, .1][i] + 1, () => PEARL(.7 * here), true);
        dots.forEach((d, i) => pen.dot(Q[i * 3], Q[i * 3 + 1], d.size, WHITE(d.light * here)));
      }

      // the star clusters: small round points with a glow. The nearer ones only when the Milky Way has let go of them
      const inside = 1 - smooth(.012, .12, grown(3, v.z));
      if (inside > .02) {
        L.all(inner.P, inner.Q);
        for (let i = 0; i < inner.Q.length; i += 3) pen.dot(inner.Q[i], inner.Q[i + 1], .7, PEARL(.6 * inside));
      }
      for (const { name, told, more, weight, at } of w.clusters) {
        const [X, Y, d] = L.to(at), r = (1 + Math.min(1, weight ** .33 * .22)) * nearer(d);
        pen.glow(X, Y, r * 5, PEARL(.3));
        pen.dot(X, Y, r, PEARL(.95));
        say(name, { name, more, x: X, y: Y, ask: lesser * free(X, Y), quiet: !told || v.short });
      }

      // the small galaxies and the way they came: a tail of 80 px at the most
      for (const { P, Q } of paths) {
        L.all(P, Q);
        const T = [], far = [];
        for (let i = 0, s = 0; i < P.length && s < 80; i += 3) {
          if (i) s += Math.hypot(Q[i] - Q[i - 3], Q[i + 1] - Q[i - 2]);
          T.push([Q[i], Q[i + 1]]);
          far.push(s);
        }
        const all = Math.min(80, far.at(-1));
        pen.ribbon(T, .9, i => COOL(.6 * Math.max(0, 1 - far[i] / all) ** 1.4));
      }
      for (const { han, name, more, rank, M, at } of w.companions) {
        const [X, Y, d] = L.to(at), r = clamp(.8 + (-M - 1) * .09, .9, 2.2) * nearer(d);
        const told = TOLD.indexOf(name), silent = told < 0 || v.short && told > 2, w = 3 + (broad[name] || 0) * k;
        const ask = lesser * (broad[name] ? 1 : free(X, Y));
        say(name, { han, name, more, x: X, y: Y, w, h: w, ask, rank: 3 + rank, quiet: silent });
        if (M < -16) continue;                                        // these are the two Clouds
        pen.glow(X, Y, r * 5, COOL(.35 * mine));
        pen.dot(X, Y, r, WHITE(mine));
      }

      // no name stands over the Milky Way itself, and rather none over a stream
      say.full.push([x - 54 * k, y - 43 * k, x + 54 * k, y + 43 * k]);
      for (const [{ n, on: { Q } }, wide] of [[behind.C, 10], [ahead.C, 10], [veil.C, 17], [arm.C, 13]])
        for (let i = 0; i < n * 3; i += 3) {
          const [a, b, c, d] = [Q[i], Q[i + 1], Q[i + 3], Q[i + 4]], pad = wide * k / Math.hypot(c - a, d - b, .01);
          const [w, h] = [Math.abs(d - b) * pad, Math.abs(c - a) * pad];        // a stream is wide across its road
          say.lines.push([Math.min(a, c) - w, Math.min(b, d) - h, Math.max(a, c) + w, Math.max(b, d) + h]);
        }
      // the words of a stream stand beside it, as far out as they can and rather on its outer side
      for (const [key, { n, on: { Q } }, wide] of [['sand', behind.C, 16], ['gas', veil.C, 25]]) {
        const gap = 18 + wide * k, seats = Array.from({ length: 15 }, (_, j) => {
          const i = Math.round((.96 - j * .06) * n) * 3, [X, Y] = [Q[i], Q[i + 1]], far = Math.hypot(X - x, Y - y);
          return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) =>
            [X + a * gap, Y + b * (gap + 8), (1 - a) / 2, j * .14 + .5 - .5 * (a * (X - x) + b * (Y - y)) / far]);
        }).flat();
        const sign = { ...SIGNS[key], ask: last, rank: 0, told: v.z < 3.56, seats };   // told once is enough
        say(key, v.short ? { ...sign, more: '' } : sign);
      }
      // the globe has its name on the right if there is room
      const seats = [[.5, .14, 0], [.5, .28, 0], [.42, .42, 0], [0, .7, .5], [-.4, .56, 1]]
        .map(([a, b, part], i) => [x + a * R, y + b * R, part, i * .5]);
      const its = { x: x + .5 * R + 60, y: y + .14 * R, w: 60, h: 8, ask: smooth(3.38, 3.46, v.z) * last };
      say('globe', { ...SIGNS.globe, ...its, rank: 1, seats });
      say.done();
    }
  };
}

export const halo = { span: [3.1, 3.95], layer };
