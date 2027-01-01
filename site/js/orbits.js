/* Where everything lies on the page Signal, and in which light. The builder and the browser both use this file.

   The five orbits are circles round her on one plane, seen from the front and from above, in units of the frame on which her
   painting lies, 1600 by 860. An orbit has sixteen places, and time goes round from the right of her head, past her feet, to the
   left of her head. Behind her is a gap, where a pattern ends and begins again.
     place(r, at, up)   where something is on the window: { x, y, s }. r: how far out, at: 0 to 16, up: how high above the
                        plane, s: how large things are there
     under(x, y)        the other way round, for a finger: [how far out, at]
     oval(r)            a whole orbit as an ellipse, and round(oval, point) which of its angles leads to a point

   The ring of the zodiac on the last scene is a band that stands upright. Whoever stands in its middle sees one half in front, but
   we are outside, below it: its near half goes over our heads, and behind it one looks into the far one. The engraving
   (site/img/zodiac.avif) was bent in the same way, with the same four numbers.
     ring(turn, up)     where a place on it is, from its middle: { x, y, s, front }. turn: degrees from the first point of
                        Aries, up: from -1, its lower edge, to 1, its upper one */
import { RAD, mod } from './draw.js';

export const MID = [802, 452], FAR = [770, 664, 558, 452, 346], STEPS = 16,
  LIFT = 9;                                                          // how much higher the next note lies (signal.css knows it, too)
const GAP = 24, WAY = (360 - 2 * GAP) / (STEPS - 1), EYE = 5460, C = Math.cos(69 * RAD), N = Math.sin(69 * RAD);

const angle = at => at <= STEPS - 1 ? GAP + at * WAY : 360 - GAP + (at - STEPS + 1) * 2 * GAP;
export function place(r, at, up = 0) {
  const a = angle(at) * RAD, x = r * Math.sin(a), y = -r * Math.cos(a), s = EYE / (EYE - y * N - up * C);
  return { x: MID[0] + x * s, y: MID[1] + (y * C - up * N) * s, s };
}
export function under(x, y) {
  const v = y - MID[1], far = v * EYE / (C * EYE + v * N), s = EYE / (EYE - far * N), side = (x - MID[0]) / s;
  return [Math.hypot(side, far), Math.max(0, Math.min(STEPS - 1, (mod(Math.atan2(side, -far) / RAD, 360) - GAP) / WAY))];
}
export function oval(r) {
  const e = r * N / EYE, up = -r * C / (1 + e), down = r * C / (1 - e);
  return { cx: MID[0], cy: MID[1] + (up + down) / 2, rx: r / Math.sqrt(1 - e * e), ry: (down - up) / 2 };
}
export const round = (o, p) => Math.atan2((p.y - o.cy) / o.ry, (p.x - o.cx) / o.rx);

const FROM = 2.6, BELOW = 19 * RAD, LARGE = 1760, TALL = .15;
export const FRAME = [-740, -420, 1480, 624],                        // what the engraving fills: from the middle to the left and up, wide, high
  EDGE = Math.acos(1 / (FROM * Math.cos(BELOW))) / RAD;              // how far round on each side the band turns its back on us
export function ring(turn, up = 0) {
  const a = (270 - turn) * RAD, x = Math.sin(a), y = up * TALL / 2, z = Math.cos(a),
    s = LARGE / (FROM - z * Math.cos(BELOW) + y * Math.sin(BELOW));
  return { x: x * s, y: -(y * Math.cos(BELOW) + z * Math.sin(BELOW)) * s, s: s / LARGE * FROM, front: Math.abs(mod(270 - turn + 180, 360) - 180) < EDGE };
}

/* The light on the stage and on the table. Every tune has a grey of its own, four quiet lamps, and one that is loud: the kick. The page
   wears it:
     ground   what the night behind her turns to       tint   what the silver of the clock turns to
     low      the lighter sky under the table
     tracks   Kick, Snare, Hat, Bass, Arp: lit         deep   the same five, not lit
   dress(name) gives them to the page: --ground, --tint, --low, --c0 to --c4, --d0 to --d4, and --t0 to --t4 for words in these colours */
export const LIGHTS = {
  'Trance': {
    ground: '#212833', tint: '#cdd4de', low: '#465266',
    tracks: ['#eef669', '#a9bcd2', '#ffffff', '#d3b9b4', '#f1e5ce'], deep: ['#54584a', '#46536a', '#566072', '#5a5157', '#5b5a5a']
  },
  'Techno': {
    ground: '#2a2428', tint: '#dbd2d1', low: '#564a50',
    tracks: ['#ff6a48', '#b9adb6', '#ffffff', '#cfa995', '#f0dfc6'], deep: ['#6b423b', '#5a5059', '#655b61', '#64544e', '#62565a']
  },
  'Drum and bass': {
    ground: '#1f2a2b', tint: '#cfdad5', low: '#435553',
    tracks: ['#b2ec62', '#a6c0ba', '#ffffff', '#9fb6ca', '#eee6cd'], deep: ['#4a5c43', '#475f5a', '#546867', '#465a68', '#53645f']
  },
  'ZYTEA': {
    ground: '#2b3441', tint: '#d2dae4', low: '#526074',
    tracks: ['#ff6a48', '#dcc7bd', '#ffffff', '#9ab6d4', '#f2e3c6'], deep: ['#70463f', '#635a5e', '#5f6c80', '#4a5f79', '#646571']
  },
  'Tonight': {
    ground: '#272632', tint: '#d9d5df', low: '#4e4c60',
    tracks: ['#ffd070', '#bdb6cd', '#ffffff', '#d8b9a4', '#f2e6d0'], deep: ['#63583f', '#565268', '#605e72', '#61545a', '#5d596c']
  },
  'Yours': {
    ground: '#25303a', tint: '#cfd9e0', low: '#4a5b69',
    tracks: ['#f7a1b5', '#a9c3d0', '#ffffff', '#c4b8d2', '#f0e6cf'], deep: ['#68505c', '#475e6d', '#576a78', '#5d5a53', '#526674']
  }
};
// a word takes on as much white as it needs to be read on the sky of the table: 4.5 to 1
const light = c => c.reduce((s, v, i) => s + [.2126, .7152, .0722][i] * (v > 10 ? ((v / 255 + .055) / 1.055) ** 2.4 : v / 3295), .05);
function word(colour, sky) {
  const [ink, back] = [colour, sky].map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
  let c = ink;
  for (let white = 0; white < 1 && light(c) < 4.5 * light(back); white += .02) c = ink.map(v => Math.round(v + (255 - v) * white));
  return `rgb(${c.join(' ')})`;
}
export const dress = name => {
  const { tracks, deep, ...l } = LIGHTS[name], all = (v, list) => Object.fromEntries(list.map((c, k) => [v + k, c]));
  return { ...l, ...all('c', tracks), ...all('d', deep), ...all('t', tracks.map(c => word(c, l.low))) };
};
