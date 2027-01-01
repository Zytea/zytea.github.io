/* The steps of Sky from near to far, how much of the universe the ring holds at each of them, and the colours of the window
   there. The farther out, the redder the light: that is so in the sky as well, where the light of far galaxies is stretched
   on its way. Here it goes from the grey of slate to that of sand, and stays quiet. Every page knows this much. The universe itself is large and comes later: see outward.js and universe.js.

     ly      how many light-years it is from the middle to the ring
     plane   which plane lies level there: that of the planets, of the Milky Way, or of the galaxies round it
     top, low, glow, night   the sky at the upper edge of the window, at the lower one, the light that rises there, and the
                             dark within the ring, which lies under the words as well */
import { clamp, mix } from './draw.js';

const AU = 1 / 63241.077;                                            // in light-years
export const STEPS = [
  { id: 'planets', name: 'Solar system', han: '太阳系', ly: 32 * AU, plane: 'ecliptic', top: '#161e2d', low: '#697e96', glow: '#b6cee3', night: '#0d1420' },
  { id: 'nearest', name: 'Nearest stars', han: '近邻', ly: 15, plane: 'ecliptic', top: '#191d2d', low: '#6d7894', glow: '#bbc7e4', night: '#101320' },
  { id: 'signs', name: 'Constellations', han: '星座', ly: 1000, plane: 'ecliptic', top: '#1d1c2d', low: '#757491', glow: '#c2c0e0', night: '#13121f' },
  { id: 'galaxy', name: 'Milky Way', han: '银河系', ly: 54000, plane: 'galactic', top: '#221b2a', low: '#81728b', glow: '#d2bfdb', night: '#17111d' },
  { id: 'group', name: 'Local Group', han: '本星系群', ly: 4.4e6, plane: 'supergalactic', top: '#291a23', low: '#937381', glow: '#e7c2cf', night: '#1c1118' },
  { id: 'clusters', name: 'Clusters', han: '星系团', ly: 6e8, plane: 'supergalactic', top: '#2d1c1b', low: '#9f7872', glow: '#efc7b9', night: '#1f1212' },
  { id: 'all', name: 'All we can see', han: '可观测宇宙', ly: 4.65e10, plane: 'supergalactic', top: '#2d2016', low: '#a78b6a', glow: '#eed8ae', night: '#1f150e' }
];

// how many light-years the ring holds at z, a number between 0 (the first step) and the last one; and how large step
// i is there
const LOG = STEPS.map(s => Math.log10(s.ly));
export const reach = z => {
  const i = clamp(Math.floor(z), 0, STEPS.length - 2);
  return 10 ** mix(LOG[i], LOG[i + 1], z - i);
};
export const grown = (i, z) => STEPS[i].ly / reach(z);

/* Where a distance stands on the ruler of Sky, from 0 to 1. Every mark there is ten times as far as the one before it.
   It begins at the Moon, as far as people have been; in a small window (flat) it begins at the first step */
export const MOON = 4.063e-8;
export const placed = (ly, flat) => {
  const from = flat ? LOG[0] : Math.log10(MOON);
  return (Math.log10(ly) - from) / (LOG.at(-1) - from);
};
