/* The sounds of Signal once more, as numbers and not to be heard: the same tones, sweeps, envelopes and filters as at the end of
   sound.js, worked out the way the Web Audio standard writes them down. Whoever changes an instrument there changes it here, too.
   Compressor and volume are left out, the noise is one throw of the dice out of many, and every stroke is as loud as the others.
   Two records are cut from it: record.js on the page Signal, and plates/record.js, a picture for a text.

     stroke(k, n)         one stroke of instrument k, for Bass and Arp on note n of the scale: RATE numbers a second, from -1 to 1
     strongest(wave, n)   so many numbers of a wave, each of them the strongest of its stretch
     kick(t, fade)        the wave of a kick at t seconds without a loop, from -1 to 1. fade: 1 as it is, less and it stays loud for
                          longer */
import { TAU } from './draw.js';
import { SCALE } from './sound.js';
const { abs, cos, exp, floor, log, max, min, sin } = Math;

export const RATE = 48000;
const ramp = (from, to, over) => {
  const k = (to / from) ** (1 / over / RATE), end = over * RATE;
  let i = 0, v = from;
  return () => i++ < end ? (v *= k) / k : to;
};
const swell = (attack, decay, peak) => {
  const up = ramp(1e-4, peak, attack), down = ramp(peak, 1e-4, decay), end = attack * RATE;
  let i = 0;
  return () => i++ < end ? up() : down();
};
const tone = (shape, hz, to = hz, over = 1) => {
  const f = ramp(hz, to, over);
  let p = 0;
  return () => {
    const v = shape(p);
    p = (p + f() / RATE) % 1;
    return v;
  };
};
const noise = () => { let r = 7; return () => (r = r * 16807 % 2147483647) / 1073741823.5 - 1; };
const filter = (kind, q, hz, to = hz, over = 1) => {
  const f = ramp(hz, to, over), band = kind === 'band', side = kind === 'low' ? 1 : -1;
  let w = 0, C, a, b, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x => {
    const now = TAU * f() / RATE;
    if (now !== w) {
      w = now;
      C = cos(w);
      a = sin(w) / 2 / (band ? q : 10 ** (q / 20));
      b = band ? a : (1 - side * C) / 2;
    }
    const y = (b * (band ? x - x2 : x + side * 2 * x1 + x2) + 2 * C * y1 - (1 - a) * y2) / (1 + a);
    x2 = x1;
    x1 = x;
    y2 = y1;
    return y1 = y;
  };
};
const sine = p => sin(TAU * p), saw = p => p < .5 ? 2 * p : 2 * p - 2, triangle = p => p < .25 ? 4 * p : p < .75 ? 2 - 4 * p : 4 * p - 4, open = x => x,
  hiss = (kind, hz, decay, peak) => [noise(), filter(kind, .8, hz), swell(.001, decay, peak), decay + .05],
  string = (n, cents) => [tone(saw, 349.2 * 2 ** (SCALE[n] / 12 + cents / 1200)), filter('low', 1, 4200, 700, .2), swell(.003, .20, .10), .3];
// what sounds together in a stroke: where it comes from, its filter, how loud it is, how many seconds it lasts
const PARTS = [
  () => [[tone(sine, 155, 43, .11), open, swell(.001, .30, 1), .4], hiss('high', 2600, .012, .3)],
  () => [hiss('band', 1900, .16, .42), [tone(triangle, 230, 150, .08), open, swell(.001, .10, .35), .2]],
  () => [hiss('high', 8200, .045, .24)],
  n => [[tone(saw, 43.65 * 2 ** (SCALE[n] / 12)), filter('low', 9, 900, 130, .16), swell(.004, .17, .55), .25]],
  n => [string(n, 0), string(n, 7)]
];
const known = {};
export const stroke = (k, n = 0) => known[k + '/' + n] ||= (() => {
  const parts = PARTS[k](n), a = new Float32Array(max(...parts.map(p => p[3])) * RATE);
  for (const [source, f, loud, long] of parts) for (let i = 0; i < long * RATE; i++) a[i] += f(source()) * loud();
  const top = a.reduce((m, v) => max(m, abs(v)), 0);
  return a.map(v => v / top);
})();
export const strongest = (wave, n) => Float32Array.from({ length: n }, (_, i) => {
  let m = 0;
  for (let j = floor(i / n * wave.length); j < (i + 1) / n * wave.length; j++) if (abs(wave[j]) > abs(m)) m = wave[j];
  return m;
});
export function kick(t, fade = 1) {
  const fall = log(43 / 155) / .11, turns = t < .11 ? 155 * (exp(fall * t) - 1) / fall : 155 * (43 / 155 - 1) / fall + 43 * (t - .11);
  return min(1, t / .001) * exp(-9.21 * t / .3 * fade) * sin(TAU * turns);
}
