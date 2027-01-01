/* What the pictures of this folder take from the site: its bright stars, the lines of a word, and the outlines of a word. node tools/scenes/lists.mjs */
import fs from 'node:fs';
import { constellations } from '../../site/js/sky.js';
import { lettering } from '../../site/js/letters.js';
import { title } from '../../site/js/type.js';

fs.mkdirSync('.cache', { recursive: true });
fs.writeFileSync('.cache/stars.json', JSON.stringify(constellations.flatMap(c => c.stars.map(s => [s.ra, s.dec, s.mag, s.name || '', c.name]))));
fs.writeFileSync('.cache/words.json', JSON.stringify(Object.fromEntries(['WRITING', 'WRI', 'TING', 'ATLAS'].map(w => [w, lettering(w, 99)]))));
fs.writeFileSync('.cache/girders.json', JSON.stringify(Object.fromEntries(['REPOS', 'RE', 'POS'].map(w => { const { paths, w: wide } = title(w, { weight: .95 }); return [w, { w: wide, paths: paths.map(p => p.slice(1, -1).split('L').map(q => q.split(' ').map(Number))) }]; }))));
