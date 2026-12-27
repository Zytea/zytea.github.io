/* Sky: the solar system inside the band, every planet where it stands on the chosen day. */
import { PI, RAD as D, TAU, clamp, make, mod, place, wrap } from './draw.js';
import { planets } from './sky.js';

const HAN = { Mercury: '水星', Venus: '金星', Earth: '地球', Mars: '火星', Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星' };
const SIZE = { Mercury: 8, Venus: 14, Earth: 16, Mars: 11, Jupiter: 46, Saturn: 34, Uranus: 21, Neptune: 21 };
const far = au => .13 + .76 * Math.log(au / .33) / Math.log(31 / .33);                // in logarithmic steps, or the inner planets would be one dot

const SEATS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1], [0, 2], [0, -2]], HIGH = 14, BINS = 72;      // right of the planet, left, under, over, the corners, further under, further over; the best first
const over = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));       // how much of two boxes is the same ground
function spot(p, seat) { const [h, v] = SEATS[seat], gap = v ? p.out * .72 + 5 : p.out + 7; return [h ? h > 0 ? gap : -gap - p.w : -p.w / 2, h ? v * (p.r * .72 + 8) : Math.sign(v) * (p.r + 15 * Math.abs(v) - 5)]; }     // the left end and the middle of the name, seen from its planet
function boxOf(p, seat, more = 0) { const [x, y] = spot(p, seat); return [p.x + x - more, p.y + y - HIGH / 2, p.x + x + p.w + more, p.y + y + HIGH / 2]; }

const edge = new Float64Array(BINS), bin = (dx, dy) => mod(Math.round(Math.atan2(dy, dx) / TAU * BINS), BINS); let edgeOf = '';
function rim(at) { // how far it is from the middle to the metal, in every direction. It stays the same while only the date changes
  const key = [at.cx, at.cy, at.r, at(1, at.half), at(3, -at.half)].join(); if (key === edgeOf) return; edgeOf = key; edge.fill(1e9);
  for (let i = 0; i < BINS * 3; i++) for (const v of [-at.half, at.half]) { const q = at(i / BINS / 3 * TAU - PI, v), dx = q[0] - at.cx, dy = q[1] - at.cy, k = bin(dx, dy); edge[k] = Math.min(edge[k], Math.hypot(dx, dy)); }
}

/* Every planet, the far ones first, and a seat for its name where it covers no planet, not the Sun, no other name and not the metal.
   at: from space() in band.js    ms: the day    rot: how far the sky is turned    wide: how long each name is    L: the layout    was: the seats a moment ago, which a name keeps while it can */
export function standing(at, ms, rot, wide, L, was = {}) {
  const scale = clamp(at.r / 520, .42, 1.15), sun = at(0, 0, -1), hot = L.plateAt.sky.w / 2; rim(at);
  const bad = (x, y) => x < 3 || x > L.w - 3 ? 400 : y > L.h - L.navH - 4 || Math.hypot(x - at.cx, y - at.cy) > edge[bin(x - at.cx, y - at.cy)] - 3 ? 70 : 0;      // off the screen, on the metal or behind the menu
  const list = planets(ms).map(p => {
    const [x, y, deep, size] = at(wrap(Math.atan2(p.y, p.x) - rot), 0, far(p.r) - 1), r = SIZE[p.name] * scale * size / at.r, o = { name: p.name, x, y, deep, r, out: r * (p.name === 'Saturn' ? 2.1 : 1), w: wide[p.name], seat: was[p.name] ?? 0 };
    o.body = [x - o.out, y - r, x + o.out, y + r]; o.box = boxOf(o, o.seat); return o;
  }).sort((a, b) => a.deep - b.deep), solid = [...list.map(p => p.body), [sun[0] - hot, sun[1] - hot, sun[0] + hot, sun[1] + hot]];
  for (let round = 0, moved = true; moved && round < 5; round++) { moved = false; for (const p of list) { // each one looks for the best seat, until nobody has to move
    let best = p.seat, least = Infinity; for (let s = 0; s < SEATS.length; s++) {
      const b = boxOf(p, s, 3); let cost = s * .6 - (s === p.seat && p.name in was ? 6 : 0); for (const o of solid) if (o !== p.body) cost += over(b, o); for (const o of list) if (o !== p) cost += over(b, o.box);
      for (const x of [b[0], b[2]]) for (const y of [b[1], b[3]]) cost += bad(x, y); if (cost < least) { least = cost; best = s; }
    } if (best !== p.seat) { p.seat = best; p.box = boxOf(p, best); moved = true; }
  } } return list;
}

export function orrery(box, giant, earthPicture, colours) {
  const tags = {}, wide = {}, seats = {}, away = {}, earth = new Image(); earth.src = earthPicture; let seen = 0;                       // away: where each name is now, seen from its planet
  for (const [name, han] of Object.entries(HAN)) { const el = make('span'), b = make('b', '', han); b.lang = 'zh'; el.append(b, ' ' + name); box.append(el); tags[name] = el; }

  const rings = (c, x, y, r, behind) => { for (const [out, wide, colour] of [[2.02, .30, colours.ink], [1.52, .13, colours.grey]]) c.line(Array.from({ length: 33 }, (_, i) => { // half of the rings of Saturn
    const a = PI * (behind + i / 32), X = Math.cos(a) * r * out, Y = Math.sin(a) * r * out * .30, t = -23.44 * D; return [x + X * Math.cos(t) - Y * Math.sin(t), y + X * Math.sin(t) + Y * Math.cos(t)];
  }), r * wide, colour); };
  const ball = make('canvas'); { // the small planets: a ball that is lit from the right
    ball.width = ball.height = 64; const c = ball.getContext('2d'), g = c.createRadialGradient(56, 32, 0, 49.6, 32, 56); g.addColorStop(0, colours.paper); g.addColorStop(.38, '#b9bfc5'); g.addColorStop(.68, '#3a3d45'); g.addColorStop(1, colours.ink);
    c.fillStyle = g; c.beginPath(); c.arc(32, 32, 31.5, 0, TAU); c.fill();
  }

  return {
    lay() { for (const n in tags) wide[n] = tags[n].offsetWidth; },
    draw(back, front, at, alpha, F, rot, L) {
      const sun = at(0, 0, -1), now = performance.now(), k = F.calm || now - seen > 300 ? 1 : 1 - Math.exp(-F.dt * 12); seen = now;
      for (const [c, from] of [[back, PI / 2], [front, -PI / 2]]) { // the paths, first the far halves
        c.alpha = alpha; for (const p of planets(F.ms)) c.line(Array.from({ length: 91 }, (_, i) => at(from + PI * i / 90, 0, far(p.a) - 1)), p.name === 'Earth' ? 2 : 1, colours.ink);
      }
      for (const p of standing(at, F.ms, rot, wide, L, seats)) {
        const { name, x, y, r } = p, c = p.deep > 0 ? front : back, d = Math.hypot(sun[0] - x, sun[1] - y) || 1, dx = (sun[0] - x) / d, dy = (sun[1] - y) / d, picture = name === 'Earth' ? earth : r > 9 ? giant : null;
        c.alpha = alpha; if (name === 'Saturn') rings(c, x, y, r, 1);
        const turn = Math.atan2(dy, dx); picture?.naturalWidth ? c.round(picture, x, y, r, turn + PI * .75) : c.round(ball, x, y, r, turn);      // the lit side turns to the Sun
        if (name === 'Saturn') rings(c, x, y, r, 0); c.alpha = 1;
        const [sx, sy] = spot(p, seats[name] = p.seat), o = away[name] ||= [sx, sy]; o[0] += (sx - o[0]) * k; o[1] += (sy - o[1]) * k; place(tags[name], x + o[0], y + o[1] - 9);       // a name that has to make room glides
      }
    }
  };
}
