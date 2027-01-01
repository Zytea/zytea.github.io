/* The hand behind the live drawings. Each of them wears the colours of the page it stands on: INK for lines and what is dark,
   LIGHT for what is light, HERS for one large area, RED for "here we are" and for what goes wrong. Lines weigh 2.4, 1.6 or 1, and an
   engraving is made of lines, never of mist. Letters are ink or soft grey, never red or blue. A drawing is one file in this folder, and any page or post can
   show it by its name:

     export default {
       ratio: 1.3,                      how wide the drawing is for its height
       label: 'What it shows, in words, for people who cannot see it',
       hint: 'Drag to turn the year',   what one can do with it, or ''
       start() { return {} },           whatever it has to remember
       draw(k, s, o) {}                 k: this kit, ready to draw    s: what start() returned
     }                                  o: { w, h, time, dt, drag: [x, y] moved since the last picture, pointer: [x,
                                        y] or null, tap: true once after a tap or a click,
                                             held: true while a hand holds the drawing, still, small, go(address):
                                             opens a page }

   Everything is measured in CSS pixels. When still is true nothing may move by itself; time stands still then, too.
   */
import { TAU, clamp, glint } from '../draw.js';

export { PI, TAU, clamp, mix, mod, smooth } from '../draw.js';
export let INK, SOFT, LIGHT, HERS, DEEP, RED,
  AIR,                                                      // the page behind a drawing, for the halo of a word
  PAGE;                                                     // words that stand beside a drawing, on the page itself
const rgb = hex => { const n = parseInt(hex.replace(/^#(.)(.)(.)$/, '#$1$1$2$2$3$3').slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
let dark, bright, warn;
export const ink = a => `rgba(${dark},${a})`, white = a => `rgba(${bright},${a})`, red = a => `rgba(${warn},${a})`;
// ink as strong as a on a ground that covers what is behind it. Lines in this colour can cross without getting darker there
export const inked = (a, ground) => { const [p, q] = [dark, rgb(ground)].map(v => v.split(',')); return `rgb(${p.map((v, i) => Math.round(v * a + q[i] * (1 - a)))})`; };
/* Puts on the colours of a page. They count until the next dress(): a drawing is painted in one go, so whoever paints puts them on
   just before (plates.js). look: { ink, soft, light, hers, deep, red, air, page }, each as #rrggbb */
const PLAIN = { ink: '#1a2230', soft: '#4c5568', light: '#ffffff', hers: '#c3cbd8', deep: '#b8371c', red: '#e8402a', air: '#eff1f4', page: '' };
export function dress(look) {
  const l = { ...PLAIN, ...look };
  [INK, SOFT, LIGHT, HERS, DEEP, RED] = [l.ink, l.soft, l.light, l.hers, l.deep, l.red];
  [dark, bright, warn] = [INK, LIGHT, RED].map(rgb);
  AIR = `rgba(${rgb(l.air)},.92)`;
  PAGE = l.page || l.ink;
}
dress();
// what a page says about its colours (see base.css, .live)
export const lookOf = box => {
  const s = getComputedStyle(box);
  return Object.fromEntries(Object.keys(PLAIN).map(k => [k, s.getPropertyValue(`--p-${k}`).trim()]).filter(([, v]) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)));
};
// FACE for what stands large, READ for all that is read, SONG for Chinese. font: one of them as a canvas wants it
export const FACE = '"Mona Sans", sans-serif',
  READ = '"Mona Sans", "Noto Sans SC", sans-serif',
  SONG = '"Noto Sans SC", "Mona Sans", "Microsoft YaHei", sans-serif';
export const font = (size, weight = 500, face = READ) =>
  `${face === SONG ? 500 : weight} ${face === FACE ? '' : ''}${size}px ${face}`;
const HAN = /[\u3400-\u9fff]/;
// a canvas does not ask for its letters early enough on its own
for (const face of [FACE, READ]) globalThis.document?.fonts?.load(font(16, 500, face));
// where the words in the corners of a drawing begin and end: in line with the caption below it. On a phone a drawing
// is a little wider than the text
export const sides = (w, small) => small ? [5, w - 8] : [0, w];

/* Gives a drawing a sheet of w by h px, with d real pixels in each. In a very large window it is enlarged with its
   letters, as the text beside it is. A very small one is a miniature: everything in it is smaller, and its letters,
   which nobody could read, are left out. least: enlarged at least so much. Says how large the sheet is for whoever
   draws on it */
export function sheet(c, w, h, d, least = 1) {
  const tiny = w < 236,
    zoom = tiny ? w / 420 : Math.max(least, clamp(w / 1000, 1, 1.35)),
    W = Math.round(w * d),
    H = Math.round(h * d);
  for (const name of ['fillText', 'strokeText']) if (tiny) c[name] = () => {}; else delete c[name];
  if (c.canvas.width !== W || c.canvas.height !== H) { c.canvas.width = W; c.canvas.height = H; }
  return { w: w / zoom, h: h / zoom, d: d * zoom, zoom };
}

/* Hundreds of curves in one path take a small graphics chip a tenth of a second, the same curves as straight pieces nearly nothing. So where a
   drawing has many, they are made of these two, which add to a path that has begun. bow: a part of a circle. bend: a curve with two handles.
   Hundreds of long lines are quickest as a path each, but where they are thick and lie side by side, they need one path for all: otherwise the
   ground shines through between them */
export function bow(path, x, y, r, from, to) {
  const n = Math.max(1, Math.ceil(Math.abs(to - from) * Math.sqrt(r) * 1.2));
  for (let i = 0; i <= n; i++) { const a = from + (to - from) * i / n; path.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
}
export function bend(path, [a, b, d, e], n = 20) {
  path.moveTo(a[0], a[1]);
  for (let i = 1; i <= n; i++) {
    const v = i / n, u = 1 - v, [p, q, r, s] = [u * u * u, 3 * u * u * v, 3 * u * v * v, v * v * v];
    path.lineTo(p * a[0] + q * b[0] + r * d[0] + s * e[0], p * a[1] + q * b[1] + r * d[1] + s * e[1]);
  }
}

export function kit(c) {
  const k = {
    c,
    // true in a miniature, which has no words: then the small marks beside the words are left out too
    get mute() { return Object.hasOwn(c, 'fillText'); },
    path(P, closed) {
      c.beginPath();
      P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
      if (closed) c.closePath();
      return k;
    },
    // a line through points. dash: [on, off]
    line(P, width = 1.2, colour = INK, dash) {
      k.path(P);
      c.setLineDash(dash || []);
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.lineJoin = c.lineCap = 'round';
      c.stroke();
      c.setLineDash([]);
    },
    // a line that is as wide as `from` at its start and `to` at its end
    taper(P, from = 3, to = .4, colour = INK) {
      const left = [], right = [];
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)],
          b = P[Math.min(P.length - 1, i + 1)],
          l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
          w = (from + (to - from) * i / (P.length - 1)) / 2,
          nx = -(b[1] - a[1]) / l * w,
          ny = (b[0] - a[0]) / l * w;
        left.push([p[0] + nx, p[1] + ny]);
        right.unshift([p[0] - nx, p[1] - ny]);
      });
      k.path([...left, ...right], true);
      c.fillStyle = colour;
      c.fill();
    },
    // a circle, or a circle seen from the side: flat 1 is a full circle, 0 a line. turn: how it leans. from, to: only
    // a part of it
    ring(x, y, r, { flat = 1, turn = 0, width = 1.2, colour = INK, from = 0, to = TAU, dash } = {}) {
      c.beginPath();
      c.ellipse(x, y, Math.max(r, 0), Math.max(r * Math.abs(flat), 0), turn, from, to);
      c.setLineDash(dash || []);
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.lineCap = 'round';
      c.stroke();
      c.setLineDash([]);
    },
    dot(x, y, r, colour = INK) {
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fillStyle = colour;
      c.fill();
    },
    // a flat disc with an edge
    disc(x, y, r, fill = LIGHT, width = 1.6, colour = INK) {
      c.beginPath();
      c.arc(x, y, Math.max(r, 0), 0, TAU);
      c.fillStyle = fill;
      c.fill();
      if (!width) return;
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.stroke();
    },
    // a ball in the light of the Sun: one half white, one half black. light: where the light comes from
    globe(x, y, r, colour = LIGHT, light = [-.6, -.7], width = 1.3) {
      const a = Math.atan2(light[1], light[0]);
      k.disc(x, y, r, colour === RED ? RED : LIGHT, 0);
      c.beginPath();
      c.arc(x, y, r, a + TAU / 4, a - TAU / 4);
      c.fillStyle = INK;
      c.fill();
      k.ring(x, y, r, { width });
    },
    // the Sun: white, a dot in the middle, and rays. turn: how far the rays have turned
    sun(x, y, r, { turn = 0, rays = 16, long = 1 } = {}) {
      c.beginPath();
      for (let i = 0; i < rays; i++) {
        const a = turn + i * TAU / rays, l = r * (1 + (i % 2 ? .62 : 1.05) * long), b = r * .16;
        c.moveTo(x + r * Math.cos(a) - b * Math.sin(a), y + r * Math.sin(a) + b * Math.cos(a));
        c.lineTo(x + l * Math.cos(a), y + l * Math.sin(a));
        c.lineTo(x + r * Math.cos(a) + b * Math.sin(a), y + r * Math.sin(a) - b * Math.cos(a));
      }
      c.fillStyle = INK;
      c.fill();
      k.disc(x, y, r, LIGHT, Math.max(1.3, r * .24));
      k.dot(x, y, r * .24);
    },
    // here we are: a light in a colour of its own
    us(x, y, r = 9) {
      c.beginPath();
      glint(c, x, y, r * 2.5, .17);
      c.lineWidth = Math.max(2.4, r * .34);
      c.lineJoin = 'round';
      c.strokeStyle = LIGHT;
      c.stroke();
      c.fillStyle = RED;
      c.fill();
    },
    // a divided rim between the circles r and R: n black fields and n white ones. flat: seen from the side
    zebra(x, y, r, R, n, { flat = 1, turn = 0, width = 1.2 } = {}) {
      c.beginPath();
      c.ellipse(x, y, R, R * flat, 0, 0, TAU);
      c.ellipse(x, y, r, r * flat, 0, TAU, 0, true);
      c.fillStyle = LIGHT;
      c.fill();
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = turn + i / n * TAU, b = a + TAU / n / 2;
        c.moveTo(x + R * Math.cos(a), y + R * flat * Math.sin(a));
        c.ellipse(x, y, R, R * flat, 0, a, b);
        c.ellipse(x, y, r, r * flat, 0, b, a, true);
        c.closePath();
      }
      c.fillStyle = INK;
      c.fill();
      if (width) for (const q of [r, R]) k.ring(x, y, q, { flat, width });
    },

    // the light of this site: eight points, h high on each side
    star(x, y, h, colour = INK) {
      c.beginPath();
      glint(c, x, y, h * 1.12);
      c.fillStyle = colour;
      c.fill();
    },
    // letters. han: Chinese characters. face: FACE for a title. halo: the colour of what lies behind them, which
    // keeps them readable on top of lines; true is the colour of the page, false none
    text(
      s,
      x,
      y,
      { size = 13, weight = 500, colour = INK, align = 'left', han = false, halo = true, turn = 0, face = READ } = {}
    ) {
      c.save();
      c.translate(x, y);
      if (turn) c.rotate(turn);
      c.textBaseline = 'middle';
      // words in both alphabets are set in two hands: there is only one weight of the Chinese letters
      if (!han && HAN.test(s) && /[ -~]/.test(s)) {
        const parts = s.split(/([\u3400-\u9fff]+)/).filter(Boolean), hand = t => font(size, weight, HAN.test(t) ? SONG : face);
        const long = parts.map(t => (c.font = hand(t), c.measureText(t).width)), all = long.reduce((a, b) => a + b, 0);
        let at = align === 'right' ? -all : align === 'center' ? -all / 2 : 0;
        c.textAlign = 'left';
        parts.forEach((t, i) => {
          c.font = hand(t);
          if (halo && !k.mute && / $/.test(t)) {          // the space between the two hands belongs to the halo too
            const space = c.measureText(' ').width;
            c.fillStyle = halo === true ? AIR : halo;
            c.fillRect(at + long[i] - space - 2, -size * .42, space + 4, size * .84);
          }
          if (halo) {
            c.lineWidth = size * .36;
            c.lineJoin = 'round';
            c.strokeStyle = halo === true ? AIR : halo;
            c.strokeText(t, at, 0);
          }
          c.fillStyle = colour;
          c.fillText(t, at, 0);
          at += long[i];
        });
        c.restore();
        return;
      }
      c.font = font(size, weight, han ? SONG : face);
      c.textAlign = align;
      if (halo) {
        c.lineWidth = size * .36;
        c.lineJoin = 'round';
        c.strokeStyle = halo === true ? AIR : halo;
        c.strokeText(s, 0, 0);
      }
      c.fillStyle = colour;
      c.fillText(s, 0, 0);
      c.restore();
    },
    arrow(a, b, width = 1.2, colour = INK) {
      const d = Math.atan2(b[1] - a[1], b[0] - a[0]), h = 5 + width * 2;
      k.line([a, b], width, colour);
      k.path(
        [
          [b[0], b[1]],
          [b[0] - h * Math.cos(d - .36), b[1] - h * Math.sin(d - .36)],
          [b[0] - h * Math.cos(d + .36), b[1] - h * Math.sin(d + .36)]
        ],
        true
      );
      c.fillStyle = colour;
      c.fill();
    },
    // points on a circle in space, seen from a place inc above its plane. Returns [x, y, depth]: depth above 0 is on
    // this side
    tilt(x, y, r, a, inc, roll = 0) {
      const X = Math.sin(a), Z = Math.cos(a), Y = -Z * Math.sin(inc), cr = Math.cos(roll), sr = Math.sin(roll);
      return [x + (X * cr - Y * sr) * r, y - (X * sr + Y * cr) * r, Z * Math.cos(inc)];
    }
  };
  return k;
}
