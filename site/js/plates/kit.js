/* The hand behind every live drawing on this site: thin lines in night blue, a little brass, light instead of flat
   colour. A drawing is one file in this folder, and any page or post can show it by its name:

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
import { TAU, clamp, fourStar } from '../draw.js';

export { PI, TAU, clamp, mix, mod, smooth } from '../draw.js';
export const INK = '#141a33',
  SOFT = '#55607a',
  FAINT = 'rgba(20,26,51,.26)',
  BRASS = '#a07c3c',
  RED = '#c8242b',
  BLUE = '#2b4fc6',
  STEEL = '#8ea2c0',
  PAPER = '#f7f9fc';
export const FACE = '"Zalando Sans Expanded", sans-serif', SONG = '"Noto Serif SC", "Zalando Sans Expanded", "Songti SC", serif';
// where the words in the corners of a drawing begin and end: in line with the caption below it. On a phone a drawing
// is a little wider than the text
export const sides = (w, small) => small ? [5, w - 8] : [0, w];

/* Gives a drawing a sheet of w by h px, with d real pixels in each. In a very large window it is enlarged with its
   letters, as the text beside it is. A very small one is a miniature: everything in it is smaller, and its letters,
   which nobody could read, are left out. least: enlarged at least so much. Says how large the sheet is for whoever
   draws on it */
export function sheet(c, w, h, d, least = 1) {
  const tiny = w < 260,
    zoom = tiny ? w / 420 : Math.max(least, clamp(w / 1000, 1, 1.35)),
    W = Math.round(w * d),
    H = Math.round(h * d);
  for (const name of ['fillText', 'strokeText']) if (tiny) c[name] = () => {}; else delete c[name];
  if (c.canvas.width !== W || c.canvas.height !== H) { c.canvas.width = W; c.canvas.height = H; }
  return { w: w / zoom, h: h / zoom, d: d * zoom, zoom };
}

export function kit(c) {
  const k = {
    c,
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
    // a ball with a light side. light: where the light comes from, as a direction
    globe(x, y, r, colour = STEEL, light = [-.6, -.7]) {
      const l = Math.hypot(...light) || 1,
        g = c.createRadialGradient(x + light[0] / l * r * .55, y + light[1] / l * r * .55, r * .05, x, y, r * 1.05);
      g.addColorStop(0, PAPER);
      g.addColorStop(.55, colour);
      g.addColorStop(1, '#3c4a72');
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fillStyle = g;
      c.fill();
    },
    glow(x, y, r, colour = '255,214,140', strength = .55) {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${colour},${strength})`);
      g.addColorStop(1, `rgba(${colour},0)`);
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    },
    // the star of this site: four points, h high on each side
    star(x, y, h, colour = INK) {
      c.beginPath();
      fourStar(c, x, y, h, h * .36);
      c.fillStyle = colour;
      c.fill();
    },
    // letters. han: Chinese characters. halo: keeps them readable on top of lines
    text(
      s,
      x,
      y,
      { size = 12.5, weight = 500, colour = INK, align = 'left', han = false, halo = true, turn = 0 } = {}
    ) {
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.font = han ? `600 ${size}px ${SONG}` : `${weight} ${size}px ${FACE}`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      if (halo) {
        c.lineWidth = size * .42;
        c.lineJoin = 'round';
        c.strokeStyle = 'rgba(247,249,252,.92)';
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
