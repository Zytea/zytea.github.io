/* The lights of this site: four long points, four short ones between them, a glow, and a white core. The builder and the
   browser both use this file.

     light(x, y, size, kind)     one of them as SVG. size: how far its long points reach. kind: 'white' for dark places,
                                 'steel' and 'gold' (the Sun) for bright ones
     COLOURS                     what they are filled with. Every page has it once, see page() in tools/parts.mjs */
const round = v => +v.toFixed(2);
// one needle, pointed at both ends, l long to each side and w thick in its middle
const needle = (l, w) => {
  const a = w * .22, b = w * 1.15;
  return `M0 ${-l}C${a} ${-w} ${w} ${-a} ${b} 0C${w} ${a} ${a} ${w} 0 ${l}C${-a} ${w} ${-w} ${a} ${-b} 0C${-w} ${-a} ${-a} ${-w} 0 ${-l}Z`;
};
const RAYS = [[1, .044, 0], [.62, .044, 90], [.3, .042, 45], [.3, .042, 135]]
  .map(([l, w, turn]) => `<path transform="rotate(${turn})" d="${needle(l, w)}"/>`).join('');

export const light = (x, y, size, kind = 'white', more = '') => `<g class="light"${more} transform="translate(${round(x)} ${round(y)}) scale(${round(size)})">`
  + `<circle r=".56" fill="url(#glow-${kind})"/><g fill="url(#ray-${kind})">${RAYS}</g><circle r=".058" fill="#fff"/></g>`;

const glow = (id, ...stops) => `<radialGradient id="glow-${id}">${stops.map(([at, colour, a]) =>
    `<stop offset="${at}" stop-color="${colour}" stop-opacity="${a}"/>`).join('')}</radialGradient>`,
  ray = (id, ...stops) => `<radialGradient id="ray-${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1">${stops.map(([at, colour, a = 1]) =>
    `<stop offset="${at}" stop-color="${colour}" stop-opacity="${a}"/>`).join('')}</radialGradient>`;
export const COLOURS = glow('white', [0, '#fff', .95], [.22, '#e9eff6', .5], [.55, '#adbfd6', .18], [1, '#adbfd6', 0])
  + ray('white', [0, '#fff'], [.5, '#fff'], [1, '#dbe4ef', .7])
  + glow('steel', [0, '#fff', 1], [.22, '#f4f7fb', .85], [.5, '#bccadc', .4], [1, '#bccadc', 0])
  + ray('steel', [0, '#fff'], [.12, '#fff'], [.32, '#7e92b0'], [1, '#26324a'])
  + glow('gold', [0, '#fff', 1], [.2, '#fdf1d6', .9], [.5, '#ecc58a', .45], [1, '#dfa865', 0])
  + ray('gold', [0, '#fff'], [.13, '#fff'], [.34, '#e8b45c'], [1, '#a05f2a']);
