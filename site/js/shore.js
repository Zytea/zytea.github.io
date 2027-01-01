/* On the way from the Local Group to the clusters: the galaxies next door, from 10 to 60 million light-years away.

     shore       25 galaxies that many people have seen a photograph of, each with the face it turns to us; the ring
                 that twelve of them make round our own small group; the smaller ones between them; the swarm of
                 Virgo; and the stars that people have seen blow up in them
     FACES, COUNCIL, nearby, likeness    the lists, and how a galaxy is drawn from the numbers in its line. The test
                 looks at them

   Measured   Where the galaxies stand and how far away they are: the Local Volume Database v1.1.3 (Pace 2025), Anand
              et al. 2019 for the two Maffeis, McQuinn et al. 2016 for M51, Kourkchi & Tully 2017 for the large ones
              farther out and for Virgo. How large they are, how they lie and how flat they look: HyperLeda. Which way
              their arms turn: Iye et al. 2019. Where bars and arms stand: read from the photographs of the Digitized
              Sky Survey. The ring: McCall 2014. The exploding stars: the Asiago Supernova Catalogue
   By rule    The galaxies are drawn far too large, or one would see only dots. How deep in the swarm of Virgo each of
              its galaxies stands. Nearly half of the large ones farther out stand where their speed puts them */
import { RAD as D, TAU, chance, clamp, mix, seedOf, smooth } from './draw.js';
import { aside } from './deep.js';
import { cross, dot, flat, framed, grow, lens, less, naming, plus, unit } from './halo.js';
import { orbit } from './orbit.js';
import { shades } from './star.js';
import { grown } from './steps.js';

/* The galaxies with a face. Each is drawn as it looks from here: north is up and east is left. Add one by adding an
   entry, with what fits of this:
     at          right ascension, declination, million light-years
     wide        thousand light-years from end to end
     lie, flat   where its long side points, in degrees from north over east, and how broad it looks: 1 when we look
                 down on it, .2 when we nearly see its edge
     turn        Z: outwards its arms run against the clock. S: with it
     arms        how many, how steeply they open (degrees), how far from the middle they begin, and where the first
                 one stands when it is half way out (degrees from north over east)
     tufts       it has so many short pieces of arms       ring   bright rings, so far from the middle
     core        how large its warm middle is              bar    half its length, and where it points
     edge        we see it from the side: how thick it is, how dark its lane of dust is, how large its bulge is
     ball        it has no disc: how bright it is far from the middle
     beside      it stands so near another one that we draw it a little aside: so many radii of that one to the left
                 (east) and up (north)
     council     it is one of the twelve                   rank   it has its name while there is room, small numbers
                                                                  first. Without it, only when the pointer is near
     swarm       it stands in the middle of a cluster. The name there is that of the whole cluster
     seen        the exploding stars that people have seen in it: the year, and where it stood, to the left (east) and
                 up (north), in hundredths of the way to its rim
     eye, brim, belt, hat, jet, smoke, flare, friend       what only this one has. See likeness */
export const FACES = [
  { han: '玉夫座星系', name: 'Sculptor Galaxy', at: [11.89, -25.29, 11.3], wide: 95, lie: 52, flat: .23, turn: 'Z',
    tufts: 12, core: .2, bar: [.2, 68], council: true, rank: 2, seen: '1940 -6 -2',
    fact: 'Caroline Herschel found it in 1783' },
  { han: '马菲1', name: 'Maffei 1', at: [39.15, 59.65, 18.7], wide: 75, lie: 84, flat: .75, ball: .5, council: true,
    rank: 6, fact: 'The dust of the Milky Way hides it. Nobody knew of it before 1967' },
  { han: '马菲2', name: 'Maffei 2', at: [40.48, 59.6, 18.7], beside: ['Maffei 1', 1.5, -.15], wide: 60, lie: 26,
    flat: .42, turn: 'S', arms: [2, 18, .3, 113], bar: [.3, 40], core: .12, council: true,
    fact: 'Hidden behind the dust of the Milky Way, like Maffei 1' },
  { name: 'IC 342', at: [56.7, 68.1, 11], wide: 90, lie: 39, flat: .9, turn: 'S', arms: [4, 22, .12, 100], core: .07,
    council: true, rank: 6, fact: 'It would be one of the bright ones, if our own dust did not lie before it' },
  { han: '波德星系', name: 'M81', at: [148.89, 69.07, 11.8], wide: 92, lie: 157, flat: .52, turn: 'S',
    arms: [2, 14, .36, 60], core: .3, council: true, rank: 1, seen: '1993 -6 -20',
    fact: 'Johann Bode found it in 1774, and M82 beside it' },
  { han: '雪茄星系', name: 'M82', at: [148.97, 69.68, 11.8], beside: ['M81', .05, 1.2], wide: 45, lie: 65, flat: .3,
    edge: [.2, 0, .1], smoke: true, council: true, rank: 2, seen: '2004 -8 -2, 2014 -14 -5',
    fact: 'So many stars are born in it at once that they blow its gas out into space' },
  { name: 'M94', at: [192.72, 41.12, 14.4], wide: 60, lie: 105, flat: .85, turn: 'Z', tufts: 6, ring: [.3, .9],
    core: .24, council: true, rank: 5, fact: 'New stars are born in a ring round its middle' },
  { han: '黑眼星系', name: 'M64', at: [194.18, 21.68, 14.4], wide: 54, lie: 115, flat: .5, turn: 'Z', tufts: 5,
    core: .34, eye: true, council: true, rank: 4, fact: 'Its outer gas runs the other way round' },
  { han: '南风车星系', name: 'M83', at: [204.25, -29.87, 16], wide: 65, lie: 45, flat: .93, turn: 'Z',
    arms: [2, 17, .27, 10], bar: [.26, 50], core: .12, council: true, rank: 2,
    seen: '1923 26 14, 1945 -23 -42, 1950 -25 0, 1957 5 30, 1968 -1 0, 1983 -26 -29',
    fact: 'Six stars were seen to blow up in it within 60 years' },
  { han: '半人马座A', name: 'Centaurus A', at: [201.37, -43.02, 12], wide: 90, lie: 35, flat: .85, ball: .8, belt: 116,
    council: true, rank: 1, seen: '1986 16 -8, 2016 -5 1',
    fact: 'The dark belt is what is left of a spiral that it swallowed' },
  { name: 'NGC 4945', at: [196.36, -49.47, 11.3], wide: 67, lie: 43, flat: .19, edge: [.17, .4, .1], council: true,
    seen: '2005 -67 -57, 2011 -25 -33', fact: 'A spiral, seen from the side' },
  { han: '圆规座星系', name: 'Circinus Galaxy', at: [213.29, -65.34, 13.7], wide: 48, lie: 36, flat: .45, turn: 'S',
    arms: [2, 20, .2, 30], core: .16, council: true, seen: '1996 0 -7',
    fact: 'It hides behind our Milky Way and was found only in 1977' },
  { han: '风车星系', name: 'M101', at: [210.8, 54.35, 22.7], wide: 170, lie: 39, flat: .95, turn: 'S',
    arms: [4, 24, .12, 70], core: .08, rank: 1,
    seen: '1909 -80 53, 1951 45 6, 1970 -13 -48, 2011 -8 -35, 2023 29 -17',
    fact: 'In May 2023 a star blew up in it, bright enough for small telescopes' },
  { han: '涡状星系', name: 'M51', at: [202.47, 47.2, 28], wide: 91, lie: 170, flat: .88, turn: 'S',
    arms: [2, 19, .15, 90], core: .13, friend: [13, .79, .24], rank: 1,
    seen: '1994 4 -4, 2005 1 -21, 2011 38 -27', fact: 'The first spiral anybody saw, in 1845' },
  { han: '草帽星系', name: 'Sombrero', at: [190, -11.62, 31], wide: 77, lie: 90, flat: .3, edge: [.12, 1, .5],
    hat: true, rank: 1, fact: 'Ten times as many star clusters fly round it as round our galaxy' },
  { name: 'M106', at: [184.74, 47.3, 25], wide: 129, lie: 150, flat: .42, turn: 'S', arms: [2, 26, .2, 19], core: .17,
    rank: 4, seen: '1981 3 14, 2014 0 -1',
    fact: 'Clouds of water that circle its middle tell how far away it is, to one part in fifty' },
  { name: 'NGC 891', at: [35.64, 42.35, 32], wide: 114, lie: 22, flat: .14, edge: [.1, 1, .14], rank: 3,
    seen: '1986 -5 -16', fact: 'From the side our own galaxy would look much like this' },
  { han: '针状星系', name: 'NGC 4565', at: [189.09, 25.99, 38.5], wide: 178, lie: 136, flat: .12,
    edge: [.08, .9, .15], rank: 5, fact: 'The Needle Galaxy, a spiral seen from the side' },
  { han: '焰火星系', name: 'NGC 6946', at: [308.72, 60.15, 25.2], wide: 84, lie: 62, flat: .88, turn: 'Z',
    arms: [4, 26, .13, 40], core: .08, rank: 3,
    seen: `1917 -11 -31, 1939 -63 7, 1948 65 17, 1968 13 6, 1969 -1 -52, 1980 81 -48, 2002 -18 -33, 2004 72 -34,
      2008 -15 -57, 2017 -17 41`,
    fact: 'The Fireworks Galaxy: ten stars were seen to blow up in it since 1917' },
  { name: 'M74', at: [24.17, 15.78, 31.9], wide: 97, lie: 25, flat: .95, turn: 'Z', arms: [2, 17, .15, 90], core: .1,
    rank: 5, seen: '2002 -82 -34, 2003 4 -51, 2013 29 -43', fact: 'We look almost straight down on it' },
  { name: 'NGC 1365', at: [53.4, -36.14, 59], wide: 195, lie: 32, flat: .62, turn: 'Z', arms: [2, 26, .5, 107],
    bar: [.5, 92], core: .12, rank: 5, seen: '1957 -16 22, 1983 -17 -9, 2001 -27 -3, 2012 -1 16',
    fact: 'It is twice as wide as our own galaxy' },
  { name: 'M66', at: [170.06, 12.99, 36], wide: 95, lie: 173, flat: .47, turn: 'S', arms: [2, 24, .26, 60],
    bar: [.22, 160], core: .14, seen: '1973 -18 9, 1989 -6 18, 2009 10 -15, 2016 22 -12',
    fact: 'One of the three of the Leo Triplet' },
  { name: 'M65', at: [169.73, 13.09, 36], beside: ['M66', -1.15, .3], wide: 87, lie: 174, flat: .27, turn: 'S',
    arms: [2, 10, .4, 100], core: .24, brim: true, seen: '2013 6 -41',
    fact: 'One of the three of the Leo Triplet' },
  { han: '狮子座三重星系', name: 'Leo Triplet', at: [170.07, 13.59, 36], beside: ['M66', .05, 1.45], wide: 145,
    lie: 104, flat: .2, edge: [.17, .9, .1], flare: true, rank: 2,
    fact: 'M65, M66 and NGC 3628, which we see from the side' },
  { han: '室女座星系团', name: 'M87', swarm: 'Virgo Cluster', at: [187.71, 12.39, 54], wide: 130, lie: 0, flat: 1,
    ball: .9, jet: 290, rank: 0, seen: '1919 -6 40',
    fact: 'M87 in its middle has the black hole of the first picture' }
];

/* The Council of Giants, as Marshall McCall found it in 2014: twelve large galaxies stand in a ring round our Local
   Group. Its middle, seen from here, and the direction in which its axle points: longitude and latitude in the Milky
   Way, million light-years */
export const COUNCIL = { middle: [288.4, 69.8, 2.66], axle: [43.6, -.7], r: 12.22 };

/* The small galaxies, from near to far: right ascension, declination, million light-years. First the bright ones,
   then the dim and the faint ones */
const BRIGHT = `17.4 35.7 9.7, 68.2 71.9 9.8, 203.4 -48.1 10.4, 207.3 -36.1 10.4, 67.7 64.8 10.4, 68 63.6 10.5,
  112.2 69.2 10.7, 78.6 62.6 11.1, 205 -31.6 11.2, 124.8 70.7 11.3, 207 -53.4 11.7, 359.5 -32.6 11.8,
  200.5 -36.6 11.9, 146.8 67.9 11.9, 11.8 -20.8 12.1, 150.8 68.7 12.6, 157.1 68.4 12.8, 23.8 -41.4 13.1,
  40.1 -8.4 13.7, 187.1 44.1 13.9, 141.6 -76.6 14, 184.4 37.8 14, 49.6 -66.5 14, 196.5 37.6 14.2, 184.2 69.5 14.4,
  31.5 69 14.7, 26.3 -43.6 14.9, 202.4 58.4 15, 186.5 33.5 15.5, 194 -50.1 15.6, 205.4 -29.9 15.6, 199.7 -21 16.8,
  27.4 32.6 17.2, 173.9 54.5 17.3, 210.8 -41.4 17.4, 30.3 28.8 17.5, 313 -69.2 17.9, 50 -52.2 18.1, 116.6 -28.5 18.9,
  245.2 -60.5 19.1, 44.2 -54.6 19.1, 195.8 -17.4 19.6, 198.1 44 19.7, 53.3 -50.4 20.2, 267.4 70.1 20.4,
  187.2 22.8 21.1, 192.1 51.2 21.2, 3.5 -23.2 21.6, 211.3 53.7 22.2, 190.5 32.6 22.6, 184.5 47.4 22.7,
  214.9 56.7 22.9, 27 27.4 23.4, 2.5 -25 23.9, 184.4 45.6 24.9, 190.4 41.1 25, 312.8 56.9 25.2, 76.6 -31.9 26.1,
  188.2 0.1 27.2, 92.5 -34.1 27.4, 77 -38.3 27.9, 91.4 -33.1 28.8, 188 39.8 28.9, 151.4 70.4 28.9, 189.8 -.5 29.6,
  36.8 33.6 30.4, 190.7 -12.4 31.1, 151.4 -8 31.6, 194.8 34.9 31.7, 133.2 33.4 32, 344.3 -42.8 32.2, 224.6 -47.7 32.3,
  161 11.7 32.5, 35.3 42.8 32.5, 115.4 40.1 33.8, 39.1 39 33.9, 40.1 38.6 33.9, 162.1 12.6 34, 161.9 14 34,
  40.3 38.7 35.1, 168.7 12.8 35.3, 77.5 -37 35.8, 188.9 25.9 36.1, 186.1 70.3 36.1, 170.3 13.6 36.3, 162.7 13.4 36.9,
  165.1 13.9 38.5`;
const DIM = `204.4 -42.9 10.5, 206.2 -41.9 11.1, 289.2 64 11.6, 66.3 72.8 11.6, 198.3 -43.3 12.2, 152 68.4 12.2,
  197.6 -47 12.2, 201.9 -41.5 12.3, 149.4 69 12.6, 220.9 -44.7 12.8, 157.7 70.6 12.8, 145.1 71.2 13.1,
  193.5 27.1 13.2, 56.3 67.9 13.3, 198.6 45.9 13.8, 204.8 24.8 14, 205.1 -28.9 14.2, 355.9 -32 14.2, 181 52.6 14.3,
  198.9 47.5 14.4, 53 47.8 14.4, 209.3 -35.3 14.6, 203.7 51.6 14.7, 190.6 38.5 14.9, 204.3 -28.1 15.1,
  112.8 -68.2 15.1, 197.1 78.9 15.4, 16.8 16.7 15.7, 196.6 67.7 15.8, 188.2 31.5 15.9, 3.9 -21.4 16, 10.8 -22.2 16.1,
  186.8 37.1 16.2, 39.4 -61.3 16.6, 201.7 -30.4 16.9, 187.5 7.9 17, 106.3 -58.5 17.3, 287.2 -63.7 17.4,
  220.4 -62.8 17.4, 183.5 66.1 17.8, 43.9 58.9 17.8, 191.5 -33.8 17.8, 36.9 57.5 18.2, 193.3 4.5 18.4,
  186.6 48.5 18.6, 73.6 -53.4 18.7, 195.6 -17.2 18.8, 218.8 57.3 18.9, 59.2 16.5 19, 36.1 56 19.9, 287.2 70.3 21.4,
  4.8 -22.7 21.6, 51 17.8 21.8, 211.4 54.5 22.1, 7.3 43.4 22.2, 208.7 53.9 22.6, 209.3 54.1 22.7, 39.3 38.9 23,
  191.7 51.6 23, 184.8 47.1 23.7, 23.2 18.3 24.6, 198.2 41.8 24.7, 50.8 -40.7 25.1, 307.9 60.8 25.2, 307.6 60.4 25.2,
  311.3 60.4 25.2, 187.6 42.9 26.1, 1.9 40.9 26.6, 143.2 21.5 27.8, 25.9 15.7 28.1, 198.5 42.2 28.5, 197.4 -27.1 28.5,
  190 -11.3 28.7, 163.1 36.6 29.1, 198.2 40.5 29.5, 25 15.9 29.5, 67.4 -27.4 29.8, 150 -8.4 30.3, 47.5 -40 30.4,
  187.8 1.7 30.7, 193.5 -12.1 31.1, 188.5 -10.7 31.1, 188.9 -11.1 31.1, 151.4 -7.8 31.6, 150.4 -6.5 31.6,
  194.1 34.7 31.7, 287.9 -64.2 31.7, 23.2 14.4 31.9, 188.3 33.4 31.9, 189.3 -10.5 32, 343.4 -38.8 32.2,
  169.9 55.7 32.3, 150.4 -8.2 32.5, 24.9 15.9 33.1, 103.9 39.1 33.2, 162.8 12.8 33.7, 40.1 39.1 33.9, 170.7 13.4 34.1,
  166.4 0.1 35, 162.8 13.3 35.6, 170.8 13.6 36.1, 161.2 13.9 36.3, 169.2 13.1 36.3, 107.3 44.4 36.8, 162.6 13.3 36.9,
  160.5 12.3 36.9, 163.1 11 36.9, 160.2 12.5 36.9, 159.9 12.6 36.9, 169.8 14.3 38.1, 169.8 11.9 38.1, 40.2 39.1 40.5,
  162.2 14.1 41.2`;
const FAINT = `205 40.7 10.1, 218.8 -49.4 10.3, 174 45.3 10.5, 207.7 38 10.8, 183.5 -38.2 10.8, 23.7 52.1 11,
  12.4 -21 11.2, 208.7 35.8 11.3, 191.9 -77.6 11.3, 156.6 67.7 11.4, 129.3 69.8 11.7, 217 -46.3 11.8,
  151.3 66.6 11.9, 149.3 68.6 11.9, 146.2 67.4 11.9, 128.5 66.2 12, 153.2 64.1 12, 151.8 67.8 12.2,
  147.5 67.5 12.4, 149.7 66.8 12.5, 198.3 -44.9 12.5, 200.5 -42.5 12.5, 202.6 -42.2 12.6, 202.6 -41.9 12.8,
  200.4 -45.1 12.9, 187.2 44 13.3, 184.1 52.2 13.7, 199.3 38 13.7, 173.4 49.2 13.8, 198.3 46.3 13.8,
  191.3 21.4 14.4, 197 46.8 14.9, 187.1 8.6 15, 183.9 52.4 15.1, 176.8 61.3 15.1, 172 79 15.1, 187.1 37.2 15.4,
  187.2 35.7 15.5, 201.2 -31 15.5, 45.8 33.7 15.6, 195.7 22 15.8, 193.9 19.2 15.8, 182.5 36.4 15.8,
  200.7 -29.7 16, 202.3 -21.2 16, 204.2 -29.6 16.4, 204.3 -39.9 16.6, 97.5 8.3 16.7, 184.8 6.3 16.8,
  16.9 51.4 17.3, 203.1 25.1 17.4, 204.1 -29.2 17.7, 178.7 -33.6 17.8, 191.2 -36 17.8, 181.2 -35.7 17.8,
  164.4 -48.2 17.8, 89.4 7.5 17.9, 173.3 -33 18.3, 205.8 58.2 18.3, 28.8 27.9 18.3, 196.3 -40.1 19.4,
  193.7 -28.3 19.5, 174.5 -39.2 19.6, 186.4 28.5 19.6, 44.5 -49.4 19.6, 94 -57.7 19.8, 186.7 53.1 19.9,
  190.4 32.9 20.3, 4.3 -23.7 21.6, 50.1 17.3 23.1, 49.4 -41 23.1, 10.6 40.6 23.4, 195 -19.4 23.7, 89.9 73.4 23.7,
  1.7 -24.9 23.9, 286.8 -64 23.9, 139.8 69.8 24.4, 192.2 32 24.6, 192.4 44.4 24.7, 44.7 13.6 24.9,
  190.8 32.5 25.9, 184.6 46.9 27, 49.9 -41.5 27.1, 189.8 -.7 27.2, 186.9 1.6 27.2, 161.7 12.3 27.6, 24.5 15 28.1,
  50.4 -42 28.7, 92.3 -32.4 28.8, 150 -7.7 29.1, 5.2 8.6 29.1, 19.8 11.1 29.1, 151.8 -7.3 29.2, 190 -11.8 29.3,
  49.3 -41.7 29.5, 190.3 -11.9 29.5, 142.6 20 29.5, 0.1 39.5 29.5, 49.9 -40.1 29.6, 133.8 33.6 29.9,
  179.5 56.6 30, 133.2 33.8 30.3, 189.8 -11.7 30.6, 143.3 20.5 30.6, 169.8 14.1 30.9, 24.1 16.5 30.9, 161.6 14 31,
  290.4 -60.7 31, 291.9 -61 31, 188.2 0.3 31.1, 190.1 -11.7 31.1, 189 -11.9 31.1, 188.7 -11.7 31.1,
  190 -12.4 31.1, 189.6 -10.5 31.1, 192 -12.7 31.1, 189.9 -12.7 31.1, 188.9 -12.3 31.1, 169.7 12.6 31.6,
  23.7 14.6 31.9, 77 -37.7 31.9, 344.1 -41.1 32.2, 344.2 -42.8 32.2, 347.7 -41 32.2, 170.9 12.9 32.5,
  161.2 11.9 32.6, 162.6 12.4 32.6, 160.6 24.2 32.8, 77.1 -38.1 33.1, 24.3 15.6 33.1, 166.2 0.1 33.2,
  161.7 12.7 33.2, 161.7 13 33.2, 160.6 12.2 33.2, 35.3 42.4 33.5, 35.7 42.7 33.5, 49.4 -41.7 33.8,
  23.6 15.8 34.3, 152.2 70.7 34.6, 161.6 11.8 35.9, 170.8 13.7 36.3, 169.8 14.3 36.3, 168.7 12.7 36.3,
  40.1 38.9 36.6, 162.9 14.1 36.9, 167.6 0.6 37.3, 170.1 13.6 37.3, 166.5 -1.4 37.8, 40.2 39.4 37.8, 170.6 13 38,
  39 38.8 38.1, 189.1 26.1 38.5, 188.6 25.5 38.7, 166.8 -.2 40.1`;
/* The large ones farther out: right ascension, declination, million light-years, thousand light-years from end to
   end, how broad they look, and where their long side points, as above. First the spirals, then the old round ones.
   Where the distance is 0 the galaxy is one of the Virgo cluster. One cannot measure well how deep in the swarm each
   of them stands, so chance decides */
const SPIRALS = `76.9 -37.5 30 65 .5 136, 167.9 55.7 31 70 .3 79, 126.6 -44.3 32 5 .4 76, 161.7 11.8 35 75 .7 5,
  146.4 -31.2 36 100 .7 97, 76.3 -38 36 65 .5 136, 67.9 -54.6 38 55 .5 112, 121.5 -27.5 38 50 .6 151,
  253.2 -59.2 39 50 .6 1, 192.6 25.5 42 120 .7 32, 259.2 -62.8 43 70 .6 119, 166.5 0 43 125 .5 164,
  188.5 2.7 44 75 .3 68, 302 29.1 44 60 1 0, 204.4 8.9 44 65 .6 125, 25.8 13.6 44 80 .4 6, 153.4 3.4 45 50 .6 88,
  84.4 24.5 46 60 1 0, 339.3 34.4 46 140 .4 171, 218.2 -44.2 46 70 .9 88, 182.6 39.4 47 85 .8 50,
  57.1 70.1 47 50 .4 110, 188.6 2.2 47 100 .4 108, 0.8 16.1 47 70 .4 134, 140.5 51 48 115 .5 147,
  155.9 19.9 48 60 .5 156, 209 5.3 49 60 .7 135, 315.9 29.9 49 60 .3 157, 173.1 53.1 49 75 .5 180,
  71.4 -59.2 49 95 .8 128, 38.9 -9.4 49 65 .4 111, 94.7 78.4 50 80 .6 123, 191.3 -.5 51 65 .3 22,
  61.9 69.8 51 85 .8 90, 318.4 46.7 51 60 1 0, 41.6 -30.3 51 150 .6 140, 344.2 -37 52 60 .8 139, 185.5 4.5 52 95 1 0,
  233.3 -56.1 52 60 1 0, 200.4 -27.4 53 85 .9 124, 233.1 -56 53 60 1 0, 114.1 -69.5 53 80 .7 23, 137.6 7 53 70 .8 160,
  204.5 -17.9 54 80 .8 169, 40.7 0 54 110 .9 72, 185.4 -59.7 54 60 1 0, 338.9 -26.1 55 70 .4 3,
  349.8 -42.3 55 75 .3 55, 229 56.3 56 180 .1 156, 182.8 50.5 56 110 .2 66, 227.4 -52.6 56 30 .2 51,
  228.6 -53 56 10 .5 156, 180.7 -61.7 56 60 1 0, 332 31.4 57 65 .9 95, 124.3 -27.5 58 65 .5 4, 229.6 -55.6 58 60 1 0,
  65 -54.9 58 145 .6 32, 177.3 56.1 58 65 .6 108, 186.6 31.2 58 65 .6 169, 133.9 -50 59 60 1 0,
  35.8 -21.2 59 105 .4 77, 199.2 -16.6 59 80 .6 172, 171.5 43.6 60 100 .5 178, 197.7 37.1 60 95 .4 74,
  321.9 53.2 62 60 1 0, 124.7 -25.5 62 65 .6 72, 223.5 3.5 62 65 .2 146, 332.1 -57.4 62 60 .6 48,
  124.4 -30.1 62 45 .7 32, 198.4 36.6 62 175 .4 171, 7.6 -33.2 63 155 .2 50, 178.5 52.3 63 120 .5 12,
  172.9 -30.3 63 110 .2 32, 41.5 -7.6 63 60 .6 93, 101.8 -26.7 63 40 .3 48, 10.1 -13.9 63 90 .6 163,
  138.4 -69.3 63 40 .4 111, 169 -76.2 63 55 .3 80, 40.4 0.4 63 115 .5 104, 181.6 52.7 64 55 .6 38,
  192.3 -8.7 64 75 .8 7, 147 -54.7 64 60 1 0, 332.1 48.4 64 40 .6 45, 63 -32.9 65 235 .3 33, 147.4 -56.5 65 60 1 0,
  29.9 -6 66 85 1 0, 23.6 -29.4 66 105 .8 119, 257.6 72.3 66 60 1 0, 57.6 70.1 66 20 .8 74, 215.3 -46.3 66 105 .2 126,
  165.8 28 67 50 1 0, 180.5 -18.9 72 85 .6 24, 150.5 55.7 67 150 .2 165, 230.5 5.1 67 70 .7 140,
  147.6 72.3 68 75 .8 176, 245.5 -2.3 68 90 .4 80, 164.9 -66.3 69 30 .5 146, 176.5 -56.4 69 60 .6 108,
  49.9 -19.4 70 125 .6 105, 201.3 -21.1 71 65 .6 174, 45.7 -22.9 71 100 .7 129, 349 -42.6 71 85 .8 125,
  47.4 -20.6 72 140 .9 99, 180.5 -18.9 72 90 .6 120, 154.5 21.8 72 75 .3 123, 133.9 78.2 72 95 .6 16,
  50 -26.1 73 90 .9 37, 349.6 -42.4 73 130 .4 156, 105.3 1.9 73 35 .5 4, 55.2 -22.6 75 75 .4 140,
  140.8 -32.4 75 140 .2 38, 83.3 -21.9 75 120 .4 31, 153.6 3.5 76 100 .6 45, 13.2 -31.2 76 80 .7 128,
  344.5 -33.7 78 60 .4 141, 188 14.4 0 120 .6 138, 184 13.1 0 125 .2 19, 189.4 11.8 0 90 .8 88,
  189.2 13.2 0 155 .4 23, 185.7 15.8 0 120 .9 170, 183.5 14.9 0 150 .2 152, 184.7 14.4 0 80 1 0,
  187.1 17.1 0 90 .8 173, 188.9 14.5 0 85 1 0, 186.9 13 0 140 1 0, 188.6 8.2 0 110 .9 0, 189.1 11.2 0 70 1 0,
  185.3 18.4 0 95 .7 72, 185.4 14.6 0 80 .2 178, 191 13.1 0 75 .5 122, 186.4 12.7 0 85 .2 91, 187.4 8.7 0 50 .4 89,
  190.9 11.6 0 45 .8 125, 186.7 15 0 55 1 0, 186.5 18.2 0 60 1 0, 183.9 13.9 0 50 .6 72, 185.4 14.6 0 50 .6 136,
  189.1 11.3 0 45 .8 88, 191.9 13.8 0 65 .8 164, 185.7 11.8 0 60 .3 141, 186.3 10 0 50 .5 156, 186.5 13.1 0 55 .3 88,
  184.3 15.3 0 35 .6 106, 189.2 14.2 0 65 1 0, 187 12.3 0 30 1 0, 185.9 7 0 35 .8 133, 186.8 9.4 0 55 .5 93,
  187.7 8.1 0 30 1 0, 190.7 14.3 0 40 .2 156, 190.2 11.9 0 45 .5 33, 187.2 15 0 35 .4 40, 186.2 7.4 0 25 .7 80,
  188.7 15.6 0 35 .8 40, 183.9 9.6 0 25 .5 123, 190.3 11.9 0 45 .2 3, 183.2 10.9 0 75 .3 31, 188.6 6.5 0 40 .4 163,
  183.8 13 0 75 .2 0, 186.1 8.5 0 40 .3 40, 185.8 11.4 0 55 .2 60, 188.6 18.2 0 45 .4 95, 186.4 7.2 0 40 .2 157,
  187.1 9.4 0 40 .2 104, 185.6 15.5 0 70 .2 170, 188.4 9.2 0 55 .3 34, 184.1 13.3 0 45 .2 56, 188.4 8.7 0 40 .8 148,
  185.4 11.5 0 25 1 0, 185.3 11.5 0 45 .4 151, 187.7 11.5 0 25 .5 147, 193.5 9.7 0 30 .7 66, 187.9 16.9 0 45 .5 133,
  188.3 14.6 0 25 .5 0, 185.5 12.7 0 35 .5 31, 186.6 8.9 0 30 .7 19, 190 15.3 0 25 .6 110, 187.4 7.8 0 20 .7 0,
  186.6 12.6 0 35 .7 59`;
const BALLS = `129.4 -55.1 33 40 .9 104, 40.1 39.1 34 75 .4 87, 162 12.6 37 55 1 0, 192.2 -5.8 41 75 .6 86,
  178.2 37 41 40 .7 10, 179.5 55.5 46 40 1 0, 226.6 55.8 48 90 .4 128, 190.7 2.7 49 110 .8 150,
  193.1 -1.2 50 85 .5 88, 145.6 58.9 50 45 .6 145, 183.8 33.2 50 50 .5 9, 197.2 -15.5 50 50 .7 15,
  64 -55.8 51 85 .7 150, 51 -36.5 51 65 .7 66, 54.2 -36 52 60 .3 24, 194.8 -15 53 65 .4 38, 212.1 -48 53 50 .7 2,
  197.2 -49.5 54 90 .5 161, 190.8 2 54 55 .8 132, 46 -26.1 55 55 .6 10, 187.9 25.8 55 70 1 0, 196.5 -8 57 75 .3 6,
  63.9 -55.6 57 80 .9 138, 50.7 -37.2 57 220 .6 50, 200.1 -21.8 58 205 .2 77, 60.1 68.6 60 40 .5 148,
  52.1 -31.1 61 95 .6 167, 63.2 -57.7 61 125 .3 94, 138.5 -69.6 61 65 .7 94, 168.3 -26.8 61 120 .5 104,
  54.2 -35.5 62 70 1 0, 40.3 -8.3 63 55 .7 102, 178.3 60.7 63 115 .6 15, 65.5 -57 63 75 .7 1, 55.6 -35.4 65 75 .7 77,
  219.8 5.4 67 50 .8 7, 53.8 -35.2 67 55 1 0, 177.8 -28.8 67 130 .7 48, 344.3 -43.4 68 115 .7 138,
  56.3 -18.3 69 50 .7 24, 156.8 28.5 69 65 .6 177, 339.4 23.8 70 65 .2 154, 177 -11 71 65 .8 98,
  180.4 61.9 72 90 .4 85, 54.6 -35.5 72 160 1 0, 137.9 60 72 140 .4 93, 58.7 -20.5 72 50 .6 107,
  147.3 -47.9 73 35 1 0, 169.2 18.1 73 100 .9 120, 27.2 5.9 74 70 .3 174, 141.1 34.5 75 90 .9 85,
  169.8 57.8 75 80 1 0, 140.4 -11.9 76 60 .6 117, 54.6 -23 78 120 .8 104, 187.4 8 0 170 .8 157,
  190.9 11.6 0 125 .8 104, 186.5 12.9 0 165 .7 127, 186.4 18.2 0 120 1 0, 186.3 12.9 0 100 .9 133,
  188.5 7.7 0 125 .4 163, 190.5 11.6 0 85 .7 164, 188.9 12.6 0 110 1 0, 186.9 11.1 0 90 1 0, 187.3 14 0 75 .8 110,
  187.5 13.4 0 65 1 0, 187.5 13.6 0 65 .9 27, 187 9.8 0 75 .4 87, 186.9 13.1 0 45 .7 13, 193.2 11.2 0 145 .3 32,
  190 10.2 0 65 .8 135, 193.1 11.3 0 70 .5 22, 192.4 15.2 0 75 .3 27, 189.2 7.2 0 60 .3 159, 186.2 11.7 0 65 .5 94,
  186 16.7 0 45 .5 28, 184.9 12.8 0 50 .8 161, 189.1 11.4 0 50 1 0, 188 11.2 0 60 .5 12, 187.3 13.2 0 60 .4 9,
  186.7 9.6 0 50 .4 49, 190.7 11.4 0 40 .6 125, 191.1 11.2 0 35 .8 100, 190.3 10.2 0 50 .9 105,
  187.6 12.3 0 25 .8 149, 184.9 14.9 0 30 1 0, 185.9 16.7 0 55 .7 102, 189.4 9.6 0 50 .7 34, 190.4 7.3 0 40 .7 141,
  182 10.4 0 60 .6 132, 188.9 12.2 0 50 .2 178, 187.5 14.1 0 40 .6 79, 186.3 15.6 0 30 .8 104, 187.7 12.3 0 15 .8 4,
  186.3 14.8 0 25 .8 5, 186.8 15.5 0 45 .7 20, 188.9 12.3 0 25 .8 67, 188.5 11.3 0 25 1 0, 185.9 7.1 0 20 .4 168,
  186.8 12.7 0 45 .3 27, 192.1 11 0 40 .5 122, 188.6 13.1 0 50 .6 155, 187.2 11.8 0 45 1 0, 192.8 10.9 0 30 1 0,
  186.4 12.8 0 25 .6 136, 187.7 9 0 30 .5 91, 191.1 13.5 0 30 .7 176, 187.2 13.2 0 25 1 0, 186.5 16.2 0 25 .7 20,
  187.7 16.8 0 25 1 0, 190.5 7.7 0 35 .3 176, 187.5 12.3 0 30 .7 28, 187.3 8.2 0 15 .8 17, 187.7 8.4 0 50 .3 176,
  187.6 13.6 0 25 1 0, 188.2 12.8 0 25 .9 84, 187.9 11.6 0 30 .5 62, 188.3 16.3 0 20 1 0, 181.2 10.6 0 20 1 0,
  186 11.2 0 30 1 0, 185.6 7.1 0 30 .5 87, 187.6 12.5 0 5 1 0`;
const VIRGO = 54;                                                     // so far away is the middle of that cluster
const numbers = text => text.split(',').map(p => p.trim().split(/\s+/).map(Number));
export const nearby = {
  small: [[BRIGHT, 1.15, .95], [DIM, .85, .75], [FAINT, .65, .55]].flatMap(([list, size, light]) =>
    numbers(list).map(at => ({ at, size, light }))),
  large: [[SPIRALS, false], [BALLS, true]].flatMap(([list, old]) =>
    numbers(list).map(([ra, dec, far, wide, flat, lie]) => (
      { at: [ra, dec, far || VIRGO], swarm: !far, wide, flat, lie, old }
    )))
};

const GOLD = shades([236, 206, 154]), PEARL = shades([247, 233, 208]), COOL = shades([170, 188, 218]);
const WHITE = shades([240, 243, 248]), DARK = shades([32, 22, 30]);

/* A galaxy as a list of strokes, measured in its own radius, already lying as it lies on the sky. In the order in
   which they are painted:
     { P, w, k, ink, soft }        a ribbon through the points P, its width and its strength at each of them
     { x, y, r, k, ink, soft }     a round glow, or a point when it is not soft
   px: the width or the radius is counted in px and not in radii of the galaxy. fine: only for large pictures */
export function likeness(g) {
  const any = chance(seedOf(g.name)), { lie, flat, core = 0 } = g, all = [], turn = g.turn === 'S' ? -1 : 1;
  const bell = () => (any() + any() + any()) * 2 / 3 - 1;
  const row = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  const hill = t => 1 - (t * 2 - 1) ** 2;                             // 0 at both ends, 1 in the middle

  // from the long side and across it to the picture; from an angle and a distance in the disc; and from a direction
  // on the sky, counted from north over east
  const [s, c] = [Math.sin(lie * D), Math.cos(lie * D)];
  const on = (x, y) => [-s * x - c * y, -c * x + s * y];
  const at = (a, r) => on(Math.cos(a) * r, Math.sin(a) * r * flat);
  const towards = (way, r) => [-Math.sin(way * D) * r, -Math.cos(way * D) * r];
  const inDisc = way => Math.atan2(Math.sin((way - lie) * D) / flat, Math.cos((way - lie) * D));

  // t runs along each stroke from 0 to 1
  const ribbon = (P, w, k, ink, more) => {
    const T = P.map((_, i) => i / (P.length - 1));
    all.push({ P, w: T.map(w), k: T.map(k), ink, ...more });
  };
  const glow = ([x, y], r, k, ink) => all.push({ x, y, r, k, ink, soft: true });
  const star = ([x, y], k) => all.push({ x, y, r: .4 + any() ** 4 * .7, k, ink: WHITE, px: true, fine: true });

  // an oval cloud of light: a row of round glows, or one soft ribbon when it is very thin
  const cloud = (long, broad, k, ink) => {
    if (broad < long * .34) {
      const P = row(7, t => on((t * 2 - 1) * long, 0));
      return ribbon(P, t => 2 * broad * Math.sqrt(hill(t) + .02), t => k * hill(t) ** .8, ink, { soft: true });
    }
    const n = broad > long * .9 ? 0 : broad > long * .6 ? 2 : 4;
    for (let i = 0; i <= n; i++) {
      const t = n ? i / n * 2 - 1 : 0;
      glow(on(t * (long - broad) * .9, 0), broad * 1.12, k / (1 + n * .24) * (1 - .35 * t * t), ink);
    }
  };

  /* A piece of an arm from the radius r to the radius R, which stands at the angle a when it is as far out as half:
     its light, its line, the dust on its inner side, and its young stars */
  const arm = (a, half, open, r, R, { wide = .15, bright = 1, stars = 0, dust = 0 }) => {
    const b = Math.tan(open * D), n = Math.max(4, Math.ceil(Math.log(R / r) / b / .22));
    const spot = (q, shift = 1) => at(a + turn * Math.log(q / half) / b, q * shift);
    const path = shift => row(n, t => spot(r * (R / r) ** t, shift));
    const fade = t => bright * smooth(0, .12, t) * (1 - t * t);
    ribbon(path(), t => wide * mix(.7, 1.3, t), t => .8 * fade(t), COOL, { soft: true });
    ribbon(path(), t => .5 + .6 * fade(t), t => .85 * fade(t), WHITE, { px: true });
    if (dust) ribbon(path(.9), t => .4 + .9 * fade(t), t => dust * fade(t), DARK, { px: true, fine: true });
    for (let i = 0; i < stars; i++) {
      const t = any() * .96;
      star(spot(r * (R / r) ** t, 1 + bell() * .09), bright * (1 - .6 * t) * (.5 + .5 * any()));
    }
  };

  if (g.ball) {
    cloud(1, flat, .34 * g.ball, PEARL);
    cloud(.55, .55 * flat, .5, GOLD);
    cloud(.26, .26 * flat, .85, PEARL);
  } else if (g.edge) {
    const [thick, lane, bulge] = g.edge, side = row(12, t => on(t * 2 - 1, 0));
    const body = t => thick * (g.flare ? 1.25 - .65 * hill(t) : .12 + .88 * (1 - Math.abs(t * 2 - 1)) ** .8);
    cloud(1, thick * 2.4, .4, COOL);
    if (g.hat) for (const x of [-.24, 0, .24]) glow(on(x, 0), bulge * (x ? 1.1 : 1.5), .42, PEARL);
    ribbon(side, t => 2 * body(t), t => hill(t) ** .6, PEARL, { soft: true });
    if (!lane) ribbon(side, body, t => hill(t), WHITE, { soft: true });
    glow([0, 0], bulge * (g.hat ? .7 : 1.5), .9, GOLD);
    for (let i = 0; i < 14; i++) {
      const x = bell();
      star(on(x, bell() * thick * .45), .75 * (1 - x * x));
    }
    if (lane) {                                                       // the lane of the hat is its brim
      const drop = t => g.hat ? thick * (.05 + .5 * hill(t)) : 0;
      const P = row(10, t => plus([...on((t * 2 - 1) * .92, 0), 0], [0, drop(t), 0]));
      ribbon(P, t => (g.hat ? .055 : .04) * (.15 + hill(t)), t => lane * hill(t) ** .5, DARK);
    }
  } else {
    cloud(1.1, 1.1 * flat, .42, COOL);
    cloud(.6, .6 * flat, .36, WHITE);
    const [n, open, from, way] = g.arms || [0];
    for (let i = 0; i < n; i++) {
      const main = i < 2, a = inDisc(way) + i * TAU / n + (main ? 0 : bell() * .5);
      const more = main ? { stars: 9, dust: .55 } : { stars: 4, bright: .75 };
      arm(a, .55, open + bell() * 1.5, from * (main ? 1 : 1.4), main ? 1 : mix(.75, 1, any()), more);
    }
    for (let i = 0; i < (g.tufts || 0); i++) {
      const q = Math.sqrt(any()) * .7 + .2;
      arm(any() * TAU, q, 17, q * .84, Math.min(1, q * 1.24), { wide: .1, bright: 1.05 - q * .6, stars: 1 });
    }
    for (const r of g.ring || [])
      ribbon(row(36, t => at(t * TAU, r)), () => .13, () => r < .5 ? .75 : .2, r < .5 ? WHITE : COOL, { soft: true });
    if (g.bar) {
      const [half, way] = g.bar, a = inDisc(way);
      const P = row(6, t => at(a, (t * 2 - 1) * half));
      ribbon(P, t => .09 + .1 * hill(t), t => .95 * hill(t) ** .4, PEARL, { soft: true });
    }
    cloud(core * 1.5, core * 1.5 * Math.max(flat, .55), .85, GOLD);
  }

  // what only one of them has: a black eye, a dark brim, a dark belt and two jets, one jet, smoke, a small friend
  if (g.eye) for (const [r, k] of [[.27, .8], [.34, .5]])
    ribbon(row(8, t => at(inDisc(-35) + t * 2.6, r)), t => .09 * hill(t) + .01, t => k * hill(t) ** .5, DARK);
  if (g.brim) ribbon(row(8, t => at(-.35 - t * (Math.PI - .7), .8)), () => .03, t => .6 * hill(t), DARK);
  if (g.belt) {
    for (const [way, k] of [[52, .42], [232, .28]])
      ribbon(row(5, t => towards(way, .1 + t * .95)), t => .05 + .16 * t, t => k * (1 - t), COOL, { soft: true });
    const P = row(12, t => plus([...towards(g.belt, (t * 2 - 1) * .5), 0], [0, .05 * Math.sin((t - .5) * 5.2), 0]));
    ribbon(P, t => .03 + .1 * hill(t), t => .8 * hill(t) ** .5, DARK);
    ribbon(P, t => .02 * hill(t), t => .5 * hill(t), GOLD, { fine: true });
  }
  if (g.jet) ribbon(row(4, t => towards(g.jet, .06 + t * .34)), t => .02 + .02 * t, t => .9 * (1 - t * .8), COOL);
  if (g.smoke) for (const side of [-1, 1]) for (const [x, far] of [[-.1, .34], [.02, .5], [.13, .38]])
    glow(on(x, side * far * .45), far * .75, .24, GOLD);
  if (g.friend) {
    const [way, r, size] = g.friend, p = towards(way, r);
    glow(p, size * 1.5, .5, COOL);
    glow(p, size, .9, GOLD);
  }
  glow([0, 0], (core || .16) * .8, 1, WHITE);
  return all;
}

// a galaxy too far away for a face: a small oval of light, r px long to each side
function oval(pen, x, y, r, { lie, flat }, ink, k) {
  if (flat > .75) return pen.glow(x, y, r * 1.1, ink(k));
  const a = Math.sin(lie * D) * r, b = Math.cos(lie * D) * r, w = Math.max(1.6, r * flat * 2);
  pen.ribbon([[x - a, y - b], [x, y], [x + a, y + b]], i => i === 1 ? w : w * .4, i => ink(i === 1 ? k : 0), true);
}

/* Draws a likeness: x, y is its middle, r its radius in px, k its strength. A smaller one needs fewer of its points,
   and what is fine stays away */
function portrait(pen, strokes, x, y, r, k) {
  const near = smooth(16, 24, r), size = clamp(r / 32, .6, 1.4), step = r < 17 ? 3 : r < 34 ? 2 : 1;
  for (const s of strokes) {
    const strong = k * (s.fine ? near : 1);
    if (strong < .02) continue;
    if (s.P) {
      const last = s.P.length - 1, hop = Math.min(step + !!s.soft, last >> 1), T = [];
      const of = j => Math.min(last, j * hop);
      for (let j = 0; j <= Math.ceil(last / hop); j++) T.push([x + s.P[of(j)][0] * r, y + s.P[of(j)][1] * r]);
      pen.ribbon(T, j => s.w[of(j)] * (s.px ? size : r), j => s.ink(s.k[of(j)] * strong), s.soft);
    } else if (s.soft) pen.glow(x + s.x * r, y + s.y * r, Math.max(1.5, s.r * r), s.ink(s.k * strong));
    else pen.dot(x + s.x * r, y + s.y * r, s.r * size, s.ink(s.k * strong));
  }
}

/* The exploding stars: the first year, how many years pass in a second, and how many years it is until it begins
   again */
const FIRST = 1905, FAST = 2, SPAN = 122;

function layer({ equatorial, galactic }) {
  const any = chance(11), bell = () => (any() + any() + any()) * 2 / 3 - 1;
  const at = ([ra, dec, far]) => equatorial(ra, dec, far);
  const faces = FACES.map(g => {
    const [s, c] = [Math.sin(g.lie * D), Math.cos(g.lie * D)];
    return {
      ...g,
      place: at(g.at),
      strokes: likeness(g),
      own: Math.sqrt(g.wide / 90),
      half: [Math.hypot(s, c * g.flat), Math.hypot(c, s * g.flat)],   // how far it reaches to each side, and up
      more: `${Math.round(g.at[2])} million light-years. ${g.fact}`,
      seen: g.seen ? numbers(g.seen) : []
    };
  });

  // the ring, and for each of the twelve the point of it that is nearest. The line begins at the Sculptor Galaxy
  const middle = galactic(...COUNCIL.middle), axle = galactic(...COUNCIL.axle), twelve = faces.filter(g => g.council);
  const level = p => plus(p, axle, -dot(p, axle));
  const first = unit(level(less(twelve[0].place, middle))), next = cross(axle, first);
  const round = t => plus(grow(first, Math.cos(t * TAU)), next, Math.sin(t * TAU));
  const onRing = t => plus(middle, round(t), COUNCIL.r);              // t: 0 at its beginning, 1 when it is closed
  const N = 96, ring = flat(Array.from({ length: N + 1 }, (_, i) => onRing(i / N)));
  const seats = twelve.map((g, i) => {
    const p = less(g.place, middle), t = i ? Math.atan2(dot(p, next), dot(p, first)) / TAU : 0;
    return { g, t: t < 0 ? t + 1 : t, at: onRing(t) };
  });

  const small = flat(nearby.small.map(g => at(g.at)));
  const deep = g => g.swarm ? bell() * 5 : 0;                         // how deep in the swarm of Virgo it stands
  const large = flat(nearby.large.map(g => at([g.at[0], g.at[1], g.at[2] + deep(g)])));
  // a light mist where many of them stand together
  const mist = flat([...nearby.small, ...nearby.large].filter((g, i) => !g.swarm && i % 7 === 0).map(g => at(g.at)));

  const names = naming();
  return {
    // All of it is drawn with the pen for what lies behind: she stands in front, and no line may cross her face
    draw(c, v, put) {
      const L = lens(v, 1e6), k = v.scale * 1e6, R = v.px, pen = framed(c.back, v);
      const mine = 1 - .85 * smooth(9, 2.5, grown(5, v.z));           // the step of the clusters takes over
      const last = smooth(4.66, 4.62, v.z), quiet = aside(v);         // and has the names from here on
      const near = deep => clamp(deep / R, -1, 1);                    // 1: in front, -1: behind the middle
      const say = names(v, put, L.o);

      L.all(mist.P, mist.Q);
      for (let i = 0; i < mist.Q.length; i += 3) pen.glow(mist.Q[i], mist.Q[i + 1], 3.2 * k, COOL(.12 * mine));
      const [vx, vy] = L.to(faces.find(g => g.swarm).place), virgo = mine * quiet(vx, vy);
      pen.glow(vx, vy, 9 * k, GOLD(.3 * virgo));                      // the light of the whole Virgo cluster
      pen.glow(vx, vy, 3.5 * k, PEARL(.4 * virgo));
      L.all(small.P, small.Q);
      nearby.small.forEach(({ size, light }, i) => {
        if (v.short && i % 2) return;
        const d = near(small.Q[i * 3 + 2]);
        pen.dot(small.Q[i * 3], small.Q[i * 3 + 1], size * (1 + .25 * d), WHITE(light * mine * (.8 + .2 * d)));
      });
      L.all(large.P, large.Q);
      nearby.large.forEach((g, i) => {
        const x = large.Q[i * 3], y = large.Q[i * 3 + 1], d = near(large.Q[i * 3 + 2]);
        const r = Math.sqrt(g.wide / 90) * (5.2 + 1.3 * d) * mix(.3, 1, mine);
        if (pen.out(x, y, r)) return;
        oval(pen, x, y, r, g, g.old ? GOLD : WHITE, mine * (.85 + .15 * d) * quiet(x, y));
      });

      // The ring. On the way here the line draws itself, and then a light runs round on it, once in 40 seconds
      L.all(ring.P, ring.Q);
      const line = Array.from({ length: N + 1 }, (_, i) => [ring.Q[i * 3], ring.Q[i * 3 + 1]]);
      const drawn = smooth(4.1, 4.26, v.z) * 1.04, bright = mine * smooth(4.75, 4.5, v.z), run = v.time / 40;
      const lit = i => {
        const t = i / N, light = v.time ? .5 * Math.exp((t - run - 1 + Math.ceil(run - t)) * 14) : 0;
        return bright * smooth(drawn, drawn - .04, t) * (.62 + .22 * near(ring.Q[i * 3 + 2]) + light);
      };
      pen.ribbon(line.filter((_, i) => i % 2 === 0), 15, i => GOLD(.24 * lit(i * 2)), true);
      pen.ribbon(line, 1.2, i => GOLD(lit(i)));

      // where each galaxy is on the screen, and how large. They shrink more slowly than the space between them, but
      // never fill it
      const seen = new Map();
      for (const g of faces) {
        const r = ((9.6 * k ** .55 * g.own) ** -4 + (.2 * g.at[2] * k) ** -4) ** -.25;
        let [x, y, deep] = L.to(g.place);
        if (g.beside) {
          const [name, left, up] = g.beside, other = seen.get(name);
          x = other.x - left * other.r;
          y = other.y - up * other.r;
        }
        seen.set(g.name, { g, x, y, deep, r });
      }
      const threads = [];
      for (const { g, t, at } of seats) {                             // a thread from each of the twelve to the ring
        const [x, y] = L.to(at), { x: X, y: Y } = seen.get(g.name), there = bright * smooth(t, t + .04, drawn);
        pen.ribbon([[x, y], [X, Y]], .8, GOLD(.5 * there));
        if (there > .1) threads.push(Array.from({ length: 7 }, (_, i) => [mix(x, X, i / 6), mix(y, Y, i / 6)]));
        pen.glow(x, y, 7, GOLD(.6 * there));
        pen.dot(x, y, 1.7, PEARL(there));
      }

      const year = FIRST + v.time * FAST % SPAN;
      for (const { g, x, y, r } of [...seen.values()].sort((a, b) => a.deep - b.deep)) {
        if (pen.out(x, y, r * 1.7)) continue;
        const there = mine * quiet(x, y);
        portrait(c.back, g.strokes, x, y, r, there);
        for (const [when, left, up] of g.seen) {                      // quickly bright, then it fades for two seconds
          const t = (year - when) / FAST, X = x - left / 100 * r, Y = y - up / 100 * r;
          if (t < 0 || t > 3) continue;
          const light = smooth(0, .15, t) * Math.exp(-1.4 * t), long = 3 + 13 * light;
          pen.glow(X, Y, 5 + 15 * light, WHITE(.8 * light * there));
          for (const [dx, dy] of [[long * .6, 0], [0, long]])
            pen.ribbon([[X - dx, Y - dy], [X, Y], [X + dx, Y + dy]], i => i === 1 ? 1.5 : .2, WHITE(light * there));
        }
        const { han, name, swarm, more, rank = 9 } = g, [w, h] = g.half.map(a => swarm ? 4 * k : a * r * .9);
        const ask = last * smooth(.25, .36, Math.hypot(x - v.cx, y - v.cy) / R), silent = rank > (v.short ? 2 : 6);
        say(name, { han, name: swarm || name, more, x, y, w, h, ask, rank, quiet: silent });
      }

      // The lines over which no name should lie: the ring of the twelve, their threads, and the white ring of the
      // Local Group
      const around = orbit({ ...v, r: R * grown(4, v.z) });
      const white = Array.from({ length: 25 }, (_, i) => around(i / 24 * TAU));
      for (const P of [line, white, ...threads]) for (let i = 1; i < P.length; i++) {
        const [[a, b], [c, d]] = [P[i - 1], P[i]];
        say.lines.push([Math.min(a, c), Math.min(b, d), Math.max(a, c), Math.max(b, d)]);
      }
      const [xs, ys] = [0, 1].map(i => white.map(p => p[i]));         // and inside the white one stand only we
      say.full.push([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
      // our own name stands over the ring of the Local Group, and that of the Council under its own ring, or over it
      const high = P => P.reduce((a, b) => a[1] < b[1] ? a : b), top = high(line);
      const low = line.reduce((a, b) => a[1] > b[1] ? a : b);
      const sign = { ask: last * smooth(4.14, 4.24, v.z), rank: 0, strong: true, told: true };
      say('us', { ...sign, han: '本星系群', name: 'Local Group', seats: [[v.cx, high(white)[1] - 13, .5, 0]] });
      say('council', {
        ...sign,
        ask: sign.ask * smooth(28, 32, COUNCIL.r * k),                // a very small ring has no name any more
        name: 'Council of Giants',
        more: v.short ? '' : 'Twelve large galaxies in a ring round us',
        seats: [
          ...[.5, .3, .7, 0, 1].map((part, i) => [low[0], low[1] + 18, part, i * .3]),
          ...[.5, .3, .7, 0, 1].map((part, i) => [top[0], top[1] - 18, part, 1.6 + i * .3])
        ]
      });
      say.done();
    }
  };
}

export const shore = { span: [4.06, 4.95], layer };
