/* How the lights of Sky look: the stars in the colours of their classes, and the sign for the place where we are. */
import { TAU } from './draw.js';

// hot stars are blue and cool ones red, and all of them pale, as an eye sees them. D: a white dwarf; L, T, Y: brown dwarfs,
// which only just glow
export const TINTS = {
  O: [170, 191, 230], B: [184, 202, 234], A: [202, 215, 236], F: [238, 240, 246], G: [250, 237, 206], K: [244, 212, 166], M: [232, 174, 136],
  D: [214, 224, 240], L: [212, 142, 122], T: [190, 128, 138], Y: [166, 114, 136]
};
export const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
// one colour in 65 strengths, so that a picture does not have to mix thousands of new ones: shades('#ffd27a')(.5)
export const shades = colour => {
  const c = typeof colour === 'string' ? rgb(colour) : colour, all = Array.from({ length: 65 }, (_, i) => [...c, i / 64]);
  return k => all[k <= 0 ? 0 : k >= 1 ? 64 : k * 64 + .5 | 0];
};

/* We are here: a point of red light in a ring, the same at every step, and the only thing that is loud here. It has the red of the
   star in the menu, which says the same.
   r: how large the ring is, k: how much of it shows, ours: the colour. What we live on is drawn into it afterwards */
const ROUND = Array.from({ length: 33 }, (_, i) => [Math.cos(i * TAU / 32), Math.sin(i * TAU / 32)]);
export function here(pen, x, y, r, k, ours) {
  const [a, b, c] = ours;
  pen.glow(x, y, r * 3.4, [a, b, c, .62 * k]);
  pen.ribbon(ROUND.map(([p, q]) => [x + p * r, y + q * r]), Math.max(1.3, r * .17), [a, b, c, k]);
  pen.dot(x, y, r * .5, [a, b, c, k]);
  pen.dot(x, y, r * .26, [255, 247, 241, k]);
}
