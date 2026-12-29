/* The real sky: the stars, the lines between them, and where the Sun, the Moon and the planets stand on a given date.
   Nothing here draws. All angles are in radians, all times in milliseconds. */
import { RAD as D, TAU, mod } from './draw.js';

// Star positions (J2000), all 195 within one arc minute of the Yale Bright Star Catalogue. Two stars that the eye sees
// as one count as one, with their light together. Add a constellation by adding a line: name | Han name | stars as
// name,hours,minutes,degrees,minutes,magnitude ; ... | lines between them, by position in the list
const CATALOGUE = [
  'Aries|白羊|Hamal,2,7.2,23,28,2;Sheratan,1,54.6,20,48,2.6;Mesarthim,1,53.5,19,18,3.9;,2,50,27,16,3.6;Botein,3,11.6,19,44,4.4|4-3,3-0,0-1,1-2',
  'Taurus|金牛|Aldebaran,4,35.9,16,31,.9;Elnath,5,26.3,28,36,1.7;Tianguan,5,37.6,21,9,3;Ain,4,28.6,19,11,3.5;,4,22.9,17,33,3.8;,4,19.8,15,38,3.7;,4,28.7,15,52,3.4;,4,.7,12,29,3.5;Alcyone,3,47.5,24,6,2.9;,3,24.8,9,2,3.6|0-2,0-6,6-5,5-4,4-3,3-1,5-7,7-9,4-8',
  'Gemini|双子|Castor,7,34.6,31,53,1.6;Pollux,7,45.3,28,2,1.1;Alhena,6,37.7,16,24,1.9;Mebsuta,6,43.9,25,8,3;Tejat,6,23,22,31,2.9;Propus,6,14.9,22,30,3.3;Wasat,7,20.1,21,59,3.5;Mekbuda,7,4.1,20,34,4;,7,18.1,16,32,3.6;,7,11.1,30,15,4.4|0-9,9-3,3-4,4-5,1-6,6-7,7-2,6-8,0-1',
  'Cancer|巨蟹|Acubens,8,58.5,11,51,4.3;Asellus Australis,8,44.7,18,9,3.9;,8,43.3,21,28,4.7;,8,46.7,28,46,4;Tarf,8,16.5,9,11,3.5|0-1,1-2,2-3,1-4',
  'Leo|狮子|Regulus,10,8.4,11,58,1.4;,10,7.3,16,46,3.5;Algieba,10,20,19,50,2;Adhafera,10,16.7,23,25,3.4;Rasalas,9,52.8,26,0,3.9;,9,45.9,23,46,3;Zosma,11,14.1,20,31,2.6;Chertan,11,14.2,15,26,3.3;Denebola,11,49.1,14,34,2.1|0-1,1-2,2-3,3-4,4-5,2-6,6-8,8-7,7-0,6-7',
  'Virgo|室女|Spica,13,25.2,-11,10,1;Porrima,12,41.7,-1,27,2.7;Vindemiatrix,13,2.2,10,58,2.8;,12,55.6,3,24,3.4;Heze,13,34.7,-0,36,3.4;Zavijava,11,50.7,1,46,3.6;Zaniah,12,19.9,-0,40,3.9;Syrma,14,16,-6,0,4.1;,14,43.1,-5,40,3.9|0-1,1-3,3-2,1-6,6-5,3-4,4-0,4-7,7-8',
  'Libra|天秤|Zubenelgenubi,14,50.9,-16,2,2.7;Zubeneschamali,15,17,-9,23,2.6;,15,35.5,-14,47,3.9;Brachium,15,4.1,-25,17,3.3|0-1,1-2,0-3,0-2',
  'Scorpius|天蝎|Antares,16,29.4,-26,26,1;Acrab,16,5.4,-19,48,2.6;Dschubba,16,.3,-22,37,2.3;Fang,15,58.9,-26,7,2.9;Alniyat,16,21.2,-25,36,2.9;,16,35.9,-28,13,2.8;Larawag,16,50.2,-34,18,2.3;,16,51.9,-38,3,3;,16,54.6,-42,22,3.6;,17,12.2,-43,14,3.3;Sargas,17,37.3,-43,0,1.9;,17,47.6,-40,8,3;,17,42.5,-39,2,2.4;Shaula,17,33.6,-37,6,1.6|1-2,2-3,2-4,4-0,0-5,5-6,6-7,7-8,8-9,9-10,10-11,11-12,12-13',
  'Ophiuchus|蛇夫|Rasalhague,17,34.9,12,34,2.1;Sabik,17,10.4,-15,43,2.4;,16,37.2,-10,34,2.6;Yed Prior,16,14.3,-3,42,2.7;Cebalrai,17,43.5,4,34,2.8;,16,57.7,9,23,3.2;,17,22,-25,0,3.3;Marfik,16,30.9,1,59,3.8|0-5,5-7,7-3,3-2,2-1,1-4,4-0,1-6',
  'Sagittarius|人马|Kaus Australis,18,24.2,-34,23,1.8;Nunki,18,55.3,-26,18,2;Ascella,19,2.6,-29,53,2.6;Kaus Media,18,21,-29,50,2.7;Kaus Borealis,18,28,-25,25,2.8;,18,45.7,-26,59,3.2;,19,6.9,-27,40,3.3;Alnasl,18,5.8,-30,25,3;Albaldah,19,9.8,-21,1,2.9|0-3,3-4,4-5,5-1,1-6,6-2,2-0,5-2,3-7,7-0,3-5,1-8',
  'Capricornus|摩羯|Algedi,20,18.1,-12,33,3.6;Dabih,20,21,-14,47,3.1;,20,46.1,-25,16,4.1;,20,51.8,-26,55,4.1;,21,26.7,-22,25,3.7;Deneb Algedi,21,47,-16,8,2.9;Nashira,21,40.1,-16,40,3.7;,21,5.9,-17,14,4.1|0-1,1-2,2-3,3-4,4-5,5-6,6-7,7-1',
  'Aquarius|宝瓶|Sadalsuud,21,31.6,-5,34,2.9;Sadalmelik,22,5.8,-0,19,2.9;Sadachbia,22,21.7,-1,23,3.8;,22,28.8,-0,1,3.7;,22,35.4,-0,7,4;,22,52.6,-7,35,3.7;Skat,22,54.7,-15,49,3.3;Albali,20,47.7,-9,30,3.8;Ancha,22,16.8,-7,47,4.2|7-0,0-1,1-2,2-3,3-4,4-5,5-6,1-8',
  'Pisces|双鱼|Alrescha,2,2,2,46,3.8;,1,31.5,15,21,3.6;Fumalsamakah,23,3.9,3,49,4.5;,23,17.2,3,17,3.7;,23,39.9,5,38,4.1;,23,59.3,6,52,4;,0,48.7,7,35,4.4;,1,2.9,7,53,4.3;,1,30.2,6,9,4.8;,1,45.4,9,9,4.3;,1,13.7,24,35,4.7;,23,26.9,1,15,4.9|2-3,3-11,3-4,4-5,5-6,6-7,7-8,8-0,0-9,9-1,1-10',
  'Orion|猎户|Betelgeuse,5,55.2,7,24,.5;Rigel,5,14.5,-8,12,.1;Bellatrix,5,25.1,6,21,1.6;Mintaka,5,32,-0,18,2.2;Alnilam,5,36.2,-1,12,1.7;Alnitak,5,40.8,-1,57,1.7;Saiph,5,47.8,-9,40,2.1;Meissa,5,35.1,9,56,3.5|0-2,0-5,2-3,3-4,4-5,5-6,3-1,1-6,7-0,7-2',
  'Canis Major|大犬|Sirius,6,45.1,-16,43,-1.5;Mirzam,6,22.7,-17,57,2;Wezen,7,8.4,-26,24,1.8;Adhara,6,58.6,-28,58,1.5;Aludra,7,24.1,-29,18,2.4;,7,3,-23,50,3|0-1,0-5,5-2,2-3,2-4',
  'Canis Minor|小犬|Procyon,7,39.3,5,14,.4;Gomeisa,7,27.2,8,17,2.9|0-1',
  'Auriga|御夫|Capella,5,16.7,46,0,.1;Menkalinan,5,59.5,44,57,1.9;Mahasim,5,59.7,37,13,2.6;Hassaleh,4,57,33,10,2.7;Almaaz,5,2,43,49,3;Elnath,5,26.3,28,36,1.7|0-1,1-2,2-5,5-3,3-4,4-0',
  'Perseus|英仙|Mirfak,3,24.3,49,52,1.8;Algol,3,8.2,40,57,2.1;,3,4.8,53,30,2.9;,3,42.9,47,47,3;,3,57.9,40,1,2.9;ζ Per,3,54.1,31,53,2.9|2-0,0-3,3-4,4-5,0-1',
  'Andromeda|仙女|Alpheratz,0,8.4,29,5,2.1;,0,39.3,30,52,3.3;Mirach,1,9.7,35,37,2.1;Almach,2,3.9,42,20,2.1|0-1,1-2,2-3',
  'Pegasus|飞马|Markab,23,4.8,15,12,2.5;Scheat,23,3.8,28,5,2.4;Alpheratz,0,8.4,29,5,2.1;Algenib,0,13.2,15,11,2.8;Enif,21,44.2,9,53,2.4;Homam,22,41.5,10,50,3.4;Biham,22,10.2,6,12,3.5|0-1,1-2,2-3,3-0,0-5,5-6,6-4',
  'Cassiopeia|仙后|Caph,0,9.2,59,9,2.3;Schedar,0,40.5,56,32,2.2;,0,56.7,60,43,2.5;Ruchbah,1,25.8,60,14,2.7;Segin,1,54.4,63,40,3.4|0-1,1-2,2-3,3-4',
  'Ursa Major|大熊|Dubhe,11,3.7,61,45,1.8;Merak,11,1.8,56,23,2.4;Phecda,11,53.8,53,42,2.4;Megrez,12,15.4,57,2,3.3;Alioth,12,54,55,58,1.8;Mizar,13,23.9,54,56,2.2;Alkaid,13,47.5,49,19,1.9|0-1,1-2,2-3,3-0,3-4,4-5,5-6',
  'Ursa Minor|小熊|Polaris,2,31.8,89,16,2;Yildun,17,32.2,86,35,4.4;,16,46,82,2,4.2;,15,44.1,77,48,4.3;Kochab,14,50.7,74,9,2.1;Pherkad,15,20.7,71,50,3;,16,17.5,75,45,5|0-1,1-2,2-3,3-4,4-5,5-6,6-3',
  'Boötes|牧夫|Arcturus,14,15.7,19,11,0;Izar,14,45,27,4,2.4;Seginus,14,32.1,38,19,3;Nekkar,15,1.9,40,23,3.5;,15,15.5,33,19,3.5;Muphrid,13,54.7,18,24,2.7;,14,31.8,30,22,3.6|0-1,1-4,4-3,3-2,2-6,6-0,0-5',
  'Lyra|天琴|Vega,18,36.9,38,47,0;Sheliak,18,50.1,33,22,3.5;Sulafat,18,58.9,32,41,3.2;,18,54.5,36,54,4.3;,18,44.8,37,36,4.4|0-4,4-3,3-2,2-1,1-4',
  'Cygnus|天鹅|Deneb,20,41.4,45,17,1.2;Sadr,20,22.2,40,15,2.2;Aljanah,20,46.2,33,58,2.5;Fawaris,19,45,45,8,2.9;Albireo,19,30.7,27,58,3.1;,19,56.3,35,5,3.9|0-1,1-5,5-4,1-2,1-3',
  'Aquila|天鹰|Altair,19,50.8,8,52,.8;Tarazed,19,46.3,10,37,2.7;Alshain,19,55.3,6,24,3.7;,19,25.5,3,7,3.4;,19,5.4,13,52,3;,19,6.2,-4,53,3.4;,20,11.3,-0,49,3.2|1-0,0-2,0-3,3-5,3-4,3-6'
];
const TILT = 23.4393 * D;                                            // of the Earth's axis
// each star gets its place on the band as well: longitude along the path of the Sun, latitude away from it
export const constellations = CATALOGUE.map((row, k) => {
  const [name, han, stars, lines] = row.split('|');
  return {
    name,
    han,
    zodiac: k < 13,
    lines: lines.split(',').map(l => l.split('-').map(Number)),
    stars: stars.split(';').map(text => {
      const q = text.split(','),
        ra = (+q[1] + q[2] / 60) * 15 * D,
        dec = (Math.abs(+q[3]) + q[4] / 60) * D * (q[3][0] === '-' ? -1 : 1);
      const x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec);
      return {
        name: q[0],
        mag: +q[5],
        ra,
        dec,
        lon: mod(Math.atan2(y * Math.cos(TILT) + z * Math.sin(TILT), x), TAU),
        lat: Math.asin(z * Math.cos(TILT) - y * Math.sin(TILT))
      };
    })
  };
});
export const zodiac = constellations.filter(k => k.zodiac && k.name !== 'Ophiuchus');

const days = ms => ms / 864e5 - 10957.5;                             // since noon on 1 January 2000
function sunDegrees(d) {
  const g = (357.529 + .98560028 * d) * D;
  return 280.466 + .9856474 * d + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g);
}
export const sunAt = ms => mod(sunDegrees(days(ms)) * D, TAU);

// Where the planets are round the Sun. JPL's approximate elements, good from 1800 to 2050:
// a, e, I, L, longitude of perihelion, node, then the change of each in a century
const ELEMENTS = {
  Mercury: [
    0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 0.00000037, 0.00001906, -0.00594749,
    149472.67411175, 0.16047689, -0.12534081
  ],
  Venus: [
    0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 0.00000390, -0.00004107,
    -0.00078890, 58517.81538729, 0.00268329, -0.27769418
  ],
  Earth: [
    1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0, 0.00000562, -0.00004392, -0.01294668,
    35999.37244981, 0.32327364, 0
  ],
  Mars: [
    1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.00001847, 0.00007882, -0.00813131,
    19140.30268499, 0.44441088, -0.29257343
  ],
  Jupiter: [
    5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -0.00011607, -0.00013253,
    -0.00183714, 3034.74612775, 0.21252668, 0.20469106
  ],
  Saturn: [
    9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -0.00125060, -0.00050991, 0.00193609,
    1222.49362201, -0.41897216, -0.28867794
  ],
  Uranus: [
    19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, -0.00196176, -0.00004397,
    -0.00242939, 428.48202785, 0.40805281, 0.04240589
  ],
  Neptune: [
    30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.00026291, 0.00005105, 0.00035372,
    218.45945325, -0.32241464, -0.00508664
  ]
};
export function planets(ms) {
  const T = days(ms) / 36525;
  return Object.entries(ELEMENTS).map(([name, q]) => {
    const a = q[0] + q[6] * T,
      e = q[1] + q[7] * T,
      I = (q[2] + q[8] * T) * D,
      L = q[3] + q[9] * T,
      w = q[4] + q[10] * T,
      O = (q[5] + q[11] * T) * D;
    const M = (mod(L - w + 180, 360) - 180) * D;
    let E = M + e * Math.sin(M);
    for (let i = 0; i < 6; i++) E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    const x = a * (Math.cos(E) - e),
      y = a * Math.sqrt(1 - e * e) * Math.sin(E),
      p = w * D - O,
      cp = Math.cos(p),
      sp = Math.sin(p),
      cO = Math.cos(O),
      sO = Math.sin(O),
      cI = Math.cos(I);
    const X = (cp * cO - sp * sO * cI) * x - (sp * cO + cp * sO * cI) * y,
      Y = (cp * sO + sp * cO * cI) * x + (cp * cO * cI - sp * sO) * y;
    return { name, a, x: X, y: Y, r: Math.hypot(X, Y) };
  });
}

// Sun, Moon and planets as seen from the Earth. Good to a fraction of a degree.
export function bodies(ms) {
  const d = days(ms), s = a => Math.sin(a * D), sun = sunDegrees(d);
  const L = 218.316 + 13.176396 * d,
    M = 134.963 + 13.064993 * d,
    F = 93.272 + 13.22935 * d,
    E = 297.85 + 12.190749 * d,
    g = 357.529 + .98560028 * d;
  const moon = L + 6.289 * s(M) + 1.274 * s(2 * E - M) + .658 * s(2 * E) + .214 * s(2 * M) - .186 * s(g)
    - .114 * s(2 * F);
  const lat = 5.128 * s(F) + .281 * s(M + F) + .278 * s(M - F);
  const around = planets(ms), earth = around.find(p => p.name === 'Earth');
  const list = [
    { name: 'Sun', lon: mod(sun * D, TAU), lat: 0 },
    { name: 'Moon', lon: mod(moon * D, TAU), lat: lat * D }
  ];
  for (const p of around)
    if (p !== earth) list.push({ name: p.name, lon: mod(Math.atan2(p.y - earth.y, p.x - earth.x), TAU), lat: 0 });
  list.phase = mod(moon - sun, 360);                                 // 0 new, 90 first quarter, 180 full
  list.lit = (1 - Math.cos(list.phase * D)) / 2;
  return list;
}

// which constellation a longitude falls in, by the real borders along the path of the Sun
const BORDERS = [
  ['Pisces', 351.6], ['Aries', 28.7], ['Taurus', 53.4], ['Gemini', 90.1], ['Cancer', 117.9], ['Leo', 138],
  ['Virgo', 173.8], ['Libra', 217.8], ['Scorpius', 241], ['Ophiuchus', 247.6], ['Sagittarius', 266.2],
  ['Capricornus', 299.7], ['Aquarius', 327.5]
];
export function house(lon) {
  const a = mod(lon / D, 360);
  let name = 'Pisces';
  for (const [n, from] of BORDERS.slice(1)) if (a >= from) name = n;
  return a >= BORDERS[0][1] ? 'Pisces' : name;
}
export const moonLine = b => `Moon in ${house(b[1].lon)}, ${(b.lit * 100).toFixed(0)}%\u00a0lit, ${b.phase < 180 ? 'waxing' : 'waning'}`;
