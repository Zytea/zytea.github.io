/* The last three steps of the sky. universe.js turns them, zooms them and gives them their pens. What lies on the way
   from the clusters to the edge is in walls.js, which borrows its tools and its hand from here. The other ways, in
   border.js, halo.js and shore.js, borrow some tools as well.

     localGroup    the galaxies round our own, each where it is, and a ruler for the light that comes from Andromeda
     clusters      groups and clusters of galaxies, the voids between them, and what happened on this Earth when
                   their light set out
     everything    the web of all galaxies, inside the oldest light there is

   Measured   The galaxies: the Local Volume Database v1.1.3 (Pace 2025), but two that lie behind much dust,
              Barnard's Galaxy and the Sagittarius Irregular: Karachentsev et al. 2004. The gas round Andromeda:
              Lehner et al. 2020. Our own arms: see galaxy.js, and the bar: Wegg et al. 2015. How Andromeda and
              Triangulum are tilted: Corbelli et al. 2010, Kam et al. 2017. Groups and clusters: Kourkchi & Tully
              2017, Tully 2015, Abell et al. 1989. Laniakea: Tully et al. 2014. The voids: Tully et al. 2008
              and 2019, Kirshner et al. 1987 and the list on Wikipedia. The Sloan Great Wall: Gott et al. 2005. What
              else has a name: its page on Wikipedia, December 2026
   By rule    The arms of Andromeda and Triangulum, only the sense in which they wind is true; the dots that fill a
              galaxy or a swarm; the globe of gas round our own galaxy; the threads between the clusters and the
              small dots on them; and all of the web in the last step

   Places are counted in thousands of light-years at first, then in millions, and at last in radii of what can be
   seen. All of it is worked out once; a picture only turns it */
import { RAD as D, TAU, chance, clamp, mix, smooth } from './draw.js';
import { arms } from './galaxy.js';
import { here as marked, rgb, shades } from './star.js';
import { grown } from './steps.js';

// ---------- the lists
/* The Local Group. Add a galaxy by adding a line:
   Han name | name | right ascension | declination | distance in thousand light-years | width of its brighter half in
   light-years | absolute magnitude | rank | one true thing
   Rank 1 and 2 are always there, the others show when the pointer is at them. Without a true thing the page says how
   many suns it is worth. Andromeda, Triangulum and our own galaxy are in localGroup() below */
const TOLD = [
  '大麦哲伦云|LMC|78.76|-69.19|162|18151|-18.1|1|In 1987 a star exploded here, the nearest seen since 1604',
  '小麦哲伦云|SMC|16.25|-72.42|203|6978|-16.8|2|Here Henrietta Leavitt found the yardstick of the sky',
  '人马座矮星系|Sagittarius Dwarf|284.1|-30.55|86|17015|-13.5|4|Our galaxy is pulling it apart',
  '玉夫座矮星系|Sculptor Dwarf|15.02|-33.72|274|1779|-10.8|4|The first of its kind, found in 1937',
  '天炉座矮星系|Fornax Dwarf|39.97|-34.51|465|5383|-13.4|3|It has six star clusters of its own',
  '天龙座矮星系|Draco Dwarf|260.06|57.92|266|1676|-8.9|4|Almost all of it is dark matter',
  '小熊座矮星系|Ursa Minor Dwarf|227.24|67.22|229|2435|-8.9|4|Its stars were all born in one burst',
  '船底座矮星系|Carina Dwarf|100.41|-50.96|338|1986|-9.4|4|It made its stars in three bursts',
  '六分仪座矮星系|Sextans Dwarf|153.27|-1.62|280|3709|-8.7|4|',
  '狮子座I|Leo I|152.11|12.31|842|1787|-11.8|3|Hidden in the glare of Regulus',
  '狮子座II|Leo II|168.36|22.15|681|998|-9.5|4|',
  '猎犬座I|Canes Venatici I|202.01|33.55|688|2845|-8.7|4|',
  '巨爵座II|Crater II|177.31|-18.41|380|6877|-8.2|4|Two full Moons wide, and unseen until 2016',
  '唧筒座II|Antlia II|143.81|-36.7|405|24539|-9.7|4|As wide as the LMC, but 2,000 times fainter',
  '|Segue 1|151.75|16.08|75|156|-1.3|4|',
  '网罟座II|Reticulum II|53.95|-54.05|103|377|-3.1|4|One blast long ago filled it with heavy metals',
  '波江座II|Eridanus II|56.08|-43.53|1206|1618|-7.1|3|Perhaps our farthest companion',
  '武仙座矮星系|Hercules Dwarf|247.77|12.79|426|1390|-5.8|4|',
  '牧夫座I|Boötes I|210.02|14.52|216|1853|-6|4|',
  '|M32|10.67|40.87|2520|686|-16.3|4|Perhaps the bare heart of a swallowed galaxy',
  '|M110|10.09|41.69|2725|3892|-16.5|4|Caroline Herschel found it too, in 1783',
  '|NGC 147|8.3|48.51|2396|9330|-16.6|4|It makes a pair with NGC 185',
  '|NGC 185|9.74|48.34|2116|3615|-15.6|3|It makes a pair with NGC 147',
  '|IC 10|5.1|59.29|2509|3867|-14.9|3|The only galaxy here in a burst of star birth',
  '仙女座I|Andromeda I|11.42|38.04|2532|5739|-11.3|4|Found in 1970, on photographic plates',
  '仙女座II|Andromeda II|19.11|33.44|2175|6701|-11.7|4|Found in 1970, on photographic plates',
  '仙女座III|Andromeda III|8.88|36.5|2352|2727|-9.5|4|Found in 1970, on photographic plates',
  '仙女座VII|Andromeda VII|351.64|50.68|2688|5421|-12.8|4|',
  '仙女座XIX|Andromeda XIX|4.89|35.04|2651|21742|-10.1|4|Spread so thin that it is hardly there',
  '|Cassiopeia III|8.99|51.56|2615|7188|-12.4|4|',
  '凤凰座矮星系|Phoenix Dwarf|27.77|-44.45|1335|1887|-9.9|3|At first it was taken for a star cluster',
  '狮子座T|Leo T|143.72|17.05|1347|1086|-8|3|',
  '巴纳德星系|Barnard\'s Galaxy|296.24|-14.79|1630|11329|-15.4|2|In 1925 Hubble found eleven Cepheids here',
  '|IC 1613|16.2|2.12|2385|10501|-15.1|2|So clean of dust that we look right through it',
  '鲸鱼座矮星系|Cetus Dwarf|6.55|-11.04|2463|4582|-11.2|3|Nobody saw it until 1999',
  '狮子座A|Leo A|149.86|30.75|2603|3480|-12.1|2|Most of its stars came late',
  '飞马座矮星系|Pegasus Dwarf|352.15|14.74|2894|6412|-12.1|3|',
  '杜鹃座矮星系|Tucana Dwarf|340.46|-64.42|2894|1845|-9.5|2|Very old stars, far from everybody',
  '宝瓶座矮星系|Aquarius Dwarf|311.72|-12.85|3217|3047|-10.5|2|It has never been near a large galaxy',
  '|WLM|.49|-15.46|3227|7693|-14.4|2|Alone at the edge, and almost untouched',
  '人马座矮不规则星系|Sagittarius Irregular|292.5|-17.68|3390|2224|-11.5|2|',
  '|UGC 4879|139.01|52.84|3976|2609|-12.2|2|',
  '|NGC 3109|150.78|-26.16|4241|10603|-14.9|2|It once met the Antlia Dwarf',
  '唧筒座矮星系|Antlia Dwarf|151.02|-27.33|4300|2995|-10.4|3|It once met NGC 3109',
  '六分仪座A|Sextans A|152.75|-4.69|4586|6590|-14.2|2|Perhaps it is one of us, perhaps not',
  '六分仪座B|Sextans B|150|5.33|4544|2797|-14.4|2|Perhaps it is one of us, perhaps not'
];
// all the others: name, right ascension, declination, thousand light-years, width, absolute magnitude
const UNTOLD = `
  Leo K,141,16.5,1417,524,-4.7; Leo M,166.3,25.3,1498,868,-5.8; Pegasus W,358.3,22.1,2988,665,-7.2;
  Antlia B,147.2,-26,4400,1839,-9.8; Sculptor A,17.1,-36.1,4400,713,-6.9; Tucana B,341.8,-58.4,4607,533,-6.9;
  And XVI,14.9,32.4,1688,978,-7.5; Cassiopeia II,9.1,49.6,1826,1585,-7.7; LGS 3,16,21.9,1974,2403,-9.6;
  And XXIV,19.6,46.4,1983,2969,-7.6; And X,16.6,44.8,2058,1304,-7.3; And IX,13.2,43.2,2288,2650,-8.6;
  Perseus I,45.3,41,2298,1868,-8.9; And XXIX,359.7,30.8,2320,1871,-8.2; And XII,11.9,34.4,2341,2463,-6.6;
  And XX,1.9,35.1,2418,556,-6.3; And XXIII,22.3,38.7,2429,7606,-9.8; And XXVIII,338.2,31.2,2429,1947,-8.5;
  Lacerta I,344.6,41.3,2429,4420,-11.2; And XV,18.6,38.1,2440,1840,-8.4; And XI,11.6,33.8,2451,846,-6.4;
  And XXV,7.5,46.9,2451,3834,-9.1; Pegasus VII,345.5,32.1,2451,1127,-5.7; And XXII,21.9,28.1,2463,1277,-6.4;
  Pegasus V,349.6,33.4,2463,326,-5.3; And V,17.6,47.6,2474,2295,-9.3; And XVII,9.3,44.3,2474,2000,-7.8;
  And XIV,12.9,29.7,2520,2188,-8.6; And XXI,358.7,42.5,2520,5979,-8.9; And XXXVI,19.2,47.7,2532,414,-5.9;
  And XXVI,5.9,47.9,2567,1508,-6; And XIII,13,33,2676,1235,-6.8; And XXVII,9.4,45.4,2700,2804,-7.9;
  And VI,357.9,24.6,2713,3387,-11.3; And XXXV,6.7,40.1,3016,467,-5.2; Pisces VII,20.4,26.4,3030,683,-6.1;
  And XVIII,0.6,45.1,3850,2054,-9.2; Draco II,238.2,64.6,70,122,-0.8; Hydrus I,37.4,-79.3,90,387,-4.7;
  Carina III,114.6,-57.9,91,196,-2.4; Triangulum II,33.3,36.2,93,134,-1.3; Ursa Major II,132.9,63.1,113,906,-4.4;
  Segue 2,34.8,20.2,119,259,-1.9; Carina II,114.1,-58,122,615,-4.6; Willman 1,162.3,51.1,124,179,-2.5;
  Bootes II,209.5,12.9,136,250,-2.9; Coma Berenices,186.7,23.9,138,451,-4.3; Pictor II,101.2,-59.9,146,237,-2.6;
  Tucana IV,0.7,-60.8,153,822,-3; Bootes III,209.6,26.6,158,3721,-5.8; Tucana V,354.3,-63.3,179,215,-1.1;
  Grus II,331,-46.5,180,710,-4.2; Tucana II,343,-58.6,183,1361,-3.8; Eridanus IV,76.4,-9.5,228,426,-3.5;
  DELVE 2,28.8,-68.3,232,139,-2.1; Horologium I,43.9,-54.1,259,242,-3.4; Leo Minor I,164.3,28.9,266,167,-2.4;
  Phoenix II,355,-54.4,271,234,-2.6; Aquarius III,357.2,-3.5,279,337,-2.5; Pegasus IV,328.5,26.6,293,272,-4.2;
  Reticulum III,56.4,-60.5,299,406,-3.3; Ursa Major I,158.8,51.9,317,1530,-5.1; Bootes V,213.9,32.9,332,146,-3.2;
  Carina IV,104,-63.3,342,262,-2.8; Aquarius II,338.5,-9.3,351,1036,-4.4; Leo VI,171.1,24.9,363,871,-3.6;
  Centaurus I,189.6,-40.9,384,578,-5.3; Grus I,344.2,-50.2,412,992,-4.1; Hydra II,185.4,-32,494,607,-5.1;
  Leo IV,173.2,-0.5,494,726,-5; Canes Venatici II,194.3,34.3,522,459,-5.2; Leo V,172.8,2.2,551,317,-4.4;
  Columba I,82.9,-28,596,760,-4.2; Pisces II,344.6,6,596,463,-4.3; Pegasus III,336.1,5.4,701,676,-4.2`;

/* Real groups and clusters of galaxies: x,y,z in million light-years along the supergalactic axes, and how much light
   there is in it, 1 to 9. The near ones come from Kourkchi & Tully 2017, with measured distances; the others from
   Tully 2015, where the distance comes from their speed (73 km/s for every megaparsec) */
const KNOTS = `
  -22,29,-4,2 0,43,2,2 44,10,1,3 -18,43,-3,2 26,-38,-23,2 21,-45,-26,2 -26,-36,-37,2 -7,-46,-37,3 -49,43,0,2
  8,-47,-45,2 10,-51,-45,1 -11,-8,-69,3 -54,40,-22,2 -45,50,-22,2 -25,-66,8,2 -12,47,-53,2 -54,43,-27,2 -63,45,-2,2
  -42,61,46,3 71,-56,-10,2 -63,66,0,3 -80,39,-25,3 -82,-45,29,3 -76,42,-51,3 88,46,20,2 62,-80,-8,3 -59,41,-72,2
  -32,96,-12,4 19,96,38,3 58,-90,-10,3 -103,30,-14,2 -78,-64,45,3 -36,-94,46,3 -88,31,-70,2 -81,48,-74,3 -114,42,-15,4
  -101,80,-17,3 -89,-36,-89,2 102,83,11,2 57,-108,57,3 -94,-102,-5,2 -99,46,-86,2 15,128,62,2 -119,79,-15,3
  73,101,83,2 -149,-22,19,3 81,-72,-117,2 -163,88,-2,4 -158,-89,44,4 75,-91,-159,4 178,-81,-39,3 -116,164,-11,4
  187,-84,-48,3 -162,-120,63,4 -134,163,-14,5 175,-116,27,3 100,-186,17,3 -132,-151,74,3 198,-53,-65,3 184,-111,21,5
  181,-75,104,3 111,-191,-26,3 82,126,-166,4 5,45,227,3 -196,123,-28,4 198,-53,-112,4 216,103,0,3 170,-163,56,4
  -14,-237,-51,3 163,-92,155,4 165,-86,161,4 -132,-117,175,3 -171,75,-165,3 -140,-134,162,4 -158,-142,141,4
  -195,170,11,3 234,-31,-118,4 212,117,-107,5 182,-86,177,4 189,-119,166,4 -99,255,-56,4 190,-134,157,4
  151,-208,-116,4 225,-164,78,4 -101,255,93,4 -228,75,-163,5 199,-160,141,4 -140,237,-113,4 291,-72,13,4 -254,161,45,4
  118,229,-168,4 130,234,-152,4 297,-83,0,4 84,-272,123,4 6,310,-19,4 -93,293,61,4 125,270,-99,4 -11,311,-47,4
  -199,-221,104,4 -266,160,58,4 -117,290,62,4 199,-181,172,4 -225,230,10,5 1,323,31,4 -19,323,-33,5 -140,263,-135,4
  127,-211,216,4 215,193,163,4 -161,45,287,4 196,35,267,5 88,-276,-165,4 3,334,17,4 -311,52,113,4 193,48,271,4
  215,-214,-146,4 32,321,97,4 -91,326,-27,4 -316,102,72,4 -132,286,128,4 220,-206,166,4 250,-209,126,4 313,85,-130,4
  -146,-308,-77,4 -115,-210,261,4 328,65,-121,4 -114,-223,254,4 -234,-141,-233,5 217,156,240,4 -170,-309,-69,4
  -193,-288,-99,4 249,-148,215,5 279,210,-91,5 -117,305,156,4 -65,-240,264,5 170,-251,-201,4 -33,-361,41,5
  -283,49,227,4 -167,283,162,5 100,188,299,4 -159,281,-176,4 109,181,301,4 -96,-348,91,4 212,-242,-188,4 364,-67,-45,5
  101,-162,321,4 -223,137,267,4 -291,198,-135,4 164,147,-307,4 282,-220,-122,4 -165,286,188,4 -252,80,274,4
  169,-272,-210,4 298,215,-108,5 193,168,285,4 105,-306,-206,4 195,184,275,4 -49,-364,-113,4 -161,92,338,5
  76,276,-259,5 -127,-23,-364,4 121,355,96,4 -254,37,290,4 278,-227,147,4 -226,-278,149,4 151,245,-261,4 94,284,-251,4
  109,92,-364,4 198,198,273,4 -293,33,258,4 -265,41,286,4 278,-178,-213,5 180,-132,-324,4 -44,374,118,4
  -247,-254,174,4 27,394,-20,4 -178,312,166,4 134,-287,-240,4 374,-118,-68,4 -224,-290,157,4 169,348,98,4
  104,-227,-312,4 152,-317,-190,4 -166,-144,-336,4 395,-64,-37,5 384,-83,-85,5 -116,327,203,4 49,192,-350,4
  168,-171,-323,5 -130,325,199,5 -261,149,-268,4 2,397,-79,4 128,377,-75,4 -33,382,136,5 394,-80,-67,5 83,236,322,5
  -253,147,-284,4 -236,-286,170,4 21,339,-227,4 45,260,312,5 330,-222,-102,5 76,323,242,4 61,-383,139,4 207,-255,249,4
  99,-289,-277,4 67,182,-364,4 10,-254,325,4 -176,246,-281,4 -212,207,290,4 65,-197,-359,4 395,-67,-107,4 31,411,-61,4
  -313,214,-173,4 140,-322,-228,4 304,-236,-165,5 -111,319,-248,4 60,-192,-368,5 67,264,321,5 -96,-334,239,4
  227,-277,226,4 -216,-361,-54,4 -162,254,-300,4 -140,209,343,4 -132,-82,-396,4 61,249,342,4 -107,249,331,4
  -160,339,-208,4 215,131,347,4 -150,-38,-401,5 -160,244,-316,4 153,-263,-304,4 -197,137,358,5 -398,149,-76,4
  302,-259,-171,4 -206,-173,-340,4 -151,260,-314,5 57,270,336,4 -368,227,-50,4 -10,193,-391,4 -135,-94,-404,5
  -14,314,303,4 78,428,-41,5 21,417,-130,4 -124,-114,-404,5 362,-227,-96,5 5,280,337,4 416,-65,-126,4 190,397,-6,4
  12,-186,-400,4 -73,-400,172,4 157,-278,-305,4 -4,379,-227,4 336,-220,-186,5 -128,-255,-339,5 -426,-108,62,4
  -18,380,-229,4 377,-217,-91,6 359,-75,251,6 -337,207,-203,4 -200,-397,-40,4 -89,-155,-409,4 346,257,120,4
  116,336,-272,5 103,187,-394,4 333,297,47,4 133,-371,-216,4 69,431,-109,6 36,441,-84,4 -142,232,360,4 95,314,311,4
  -177,-302,-289,4 -217,-397,-43,4 -388,155,-179,4 30,223,395,4 -2,-186,-415,4 -183,220,-354,5 -440,79,86,4
  -342,298,45,5 -135,-328,287,5 -352,-293,21,4 11,226,400,6 -177,307,293,4 -193,-416,-35,5 210,-282,-298,4
  -361,286,19,4 -413,141,-152,5 233,-329,227,4 -37,338,314,4 419,-188,-60,4 397,179,-167,5 313,306,163,4
  -131,-343,289,4 -355,301,63,5 -465,47,48,5 301,-241,-269,6 -27,234,407,4 -185,332,277,5 -173,329,289,5 -370,36,289,4
  436,-169,-61,6 -418,214,44,4 113,454,-63,4 404,169,-178,4 -182,-336,280,6 418,-223,-22,5 -421,-200,90,4
  412,-200,126,4 -56,430,-196,6 108,457,-78,5 -391,272,2,6 434,-192,-45,5 -213,341,257,4 -53,-185,-437,4
  344,-274,186,4 28,458,133,4 -187,-412,154,4 91,-230,-409,6 406,-200,-157,4 222,-395,-159,4 399,212,-165,5
  50,468,100,5 6,458,148,4 -204,-200,388,4 -469,51,106,6 -344,330,88,4 -481,60,14,5 -137,-200,-420,4 240,-311,-286,4
  170,441,-113,5 455,-64,-159,5 219,428,73,4 -135,-114,-454,4 -416,-239,95,4 274,-318,252,5 267,-316,-262,4
  -344,-202,-285,5 -165,-351,300,5 -84,-173,-452,4 112,229,420,5 -374,298,115,4 -426,-231,86,4 460,-91,150,4
  -169,-443,134,4 -285,-207,-345,4 358,38,337,4 -322,-206,-314,4 314,297,241,4 198,-94,-444,4 -454,198,-3,6
  -312,-376,82,5 -442,219,-48,5 -338,-202,-301,4 298,-329,221,5 250,-412,120,5 131,466,112,4 -337,365,11,4
  -346,341,105,4 -215,348,286,6 146,360,-314,4 285,-341,230,6 435,156,-192,6 241,-408,167,5 -37,448,225,4
  -59,-211,-453,5 266,-425,49,5 463,-95,176,5 -409,290,64,5 65,-237,-443,4 218,-395,231,4 -8,232,451,4 -120,417,264,4
  -105,-144,-476,5 187,190,435,5 150,-252,-418,4 -142,413,-265,4 -217,331,323,4 -31,-90,-502,4 218,389,250,4
  -387,-207,-263,4 -417,-285,-85,5 404,245,198,5 -428,279,50,4 8,-240,-454,4 375,-266,-233,4 251,-422,157,4
  39,500,124,5 0,242,-457,4 -234,417,-199,4 209,-410,239,6 258,-446,61,5 -309,-413,65,4 234,-408,226,6 -118,-507,40,5
  136,-489,-123,5 -280,-201,393,4 434,293,-17,4 249,-299,-351,4 283,-259,361,5 251,-423,192,5 494,-85,-169,5
  -286,193,-401,5 -188,432,-242,5 -130,441,-263,5 435,272,-132,5 200,-417,259,5 92,469,-232,5 509,-86,129,4
  251,-421,209,4 370,-385,9,5 -222,-341,-346,6 477,218,-102,5 297,-442,48,5 438,268,-153,5 427,263,-191,5
  300,-381,235,5 131,-226,472,4 -513,125,111,5 -294,-370,262,5 -144,400,-334,5 -303,-99,-437,5 -86,413,340,5
  -134,463,-249,6 -156,-314,-415,5 286,-401,231,6 -369,-185,-355,4 358,252,327,5 499,-190,-118,4 508,-105,-177,6
  494,-171,-165,4 261,-458,-153,6 197,-512,-38,4 435,-333,-49,5 -348,-67,-425,6 391,-374,-121,5 -144,-535,30,5
  6,530,171,5 -96,440,328,5 235,454,223,5 -505,-236,-29,5 -235,-338,-377,6 -79,398,385,5 276,-488,-27,5
  226,-479,-192,5 -110,473,288,5 205,-461,-254,5 -105,-4,-555,5 -390,-385,145,5 -196,-266,-461,5 244,-512,-7,7
  -271,-415,276,5 -214,-196,-488,7 -538,-178,59,5 -290,-124,-475,6 520,-125,199,5 149,228,509,5 -298,-412,274,6
  -223,391,363,5 513,-167,209,5 -452,365,23,5 443,348,155,5 -579,-86,53,5 -376,-250,-379,5 -206,510,-213,5
  116,233,533,6 -250,-414,-344,5 -465,-304,209,5 -141,484,318,6 -195,-320,-467,5 -235,435,344,6 545,-250,-60,6
  514,-93,316,5 560,-194,-147,7 -485,372,7,6 -417,447,-25,5 485,-369,66,7 61,261,552,6 -502,356,-3,7 387,465,-117,6
  -177,-214,-555,6 375,486,-94,6 334,-151,-502,6 616,-98,4,6 416,448,-137,6 -276,-212,-521,5 54,-371,503,6
  -127,-260,-559,5 100,608,-138,6 -610,-122,118,5 -436,457,-48,7 -414,477,-52,7 -509,151,-351,6 -536,347,-3,7
  -327,305,-462,7 41,-297,-570,6 -471,-391,211,7 -78,-643,-31,6 -337,-408,-376,5 218,234,565,7 -608,-216,92,6
  -525,-273,279,6 -231,608,82,7 174,-620,-125,6 -384,-454,278,6 265,287,-529,7 18,423,504,7 314,408,-411,6
  296,239,539,7 -302,-210,-548,6 -263,-278,-542,6 -287,-589,105,6 310,92,581,7 277,253,549,6 491,296,-340,7
  -576,332,-50,7 -116,-428,-498,6 -589,145,-277,8 -587,323,-32,7 -596,296,-85,7 -604,304,-7,6 -535,309,-275,6
  -400,545,-72,6 216,-217,608,7 -351,-498,305,6 -371,-233,-527,9 -248,-642,18,8`;

/* Clusters with a name. Add one by adding a line:
   Han name | name | right ascension | declination | million light-years | light, 1 to 9 | galaxies counted so far |
   rank | one true thing
   The places are those of the hot gas in them (the MCXC list of X-ray clusters) or Abell's; the light and the number
   of galaxies come from the two papers above, and how far away the five nearest ones are from Cosmicflows-4 (Tully
   et al. 2023). Rank 1 and 2 are always there, as far as there is room, and on the way also rank 3 with a Han name.
   The others show when the pointer is at them */
const CLUSTERS = [
  '室女座星系团|Virgo Cluster|187.8|12.4|54|6|714|1|1,300 galaxies, perhaps 2,000',
  '天炉座星系团|Fornax Cluster|54.3|-35.4|64|4|120|3|The second crowd on our doorstep',
  '波江座星系团|Eridanus Cluster|55.1|-18.6|90|2|29|4|Still falling together',
  '唧筒座星系团|Antlia Cluster|157.1|-35.1|119|3|76|4|Two giant galaxies share its middle',
  '半人马座星系团|Centaurus Cluster|192|-41.2|131|5|191|3|Two crowds that run into each other',
  '长蛇座星系团|Hydra Cluster|159.1|-27.6|177|5|185|3|Unusually full of dark matter',
  '矩尺座星系团|Norma Cluster|243.8|-61|225|6|167|1|At the heart of the Great Attractor',
  '英仙座星系团|Perseus Cluster|49.6|41.5|232|6|180|1|Its black hole hums a deep B flat',
  '后发座星系团|Coma Cluster|194.8|27.9|320|7|136|1|Dark matter was found here, in 1933',
  '狮子座星系团|Leo Cluster|176.1|20|305|6|61|3|Full of spirals, so it must be young',
  '武仙座星系团|Hercules Cluster|241.15|17.72|499|8|86|2|Many of its galaxies are colliding',
  '蛇夫座星系团|Ophiuchus Cluster|258|-23.5|395|7|66|2|The greatest known explosion was here',
  '沙普利超星系团|Shapley Supercluster|202.1|-31.8|650|9|55|1|The greatest crowd nearby',
  '|Abell 2199|247.16|39.55|408|7|81|3|One giant galaxy rules it',
  '|Abell 262|28.3|36.2|206|5|63|4|A link in the chain from Perseus to Pisces',
  '|Abell 347|36.5|42.4|246|5|54|4|A link in the chain from Perseus to Pisces',
  '|AWM 7|43.5|41.6|230|4|46|4|',
  '|NGC 507 Group|21|33.6|204|4|47|4|',
  '|Abell 194|21.7|-1.5|223|4|43|4|',
  '|Abell 400|44.3|6.2|315|5|44|3|Two giant black holes are circling each other in it',
  '|Abell 496|68|-13|437|6|54|3|',
  '|Abell 539|79.3|6.5|387|6|43|4|',
  '|Abell 548|86.5|-25.7|539|7|39|3|',
  '|Abell 576|110.2|55.7|516|7|35|3|',
  '|Abell 2634|354.9|26.9|402|6|36|3|',
  '|Abell 2877|17.2|-46.3|301|5|32|3|',
  '|Abell 3571|207|-33|533|7|24|4|',
  '|Abell 3574|207|-30.5|217|5|45|4|',
  '|Abell 3716|313.1|-52.5|615|9|52|3|',
  '|Abell 4059|358.9|-35|650|9|25|3|',
  '|Abell S753|210.6|-33.9|197|4|43|4|',
  '孔雀-印第安超星系团|Pavo-Indus Supercluster|281.2|-63.1|198|5|66|2|Like our own, a branch of Laniakea',
  '南三角座星系团|Triangulum Australis Cluster|249.4|-64.4|648|9|22|3|',
  '|M81 Group|149.1|69.2|12|1|41|5|',
  '|Centaurus A Group|199.6|-45.5|12|1|30|5|'
];

/* The great voids: Han name | name | x,y,z of the middle in million light-years along the supergalactic axes |
   radius | rank | one true thing
   Each of them was laid over the groups above: it is empty there too. Kirshner et al. took 50 km/s for every
   megaparsec, which makes everything too large; with about 70 the Boötes Void has the radius it has here */
const VOIDS = [
  '本地巨洞|Local Void|54,-20,86|85|2|We leave it at about 260 km a second',
  '玉夫座巨洞|Sculptor Void|-8,-235,33|78|3|No group on this map lies in it',
  '武仙座巨洞|Hercules Void|-60,200,220|120|3|It would reach from here to Perseus',
  '飞马座巨洞|Pegasus Void|91,-146,175|65|4|No group on this map lies in it',
  '牧夫座巨洞|Boötes Void|187,569,361|145|2|60 galaxies, where 2,000 were expected'
];

/* Light and time: million light-years | the words on the circle | what else there is to say | "asked" when it only
   shows as long as the pointer is there. The first of the clusters' circles also passes by on the way to them.
   It is how far away the light started at some moment of the life on this Earth. That is a little more than its age
   in light-years, because space grew while it was on its way */
const TIMES = [
  '66|66 million years: the last dinosaurs|When this light set out, an asteroid hit the Earth|asked',
  '237|235 million years: the first dinosaurs|This light is as old as they are',
  '540|530 million years: the first eyes|Before that, nobody could have seen it'
];
// the same for the last step: billion light-years | the words on the circle | what else there is to say
const LONG_AGO = [
  '6.057|5 billion years|When this light set out, there was no Sun and no Earth|asked',
  '15.858|10 billion years|A little farther out we can see, but never go. Space grows too fast'
];
// the circles round us among the nearest galaxies: thousand light-years | the words
const RINGS = ['1000|1 million ly', '3000|3 million ly'];
// Tully et al. 2014: the middle and the radius, "if approximated as round"
export const LANIAKEA = {
  x: -204,
  y: 56,
  z: -22,
  r: 261,
  words: 'Laniakea',
  han: '拉尼亚凯亚超星系团',
  more: '520 million light-years wide. It means immense heaven'
};

/* What can be named far out. Add something by adding a line:
   Han name | name | right ascension | declination | billion light-years, counted the way it is today | what it says |
   "field" for a piece of sky
   The ruler goes to the first one, the farthest. A field has a direction, but no distance: it is a square at the end
   of the line of sight */
const FAR = [
  '|MoM-z14|150.0933|2.2731|33.9|The farthest galaxy confirmed so far',
  '|Earendel|24.3468|-8.4645|27.4|One star or a cluster, named for the morning star',
  '|TON 618|187.1038|31.4772|18.3|A black hole as heavy as 40 billion Suns or more',
  '哈勃超深空|Hubble Ultra Deep Field|53.1625|-27.7914|32.4|10,000 galaxies where there seemed to be nothing|field'
];
// billions of light-years to the edge of what can be seen, and to the oldest light
const EDGE = 46.5, OLDEST = 45.3;
/* How old light is when it comes from so far away: [billion years, billion light-years]. Space grows while the light
   is on its way, so the places are farther away than the light is old. For a flat universe with H0 = 67.7 and
   31 percent matter */
const AGES = [
  [0, 0], [1, 1.036], [2, 2.149], [3, 3.348], [4, 4.646], [5, 6.057], [6, 7.601], [7, 9.305], [8, 11.205],
  [9, 13.36], [10, 15.858], [11, 18.864], [12, 22.726], [13, 28.504], [13.4, 32.386], [13.51, 33.9], [13.79, OLDEST]
];
const look = (from, to) => x => {
  const i = clamp(AGES.findIndex(a => a[from] >= x), 1, AGES.length - 1), [a, b] = [AGES[i - 1], AGES[i]];
  return mix(a[to], b[to], clamp((x - a[from]) / (b[from] - a[from]), 0, 1));
};
export const ageOf = look(1, 0), farOf = look(0, 1);

// the same lists, worked out. The test looks at them
const row = text => text.split('|');
export const dwarfs = [
  ...TOLD.map(row),
  ...UNTOLD.split(';').map(s => {
    const [name, ...rest] = s.trim().split(',');
    return ['', name.replace('And ', 'Andromeda '), ...rest, 5, ''];
  })
].map(([han, name, ra, dec, far, size, M, rank, fact]) => ({
  han, name, ra: +ra, dec: +dec, far: +far, size: size / 1000, M: +M, rank: +rank, fact
}));
export const crowds = CLUSTERS.map(row).map(([han, name, ra, dec, far, light, n, rank, fact]) => ({
  han, name, ra: +ra, dec: +dec, far: +far, light: +light, n: +n, rank: +rank, fact
}));
export const groups = KNOTS.trim().split(/\s+/).map(s => {
  const [x, y, z, light] = s.split(',').map(Number);
  return { x, y, z, light };
});
export const voids = VOIDS.map(row).map(([han, name, middle, r, rank, fact]) => {
  const [x, y, z] = middle.split(',').map(Number);
  return { han, name, x, y, z, r: +r, rank: +rank, fact };
});
export const farthest = FAR.map(row).map(([han, name, ra, dec, r, fact, field]) => ({
  han,
  name,
  ra: +ra,
  dec: +dec,
  r: +r,
  fact,
  field: !!field
}));
export const [rings, times, ages] = [RINGS, TIMES, LONG_AGO].map(list => (list.map(row).map(([
  far, words, more, asked
]) => ({ far: +far, words, more, asked: !!asked }))));

// ---------- small tools
export const plus = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const less = (a, b) => plus(a, b, -1);
export const grow = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const long = a => Math.sqrt(dot(a, a));
const unit = a => grow(a, 1 / (long(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const apart = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);         // on the screen
const inside = (x, y, box) => x > box[0] && x < box[2] && y > box[1] && y < box[3];

// how much of a thing shows at a place: little of it behind the words of the page, and all of it 90 px beside them
export const aside = ({ avoid = [] }) => (x, y) => {
  const far = Math.min(90, ...avoid.map(([a, b, c, d]) => Math.max(0, a - x, x - c, b - y, y - d)));
  return mix(.15, 1, far / 90);
};

/* The thing at whose name the pointer is. What it says is longer than its name and may stand elsewhere. So the box
   where the pointer has met the name counts as well: else the words would come and go for ever.
     const meet = pointing()              once, for all the names of a layer
     meet(mouse, things, boxOf)           for each picture. things: [{ key, x, y }, ...], boxOf(key): the box in which
                                          the name stood in the last one, seen from x, y, for things move */
export const pointing = () => {
  let met = null;
  return (mouse, things, boxOf) => {
    const at = (n, b) => b && inside(mouse[0] - n.x, mouse[1] - n.y, b), stays = n => n.key === met?.key;
    const now = mouse && (things.find(n => stays(n) && (at(n, met.box) || at(n, boxOf(n.key))))
      || things.find(n => at(n, boxOf(n.key))));
    if (!now || !stays(now)) met = now && { key: now.key, box: boxOf(now.key) };
    return now;
  };
};

const count = (n, figures = 3) => (+n.toPrecision(figures)).toLocaleString('en');
const million = kly => kly < 1000 ? count(kly) + ',000' : count(kly / 1000) + ' million';

// chance: most often near 0, and a direction
const bell = any => Math.sqrt(-2 * Math.log(any() + 1e-9)) * Math.cos(TAU * any());
const sphere = any => {
  const a = any() * TAU, z = any() * 2 - 1, s = Math.sqrt(1 - z * z);
  return [Math.cos(a) * s, Math.sin(a) * s, z];
};

// the axes of the supergalactic plane, along which the nearer galaxies lie
export const super3 = galactic => {
  const up = galactic(47.37, 6.32), x = galactic(137.37, 0);
  return [x, cross(up, x), up];
};

const CLEAR = [0, 0, 0, 0];
/* The inks of a layer, all of them light. OURS is only for what is about us. HAZE is the light of thin gas, and NIGHT the
   dark of the disc that everything lies on */
const inks = c => ({
  INK: shades(c.ink),
  OURS: shades(c.ours),
  BLUE: shades(c.blue),
  PALE: shades('#dfe4ec'),                                            // for letters beside such lines
  GOLD: shades(c.gold),
  HAZE: shades(c.haze),
  NIGHT: shades(c.night)
});

// the same for a row of colours: tone(0, k) is the first of them, tone(1, k) the last
const tones = row => {
  const all = Array.from({ length: 25 }, (_, i) => {
    const t = i / 24 * (row.length - 1), n = Math.min(row.length - 2, Math.floor(t));
    const rgb = row[n].map((v, m) => mix(v, row[n + 1][m], t - n));
    return Array.from({ length: 65 }, (_, k) => [...rgb, k / 64]);
  });
  return (t, k) => all[t <= 0 ? 0 : t >= 1 ? 24 : t * 24 + .5 | 0][k <= 0 ? 0 : k >= 1 ? 64 : k * 64 + .5 | 0];
};

// waits until the browser has nothing else to do. Where there is no browser nobody has to wait
const browser = !!globalThis.document;
const idle = !browser ? f => f()
  : globalThis.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 300 })
  : f => setTimeout(f, 40);
/* Heavy work is written as a function* that takes a breath at every yield, and it is done in small pieces while the
   browser has nothing else to do. When it is needed before it is finished, every picture does a little more of it:
   there is null as long as something is missing, and then it fades in (show, 0 to 1). Whoever draws only when something
   changes hears of it: ready */
const ready = () => { if (browser) dispatchEvent(new Event('ready')); };
export function later(work) {
  const job = work();
  let done = null, since = 0;
  const go = most => {
    for (const from = performance.now(); !done && performance.now() - from < most;) {
      const step = job.next();
      if (step.done) done = step.value;
    }
  };
  const some = pause => {
    if (done) return ready();
    go(browser ? clamp((pause?.timeRemaining?.() || 0) - 1, 5, 40) : Infinity);
    idle(some);
  };
  if (browser) idle(some);
  return () => {
    if (!done) {
      const calm = browser && matchMedia('(prefers-reduced-motion: reduce)').matches;
      go(calm ? 300 : browser ? 8 : Infinity);                        // where nothing moves a short pause harms nobody
      since = browser && !calm ? performance.now() : 0;
    }
    return done && { ...done, show: since ? smooth(0, 700, performance.now() - since) : 1 };
  };
}

/* v.at() makes a new list for every place. With thousands of places we ask it only for the Sun and for one step along
   each axis, and work out all the others from that. This is exact, because the picture has no perspective. Places are
   counted in units of so many light-years */
export function lens(v, size) {
  const o = v.at([0, 0, 0]);
  const [a, b, d] = [[size, 0, 0], [0, size, 0], [0, 0, size]].map(p => less(v.at(p), o));
  const [a0, a1, a2] = a, [b0, b1, b2] = b, [d0, d1, d2] = d, [o0, o1, o2] = o;
  const way = ([x, y, z]) => [x * a0 + y * b0 + z * d0, x * a1 + y * b1 + z * d1, x * a2 + y * b2 + z * d2];
  return {
    o,                                                                // the Sun on the screen
    way,                                                              // where a step in space leads on the screen
    to: p => plus(way(p), o),                                         // where a place lies on the screen
    all(P, Q) {                                                       // the same for a long row of numbers
      for (let i = 0; i < P.length; i += 3) {
        const x = P[i], y = P[i + 1], z = P[i + 2];
        Q[i] = o0 + x * a0 + y * b0 + z * d0;
        Q[i + 1] = o1 + x * a1 + y * b1 + z * d1;
        Q[i + 2] = o2 + x * a2 + y * b2 + z * d2;
      }
    }
  };
}
// a long row of numbers, and the room for where they lie on the screen
export const flat = P => ({ P: Float32Array.from(P), Q: new Float32Array(P.length) });

// ---------- the sheet: what is already on the picture
/* Small squares count how many lines run through them, so that words find a quiet place. And no line runs through
   words: it grows pale beside them and ends where they begin. For that every picture remembers where it has written.
   The sky turns slowly, so it is enough to count a few times in a second */
const CELL = 8, WIDE = 48;
export function sheet() {
  const two = [[0, 0], [0, 0]];                     // the ends of a line, always the same list: new ones were waste
  const memory = new Map();                                           // where the words on each circle were standing
  let across = 1, down = 1, lines = new Float32Array(1), last = {};
  let quiet = [], written = [];              // boxes [left, top, right, bottom, how much of a line is left in there]
  const EDGE = 26;                                                    // so far from the words of the page it is paler
  /* Most lines are nowhere near any words. So that not each of them must be held against every box, wide squares know
     which boxes reach into them */
  const NONE = [];
  let columns = 1, rows = 1, squares = [[]];
  const square = (t, n) => Math.max(0, Math.min(n - 1, Math.floor(t / WIDE)));
  const sort = () => {
    columns = Math.ceil(page.w / WIDE);
    rows = Math.ceil(page.h / WIDE);
    if (squares.length !== columns * rows) squares = Array.from({ length: columns * rows }, () => []);
    for (const L of squares) if (L.length) L.length = 0;
    for (const b of quiet) {
      const right = square(b[2], columns), low = square(b[3], rows);
      for (let j = square(b[1], rows); j <= low; j++) {
        for (let i = square(b[0], columns); i <= right; i++) squares[j * columns + i].push(b);
      }
    }
  };
  // the boxes that a line may touch: those of its square, or all when there are words in several of its squares
  const near = (x, y, x2, y2) => {
    const left = square(Math.min(x, x2), columns), right = square(Math.max(x, x2), columns);
    const top = square(Math.min(y, y2), rows), low = square(Math.max(y, y2), rows);
    let found = NONE;
    for (let j = top; j <= low; j++)
      for (let i = left; i <= right; i++) {
        const L = squares[j * columns + i];
        if (L.length) found = found === NONE ? L : quiet;
      }
    return found;
  };

  // draws a line, and leaves out what lies in the boxes
  function draw(pen, x, y, x2, y2, thick, colour, boxes, first = 0) {
    for (let i = first; i < boxes.length; i++) {
      const b = boxes[i];
      if (x < b[0] && x2 < b[0] || x > b[2] && x2 > b[2] || y < b[1] && y2 < b[1] || y > b[3] && y2 > b[3]) continue;
      // the part of its way that lies in this box
      const dx = x2 - x || 1e-9, dy = y2 - y || 1e-9;
      const s = (b[0] - x) / dx, t = (b[2] - x) / dx, p = (b[1] - y) / dy, q = (b[3] - y) / dy;
      const from = Math.max(0, Math.min(s, t), Math.min(p, q)), to = Math.min(1, Math.max(s, t), Math.max(p, q));
      if (from >= to) continue;
      const a = mix(x, x2, from), c = mix(y, y2, from), e = mix(x, x2, to), g = mix(y, y2, to);
      if (from > 0) draw(pen, x, y, a, c, thick, colour, boxes, i + 1);
      if (b[4]) {
        const pale = [colour[0], colour[1], colour[2], colour[3] * b[4]];
        draw(pen, a, c, e, g, thick, pale, boxes, i + 1);
      }
      if (to < 1) draw(pen, e, g, x2, y2, thick, colour, boxes, i + 1);
      return;
    }
    two[0][0] = x;
    two[0][1] = y;
    two[1][0] = x2;
    two[1][1] = y2;
    pen.line(two, thick, colour);
  }

  const add = (x, y, k) => {
    if (x < 0 || y < 0 || x >= page.w || y >= page.h) return;
    lines[Math.floor(y / CELL) * across + Math.floor(x / CELL)] += k;
  };
  const trail = (x, y, x2, y2, k) => {
    const size = Math.max(Math.abs(x2 - x), Math.abs(y2 - y)), n = Math.ceil(size / CELL) || 1;
    for (let i = 0; i < n; i++) add(mix(x, x2, (i + .5) / n), mix(y, y2, (i + .5) / n), k * size / n / CELL);
  };
  /* The page draws the ring of every step itself, over everything: nobody can cut it, so words must keep away from
     it. On the way it is as large as its step, S, and k says how much of it shows */
  const ringsAt = z => [...new Set([Math.floor(z), Math.ceil(z)])]
    .map(step => grown(step, z))
    .map(S => [S, smooth(.03, .3, S) * smooth(3.4, 1.2, S)])
    .filter(([, k]) => k > .1);
  const ring = ({ cx, cy, r, inc, roll }, S, k) => {
    const at = a => {
      const x = Math.sin(a) * r * S, y = -Math.cos(a) * Math.sin(inc) * r * S;
      return [cx + x * Math.cos(roll) - y * Math.sin(roll), cy - x * Math.sin(roll) - y * Math.cos(roll)];
    };
    for (let i = 0; i < 90; i++) trail(...at(i * TAU / 90), ...at((i + 1) * TAU / 90), 12 * k);
  };

  const page = {
    memory,
    trail,
    counts: true,                                                     // whether this picture counts its lines
    begin({ back, front }, v) {
      knows(front);
      page.back = back;
      // while a step is still larger than its ring all of it stays behind her: no line runs over her face
      page.front = v.S > 1.15 ? back : front;
      page.v = v;
      page.rings = ringsAt(v.z);
      page.w = v.w;
      page.h = v.h;
      page.f = large(v);
      page.quiet = aside(v);
      page.words = [];                                                // boxes that names must not touch
      quiet = written;
      for (const [a, b, c, d] of v.avoid || [])
        quiet.push([a - EDGE, b - EDGE, c + EDGE, d + EDGE, .7], [a, b, c, d, .5]);
      written = [];
      sort();
      const still = Math.abs(v.time - last.time) < .3 && Math.abs(v.z - last.z) < .004;
      page.counts = !still || v.w !== last.w || v.h !== last.h;
      if (!page.counts) return;
      last = v;
      across = Math.ceil(v.w / CELL);
      down = Math.ceil(v.h / CELL);
      if (lines.length === across * down) lines.fill(0); else lines = new Float32Array(across * down);
      for (const [S, k] of page.rings) ring(v, S, k);
    },
    at: depth => depth > 0 ? page.front : page.back,
    out: (x, y, r = 9) => x < -r || y < -r || x > page.w + r || y > page.h + r,
    misses: (x, y, x2, y2) => x < -9 && x2 < -9
      || y < -9 && y2 < -9
      || x > page.w + 9 && x2 > page.w + 9
      || y > page.h + 9 && y2 > page.h + 9,
    line(pen, x, y, x2, y2, thick, colour) {
      if (page.misses(x, y, x2, y2)) return;
      if (page.counts) trail(x, y, x2, y2, Math.min(1, colour[3] * 1.6));
      draw(pen, x, y, x2, y2, thick * page.f, colour, near(x, y, x2, y2));
    },
    // how much is left at a place: nothing under a name, a little beside it and behind the words of the page
    calm(x, y) {
      let k = 1;
      for (const b of near(x, y, x, y)) if (inside(x, y, b)) k *= b[4];
      return k;
    },
    // a small dot
    dot(pen, x, y, r, colour) {
      if (page.out(x, y)) return;
      const k = page.calm(x, y);
      if (k) pen.dot(x, y, r * page.f, k < 1 ? [colour[0], colour[1], colour[2], colour[3] * k] : colour);
    },
    // something that words should not cover
    mark(x, y, r, k) {
      if (!page.counts) return;
      for (let a = x - r; a <= x + r; a += CELL) for (let b = y - r; b <= y + r; b += CELL) add(a, b, k);
    },
    // here stand words now. Between two that stand close above each other nothing is left either
    wrote([a, b, c, d]) {
      const gap = o => b > o[3] ? b - o[3] : o[1] - d;
      for (const o of written.filter(o => !o[4] && a < o[2] && c > o[0] && gap(o) > 0 && gap(o) < 13)) {
        written.push([Math.max(a, o[0]), Math.min(d, o[3]), Math.min(c, o[2]), Math.max(b, o[1]), 0]);
      }
      written.push([a - 9, b - 6, c + 9, d + 6, .45], [a, b, c, d, 0]);
    },
    // whether a ring of the page runs through a box
    crossed: box => onRim(box, page.v, page.rings.map(([S]) => S)),
    // how many lines run through a box, about
    crowd(b) {
      const x = Math.max(0, Math.floor(b[0] / CELL)), x2 = Math.min(across - 1, Math.floor(b[2] / CELL));
      const y = Math.max(0, Math.floor(b[1] / CELL)), y2 = Math.min(down - 1, Math.floor(b[3] / CELL));
      let sum = 0;
      for (let j = y; j <= y2; j++) for (let i = x; i <= x2; i++) sum += lines[j * across + i];
      return sum / 2;
    }
  };
  return page;
}

// ---------- names
/* How wide the letters of Mona Sans are at a weight of 500, in hundredths of their size. So we know how long a name is
   going to be before the browser has written it. A Chinese character is as wide as it is high */
const WIDTHS = Object.fromEntries((
  "a62 b62 c57 d62 e55 f32 g60 h61 i25 j25 k57 l25 m97 n61 o60 p62 q62 r38 s52 t37 u61 v54 w74 x58 y54 z51 ö60 ā62 "
  + "A72 B70 C77 D75 E63 F62 G81 H78 I27 J40 K69 L56 M90 N78 O81 P66 Q83 R71 S65 T62 U73 V72 W99 X73 Y69 Z63 "
  + "062 138 256 358 463 559 662 756 860 962 '19 ’21 ,21 .20 -40 –52 :20 ?54 +60"
).split(' ').map(s => [s[0], s.slice(1) / 100]));
const wide = ch => WIDTHS[ch] ?? (ch === ' ' ? .22 : ch > '\u2e80' ? 1 : .62);
const lengths = new Map();
const units = text => {
  if (!lengths.has(text)) lengths.set(text, [...text].reduce((sum, ch) => sum + wide(ch), 0));
  return lengths.get(text);
};
// names, letters and lines are this much larger than at first: outward.js says how much
const large = v => v.type || 1;
// how long a name is on the page, with what it says. The sizes are those of .tags in sky.css
export const lengthOf = (n, more = '') => {
  const size = n.strong ? 13.4 : 12.5;
  return (n.han ? units(n.han) * size + 5 : 0) + units(n.name) * size + (more ? 7.5 + units(more) * size : 0);
};

// the seats of a name: right (1) or left (-1) of its place, or something between, and below (1) or above (-1) it
const SIDES = [[1, 0], [-1, 0], [1, -1], [1, 1], [-1, -1], [-1, 1], [0, 1], [0, -1]], CORNERS = SIDES.slice(2, 6);
// what is spoken is long and may be moved along
const SPOKEN = [...SIDES, ...[.25, -.25, .5, -.5, .75, -.75].flatMap(h => [[h, 1], [h, -1]])];
const INSIDE = [0, .4, -.4, .7, -.7].map(u => [0, u]).concat([.2, -.2, .5, -.5].flatMap(u => [[-.3, u], [.3, u]]));
const beside = (x, y, gap, [h, u], w, f) => {                         // f: how much larger than at first they are
  const aside = Math.abs(h) === 1, middle = y + u * (aside ? gap * .5 + 6 * f : gap + 10 * f);
  const left = x - w / 2 + h * (aside ? gap + w / 2 : w / 2);
  return [left, middle - 8 * f, left + w, middle + 8 * f];
};
const meets = (a, b, high) => a[0] < b[2] + 5 && a[2] > b[0] - 5 && a[1] < b[3] + high && a[3] > b[1] - high;
// how far it is from a box to a place
const gapTo = ([a, b, c, d], [x, y]) => Math.hypot(Math.max(a - x, 0, x - c), Math.max(b - y, 0, y - d));

/* Names wait in a list until the picture is done. Then they look for a seat, the important ones first: a side of
   their place where they cover no other name and no lettering, and where the fewest lines run. They keep it until
   another one is much better.
     say(key, n)   n = { han, name, x, y } and, if needed:
                     more      what it says when the pointer is at it, the most important first
                     rank      small numbers choose first; strong: larger letters
                     round     how large it is drawn; gap: how far the name keeps from its middle
                     quiet     its name only shows when the pointer is at it; reach: how near the pointer must come
                     room      a large thing with room for its name inside: how far its edge is
                     along     more places where the name may stand, [x, y], or [x, y, a, b] when it should stand only
                               on that side of it to which a, b leads; from: the places where it speaks from
                     over      for a large thing, [x, y] => where this place lies upon it. 0: in its middle, 1 and
                               more: beside it. The pointer may be anywhere on it, and it speaks anywhere round it
                     shun      box => how much it would rather not stand there, 0 to 12, or Infinity for never
                     lead      [px, px]: the name stands so far away, at the end of a line. n.end tells where
     say.hot()     what the pointer is at
     say.at(x, y)  whether something is told at this place, or close to it
     say.done()    gives everybody a seat, and tells what the pointer is at
   most, few: so many names at a time, and so few on a phone; crowd: how many lines may run through a seat;
   alone: [px, on a phone], a lesser place that lies nearer than this to a greater one keeps silent */
/* Whether a name would stand on the ring of the page, or half within it and half beside it. rings: how large they are. The
   ring is a fine line with strokes that reach a little way out, and a ball hides the far half of it. on: whether a place
   lies within it */
export function onRim([a, b, c, d], { cx, cy, r, inc, roll, on }, rings) {
  const cr = Math.cos(roll), sr = Math.sin(roll), si = Math.sin(inc);
  const P = [0, .25, .5, .75, 1].flatMap(t => [b, d].map(y => {
    const x = mix(a, c, t), X = (x - cx) / r, Y = (cy - y) / r, up = (Y * cr - X * sr) / si;
    return { within: !!on?.(x, y), up, far: Math.hypot(X * cr + Y * sr, up) };
  }));
  if (P.some(p => p.within !== P[0].within)) return true;
  const far = P.filter(p => !p.within || p.up < 0).map(p => p.far);
  return rings.some(S => Math.min(...far) < S * 1.05 && Math.max(...far) > S * .985);
}

export function names({ most, few, crowd, alone }) {
  const seats = new Map(), meet = pointing();                         // on which side of its place each name stands
  let said = '', told = null, boxes = new Map();                      // what was said last, and where; and all boxes
  let before = null;                                                  // where a name stood as the pointer came to it
  return (v, page, put) => {
    const stood = boxes;                                              // where the names stood in the picture before,
    boxes = new Map();                                                // seen from their places
    let met = null;                                                   // the thing at whose name the pointer is
    const f = v.type ?? 1, long = (n, more) => lengthOf(n, more) * f, air = v.short ? 3 : 8;
    const all = [], shown = [], taken = (v.avoid || []).map(([a, b, c, d]) => [a - air, b - air, c + air, d + air]);

    const say = (key, given) => {
      const n = { han: '', name: '', more: '', round: 0, rank: 5, strong: false, reach: 34, key, ...given };
      if (v.short && given.rank > 3) return n;
      if (v.short && n.name) {                                        // a phone has only room for one of the names
        n.han = '';
        n.key += ' small';
      }
      n.gap ??= n.round + 7 * f;
      n.end = seats.get(n.key)?.end;
      all.push(n);
      if (!n.quiet && !n.room && n.han + n.name) page.mark(n.x, n.y, Math.max(3, n.round), 4);
      return n;
    };
    /* What the pointer is at: the thing at whose name it is, or else the nearest one, measured from a bit inside its
       edge, and those that are hardly farther. Where two lie upon each other the more important one goes first */
    const pointed = () => {
      met = meet(v.mouse, all.filter(n => n.more), key => stood.get(key)) || null;
      if (met?.key !== before?.key) before = met && { key: met.key, box: stood.get(met.key) };
      if (met) met.spot = met.end || [met.x, met.y];
      if (met || !v.mouse) return met ? [met] : [];
      for (const n of all) {
        n.far = Infinity;
        if (n.more)
          for (const at of n.end ? [[n.x, n.y], n.end] : [[n.x, n.y]]) {
            // upon a large thing only what lies right under the pointer goes before it
            const on = n.over?.(v.mouse) ?? 1;
            const far = on < 1 ? 2 + on * 4 : Math.max(0, apart(at, v.mouse) - n.round * .6);
            if (far >= Math.min(n.reach, n.far) || !n.over && Math.abs(at[1] - v.mouse[1]) > 26) continue;
            n.far = far;
            n.spot = at;
          }
      }
      const least = Math.min(...all.map(n => n.far));
      return all.filter(n => n.far < least + 8).sort((a, b) => a.far - b.far || a.rank - b.rank);
    };
    say.hot = () => pointed()[0];
    say.at = (x, y) => told && inside(x, y, [told[0] - 12, told[1] - 12, told[2] + 12, told[3] + 12]);

    // whether a name can stand in this box, and does not touch her. high: how much room it wants above and below
    const free = (b, high = 1) => {
      if (b[0] < 6 || b[1] < 6 || b[2] > v.w - 6 || b[3] > v.h - 6) return false;
      if (taken.some(t => meets(b, t, high))) return false;
      const n = Math.ceil((b[2] - b[0]) / 60), at = i => mix(b[0] - 18, b[2] + 18, i / n);
      for (let i = 0; i <= n; i++) if (v.shade?.(at(i), b[1] + 8 * f) > .3) return false;
      return true;
    };
    // hands a name to the page, with the seat that it got here
    const write = (n, b, more = '') => {
      put(n.key, { han: n.han, name: n.name, more, seat: [b[0], b[1] + 8 * f], rank: n.rank, strong: n.strong });
      boxes.set(n.key, b.map((q, i) => q - (i % 2 ? n.y : n.x)));
      taken.push(b);
      shown.push(n);
      page.wrote([b[0] - 5, b[1] - 1, b[2] + 5, b[3] + 1]);
    };

    /* What the pointer is at says all it has to say, or only its first sentence where the whole has no room, or the
       words before the first comma. It takes the quietest seat near the pointer, rather on the outer side and not far
       away. When the pointer is at its name the name rather stays there, and only becomes longer, to one side or to
       both; and without any room for words it stays as it is. It never covers its own place. While it speaks it keeps
       its seat, for somebody is reading */
    const speak = n => {
      const outer = n.spot[0] < v.cx ? -1 : 1, atEnd = n.spot === n.end, seen = [];
      const [l, t, r, b] = n === met ? before.box.map((q, i) => q + (i % 2 ? n.y : n.x)) : [];
      // so far over or under the pointer it may stand, and so far from its place, or from the edge of a large thing
      const reach = n.over ? Infinity : (n === met ? 36 : 26) * f;
      const gaps = n.over ? [8, 34 * f] : [n.from ? 8 : Math.max(9, n.gap)];
      const [first] = n.more.split('. '), [part] = first.split(', ');
      for (const text of new Set([n.more, first, n.han + n.name ? part : first, n === met ? '' : first])) {
        if (seen.length) break;
        const w = long(n, text), offer = (seat, b, cost) => {
          const away = gapTo(b, v.mouse) / 60, key = [n.key, text, seat].join();
          const thin = key === said ? 6 : 0;              // all is moving: what is being read may be touched a little
          if (Math.abs(b[1] + 8 * f - v.mouse[1]) > reach || meets(b, [n.x, n.y, n.x, n.y], 2)) return;
          if (!free([b[0] + thin, b[1] + thin, b[2] - thin, b[3] - thin])) return;
          seen.push({ b, text, key, cost: cost + page.crowd(b) / crowd + away });
        };
        if (n === met)
          for (const row of [0, -18, 18, -27, 27])                    // if need be a row higher or lower
            for (const left of [0, 1, .5, .25, .75]) {                // so much of what is new goes to the left
              const x = l - (w - r + l) * left, y = row * f;
              offer([row, left], [x, t + y, x + w, b + y], (left % 1 ? .2 : 0) + Math.abs(row) / 30);
            }
        for (const [h, u] of SPOKEN) {
          if (atEnd && (u ? u !== n.end[3] : h !== n.end[2])) continue;         // not over the line that leads there
          const cost = (h * outer > 0 ? 0 : .4) + (n === met ? 1 : 0);
          for (const gap of gaps)
            (n.from || [n.spot]).forEach(([x, y], i) => offer([h, u, i, gap], beside(x, y, gap, [h, u], w, f), cost));
        }
      }
      const best = seen.find(s => s.key === said) || seen.sort((a, b) => a.cost - b.cost)[0];
      said = best?.key;
      told = best?.b;
      if (!best) return false;
      if (!atEnd) n.end = null;
      write(n, best.b, best.text);
      return true;
    };

    // all the seats that a name could take: { side, box, end: where its line ends, and in which direction it went }
    const choices = n => {
      const L = [], w = long(n), add = (side, box, end, off = 0) => L.push({ side, box, end, off });
      if (n.lead)
        for (const far of n.lead)
          for (const [h, u] of CORNERS) {
            const x = n.x + h * far * f, y = n.y + u * far * f;
            const crossed = [.2, .3, .4, .5, .6, .7, .8, .9, 1].some(k => (taken.some(t => inside(
              mix(n.x, x, k),
              mix(n.y, y, k),
              t
            ))));
            if (!crossed) add(`${far} ${h} ${u}`, beside(x, y, 16 * f, [h, 0], w, f), [x, y, h, u]);
          }
      else if (n.room) {
        for (const [h, u] of INSIDE) add(`in ${h} ${u}`, beside(n.x + h * n.room, n.y + u * n.room, 0, [0, 0], w, f));
      } else
        (n.along || [[n.x, n.y]]).forEach(([x, y, a, b], i) => {
          for (const side of a === undefined ? SIDES : SIDES.filter(([h, u]) => h * a + u * b > .3))
            for (const more of n.rank < 2 ? [0, 14 * f] : [0])
              add(`${i} ${side} ${more}`, beside(x, y, n.gap + more, side, w, f), undefined, more ? 5 : 0);
        });
      return L;
    };
    /* The quietest one that covers no other place; where it is too crowded a name rather stays away. To a new seat it
       glides, but jumps when it would cover something on its way. at: how far from its place it stands now */
    const settle = (n, places) => {
      const old = seats.get(n.key), dt = v.time - old?.time;
      const tooMany = [Infinity, crowd * 3][n.rank] ?? crowd;       // where more lines run no name should stand
      const seen = choices(n)
        .map((s, i) => {
          const covers = o => o !== n && meets(s.box, [o.x, o.y, o.x, o.y], 2);
          const cost = page.crowd(s.box) + (n.shun?.(s.box) ?? 0) + places.filter(covers).length * crowd;
          return { ...s, cost: cost + s.off + i * (n.along ? .02 : .2) - (old?.side === s.side ? crowd * .6 : 0) };
        })
        .filter(s => s.cost < tooMany)
        .sort((a, b) => a.cost - b.cost);
      // names do not stand in rows like the lines of a list: nobody could tell whose they are. Nor do they stand on
      // the ring, or nearer to a great thing than to their own
      const row = v.short ? n.rank > 1 ? 7 : 3 : n.rank > 1 ? 16 : 8, good = seen.filter(s => free(s.box, row));
      const others = n.lead || n.along ? [] : places.filter(o => o !== n && o.rank <= Math.max(1, n.rank));
      const clear = ({ box }) => !page.crossed(box)
        && !others.some(o => gapTo(box, [o.x, o.y]) < gapTo(box, [n.x, n.y]));
      const best = good.find(clear);
      seats.delete(n.key);
      if (!best) {
        if (n.rank < 2 && n.han && n.name) { n.han = ''; settle(n, places); }       // both names are too long here, one is not
        return;
      }
      const { side, box, end } = best, to = [box[0] - n.x, box[1] - n.y], w = box[2] - box[0];
      const stand = ([x, y]) => [n.x + x, n.y + y, n.x + x + w, n.y + y + 16 * f];
      let at = dt > 0 && dt < 1 && !end ? to.map((q, i) => mix(q, old.at[i], Math.exp(-dt * 9))) : to;
      if (!free(stand(at))) at = to;
      seats.set(n.key, { side, end, at, time: v.time });
      n.end = end;
      taken.push(box);
      write(n, stand(at));
    };

    say.done = () => {
      taken.push(...page.words);
      const early = v.rest < .2, asked = early ? [] : pointed();
      const spoken = v.short ? null : asked.find(speak), hit = spoken || asked[0];         // where one has no room, the next one
      if (hit) v.tell?.(hit.name || hit.han, [hit.more]);
      if (!spoken) told = null;
      for (const n of all) {
        if (n !== spoken) n.end = null;
        const r = n.round * .6;                                       // nothing is written over the greatest things
        if (!n.rank) taken.push([n.x - r, n.y - r, n.x + r, n.y + r]);
      }
      /* While a step arrives its names come one after another, for the browser needs some time to set each of them
         for the first time. When it becomes smaller than its ring only our own place keeps its name, and then that
         goes too. A lesser place beside a greater one with a name keeps silent */
      const limit = early || v.S < .4 ? 0 : Math.min(v.short ? few : most, (v.rest - .2) * 90 + 1);
      const near = n => shown.some(o => !o.room && apart([n.x, n.y], [o.x, o.y]) < alone[v.short ? 1 : 0]);
      const order = n => n.rank - (seats.has(n.key) ? .5 : 0);
      const waiting = all.filter(n => n !== spoken && !n.quiet && n.han + n.name).sort((a, b) => order(a) - order(b));
      const places = all.filter(n => !n.quiet && !n.room);
      for (const n of waiting) {
        const silent = shown.length >= limit || v.S < .75 && n.rank || n.rank > 1 && !n.room && !n.lead && near(n);
        if (silent) seats.delete(n.key); else settle(n, places);
      }
      return spoken || v.short && hit;
    };
    return say;
  };
}

// ---------- circles, and words on them
const FLAT = [[1, 0, 0], [0, 1, 0]];                   // the outline of a ball is a circle in the plane of the screen
/* A circle in a plane, or a part of it. m: its middle on the screen; u and w: where one unit along the plane leads
   there. Its near side is stronger than its far side. dash: draw one piece and leave one out, so many in all */
function circle(page, m, r, [u, w], thick, ink, k, { from = 0, to = TAU, dash = 0, pieces = dash } = {}) {
  const n = Math.hypot(...u) || 1, all = pieces || clamp(Math.ceil(Math.sqrt(r * n) * 5), 12, 110);
  let x, y, d;
  for (let i = 0; i <= all; i++) {
    const a = mix(from, to, i / all), p = Math.cos(a) * r, q = Math.sin(a) * r;
    const x2 = m[0] + u[0] * p + w[0] * q, y2 = m[1] + u[1] * p + w[1] * q, d2 = (u[2] * p + w[2] * q) / n / r;
    if (i && !(dash && i % 2)) {
      page.line(page.at(d + d2), x, y, x2, y2, thick * (1 + .3 * d2), ink(k * (1 + .4 * d2)));
    }
    [x, y, d] = [x2, y2, d2];
  }
}
// the points of a round ribbon, and one piece more: it can fade out where it began, and nobody sees a seam
const hoop = ([x, y], r, n) =>
  Array.from({ length: n + 2 }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
// round the thing that the pointer is at
export const ringed = (page, n, ink) => {
  if (n && n.han + n.name) circle(page, [n.x, n.y], n.round + 5, FLAT, .9, ink, .9);
};

/* We. On the way two of these signs lie upon each other, that of the step before and that of the next. So it comes sooner
   than the rest of its step, and it shines all the time */
function us(page, { alpha }, x, y, r, ours) {
  page.front.alpha = Math.min(1, alpha * 1.6);
  marked(page.front, x, y, r * 2.3 * page.f, 1, ours);
  page.front.alpha = alpha;
}

/* The first time that a letter is written the pen must learn it, and its whole sheet of letters goes to the graphics
   chip again. So it learns all the letters of these three steps at once, while nothing else happens */
const WEIGHT = 480;
const LETTERS = new Set([...rings, ...times, ...ages, LANIAKEA].flatMap(t => [...t.words.replaceAll(' ', '')]));
const learned = new WeakMap();
function knows(pen) {
  if (!learned.has(pen)) {
    learned.set(pen, false);
    const learn = () => {
      for (const ch of LETTERS) pen.text(ch, WEIGHT, [0, 0], [0, 0], [0, 0], CLEAR, CLEAR, 'center');
      learned.set(pen, true);
      ready();
    };
    if (browser) document.fonts.ready.then(() => idle(learn)); else learn();
  }
  return learned.get(pen);
}

// whether nobody could read a letter here: outside of the window, under the words of the page, or behind her
const hidden = (v, x, y) =>
  x < 9 || y < 9 || x > v.w - 9 || y > v.h - 9 || v.avoid?.some(b => inside(x, y, b)) || v.shade?.(x, y) > .3;
/* The same circle with words cut into it. They stand in front, where one can read them (top: at the top of a ball),
   on the stretch that the fewest lines cross. When another stretch is much quieter they fade away here and come back
   over there; where it is too crowded there are no words and no gap. When the pointer is at them they say more, a
   little outside or inside of the circle, so that they are not covered.
   crowd: how many times as crowded as usual it may be; keep: boxes where a great name wants to stand;
   letter: the ink of the letters, halo: that of their edge */
function dial(page, v, say, key, m, r, [u, w], look) {
  const { thick, ink, letter = ink, k, words, size = 11, more, han, top = false } = look;
  const { halo, dash = 0, crowd = 1, keep = [] } = look;
  // h: the angle that one letter height takes. No letter is smaller than the page allows
  const f = Math.max(large(v), (v.least || 0) / size), h = size * f / Math.hypot(...u) / r;
  const letters = [...words].map(ch => [ch, (wide(ch) + .05) * h]), half = letters.reduce((s, l) => s + l[1], 0) / 2;
  const face = top ? -TAU / 4 : Math.atan2(w[2], u[2]);               // where the circle comes nearest to us
  const way = top || w[0] * Math.cos(face) > u[0] * Math.sin(face) ? 1 : -1;       // so one reads from left to right
  const spot = a => {
    const p = Math.cos(face + a * way) * r, q = Math.sin(face + a * way) * r;
    return [m[0] + u[0] * p + w[0] * q, m[1] + u[1] * p + w[1] * q];
  };

  // where the words want to stand: so far moved along the circle, or null
  const looks = Math.ceil(2 * half / h), lines = shift => {
    let sum = Math.abs(shift) * 2.5;
    for (let i = 0; i <= looks; i++) {
      const [x, y] = spot(shift + half * (2 * i / looks - 1));
      const kept = hidden(v, x, y) || say.at(x, y) || keep.some(b => inside(x, y, b));
      sum += kept ? 20 : page.crowd([x - 6 * f, y - 6 * f, x + 6 * f, y + 6 * f]) / 2;
    }
    return sum;
  };
  const s = page.memory.get(key) || { at: null, goal: null, show: 0, time: v.time };
  page.memory.set(key, s);
  if (page.counts) {
    const limit = (6 + letters.length * .4) * crowd, now = s.goal === null ? Infinity : lines(s.goal);
    let best = now < limit * 1.3 ? s.goal : null, least = best === null ? limit : now - 4;
    if (half < 1)
      for (let a = 0; a + half < (top ? .9 : 1.35); a += .12)
        for (const shift of [a, -a]) {
          const n = lines(shift);
          if (n < least) { least = n; best = shift; }
        }
    s.goal = best;
  }
  // half a second to fade; when the clock stands still or jumps it is done at once
  const step = (v.time - s.time) / .5, runs = step > 0 && step < 1;
  s.time = v.time;
  if (s.at !== s.goal) s.show = runs && s.at !== null ? Math.max(0, s.show - step) : 0;
  if (!s.show) s.at = s.goal;
  if (s.at === s.goal) s.show = s.at === null ? 0 : runs ? Math.min(1, s.show + step) : 1;
  const sized = smooth(1.15, 1.04, v.S) * smooth(.5, .8, v.S), show = sized && knows(page.front) ? s.show * sized : 0;

  // where the words are when they are moved so far along the circle: one box for every three letters
  const room = shift => {
    const L = [];
    let a = shift - half;
    letters.forEach(([, width], i) => {
      const [x, y] = spot(a + width / 2), b = i % 3 ? L.at(-1) : [x, y, x, y];
      if (i % 3 === 0) L.push(b);
      a += width;
      const e = 6 * f;
      b.splice(0, 4, Math.min(b[0], x - e), Math.min(b[1], y - e), Math.max(b[2], x + e), Math.max(b[3], y + e));
    });
    return L;
  };
  // the names make room before the words come
  if (s.goal !== null && v.S > .8) page.words.push(...room(s.goal));
  const boxes = show > .02 ? room(s.at) : [];
  page.words.push(...boxes);
  if (show > .5) for (const b of boxes) page.wrote(b);

  const edge = [halo[0], halo[1], halo[2], halo[3] * show];
  let near = null, a = s.at - half;
  if (show > .02)
    letters.forEach(([ch, width]) => {
      const e = face + (a + width / 2) * way, p = Math.cos(e) * h * r, q = Math.sin(e) * h * r;
      const [x, y] = spot(a + width / 2), d = v.mouse ? apart([x, y], v.mouse) : 99, out = top ? -1 : 1;
      a += width;
      if (d < 12 && !(near?.d < d)) near = { d, x, y };
      if (ch === ' ') return;
      const right = [(w[0] * p - u[0] * q) * way, (w[1] * p - u[1] * q) * way];
      const down = [(u[0] * p + w[0] * q) * out, (u[1] * p + w[1] * q) * out];
      page.front.text(ch, WEIGHT, [x, y], right, down, letter(k * show), edge, 'center');
    });
  if (near && more) {
    const n = apart([near.x, near.y], m) || 1;
    const from = [1 + 8 / n, 1 - 8 / n].map(k => [mix(m[0], near.x, k), mix(m[1], near.y, k)]);
    say(key, { han, more, x: near.x, y: near.y, from, reach: 12, quiet: true });
  }
  const gap = (half + .6 * h) * smooth(0, .5, show), from = face + (s.at + gap) * way;
  circle(page, m, r, [u, w], thick, ink, k * .75, { from, to: from + (TAU - 2 * gap) * way, dash });
}
// how far from the middle the pointer is, counted along the plane
const under = ([u, w], [ox, oy], [mx, my]) => {
  const x = mx - ox, y = my - oy, q = u[0] * w[1] - u[1] * w[0];
  return Math.hypot((x * w[1] - y * w[0]) / q, (u[0] * y - u[1] * x) / q);
};

// ---------- webs. The last two steps and walls.js draw them with the same hand
/* A soft curve along points [x, y, z, weight], made of straight pieces. We keep every one of them four times: with
   as few pieces as the eye forgives, and with more and more of them for the moments when all of it is larger.
   off: how far the pieces may stray from the curve */
function curve(K) {                                                   // five places for every point
  const C = [], at = i => K[clamp(i, 0, K.length - 1)];
  for (let i = -1; i < K.length; i++)
    for (let j = 0; j < 5; j++) {
      const t = j / 5, s = 1 - t, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
      const p = s ** 3 / 6,
        q = (3 * t ** 3 - 6 * t * t + 4) / 6,
        r = (3 * s ** 3 - 6 * s * s + 4) / 6,
        e = t ** 3 / 6;
      C.push([0, 1, 2, 3].map(m => p * a[m] + q * b[m] + r * c[m] + e * d[m]));
    }
  C.push(K.at(-1));
  return C;
}
// how far the places between i and j lie away from the straight line that joins these two
function strays(C, i, j) {
  const a = C[i], line = less(C[j], a), l = dot(line, line) || 1e-12;
  let most = 0;
  for (let m = i + 1; m < j; m++) {
    const p = less(C[m], a), off = less(p, grow(line, dot(p, line) / l));
    most = Math.max(most, dot(off, off));
  }
  return Math.sqrt(most);
}
function skein(off) {
  const sets = [1, .55, .36, .18].map(k => ({ off: off * k, P: [], W: [], ends: [] }));
  return {
    add(K) {
      const C = curve(K), end = C.length - 1;
      for (const { off, P, W, ends } of sets) {
        // from each point as far on as the straight line stays near the curve. Where it is pale it may stray more
        for (let i = 0;;) {
          P.push(C[i][0], C[i][1], C[i][2]);
          W.push(C[i][3]);
          if (i === end) break;
          const loose = off * mix(2, 1, smooth(.1, .6, C[i][3]));
          let j = i + 1;
          while (j < end && strays(C, i, j + 1) < loose) j++;
          i = j;
        }
        ends.push(W.length - 1);
      }
    },
    ready: () => sets.map(({ off, P, W, ends }) => ({ off, ...flat(P), W, ends }))
  };
}

/* A web between real places, by rule: a thread joins two of them when no third one is nearer to both, and when it is
   not longer than most. Only its bends are chance, and its luck (0 to 1), so that not all of them look alike.
   tight: 1 for a short thread, 0 for the longest. places: [{ at, ... }]. Gives what strands() wants */
export function * join(any, places, most) {
  const knots = places.map(k => ({ ...k, threads: [] })), threads = [], far = (a, b) => long(less(a.at, b.at));
  for (const [i, a] of knots.entries()) {
    if (i % 20 === 0) yield;
    const near = knots.map((k, j) => [far(k, a), k, j]).filter(([d, k]) => k !== a && d < most);
    for (const [d, b, j] of near) {
      if (j < i || near.some(([e, k]) => e < d && far(k, b) < d)) continue;
      const bend = grow([any() - .5, any() - .5, any() - .5], d * .22), on = less(b.at, a.at);
      const P = Array.from({ length: 9 }, (_, m) => plus(plus(a.at, on, m / 8), bend, Math.sin(Math.PI * m / 8)));
      for (const k of [a, b]) k.threads.push(threads.length);
      threads.push({ ends: [a, b], P, tight: smooth(most, most * .25, d), luck: any() });
    }
  }
  return { knots, threads };
}

/* Long strands through a web: they run from knot to knot, as straight on as they can. The strands of a thread lie
   loosely side by side and come together in the knots.
     knots     [{ at: place, threads: [their numbers] }]
     threads   [{ ends: [two knots], P: nine places on the way from the one to the other }]. Each of them learns how
               many strands run in it
     pull(t)   how much a thread draws the strands to it; strong(t): how strong it is, 0 to 1
     here(p)   whether we want to see anything at this place
     more      how many strands there are beside those that it takes to run through every thread once
     loose     how far they keep from each other; up: away from the plane in which they lie side by side
     soft      how round they run through the knots
   Gives [{ P: places, K: how strong it is at each of them, 0 to 1 }] */
function * strands(any, { knots, threads }, { pull, strong, here, more, loose, up, soft }) {
  for (const t of threads) t.many = 0;
  const from = (t, v) => t.ends[0] === v ? t.P : [...t.P].reverse();
  const other = (t, v) => t.ends[t.ends[0] === v ? 1 : 0];
  const leaves = (t, v) => { const P = from(t, v); return unit(less(P[2], P[0])); };
  const walk = first => {
    const passed = new Set([first]), way = [first], ends = [...first.ends];
    for (const side of [0, 1])
      for (let v = ends[side], t = first; here(v.at) && any() > .07;) {
        const before = leaves(t, v);
        const L = v.threads.map(i => threads[i]).filter(o => !passed.has(o)).map(o => {
          const bent = 1 + dot(before, leaves(o, v));                 // 0: straight on
          return { o, k: bent < .6 ? Math.exp(-4 * bent) * pull(o) : 0 };
        });
        let pick = any() * L.reduce((s, l) => s + l.k, 0);
        const next = L.find(l => (pick -= l.k) < 0);
        if (!next) break;
        t = next.o;
        passed.add(t);
        if (side) way.push(t); else way.unshift(t);
        ends[side] = v = other(t, v);
      }
    for (const t of way) t.many++;
    return { way, start: ends[0] };
  };
  const seen = threads.filter(t => here(t.P[4])), walks = [];
  for (const t of seen) if (!t.many) walks.push(walk(t));
  for (let i = 0; i < more; i++) walks.push(walk(seen[Math.floor(any() * seen.length)]));

  const all = [];
  for (const { way, start } of walks) {
    yield;
    let v = start, P = [];
    const T = [], K = [];                                             // T: how many threads lie behind it
    way.forEach((t, i) => {
      from(t, v).forEach((p, m) => {
        if (!m && i) return;
        P.push(p);
        T.push(i + m / 8);
        K.push(strong(t));
      });
      v = other(t, v);
    });
    const far = (any() * 2 - 1) * loose, slow = any() * 9, main = mix(1, .35, Math.sqrt(Math.abs(far) / loose));
    P = P.map((p, i) => {
      const side = unit(cross(less(P[Math.min(P.length - 1, i + 1)], P[Math.max(0, i - 1)]), up));
      return plus(p, side, far * Math.sin(T[i] * Math.PI) * (1 + .6 * Math.sin(T[i] * 1.9 + slow)));
    });
    for (let round = 0; round < soft; round++)
      P = P.map((p, i, P) => i && i < P.length - 1 ? plus(grow(p, .5), plus(P[i - 1], P[i + 1]), .25) : p);
    // it is strongest at the knots, and comes from nothing where it begins and ends
    T.forEach((t, i) => {
      const between = Math.abs(t - Math.round(t)) * 2, end = smooth(-.1, .7, Math.min(t, way.length - t));
      K[i] *= main * mix(1, .55, between) * end;
    });
    all.push({ P, K });
  }
  return all;
}

/* All that is drawn of a web between real places: its strands, the glow of its threads, and tiny lights that gather
   along the strands. off: see skein; many: so many lights on a strand for every unit of its length; how: strands() */
export function * spin(any, web, { off, many, ...how }) {
  const lines = skein(off), dust = [], pull = t => how.strong(t) / (1 + t.many);
  for (const { P, K } of yield * strands(any, web, { here: () => true, pull, ...how })) {
    yield;
    lines.add(P.map((p, i) => [...p, K[i]]).filter((_, i) => i % 2 === 0));
    for (let i = 1; i < P.length; i++) {
      const step = less(P[i], P[i - 1]);
      for (let n = long(step) * many * K[i]; n > any(); n--) {
        const s = any() < .7 ? how.loose * .5 : how.loose * 1.5;
        dust.push(plus(plus(P[i - 1], step, any()), [bell(any), bell(any), bell(any)], s));
      }
    }
  }
  const bright = new Set(web.threads.filter(t => t.tight > .5));
  const goesOn = knot => knot.threads.filter(i => bright.has(web.threads[i])).length > 1;
  const glow = [...bright].map(t => {                                 // where none follows, its glow ends in a point
    const k = how.strong(t), [a, b] = t.ends.map(knot => goesOn(knot) ? k : 0);
    return { ...flat([0, 4, 8].flatMap(i => t.P[i])), W: [a, k, b] };
  });
  return {
    lines: lines.ready(),
    glow,
    dust: flat(dust.sort(() => any() - .5).flat())
  };
}

/* The light of the web: tone(0, k) near us, where all of it is warm, tone(1, k) at the edge of what we can see. The light
   from out there comes from young galaxies, and they are blue */
export const CREAM = shades('#f7ecdc');
const tone = tones([
  [250, 230, 194], [246, 220, 180], [240, 214, 194], [226, 212, 216], [204, 211, 228], [180, 196, 222]
]);
/* Draws it. px: how many px one of its units is; edge: how many of them it is to the edge of what we can see; strong:
   how much of it may show; wide: how wide the glow of a strong thread is; size: how large its lights are; share: how
   many of them there are; deep: how much depth there is, in px; far: how strong its far side is; stray: so many px
   a line may leave its curve */
export function drawWeb(page, L, { lines, glow, dust }, look) {
  const { px, edge, strong, wide, size, share, deep, far = .45, stray = 1.25 } = look;
  const pen = page.back, broad = wide * page.f, set = lines.find(s => s.off * px < stray * page.f) || lines.at(-1);
  const near = z => clamp(z / deep + .5, 0, 1);
  const away = (P, i) => Math.hypot(P[i], P[i + 1], P[i + 2]) / edge;
  for (const { P, Q, W } of glow) {
    L.all(P, Q);
    const line = W.map((_, i) => [Q[i * 3], Q[i * 3 + 1]]);
    if (line.every(([x, y]) => page.out(x, y, broad))) continue;
    const k = line.map(([x, y], i) => .3 * W[i] * mix(far, 1, near(Q[i * 3 + 2])) * strong * page.calm(x, y));
    pen.ribbon(line, i => broad * W[i], i => tone(away(P, i * 3), k[i]), true);
  }
  const { P, Q, W, ends } = set;
  L.all(P, Q);
  let i = 0;
  for (const end of ends) {
    for (; i < end; i++) {
      const a = i * 3, b = a + 3, k = (W[i] + W[i + 1]) / 2;
      if (k < .03 || page.misses(Q[a], Q[a + 1], Q[b], Q[b + 1])) continue;
      const d = near((Q[a + 2] + Q[b + 2]) / 2);
      const ink = tone(away(P, a), (.1 * smooth(0, .12, k) + .8 * k) * mix(far, 1, d) * strong);
      page.line(pen, Q[a], Q[a + 1], Q[b], Q[b + 1], (.55 + .75 * k) * mix(.75, 1.25, d) * size, ink);
    }
    i++;                                                              // the next strand begins here
  }
  L.all(dust.P, dust.Q);
  const D = dust.Q, all = D.length / 3 * Math.min(1, share);
  for (let i = 0; i < all; i++) {
    const a = i * 3, d = near(D[a + 2]), r = (.45 + .9 * ((i * 7919 % 97) / 97) ** 3) * mix(.8, 1.2, d) * size;
    page.dot(pen, D[a], D[a + 1], r, tone(away(dust.P, a), mix(far, 1, d) * Math.min(1, all - i) * strong));
  }
}
// a knot of it: its light, and the light round it. k: how great it is, 0 to 1
export function knot(page, x, y, k, away, strong, size) {
  const s = size * page.f, r = (2.4 + 14 * k) * s, there = strong * page.calm(x, y);
  if (page.out(x, y, r * 3)) return;
  page.back.glow(x, y, r * 2.6, tone(away, .55 * there));
  page.back.glow(x, y, r, tone(away * .5, .9 * there));
  page.back.dot(x, y, Math.min(2.8 * page.f, (.75 + k * 1.7) * s), tone(away * .3, there));
  page.mark(x, y, 6, 3);
}

// ---------- step 4: the Local Group. Places in here are counted in thousands of light-years
// true to scale all of it would be specks. So the three spirals are drawn BIG times too large, the rest SMALL times
const BIG = 15, SMALL = 4.4;
const HALO = 1300;                                 // so far reaches the thin gas round Andromeda (Lehner et al. 2020)

/* The three spirals, in the hand of galaxy.js: rows of pearls along every arm, dark dust on its inner side, soft
   light round it, and old stars in a warm middle.
   An arm is a row of [angle, how far from the middle, how strong it is there]. This one opens evenly, by so many
   degrees (pitch), and comes from nothing at both ends. way: in which sense it opens, 1 or -1 */
const opens = (angle, from, to, pitch, way, k = 1) => {
  const n = Math.ceil((to - from) / Math.sin(pitch * D)), turn = Math.log(to / from) / Math.tan(pitch * D);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [angle + way * turn * t, from * (to / from) ** t, k * smooth(-.05, .15, t) * smooth(1.04, .8, t)];
  });
};
/* Its rows of pearls, the first one on the crest and the others outside of it: how far behind the crest, how far from
   pearl to pearl, how large, and how disorderly. Counted in grains, and a grain is so many thousand light-years */
const GRAIN = 2.25, PEARLS = [[0, 1, .44, .05], [1, 1.15, .36, .12], [2.1, 1.9, .3, .25], [3.5, 3.4, .26, .5]];
function spiral(any, { size, arms, bar = 0, lean = 0, young = 0 }) {
  const dots = [], bands = [];                                        // dots: [along, across, up, how large, its ink]
  const dot = (r, a, much, ink) => dots.push([Math.cos(a) * r, Math.sin(a) * r, bell(any) * .35, much, ink]);
  for (const arm of arms) {
    for (const [row, [behind, gap, much, loose]] of PEARLS.entries()) {
      let left = any() * gap * GRAIN;
      for (let i = 1; i < arm.length; i++) {
        const [a, r, k] = arm[i - 1], [a2, r2] = arm[i], n = Math.hypot((a2 - a) * r, r2 - r);
        for (; left < n; left += gap * GRAIN / Math.max(.6, Math.sqrt(k))) {
          const t = left / n, out = mix(r, r2, t) + (behind + bell(any) * loose) * GRAIN;
          const blue = row < 2 && any() < young, angle = mix(a, a2, t) + bell(any) * loose * .5 * GRAIN / r;
          const large = much * GRAIN * (.45 + .55 * k) * (blue ? 1.5 : mix(.85, 1.15, any()));
          if (k > .06 && out < size * 1.05) dot(out, angle, large, blue ? 5 : row);
        }
        left -= n;
      }
    }
    // the same arm as a band, in pieces of about 10 degrees: along, across, the step outwards, and how strong
    const turn = Math.abs(arm.at(-1)[0] - arm[0][0]), far = Math.max(1, Math.round(arm.length * 10 * D / turn));
    const P = arm.filter((_, i) => i % far === 0 || i === arm.length - 1).map(([a, r, k]) => {
      const u = Math.cos(a), w = Math.sin(a);
      return { x: u * r, y: w * r, u, w, k };
    });
    for (let i = 0; i < P.length - 1; i += 6) bands.push(P.slice(i, i + 7));
  }
  // the bar, and a few stars everywhere
  for (let i = 0; i < bar * 4; i++) {
    const u = (any() * 2 - 1) * bar, w = bell(any) * bar * .09, c = Math.cos(lean), s = Math.sin(lean);
    dots.push([u * c - w * s, u * s + w * c, bell(any) * .5, GRAIN * mix(.42, .28, Math.abs(u) / bar), 4]);
  }
  for (let i = 0; i < size * 1.4; i++) dot(size * Math.sqrt(any()) * .98, any() * TAU, GRAIN * .2, 3);
  return { dots: dots.sort(() => any() - .5), bands };
}
// its lights: the rows of pearls, the farther out the bluer, then the old stars and the youngest
const STARS = ['#f7f6f4', '#e6ebf1', '#d0d9e5', '#b9c7da', '#f3e3c6', '#e4aebc'].map(shades);
const HALOED = shades('#aeb9cc'), WARM = shades('#ecd3aa');
/* Draws one: first the half of it that lies behind its middle, then the ball of old stars, then the other half. So
   the dust lies across the ball when we see it from aside. big: so many times too large */
function drawSpiral(page, L, g, big, NIGHT) {
  const [x, y, d] = g.p, pen = page.at(d), [a, b, h] = [g.u, g.w, g.up].map(u => L.way(grow(u, big)));
  const unit = long(h), px = g.size * unit, open = Math.abs(h[2]) / unit, lean = Math.hypot(h[0], h[1]) || 1;
  if (page.out(x, y, px * 1.2)) return;
  // the long and the short side of the ellipse that we see
  const e = [-h[1] / lean, h[0] / lean], f = [h[0] / lean, h[1] / lean];
  // a small one has fewer pearls, but larger ones. Seen from aside they lie upon each other: some are left out
  const { dots, bands } = g.disc, few = clamp(px / 40, .2, 1);
  const all = dots.length * few * mix(.75, 1, smooth(.15, .6, open));
  const veil = (size, high, ink, k) => {                              // its points lie closer at its two ends
    const at = i => -Math.cos(i / 10 * Math.PI), round = i => Math.sin(i / 10 * Math.PI), far = px * size;
    const P = Array.from({ length: 11 }, (_, i) => [x + e[0] * far * at(i), y + e[1] * far * at(i)]);
    pen.ribbon(P, i => 2 * px * high * round(i) + .1, i => ink(k * round(i) ** 2), true);
  };
  const thick = Math.max(open, .16), fine = Math.min(1, px / 30), R = g.ball * unit;
  const steep = Math.hypot(a[2], b[2]) || 1;                          // how far one step in the disc leads towards us
  /* How much of a band shows: on the far side it goes behind the ball and comes out again beside it. p: a place in
     the disc, q: the same on the screen */
  const shows = (p, q) => {
    const near = smooth(-.5, .5, (p.x * a[2] + p.y * b[2]) / steep / Math.hypot(p.x, p.y));
    return mix(smooth(.7, 1.6, apart(q, [x, y]) / R), 1, near);
  };
  const was = pen.alpha;
  pen.alpha = was * page.quiet(x, y);
  veil(1.15, 1.25 * thick, NIGHT, .7);
  veil(1.1, 1.1 * thick, HALOED, mix(.75, .42, smooth(.1, .5, open)));
  // the light of the old stars: seen from above it lies under the arms, from aside it covers what is behind it
  const above = smooth(.15, .6, open);
  const light = k => {
    pen.glow(x, y, R * 3.6, WARM(.6 * k));
    pen.glow(x, y, R * 1.5, WARM(.8 * k));
  };
  light(above);
  const half = near => {
    for (const P of bands) {
      const mid = P[P.length >> 1];
      if (mid.x * a[2] + mid.y * b[2] > 0 !== near) continue;
      // a glow needs only half of the points
      const some = P.filter((_, i) => i % 2 === 0 || i === P.length - 1);
      // moved: how far the band lies outside of the arm; wide: how wide it is, both in thousand light-years
      const band = (Q, moved, wide, ink, k, soft) => {
        const line = Q.map(p => {
          const X = p.x + p.u * moved, Y = p.y + p.w * moved;
          return [x + X * a[0] + Y * b[0], y + X * a[1] + Y * b[1]];
        });
        const width = Q.map((p, i) => {                               // seen from aside it is narrower
          const [q, s] = [line[Math.max(0, i - 1)], line[Math.min(Q.length - 1, i + 1)]], n = apart(q, s) || 1;
          const U = p.u * a[0] + p.w * b[0], V = p.u * a[1] + p.w * b[1];
          return Math.max(.7 * fine, Math.abs(U * (s[1] - q[1]) - V * (s[0] - q[0])) / n * wide);
        });
        pen.ribbon(line, i => width[i], i => ink(k * Q[i].k * shows(Q[i], line[i])), soft);
      };
      band(some, GRAIN * 1.2, GRAIN * 7, HALOED, .34, true);
      band(P, -GRAIN * 1.05, GRAIN * 1.1, NIGHT, .8, false);
    }
    for (let i = 0; i < all; i++) {
      const [p, q, up, much, ink] = dots[i];
      if (p * a[2] + q * b[2] > 0 !== near) continue;
      const k = Math.min(1, all - i) * (ink === 5 || ink === 4 ? 1 : 1 - ink * .1);
      const X = x + p * a[0] + q * b[0] + up * h[0], Y = y + p * a[1] + q * b[1] + up * h[1];
      pen.dot(X, Y, much * unit / Math.sqrt(few), STARS[ink](k));
    }
  };
  half(false);
  light(1 - above);
  const low = Math.sqrt(.4 + .6 * open ** 2), n = Math.round(clamp(R * R * .5, 6, 150));
  for (let i = 0; i < n; i++) {
    const s = Math.sqrt((i + .5) / n), t = i * 2.399963, p = Math.cos(t) * s * R, q = Math.sin(t) * s * R * low;
    const size = R * mix(.105, .035, s) * Math.sqrt(150 / Math.max(n, 40));
    pen.dot(x + e[0] * p + f[0] * q, y + e[1] * p + f[1] * q, size, STARS[4](mix(1, .8, s)));
  }
  half(true);
  // seen from the side the dust of all the arms lies in one dark line
  const dark = smooth(.4, .12, open), side = Math.sign(h[2] || 1) * open * .3 * px;
  if (dark > .02) {
    const at = i => i / 6 - 1, far = .8 * px, wide = Math.max(1.2, px * .07);
    const P = Array.from({ length: 13 }, (_, i) => (
      [0, 1].map(j => [x, y][j] + e[j] * far * at(i) + f[j] * side)
    ));
    pen.ribbon(P, i => wide * Math.sqrt(1 - at(i) ** 2) + .3, i => NIGHT(.85 * dark * (1 - at(i) ** 4)), true);
  }
  pen.alpha = was;
}

export function localGroup({ colours, step, equatorial, galactic, CENTRE }) {
  const any = chance(4), { INK, BLUE, HAZE, NIGHT } = inks(colours), ours = rgb(colours.ours);
  const [X, Y, UP] = super3(galactic), home = grow(CENTRE, .001);

  /* A galaxy without a fact of its own tells how many suns it is worth. ghost: so thin that a square second of arc
     of it gives less light than one star of the 27th magnitude */
  const suns = M => {
    const n = 10 ** (.4 * (4.83 - M));
    return n < 1e6 ? count(n, 2) : count(n / 1e6, 2) + ' million';
  };
  const small = dwarfs.map(g => ({
    ...g,
    at: equatorial(g.ra, g.dec, g.far),
    more: `${million(g.far)} light-years. ${g.fact || `It shines like ${suns(g.M)} suns`}`,
    ghost: g.M + 2.5 * Math.log10(TAU * (g.size * 153.3) ** 2) + 21.57 > 27
  }));

  /* The place and the axes of a disc that we see from aside: u along its long side, w a quarter turn on from there,
     up out of it. along: the direction of the long side on the sky, from north over east; tilt: 0 when we look down
     on it. The side of w is the far one */
  const tilted = (ra, dec, far, along, tilt) => {
    const [a, d, p, i] = [ra, dec, along, tilt].map(n => n * D), out = equatorial(ra, dec);
    const east = [-Math.sin(a), Math.cos(a), 0];
    const north = [-Math.sin(d) * Math.cos(a), -Math.sin(d) * Math.sin(a), Math.cos(d)];
    const u = plus(grow(north, Math.cos(p)), east, Math.sin(p));
    const side = plus(grow(north, -Math.sin(p)), east, Math.cos(p));
    const w = plus(grow(side, Math.cos(i)), out, Math.sin(i));
    return { at: grow(out, far), u, w, up: cross(u, w) };
  };
  /* The three spirals; size: how far it is from the middle to the edge; ball: how large the crowd of old stars in the
     middle is; young: how many of the pearls are clouds where stars are born. In all of them the arms trail behind
     the turn.
     Our own: u leads from the middle to the Sun and w towards 270 degrees of galactic longitude, so the near end of
     the bar, 30 degrees on, lies where the longitudes are small. Its arms are those of galaxy.js */
  const milky = {
    name: 'Milky Way',
    han: '银河系',
    more: 'We are here. About 100,000 light-years wide',
    rank: 0,
    strong: true,
    at: home,
    u: grow(unit(home), -1),
    up: galactic(0, 90),
    size: 50,
    ball: 7,
    bar: 16.3,
    lean: -30 * D,
    arms: arms.map(({ lo, hi, r, k }) => (Array.from(
      { length: Math.ceil((hi - lo) / 2) + 1 },
      (_, i) => { const b = Math.min(hi, lo + i * 2); return [-b * D, r(b), k(b)]; }
    )))
  };
  milky.w = cross(milky.up, milky.u);
  const andromeda = {
    name: 'Andromeda',
    han: '仙女座星系',
    more: 'It comes nearer, 110 km every second. A trillion stars',
    rank: 0,
    strong: true,
    ...tilted(10.685, 41.269, 2532, 38, 77.7),
    size: 76,
    ball: 13,
    young: .08,
    // two arms, and the ring in which most of its young stars are
    arms: [
      opens(1, 15, 74, 9.5, -1, .8),
      opens(1 + Math.PI, 15, 74, 9.5, -1, .8),
      Array.from({ length: 80 }, (_, i) => [i / 79 * TAU, 34, 1])
    ]
  };
  const triangulum = {
    name: 'Triangulum',
    han: '三角座星系',
    more: '2.8 million light-years. The third largest here',
    rank: 1,
    ...tilted(23.462, 30.66, 2802, 22.5, 52),
    size: 30.5,
    ball: 2.6,
    young: .2,
    // two arms, and pieces of others
    arms: [
      opens(2, 4, 29, 26, 1),
      opens(2 + Math.PI, 4, 27, 26, 1),
      ...[[3.4, 9, 24], [.3, 10, 25], [5, 13, 28], [1.4, 15, 29]].map(([a, r, to]) => opens(a, r, to, 30, 1, .6))
    ]
  };
  const faces = [andromeda, triangulum, milky], all = [...small, ...faces];
  for (const g of faces) g.disc = spiral(any, g);
  for (const g of all) {
    g.high = dot(less(g.at, home), UP);
    g.foot = plus(g.at, UP, -g.high);                                 // where it would stand in the plane
  }
  const mist = () => Array.from({ length: 80 }, () => grow(sphere(any), HALO * any() ** .6));
  const globes = [{ g: andromeda, mist: mist() }, { g: milky, mist: mist() }];
  const page = sheet(), called = names({ most: 14, few: 7, crowd: 12, alone: [0, 26] });

  // from each galaxy a line down, or up, to the plane, and a small circle where it stands
  function stalks({ L, k, plane, calm }) {
    for (const g of all) {
      if (Math.abs(g.high) < 90 || page.out(g.p[0], g.p[1])) continue;
      const near = g.size > 20 || g.rank < 4, ink = INK((near ? .42 : .14) * calm), foot = L.to(g.foot);
      page.line(page.back, g.p[0], g.p[1], foot[0], foot[1], near ? .7 : .5, ink);
      if (near) circle(page, foot, 26, plane, .7, INK, .45 * calm, { pieces: clamp(Math.round(52 * k), 6, 14) });
    }
  }

  // the two globes of thin gas: a glow with a soft rim, and a mist of the finest dots
  function gas({ L, k, calm }) {
    for (const { g, mist } of globes) {
      const [x, y] = g.p, R = HALO * k;
      page.back.glow(x, y, R * 1.25, HAZE(.5 * calm));
      page.back.ribbon(hoop(g.p, R * .8, 32), R * .5, i => HAZE(i && i < 33 ? .24 * calm : 0), true);
      for (const q of mist) {
        const d = L.way(q), e = 1 - .62 * long(q) / HALO;
        page.dot(page.back, x + d[0], y + d[1], .35 + e * .35, INK(.55 * calm * e));
      }
    }
  }

  // the way of the light from Andromeda to us: a stroke for every 100,000 light-years, and a spark that runs along it
  function ruler({ v, edge, calm, say }) {
    const [x, y] = milky.p, [x2, y2] = andromeda.p, n = apart([x, y], [x2, y2]), dx = (x2 - x) / n, dy = (y2 - y) / n;
    const start = edge(milky, dx, dy) + 6, end = n - edge(andromeda, dx, dy) - 6, on = r => [x + dx * r, y + dy * r];
    if (end - start < 20) return;
    page.line(page.front, ...on(start), ...on(end), 1.2, BLUE(calm));
    if (page.counts) page.trail(...on(start), ...on(end), 4);         // names had better not lie along it
    for (let i = 1; i <= 25; i++) {
      const r = i / 25.32 * n, l = i % 5 ? 2.4 : 5, [X, Y] = on(r);
      if (r > start && r < end) page.line(page.front, X - dy * l, Y + dx * l, X + dy * l, Y - dx * l, .9, BLUE(calm));
    }
    const t = v.time / 48 % 1, spark = on(mix(end, start, t)), f = calm * smooth(0, .06, t) * smooth(1, .94, t);
    page.front.glow(...spark, 14 * page.f, BLUE(.8 * f));
    page.front.dot(...spark, 2.6 * page.f, INK(f));
    const [X, Y] = on((start + end) / 2);
    say('light', {
      name: '2.5 million light-years',
      rank: 1,
      x: X,
      y: Y,
      gap: 9,
      // on both sides of it, and far from the ring of the first million
      along: [0, -20, 20].flatMap(q => [.7, .6, .8].map(t => {
        const [X, Y] = on(mix(start, end, t));
        return [X - dy * q, Y + dx * q];
      })),
      more: 'It set out when there were stone tools, but nobody like us'
    });
  }

  /* The dwarfs: small lights, and thin rings for those that are spread so thin that they hardly shine. Upon a spiral,
     which is drawn too large, all of them are dots with a dark edge, and in its middle there is no room for them */
  function dwarfDots({ k, thin }) {
    for (const g of small) {
      const [x, y, d] = g.p, pen = page.at(d);
      const r = Math.min(4.5, .6 + g.size * k / page.f * SMALL * .42) * thin * page.f;
      if (!page.calm(x, y) || page.out(x, y)) continue;               // calm: 0 under a name
      if (g.on < 1) {
        const f = smooth(.4, .7, g.on) * thin;
        pen.dot(x, y, 2.2 * page.f, NIGHT(.7 * f));
        pen.dot(x, y, (g.rank < 3 ? 1.6 : 1.1) * page.f, INK(f));
      } else if (g.ghost && r > 1.4) circle(page, g.p, r, FLAT, .6, INK, .5);
      else {
        if (r > 1.5) pen.glow(x, y, r * 3.2, HALOED(.75));
        pen.dot(x, y, Math.min(r, 1.1 * page.f + r * .3), INK(g.rank < 5 ? 1 : .8));
      }
    }
  }

  // no name lies upon a spiral, and no words of a circle
  function claim({ k, big, edge }) {
    for (const g of faces) {
      const [x, y] = g.p, rim = Array.from({ length: 48 }, (_, i) => {
        const c = Math.cos(i / 48 * TAU), s = Math.sin(i / 48 * TAU), n = edge(g, c, s) * .92;
        return [x + c * n, y + s * n, c, s];
      });
      const high = Math.max(...rim.map(p => p[1])) - y, step = high / 3.7;
      if (g.size * k * big > 12)
        for (let i = -3; i <= 3; i++) {
          const across = rim.filter(p => Math.abs(p[1] - y - i * step) < step * .7).map(p => p[0]);
          if (!across.length) continue;
          const box = [Math.min(...across), y + (i - .5) * step, Math.max(...across), y + (i + .5) * step];
          page.words.push(box);
          for (let q = box[0]; q < box[2]; q += step) page.mark(q + step / 2, y + i * step, step / 2, 6);
        }
      g.along = rim.filter((_, i) => i % 3 === 0);
    }
  }

  function call({ k, upon, say }) {
    // the name of one spiral should not stand near another, and never nearer than to its own. Measured in thousands
    // of light-years
    const shun = g => box => Math.max(...faces.filter(f => f !== g).map(f => {
      const far = gapTo(box, f.p);
      return far < gapTo(box, g.p) ? Infinity : 12 * smooth(1100, 330, far / k - f.size * BIG);
    }));
    for (const g of [milky, andromeda, triangulum]) {
      // when Triangulum is behind Andromeda it keeps silent
      if (g === triangulum && apart(g.p, andromeda.p) < andromeda.size * k * BIG * .5) continue;
      // its name stands somewhere round the edge, and there it speaks as well, wherever on it the pointer is
      const { han, name, more, rank, strong, p: [x, y], along } = g, round = g.ball * k * BIG;
      const seats = { along, from: along, gap: 13 * page.f, shun: shun(g), over: at => upon(g, at) };
      say(name, { han, name, more, rank, strong, x, y, round, ...seats });
    }
    for (const { han, name, more, rank, p: [x, y], size, on } of small) {
      if (on < .5 || page.out(x, y)) continue;                        // hidden by a spiral, or not in the window
      const round = size * k * SMALL * .45;
      say(name, { han, name, more, x, y, round, rank: rank + 1, quiet: rank > 2 });
    }
  }

  return {
    faces,                                                            // the test looks at them
    draw(pens, v, put) {
      page.begin(pens, v);
      const { S } = v, L = lens(v, 1000), say = called(v, page, put), plane = [L.way(X), L.way(Y)];
      const k = v.px * 1000 / step.ly;                                // how many px are a thousand light-years
      // as long as the Milky Way of the step before is there the spirals have their true size
      const big = BIG ** (1 - smooth(0, 1, Math.log(S) / Math.log(5.5)));
      // how far it is from the middle of a spiral to its edge on the screen, in the direction c, s
      const edge = (g, c, s) => {
        const h = L.way(g.up), n = Math.hypot(h[0], h[1]) || 1, open = Math.max(.12, Math.abs(h[2]) / long(h));
        const across = (c * h[0] + s * h[1]) / n / open, along = (s * h[0] - c * h[1]) / n;
        return g.size * k * big / Math.hypot(across, along);
      };
      // where a place lies upon a spiral. 0: in its middle, 1: at its edge
      const upon = (g, at) => {
        const n = apart(g.p, at) || .01;
        return n / edge(g, (at[0] - g.p[0]) / n, (at[1] - g.p[1]) / n);
      };
      // lines and circles are only there while the step has about the right size
      const calm = smooth(.2, .6, S) * smooth(5, 1.6, S), thin = clamp(S * 1.6, .25, 1);
      const now = { v, L, plane, say, calm, k, big, edge, upon, thin };
      for (const g of all) g.p = L.to(g.at);
      for (const g of small) g.on = Math.min(...faces.map(f => upon(f, g.p)));
      claim(now);
      if (calm > .01) {
        gas(now);
        stalks(now);
        ruler(now);
        const keep = [milky, andromeda].map(({ p: [x, y], ...g }) => {
          const w = edge(g, 1, 0) + (22 + lengthOf(v.short ? { ...g, han: '' } : g)) * page.f, h = 18 * page.f;
          return [x - w, y - h, x + w, y + h];
        });
        for (const { far, words } of rings) {
          // on the way the page itself draws a ring for a million light-years. A phone has no room for its words
          const alone = far < 2000 ? smooth(.16, .04, Math.abs(v.z - 4)) : 1;
          const look = { thick: .7, ink: BLUE, letter: INK, k: .8 * calm * alone, words, halo: CLEAR, keep };
          if (v.short && far < 2000) circle(page, milky.p, far, plane, .6, INK, .56 * calm * alone);
          else dial(page, v, say, far, milky.p, far, plane, look);
        }
      }
      for (const g of [...faces].sort((a, b) => a.p[2] - b.p[2])) drawSpiral(page, L, g, big, NIGHT);
      dwarfDots(now);
      const [x, y] = plus(milky.p, L.way(milky.u), 26.67 * big);      // the Sun, and we
      us(page, v, x, y, 2 * thin, ours);
      call(now);
      ringed(page, say.done(), INK);
    }
  };
}

// ---------- step 5: the clusters. Places in here are counted in millions of light-years
export function clusters({ colours, step, equatorial, galactic }) {
  const { INK, OURS, BLUE, PALE, NIGHT } = inks(colours), sign = rgb(colours.ours), [X, Y, UP] = super3(galactic);
  const place = ({ x, y, z }) => plus(plus(grow(X, x), Y, y), UP, z);
  const rich = crowds.map(g => ({
    ...g,
    at: equatorial(g.ra, g.dec, g.far),
    more: `${count(g.far)} million light-years. ${g.fact || g.n + ' galaxies counted so far'}`,
    dots: 5 + g.light * 2,
    size: 4 + g.light * 1.5,
    weak: g.rank > 2 ? .6 : 1                                         // so that the great ones stand out
  }));
  const small = groups.map(g => ({ at: place(g), light: g.light })).sort((a, b) => b.light - a.light);
  const bubbles = voids.map(o => ({ ...o, at: place(o), more: `${2 * o.r} million light-years wide. ${o.fact}` }));
  const ours = place(LANIAKEA), page = sheet(), called = names({ most: 9, few: 6, crowd: 14, alone: [50, 40] });

  // the dots: one for every group, and a small swarm for every cluster with a name
  const any = chance(5),
    dust = flat(small.flatMap(g => g.at)),
    swarm = flat(rich.flatMap(g => (Array.from(
      { length: g.dots },
      (_, i) => plus(g.at, sphere(any), g.size * ((i + .3) / g.dots) ** .85)
    ).flat())));

  /* The threads, and tiny lights that gather on them. Of places that lie close together only the richest one is tied.
     A short thread is strong, and those that lie far above or below us are pale */
  const web = later(function * () {
    const any = chance(12), ends = [], all = [...rich, ...small, { at: [0, 0, 0], light: 1 }];
    for (const k of all.sort((a, b) => b.light - a.light))
      if (ends.every(e => long(less(e.at, k.at)) > 15)) ends.push(k);
    yield;
    const strong = ({ P, tight, luck }) => mix(.3, 1, tight) * mix(.35, 1, luck)
      * mix(1, .4, smooth(80, 260, Math.abs(dot(P[4], UP))));
    const how = { off: 1.2, many: .06, strong, more: 0, loose: 2.6, up: UP, soft: 4 };
    return yield * spin(any, yield * join(any, ends, 90), how);
  });

  /* The voids are bubbles, a little darker than what lies round them. The greatest one and our neighbour have a name,
     the others show when the pointer is in them */
  function air({ L, k, v, calm, say }) {
    for (const { at, r: size, han, name, more, rank } of bubbles) {
      const [x, y] = L.to(at), r = size * k, asked = v.mouse && apart([x, y], v.mouse) < Math.min(34, r);
      page.back.glow(x, y, r * 1.6, NIGHT(.6 * calm));
      circle(page, [x, y], r, FLAT, .7, INK, (asked ? .8 : rank < 3 ? .4 : .2) * calm);
      if (!v.short) say(name, { han, name, more, x, y, rank, quiet: rank > 2, room: r });
    }
  }

  // every group is a dot, every cluster with a name a small swarm round a light. A small picture has fewer dots
  function crowd({ S, L, R, thin, k, say }) {
    const G = dust.Q, E = swarm.Q, deep = z => clamp(z / R / 2.2 + .5, 0, 1), some = clamp(S * 1.5, .1, 1);
    const all = small.length * some;
    for (let i = 0; i < all; i++) {
      const a = i * 3, d = deep(G[a + 2]), r = (.6 + small[i].light * .13) * thin * mix(.75, 1.15, d);
      page.dot(page.back, G[a], G[a + 1], r, CREAM(mix(.5, 1, d) * Math.min(1, all - i)));
    }
    let first = 0;
    for (const g of rich) {
      const { dots, light, weak, han, name, more, rank } = g, [x, y, z] = L.to(g.at), many = dots * some;
      first += dots * 3;
      if (page.out(x, y)) continue;
      if (light > 3) knot(page, x, y, (light - 1) / 7 * weak, 0, mix(.6, 1, deep(z)), thin * (rank < 3 ? 1.3 : .7));
      for (let j = 0; j < many; j++) {
        const a = first + (j - dots) * 3, r = mix(1.75, .5, (j / dots) ** .5) * (.8 + light * .04) * thin;
        const there = mix(.7, 1, deep(E[a + 2])) * Math.min(1, many - j);
        page.dot(page.back, E[a], E[a + 1], r * (weak < 1 ? .6 : 1), CREAM(there));
      }
      say(name, {
        han,
        name,
        more,
        x,
        y,
        round: g.size * k * .8,
        rank,
        quiet: rank > (han && S > 1.6 ? 3 : 2),                       // on the way there is room for some more
        strong: rank === 1 && light > 5
      });
    }
  }

  /* What happened here when the light left from there. The first circle passes on the way, when it is about as large
     as the window lets it be; here it shows only to the pointer. A phone has only room for one at a time */
  function moments({ v, S, L, R, plane, calm, say }) {
    const asks = v.mouse && calm > .5 && !say.hot(), at = asks ? under(plane, L.o, v.mouse) : 0;
    const passes = smooth(11, 8.4, S) * smooth(3.4, 4.6, S);
    for (const { far, words, more, asked: only } of times) {
      const asked = at && apart(L.o, v.mouse) * Math.abs(1 - far / at) < 8, there = only ? passes : calm;
      if (v.short && !only ? far !== times.at(-1).far : !there && !asked) continue;
      if (there > .01) dial(page, only ? { ...v, S: 1 } : v, say, far, L.o, far, plane, {
        thick: .9,
        ink: BLUE,
        letter: PALE,
        k: there,
        words: R > 280 || v.short ? words : words.split(':')[0],
        more,
        halo: NIGHT(.4 * there)
      });
      else circle(page, L.o, far, plane, .8, BLUE, .75 * calm);
      if (!asked || say.hot()) continue;
      say(far, { more: only ? `${words}. ${more}` : more, x: v.mouse[0], y: v.mouse[1], gap: 14, reach: 1 });
    }
  }

  return {
    draw(pens, v, put) {
      page.begin(pens, v);
      const { S } = v, R = v.px, L = lens(v, 1e6), say = called(v, page, put), plane = [L.way(X), L.way(Y)];
      const made = web(), lines = smooth(.25, .6, S) * smooth(9, 3.5, S);
      const now = {
        v,
        S,
        R,
        L,
        plane,
        say,
        // lines and circles are only there while the step has about the right size
        calm: smooth(.25, .7, S) * smooth(5, 1.5, S),
        k: R * 1e6 / step.ly,                                         // how many px are a million light-years
        thin: clamp(S * 1.25, .16, 1) * clamp(R / 330, .62, 1)
      };
      const { calm, k, thin } = now;
      for (const { P, Q } of [dust, swarm]) L.all(P, Q);
      if (calm > .01) air(now);
      if (made && lines) {
        const strong = made.show * lines, size = mix(.6, 1, thin);
        drawWeb(page, L, made, { px: k, edge: EDGE * 1000, strong, wide: 26 * thin, size, share: S, deep: R * 2.2 });
      }
      crowd(now);
      const [x, y] = L.o, our = { han: v.short ? '' : '本星系群', name: 'Local Group', strong: true };
      say('home', {
        ...our,
        more: 'We are here, and fall towards Hydra, 620 km every second',
        x,
        y,
        round: 4,
        rank: 0,
        quiet: R < lengthOf(our) * page.f + 30                        // the ring has become too narrow for it
      });
      const whole = calm * smooth(1.9, 1.3, S);                       // its circle comes when all of it can be seen
      if (whole > .01) {
        const { r, words, han, more } = LANIAKEA;
        dial(page, v, say, 'laniakea', L.to(ours), r * k, FLAT, {
          thick: 1,
          ink: OURS,
          k: whole,
          words,
          size: 12,
          more,
          han,
          top: true,
          halo: NIGHT(.4 * whole),
          dash: 104
        });
      }
      moments(now);
      us(page, v, x, y, 3.2, sign);
      ringed(page, say.done(), INK);
    }
  };
}

// ---------- step 6: everything. Places in here are counted in radii of what can be seen
/* The web, by rule: it is a foam (Icke & van de Weygaert 1987, "Fragmenting the universe"). Round bubbles of all
   sizes lie side by side in one plane, as if somebody had cut the ball through the middle. A thread runs between two
   of them, as far from the one as from the other, and where three bubbles meet there is a knot. Gives what strands()
   wants */
const BUBBLES = { most: .3, least: .055, wide: 1.35 };                // how large they are, and how far out they lie
function * foam(any) {
  const { hypot } = Math, { most, least, wide } = BUBBLES, B = [];
  // the large ones first, each as large as its neighbours let it be
  for (let i = 0; i < 5000; i++) {
    const a = any() * TAU, h = Math.sqrt(any()) * wide, x = Math.cos(a) * h, y = Math.sin(a) * h;
    let r = mix(most, least, Math.min(1, i / 2500) ** .4) * 1.02;
    for (const b of B) r = Math.min(r, hypot(x - b[0], y - b[1]) - b[2]);
    if (r > least) B.push([x, y, r]);
    if (i % 500 === 0) yield;
  }
  const off = ([x, y, r], p) => hypot(p[0] - x, p[1] - y) - r;        // how far a place lies outside of a bubble
  const slope = ([x, y], p) => {
    const n = hypot(p[0] - x, p[1] - y) || 1e-6;
    return [(p[0] - x) / n, (p[1] - y) / n];
  };
  // the place that lies as far outside of one bubble as of two others, step by step
  const meet = (a, b, c) => {
    let p = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
    for (let i = 0; i < 12; i++) {
      const u = slope(a, p), v = slope(b, p), w = slope(c, p), f = off(a, p) - off(b, p), h = off(a, p) - off(c, p);
      const m = u[0] - v[0], n = u[1] - v[1], q = u[0] - w[0], s = u[1] - w[1], d = m * s - n * q;
      if (Math.abs(d) < 1e-7) return null;
      p = [p[0] - clamp((f * s - n * h) / d, -.1, .1), p[1] - clamp((m * h - f * q) / d, -.1, .1)];
    }
    return Math.abs(off(a, p) - off(b, p)) + Math.abs(off(a, p) - off(c, p)) < 1e-4 ? p : null;
  };
  const near = B.map(b => [...B.keys()].filter(j => B[j] !== b && off(b, B[j]) - B[j][2] < .22));
  const spots = [], borders = new Map();                              // "3 17": the knots at the border of these two
  for (const [i, a] of B.entries()) {
    if (i % 10 === 0) yield;
    for (const j of near[i])
      for (const k of near[j]) {
        const p = i < j && j < k && near[i].includes(k) && meet(a, B[j], B[k]);
        if (!p || hypot(...p) > wide - .1) continue;
        if (B.some((b, m) => m !== i && m !== j && m !== k && off(b, p) < off(a, p))) continue;
        const n = spots.push(p) - 1;
        for (const two of [`${i} ${j}`, `${i} ${k}`, `${j} ${k}`]) borders.set(two, [...borders.get(two) || [], n]);
      }
  }
  yield;
  // knots that nearly touch become one
  const same = spots.map((_, i) => i), root = i => same[i] === i ? i : root(same[i]);
  const pairs = [...borders].filter(([, ends]) => ends.length === 2);
  for (const [, [a, b]] of pairs)
    if (hypot(spots[a][0] - spots[b][0], spots[a][1] - spots[b][1]) < .05) same[root(a)] = root(b);
  const knots = new Map(), threads = [];
  for (const [two, both] of pairs) {
    const ends = both.map(root), [u, w] = ends.map(i => spots[i]), [a, b] = two.split(' ').map(i => B[i]);
    if (u === w) continue;
    const P = Array.from({ length: 9 }, (_, m) => {                   // it bends round the smaller bubble
      let p = [mix(u[0], w[0], m / 8), mix(u[1], w[1], m / 8)];
      for (let q = 0; q < 6 && m % 8; q++) {
        const f = off(a, p) - off(b, p), s = slope(a, p), t = slope(b, p), x = s[0] - t[0], y = s[1] - t[1];
        const n = x * x + y * y || 1;
        p = [p[0] - f * x / n, p[1] - f * y / n];
      }
      return [...p, 0];
    });
    for (const v of ends) {
      if (!knots.has(v)) knots.set(v, { at: [...spots[v], 0], threads: [] });
      knots.get(v).threads.push(threads.length);
    }
    threads.push({ ends: ends.map(v => knots.get(v)), P });
  }
  return { knots: [...knots.values()], threads };
}

/* The web in space. Its plane is that of the nearer galaxies, and it is a little uneven. place: from the axes of the
   web to those of the sky */
function * weave(seed, place) {
  const any = chance(seed), web = yield * foam(any), { knots, threads } = web;
  yield;
  // we live on a thread, not in a knot: the middle of the whole is the quietest place on a thread near its middle
  const alone = p => Math.min(.2, ...knots.map(({ at }) => apart(p, at)));
  const [, home] = threads.flatMap(t => t.P.slice(2, 7)).filter(p => long(p) < .3)
    .map(p => [long(p) - 2 * alone(p), p]).reduce((a, b) => a[0] < b[0] ? a : b);
  const out = p => apart(p, home);
  const all = yield * strands(any, web, {
    pull: t => 1 + t.many,                                            // where others have run before: few are strong
    strong: t => Math.min(1, .3 + t.many * .13),
    here: p => out(p) < 1,
    more: 9,
    loose: .017,
    up: [0, 0, 1],
    soft: 5
  });

  // a gentle swell, and small bends, so that no thread is a part of a circle
  const swell = Array.from({ length: 18 }, () => {
    const size = mix(.16, .5, any()), a = any() * TAU;
    return [Math.cos(a) * TAU / size, Math.sin(a) * TAU / size, any() * TAU, size, any() - .5];
  });
  const lay = p => {
    let [x, y, z] = less(p, home);
    const x0 = x, y0 = y;
    for (const [a, b, c, size, up] of swell) {
      const s = Math.sin(a * x0 + b * y0 + c) - Math.sin(c), n = Math.hypot(a, b);
      x += s * b / n * size * .035;
      y -= s * a / n * size * .035;
      z += s * up * size * .12;
    }
    return place({ x, y, z });
  };
  const flake = (p, s) => lay([p[0] + bell(any) * s, p[1] + bell(any) * s, 0]);
  const lines = skein(.0022), glow = [], dust = [];
  for (const { P, K } of all) {
    yield;
    const L = P.map((p, i) => [p, K[i] * smooth(1.02, .75, out(p))]);
    const some = L.filter(([p], i) => (i % 2 === 0 || i === L.length - 1) && out(p) < 1.06);
    lines.add(some.map(([p, k]) => [...lay(p), k]));
    // dots gather along it, some of them in small crowds
    for (let i = 1; i < L.length; i++) {
      const [a] = L[i - 1], [b, k] = L[i], crowd = any() < .16 ? 5 : 1;
      if (out(b) > 1) continue;
      for (let m = apart(a, b) * 45 * crowd * (.4 + k); m > any(); m--) {
        dust.push(flake(plus(a, less(b, a), crowd > 1 ? .5 : any()), .0055));
      }
    }
  }
  for (const { P, many } of threads) {
    if (many < 2 || out(P[4]) > 1) continue;
    const L = P.filter((_, i) => i % 2 === 0);
    glow.push({ ...flat(L.flatMap(lay)), W: L.map(p => Math.min(1, .25 + many * .12) * smooth(1.04, .7, out(p))) });
  }
  // the size of a knot: how many strands meet in it, and chance
  const stars = [];
  for (const { at, threads: L } of knots) {
    if (out(at) > .97) continue;
    const meet = Math.min(1, L.reduce((s, i) => s + threads[i].many, 0) / 22);
    const k = meet * (.25 + 1.05 * any() ** 2) * smooth(1.15, .5, out(at));
    stars.push({ at: lay(at), k });
    for (let m = 0; m < 3 + k * 60; m++) dust.push(flake(at, .004 + .02 * k * any()));
  }
  for (let i = 0; i < 200; i++) {                                     // and a few lost ones in the bubbles
    const a = any() * TAU, h = Math.sqrt(any()) * .97;
    dust.push(lay(plus(home, [Math.cos(a) * h, Math.sin(a) * h, 0])));
  }
  dust.sort(() => any() - .5);
  return { lines: lines.ready(), glow, dust: flat(dust.flat()), knots: stars };
}

export function everything({ colours, step, equatorial, galactic }) {
  const { INK, BLUE, PALE, GOLD, NIGHT } = inks(colours), ours = rgb(colours.ours), [X, Y, UP] = super3(galactic);
  const place = ({ x, y, z }) => plus(plus(grow(X, x), Y, y), UP, z);
  const far = farthest.map(g => ({
    ...g,
    at: equatorial(g.ra, g.dec, g.r / EDGE),
    more: g.field ? g.fact : `${g.r} billion light-years. ${g.fact}`
  }));
  const [first] = far, lit = ageOf(first.r);                         // its light was so many billion years on the way
  // the Sloan Great Wall runs from 8.7 to 14 hours of right ascension (Gott et al. 2005)
  const great = Array.from({ length: 7 }, (_, i) => equatorial(130.5 + i / 6 * 79.5, 1, 1.01 / EDGE));

  // the oldest light is a little uneven, and so are its dots
  const any = chance(6), spots = Array.from({ length: 26 }, () => [...grow(sphere(any), 3 + any() * 9), any() * TAU]);
  const sky = [];
  while (sky.length < 250) {
    const q = sphere(any);
    if (spots.reduce((s, w) => s + Math.sin(dot(q, w) + w[3]), 0) > any() * 9 - 3) sky.push(q);
  }
  const wall = flat(sky.flat()), web = later(() => weave(5, place));
  const page = sheet(), called = names({ most: 9, few: 6, crowd: 40, alone: [0, 0] });
  let stirred = -9, was = '';                                         // when and where the pointer moved last
  // the ball of all we can see. Its wall is the oldest light, and it is as wide as the ring
  function shell({ o, R, calm, fine }) {
    if (calm > .01) {
      const rim = (n, wide, k, soft) => (
        page.back.ribbon(hoop(o, R, n), wide * page.f, i => GOLD(i && i <= n ? k * calm : 0), soft)
      );
      rim(48, 150 * fine, .42, true);
      rim(48, 40 * fine, .6, true);
      rim(R > 500 ? 144 : 96, 1.8, 1);
      if (page.counts) hoop(o, R, 72).forEach((p, i, P) => i && page.trail(...P[i - 1], ...p, 8 * calm));
    }
    for (let i = 0; i < wall.Q.length; i += 3) {
      const z = wall.Q[i + 2];
      page.dot(page.at(z), wall.Q[i], wall.Q[i + 1], z > 0 ? .7 : .5, GOLD(z > 0 ? .9 : .5));
    }
  }

  // the web, with a light in every knot. On a small picture it has fewer dots
  function threads({ S, R, L, fine }, made) {
    const strong = made.show * smooth(8, 3.2, S), wide = fine * S ** .55, size = S ** .17;
    const share = clamp(.32 * S ** .55, .28, .5) * fine;
    const look = { px: R, edge: 1, strong, wide: 26 * wide, size, share, deep: R * 2, far: .75 };
    drawWeb(page, L, made, { ...look, stray: S < 1.2 ? .5 : 1.25 });  // at rest one looks closely
    for (const { at, k } of made.knots) {
      const [x, y] = L.to(at);
      knot(page, x, y, k, long(at), strong, wide);
    }
  }

  /* From the farthest galaxy to us, with a stroke for every billion years that its light was on the way, and a spark
     that runs along it */
  function ruler({ v, o, calm, say }) {
    const [x, y] = first.p, n = apart(o, [x, y]) || 1, dx = (x - o[0]) / n, dy = (y - o[1]) / n;
    const on = r => [o[0] + dx * r, o[1] + dy * r], px = n / first.r;             // so long is a billion light-years
    page.line(page.front, ...on(8), ...on(n - 4), 1.1, BLUE(calm));
    if (page.counts) page.trail(x, y, ...o.slice(0, 2), 9);           // names had better not lie along it
    for (let i = 1; i < lit; i++) {
      const r = farOf(i) * px, l = i % 5 ? 2.4 : 5, [X, Y] = on(r);
      if (r > 9) page.line(page.front, X - dy * l, Y + dx * l, X + dy * l, Y - dx * l, .9, BLUE(calm));
    }
    const t = v.time / 52 % 1, spark = on(farOf(lit * (1 - t)) * px);
    const f = calm * smooth(0, .05, t) * smooth(1, .95, t);
    page.front.glow(...spark, 14 * page.f, BLUE(.8 * f));
    page.front.dot(...spark, 2.6 * page.f, INK(f));
    const [X, Y] = on(20 * px);
    say('light', {
      name: '13.5 billion years',
      rank: 4,
      x: X,
      y: Y,
      gap: 9,
      along: [20, 24, 16, 28].map(r => on(r * px)),
      more: 'So long this light was on its way, a stroke for every billion'
    });
  }

  // what can be named out there: a small ring of light, or a square at the end of a line of sight
  function things({ o, calm }) {
    for (const { p: [x, y, d], field } of far) {
      const pen = page.at(d);
      if (field) {
        const P = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([a, b]) => [x + a * page.f, y + b * page.f]);
        page.line(page.back, mix(o[0], x, .06), mix(o[1], y, .06), x, y, .7, INK(.55 * calm));
        pen.area(P, NIGHT(calm), false);
        pen.line([...P, P[0]], page.f, INK(calm));
      } else {
        pen.glow(x, y, 13 * page.f, GOLD(.7 * calm));
        pen.dot(x, y, 3.7 * page.f, INK(calm));
        pen.dot(x, y, 2.4 * page.f, NIGHT(calm));
      }
    }
  }

  // the Great Wall is so near to us that its name stands at the end of a line
  function greatWall({ v, L, calm, say }) {
    const P = great.map(L.to), [x, y] = P[3], ink = INK(calm);
    for (let i = 1; i < P.length; i++) page.line(page.front, ...P[i - 1].slice(0, 2), ...P[i].slice(0, 2), 1.7, ink);
    return say('wall', {
      han: '斯隆长城',
      name: 'Sloan Great Wall',
      more: '1.4 billion light-years long. And yet so small from here',
      x,
      y,
      round: 2,
      rank: 2,
      lead: v.short ? [36, 52] : [52, 84]
    });
  }
  function leader({ x, y, end }, spoken, calm) {
    const [ex, ey, side] = end, P = [[x, y], [ex, ey], ...spoken ? [] : [[ex + 12 * side * page.f, ey]]];
    page.front.line(P, 3 * page.f, NIGHT(.5 * calm));                 // a dark edge lifts it off the threads
    page.front.line(P, .9 * page.f, INK(.9 * calm));
  }

  // the pointer asks how old the light is, as long as it moves and there is nothing else to ask
  function ray({ v, o, plane, calm, say }) {
    if (!v.mouse || calm < .5 || say.hot()) return;
    const [x, y] = v.mouse, r = under(plane, o, v.mouse) * EDGE, n = apart(o, v.mouse), key = x + ',' + y;
    if (key !== was) {
      was = key;
      stirred = v.time;
    }
    const f = calm * smooth(3.2, 1.6, v.time - stirred), age = ageOf(r);
    if (f < .02 || r < 2 || r > OLDEST) return;
    circle(page, o, r / EDGE, plane, .7, BLUE, .7 * f);
    page.line(page.front, mix(o[0], x, 9 / n), mix(o[1], y, 9 / n), x, y, .7, BLUE(.7 * f));
    const at = ages.find(t => Math.abs(ageOf(t.far) - age) < .12);
    const more = `${(Math.round(age * 5) / 5).toFixed(1)} billion years`;
    if (f > .5) say('ray', { more: at ? `${more}. ${at.more}` : more, x, y, gap: 14 });
  }

  return {
    draw(pens, v, put) {
      page.begin(pens, v);
      const { S } = v, R = v.px, L = lens(v, step.ly), { o } = L, plane = [L.way(X), L.way(Y)];
      const calm = smooth(4, 1.3, S), fine = clamp(R / 300, .5, 1), made = web(), say = called(v, page, put);
      const now = { v, S, R, L, o, plane, say, calm, fine };
      L.all(wall.P, wall.Q);
      for (const g of far) g.p = L.to(g.at);
      shell(now);
      if (made) threads(now, made);
      if (calm > .01) {
        for (const { han, name, more, p: [x, y] } of far) say(name, { han, name, more, x, y, round: 3, rank: 3 });
        for (const { far: r, words, more, asked } of ages) {
          if (asked) circle(page, o, r / EDGE, plane, .8, BLUE, .7 * calm);
          else dial(page, v, say, r, o, r / EDGE, plane, {
              thick: .9,
              ink: BLUE,
              letter: PALE,
              k: calm,
              words,
              more,
              halo: NIGHT(.4 * calm),
              crowd: 2
            });
        }
        ruler(now);
        things(now);
      }
      // we, and the greatest thing near us
      const near = calm > .5 && greatWall(now);
      us(page, v, o[0], o[1], 4.3, ours);
      say('home', {
        han: '我们在此',
        name: 'We are here',
        more: 'In the middle of all we can see, as everybody is, wherever they are',
        x: o[0],
        y: o[1],
        round: 5,
        rank: 0,
        strong: true
      });
      // the name of the oldest light stands outside of the ball, as soon as that is in the window, but it speaks
      // wherever the pointer is on the edge
      const rim = a => [o[0] + Math.cos(a) * R, o[1] + Math.sin(a) * R], m = v.mouse;
      const [x, y] = rim(m && Math.abs(apart(o, m) - R) < 12 ? Math.atan2(m[1] - o[1], m[0] - o[0]) : -44 * D);
      say('oldest', {
        han: '最古老的光',
        name: 'The oldest light',
        more: '13.8 billion years on its way. Behind it we see nothing',
        x,
        y,
        gap: 9 + R * .03,                                             // clear of its glow
        rank: 1,
        quiet: S > 1.12,
        along: [-44, 62, -53, -72, 74, -62].map(a => rim(a * D))
      });
      ray(now);
      const hot = say.done();
      if (near && near.end) leader(near, hot === near && !v.short, calm * v.rest);
      ringed(page, hot, INK);
    }
  };
}
