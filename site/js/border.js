/* The first two ways: what one passes between the planets and the constellations. One thin line draws nearly all of
   it, and every line is the way that something takes: a wind, a comet, a spacecraft, a star.

     border       from the planets to the nearest stars: where the solar system ends. Behind Neptune comes the Kuiper
                  belt, then the bubble that the wind of the Sun blows, then worlds and comets on long orbits, and at
                  last two clouds of comets, the inner one bent like a flower. Red is what people have sent out there
     neighbours   from the nearest stars to the constellations: every star that is easy to see without a telescope, in
                  its place and with the way behind it that it has come. And the star clusters next door, a few famous
                  worlds, the bubble in which all of us live, and how far our radio has got
     edge         how far the edge of the first bubble is away. The test looks at it

   Measured   The worlds, comets and spacecraft, each where it is on the day that the page shows. The stars, how far
              away they are and how they move. The clouds round the second bubble. The sources stand at the lists
   By rule    The dots of the Kuiper belt, as Petit et al. 2011 (AJ 142, 131) and Gladman et al. 2012 (AJ 144, 23)
              have counted it; far out they get fewer and fewer. The first bubble: the simplest one that there is
              (Parker 1961, ApJ 134, 20), with its nose in the right direction and about as large as Voyager 1 and 2
              have found it. Its real shape is still disputed. The two clouds of comets, which nobody has ever seen:
              the inner one as the pull of the Milky Way bends it, see Nesvorný et al. 2025 (arXiv 2502.11252). And
              the single stars of the clusters: half of them within 14 light years

   In this order: the lists of the first way and of the second, places and orbits, tools for drawing, what the first
   way is made of, and the two pictures */
import { PI, RAD as D, TAU, chance, clamp, mix, smooth } from './draw.js';
import { aside, lengthOf } from './deep.js';
import { figures } from './near.js';
import { planets } from './sky.js';

// ---------- the lists of the first way
/* Worlds behind Neptune. Add one by adding a line:
     Han name | name | how long drawn out its orbit is (0: a circle) | how near it comes to the Sun, in AU | tilt,
       node and perihelion of the orbit, in degrees | the day when it is nearest to the Sun, as a Julian date | one
       true thing, or nothing: then it tells how long it takes to go round
   * in front: its name always shows, the others wait for the pointer. All from JPL Horizons at the end of 2026
   (ssd.jpl.nasa.gov/horizons, elements seen from the middle of the solar system) */
const WORLDS = [
  '*冥王星|Pluto|.24857|29.435|17.265|110.413|111.8|2447566.3|It has a bright heart of frozen nitrogen',
  '*阋神星|Eris|.43843|38.094|43.993|35.976|151.221|2545669.9|Because of it Pluto is no longer called a planet',
  '妊神星|Haumea|.19503|34.696|28.205|121.946|239.947|2500198.4|Shaped like an egg, it turns round in four hours',
  '鸟神星|Makemake|.16039|38.201|29.002|79.441|296.065|2407946.4|',
  '共工星|Gonggong|.50341|33.304|30.803|336.839|206.99|2399391.7|',
  '创神星|Quaoar|.03693|41.735|7.991|188.913|157.556|2478981.8|It is small, but it has rings',
  '*赛德娜|Sedna|.84956|76.191|11.929|144.402|311.285|2479347.8|It comes nearest in 2076, once in 11,000 years',
  '|2012 VP113|.69307|80.517|24.052|90.802|293.897|2443909.9|',
  '|Leleākūhonua|.94657|64.766|11.67|300.981|118.257|2480270.2|',
  '|2017 OF201|.94578|44.922|16.205|328.592|337.73|2426273.7|',
  '|2023 KQ14|.73862|65.897|10.98|72.104|198.737|2474735.2|',
  '|2014 FE72|.98234|36.101|20.633|336.829|133.921|2439061.5|',
  '|Geyagugv|.92143|35.25|54.111|135.213|348.057|2473015.9|Named in 2026, after a Cherokee messenger of the sky',
  '|2013 SY99|.93269|49.946|4.226|29.509|32.195|2471637.6|',
  '|2010 GB174|.86061|48.588|21.563|130.716|347.269|2433928.5|',
  '|2021 RR205|.94381|55.546|7.643|108.343|208.591|2448517.4|'
];
// comets that many people have seen, written in the same way
const COMETS = [
  "*哈雷彗星|Halley's Comet|.9673|.584|162.246|58.836|111.736|2474032.2|It turned back in 2023 and is with us in 2061",
  '*海尔-波普彗星|Hale-Bopp|.99488|.919|89.365|282.547|130.662|2450539.8|The great comet of 1997',
  '百武彗星|Hyakutake|.99987|.229|124.769|188.458|130.401|2450205.5|The great comet of 1996',
  '|NEOWISE|.99919|.292|128.752|60.88|37.131|2459034.5|The comet of the summer of 2020',
  '麦克诺特彗星|McNaught|.99992|.172|77.995|267.263|156.044|2454113.8|In January 2007 one could see it by day',
  '多纳蒂彗星|Donati|.99601|.578|117.006|167.122|128.929|2399953.1|The first comet on a photograph, in 1858'
];
/* Comets that fell out of the outer cloud: Han name | name | tilt, node and perihelion | from how far out they came,
   in AU | one true thing. From Horizons too, but for the year 1800, before the planets had bent their ways. How far
   out: where it is listed, from the Catalogue of Cometary Orbits (pad2.astro.amu.edu.pl/comets), which also counts
   how a comet pushes itself with its own steam */
const FALLEN = [
  '*紫金山-阿特拉斯彗星|Tsuchinshan-ATLAS|139.04|21.58|308.58|97711|Seen in October 2024. Nobody will see it twice',
  '*|Bernardinelli-Bernstein|95.47|190|326.28|42980|The largest one we know, 130 km. It passes in 2031',
  '|Siding Spring|129|300.97|2.41|52059|In 2014 it passed Mars, nearer than the Moon is to us',
  '|PANSTARRS K2|87.57|88.09|236.21|56350|',
  '|Bowell|1.77|120.63|134.6|37490|Jupiter threw it out for good',
  '|PANSTARRS L4|84.09|65.65|333.66|64850|',
  '科胡特克彗星|Kohoutek|14.28|258.37|37.85|115100|In 1973 everybody had expected more of it',
  '|Boattini|55.48|43.04|88.08|32680|',
  '|PANSTARRS S3|58.51|215.67|6.81|108400|'
];
/* What people have sent out of the solar system: Han name | name | where it was on 1 January 2027 | how far it flies
   in a day | one true thing | some places on the way it took. In AU along the axes of the Earth's equator, from
   Horizons. They fly nearly straight on, so this will do for many years: after ten it is wrong by .1 AU */
const SENT = 2461406.5, PROBES = [                                    // that day, as a Julian date
  `旅行者1号|Voyager 1|-32.27298 -165.7835 36.59225|-.001194817 -.009471116 .002082342|Nothing we made is farther away
  |1 -.2 -.1; .8 1.2 .6; -.7 2.7 1.2; -3 3.8 1.7; -4.4 3.2 1.5; -9.5 -.5 .2; -11.4 -8.2 1.9; -16.9 -44.8 10`,
  `旅行者2号|Voyager 2|40.11362 -61.29588 -125.00156|.00242778 -.002349668 -.008141673|It has been to all four giants
  |.9 -.5 -.2; .9 1 .6; -.2 2.2 1.2; -2 3.1 1.5; -3.9 3.3 1.5; -6.9 1 .7; -9.4 -2.1 -.5; -7.5 -8.6 -3.5;
  -3.6 -17.2 -7.5; 6 -27.4 -11.5; 16.7 -38.5 -46.7`,
  `先驱者10号|Pioneer 10|24.13627 125.77172 62.62093|.000708858 .006096691 .003022759|It was the first at Jupiter
  |-1 .2 .1; -.7 -1.2 -.6; .4 -2.3 -1.1; 2.2 -3 -1.4; 3.8 -3 -1.4; 5.6 -.8 -.2; 7.1 2.2 1.3; 9.5 11.1 5.7;
  13.9 40.6 20.4`,
  `先驱者11号|Pioneer 11|29.30153 -113.40054 -18.25623|.002331817 -.005907191 -.001031064|It was the first at Saturn
  |-.9 -.3 -.1; .1 -1.4 -.7; 1.3 -1.6 -.8; 3 -1.5 -.8; 4.9 -.7 -.4; 4 .8 .8; 2.8 1.9 1.6; 1.2 2.8 2.3; -.5 3.3 2.6;
  -4.8 3.2 2.4; -7.5 2.4 1.7; -9.2 1.5 1.1; -9.2 -6.3 0; -7.3 -15.6 -1.4; -3.6 -27.6 -3.4; 2.4 -44.3 -6.3`,
  `新视野号|New Horizons|21.12912 -58.66712 -22.91033|.003063981 -.006726155 -.002606985|It flew past Pluto in 2015
  |-.5 .8 .3; -1.6 -.5 -.2; -2.1 -3.7 -1.5; -.7 -9 -3.7; 6.9 -27.2 -10.7`
];
// where the first of them will be in so many years
const YEARS = [100, 1000, 10000, 30000];

/* The bubble round the solar system. nose: from where the thin wind between the stars comes, as longitude and
   latitude in the plane of the Earth's path (Swaczyna et al. 2022, arXiv 2201.05463). far: how many AU away the edge
   is there. Voyager 1 went through it at 121.6 AU in 2012 and Voyager 2 at 119 AU in 2018, both beside the nose */
const BUBBLE = { nose: [255.59, 5.14], far: 113 };
/* The stars of the Milky Way lie in a disc and pull everything back to the middle of it. That has turned the long
   orbits since the planets were made, the longer ones more. TIDE: half the length, in AU, of an orbit that has got
   its full measure of it in 4.57 billion years, with a tenth of a Sun in every cubic parsec */
const TIDE = 6200;

// ---------- the lists of the second way
/* Bright stars that belong to no figure of near.js. Add one by adding a line:
     Han name | name | right ascension and declination in degrees, light years, how bright it looks, its class, and
       its motion: to the east and to the north in thousandths of an arc second a year, and away from us in km a
       second | one true thing, or nothing: then it tells how old its light is
   Distances from Hipparcos (2007), the rest from the Bright Star Catalogue, both at heasarc.gsfc.nasa.gov */
const STARS = [
  '老人星|Canopus|96 -52.7 309 -.7 F 22 21 21|Ships in space steer by it',
  '水委一|Achernar|24.4 -57.2 139 .5 B 95 -35 16|It spins so fast that it is a third wider than high',
  '马腹一|Hadar|211 -60.4 392 .6 B -32 -19 6|',
  '十字架二|Acrux|186.7 -63.1 322 .8 B -34 -7 -1|The foot of the Southern Cross',
  '北落师门|Fomalhaut|344.4 -29.6 25 1.2 A 333 -165 7|Rings of dust lie round it',
  '十字架三|Mimosa|191.9 -59.7 279 1.3 B -48 -14 16|',
  '十字架一|Gacrux|187.8 -57.1 89 1.6 M 23 -262 21|The top of the Southern Cross',
  '南船五|Miaplacidus|138.3 -69.7 113 1.7 A -162 108 -5|',
  '鹤一|Alnair|332.1 -47 101 1.7 B 129 -151 12|',
  '海石一|Avior|125.6 -59.5 605 1.9 K -26 14 2|',
  '孔雀十一|Peacock|306.4 -56.7 179 1.9 B 7 -89 2|It got this name for the pilots of the Royal Air Force',
  '三角形三|Atria|252.2 -69 391 1.9 K 14 -34 -3|',
  '星宿一|Alphard|141.9 -8.7 180 2 K -14 33 -4|Its Arabic name means the solitary one',
  '土司空|Diphda|10.9 -18 96 2 G 234 33 13|',
  '库楼三|Menkent|211.7 -36.4 59 2.1 K -519 -519 1|',
  '贯索四|Alphecca|233.7 26.7 75 2.2 A 121 -89 2|The jewel of the Northern Crown',
  '天棓四|Eltanin|269.1 51.5 154 2.2 K -8 -19 -28|It showed James Bradley in 1728 that the Earth moves',
  '火鸟六|Ankaa|6.6 -42.3 85 2.4 K 203 -396 75|',
  '天钩五|Alderamin|319.6 62.6 49 2.4 A 151 49 -10|The pole star of the year 7500',
  '天囷一|Menkar|45.6 4.1 249 2.5 M -9 -78 -26|',
  '常陈一|Cor Caroli|194 38.3 115 2.9 A -234 56 -3|The heart of King Charles',
  '蒭藁增二|Mira|34.8 -3 299 3 M -8 -237 64|It goes out and comes back, once in eleven months'
];
/* All other stars that look brighter than magnitude 4 and are 15 to 700 light years away, the nearest first. The same
   numbers from the same places; ... */
const MORE = `
  12.3 57.8 19 3.4 F 1100 -529 9; 302.2 -66.2 20 3.6 G 1207 -1131 -22; 6.4 -77.3 24 2.8 G 2215 324 23;
  275.3 72.7 26 3.6 F 532 -350 33; 72.5 7.0 26 3.2 F 466 12 24; 266.6 27.7 27 3.4 G -311 -751 -16;
  86.1 -22.4 29 3.6 F -293 -370 -10; 55.8 -9.8 29 3.5 K -92 745 -6; 250.3 31.6 35 2.8 G -470 394 -70;
  239.1 15.7 37 3.9 F 312 -1281 7; 331.8 25.3 38 3.8 F 298 25 -4; 238.8 -63.4 40 2.9 F -191 -398 0;
  143.2 51.7 44 3.2 F -954 -531 15; 354.8 77.6 46 3.2 K -67 151 -42; 48.0 -29.0 46 3.9 F 339 640 -21;
  311.3 61.8 47 3.4 K 87 818 -87; 134.8 48.0 47 3.1 A -444 -226 9; 89.1 -14.2 49 3.7 F -42 139 -2;
  135.2 41.8 52 4 F -440 -246 26; 220.6 -65.0 54 3.2 A -192 -232 7; 29.0 -51.6 58 3.7 G 681 292 -6;
  101.3 12.9 59 3.4 F -116 -191 25; 200.2 -36.7 59 2.8 A -341 -85 0; 275.3 -2.9 60 3.3 K -547 -700 9;
  142.7 -40.5 61 3.6 F -182 73 9; 28.3 29.6 63 3.4 F 11 -235 -13; 86.8 -51.1 63 3.9 A 11 85 20;
  121.9 -24.3 64 2.8 F -83 49 46; 99.2 -19.3 64 4 K 59 -62 3; 318.7 38.0 66 3.7 F 160 435 -21;
  325.4 -77.4 69 3.8 K 45 -240 34; 237.7 4.5 70 3.7 A 128 63 -9; 86.7 -14.8 70 3.5 A -16 -1 20;
  29.7 -61.6 72 2.9 F 264 27 1; 236.1 6.4 74 2.6 K 137 47 3; 258.8 24.8 75 3.1 A -21 -157 -40;
  349.4 -58.2 75 4 F -29 79 18; 171.0 10.5 77 3.9 F 168 -75 -10; 6.6 -43.7 78 3.9 A 109 29 11;
  142.9 63.1 78 3.7 F 109 28 -10; 40.8 3.2 80 3.5 A -142 -152 -5; 131.2 -54.7 81 2 A 23 -78 2;
  354.4 46.5 86 3.8 G 162 -421 7; 187.5 -16.5 87 3 B -210 -138 9; 271.8 9.6 87 3.7 A -60 80 -24;
  87.7 -35.8 87 3.1 K 59 401 89; 159.3 -48.2 88 3.8 F -155 -17 19; 77.0 -5.1 89 2.8 A -95 -81 -9;
  195.6 -71.5 91 3.6 K 256 -21 37; 246.0 61.5 92 2.7 G -17 61 -14; 163.3 34.2 95 3.8 K 87 -278 16;
  163.4 -58.9 95 3.8 K 67 30 8; 102.0 -61.9 97 3.3 A -69 269 21; 56.0 -64.8 97 3.9 K 313 76 51;
  288.1 67.7 97 3.1 G 94 93 25; 309.4 -47.3 98 3.1 K 53 66 -1; 309.4 14.6 101 3.6 F 113 -33 -23;
  211.6 -26.7 101 3.3 K 44 -139 27; 231.2 59.0 101 3.3 K -9 17 -11; 153.7 -42.1 101 3.9 A -145 45 7;
  337.8 50.3 103 3.8 A 138 19 -4; 267.0 2.7 103 3.8 A -22 -74 -7; 300.1 -72.9 105 4 A 74 -132 -2;
  264.4 -15.4 105 3.5 F -42 -58 -43; 342.5 24.6 106 3.5 G 147 -42 14; 244.6 -4.7 106 3.2 G 85 41 -10;
  126.4 -66.1 108 3.8 K -36 -155 27; 250.7 38.9 109 3.5 G 37 -83 8; 69.5 -14.3 110 3.9 K -75 -156 42;
  232.0 29.1 112 3.7 F -179 86 -19; 152.7 -12.4 113 3.6 K -202 -89 19; 268.4 56.9 113 3.8 K 94 80 -26;
  47.4 44.9 113 3.8 K 177 -157 29; 138.6 2.3 113 3.9 B 129 -310 -10; 87.8 -20.9 114 3.8 K 227 -649 99;
  21.0 -8.2 114 3.6 K -79 -218 17; 63.5 -42.3 115 3.9 K 46 -209 22; 342.4 66.2 115 3.5 K -65 -125 -12;
  147.8 59.0 116 3.8 F -293 -151 27; 60.8 6.0 117 3.9 A 5 -3 -6; 161.7 -49.4 117 2.7 G 74 -48 6;
  228.1 -52.1 117 3.4 G -112 -73 -10; 275.9 21.8 119 3.8 K 196 -242 -58; 111.4 27.8 120 3.8 G -123 -86 8;
  292.4 51.7 121 3.8 A 20 130 -20; 126.4 -3.9 122 3.9 A -66 -23 10; 17.1 -10.2 124 3.5 K 218 -138 12;
  289.3 53.4 124 3.8 G 59 125 -29; 139.7 36.8 125 3.8 A -30 -122 4; 267.5 -37.0 126 3.2 K 49 33 25;
  89.9 54.3 126 3.7 K 81 -125 8; 32.4 35.0 127 3 A 150 -40 10; 290.4 -17.8 127 3.9 F -24 24 1;
  176.4 -66.7 127 3.6 A -103 37 16; 342.1 -51.3 129 3.5 A 108 -71 0; 131.7 6.4 129 3.4 G -189 -51 36;
  173.3 -31.9 130 3.5 G -206 -40 -5; 14.2 38.5 130 3.9 A 152 33 8; 190.4 -49.0 130 2.2 A -189 -5 -6;
  145.3 9.9 130 3.5 F -142 -37 27; 189.4 -48.5 131 3.9 A -184 -5 5; 199.7 -23.2 134 3 G 64 -45 -5;
  221.6 1.9 134 3.7 A -114 -26 -6; 311.2 -66.2 135 3.4 A -46 12 10; 44.1 -8.9 137 3.9 K 79 -220 -20;
  269.4 29.2 137 3.7 G 84 -17 -2; 154.3 42.9 138 3.5 A -164 -38 18; 247.6 21.5 139 2.8 G -98 -15 -26;
  107.2 -70.5 140 3.8 K 23 106 3; 115.5 -72.6 141 4 K 30 18 48; 116.1 24.4 141 3.6 G -33 -52 21;
  286.2 -21.7 142 3.8 G 80 -60 25; 22.8 -49.1 142 4 K 142 151 -7; 318.2 30.2 143 3.2 G 1 -56 17;
  162.4 -16.2 144 3.1 K 94 200 -1; 2.4 -45.7 144 3.9 K 124 -181 -9; 167.4 44.5 145 3 K -65 -28 -4;
  188.6 -23.4 146 2.6 G 2 -54 -8; 274.4 -36.8 146 3.1 M -128 -167 1; 235.7 26.3 146 3.8 B -105 45 -11;
  115.3 -9.6 148 3.9 K -73 -19 11; 297.0 70.3 148 3.8 G 82 37 3; 269.8 -9.8 151 3.3 K -7 -116 13;
  183.9 -17.5 154 2.6 B -161 23 -4; 34.1 -51.5 154 3.6 B 96 -27 10; 255.1 30.9 155 3.9 A -47 28 -25;
  236.6 15.4 155 3.7 A 67 -45 -1; 248.4 -78.9 156 3.9 G -131 -76 5; 30.9 72.4 157 4 A -45 22 -14;
  82.1 -20.8 160 2.8 G -4 -89 -14; 44.6 -40.3 161 3.2 A -45 19 12; 63.6 -62.5 162 3.4 G 45 45 36;
  350.7 -20.1 163 4 K -120 -96 -7; 133.8 5.9 167 3.1 G -99 14 23; 68.5 -55.0 169 3.3 A 51 -3 26;
  237.4 -3.4 170 3.5 A -86 -24 -9; 220.3 13.7 176 3.8 A 66 -21 -9; 340.7 -46.9 177 2.1 M 137 -8 2;
  24.5 48.6 177 3.6 K 65 -113 16; 64.5 -33.8 178 3.6 B 67 -8 18; 127.6 60.7 179 3.4 G -133 -107 20;
  228.0 -48.7 180 3.9 B -95 -49 -6; 291.0 -40.6 182 4 B 30 -123 -1; 102.5 -50.6 182 2.9 K 36 -70 36;
  347.6 -45.2 183 3.9 K 136 -30 -4; 176.5 47.8 184 3.7 K -137 30 -9; 229.7 -68.7 184 2.9 A -72 -31 -3;
  169.8 -14.8 186 3.6 G -122 208 -5; 78.2 -16.2 186 3.3 B 43 -26 28; 103.2 34.0 189 3.6 A -2 -48 21;
  319.0 5.2 190 3.9 G 59 -88 -16; 245.5 19.2 193 3.8 A -47 43 -35; 112.3 -43.3 194 3.3 K -55 187 88;
  237.7 -33.6 195 4 B -6 -30 5; 262.8 -60.7 198 3.6 B -59 -96 10; 278.8 -8.2 199 3.9 K -15 -312 36;
  334.6 -60.3 200 2.9 K -72 -43 42; 140.3 34.4 203 3.1 K -221 19 38; 59.5 -13.5 203 3 M 61 -111 62;
  51.8 9.7 209 3.7 B 60 -39 -2; 328.5 -37.4 211 3 B 102 -21 -2; 76.4 -22.4 213 3.2 K 25 -74 1;
  68.9 -30.6 214 3.8 G -45 -12 -4; 56.8 -74.2 214 3.2 M 47 114 16; 340.8 30.2 214 2.9 G 15 -25 4;
  234.3 -28.1 224 3.6 K -9 3 -25; 233.7 10.5 228 3.8 F -74 -5 -38; 185.3 -60.4 230 3.6 K -175 87 -5;
  87.9 39.1 230 4 G -5 7 10; 155.6 41.5 230 3 M -82 35 -21; 22.1 -43.3 234 3.4 M -14 -209 26;
  95.5 -33.4 234 3.9 G -24 -55 -3; 156.5 -16.8 234 3.8 K -128 -80 40; 27.9 -10.3 235 3.7 K 41 -39 9;
  142.8 -57.0 239 3.1 K -32 4 -14; 76.6 41.2 243 3.2 B 29 -68 7; 309.9 15.9 254 3.8 B 66 -2 -3;
  43.6 52.8 254 4 G 0 -5 2; 299.7 19.5 258 3.5 M 66 24 -33; 84.9 -34.1 261 2.6 B 7 -26 35;
  82.8 -35.5 263 3.9 K 22 -35 -5; 145.0 -1.1 263 3.9 K 49 -64 23; 263.0 -49.9 267 3 B -31 -70 0;
  347.4 -21.2 271 3.7 K 55 31 21; 4.9 -8.8 275 3.6 K -14 -36 19; 230.4 -36.3 275 3.6 K -89 -84 -29;
  276.7 -46.0 278 3.5 B -16 -54 0; 66.0 -34.0 296 4 K 69 51 24; 17.1 -55.2 299 3.9 B 19 25 15;
  252.4 -59.0 299 3.8 K 38 -28 9; 136.0 -47.1 300 3.8 K -44 -13 24; 211.1 64.4 303 3.6 A -55 18 -13;
  49.9 -21.8 305 3.7 M 52 33 42; 218.9 -42.2 306 2.3 B -35 -35 0; 244.9 46.3 307 3.9 B -11 40 -14;
  46.3 38.8 308 3.4 M 130 -106 28; 337.3 -43.5 309 4 G 28 -5 5; 189.3 -69.1 315 2.7 B -48 -13 13;
  182.5 -22.6 318 3 K -71 14 5; 133.8 -60.6 320 3.8 B -21 38 25; 188.1 -72.1 325 3.9 B -58 -2 3;
  257.2 65.7 328 3.2 B -20 22 -17; 172.8 69.3 333 3.8 M -39 -17 7; 214.8 -46.1 338 3.5 B -13 2 22;
  271.9 28.8 338 3.8 B 1 9 -30; 191.6 -68.1 342 3 B -39 -17 42; 153.4 -70.0 342 3.3 B -39 7 7;
  183.8 -58.7 345 2.8 B -41 -9 22; 114.7 -26.8 347 3.8 B -19 24 24; 266.4 -64.7 352 3.6 K -14 -54 -8;
  118.0 -40.6 353 3.7 K -10 3 24; 170.3 -54.5 358 3.9 B -36 -6 9; 135.9 47.2 358 3.6 A -33 -54 4;
  258.7 14.4 360 3.5 M -6 36 -33; 95.1 -30.1 362 3 B 9 3 32; 284.4 -21.1 365 3.5 K 33 -12 -20;
  341.6 23.6 365 4 G 58 -10 -4; 234.7 -29.8 367 3.7 B -15 -30 3; 99.4 -43.2 371 3.2 B 2 -6 28;
  314.3 41.2 374 3.9 A 12 -16 -28; 258.8 36.8 377 3.2 K -26 4 -26; 182.9 -52.4 379 4 B -35 -16 15;
  262.6 52.3 380 2.8 G -16 15 -20; 208.9 -47.3 382 2.5 B -57 -42 7; 57.3 24.1 382 3.6 B 18 -47 9;
  224.6 -43.1 383 2.7 B -35 -39 0; 224.8 -42.1 383 3.1 B -19 -24 8; 56.5 24.4 383 3.9 B 20 -46 8;
  169.6 33.1 399 3.5 K -26 28 -9; 56.2 24.1 405 3.7 B 19 -46 12; 187.0 -50.2 412 3.9 B -30 -15 8;
  182.1 -50.7 415 2.6 B -34 -8 11; 130.0 -35.3 416 4 G 12 -22 -13; 173.9 -63.0 420 3.1 B -41 -5 -1;
  233.8 -41.2 421 2.8 B -15 -28 2; 205.0 -53.5 427 2.3 B -28 -16 3; 209.7 -44.8 427 3.9 B -25 -24 5;
  207.4 -41.7 437 3.4 B -22 -21 9; 240.0 -38.4 442 3.4 B -22 -32 8; 226.3 -47.1 443 3.9 B -21 -29 5;
  222.0 -79.0 447 3.8 K -12 -15 -1; 137.7 -59.0 447 3.4 B -26 8 23; 119.2 -53.0 455 3.5 B -29 21 19;
  264.9 46.0 455 3.8 B -5 5 -20; 160.7 -64.4 456 2.8 B -23 10 24; 220.5 -47.4 465 2.3 B -21 -18 5;
  241.7 -20.7 471 4 B -9 -21 -3; 89.8 -42.8 472 4 K 22 -14 17; 239.2 -29.2 472 3.9 B -13 -25 0;
  158.0 -61.7 483 3.3 B -19 9 26; 254.7 -56.0 486 3.1 K -19 -36 -6; 188.4 69.8 490 3.9 B -59 12 -11;
  130.1 -52.9 493 3.6 B -22 19 16; 79.4 -6.8 494 3.6 B -15 -8 20; 93.7 -6.3 498 4 K -8 -19 -5;
  207.4 -42.5 506 3 B -23 -20 9; 230.7 -44.7 512 3.4 B -19 -13 8; 209.6 -42.1 525 3.8 B -24 -21 6;
  137.8 -62.3 543 4 B -43 9 18; 137.0 -43.4 545 2.2 K -19 13 18; 56.3 42.6 557 3.8 F -14 -2 -13;
  140.5 -55.0 572 2.5 B -8 9 22; 262.7 -37.3 576 2.7 B -1 -31 8; 9.2 53.9 593 3.7 B 19 -9 2;
  296.9 18.5 594 3.8 M 7 8 3; 243.9 -63.7 607 3.9 G 2 -11 -5; 313.7 -58.5 612 3.6 K 17 -26 -5;
  261.3 -55.5 646 2.9 K -8 -25 0; 154.3 -61.3 658 3.4 K -24 5 8; 102.5 -32.5 659 4 B -7 4 14;
  69.1 -3.4 675 3.9 B 2 -5 15; 322.2 70.6 685 3.2 B 10 7 -8; 345.5 42.3 687 3.6 B 23 -6 -14;
  97.2 -7.0 691 3.8 B -3 -22 17`;
/* The stars of the figures stand in near.js. Here is what it does not know, in the same order: the class of each and
   its motion. A figure is left out when it is missing here or has more stars there, or fewer */
const MOVES = {
  Aries: 'K 190 -148 -14, A 96 -111 -2, A 79 -104 -1, B 67 -118 4, K 152 -11 25',
  Taurus: `K 63 -190 54, B 22 -175 9, B 0 -21 20, G 107 -38 39, K 107 -30 39, K 115 -25 39, A 103 -25 40,
    B -6 -12 18, B 19 -46 10, G -66 -78 -21`,
  Gemini: `A -171 -98 6, K -628 -46 3, A 42 -42 -13, G -6 -13 10, M 54 -111 55, M -68 -12 19, F -26 -12 4, F -9 0 7,
    A -48 -37 -9, K -30 -45 22`,
  Cancer: 'A 34 -31 -14, K -18 -228 17, A -106 -39 29, G -25 -42 16, K -44 -49 22',
  Leo: `B -248 6 6, A -2 0 3, K 306 -147 -37, F 18 -7 -16, K -216 -56 14, G -46 -11 4, A 142 -130 -20, A -61 -79 8,
    A -497 -114 0`,
  Virgo: `B -41 -28 1, F -565 12 -20, G -273 20 -14, M -469 -54 -18, A -285 42 -13, F 743 -271 5, A -63 -18 2,
    F -4 -432 12, F 109 -316 5`,
  Libra: 'A -106 -67 -10, B -96 -19 -35, G 65 9 -28, M -73 -43 -4',
  Scorpius: `M -10 -20 -3, B -6 -19 -1, B -12 -22 -7, B -11 -26 -3, B -10 -21 3, B -8 -22 2, K -611 -255 -3,
    B -11 -25 -25, K -124 -236 -19, F 24 -287 -28, F 15 -2 1, F 0 -8 -28, B -6 -27 -14, B -1 -29 -3`,
  Ophiuchus: `A 120 -226 13, A 39 98 -1, O 14 26 -15, M -44 -143 -20, K -40 159 -12, K -291 -10 -56, B -4 -20 -2,
    A -27 -73 -14`,
  Sagittarius: `B -38 -124 -15, B 13 -54 -11, A -15 -2 22, K 35 -28 -20, K -44 -185 -43, B 53 0 22, K -53 -251 45,
    K -53 -185 22, F 0 -35 -10`,
  Capricornus: `G 64 4 0, F 42 2 -19, F -50 -157 26, M -6 -1 9, G 1 23 3, A 263 -297 -6, F 190 -23 -31,
    A 83 -60 -11`,
  Aquarius: `G 21 -8 7, G 20 -10 8, A 132 7 -15, F 209 42 25, B 91 -56 -8, M 11 37 -9, A -40 -25 18, A 35 -34 -16,
    G 121 -22 -15`,
  Pisces: `A 33 -5 9, G 28 -6 15, B 13 -11 0, G 762 17 -14, F 378 -438 5, F 153 -115 2, K 85 -52 32, K -78 23 7,
    K 294 -48 34, G 73 48 14, K 17 -23 6, A 89 -97 -3`,
  Orion: 'M 26 9 21, B 0 -1 21, B -9 -14 18, O 1 -2 16, B 1 -2 26, O 3 -2 18, B 2 -2 21, O 0 -6 34',
  'Canis Major': 'A -553 -1205 -8, B -6 0 34, F -3 4 34, B 4 3 27, B -4 5 41, B -4 3 48',
  'Canis Minor': 'F -710 -1023 -3, B -52 -38 22',
  Auriga: 'G 76 -425 30, A -57 0 -18, A 48 -81 30, K 3 -18 18, F -1 -4 -3, B 22 -175 9',
  Perseus: 'F 24 -25 -2, B 4 -1 4, G 0 -5 3, B 28 -34 4, B 18 -26 1, B 6 -10 20',
  Andromeda: 'B 136 -163 -12, K 136 -91 -7, M 178 -114 3, K 45 -52 -12',
  Pegasus: 'B 63 -42 -4, M 189 137 9, B 136 -163 -12, B 3 -12 4, K 31 -1 5, B 80 -13 7, A 276 27 -6',
  Cassiopeia: 'F 525 -181 12, K 53 -32 -4, B 26 -5 -7, A 297 -51 7, B 32 -21 -8',
  'Ursa Major': 'K -119 -67 -9, A 82 34 -12, A 95 12 -13, A 104 9 -13, A 112 -6 -9, A 122 -20 -6, B -122 -11 -11',
  'Ursa Minor': 'F 38 -15 -17, A 9 56 -8, G 17 6 -11, A 20 -1 -13, K -31 12 17, A -19 20 -4, F -85 252 -10',
  Boötes: `K -1093 -1998 -5, K -49 21 -17, A -114 153 -37, G -41 -28 -20, G 86 -112 -12, G -63 -358 0,
    K -100 119 -14`,
  Lyra: 'A 202 286 -14, B 3 -3 -19, B -2 2 -21, M -9 10 -26, A 28 24 -26',
  Cygnus: 'A 3 2 -5, F 4 0 -8, K 356 328 -11, B 53 47 -20, K 2 -2 -24, K -32 -27 -27',
  Aquila: 'A 538 386 -26, K 18 -2 -2, G 48 -482 -40, F 257 82 -30, A -5 -96 -25, B -17 -90 -12, B 38 4 -27'
};
// those of them that have their name here: Han name | one true thing, or nothing
const HAN = {
  Vega: '织女一|It was the pole star 14,000 years ago',
  Arcturus: '大角|It flies past us at 120 km a second',
  Capella: '五车二|Two giants that go round each other',
  Altair: '河鼓二|It turns round in less than eight hours, the Sun in 25 days',
  Aldebaran: '毕宿五|Pioneer 10 flies towards it, for two million years',
  Antares: '心宿二|If it stood where the Sun is, we would be inside it',
  Spica: '角宿一|Two hot stars, so close that both are shaped like eggs',
  Pollux: '北河三|The nearest of the giant stars',
  Castor: '北河二|Six stars that look like one',
  Regulus: '轩辕十四|The heart of the Lion',
  Polaris: '北极星|The pole star of our time',
  Betelgeuse: '参宿四|It will blow up, some day in the next 100,000 years',
  Bellatrix: '参宿五|',
  Elnath: '五车五|',
  Alkaid: '摇光|',
  Mizar: '开阳|With little Alcor at its side, an old test for good eyes',
  Dubhe: '天枢|',
  Algol: '大陵五|Every three days it winks, when its dim partner passes',
  Denebola: '五帝座一|',
  Kochab: '帝|The emperor of the old Chinese sky',
  Shaula: '尾宿八|',
  Rasalhague: '候|',
  Hamal: '娄宿三|',
  Mirach: '奎宿九|',
  Alhena: '井宿三|',
  Nunki: '斗宿四|',
  Alpheratz: '壁宿二|'
};
/* Stars that were born together and still fly side by side, though nothing holds them any more:
     Han name | name | some of them | one true thing */
const KIN = [
  '大熊座移动星群|Ursa Major Group|Merak,Phecda,Megrez,Alioth,Mizar|Five stars of the Big Dipper, born together',
  '天蝎-半人马星协|Scorpius-Centaurus|Acrux,Mimosa,Hadar,Dschubba,Acrab|Their big sisters blew up and swept our bubble clean'
];
/* Star clusters: Han name | name | right ascension, declination, light years, how many stars are known, and their
   motion as above | one true thing. Without a Han name they wait for the pointer. Distances and numbers: Gaia
   Collaboration, Babusiaux et al. 2018 (arXiv 1804.09378). Motions: Kharchenko et al. 2013 (arXiv 1308.5822), of the
   Hyades from their bright stars above */
const CLUSTERS = [
  '毕星团|Hyades|66.8 15.9 155 480 105 -25 40|The nearest cluster of all, the face of the Bull',
  '后发星团|Coma Star Cluster|186 26.3 280 127 -12 -9 -1|A queen of Egypt gave her hair for it, they say',
  '昴星团|Pleiades|56.6 24.1 444 1059 19 -46 6|Dinosaurs saw these stars light up',
  '鬼星团|Praesepe|130.1 19.7 607 771 -37 -13 34|Where others saw mist, Galileo counted forty stars',
  '英仙α星团|Alpha Persei Cluster|51.7 48.8 571 598 21 -26 -1|Mirfak, the brightest star of Perseus, is one of them',
  '|IC 2602|160.4 -64.4 496 391 -17 10 22|The Pleiades of the south',
  '|IC 2391|130.1 -53 495 254 -24 23 15|Only 50 million years old',
  '|NGC 2451A|115.3 -38.5 631 311 -22 15 23|Not older than 60 million years'
];
/* Stars with famous planets: Han name | name | right ascension, declination, light years | one true thing. From the
   NASA Exoplanet Archive, December 2026 */
const FAR_WORLDS = [
  '|TRAPPIST-1|346.63 -5.04 40.7|Seven planets, all about as large as ours',
  '|55 Cancri|133.15 28.33 41|Five planets, and one of them is hot enough to melt rock',
  '|LHS 1140|11.25 -15.27 48.9|One of its two planets may have an ocean',
  '室宿增一|51 Pegasi|344.37 20.77 50.4|Its planet was the first one found at a star like the Sun, in 1995',
  '老人增四|Beta Pictoris|86.82 -51.07 64.4|A young star. Its planets have only just been made',
  '|TOI-700|97.1 -65.58 101.5|Two of its four planets may be mild',
  '|HD 110067|189.84 20.03 104.9|Six planets that go round in step, like music',
  '|K2-18|172.56 7.59 124|People still argue whether one of its planets has a sea',
  '|HR 8799|346.87 21.13 134.5|Four planets, and all four have been photographed'
];
/* The bubble in which the Sun and all these stars live is nearly empty. Its wall can be seen where clouds of dust
   stand on it: galactic longitude and latitude, light years; ... Of clouds that touch each other one is enough. From
   Zucker et al. 2020 (arXiv 2001.00591) and Schlafly et al. 2014 (arXiv 1403.3393) */
const WALL = `
  .8 -20 505; .8 23 505; 2 36 360; 3 22 585; 4 18 490; 6 20 435; 8 22 355; 8 22 495; 10 -28 425; 11 36 305;
  16 17 530; 17 11 680; 18 13 830; 22 21 400; 27 -21 465; 37 -15 465; 38 45 210; 39 -19 400; 45 9 725; 64 -26 665;
  70 -31 325; 89 -41 775; 89 -41 670; 92 -35 840; 103 -26 740; 106 -31 835; 110 14 955; 110 -41 745; 112 20 990;
  115 22 1005; 117 -52 670; 117 22 985; 131 -46 905; 145 18 720; 145 -39 490; 146 -49 610; 146 18 765; 147 41 845;
  152 -39 650; 156 -45 800; 158 -35 605; 158 -22 795; 159 -34 765; 162 -32 760; 166 -17 450; 168 -27 540;
  170 -12 555; 171 -37 480; 172 -16 425; 172 27 995; 172 27 910; 174 -14 480; 174 32 970; 176 -21 620; 186 -30 510;
  189 -36 540; 192 -52 520; 204 -30 755; 206 -22 840; 208 -28 775; 208 -28 905; 211 -37 405; 298 -15 685; 301 3 625;
  303 -3 615; 303 -17 525; 303 -14 620; 338 23 485; 339 17 520; 341 10 645; 342 24 445; 350 17 545; 353 15 455;
  354 15 500; 356 22 375; 357 7 585; 357 16 385; 359 37 285; 359 12 485`;
// on this day Reginald Fessenden sent voices and music from Brant Rock near Boston
const RADIO = Date.UTC(1906, 11, 21);
/* For how many years back the ways of the stars are drawn: as long as there have been people like us. How fast the
   Sun itself flies, in km a second: towards the middle of the Milky Way, along with its turn, and up (Schönrich et
   al. 2010, arXiv 0912.3693). And the speed of light */
const AGE = 300000, OURS = [[0, 0, 11.1], [90, 0, 12.24], [0, 90, 7.25]], LIGHT = 299792.458;
const YEAR = 365.25636;                                               // in days

// ---------- places and orbits
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  long = a => Math.hypot(a[0], a[1], a[2]),
  times = (a, k) => a.map(v => v * k),
  plus = (a, b, k = 1) => a.map((v, i) => v + b[i] * k),               // a, and k times b
  unit = a => times(a, 1 / long(a));
const numbers = text => text.trim().split(/\s+/).map(Number);
const commas = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

// a place that is given in the plane of the Earth's path, along the axes of its equator. up: north of that plane
const TILT = 23.4393 * D, SIN = Math.sin(TILT), COS = Math.cos(TILT);
const level = (x, y, up = 0) => [x, y * COS - up * SIN, y * SIN + up * COS];
// a direction, as longitude and latitude in that plane
const towards = (lon, lat = 0) => level(
  Math.cos(lat * D) * Math.cos(lon * D),
  Math.cos(lat * D) * Math.sin(lon * D),
  Math.sin(lat * D)
);
// any direction at all, each as likely as the others
const anywhere = any => {
  const up = any() * 2 - 1, a = any() * TAU, r = Math.sqrt(1 - up * up);
  return [r * Math.cos(a), r * Math.sin(a), up];
};

/* A body runs fast near the Sun and slowly far away. Kepler: M grows evenly, from -PI to PI in one turn, and is 0 at
   the visit to the Sun. What comes back tells where on the orbit it is */
function kepler(M, e) {
  let from = 0, to = PI;
  for (let i = 0; i < 32; i++) {
    const E = (from + to) / 2;
    if (E - e * Math.sin(E) < Math.abs(M)) from = E; else to = E;
  }
  return Math.sign(M) * from;
}
/* An orbit, from the numbers in the lists. half: half its length, far: how far its far end is from the Sun, out: the
   way there, at(E): a place on it, now(day): the E of that day. All lengths are in AU */
function orbitOf([e, q, tilt, node, peri, when]) {
  const [ci, si, cn, sn, cp, sp] = [tilt, node, peri].flatMap(a => [Math.cos(a * D), Math.sin(a * D)]);
  const P = level(cp * cn - sp * sn * ci, cp * sn + sp * cn * ci, sp * si),
    Q = level(-sp * cn - cp * sn * ci, -sp * sn + cp * cn * ci, cp * si),
    half = q / (1 - e),
    wide = Math.sqrt(1 - e * e);
  return {
    half,
    far: half * (1 + e),
    out: times(P, -1),
    at: E => P.map((p, i) => half * (p * (Math.cos(E) - e) + Q[i] * wide * Math.sin(E))),
    now: day => {
      const turns = (day - when) / YEAR / half ** 1.5;
      return kepler((turns - Math.round(turns)) * TAU, e);
    }
  };
}

// ---------- tools for drawing
const GOLD = [255, 214, 150], SKY = [178, 208, 255], MIST = [170, 184, 240];
// how a star looks. Hot ones are blue, cool ones are red
const TINTS = {
  O: [170, 198, 255],
  B: [182, 207, 255],
  A: [216, 228, 255],
  F: [246, 246, 255],
  G: [255, 241, 212],
  K: [255, 210, 158],
  M: [255, 176, 128]
};
// one colour in 33 strengths, so that no new colour has to be made for every dot
const tones = colour => {
  const c = typeof colour === 'string' ? [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16)) : colour,
    all = Array.from({ length: 33 }, (_, i) => [...c, i / 32]);
  return t => all[Math.round(clamp(t, 0, 1) * 32)];
};
const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);          // on the screen
const between = (p, q, t) => [mix(p[0], q[0], t), mix(p[1], q[1], t), mix(p[2], q[2], t)];
const round = (count, place) => Array.from({ length: count + 1 }, (_, i) => place(i / count * TAU));

/* All that the parts of a picture need. Places are counted in units of so many light years.
     o, R, px         the middle, the radius of the ring of the page, and how many px one unit is
     k                how large dots and signs are
     wide             so much room does a name need
     at(place)        the same as v.at, but much quicker for thousands of places
     size(l)          how large a length is when the ring is 1
     near(p)          from 0, far behind the middle, to 1, far in front of it
     here(p, air)     is it in the window, or not farther than air outside of it?
     quiet(p)         less than 1 where words of the page stand
     clear(p, q)      a line from p to q ends here, so that it does not run through those words
     pen(p)           who draws it. What lies in front of the middle may pass before her, but only inside the ring
     asked(p)         the pointer is there
     longOf(n)        how long the name of a thing is
     free(x, y, l)    is there room for a name that begins here and is so long? roomy(places): the first such place
     say(rank, name, p, seat)   asks for a name beside a place. With a seat it stands there, and tells more only when
                      the pointer is at the name
     write(put, most) writes the most important ones of them */
function look(c, v, one) {
  const o = v.at([0, 0, 0]), px = v.scale * one, R = v.px, { mouse, avoid = [], shade = () => 0 } = v;
  const [x, y, z] = [[one, 0, 0], [0, one, 0], [0, 0, one]].map(e => v.at(e).map((n, i) => n - o[i]));
  const at = ([a, b, h]) => [
    o[0] + a * x[0] + b * y[0] + h * z[0],
    o[1] + a * x[1] + b * y[1] + h * z[1],
    a * x[2] + b * y[2] + h * z[2]
  ];
  const here = (p, air = 12) => p[0] > -air && p[1] > -air && p[0] < v.w + air && p[1] < v.h + air;
  const pale = aside(v), quiet = p => pale(p[0], p[1]);
  const big = v.type || 1, wide = (v.short ? 110 : 170) * big, names = [];      // room for a name
  const touch = p => mouse ? apart(p, mouse) / 24 : 9;               // less than 1: the pointer is there
  const longOf = (n, more) => lengthOf(v.short ? { ...n, han: '' } : n, more) * big;
  const free = (x, y, l = wide) => x > 12
    && x + l < v.w - 12
    && y > 30
    && y < v.h - 30
    && !avoid.some(b => x < b[2] + 12 && x + l > b[0] && y < b[3] + 16 * big && y > b[1] - 16 * big)
    && ![-.3, 0, .25, .5, .75, 1].some(part => [y - 8, y + 9].some(y => shade(x + l * part, y) > .2));
  /* What a thing tells is longer than its name. While the pointer is at the name the words look for a place: beside
     the thing, then above it or below it. They may slide along, but they lie neither on the thing nor on the Sun. If
     nothing is free for all of them, the first sentence has to do.
     p: the thing. Its name begins at left, is l long and stands at y. part: see seat */
  const tell = (n, p, left, l, y, part) => {
    const out = (p[1] < o[1] ? -18 : 18) * big;
    for (const more of [n.more, n.more.split('. ')[0]]) {
      const all = longOf(n, more);
      for (const row of [0, out, -out, out * 1.8, -out * 1.8])
        for (const t of [part, .25, .5, .75, 1 - part]) {
          const x = left - (all - l) * t, right = x + all, Y = y + row, high = 8 * big;
          const off = ([a, b], gap) => a < x - gap || a > right + gap || Math.abs(b - Y) > high + gap;
          if (x < 8 || right > v.w - 8 || Y < 20 || !off(p, 5) || !off(o, 14)) continue;
          if (avoid.some(b => x < b[2] + 6 && right > b[0] - 6 && Y - high < b[3] && Y + high > b[1])) continue;
          if (Array.from({ length: 11 }, (_, i) => mix(x, right, i / 10)).some(x => shade(x, Y) > .25)) continue;
          return { more, seat: [x, Y, 0] };
        }
    }
    return { more: '' };
  };
  return {
    c,
    v,
    o,
    R,
    px,
    wide,
    at,
    here,
    quiet,
    asked: p => touch(p) < 1,
    free,
    longOf,
    k: clamp(R / 400, .62, 1.4),
    size: l => l * px / R,
    near: p => clamp(.5 + p[2] / R * .5, 0, 1),
    pen: p => p[2] > 0 && apart(p, o) < R ? c.front : c.back,
    roomy: places => places.find(p => free(p[0], p[1])),
    clear(p, q) {
      let end = 1;                                                   // so much of the line is left
      for (const b of avoid) {
        let from = 0, to = 1;                                        // between these two it runs through the box
        for (let i = 0; i < 2; i++) {
          const l = q[i] - p[i] || .01, s = (b[i] - 25 - p[i]) / l, t = (b[i + 2] + 25 - p[i]) / l;
          from = Math.max(from, Math.min(s, t));
          to = Math.min(to, Math.max(s, t));
        }
        // when it only touches a corner it loses only a little, so that nothing jumps
        if (from < to) end = Math.min(end, mix(1, from, smooth(0, 60, (to - from) * apart(p, q))));
      }
      return between(p, q, end);
    },
    /* A line through many places, as smooth as it has to be and no smoother: a place is left out as long as the line
       runs nearly straight there. strong(i, p) says how much of it shows. Where that is nothing is no line */
    thread(P, thick, tone, strong) {
      let places = [], strength = [];
      const draw = () => { if (strength.some(t => t > 0)) c.back.ribbon(places, thick, i => tone(strength[i])); };
      const keep = i => {
        const p = P[i], t = here(p, 160) ? strong(i, p) * quiet(p) : 0, seen = t > .012;
        places.push(p);
        strength.push(seen ? t : 0);
        if (seen) return;
        draw();
        places = [p];
        strength = [0];
      };
      let last = 0, x = 0, y = 0;                                    // what was kept, and which way it went on
      keep(0);
      for (let i = 1; i < P.length; i++) {
        const l = apart(P[i], P[i - 1]) || 1, a = (P[i][0] - P[i - 1][0]) / l, b = (P[i][1] - P[i - 1][1]) / l;
        if (last < i - 1) {
          const far = apart(P[i], P[last]), bend = Math.abs(x * b - y * a);
          if (bend * far < 2.8 && x * a + y * b > 0 && far < 90) continue;
          keep(last = i - 1);
        }
        x = a;
        y = b;
      }
      keep(P.length - 1);
      draw();
    },
    say(rank, { han = '', name, more = '' }, p, seat) {
      const first = !seat && touch(p) < 1;                           // what the pointer is at comes before the rest
      const l = longOf({ han, name }), [dx, dy] = [p[0] - o[0], p[1] - o[1]];
      // close to the Sun a name stands on the far side of its place, so that it never lies across the Sun
      if (!seat && !first && (dx || dy) && Math.abs(dy) < 22 && Math.abs(dx) < l + 70)
        seat = [p[0] + (dx < 0 ? -9 : 9), p[1], +(dx < 0)];
      if (seat && more) {
        const [x, y, part] = seat, left = x - l * part, [X, Y] = mouse || [-99, -99];
        if (Math.abs(Y - y) > 9 || X < left || X > left + l) more = '';
        else ({ more, seat = seat } = tell({ han, name, more }, p, left, l, y, part));
      }
      names.push({ rank: first ? touch(p) - 1 : rank, han, name, more, x: p[0], y: p[1], seat });
    },
    write(put, most) {
      const all = names.sort((a, b) => a.rank - b.rank).slice(0, most), [first] = all;
      for (const n of all) {
        // what the pointer is at tells its story too, and the others leave the row to it
        if (first.rank < 0 && n !== first && !n.seat && Math.abs(n.y - first.y) < 26) continue;
        put(n.name + (v.short ? ' ' : ''), v.short ? { ...n, han: '' } : n); // on a phone only the English name
      }
    }
  };
}

// ---------- what the first way is made of. All places in AU
/* The Kuiper belt. Cold bodies have always been there and move nearly in the plane of the planets, hot ones were
   thrown there by Neptune. neptune: the longitude at which Neptune stands */
function beltOf(neptune) {
  const any = chance(39), dots = [], some = (a, b) => mix(a, b, any());
  /* so many bodies. half: half the length of the orbit, e: how long drawn out it is, M: where on it the body is,
     peri: at which longitude it comes nearest to the Sun */
  const add = (count, cold, body) => {
    for (let i = 0; i < count; i++) {
      const { half, e, M = some(-PI, PI), peri = some(0, TAU) } = body(), node = some(0, 360);
      const tilt = Math.min(36, (cold ? 2.6 : 16) * Math.sqrt(-2 * Math.log(1 - any())));
      const p = orbitOf([e, half * (1 - e), tilt, node, peri / D - node, 0]).at(kepler(M, e));
      dots.push({ p, cold, r: mix(.7, 1.5, any() ** 2), k: some(.45, 1) });
    }
  };
  add(205, true, () => {
    const half = some(42.5, 47);
    return { half, e: any() * mix(.05, .2, (half - 42.5) / 4.5) };
  });
  add(55, true, () => ({ half: some(43.8, 44.4), e: some(.03, .08) })); // here they stand close together
  add(105, false, () => {
    const half = some(40, 47);
    return { half, e: Math.max(.01, 1 - some(35, 40) / half) };
  });
  add(200, false, () => {                                            // the farther out, the fewer
    const half = 1 / some(1 / 48, 1 / 400);
    return { half, e: 1 - some(36, 41) / half };
  });
  add(60, false, () => {
    const half = some(400 ** -.5, 2600 ** -.5) ** -2;
    return { half, e: 1 - some(36, 60) / half };
  });
  // Pluto and its kind go round twice while Neptune does it three times, and so they never meet it
  add(35, false, () => {
    const M = some(-PI, PI), swing = 100 * D * Math.sin(any() * TAU), side = any() < .5 ? PI : 0;
    return { half: 39.45, e: .18 + .1 * (any() + any() - 1), M, peri: neptune + (PI + swing - 3 * M) / 2 + side };
  });
  return dots;
}

/* The bubble. The wind of the Sun comes out of one point, the other one blows past it, and that is all. Where both
   are equally strong is the edge: so many AU away in a direction that lies at this angle to the nose */
export const edge = angle => BUBBLE.far / Math.cos(angle / 2 * D);
/* The two winds as lines along which they flow. x runs along the tail and h away from its middle, the nose is at -1.
   One fan is the same line, turned round the tail */
function windsOf() {
  const tail = times(towards(...BUBBLE.nose), -1), side = unit(cross(tail, [0, 0, 1])), up = cross(tail, side);
  const way = (x, h) => {
    const k = Math.hypot(x, h) ** -3;
    return Math.atan2(h * k, 1 + x * k);
  };
  const flow = (x, h) => {
    const P = [[x, h]], step = .05;
    for (let far = 0, last = way(x, h), since = 0; x < 4.4 && far < 13; far += step) {
      const a = way(x, h), b = way(x + Math.cos(a) * step / 2, h + Math.sin(a) * step / 2);
      x += Math.cos(b) * step;
      h += Math.sin(b) * step;
      since += step;
      if (Math.abs(b - last) > .06 || since > .5) {
        P.push([x, h]);
        last = b;
        since = 0;
      }
    }
    return [...P, [x, h]];
  };
  const lines = [], any = chance(113);
  const fan = (ours, count, turn, P) => {
    for (let i = 0; i < count; i++) {
      const a = (i + turn) / count * TAU, out = plus(times(side, Math.cos(a)), up, Math.sin(a));
      const place = ([x, h]) => plus(times(tail, x * BUBBLE.far), out, h * BUBBLE.far);
      lines.push({ ours, from: any(), P: P.map(place) });
    }
  };
  [24, 50, 76, 102, 132].forEach((a, i) => {
    fan(true, 10, i % 2 / 2, flow(-Math.cos(a * D) * .2, Math.sin(a * D) * .2));
  });
  [.3, .95, 1.8].forEach((h, i) => fan(false, 8, i % 2 / 2, flow(-3.3, h)));
  return lines;
}

/* The inner cloud of comets. They began on long orbits in the plane of the planets. The disc of the Milky Way, whose
   north is given, turns such an orbit, the longer it is the more. Every line joins the far ends of all orbits that
   began in the same direction, from short ones to long ones. e leads from the far end to the near one and is as long
   as the orbit is drawn out, j stands upright on the orbit. The dots are comets on such orbits */
function flowerOf(north) {
  const lines = [], dots = [], any = chance(11), HALF = 26, START = .995;
  const pull = (e, j) => {
    const jn = dot(j, north), en = dot(e, north), a = cross(j, north), b = cross(e, north), c = cross(j, e);
    return [a.map((v, i) => jn * b[i] - 5 * en * v + c[i]), a.map((v, i) => jn * v - 5 * en * b[i])];
  };
  for (let i = 0; i < HALF; i++) {
    const out = towards(i / HALF * 180), line = [{ p: times(out, 90), far: 90 }];
    let e = times(out, -START), j = level(0, 0, Math.sqrt(1 - START * START)), way = out, last = line[0];
    for (let t = 0, step; t < 3.1; t += step) {
      step = Math.min(.03, .004 + t * .08);
      const [e1, j1] = pull(e, j), [e2, j2] = pull(plus(e, e1, step / 2), plus(j, j1, step / 2));
      e = plus(e, e2, step);
      j = plus(j, j2, step);
      const E = Math.min(.9999, long(e)), half = TIDE * (t + step) ** (2 / 3), p = times(e, -half * (1 + E) / E);
      const next = { p, far: long(p) }, go = unit(plus(p, last.p, -1));
      if (dot(go, way) < .9985 || long(plus(p, line.at(-1).p, -1)) > next.far * .2) {
        line.push(last);
        way = go;
      }
      last = next;
      if (any() < .05 && half > 900) {
        const P = unit(e), Q = cross(unit(j), P), a = kepler((any() * 2 - 1) * PI, E),
          x = half * (Math.cos(a) - E),
          y = half * Math.sqrt(1 - E * E) * Math.sin(a),
          comet = P.map((n, k) => n * x + Q[k] * y + (any() - .5) * .14 * half);
        dots.push(comet, times(comet, -1));
      }
    }
    line.push(last);
    lines.push(line, line.map(q => ({ ...q, p: times(q.p, -1) })));  // and the opposite direction, as in a mirror
  }
  return { lines, dots };
}
// the outer cloud: orbits of any kind, in any direction
function ballOf() {
  const any = chance(77);
  return Array.from({ length: 400 }, () => {
    const P = anywhere(any), Q = unit(cross(P, anywhere(any))), e = Math.sqrt(any()), half = 11000 * 5 ** any(),
      E = kepler((any() * 2 - 1) * PI, e);
    return plus(times(P, half * (Math.cos(E) - e)), Q, half * Math.sqrt(1 - e * e) * Math.sin(E));
  });
}

// ---------- the first way
function outwards({ colours, galactic }) {
  const [ink, sky, us, gold] = [colours.ink, SKY, colours.red, GOLD].map(tones), any = chance(5);
  const bodies = [[WORLDS, sky], [COMETS, gold]].flatMap(([list, tone]) => list.map(row => {
    const [han, name, e, q, tilt, node, peri, when, more] = row.replace('*', '').split('|');
    const orbit = orbitOf([e, q, tilt, node, peri, when].map(Number));
    const years = commas(+(orbit.half ** 1.5).toPrecision(2));
    return { ...orbit, han, name, more: more || `It takes ${years} years to go round`, tone, told: row[0] === '*' };
  }));
  const probes = PROBES.map(row => {
    const [han, name, place, speed, fact, way] = row.split(/\s*\|/), [p, u] = [place, speed].map(numbers);
    // so far it will go in a year when the Sun does not hold it back any more
    const year = times(u, YEAR * Math.sqrt(1 - 2 * (TAU / YEAR) ** 2 / long(p) / dot(u, u)));
    return { han, name, fact, p, u, year, way: way.split(';').map(numbers) };
  });
  const winds = windsOf(), flower = flowerOf(galactic(0, 90)), cloud = [...flower.dots, ...ballOf()]
    .map(p => ({ p, far: long(p), r: mix(.65, 1.6, any() ** 3), k: mix(.4, 1, any()) }));
  // comets on their way in from there, or out again: the real ones, and some that stand for all the others
  const fallen = FALLEN.map(row => {
    const [han, name, tilt, node, peri, far, more] = row.replace('*', '').split('|');
    const { out } = orbitOf([0, 1, +tilt, +node, +peri, 0]);
    const about = `It came from about ${commas(Math.round(far / 1000) * 1000)} AU away`;
    return { han, name, far: +far, out, more: more || about, told: row[0] === '*' };
  });
  while (fallen.length < 80) fallen.push({ far: 24000 * 4 ** any(), out: anywhere(any) });
  for (const f of fallen) f.from = any();

  let belt = null, today = 0;
  const turnTo = ms => {                                             // everything goes to where it is on this day
    const day = ms / 864e5 + 2440587.5;
    if (Math.abs(day - today) < .5) return;
    today = day;
    const [earth, neptune] = ['Earth', 'Neptune'].map(name => planets(ms).find(p => p.name === name));
    belt ||= beltOf(Math.atan2(neptune.y, neptune.x));
    for (const b of bodies) {
      const E = b.now(day);
      b.line = round(72, a => b.at(E - a));                          // from there back to where it has been
    }
    for (const p of probes) {
      p.now = plus(p.p, p.u, day - SENT);
      const minutes = Math.round(long(plus(p.now, level(earth.x, earth.y), -1)) * 499.005 / 60);
      p.more = `${p.fact}. A call takes ${Math.floor(minutes / 60)} h ${minutes % 60} min`;
    }
  };

  function innerCloud({ c, v, o, R, k, px, at, here, near, pen, quiet, roomy, say, size, thread }) {
    const open = smooth(.26, .46, v.z) * smooth(.84, .68, v.z);
    // the light of the Sun on its way out: it goes through the lines like a wave
    const wave = v.time * .045 % 1, light = S => 1 + 1.1 * (1 - wave) * Math.exp(-(((S - wave * 1.7) / .13) ** 2));
    if (open > .02) {
      c.back.glow(o[0], o[1], Math.min(R * 1.1, 9000 * px), sky(.2 * open));
      for (const all of flower.lines) {
        const line = all.filter(q => size(q.far) < 4), S = line.map(q => size(q.far));
        const edges = i => smooth(0, .3, S[i]) * smooth(4, 1.3, S[i]);
        thread(line.map(q => at(q.p)), .9, ink, (i, p) => (
          open * mix(.18, .74, near(p)) * edges(i) * smooth(25000, 11000, line[i].far) * light(S[i])
        ));
      }
    }
    const seen = smooth(.3, .46, v.z);
    if (seen > .02) for (const s of cloud) {
      const S = size(s.far), t = seen * s.k * smooth(.02, .2, S) * smooth(3, 1.1, S);
      if (t < .1) continue;
      const p = at(s.p);
      if (here(p)) pen(p).dot(p[0], p[1], s.r * k * mix(.75, 1.2, near(p)), ink(t * quiet(p)));
    }
    if (v.z > .43 && v.z < .66) {                                    // its name stands beside one of the lines
      const out = R * .72 / px, there = line => {                    // where the line is so far from the Sun
        const i = line.findIndex((q, j) => j && (q.far - out) * (line[j - 1].far - out) <= 0);
        const a = line[i - 1], b = line[i];
        return i > 0 && between(at(a.p), at(b.p), (out - a.far) / (b.far - a.far || 1));
      };
      const all = flower.lines.map(there).filter(p => p && apart(p, o) > R * .4);
      const p = roomy(all.filter(p => p[1] < o[1])) || roomy(all);
      if (p) say(2, { han: '奥尔特云内层', name: 'Inner Oort Cloud', more: 'The pull of the Milky Way has bent it' }, p);
    }
  }
  function outerCloud({ c, v, o, R, k, px, at, asked, clear, here, pen, quiet, roomy, say, size }) {
    const open = smooth(.44, .6, v.z);
    if (open < .02) return;
    for (const f of fallen) {
      const S = size(f.far), t = open * smooth(.05, .15, S) * smooth(5, 2.2, S);
      if (t < .02) continue;
      const end = at(times(f.out, f.far)), tip = clear(o, end), line = [o, between(o, tip, .3), tip];
      c.back.ribbon(line, f.name ? 1 : .7, i => gold((f.name ? .9 : .42) * t * quiet(line[i]) * [.08, .8, .16][i]));
      // it falls in, goes round the Sun and climbs out again. A second here is a hundred thousand years
      const M = (v.time / 40 / (f.far / 5e4) ** 1.5 + f.from) % 1 * 2 - 1;
      const q = (1 - Math.cos(kepler(M * PI, .9995))) / 2, p = between(o, end, q);
      if (here(p)) pen(p).dot(p[0], p[1], (f.name ? 1.9 : 1.35) * k, gold(t * smooth(.01, .08, q)));
      if (f.name && S > .42 && S < 1.25 && (f.told || asked(end))) say(4, f, end);
    }
    const l = Math.min(65000 * px, R), rim = a => [o[0] + l * Math.cos(a * D), o[1] + l * Math.sin(a * D)];
    const p = v.z >= .66 && roomy([-40, -140, 140, 40, -90, 90].map(rim));
    if (p) say(2, { han: '奥尔特云', name: 'Oort Cloud', more: 'Nobody has seen it. But comets fall out of it' }, p);
  }
  function bubble({ c, v, o, px, at, near, quiet, roomy, say, size, thread }) {
    const S = size(BUBBLE.far), open = smooth(.06, .15, S) * smooth(1.6, .65, S);
    if (open > .02) {
      c.back.glow(o[0], o[1], BUBBLE.far * 1.7 * px, gold(.26 * open));
      for (const { ours, from, P } of winds) {
        const Q = P.map(at), n = Q.length - 1, tone = ours ? gold : sky;
        thread(Q, ours ? .9 : .75, tone, (i, p) => (
          open * mix(.1, ours ? .78 : .5, near(p)) * smooth(0, .12, i / n) * smooth(1, .55, i / n)
        ));
        // and a light that runs with it
        const u = (v.time * (ours ? .05 : .035) + from) % 1, on = t => {
          const j = clamp(t, 0, .9999) * n, i = Math.floor(j);
          return between(Q[i], Q[i + 1], j - i);
        };
        const run = [on(u - .08), on(u - .04), on(u)], t = open * .45 * smooth(1, .7, u) * quiet(run[2]);
        c.back.ribbon(run, ours ? 1.5 : 1.2, i => tone(t * i));
      }
    }
    const nose = a => at(times(towards(BUBBLE.nose[0] + a, BUBBLE.nose[1]), edge(a)));
    const p = S > .3 && S < 1.1 && roomy([0, 60, -60, 100, -100].map(nose));
    if (p) say(2, { han: '日球层', name: 'Heliosphere', more: 'The Sun blows this bubble' }, p);
  }
  function kuiper({ px, at, here, pen, quiet, roomy, say, size }) {
    const S = size(45), open = smooth(.06, .18, S) * smooth(4, 1.8, S), r = clamp(px / 3, .55, 1.7);
    const least = smooth(.36, .12, S);                               // from far away one sees only the brighter ones
    if (open > .02) for (const s of belt) {
      const p = at(s.p), t = open * (s.k - least);
      if (t > .02 && here(p)) pen(p).dot(p[0], p[1], s.r * r, (s.cold ? gold : ink)(t * quiet(p)));
    }
    const rim = [140, 160, 120, 180, 100, 200, 60, 20, 240].map(a => at(times(towards(a), 47)));
    const p = S > .2 && S < 1 && roomy(rim);
    if (p) say(2, { han: '柯伊伯带', name: 'Kuiper Belt', more: 'Left over when the planets were made' }, p);
  }
  function orbits({ o, k, wide, at, asked, free, pen, say, size, thread }) {
    // the farthest place of a line, as soon as a name has room there
    const tipOf = line => {
      const tip = line.reduce((a, b) => apart(a, o) > apart(b, o) ? a : b);
      return free(tip[0], tip[1]) && tip;
    };
    for (const b of bodies) {
      const S = size(b.far), open = smooth(.06, .18, S) * smooth(5, 2.2, S);
      const t = smooth(.02, .08, size(long(b.line[0])));
      if (open + t < .02) continue;
      const Q = b.line.map(at), p = Q[0];
      if (open > .02) thread(Q, 1.1, b.tone, i => open * mix(1, .25, i / 72));
      if (t > .02) pen(p).dot(p[0], p[1], 2.2 * k, b.tone(t));
      // the name stands at the body, while that is not close to the Sun, or where a long orbit is farthest from it
      const end = b.far < 200 || S > 1.8 ? S > .42 && apart(p, o) > wide * .5 && p : S > .25 && tipOf(Q);
      if (t > .3 && asked(p)) say(4, b, p); else if (end && (b.told || asked(end))) say(4, b, end);
    }
  }
  function voyages({ c, v, o, R, k, at, asked, free, here, longOf, pen, quiet, say, size, thread }) {
    const ahead = smooth(.2, .36, v.z), [first] = probes, stars = probes.map(p => at(p.now));
    for (const [i, p] of probes.entries()) {
      const S = size(long(p.now)), open = smooth(.02, .08, S) * smooth(9, 3, S), q = stars[i], it = p === first;
      if (ahead > .02) {                                             // where it is going, a straight line
        const end = at(plus(p.now, p.year, 45000)), l = Math.min(1, 1.5 * R / apart(q, end));
        const line = round(24, a => between(q, end, (a / TAU) ** 2 * l)), strong = ahead * (it ? .85 : .42);
        thread(line, it ? 1.1 : .95, us, i => strong * smooth(24, 12, i));
      }
      if (open < .02) continue;
      const way = [...p.way.map(at), q];                             // where it has been
      thread(way, 1.1, us, i => open * mix(.3, 1, i / (way.length - 1)));
      const [x, y] = q, l = 7.5 * k, t = open * quiet(q);            // a small star with four points
      pen(q).glow(x, y, 14 * k, us(.6 * t));
      for (const [a, b] of [[l, 0], [0, l]]) {
        pen(q).ribbon([[x - a, y - b], q, [x + a, y + b]], i => i === 1 ? 3.6 * k : .3, us(t));
      }
      if (S < (it ? .1 : .17)) continue;
      // its name stands on the far side of it, or above or below, or if need be beside the way that it has come, but
      // never next to the star of another one, or it would seem to belong to that. It stays as long as it can
      const left = x < o[0], out = y < o[1] ? -1 : 1, f = v.type ?? 1, wide = longOf(p);
      const seats = [
        [x + (left ? -10 : 10), y, +left],
        [x, y + (l + 9.5 * f) * out, .5],
        [x + (left ? 10 : -10), y + 11 * f * out, +!left]
      ];
      const lonely = (from, to, y) => !stars.some((s, j) =>
        j !== i && s[0] > from - 15 && s[0] < to + 15 && Math.abs(s[1] - y) < 15 * f);
      const good = ([a, b, part]) => {
        const from = a - wide * part;
        return free(from, b, wide) && lonely(from, from + wide, b);
      };
      if (p.seat === 2 && good(seats[0]) || !seats[p.seat] || !good(seats[p.seat])) p.seat = seats.findIndex(good);
      if (asked(q)) say(it ? 1 : 3, p, q); else if (seats[p.seat]) say(it ? 1 : 3, p, q, seats[p.seat]);
    }
    for (const years of YEARS) {
      const p = at(plus(first.now, first.year, years)), S = apart(p, o) / R;
      const t = smooth(.1, .2, S) * smooth(1.5, 1.1, S);
      if (t < .02 || !here(p)) continue;
      c.back.dot(p[0], p[1], 2.7 * k, us(t));
      if (t > .3 && S > .32) say(1, { name: `Voyager 1 in ${commas(years)} years` }, p, [p[0], p[1] - 14, .5]);
    }
  }
  function sun({ c, v, o, k, say }) {                                // at first it is golden, at last it is one of us
    const open = smooth(.16, .42, v.z);
    if (open < .02) return;
    c.back.glow(o[0], o[1], 60 * k, gold(.5 * open));
    c.front.dot(o[0], o[1], 4.6 * k, us(open));
    if (v.z > .44 && v.z < .78) say(0, { han: '太阳', name: 'Sun', more: 'We live here' }, o);
  }

  return {
    draw(c, v, put) {
      const whole = smooth(.012, .08, v.z), alpha = c.back.alpha;    // nothing of it while the planets fill the ring
      if (whole < .02) return;
      turnTo(v.ms);
      const g = look(c, v, 1 / 63241.077);                           // an AU in light years
      c.back.alpha = c.front.alpha = alpha * whole;
      for (const part of [innerCloud, outerCloud, bubble, kuiper, orbits, voyages, sun]) part(g);
      c.back.alpha = c.front.alpha = alpha;
      g.write(put, v.short ? 4 : Math.round(mix(10, 5, smooth(.62, .74, v.z)))); // where the next step comes, fewer
    }
  };
}
export const border = { span: [-.1, .96], layer: outwards };

// ---------- the second way
function around({ colours, equatorial, galactic }) {
  const [us, blue, mist] = [colours.red, SKY, MIST].map(tones), any = chance(1908);
  const tint = Object.fromEntries(Object.entries(TINTS).map(([type, colour]) => [type, tones(colour)]));
  /* the way that something has come, against the middle of all the stars around us. d: its direction, 4.74 km a
     second: an AU in a year */
  const ours = OURS.map(a => galactic(...a)).reduce((a, b) => plus(a, b));
  const wayOf = (d, ly, [east, north, away]) => {
    const side = unit([-d[1], d[0], 0]), up = cross(d, side), k = 4.74047 * ly / 3261.56;
    return d.map((v, i) => (side[i] * east * k + up[i] * north * k + v * away + ours[i]) * AGE / LIGHT);
  };
  const star = (d, ly, mag, type, moves, about) => {
    const real = mag - 5 * Math.log10(ly / 32.6156), p = times(d, ly); // how bright it would look from 32.6 ly
    const from = plus(p, wayOf(d, ly, moves), -1);
    return { ...about, p, ly, mag, from, tone: tint[type], r: clamp(1.5 - real * .4, .9, 3.4), beat: any() };
  };
  const read = (text, about) => {
    const [ra, dec, ly, mag, type, ...moves] = text.trim().split(' ');
    return star(equatorial(+ra, +dec), +ly, +mag, type, moves.map(Number), about);
  };
  const stars = STARS.map(row => {
    const [han, name, text, more] = row.split('|');
    return read(text, { han, name, more, told: true });
  });
  for (const { name: figure, stars: all } of figures) {
    const moves = MOVES[figure]?.split(',') ?? [];
    if (moves.length === all.length) all.forEach(({ name, d, ly, mag }, i) => {
      if (ly < 15 || ly > 560 || stars.some(s => s.name && s.name === name)) return;
      const [type, ...speed] = moves[i].trim().split(' '), [han, more] = (HAN[name] || '|').split('|');
      stars.push(star(d, ly, mag, type, speed.map(Number), { han, name, more, told: !!han, sign: true }));
    });
  }
  const kin = KIN.map(row => {
    const [han, name, all, more] = row.split('|');
    const them = all.split(',').map(n => stars.find(s => s.name === n)).filter(Boolean);
    const p = times(them.reduce((sum, s) => plus(sum, s.p), [0, 0, 0]), 1 / them.length);
    return { han, name, more, p, ly: long(p) };
  });
  for (const text of MORE.split(';')) stars.push(read(text));

  const clusters = CLUSTERS.map(row => {
    const [han, name, text, more] = row.split('|'), [ra, dec, ly, count, ...moves] = numbers(text);
    const d = equatorial(ra, dec), p = times(d, ly);
    const all = Array.from({ length: Math.round(Math.sqrt(count) * 1.6) }, () => {
      const far = 11 * Math.min(4, (any() ** (-2 / 3) - 1) ** -.5);  // half of them are within 14 light years
      return { p: plus(p, anywhere(any), far), r: mix(.7, 1.5, any() ** 2), k: mix(.45, 1, any()) };
    });
    return { han, name, more, ly, p, way: wayOf(d, ly, moves), all };
  });
  const worlds = FAR_WORLDS.map(row => {
    const [han, name, text, more] = row.split('|'), [ra, dec, ly] = numbers(text);
    return { han, name, more, ly, p: equatorial(ra, dec, ly) };
  });
  const clouds = WALL.split(';').flatMap(text => {                   // each of them is three soft patches
    const [l, b, ly] = numbers(text), p = galactic(l, b, ly);
    return [70, 45, 30].map((r, i) => ({ p: plus(p, anywhere(any), i * 16), ly, r: r * mix(.8, 1.3, any()) }));
  });

  function wall({ c, v, o, R, px, at, here, quiet, roomy, say, size }) {
    for (const w of clouds) {
      const S = size(w.ly), t = smooth(.2, .5, S) * smooth(3, 1.6, S);
      if (t < .02) continue;
      const p = at(w.p);
      if (here(p, 90)) c.back.glow(p[0], p[1], Math.max(8, w.r * px), mist(.18 * t * quiet(p)));
    }
    if (v.z < 1.66) return;
    const p = roomy(clouds.map(w => at(w.p)).filter(p => Math.abs(apart(p, o) / R - .95) < .25));
    if (p) say(0, { han: '本地泡', name: 'Local Bubble', more: 'Stars exploded here and swept it empty' }, p);
  }
  function radio({ c, v, o, wide, px, at, free, near, say, size, thread }, years) {
    const S = size(years), t = smooth(.06, .2, S) * smooth(4, 1.6, S), r = years * px;
    if (t < .02) return;
    const ring = l => round(72, a => at(level(l * Math.cos(a), l * Math.sin(a))));
    c.back.glow(o[0], o[1], r, us(.1 * t));
    thread(round(96, a => [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a), 0]), .8, us, () => .34 * t);
    thread(ring(years), 1.2, us, (i, p) => t * mix(.4, .95, near(p)));
    for (let i = 0; i < 4; i++) {                                    // the waves that are on their way
      const u = (v.time * .035 + i / 4) % 1;
      thread(ring(years * u), .8, us, () => .5 * t * smooth(0, .15, u) * (1 - u));
    }
    // the words stand over the top of the ring or below it, where it does not run through them
    const rim = ring(years).sort((a, b) => a[1] - b[1]);
    const p = S > .4 && S < 1.4 && [[rim[0], -15], [rim.at(-1), 15]]
      .map(([[x, y], up]) => [x, y + up * (v.type ?? 1), .5])
      .find(([x, y]) => free(x - wide * .75, y) && free(x - wide * .25, y));
    if (p) say(0, { name: `Our radio has got this far: ${Math.floor(years)} light years` }, p, p);
  }
  function everybody({ c, v, o, k, at, asked, clear, here, near, pen, quiet, say, size }, years) {
    const big = mix(1.55, 1, smooth(1.15, 1.7, v.z)) * k, year = new Date(v.ms).getUTCFullYear();
    const ways = smooth(1.66, 1.42, v.z);                            // they make room for the constellations
    for (const s of stars) {
      // the stars of a figure make room for the figures of near.js, but for the well-known ones
      const S = size(s.ly), stay = s.sign && !s.told ? smooth(1.75, 1.5, v.z) : 1;
      const t = stay * smooth(.012, .06, S) * smooth(3.4, 1.5, S);
      if (t < .02) continue;
      const p = at(s.p), q = at(s.from);
      if (!here(p, 60) && !here(q)) continue;
      const bright = t * mix(.55, 1, near(p)), f = bright * quiet(p), r = s.r * big * mix(.85, 1.2, near(p));
      // behind it lies the way that it has come, long and thin like the tail of a comet
      if (ways > .02) {
        const tip = clear(p, q), line = [tip, between(tip, p, .62), p], wide = s.name ? 1.5 : 1;
        const strong = i => ways * bright * [0, .3, .8][i] * quiet(line[i]);
        c.back.ribbon(line, i => wide * [.4, .7, 1][i], i => s.tone(strong(i)));
        const u = (v.time * .05 + s.beat) % 1;                       // on those with a name runs a small light
        if (s.name) c.back.dot(...between(tip, p, u).slice(0, 2), 1.2 * k, s.tone(ways * bright * Math.sin(u * PI)));
      }
      if (s.name) c.back.glow(p[0], p[1], s.r * 5.5 * big, s.tone(.5 * f));
      const front = pen(p);
      front.dot(p[0], p[1], r, s.tone(f * 1.3));
      if (s.mag < 1.4) for (const [x, y] of [[0, r * 5.5], [r * 4, 0]]) {
        front.ribbon([[p[0] - x, p[1] - y], p, [p[0] + x, p[1] + y]], 1.3, i => s.tone(i === 1 ? f : 0));
      }
      const told = s.told && S > .32 && S < 1.5 && here(p, -20);
      if (!s.name || !told && !(asked(p) && v.z < 1.72)) continue;   // later the pointer asks for the figures
      const then = year - Math.round(s.ly), old = s.ly < years
        ? `We see it as it was in ${then}, and it hears our radio of ${then}`
        : `Its light set out in ${then}`;
      say(3 + s.mag * .3 - (s.more ? .5 : 0), { ...s, more: s.more || old }, p);
    }
    const from = at(times(ours, -AGE / LIGHT)), t = smooth(1.12, 1.2, v.z) * smooth(1.6, 1.4, v.z);
    c.front.ribbon([from, o], 1.5, i => us(mix(.3 * t, 1, i)));       // and the way of the Sun
    c.front.dot(from[0], from[1], 2.4 * k, us(t));
    if (v.z > 1.22 && v.z < 1.47) {
      const right = from[0] > o[0], seat = [from[0] + (right ? 9 : -9), from[1], +!right];
      say(1, { name: 'We were here when the first people lived' }, from, seat);
    }
  }
  function swarms({ c, k, px, at, asked, here, pen, quiet, say, size }) {
    for (const s of clusters) {
      const S = size(s.ly), t = smooth(.06, .16, S) * smooth(2.4, 1.3, S), p = at(s.p);
      if (t < .02 || !here(p, 120)) continue;
      c.back.glow(p[0], p[1], Math.max(15, 40 * px), blue(.3 * t * quiet(p)));
      for (const m of s.all) {
        const e = at(m.p), q = at(plus(m.p, s.way, -1)), f = t * m.k * quiet(e);
        c.back.ribbon([q, e], .7, i => blue(i * .4 * f));
        pen(e).dot(e[0], e[1], m.r * k, blue(f));
      }
      if (asked(p) || s.han && S > .3 && S < 1.4) say(2, s, p);
    }
    for (const s of kin) {
      const S = size(s.ly), p = at(s.p);
      if (S > .42 && S < 1.2 && here(p, -20)) say(2.5, s, p);
    }
  }
  function others({ k, at, asked, here, near, pen, quiet, say, size }) { // stars that have planets
    for (const s of worlds) {
      const S = size(s.ly), t = smooth(.06, .16, S) * smooth(2.4, 1.3, S), p = at(s.p), r = 5.5 * k;
      if (t < .02 || !here(p)) continue;
      const f = t * mix(.6, 1, near(p)) * quiet(p);
      pen(p).dot(p[0], p[1], 1.6 * k, tint.K(f));
      pen(p).line(round(14, a => [p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)]), 1, blue(f));
      if (asked(p) || S > .32 && S < 1.4) say(3.2, s, p);
    }
  }

  return {
    draw(c, v, put) {
      const g = look(c, v, 1), years = (v.ms - RADIO) / 864e5 / YEAR;
      for (const part of [wall, radio, everybody, swarms, others]) part(g, years);
      g.write(put, v.short ? 4 : Math.round(mix(11, 5, smooth(1.46, 1.6, v.z))));
    }
  };
}
export const neighbours = { span: [1.02, 1.96], layer: around };
