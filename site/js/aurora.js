/* An aurora. It is made of curtains of light that wind across the sky: a curtain is a line on which rays stand close
   together, and where it folds, they stand before each other and are brightest. A ray is green near its foot, above that
   blue, then violet, and it leans like the letters of the signature. On the snow below the horizon lies its light.

     aurora(canvas)          <canvas class="aurora" data-level=".756">: where the horizon is, as a share of its height
     aurora(canvas, look)    over a frozen lake, which mirrors the light. look() says how far below the upper edge of the canvas its far shore lies, and
                             where words stand: { shore, top, right }, in pixels. The light keeps above them, and beside them it comes down

   Without a script the sky is just dark, and whoever wants less motion gets one still picture. */
import { TAU, chance, clamp, mix, smooth } from './draw.js';
import { watch } from './watch.js';

const { abs, sin, max, min, round } = Math, LEAN = .42, RAYS = 230;
/* the curtains, the farthest first. from, to: where it begins and ends, as shares of the width; at: how high above the
   horizon its foot is (1 is the upper edge); high: how long its rays are; fold: how far it bends back */
const CURTAINS = [
  { from: -.1, to: .74, at: .34, rise: .26, high: .4, fold: .05, turns: 2.3, k: .7, tone: 1, seed: 5 },
  { from: 1.16, to: .3, at: .2, rise: .32, high: .5, fold: .07, turns: 1.7, k: .9, tone: 0, seed: 9 },
  { from: -.16, to: .96, at: .1, rise: .16, high: .66, fold: .075, turns: 2.1, k: 1, tone: 0, seed: 2 }
];
// a ray from its foot to its tip: [how far up, colour, how bright]
const TONES = [
  [[0, '#e4f0ea', 0], [.035, '#dcebe4', .72], [.09, '#a3cdbf', .66], [.26, '#6ba39c', .44], [.46, '#577f92', .3], [.68, '#5c6690', .22], [.86, '#7b6488', .12], [1, '#8a6a80', 0]],
  [[0, '#efe2e8', 0], [.04, '#cfaebd', .42], [.12, '#97bfb4', .5], [.34, '#5d8c98', .32], [.6, '#5a6290', .22], [.84, '#7b6488', .12], [1, '#8a6a80', 0]]
];
const alpha = (hex, a) => hex + round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0');

// one ray, soft to both sides, once for each tone; it is stretched to its length later
function ray(tone) {
  const c = document.createElement('canvas'), w = c.width = 24, h = c.height = 256, x = c.getContext('2d'), up = x.createLinearGradient(0, h, 0, 0), side = x.createLinearGradient(0, 0, w, 0);
  for (const [at, colour, a] of tone) up.addColorStop(at, alpha(colour, a));
  x.fillStyle = up;
  x.fillRect(0, 0, w, h);
  for (let i = 0; i <= 8; i++) side.addColorStop(i / 8, alpha('#000000', Math.exp(-(((i - 4) / 1.9) ** 2)) - (i % 8 ? 0 : 1)));
  x.globalCompositeOperation = 'destination-in';
  x.fillStyle = side;
  x.fillRect(0, 0, w, h);
  return c;
}
// a soft spot of light for the snow
function spot(colour) {
  const c = document.createElement('canvas'), n = c.width = c.height = 64, x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, alpha(colour, (1 - i / 8) ** 2));
  x.fillStyle = g;
  x.fillRect(0, 0, n, n);
  return c;
}
// smooth noise along a line, between 0 and 1
function noise(seed) {
  const any = chance(seed), v = Array.from({ length: 256 }, any);
  return x => { const i = Math.floor(x), f = x - i; return mix(v[i & 255], v[i + 1 & 255], f * f * (3 - 2 * f)); };
}

export function aurora(canvas, look) {
  const c = canvas.getContext('2d'), level = +canvas.dataset.level, rays = TONES.map(ray), [green, violet] = ['#8fc4b2', '#8a7fae'].map(spot),
    all = CURTAINS.map(q => ({ ...q, slow: noise(q.seed), fine: noise(q.seed + 40) })), any = chance(1859),
    // stars, close together near the band of the Milky Way
    stars = Array.from({ length: 240 }, () => { const x = any(); return { x, y: any() ** 1.3 * .93, r: .45 + any() ** 5 * 1.15, k: .3 + any() * .6 }; });
  // a small copy of the sky, in which the single rays are lost: that is what ice makes of them
  const soft = look && document.createElement('canvas'), s = soft?.getContext('2d');
  let w = 0, h = 0, last = 0;
  watch(canvas, now => {
    if (now - last < 30 && last) return;                                       // thirty pictures a second are enough for something so slow
    last = now;
    const W = canvas.clientWidth, H = canvas.clientHeight;
    if (!W) return;
    if (w !== W || h !== H) { w = canvas.width = W; h = canvas.height = H; }
    const t = now / 1000 + 40, words = look?.(), sky = words ? words.shore : H * level, u = max(W / 1600, H / 860), aside = W > H * 1.2 ? .26 : .1;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, h);
    c.fillStyle = '#e8f0ff';
    for (const s of stars) {
      c.globalAlpha = s.k * smooth(1, .72, s.y);
      c.beginPath();
      c.arc(s.x * W, s.y * sky, s.r * u, 0, TAU);
      c.fill();
    }
    c.globalCompositeOperation = 'screen';
    for (const q of all) {
      for (let i = 0; i < RAYS; i++) {
        const s = i / (RAYS - 1),
          x = W * (mix(q.from, q.to, s) + q.fold * sin(TAU * q.turns * s + t * .09 + q.seed) + q.fold * .3 * sin(TAU * q.turns * 2.7 * s - t * .13)),
          own = q.at + q.rise * (s * .6 + .5 + .34 * sin(TAU * .9 * s + t * .05 + q.seed * 2) + .1 * sin(TAU * 3.1 * s - t * .11)) * .8,
          // where words stand it keeps above them; without a lake that is left and right, and in the middle it comes down to the horizon
          foot = words ? mix(own, max(own, 1 - words.top / sky + own * .45), smooth(words.right + W * .15, words.right + W * .02, x)) : own + aside * smooth(.12, .3, abs(x / W - .55)),
          long = q.high * (.62 + .55 * q.slow(s * 9 + t * .16)),
          strong = q.k * smooth(0, .12, s) * smooth(1, .86, s) * (.26 + .74 * q.slow(s * 5 - t * .1 + 60)) * (.4 + .6 * q.fine(s * 74 + t * .7)),
          y = sky * (1 - foot), high = sky * long, wide = W * .0125 * (.8 + .7 * q.fine(s * 31));
        if (strong < .02) continue;
        c.globalAlpha = min(1, strong * .8);
        c.setTransform(1, 0, -LEAN, 1, x + LEAN * y, 0);
        c.drawImage(rays[q.tone], -wide / 2, y - high, wide, high);
        if (!words && i % 7 === 0) {
          c.setTransform(1, 0, 0, 1, 0, 0);
          c.globalAlpha = strong * .075;
          c.drawImage(i % 3 ? green : violet, x - 170 * u, sky + (H - sky) * foot * .7 - 40 * u, 340 * u, 150 * u);
        }
      }
    }
    // on the ice it lies upside down, and is drawn out towards us
    if (words) {
      soft.width = w / 14; soft.height = sky / 22;
      s.drawImage(canvas, 0, 0, w, sky, 0, 0, soft.width, soft.height);
      c.imageSmoothingQuality = 'high';
      for (const [long, k] of [[.3, .5], [.52, .42], [.85, .34]]) {
        c.setTransform(1, 0, 0, -long, 0, sky * (1 + long));
        c.globalAlpha = k;
        c.drawImage(soft, 0, 0, w, sky);
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
  }, { always: true });
}
