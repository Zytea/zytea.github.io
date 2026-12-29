/* The steps of Sky from near to far, and how much of the universe the ring holds at each of them. Every page knows
   this much. The universe itself is large and comes later: see atlas.js and universe.js.

     ly      how many light years it is from the middle to the ring
     plane   which plane lies level there: that of the planets, of the Milky Way, or of the galaxies round it */
import { clamp, mix } from './draw.js';

const AU = 1 / 63241.077;                                            // in light years
export const STEPS = [
  { id: 'planets', name: 'Solar system', han: '太阳系', ly: 32 * AU, plane: 'ecliptic' },
  { id: 'nearest', name: 'Nearest stars', han: '近邻', ly: 15, plane: 'ecliptic' },
  { id: 'signs', name: 'Constellations', han: '星座', ly: 1000, plane: 'ecliptic' },
  { id: 'galaxy', name: 'Milky Way', han: '银河系', ly: 54000, plane: 'galactic' },
  { id: 'group', name: 'Local Group', han: '本星系群', ly: 4.4e6, plane: 'supergalactic' },
  { id: 'clusters', name: 'Clusters', han: '星系团', ly: 6e8, plane: 'supergalactic' },
  { id: 'all', name: 'All we can see', han: '可观测宇宙', ly: 4.65e10, plane: 'supergalactic' }
];

// how many light years the ring holds at z, a number between 0 (the first step) and the last one; and how large step
// i is there
const LOG = STEPS.map(s => Math.log10(s.ly));
export const reach = z => {
  const i = clamp(Math.floor(z), 0, STEPS.length - 2);
  return 10 ** mix(LOG[i], LOG[i + 1], z - i);
};
export const grown = (i, z) => STEPS[i].ly / reach(z);
