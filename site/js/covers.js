/* Covers, drawn here and nowhere stored. A post names one in its first lines (cover: grooves) or brings a picture of its own.
   Without either it gets the sky of its day: the planets, the Moon, the constellation the Sun stood in, or the stars round the pole.

   To add one, add a function to COVERS. It gets the canvas context c, the size w and h, the day of the post (ms) and chance(), 0 to 1. */
import { PI, RAD, TAU, chance, colours, density, fit, fourStar, line, mod, seedOf } from './draw.js';
import { bodies, constellations, house, planets, zodiac } from './sky.js';

export function paintCover(canvas) {
  const w = canvas.clientWidth, h = canvas.clientHeight, key = [w, h, density(), document.fonts.status].join(); if (!w || !h || canvas.painted === key) return; canvas.painted = key;
  const { cover, date, title = '' } = canvas.dataset, seed = seedOf(title), day = date ? Date.parse(date + 'T04:00Z') : Date.now();
  (COVERS[cover] || COVERS[SKIES[seed % SKIES.length]])(fit(canvas, w, h), w, h, day, chance(seed));
}
const SKIES = ['planets', 'moon', 'zodiac', 'pole'];

// Some covers take a moment, so on the stage they stand in line until nothing moves. paintNext() paints one of them
const waiting = new Set();
export const paintLater = canvas => { waiting.add(canvas); };
export function paintNext() { for (const c of waiting) { waiting.delete(c); paintCover(c); break; } }

const COVERS = {
  // ---------- the sky of the day
  planets(c, w, h, day, random) { // the solar system from above, every planet where it stood
    const { ink, paper, red, blue } = colours(), list = planets(day), night = random() < .5, x = w * (random() < .5 ? .27 : .74), y = h * .56, R = Math.hypot(w, h) * .80, far = au => R * (.12 + .88 * Math.log(au / .33) / Math.log(31 / .33));
    ground(c, w, h, night ? blue : paper); c.strokeStyle = night ? paper : ink;
    for (const p of list) { c.lineWidth = p.name === 'Earth' ? 2.4 : 1; ring(c, x, y, far(p.a)); c.stroke(); }
    disc(c, x, y, R * .062, night ? paper : red);
    const size = { Mercury: .018, Venus: .03, Earth: .034, Mars: .024, Jupiter: .115, Saturn: .078, Uranus: .05, Neptune: .05 };
    for (const p of list) {
      const a = -Math.atan2(p.y, p.x), r = R * size[p.name], X = x + Math.cos(a) * far(p.r), Y = y + Math.sin(a) * far(p.r); if (X < -r * 3 || X > w + r * 3 || Y < -r * 3 || Y > h + r * 3) continue;
      if (r > R * .04) photo(c, X - r, Y - r, r * 2, r * 2, ball(r, x - X, y - Y, r * 1.2), .3); else disc(c, X, Y, r, p.name === 'Earth' ? (night ? red : blue) : p.name === 'Mars' && !night ? red : night ? paper : ink);
      if (p.name === 'Saturn') { c.strokeStyle = night ? paper : ink; c.lineWidth = r * .16; c.beginPath(); c.ellipse(X, Y, r * 1.8, r * .5, -23.44 * RAD, 0, TAU); c.stroke(); c.strokeStyle = night ? paper : ink; }
    }
    c.fillStyle = night ? red : ink; c.fillRect(0, h * .9, w * (random() * .2 + .16), Math.max(3, h * .035));
  },
  moon(c, w, h, day, random) { // the Moon as it hung there that night
    const { ink, paper, red, blue } = colours(), { phase } = bodies(day), g = [ink, blue, red][Math.floor(random() * 3)], R = Math.min(w * .62, h * .66), x = w * (random() < .5 ? .40 : .62), y = h * .55;
    ground(c, w, h, g); const p = phase * RAD; photo(c, x - R, y - R, R * 2, R * 2, ball(R, Math.sin(p) * .92, -Math.sin(p) * .39, -Math.cos(p), .01), .34);
    c.strokeStyle = paper; c.lineWidth = Math.max(1, h * .006); ring(c, x, y, R * 1.12); c.stroke(); c.lineWidth *= 2.6; c.beginPath(); c.arc(x, y, R * 1.12, -PI / 2, -PI / 2 + phase * RAD); c.stroke();
    c.fillStyle = g === red ? ink : red; c.beginPath(); fourStar(c, x + Math.cos(-PI / 2 + phase * RAD) * R * 1.12, y + Math.sin(-PI / 2 + phase * RAD) * R * 1.12, h * .10, h * .034); c.fill();
  },
  zodiac(c, w, h, day, random) { // the constellation the Sun stood in, as large as it goes
    const { ink, paper, red, blue } = colours(), sun = bodies(day)[0], name = house(sun.lon), k = zodiac.find(z => z.name === name) || constellations.find(z => z.name === name), light = random() < .4;
    ground(c, w, h, light ? paper : ink); const mid = k.stars.reduce((s, q) => s + mod(q.lon - k.stars[0].lon + PI, TAU) - PI, 0) / k.stars.length + k.stars[0].lon, xs = k.stars.map(s => -(mod(s.lon - mid + PI, TAU) - PI)), ys = k.stars.map(s => -s.lat);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], s = Math.min(w * .80 / (x1 - x0), h * .72 / Math.max(.05, y1 - y0)), P = i => [w / 2 + (xs[i] - (x0 + x1) / 2) * s, h * .52 + (ys[i] - (y0 + y1) / 2) * s];
    c.strokeStyle = light ? red : blue; c.lineWidth = Math.max(5, h * .05); c.beginPath(); const way = h * .52 - (y0 + y1) / 2 * s; c.moveTo(0, way + w * .06); c.lineTo(w, way - w * .06); c.stroke();           // the path of the Sun
    c.strokeStyle = c.fillStyle = light ? ink : paper; c.lineWidth = Math.max(1.4, h * .01); c.beginPath(); for (const [i, j] of k.lines) line(c, [P(i), P(j)]); c.stroke();
    k.stars.forEach((q, i) => { const [x, y] = P(i); c.beginPath(); if (q.mag < 2.6) { const H = h * (.15 - q.mag * .028); fourStar(c, x, y, H, H * .32); } else c.arc(x, y, Math.max(2, h * (.026 - q.mag * .004)), 0, TAU); c.fill(); });
  },
  pole(c, w, h, day) { // the stars round the pole, turned the way they stood at midnight
    const { ink, paper, blue } = colours(), x = w * .34, y = h * .56, k = Math.max(w, h) * .92 / 90, turn = bodies(day)[0].lon;
    ground(c, w, h, blue); c.strokeStyle = 'rgba(245,247,248,.5)'; c.lineWidth = 1; for (let r = 15; r < 110; r += 15) { ring(c, x, y, r * k); c.stroke(); }
    c.beginPath(); for (let a = 0; a < 24; a++) { const [s, t] = [Math.sin(a * TAU / 24) * k, Math.cos(a * TAU / 24) * k]; line(c, [[x + t * 15, y + s * 15], [x + t * 130, y + s * 130]]); } c.stroke();
    const P = s => { const q = (90 - s.dec / RAD) * k, a = turn - s.ra + PI / 2; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; };
    c.strokeStyle = c.fillStyle = paper; c.lineWidth = 1.5;
    for (const o of constellations) {
      c.beginPath(); for (const [i, j] of o.lines) { const p = P(o.stars[i]), q = P(o.stars[j]); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < w) line(c, [p, q]); } c.stroke();
      c.beginPath(); for (const s of o.stars) { const [X, Y] = P(s); if (s.mag < 1.4) fourStar(c, X, Y, 13, 5); else { const r = Math.max(1.2, 4 - s.mag * .8); c.moveTo(X + r, Y); c.arc(X, Y, r, 0, TAU); } } c.fill();
    }
    c.fillStyle = ink; c.beginPath(); fourStar(c, x, y, h * .20, h * .072); c.fill();
  },

  // ---------- for a subject
  solids(c, w, h) { // polygons nested in circles, the way Kepler had the planets
    const { ink, paper, red } = colours(), x = w * .5, y = h * .54; let R = Math.min(w, h) * .62; ground(c, w, h, ink); c.strokeStyle = c.fillStyle = paper;
    [6, 3, 5, 4, 8].forEach((n, i) => {
      const P = [...Array(n + 1).keys()].map(k => { const a = -PI / 2 + k * TAU / n + i * .41; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; });
      c.lineWidth = i ? 1.2 : 2.4; ring(c, x, y, R); c.stroke(); c.beginPath(); line(c, P); c.stroke(); for (const [X, Y] of P) disc(c, X, Y, 2.2, paper); R *= Math.cos(PI / n);
    });
    disc(c, x, y, Math.max(9, R * .8), red);
  },
  grooves(c, w, h) { // a record
    const { ink, paper, red, blue, grey } = colours(), x = w * .74, y = h * .40, R = Math.max(w * .66, h * .86); ground(c, w, h, grey); disc(c, x, y, R, ink);
    const shine = c.createConicGradient(.5, x, y); [0, .75, 0, 0, .75, 0, 0].forEach((v, i) => shine.addColorStop([0, .08, .16, .5, .58, .66, 1][i], `rgba(245,247,248,${v})`)); disc(c, x, y, R, shine);
    c.strokeStyle = 'rgba(19,20,24,.92)'; for (let r = R * .34, i = 0; r < R; r += 2.6, i++) { c.lineWidth = i % 9 ? 1.3 : 2.6; ring(c, x, y, r); c.stroke(); }
    disc(c, x, y, R * .31, blue); disc(c, x, y, R * .035, paper); c.fillStyle = red; c.fillRect(w * .07, h * .80, w * .30, h * .045);
  },
  letter(c, w, h) { // one letter, too close
    const { ink, paper, red } = colours(), size = Math.max(h * 2.05, w * 1.92); ground(c, w, h, paper); c.fillStyle = red; c.fillRect(0, 0, w * .30, h);
    c.fillStyle = ink; c.font = `700 ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`; c.fillText('a', w * .02 - size * .078, h + size * .06);
  },
  corridor(c, w, h) { // the lights are on and nobody is there, or almost
    const { ink, red } = colours(), vx = w * .64, vy = h * .46, across = x => Math.abs(x - vx) / (x > vx ? w - vx : vx), down = y => Math.abs(y - vy) / (y > vy ? h - vy : vy);
    photo(c, 0, 0, w, h, (x, y) => {
      const u = Math.max(across(x), down(y)), deep = 1 / Math.max(.06, u); if (deep > 13) return 1;
      const wall = across(x) >= u - 1e-6, up = y < vy, bay = deep * 1.6 % 1; if (!wall && up && Math.abs((x - vx) / Math.max(.02, u) / w) < .16) return 1;      // the lamps
      const v = (wall ? x > vx ? .84 : .62 : up ? .97 : .44) - (wall && bay < .10 ? .38 : 0) - (!wall && !up && bay < .05 ? .2 : 0); return v + (1 - v) * Math.min(1, deep / 15);
    }, .16);
    const X = vx - w * .015, Y = vy + h * .035, s = h * .11; c.fillStyle = ink; c.fillRect(X, Y - s * .2, s * .20, s * .95); disc(c, X + s * .10, Y - s * .36, s * .125, ink);
    c.fillStyle = red; c.beginPath(); line(c, [[0, h * .985], [vx - w * .05, vy + h * .16], [vx - w * .035, vy + h * .16], [w * .10, h], [0, h]]); c.fill();
  },
  ravine(c, w, h) { // one drop, and how deep it goes
    const { blue } = colours(), rough = (y, s) => { let v = 0; for (let i = 0; i < 6; i++) v += Math.sin(y / h * PI * 1.9 ** i * 2.1 + i * 2.3 * s) * .56 ** i; return v; };
    photo(c, 0, 0, w, h, (x, y) => {
      const a = w * (.30 + .045 * rough(y, 1)) - y * .05, b = w * (.70 + .05 * rough(y, 2)) + y * .07; if (x > a && x < b) return 1.2 - y / h * .28;
      return Math.max(.02, (.34 + .17 * rough(y * 1.7 + x * 1.1, x < a ? 3 : 4)) * Math.exp(-(x < a ? a - x : x - b) / (w * .17)));
    }, .30);
    disc(c, w * .505, h * .40, w * .021, blue); c.strokeStyle = blue; c.lineWidth = 1.2; c.beginPath(); line(c, [[w * .505, 0], [w * .505, h * .37]]); c.stroke();
  }
};
export const coverNames = Object.keys(COVERS);

function ground(c, w, h, colour) { c.fillStyle = colour; c.fillRect(0, 0, w, h); }
function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); }
function disc(c, x, y, r, colour) { ring(c, x, y, r); c.fillStyle = colour; c.fill(); }

// A photograph that was never taken. shade(x, y) says how bright a spot is, 0 to 1 (below 0: nothing there); the grain does the rest
function photo(c, x0, y0, w, h, shade, grain) {
  const d = density(), W = Math.max(1, Math.round(w * d)), H = Math.max(1, Math.round(h * d)), film = new OffscreenCanvas(W, H), g = film.getContext('2d'), image = g.createImageData(W, H), px = image.data, random = chance(W * 31 + H);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
    let v = shade(x / d, y / d); if (v < 0) continue;
    v += (random() + random() - 1) * grain * (.35 + Math.sqrt(Math.max(0, v * (1 - v))) * 1.4); v = v < 0 ? 0 : v > 1 ? 1 : v;
    px[i] = 19 + v * 228; px[i + 1] = 20 + v * 228; px[i + 2] = 25 + v * 224; px[i + 3] = 255;
  }
  g.putImageData(image, 0, 0); c.drawImage(film, x0, y0, w, h);
}
// how a ball of radius R is lit from a direction
function ball(R, lx, ly, lz, dark = .015) {
  const n = Math.hypot(lx, ly, lz); lx /= n; ly /= n; lz /= n;
  return (x, y) => { const X = (x - R) / R, Y = (y - R) / R, q = X * X + Y * Y; return q > 1 ? -1 : Math.max(0, X * lx + Y * ly + Math.sqrt(1 - q) * lz) ** .8 * .98 + dark; };
}
