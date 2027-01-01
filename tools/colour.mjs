/* Colours by what the eye sees in them (OKLCH): how light, 0 to 1; how colourful, 0 is grey and .25 screams; and which hue, in degrees.
   Only the covers are loud. A page takes the hue of its cover, and next to nothing of its strength: a grey that leans towards it,
   light and warm above, dark and cool below. On that ground one thing keeps the full colour, and it is the thing the page is about. */
const { round, max, min, cbrt, hypot, atan2, cos, sin, PI } = Math,
  straight = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4,
  bent = v => round(255 * min(1, max(0, v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)));

// '#ff4410' -> [light, colourful, hue]
export function lch(hex) {
  const long = hex.length < 7 ? hex.replace(/[\da-f]/gi, '$&$&') : hex, [r, g, b] = [1, 3, 5].map(i => straight(parseInt(long.slice(i, i + 2), 16))),
    l = cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b),
    a = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, c = .0259040371 * l + .7827717662 * m - .808675766 * s;
  return [.2104542553 * l + .793617785 * m - .0040720468 * s, hypot(a, c), (atan2(c, a) * 180 / PI + 360) % 360];
}
// and back
export function hex(light, much, hue) {
  const a = much * cos(hue * PI / 180), b = much * sin(hue * PI / 180),
    l = (light + .3963377774 * a + .2158037573 * b) ** 3, m = (light - .1055613458 * a - .0638541728 * b) ** 3, s = (light - .0894841775 * a - 1.291485548 * b) ** 3;
  return '#' + [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => bent(v).toString(16).padStart(2, '0')).join('');
}
// the same colour as a grey that still leans towards it. light: how light it becomes, or how a new lightness follows from its own
export const quiet = (colour, much = .02, light) => { const [l, c, h] = lch(colour); return hex(light === undefined ? l : typeof light === 'function' ? light(l) : light, min(c, much), h); };
// a colour between two others, straight through the grey: from warm to cool nothing else turns up on the way
export function mixed(a, b, t) {
  const flat = c => { const [l, much, hue] = lch(c); return [l, much * cos(hue * PI / 180), much * sin(hue * PI / 180)]; }, q = flat(b), [l, x, y] = flat(a).map((v, i) => v + (q[i] - v) * t);
  return hex(l, hypot(x, y), atan2(y, x) * 180 / PI);
}
// the same colour with its hue turned by so many degrees: as light as before, and as strong as a screen can show it there
export const turned = (colour, angle) => { const [light, much, hue] = lch(colour); return shown(light, much, hue + angle); };
function shown(light, much, hue) {
  let out;
  while (Math.abs(lch(out = hex(light, much, hue))[0] - light) > .012 && much > 0) much -= .01;
  return out;
}
// a quiet colour that wakes up: as light as before, and part of the way (0 to 1) to the strength and to the hue of another one
export const woken = (colour, other, t) => { const [light, much, hue] = lch(colour), [, more, to] = lch(other); return shown(light, much + (more - much) * t, between(hue, to, t)); };
// a hue between two others, the short way round
export const between = (a, b, t) => (a + (((b - a) % 360 + 540) % 360 - 180) * t + 360) % 360;
// one colour laid over another like a coloured glass
export const over = (a, b) => '#' + [1, 3, 5].map(i => round(parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16) / 255).toString(16).padStart(2, '0')).join('');
// how well words in one colour can be read on another: 4.5 is enough for small ones
export function contrast(a, b) {
  const [x, y] = [a, b].map(c => { const [r, g, l] = [1, 3, 5].map(i => straight(parseInt(c.slice(i, i + 2), 16))); return .2126 * r + .7152 * g + .0722 * l + .05; });
  return max(x, y) / min(x, y);
}
