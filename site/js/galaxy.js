/* The Milky Way in its own light: old, warm stars in the middle, young blue ones in the arms, and between them the dark
   lanes of dust. Pink are the nurseries where stars are born, red is what belongs to us.

     milkyWay   the layer. universe.js turns it, zooms it and gives it its pens

   Measured   The arms, the nurseries, and how fast the Sun goes round: Reid et al. 2019 (ApJ 885, 131). The globular
              clusters: Baumgardt & Vasiliev 2021 (MNRAS 505, 5957). The bar: Wegg et al. 2015 (MNRAS 450, 4050). How
              the disc is bent: Chen et al. 2019 (Nature Astronomy 3, 320). The places with a name: see their list
   By rule    Every dot that is a star. And the arms where nobody has measured them, most of all behind the centre:
              there they go on with about the same twist, guided by the few directions in which we look along an arm,
              and the fine line beside them is broken

   All lengths in here are thousands of light-years. A place is [towards the Sun, the way the disc turns, up], seen
   from the middle of the galaxy */
import { RAD as D, chance, clamp, mix, smooth } from './draw.js';
import { here as marked, rgb } from './star.js';

// ---------- the lists
const KPC = 3.26156;                                                  // a kiloparsec
// how far the Sun is from the middle, and how many million years it needs to go round once
const SUN = 26.67, TURN = 212;
// half the length of the bar and its angle to our line of sight; the ball of old stars in it: along the bar, across,
// up
const BAR = 16.3, SLANT = 30 * D, BALL = [8, 4.2, 3.4];

/* The arms: strength | where it is measured, from..to | the line itself: azimuth, radius in kiloparsecs; ...
   The azimuth is 0 towards the Sun and grows the way the disc turns. Between two points an arm keeps its pitch, as a
   snail's shell does */
const ARMS = [
  '.8|5..54 -376..-289|56,3.55;18,4.46;-57.5,4.36;-289,10.5;-342,12.24;-376,12.63;-450,14.6',
  '1|0..104|104,3.63;23,4.91;-192,12.6;-226,14.4;-285,17',
  '.8|2..97|225,4.24;97,5.91;24,6.04;-33,8.2;-90,9.77;-180,13.84;-205,15.2',
  '1|-23..115|262,4.01;210,5.58;115,7.26;40,8.87;-23,10.83;-130,15.2',
  '.66|-8..34|52,7.05;9,8.26;-26,9.36'
];
/* Their names stand beside them: Han name | name | which arm | the azimuth of its middle, and where else it can go
   when another word is in its way | one true thing */
const NAMES = [
  '矩尺臂|Norma Arm|0|-58 -85 -35|Behind the centre it probably becomes the Outer Arm',
  '盾牌-半人马臂|Scutum-Centaurus Arm|1|-138 -180 -125|One of the two great arms',
  '人马臂|Sagittarius Arm|2|-110 -88 -128 -70|The next arm inwards',
  '英仙臂|Perseus Arm|3|-46 -72|The next arm outwards, and a great one',
  '猎户支臂|Local Arm|4|-45 -50|Our own, a short one',
  '外缘旋臂|Outer Arm|0|-349 -290|Probably the far end of the Norma Arm'
];
/* Star nurseries: longitude, latitude, light-years; ... All that are known to a fifth of their distance, but the
   three that lie right in the middle */
const NURSERIES = `
  305.2,0.01,13050; 339.88,-1.25,6790; 348.7,-1.04,11020; 351.44,0.65,4340; 359.61,-0.24,8700; 0.31,-0.2,9540;
  5.88,-0.39,9770; 6.79,-0.25,11320; 7.47,0.05,66560; 9.62,0.19,16810; 10.32,-0.15,9510; 10.47,0.02,27880;
  10.62,-0.38,16150; 11.1,-0.11,13260; 11.49,-1.48,4080; 11.91,-0.61,10980; 12.02,-0.03,30770; 12.68,-0.18,7840;
  12.81,-0.19,9510; 12.88,0.48,8070; 12.9,-0.24,7990; 12.9,-0.26,8240; 13.71,-0.08,12350; 13.87,0.28,12840;
  14.33,-0.64,3650; 14.63,-0.57,5970; 15.03,-0.67,6540; 15.66,-0.49,14830; 16.58,-0.05,11690; 17.63,0.15,4880;
  18.34,1.76,6520; 18.87,0.05,10980; 19.36,-0.03,9270; 23,-0.41,15910; 23.2,-0.37,13650; 23.38,0.18,15680;
  23.43,-0.18,19190; 23.65,-0.12,10420; 23.7,-0.19,20260; 24.63,-0.32,13480; 24.78,0.08,21740; 24.85,0.08,18530;
  28.14,0,20640; 28.3,-0.38,14760; 28.39,0.08,14120; 28.83,-0.25,16310; 28.86,0.06,16230; 29.86,-0.04,14760;
  29.95,-0.01,15760; 29.98,0.1,20910; 30.19,-0.16,15380; 30.22,-0.18,11480; 30.41,-0.23,12890; 30.7,-0.06,21320;
  30.74,-0.04,10000; 30.81,-0.05,10160; 30.97,-0.14,11090; 31.24,-0.11,42920; 31.28,0.06,15530; 31.41,0.3,12220;
  31.58,0.07,17820; 32.04,0.05,16470; 32.74,-0.07,25890; 33.09,-0.07,24340; 33.64,-0.22,24900; 34.41,0.23,9590;
  34.79,-1.38,8560; 35.02,0.34,7590; 35.19,-0.74,7150; 35.2,-1.73,7920; 35.79,-0.17,28860; 37.42,1.51,6130;
  38.11,-0.22,13480; 40.28,-0.21,10980; 40.42,0.7,41810; 41.15,-0.2,26090; 41.22,-0.19,28860; 42.03,0.19,45940;
  43.03,-0.45,25090; 43.16,0.01,36240; 43.79,-0.12,19650; 43.89,-0.78,24340; 45.07,0.13,25280; 45.45,0.06,27410;
  45.49,0.12,22650; 45.8,-0.35,23810; 48.6,0.02,35070; 48.99,-0.29,18320; 49.04,-1.07,19890; 49.19,-0.33,16560;
  49.26,0.31,28860; 49.34,0.41,13530; 49.48,-0.38,17630; 49.59,-0.24,14960; 52.1,1.04,19770; 54.1,-0.08,14120;
  58.77,0.64,10910; 59.47,-0.18,6100; 59.78,0.06,7040; 59.83,0.67,13480; 60.57,-0.18,26960; 69.54,-0.97,8030;
  70.18,1.74,20910; 71.31,0.82,15310; 71.52,-0.38,11770; 74.03,-1.71,5190; 75.29,1.32,30200; 75.76,0.33,11440;
  75.78,0.34,12500; 76.38,-0.61,4240; 78.12,3.63,5060; 78.88,0.7,10870; 79.73,0.99,4430; 79.87,1.17,5260;
  80.86,0.38,4750; 81.75,0.59,4900; 81.87,0.78,4220; 90.21,2.32,2200; 90.92,1.48,19070; 92.67,3.07,5320;
  94.6,-1.79,14760; 95.29,-0.93,15830; 97.53,3.18,24520; 100.37,-3.57,11290; 105.41,9.87,2890; 107.29,5.63,2530;
  108.18,5.51,2990; 108.2,0.58,14370; 108.47,-2.81,10560; 108.59,0.49,8050; 109.87,2.11,2660; 111.25,-0.76,11650;
  111.54,0.77,8630; 121.29,0.65,3030; 122.01,-7.08,7090; 123.06,-6.3,9190; 123.06,-6.3,7750; 133.94,1.06,6370;
  135.27,2.79,19530; 160.14,3.15,13370; 168.06,0.82,17440; 170.65,-0.24,6130; 173.48,2.44,5490; 174.2,-0.07,6980;
  176.51,0.2,3140; 183.72,-3.66,5190; 188.94,0.88,6850; 192.16,-3.81,4940; 192.6,-0.04,5430; 196.45,-1.67,13480;
  209,-19.38,1350; 211.59,1.05,13650; 213.7,-12.59,2840; 229.57,0.15,14960; 232.62,0.99,5470; 236.81,1.98,10000;
  240.31,0.07,17440`;
/* Globular clusters: name (a number alone is an NGC number), longitude, latitude, light-years, weight in ten thousand
   Suns; ... All that lie within the ring. The best known are in the next list */
const GLOBULARS = `
  288,151.3,-89.4,29300,9.6; 362,301.5,-46.2,28800,25; 1851,244.5,-35,39000,28; 2298,245.6,-16,32100,5;
  2808,282.2,-11.3,32800,79; E 3,292.3,-19,25700,0.26; 3201,277.2,8.6,15500,19; 4372,301,-9.9,18600,19;
  4590,299.6,36.1,33900,13; BH 140,303.2,-4.3,15700,6.1; 4833,303.6,-8,21100,19; 5272,42.2,78.7,33200,41;
  5286,311.6,10.6,36200,42; 5466,42.1,73.6,52600,5.6; IC 4499,307.4,-20.5,61600,15; 5897,342.9,30.3,40900,17;
  5904,3.9,46.8,24400,39; 5927,326.6,4.9,27000,29; 5946,327.6,4.2,31400,11; 5986,337,13.3,34400,30;
  FSR 1716,329.8,-1.6,24200,5.7; Lynga 7,328.8,-2.8,25800,6.8; 6093,352.7,19.5,33700,32; 6101,317.7,-15.8,47100,17;
  6144,351.9,15.7,26600,8.5; 6139,342.4,6.9,32700,35; Ter 3,345.1,9.2,24900,3.3; 6171,3.4,23,18400,6.1;
  ESO 452-SC11,351.9,12.1,24100,0.73; 6218,15.7,26.3,16700,11; FSR 1735,339.2,-1.9,29600,10;
  6235,358.9,13.5,38900,9.6; 6254,15.1,23.1,16500,19; 6256,347.8,3.3,23600,11; 6266,353.6,7.3,19700,58;
  6273,356.9,9.4,27200,72; 6284,358.3,9.9,46300,17; Gran 3,349.8,3.4,37400,3.5; 6287,0.1,11,25900,13;
  Patchick 126,340.4,-3.8,26100,0.54; 6293,357.6,7.8,30000,14; Gran 2,359.2,8.6,51700,4.2; 6304,355.8,5.4,20100,10;
  6316,357.2,5.8,36400,35; 6341,68.3,34.9,27700,27; 6325,1,8,24600,6.2; 6333,5.5,10.7,27100,31;
  6342,4.9,9.7,26100,3.8; 6356,6.7,10.2,51100,57; 6355,359.6,5.4,28200,9.9; 6352,341.4,-7.2,18100,6;
  Ter 2,356.3,2.3,25300,8.1; 6366,18.4,16,11200,4.7; Ter 4,356,1.3,24800,18; HP 1,357.4,2.1,22800,14;
  FSR 1758,349.2,-3.3,36200,49; 6362,325.6,-17.6,25000,12; Liller 1,354.8,-0.2,26300,101; 6380,350.2,-3.4,31300,34;
  Ter 1,357.6,1,18500,20; Ton 2,350.8,-3.4,22800,4.3; 6388,345.6,-6.7,36400,131; 6402,21.3,14.8,29800,60;
  6401,3.5,4,24300,12; 6397,338.2,-12,8100,8.2; Pal 6,2.1,1.8,23000,8.6; 6426,28.1,16.2,67500,7.3;
  Djor 1,356.7,-2.5,32200,8.4; Ter 5,3.8,1.7,21600,109; 6440,7.7,3.8,26900,57; Gran 5,4.5,1.8,16000,2.3;
  6441,353.5,-5,41500,139; Ter 6,358.6,-2.2,23700,10; 6453,355.7,-3.9,32800,17; UKS 1,5.1,0.8,50800,8;
  VVV-CL001,5.3,0.8,26400,15; Gran 1,358.8,-4,27000,2.6; 6496,348,-10,31400,7.4; Ter 9,3.6,-2,18800,14;
  Djor 2,2.8,-2.5,28600,13; 6517,19.2,6.8,30100,22; Ter 10,4.4,-1.9,33300,32; 6522,1,-3.9,23800,21;
  6535,27.2,10.4,20700,2; 6528,1.1,-4.2,25500,9.4; 6539,20.8,6.8,26600,22; 6540,3.3,-3.3,19300,5.6;
  VVV-CL160,10.2,0.3,22200,5.3; 6544,5.8,-2.2,8400,8.2; 6541,349.3,-11.2,24800,26; 2MASS-GC01,10.5,0.1,11000,4.1;
  ESO 280-SC06,346.9,-12.6,68300,4; 6553,5.3,-3,17400,23; 2MASS-GC02,9.8,-0.6,17900,1.6; 6558,0.2,-6,25400,3.1;
  IC 1276,21.8,5.7,14800,7.4; Ter 12,8.4,-2.1,16900,3.8; 6569,0.5,-6.7,34300,23; BH 261,3.4,-5.3,20000,2.4;
  6584,342.1,-16.4,44400,12; 6624,2.8,-7.9,26200,10; 6626,7.8,-5.6,17500,27; 6638,7.9,-7.2,31900,12;
  6637,1.7,-10.3,29000,14; 6642,9.8,-6.4,26300,4; 6652,1.5,-11.4,30900,4.1; Pal 8,14.1,-6.8,36900,7.1;
  6681,2.9,-12.5,30500,11; RLGC 2,27.6,-1,51700,27; 6712,25.4,-4.3,24100,9.5; 6717,12.9,-10.9,24500,2.6;
  6723,0.1,-17.3,27000,20; 6749,36.2,-2.2,24800,21; 6752,336.5,-25.6,13400,26; 6760,36.1,-3.9,27400,29;
  6779,62.7,8.3,34000,17; Ter 7,3.4,-20.1,79200,2.2; Pal 10,52.4,2.7,29200,13; 6809,8.8,-23.3,17400,20;
  Pal 11,31.8,-15.6,45700,1.4; 6838,56.7,-4.6,13000,3.8; 6864,20.3,-25.7,66900,46; 6934,52.1,-18.9,51300,15;
  6981,35.2,-32.7,54300,8.1; 7078,65,-27.3,34900,52; 7089,53.4,-35.8,38100,62; 7099,27.2,-46.8,27600,12;
  Pal 12,30.5,-47.7,60300,0.62`;
/* Places with a name. Add one by adding a line: kind | Han name | name | longitude | latitude | light-years | one
   true thing. The kinds: # a nursery or a young cluster, + a star that exploded or flared up, o a black hole, . a
   globular cluster. With a ! before it the name is there as long as it has room, without it only when the pointer is
   near. The distances: W49 and the farthest nursery like the other nurseries, the globular clusters like the others
   of their kind, the Carina Nebula from Shull et al. 2021 (arXiv 2103.07922), Kepler's Supernova from Sankrit et al.
   2016 (ApJ 817, 36), and the rest from their pages on Wikipedia, December 2026 */
const PLACES = [
  '#|猎户座大星云|Orion Nebula|209.01|-19.38|1270|The nearest great nursery',
  '#|船底座星云|Carina Nebula|287.69|-.79|7700|Home of the giant Eta Carinae',
  '#|鹰状星云|Eagle Nebula|16.97|.81|5700|The Pillars of Creation stand in it',
  '#|双星团|Double Cluster|134.8|-3.7|7500|Twins, 14 million years old',
  '#|维斯特卢1|Westerlund 1|339.55|-.4|12300|The heaviest of the young clusters',
  '#||NGC 3603|291.64|-.5|22500|Nowhere do giant stars stand closer',
  '!#||W49|43.17|.01|36200|Hidden from our eyes by dust',
  '!#||Far star nursery|7.47|.05|66500|Stars are born there, beyond the centre',
  '+|蟹状星云|Crab Nebula|184.55|-5.78|6500|Seen to explode in 1054',
  '+|1006年超新星|Supernova of 1006|327.57|14.57|7200|The brightest that anybody ever saw',
  '+|第谷超新星|Tycho\'s Supernova|120.09|1.42|9000|New in the sky of 1572',
  '+|开普勒超新星|Kepler\'s Supernova|4.53|6.82|16600|The last in our galaxy seen by eye, in 1604',
  '+|仙后座A|Cassiopeia A|111.74|-2.13|11000|It flared around 1670, and hardly anyone saw',
  '+|麒麟座V838|V838 Monocerotis|217.8|1.05|19200|Perhaps two stars that became one, in 2002',
  'o|天鹅座X-1|Cygnus X-1|71.33|3.07|7200|The first black hole we were sure of',
  'o||SS 433|39.69|-2.24|18000|Its jets fly at a quarter of light speed',
  'o||GRS 1915+105|45.37|-.22|28000|A black hole: about 1,000 turns a second',
  '.|半人马座ω|Omega Centauri|309.1|14.97|17700|Ten million stars',
  '.|杜鹃座47|47 Tucanae|305.9|-44.89|14700|The second brightest of its kind',
  '.||M13|59.01|40.91|24200|We sent it a radio message in 1974',
  '.||M22|9.89|-7.55|10800|The first of its kind to be found, in 1665',
  '.||M4|350.97|15.97|6000|The nearest of its kind'
];
// what is always there: ourselves, and the middle
const US = {
  key: 'sun',
  han: '太阳',
  name: 'Sun',
  strong: true,
  gap: 11,
  rank: 0,
  more: 'The red line is our way. It begins when the dinosaurs died out'
};
const HEART = {
  key: 'centre',
  han: '银心',
  name: 'Galactic Centre',
  rank: 1,
  more: '26,700 light-years. A black hole of 4.3 million Suns'
};

// ---------- the shape of the galaxy
// a place in the disc by its radius and azimuth, and one by how far it is along the bar and across it
const spot = (r, b) => [r * Math.cos(b * D), r * Math.sin(b * D)];
const onBar = (x, y) => [x * Math.cos(SLANT) - y * Math.sin(SLANT), x * Math.sin(SLANT) + y * Math.cos(SLANT)];
// the disc is bent like the brim of a hat
const bend = (r, b) => r < 7.72 * KPC ? 0 : .06 * (r / KPC - 7.72) ** 1.33 * Math.sin((b - 17.5) * D) * KPC;
const on = (r, b) => [...spot(r, b), bend(r, b)];

/* One arm: lo and hi are the azimuths where it ends, r(b) is its radius, k(b) how strong it is there, and known(b)
   says whether somebody has measured it */
function armOf(line) {
  const [strength, measured, points] = line.split('|');
  const ranges = measured.split(' ').map(s => s.split('..').map(Number));
  const knots = points.split(';').map(s => s.split(',').map(Number));
  const hi = knots[0][0], lo = Math.ceil(knots.at(-1)[0]), raw = [];
  for (let b = lo, i = knots.length - 2; b <= hi; b++) {
    while (i > 0 && b > knots[i][0]) i--;
    const [b0, r0] = knots[i + 1], [b1, r1] = knots[i];
    raw.push(KPC * r0 * (r1 / r0) ** ((b - b0) / (b1 - b0)));
  }
  const R = raw.map((_, i) => {                                       // no arm turns a corner
    const n = Math.min(12, i, raw.length - 1 - i);
    return raw.slice(i - n, i + n + 1).reduce((sum, r) => sum + r, 0) / (2 * n + 1);
  });
  const K = R.map((r, i) => {                                         // it begins and ends slowly, inside the ring
    const b = i + lo, end = hi - lo < 90 ? 16 : 95;
    return strength * smooth(hi + 1, hi - 22, b) * smooth(lo - 1, lo + end, b) * smooth(16.6, 14.2, r / KPC);
  });
  const at = (list, b) => {
    const x = clamp(b - lo, 0, list.length - 1.001), i = Math.floor(x);
    return mix(list[i], list[i + 1], x - i);
  };
  return {
    lo,
    hi,
    r: b => b < lo ? R[0] * (R[0] / R[1]) ** (lo - b) : at(R, b),
    k: b => at(K, b),
    known: b => ranges.some(([from, to]) => b >= from && b <= to)
  };
}
export const arms = ARMS.map(armOf);

// an arm is a twentieth as wide as it is far from the middle
const girth = r => r / 20 + .05;
// its stars begin a third of that inside its line. Before them lies the dust: its outer edge, and how wide it is
const CREST = -.3;
const rim = (arm, b) => arm.r(b) + girth(arm.r(b)) * (CREST - .22);
const dust = (arm, b) => girth(arm.r(b)) * .42 * Math.min(1.15, arm.k(b) * 1.25);
// the dust along the bar: how far from its middle line
const lane = x => .65 + .05 * x + .086 * Math.max(0, x - 7.2) ** 2;
// does a place lie in the dust of an arm?
function dusty(x, y) {
  const r = Math.hypot(x, y), azimuth = Math.atan2(y, x) / D;
  return arms.some(arm => {
    for (let b = azimuth + 360 * Math.ceil((arm.lo - azimuth) / 360); b <= arm.hi; b += 360) {
      const across = (r - arm.r(b)) / girth(r) - CREST;
      if (across > -1 && across < .1 && arm.k(b) > .2) return true;
    }
    return false;
  });
}

// ---------- what is really there
const count = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');            // 13050 -> 13,050
const read = list => list.trim().split(/;\s*/).map(s => s.split(','));
/* A place by its longitude and latitude in the sky, in degrees, and its distance in light-years. room: how far the
   ink keeps away from it */
const place = (l, b, far, more) => {
  const flat = Math.cos(b * D) * far / 1000;
  return Object.assign([SUN - flat * Math.cos(l * D), flat * Math.sin(l * D), Math.sin(b * D) * far / 1000], more);
};
export const nurseries = read(NURSERIES).map(([l, b, far]) => place(+l, +b, +far, {
  key: 'nursery',
  han: '恒星形成区',
  name: 'Star nursery',
  room: .5,
  more: `${count(far)} light-years`
}));
export const globulars = read(GLOBULARS).map(([name, l, b, far, weight]) => place(+l, +b, +far, {
  key: name,
  name: Number(name) ? 'NGC ' + name : name,
  size: .8 + .6 * (weight / 10) ** .36,
  weight: +weight,
  more: `${count(far)} light-years. As heavy as ${count(Math.round(weight * 1e4))} Suns`
})).filter(g => Math.hypot(...g) > 4.5);                              // nearer to the middle they would hide it
export const places = PLACES.map(line => {
  const [kind, han, name, l, b, far, more] = line.split('|');
  return place(+l, +b, +far, {
    key: name,
    han,
    name,
    kind: kind.at(-1),
    always: kind[0] === '!',
    near: far < 2000,
    room: .85,
    more: `${count(far)} light-years. ${more}`
  });
});
const sun = place(0, 0, 0, { room: 1.1 });

// ---------- the stars
/* The stars of an arm are strewn along its crest, and behind it they get fewer, finer and looser, until they are dust. They
   are strewn row by row, so that no hole and no clot comes about by chance. For each row: how far behind the crest, how far
   apart, how large and how disorderly its stars are */
const ROWS = [
  [0, .8, 1.5, .34], [.58, .92, 1.24, .44], [1.26, 1.18, .98, .5], [2.1, 1.65, .8, .54], [3.15, 2.35, .64, .56],
  [4.5, 3.3, .55, .58], [6.2, 4.8, .5, .6]
];
/* Come closer, and first one, then two finer dots stand beside every dot of the first two rows, and of the heart. S
   is how much larger than the ring the galaxy is. FINER: how far along the arm, how far outwards, how large */
const FINER = [[.5, .03, .66], [.24, .47, .54]], nearer = S => [smooth(3.4, 4.4, S), smooth(4.4, 5.6, S)];
/* All the stars of the arms: { x, y, h: its place, size, step: how far away the next one is, row }. Where something
   real stands the ink makes room */
function starsOf(coarse) {
  const any = chance(7), bell = () => (any() + any() + any() - 1.5) * 1.6, out = [];
  const real = [...nurseries, ...places.filter(p => p.kind !== '.'), sun];
  const cell = (x, y) => Math.floor(x) * 1000 + Math.floor(y), crowded = new Set();
  for (const [x, y] of real) for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) crowded.add(cell(x + i, y + j));
  const free = (x, y) => !crowded.has(cell(x, y)) || real.every(p => (p[0] - x) ** 2 + (p[1] - y) ** 2 > p.room ** 2);
  for (const arm of arms)
    ROWS.forEach(([behind, gap, size, loose], row) => {
      const wave = any() * 9;
      for (let b = arm.lo + any() * 3; b < arm.hi;) {
        const k = arm.k(b), r = arm.r(b), q = Math.sqrt(girth(r) / 1.38) * coarse;
        const bright = row < 2 && k > .5 && any() < .05;
        const step = gap * q * (bright ? 1.4 : 1) / Math.max(.6, Math.sqrt(k));
        const crest = r + girth(r) * CREST + behind * q, half = step / 2 / crest / D;
        const R = crest + bell() * loose * gap * q, c = b + half + bell() * loose * half * 2, h = bell() * .16;
        const swell = 1 + .2 * Math.sin(b * .11 + wave) * Math.sin(b * .043 + arm.hi);
        const s = q * (bright ? 2.2 : size * (.4 + .6 * k ** .7) * swell * mix(.72, 1.36, any() ** 1.7));
        b += half * 2;
        if (k < .05) { b++; continue; }
        const [x, y] = spot(R, c);
        if (s < .68 * coarse || R > 53 || row && dusty(x, y) || !free(x, y)) continue;
        out.push({ x, y, h: bend(R, c) + h, size: s, step, row, veil: 0 });
      }
    });
  return out;
}

/* The stars of the heart: a ball of old stars, and the bar that runs through it. Every dot stands as near to the
   middle as the others let it, and where there is more light they are larger and stand closer. Gives { x, y: its
   place in the disc, u, w: how far that is along the bar and across it, flat: 0 in the ball, 1 where there is only
   the bar, size, and how far apart it is from the next } */
function heartOf(coarse) {
  const any = chance(5), seeds = [], out = [];
  const seed = (u, w) => {
    const side = Math.abs(u), end = side / BAR, far = Math.sqrt((u / BALL[0]) ** 2 + (w / BALL[1]) ** 2);
    const bar = Math.exp(-((w / mix(2.4, 1.7, end)) ** 2)) * smooth(1.02, .82, end);
    const light = Math.exp(-1.65 * far ** 1.1) + .38 * bar;             // far is 1 at the edge of the ball
    if (light < .06 || side > 3 && Math.abs(w * Math.sign(u) - lane(side)) < .5) return;     // too dark, or dust
    seeds.push({ u, w, far, size: 1.56 * coarse * light ** .41, apart: .48 * coarse * light ** -.45 });
  };
  for (let i = 0; i < 4200; i++) seed((any() * 2 - 1) * BAR, (any() * 2 - 1) * 6.5);
  for (let i = 0; i < 2000; i++) {
    const r = any() * .75, a = any() * 360 * D;
    seed(Math.cos(a) * r * BALL[0], Math.sin(a) * r * BALL[1]);
  }
  for (const s of seeds.sort((p, q) => p.far - q.far)) {
    let free = true;
    for (let i = out.length; free && i--;) {
      const p = out[i], least = (p.apart + s.apart) / 2;
      if ((s.far - p.far) * BALL[1] > 2 * coarse) break;              // all others are farther away
      free = (p.u - s.u) ** 2 + (p.w - s.w) ** 2 > least * least;
    }
    if (!free) continue;
    // and then a little to one side, or they would stand like the seeds of a sunflower
    const aside = () => (any() - .5) * .8 * s.apart, [x, y] = onBar(s.u + aside(), s.w + aside());
    out.push({ ...s, x, y, size: s.size * mix(.75, 1.3, any() ** 1.7), flat: smooth(.75, 1.2, s.far), veil: 0 });
  }
  return out;
}

/* A plate: all the dots, and how much ink there is about in every thousand light-years, so that names can look for a
   quiet place. coarse: more than 1 for a small screen: fewer and larger dots */
function engrave(coarse) {
  const stars = starsOf(coarse), heart = heartOf(coarse), bright = stars.filter(s => s.size > 2 * coarse);
  const wide = 60, ink = new Float32Array(4 * wide * wide);
  const here = (x, y) => Math.max(Math.abs(x), Math.abs(y)) < wide - 1;
  const cell = (x, y) => Math.round(x + wide) * 2 * wide + Math.round(y + wide);
  const spill = (x, y, much) => {
    for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) ink[cell(x + i, y + j)] += much / 9;
  };
  for (const list of [stars, heart]) for (const s of list) spill(s.x, s.y, s.size * s.size);
  for (const p of [...nurseries, ...places]) if (here(p[0], p[1])) spill(p[0], p[1], p.kind ? 15 : 6);
  return { coarse, stars, heart, bright, inkAt: (x, y) => here(x, y) ? ink[cell(x, y)] : 0 };
}

// ---------- the names of the arms
// how wide the letters are, in letter heights. A Chinese character is larger, so that its strokes stay open
const WIDE = {
  A: .73, C: .77, E: .63, G: .81, I: .28, L: .57, M: .91, N: .78, O: .81, P: .67, R: .72, S: .66, T: .63, U: .73,
  '-': .41, ' ': .3
};
const HAN = 1.32;
/* They lie in the disc, letter by letter, in the gap before the dust of their arm. r: how many pixels the ring has.
   Every name has some places, first the one where it covers the least, and at each it can be read in two ways: the
   way the disc turns and the other way round. A letter is { l, p: its place, x, y: where its right side is } */
function lettering(r, short) {
  const em = Math.max(1.6, 590 / r), before = [];                     // before: the letters of the names so far
  return NAMES.map(line => {
    const [han, name, number, middles, more] = line.split('|'), arm = arms[number];
    if (short && arm.hi - arm.lo < 90) return null;                   // a small screen has no room for a short arm
    const text = [...(short ? '' : han + ' ') + name.toUpperCase()];
    const wides = text.map(l => (WIDE[l] ?? HAN) + .2), all = wides.reduce((sum, w) => sum + w, 0);
    const middle = b => rim(arm, b) - dust(arm, b) - .95 - em / 2;
    const read = (azimuth, way) => {
      let run = -all / 2;
      return text.map((l, i) => {
        const b = azimuth + way * (run + wides[i] / 2) * em / middle(azimuth) / D, q = middle(b);
        const steep = (middle(b + 1) - middle(b - 1)) / (2 * D * q);
        const long = way * em * (WIDE[l] ? 1 : HAN) / Math.hypot(1, steep),
          si = Math.sin(b * D),
          co = Math.cos(b * D);
        run += wides[i];
        return { l, p: on(q, b), x: (steep * co - si) * long, y: (steep * si + co) * long };
      }).filter(({ l }) => l !== ' ');
    };
    const spots = middles
      .split(' ')
      .map(Number)
      .map(m => {
        const reads = [read(m, 1), read(m, -1)],
          near = (p, far) => (reads[0].some(l => (l.p[0] - p[0]) ** 2 + (l.p[1] - p[1]) ** 2 < far * far));
        const covers = places.filter(p => near(p, em)).length + before.filter(p => near(p, em * 2.4)).length;
        return { x: -Math.sin(m * D), y: Math.cos(m * D), reads, covers };
      })
      .sort((a, b) => a.covers - b.covers);
    before.push(...spots[0].reads[0].map(l => l.p));
    // now: the letters that show, k: how much of them
    return { key: name, more, em, spots, now: null, k: 0 };
  }).filter(Boolean);
}

// ---------- the names that stand upright
/* Each of them stands beside its place. universe.js would give it the first seat that is free, but only when all is
   drawn. The ink and the names of the arms have to make room before that, so the seats are chosen here */
// how high a name is, and from line to line. TYPE: how much larger than at first the page writes it, in this window
let HIGH = 16, LINE = 17, TYPE = 1;
const typed = v => {
  TYPE = v.type || 1;
  HIGH = 16 * TYPE;
  LINE = 17 * TYPE;
};
// where a name can stand: right of its place (1) or left of it (-1), and below (1) or above (-1). The best first
const SIDES = [[1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, 1], [0, -1]];
// how many pixels a text takes. Where there is no page, as in the test, a letter is about .58 as wide as it is high
const ruler = globalThis.document?.createElement('canvas').getContext('2d'), widths = new Map();
function measure(text, high, weight, face) {
  const font = `${weight} ${high}px "${face}"`, known = widths.get(font + text);
  if (known) return known;
  let wide = [...text].reduce((sum, l) => sum + (l > '\u2e80' ? 1 : .58) * high, 0);
  if (ruler) {
    ruler.font = font + ', sans-serif';
    wide = ruler.measureText(text).width;
  }
  if (!ruler || document.fonts.check(font, text)) widths.set(font + text, wide);
  return wide;
}
// how long a name is on the page, see .tags in sky.css: 5 px behind the Chinese name, 7.5 px at the end
const lengthOf = (han, name, strong) => (han ? measure(han, (strong ? 13.4 : 12.5) * TYPE, 500, 'Noto Sans SC') : 0)
  + (name ? measure(name, (strong ? 13.4 : 12.5) * TYPE, strong ? 600 : 500, 'Mona Sans') : 0)
  + (han ? 12.5 : 7.5) * TYPE;

const boxAt = ({ x, y, gap }, [a, b], long, high) => {
  const left = a > 0 ? x + gap : a < 0 ? x - gap - long : x - long / 2;
  const top = y - HIGH / 2 + b * (a ? gap * .5 + HIGH * .375 : gap + 2 + HIGH / 2) - (b < 0 ? high - HIGH : 0);
  return [left, top, left + long, top + high];
};
// how far a point is outside a box, and whether two boxes meet
const outside = (box, x, y) => Math.max(box[0] - x, x - box[2], box[1] - y, y - box[3]);
const meet = (a, b) => a[0] < b[2] + 5 && a[2] > b[0] - 5 && a[1] < b[3] + 4 && a[3] > b[1] - 4;
// a text in two lines, broken at the space nearest to its middle
const halves = text => {
  const off = i => Math.abs(i - text.length / 2);
  const at = [...text].reduce((best, l, i) => l === ' ' && off(i) < off(best) ? i : best, 0);
  return at ? [text.slice(0, at), text.slice(at + 1)] : [text];
};
/* What a name can say, the best first: { han, name, lines: what stands under it, price: how much worse that is }.
   Only the one that is asked tells its story: in one line, in two or three, or only the beginning of it */
const sayings = ({ han = '', name, more }, asked) => {
  if (!asked || !more) return [{ han, name, lines: [], price: 0 }];
  const [far, ...rest] = more.split('. '), all = [];
  const add = (price, name, ...lines) => all.push({ han, name, lines, price });
  add(0, name, more);
  if (rest.length) add(6, name, far, rest.join('. '));
  if (rest.length) add(14, name, far, ...halves(rest.join('. ')));
  if (rest.length) add(60, name, far);
  add(90, name);
  if (han) add(120, '', far);
  if (han) add(150, '');
  return all;
};
/* Gives every name a seat, small ranks first: { ...name, says, side, box }. Who finds none stays away.
     names    [{ key, han, name, more, strong, x, y, gap, rank }]
     harm     (box, asked) => how much it would spoil to write there
     kept     where every name stood last time: { side, told: which of its sayings, when it told its story }. Where it
              stands well it stays, and does not look round. A story that is being read stays as long as it can
     asked    the name of what the pointer is at; closed: boxes where nothing may stand */
function seated(names, v, { harm, kept, asked, closed = [] }) {
  const labels = [], taken = [...v.avoid || [], ...closed];
  const around = names.map(n => ({
    n,
    box: [n.x - n.gap * .6, n.y - n.gap * .6, n.x + n.gap * .6, n.y + n.gap * .6]
  }));
  const onHer = ([l, t, r, b]) => v.shade && [l, (l + r) / 2, r].some(x => v.shade(x, (t + b) / 2) > .3);
  const free = (box, own) => box[0] > 5
    && box[2] < v.w - 5
    && box[1] > 5
    && box[3] < v.h - 5
    && !taken.some(b => meet(box, b))
    && !around.some(({ n, box: b }) => n !== own && meet(box, b))
    && !onHer(box);
  for (const n of [...names].sort((a, b) => a.rank - b.rank)) {
    let best = null, least = n.rank > 2 ? 10 : Infinity;              // a lesser name would rather stay away
    const all = sayings(n, n === asked), last = kept.get(n.key) || {}, reading = n === asked && last.told >= 0;
    const look = (says, side) => {
      const { han, name, lines } = says, price = says.price + side * .6 - (side === last.side ? 4 : 0);
      if (price >= least) return;
      const long = Math.max(lengthOf(han, name, n.strong), ...lines.map(line => lengthOf('', line)));
      const box = boxAt(n, SIDES[side], long, HIGH + LINE * lines.length);
      if (!free(box, n)) return;
      const cost = price + harm(box, n === asked);
      if (cost < least) { least = cost; best = { ...n, says, side, box }; }
    };
    if (last.side >= 0) look(all[reading ? last.told : 0], last.side);
    if (!best || least > 5 && !reading) for (const says of all) SIDES.forEach((_, side) => look(says, side));
    kept.delete(n.key);
    if (!best) continue;
    kept.set(n.key, { side: best.side, told: n === asked ? all.indexOf(best.says) : -1 });
    taken.push(best.box);
    labels.push(best);
  }
  return labels;
}
// the lines of a name as universe.js wants them. There a key keeps its text for good, so every text has its own
const linesOf = ({ key, says: { han, name, lines }, strong, box: [l, t, r], side }) => [
  { key: key + (name ? '' : ' in short'), han, name, strong },
  ...lines.map(name => ({ key: `${key}: ${name}`, han: '', name, strong: false }))
].map((line, i) => {
  const long = lengthOf(line.han, line.name, line.strong), [a] = SIDES[side];
  const left = a > 0 ? l : a < 0 ? r - long : (l + r - long) / 2, top = t + i * LINE;
  return { ...line, box: [left, top, left + long, top + HIGH] };
});

// ---------- the picture
export function milkyWay({ colours, galactic, CENTRE }) {
  // one plate for a large window, and one with fewer and larger dots for a small one
  const plates = [];
  const plate = small => plates[small] ??= engrave(small ? 1.5 : 1);
  plate(+(Math.min(globalThis.innerWidth, globalThis.innerHeight) < 600));

  /* A band in the disc: the dust, the light of all the stars too faint to draw, or a fine line. It is a list of
     points: place x, y, h, half of the width as a step along x and y (u, w), and strength k. Twelve of them make a
     piece, and a piece goes round by turn(b) degrees: the nearer to the middle, the tighter the curve */
  const band = (from, to, turn, point) => {
    const list = [],
      add = b => {
        const [x, y, h, u = 0, w = 0, k = 1] = point(b);
        list.push({ x, y, h, u, w, k, at: [0, 0], wide: 0, picture: 0 });
      };
    for (let b = from, next; b < to; b = next) {
      next = b + turn(b);
      if (next > to - turn(b) / 2) next = to;
      for (let i = 0; i < 12; i++) add(mix(b, next, i / 12));
    }
    add(to);
    return list;
  };
  const across = (r, b, half, k) => [...on(r, b), ...spot(half, b), k], turnOf = arm => b => 62 / Math.sqrt(arm.r(b));
  const lanes = arms.map(arm => band(arm.lo, arm.hi, turnOf(arm), b => (across(
    rim(arm, b) - dust(arm, b) / 2,
    b,
    dust(arm, b) / 2
  ))));
  for (const end of [1, -1])
    lanes.push(band(
      1,
      14,
      () => 3.3,
      x => {   // the two lanes along the bar
        const half = .4 * smooth(1, 5.3, x) * smooth(14, 10.5, x), lean = -half * Math.max(0, x - 7.5) / 13;
        return [...onBar(x, lane(x)).map(v => v * end), 0, ...onBar(lean, half).map(v => v * end)];
      }
    ));
  const shine = arms.map(arm => band(arm.lo, arm.hi, turnOf(arm), b => {
    const wide = girth(arm.r(b));
    return across(arm.r(b) + wide * .55, b, wide * 2.9, arm.k(b));
  }));
  // the fine line beside an arm: in one piece where the arm is measured, in short ones where it is not
  const fine = [];
  for (const arm of arms)
    for (let b = arm.lo + 4, to; b < arm.hi - 4; b = to + (arm.known(b) ? .1 : 90 / arm.r(b))) {
      to = b;
      if (arm.known(b)) while (to < arm.hi - 4 && arm.known(to)) to++;
      else to = Math.min(arm.hi - 4, b + 130 / arm.r(b));
      if (arm.k(b) > .12) fine.push(band(b, to, turnOf(arm), q => on(rim(arm, q) - dust(arm, q) - .42, q)));
    }
  // the way the Sun has come since the dinosaurs died out, 66 million years ago, and a circle with a radius of 1
  const trail = Array.from({ length: 31 }, (_, i) => [...spot(SUN, -i / 30 * 66 / TURN * 360), 0]);
  const circle = Array.from({ length: 29 }, (_, i) => spot(1, i * 360 / 28));

  /* The colours. GAP is what keeps two things apart. The rows behind the crest of an arm grow bluer and fainter, and the
     old stars in the middle are warmer than the young ones in the arms */
  const [ink, night, ours, blue, pink] = ['ink', 'night', 'ours', 'blue', 'pink'].map(name => rgb(colours[name]));
  const DUST = night.map(v => v * .8), GAP = night, FINE = [...blue, .42];
  const OLD = [246, 228, 194], BALLS = [247, 233, 206], WARM = [241, 212, 166], RED = [222, 158, 130], FLASH = [240, 186, 136];
  const TONES = ROWS.map((_, row) => [...ink.map((v, i) => mix(v, blue[i], .1 + row * .1)), 1 - row * .05]);
  const LIGHT = shine.map(list => list.map(p => [156, 174, 208, .36 * p.k]));
  const FADE = trail.map((_, i) => [...ours, (1 - i / 30) ** .8]);

  // what goes on from one picture to the next
  const AXES = [galactic(180, 0), galactic(90, 0), galactic(0, 90)];
  const marks = [...nurseries, ...globulars, ...places].map(p => ({    // where all that is real is now
    p,
    x: 0,
    y: 0,
    depth: 0,
    k: 1
  }));      // k: how much of it shows
  // the seats of the names, and the room round them
  const sides = new Map(), rooms = new Map();
  let picture = 0, clock = 0, words = [], laid = '', told = new Map(), veiled = [];
  let rests = [];                                                     // the pointer: x, y, and whose name was there

  /* How the galaxy lies in this picture: how large everything is, where a place of ours is on the screen, and which
     pen draws it */
  function look(c, v) {
    const { S } = v, r = v.px / S, small = r < 260, { coarse } = plate(+small);
    // how large a dot is. On a plate of 405 pixels: 1
    const big = r / 405 * S ** .55;
    // the three axes of the galaxy lead to a, b and h on the screen
    const o = v.at(CENTRE),
      [a, b, h] = AXES.map(u => (v.at(CENTRE.map((q, i) => q + u[i] * 1e5)).map((q, i) => (q - o[i]) / 100)));
    const [a0, a1, a2] = a, [b0, b1, b2] = b, [h0, h1, h2] = h, flat = a0 * b1 - a1 * b0;
    const X = (x, y, z) => o[0] + x * a0 + y * b0 + z * h0, Y = (x, y, z) => o[1] + x * a1 + y * b1 + z * h1;
    /* On the way in the galaxy is larger than the ring and runs behind the words of the page. There all of it is
       drawn finer: hush says how much of it goes */
    const loud = .55 * smooth(1.02, 1.4, S), page = v.avoid || [];
    const hush = loud < .01 || !page.length
      ? () => 0
      : (x, y) => {
        let k = 0;
        for (const box of page) k = Math.max(k, 1 - Math.max(outside(box, x, y), 0) / 80);
        return k * loud;
      };
    const { back } = c, front = S < 1.25 ? c.front : back;            // while we arrive all of it stays behind her
    return {
      S,
      r,
      small,
      coarse,
      big,
      o,
      a,
      b,
      h,
      X,
      Y,
      hush,
      back,
      front,
      unit: v.px / 54,                                                // a thousand light-years, in pixels
      mark: Math.min(1.5, big * coarse) * .92,                        // how large a sign is
      depth: (x, y, z) => x * a2 + y * b2 + z * h2,
      at: p => [X(p[0], p[1], p[2]), Y(p[0], p[1], p[2])],
      along: (x, y) => [x * a0 + y * b0, x * a1 + y * b1],            // a step in the disc
      disc: (x, y) => {                                               // and which place in the disc a pixel shows
        const e = x - o[0], u = y - o[1];
        return [(e * b1 - u * b0) / flat, (u * a0 - e * a1) / flat];
      },
      pen: depth => depth > 0 ? front : back,
      here: (x, y, air = 9) => x > -air && y > -air && x < v.w + air && y < v.h + air
    };
  }
  /* The ball in the middle shows an ellipse from any side. One radius of it along the bar and one across it lead to u
     and w on the screen, turned so that its dots run on into the bar. half: how far it reaches to the right */
  function ballOf({ a, b, h }) {
    const co = Math.cos(SLANT), si = Math.sin(SLANT);
    const M = [a[0] * co + b[0] * si, a[1] * co + b[1] * si], N = [b[0] * co - a[0] * si, b[1] * co - a[1] * si];
    let xx = 0, yy = 0, xy = 0;
    [M, N, h].forEach(([x, y], i) => {
      const q = BALL[i] ** 2;
      xx += x * x * q;
      yy += y * y * q;
      xy += x * y * q;
    });
    const s = Math.sqrt(Math.max(0, xx * yy - xy * xy)), t = Math.sqrt(xx + yy + 2 * s);
    const l = (xx + s) / t, m = xy / t, n = (yy + s) / t;
    const turn = Math.atan2(m * M[0] + n * M[1] - l * N[0] - m * N[1], l * M[0] + m * M[1] + m * N[0] + n * N[1]);
    const c = Math.cos(turn), e = Math.sin(turn);
    return { half: Math.sqrt(xx), u: [l * c + m * e, m * c + n * e], w: [m * c - l * e, n * c - m * e] };
  }

  // ---------- the words
  /* Which names there are, and where they stand. Everything else makes room for them. Gives what the pointer is at:
     { n: its name, x, y, word: when it is an arm } */
  function speak(g, v, put) {
    const { S, o, unit, at } = g, sunAt = at(sun), names = [], heartGap = 9 + .8 * ballOf(g).half;
    const { inkAt } = plate(+g.small);
    // on a phone every name is said in one language only
    const say = ({ key, han, name, more, strong, gap = 9, rank = 3 }, [x, y], other) => (names.push({
      key,
      han: v.short ? '' : han,
      name,
      more,
      strong,
      gap,
      rank,
      x,
      y,
      ...other
    }));
    if (v.rest > .02 && S > .4) say(US, sunAt);
    if (v.rest > .02 && S > .75) {
      say(HEART, o, { gap: heartGap });
      if (!v.short) for (const p of places) if (p.always) say(p, at(p));
    }
    const outline = `${g.r.toFixed()} ${v.short}`;
    if (g.seen > .02 && outline !== laid) {
      laid = outline;
      words = lettering(g.r, v.short);
    }
    // at: where the letters of an arm are now; want: where they would like to be
    const live = g.seen > .02 ? words : [],
      find = w => {
        const where = letters => letters ? letters.map(l => at(l.p)) : [];
        w.at = where(w.now);
        w.want = w.goal === w.now ? w.at : where(w.goal);
      };
    live.forEach(find);

    /* How much it would spoil to write in a box. A name looks for a quiet place. A story is there only for a while,
       so it minds the ink less. Neither should cut the name of an arm, or lie across the ring that the page draws
       over everything. ring: 1 is on it, 0 in the middle */
    const cr = Math.cos(v.roll), sr = Math.sin(v.roll), si = Math.sin(v.inc);
    const ring = (x, y) => {
      const X = (x - v.cx) / v.px, Y = (v.cy - y) / v.px;
      return Math.hypot(X * cr + Y * sr, (Y * cr - X * sr) / si);
    };
    const harm = (box, asked) => {
      const [l, t, r, b] = box, n = Math.ceil((r - l) / 24);
      let least = Infinity, most = 0, dots = 0;
      for (let i = 0; i <= n; i++)
        for (const y of [t, b]) {
          const x = mix(l, r, i / n), far = ring(x, y);
          least = Math.min(least, far);
          most = Math.max(most, far);
          dots += inkAt(...g.disc(x, mix(y, (t + b) / 2, .5))) / (2 * n + 2);
        }
      const cut = live.some(w => w.want.some(p => outside(box, p[0], p[1]) < (w.goal === w.now ? 7 : 13)));
      const across = least < 1.02 && most > .98;
      return asked ? dots + across * 40 + cut * 8 : dots * 3 + across * 40 + cut * 10;
    };
    const seats = (kept, more, some = names) => seated(some, v, { harm, kept, ...more });

    /* The best place for the name of an arm: the first one where no upright name would cut it in two. It turns round,
       as a whole, before it would stand on its head. When all places are taken it waits for the one that is easiest
       to free, and the upright names try to go out of its way */
    const bestPlace = (w, upright) => {
      let least = Infinity, best = null;
      for (const { x, y, reads } of w.spots) {
        const [e, u] = g.along(x, y), lean = e / Math.hypot(e, u), now = reads.indexOf(w.now);
        const way = lean > [-.07, .07, 0].at(now) ? 0 : 1, air = now === way ? 7 : 12, letters = reads[way];
        const seen = letters.map(({ p }) => at(p));
        const taken = upright.filter(n => seen.some(([x, y]) => outside(n.box, x, y) <= air));
        const price = taken.reduce((sum, n) => sum + (n.rank < 2 ? 3 : 1), 0);
        if (price < least) { least = price; best = letters; }
        if (!price) break;
      }
      w.goal = best;
      return !least;
    };
    // rest: the upright names as they are when nobody asks for anything. labels: as they are now. hit: what is asked
    const settle = (rest, labels = rest, hit = null) => {
      const speech = hit ? labels.map(n => n.box) : [];
      if (hit && !hit.word) speech.push([hit.x - 8, hit.y - 8, hit.x + 8, hit.y + 8]);
      for (const w of live) {
        const free = bestPlace(w, rest);
        if (free && w.goal !== w.now && (w.k < .03 || g.pace === 1)) {
          w.now = w.goal;
          w.k = 0;
        }
        find(w);
        const silent = w !== hit?.word && speech.some(b => w.at.some(p => outside(b, p[0], p[1]) < 7));
        w.k = mix(w.k, free && w.goal === w.now && !silent ? 1 : 0, g.pace);
      }
      for (const room of rooms.values()) room.goal = 0;
      for (const n of labels) {
        const id = [n.key, n.side, n.says.name, ...n.says.lines].join(), [l, t, r, b] = n.box;
        n.room = rooms.get(id) || { k: 0 };
        rooms.set(id, Object.assign(n.room, { goal: 1, box: [l - 5, t - 4, r - 2, b + 4] }));
      }
      for (const [id, room] of rooms) {
        room.k = mix(room.k, room.goal, g.pace);
        if (room.k < .02) rooms.delete(id);
      }
      g.rooms = [...rooms.values()];
      const shown = live.filter(w => w.k > .5).map(w => {             // the letters, and a box round all of them
        const xs = w.at.map(p => p[0]), ys = w.at.map(p => p[1]);
        return { w, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
      });
      const underLetters = (x, y) => shown.some(({ w, box }) => outside(box, x, y) < 20
        && w.at.some((p, i) => (
          (p[0] - x) ** 2 + (p[1] - y) ** 2 < ((WIDE[w.now[i].l] ? .62 : .85) * w.em * unit + 2.5 * g.mark) ** 2
        )));
      for (const m of marks) {                                        // a mark shows as a whole, or not at all
        const hidden = !g.here(m.x, m.y) || g.covered(m.x, m.y) > .3 || underLetters(m.x, m.y);
        m.k = mix(m.k, hidden ? 0 : 1, g.pace);
      }
    };
    // what the pointer is at: a name, or else a thing. Where two are close to each other, the one that is known better
    const ask = () => {
      if (!v.mouse || v.rest < .3) return null;
      const [X, Y] = v.mouse, over = ({ box: [l, t, r, b] }) => X > l && X < r && Y > t && Y < b;
      if (X !== rests[0] || Y !== rests[1]) rests = [X, Y, rest.find(over)?.key];
      const named = rests[2] && names.find(n => n.key === rests[2]);
      if (named) return { n: named, x: named.x, y: named.y };
      let hit = null, least = 28;
      const near = (n, x, y, first, word) => {
        const far = Math.hypot(x - v.mouse[0], y - v.mouse[1]) - first;
        if (far < least) { least = far; hit = { n, x, y, word }; }
      };
      if (S > .4) near(US, sunAt[0], sunAt[1], 6);
      if (S > .4) near(HEART, o[0], o[1], 4);
      for (const { p, x, y, k } of marks) if (k > .5) near(p, x, y, p.kind ? 6 : p.weight ? 1 : 0);
      for (const w of live) if (w.k > .5) for (const [x, y] of w.at) near(w, x, y, 0, w);
      return hit;
    };

    // all at once: the arms, then who is in their way
    if (g.pace === 1) {
      settle([]);
      settle(seats(new Map(), {}, names.filter(n => n.rank < 2)));
      settle(seats(sides));
    }
    let labels = seats(sides);
    const rest = labels, hit = ask();
    if (hit) v.tell?.(hit.word ? hit.n.key : hit.n.name, [hit.n.more]);
    if (hit && !v.short) {
      const { n, x, y, word } = hit;
      let asked = names.find(q => q.key === n.key), closed = [];
      // close to the middle there is room for one name only
      if (n !== HEART && !word && Math.hypot(x - o[0], y - o[1]) < heartGap * .6 + 12) {
        names.splice(names.findIndex(q => q.key === HEART.key), 1);
      }
      if (word) {                                                     // an arm shows its name already: only its story
        const [x, y] = word.at.at(-1);
        asked = { key: n.key, name: n.more, x, y, gap: 12 };
        closed = word.at.map(([x, y]) => [x - 7, y - 7, x + 7, y + 7]);
      } else if (!asked) asked = { key: n.key, han: n.han, name: n.name, more: n.more, x, y, gap: 13 };
      if (!names.includes(asked)) names.push(asked);
      asked.rank = -1;
      if (!(told.get(asked.key)?.told >= 0) || g.pace === 1) told.clear();             // a new story, a new start
      told = new Map([...sides, ...told]);
      labels = seats(told, { asked, closed });
    } else told.clear();
    settle(rest, labels, v.short ? null : hit);
    for (const n of labels)
      if (n.room.k > .6)
        for (const { key, han, name, strong, box } of linesOf(n)) {
          put(key, { han, name, strong, rank: n.rank, seat: [box[0], box[1] + HIGH / 2], box, at: [n.x, n.y] });
        }
    return hit;
  }

  // the names of the arms, letter by letter
  function drawWords(g) {
    const { front } = g, was = front.alpha;
    if (g.seen > .02)
      for (const w of words)
        if (w.now && w.k > .02) {
          front.alpha = was * g.seen * w.k * (1 - Math.max(...w.at.map(p => g.hush(p[0], p[1]))));
          w.now.forEach(({ l, x, y }, i) => {
            front.text(l, WIDE[l] ? 560 : 600, w.at[i], g.along(x, y), g.along(-y, x), ink, GAP, 'center');
          });
        }
    front.alpha = was;
  }

  // ---------- the bands
  /* As wide as a band looks from here, or thick pixels wide, and only as far as it is in the window. Every piece is
     drawn in as few straight lines as look round. A fine line opens where words stand */
  function drawBand(g, list, colour, { soft = false, thick = 0 } = {}) {
    const { X, Y, a, b, big, unit } = g, last = list.length - 1, most = (soft ? 4 : .3) * big;
    let part = [];
    const find = i => {                                               // where a point is on the screen
      const p = list[i];
      if (p.picture !== picture) {
        p.picture = picture;
        p.at[0] = X(p.x, p.y, p.h);
        p.at[1] = Y(p.x, p.y, p.h);
      }
      return p.at;
    };
    const add = i => {
      const p = list[i], at = find(i), from = find(Math.max(0, i - 1)), to = find(Math.min(last, i + 1));
      const dx = to[0] - from[0], dy = to[1] - from[1];
      const wide = (p.u * a[0] + p.w * b[0]) * dy - (p.u * a[1] + p.w * b[1]) * dx;
      p.wide = thick
        ? thick * (1 - g.covered(at[0], at[1]))
        : 2 * Math.abs(wide) / (Math.sqrt(dx * dx + dy * dy) || 1);
      if (!soft) p.wide *= 1 - g.hush(at[0], at[1]);
      part.push(i);
    };
    const done = () => {
      const now = part;
      if (now.length) {
        const tint = soft ? i => colour[now[i]] : colour;
        g.back.ribbon(now.map(i => list[i].at), i => list[now[i]].wide, tint, soft);
      }
      part = [];
    };
    for (let i = 0; i < last; i += 12) {
      const from = find(i), half = find(i + 6), to = find(i + 12), dx = to[0] - from[0], dy = to[1] - from[1];
      if (!g.here(half[0], half[1], Math.abs(dx) + Math.abs(dy) + (soft ? unit * 6 : 9))) { done(); continue; }
      if (!part.length) add(i);
      const long = Math.sqrt(dx * dx + dy * dy) || 1;
      const off = Math.abs((half[0] - from[0]) * dy - (half[1] - from[1]) * dx) / long;
      const under = thick && g.rooms.some(room => outside(room.box, half[0], half[1]) < long / 2);
      const step = [12, 6, 4, 3, 2].find(q => off * q * q < most * 144 && (!under || long * q < 50)) || 1;
      for (let j = i + step; j <= i + 12; j += step) add(j);
    }
    done();
  }

  // ---------- the stars
  /* Where the name of an arm lies its stars step aside. They turn together, so it is enough to look once which of
     them are under the letters */
  function veil(g) {
    const all = plate(+g.small), flat = all.flat ??= [...all.stars, ...all.heart.filter(s => s.flat > .5)],
      // most stars are nowhere near the word: those are sorted out by the box round it
      under = (letters, em) => {
        const X = letters.map(o => o.p[0]), Y = letters.map(o => o.p[1]), left = Math.min(...X) - em, right = Math.max(...X) + em, top = Math.min(...Y) - em, low = Math.max(...Y) + em;
        return flat.filter(({ x, y }) => x > left && x < right && y > top && y < low
          && letters.some(({ l, p }) => ((p[0] - x) ** 2 + (p[1] - y) ** 2 < ((WIDE[l] ? .68 : .9) * em) ** 2)));
      };
    for (const s of veiled) s.veil = 0;
    veiled = [];
    if (g.seen > .02)
      for (const w of words)
        if (w.now && w.k > .01) {
          for (const s of w.now.under ??= under(w.now, w.em)) { s.veil = w.k * g.seen; veiled.push(s); }
        }
  }
  function drawHeart(g) {
    const { S, o, big, back } = g, { u, w } = ballOf(g), M = g.along(...onBar(1, 0)), N = g.along(...onBar(0, 1));
    const close = nearer(S);
    plate(+g.small).heart.forEach((s, i) => {
      const [ax, ay, bx, by] = [                                      // one step along the bar, and one across it
        mix(u[0] / BALL[0], M[0], s.flat),
        mix(u[1] / BALL[0], M[1], s.flat),
        mix(w[0] / BALL[1], N[0], s.flat),
        mix(w[1] / BALL[1], N[1], s.flat)
      ];
      const x = o[0] + s.u * ax + s.w * bx, y = o[1] + s.u * ay + s.w * by;
      if (!g.here(x, y)) return;
      const size = s.size * big * (1 - s.veil) * (1 - g.covered(x, y)) * (1 - g.hush(x, y));
      if (size < .2) return;
      back.dot(x, y, size, OLD);
      for (const [j, large] of [.6, .45].entries())
        if (close[j] > .02) {
          const turn = i * 2.4 + j * 2.1, e = Math.cos(turn) * .55 * s.apart, q = Math.sin(turn) * .55 * s.apart;
          back.dot(x + e * ax + q * bx, y + e * ay + q * by, size * close[j] * large, OLD);
        }
    });
  }
  function drawStars(g, time) {
    const { S, big, X, Y, covered, hush } = g, { stars, bright } = plate(+g.small);
    bright.forEach((s, i) => {                                        // the brightest of them twinkle
      const x = X(s.x, s.y, s.h), y = Y(s.x, s.y, s.h);
      if (!g.here(x, y, 20) || s.veil > .5 || covered(x, y) + hush(x, y) > .5) return;
      g.back.glow(x, y, s.size * big * 5, [...blue, .5 + .3 * Math.sin(time * .9 + i * 2.4)]);
    });
    /* Those in front are a little larger than those behind. This runs some thousand times in every picture, so all of
       it is written out */
    const { o: [o0, o1], a: [a0, a1, a2], b: [b0, b1, b2], h: [h0, h1, h2], here, pen } = g;
    const near = .16 / g.unit / 54, close = nearer(S);
    for (const { x: p, y: q, h, size, step, row, veil } of stars) {
      const x = o0 + p * a0 + q * b0 + h * h0, y = o1 + p * a1 + q * b1 + h * h1;
      if (!here(x, y)) continue;
      const depth = p * a2 + q * b2 + h * h2, e = pen(depth);
      const s = size * big * (1 + near * depth) * (1 - veil) * (1 - covered(x, y)) * (1 - hush(x, y));
      if (s < .2) continue;
      e.dot(x, y, s, TONES[row]);
      if (close[0] > .02 && row < 2)
        for (let i = 0; i < 2; i++) {
          const [along, out, large] = FINER[i], s2 = s * close[i] * large, far = step / Math.sqrt(p * p + q * q);
          if (s2 < .4) continue;
          const u = (p * out - q * along) * far, w = (q * out + p * along) * far;
          e.dot(x + u * a0 + w * b0, y + u * a1 + w * b1, s2, TONES[row]);
        }
    }
  }

  // ---------- everything that is real
  const two = [[0, 0], [0, 0]];
  const stroke = (pen, x, y, x2, y2, wide, colour) => {
    two[0][0] = x;
    two[0][1] = y;
    two[1][0] = x2;
    two[1][1] = y2;
    pen.line(two, wide, colour);
  };
  /* The sign of a place, m pixels large: a pink light is a nursery, a light with points a star that exploded, and a black
     hole is dark in a ring of light */
  const sign = (pen, { kind }, x, y, m) => {
    if (m < .3) return;
    if (kind === '#') {
      pen.glow(x, y, m * 5.5, [...pink, .9]);
      pen.dot(x, y, m * 1.15, pink);
      pen.dot(x, y, m * .55, ink);
    } else if (kind === '+') pen.light(x, y, m * 4.6, FLASH);
    else {
      pen.glow(x, y, m * 4, [...WARM, .7]);
      pen.dot(x, y, m * 1.3, WARM);
      pen.dot(x, y, m * .85, night);
    }
  };
  function drawMarks(g, hit) {
    const { S, o, big, mark, front, at, pen, hush } = g;
    for (const { p, x, y, depth, k } of marks) {
      const size = big * k * (1 - hush(x, y));
      if (p.kind || size < .1 * big) continue;
      if (!p.weight) {
        pen(depth).glow(x, y, 6.5 * g.coarse * size, [...pink, .75]);
        pen(depth).dot(x, y, 1.6 * g.coarse * size, pink);
      }
      // a small screen has only room for the heavy ones
      else if (!g.small || p.weight >= 15) {
        pen(depth).glow(x, y, (p.size * 3 + 1) * size, [...WARM, .5]);
        pen(depth).dot(x, y, p.size * .8 * size, BALLS);
      }
    }
    if (S > .3)
      for (let i = 1, p = at(trail[0]); i < trail.length; i++) {
        const q = at(trail[i]), [x, y, h] = trail[i];
        stroke(pen(g.depth(x, y, h)), p[0], p[1], q[0], q[1], 1.15 * mix(1, .7, i / 30), FADE[i]);
        p = q;
      }
    for (const { p, x, y, depth, k } of marks) {
      if (p.kind && !p.near) sign(pen(depth), p, x, y, 3 * mark * k * (1 - hush(x, y)));
    }

    /* The Sun, and round it a circle with a radius of 1,000 light-years: all that the last step has shown. The Orion
       Nebula is so near that it hangs on this circle like a bead. On a small screen the circle would lie on the Sun
       */
    const [x, y] = at(sun), ringed = g.unit * .79 > 4.4 * mark + 1.2;
    if (ringed) {
      front.line(circle.map(([x, y]) => at([SUN + x, y, 0])), .9, ours);
      for (const m of marks) if (m.p.near) sign(front, m.p, m.x, m.y, (hit?.n === m.p ? 3.6 : 2.2) * mark * m.k);
    }
    marked(front, x, y, 5.4 * mark, 1, ours);
    // the black hole in the middle of it all
    front.glow(o[0], o[1], 18 * mark, [...WARM, .95]);
    front.dot(o[0], o[1], 4.4 * mark, [255, 246, 226]);
    front.dot(o[0], o[1], 2.5 * mark, night);
    if (hit && !hit.word && !hit.n.near) {                            // a thin ring round the one that is asked
      const wide = hit.n === US || hit.n === HEART ? 10 : 8;
      front.line(circle.map(([x, y]) => [hit.x + x * wide, hit.y + y * wide]), .9, ink);
    }
  }

  return {
    draw(c, v, put) {
      typed(v);
      const g = look(c, v), gone = v.time - clock;
      picture++;
      clock = v.time;
      // things come and go within a third of a second, or at once when the clock jumps or stands still
      g.pace = gone > 0 && gone < .5 ? 1 - Math.exp(-gone * 10) : 1;
      g.seen = smooth(.55, .85, g.S) * smooth(1.6, 1.15, g.S);        // how much of the names of the arms may show
      g.rooms = [];
      g.covered = (x, y) => {                                         // how much of a place the upright words need
        let k = 0;
        for (const room of g.rooms) {
          const deep = -outside(room.box, x, y);
          if (deep > 0) k = Math.max(k, room.k * Math.min(1, deep / 5));
        }
        return k * v.rest;
      };
      for (const m of marks) {
        const [x, y, h] = m.p;
        m.x = g.X(x, y, h);
        m.y = g.Y(x, y, h);
        m.depth = g.depth(x, y, h);
      }

      const hit = speak(g, v, put);
      shine.forEach((list, i) => drawBand(g, list, LIGHT[i], { soft: true }));
      const flat = k => [[g.a[0] * k, g.a[1] * k], [g.b[0] * k, g.b[1] * k]];
      g.back.haze(g.o, ...flat(33), [...RED, .3]);                    // the warm light of the middle, flat as the disc is
      g.back.haze(g.o, ...flat(19), [...WARM, .5]);
      g.back.glow(g.o[0], g.o[1], g.unit * 9, [...WARM, .85]);
      for (const list of lanes) drawBand(g, list, DUST);
      if (g.S > .3) for (const list of fine) drawBand(g, list, FINE, { thick: Math.max(.7, g.big) });
      veil(g);
      drawHeart(g);
      drawStars(g, v.time);
      drawMarks(g, hit);
      drawWords(g);
    }
  };
}
