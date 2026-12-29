/* Five solids between six planets: the world of Kepler's Mysterium cosmographicum (1596), drawn as the silver cup
   that he asked the Duke of Württemberg for. Exact parallel projection. Every planet has a halved ball ("in Halb
   abgetheilte Kugeln", his letter of 17 February 1596), as thick as the difference between its smallest and its
   largest distance from the Sun. Between two balls stands one of the five regular solids: its corners touch the outer
   ball from within, the middles of its faces touch the inner ball from without. The Earth is the measure; all other
   distances follow from the solids alone. The rulers at the side compare them with the measured ones: the more a red
   line slants, the greater the error. The stones for the planets are those of the letter. The foot is free invention.

   The orbits and the places of the planets: JPL, "Approximate Positions of the Planets", table 1, good from 1800 to
   2050: ssd.jpl.nasa.gov/planets/approx_pos.html It begins with today and lets DAYS pass in a second. LAP: seconds
   for the journey to the centre and back. WIDE: the more over 2, the longer it rests at both ends. SPIN: seconds for
   one turn. HIGH: from how high we look at first. */
import { INK, SOFT, BRASS, RED, PAPER, PI, TAU, FACE, clamp, sides } from './kit.js';

const RAD = PI / 180,
  DAYS = 10,
  LAP = 72,
  WIDE = 2.45,
  SPIN = 90,
  HIGH = 24 * RAD,
  WORD = '#7c5d27',
  DEEP = '#30468a';
const part = (v, from, to) => clamp((v - from) / (to - from), 0, 1), root = v => Math.sqrt(Math.max(0, v));

// stone: light, depth, corners (0: round). a: distance from the Sun, e: how far from a circle, L: place at noon on 1
// January 2000, turn: degrees in a century, w: where it is nearest to the Sun
const PLANETS = [
  {
    name: 'Mercury',
    han: '水星',
    stone: ['#ffffff', '#a9bbd6', 6],
    a: .38709927,
    e: .20563593,
    L: 252.2503235,
    turn: 149472.67411175,
    w: 77.45779628
  },
  {
    name: 'Venus',
    han: '金星',
    stone: ['#fff0b8', '#d08f1f', 0],
    a: .72333566,
    e: .00677672,
    L: 181.9790995,
    turn: 58517.81538729,
    w: 131.60246718
  },
  {
    name: 'Earth',
    han: '地球',
    stone: ['#d2f4ee', '#2b9aa0', 0],
    a: 1.00000261,
    e: .01671123,
    L: 100.46457166,
    turn: 35999.37244981,
    w: 102.93768193
  },
  {
    name: 'Mars',
    han: '火星',
    stone: ['#ffb3a6', '#b0122a', 8],
    a: 1.52371034,
    e: .0933941,
    L: -4.55343205,
    turn: 19140.30268499,
    w: -23.94362959
  },
  {
    name: 'Jupiter',
    han: '木星',
    stone: ['#ffd9ae', '#cc5a1c', 8],
    a: 5.202887,
    e: .04838624,
    L: 34.39644051,
    turn: 3034.74612775,
    w: 14.72847983
  },
  {
    name: 'Saturn',
    han: '土星',
    stone: ['#ffffff', '#b4c6e4', 8],
    a: 9.53667594,
    e: .05386179,
    L: 49.95424423,
    turn: 1222.49362201,
    w: 92.59887831
  }
];

// the solids. Each is known by its corners, on a ball of radius 1, and by the directions in which its faces look
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
const crown = (n, z, from = 0) => Array.from(
  { length: n },
  (_, i) => {
    const r = root(1 - z * z), t = from + i / n * TAU;
    return [r * Math.cos(t), r * Math.sin(t), z];
  }
);
const CUBE = [-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => unit([x, y, z])))),
  OCTA = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const TETRA = [[0, 0, 1], ...crown(3, -1 / 3)],
  ICOSA = [[0, 0, 1], ...crown(5, root(.2)), ...crown(5, -root(.2), PI / 5), [0, 0, -1]];
const DODECA = ICOSA.flatMap((a, i) => ICOSA.flatMap((b, j) => ICOSA.flatMap((d, n) => i < j
  && j < n
  && Math.min(dot(a, b), dot(b, d), dot(a, d)) > .4
  ? [unit(a.map((v, m) => v + b[m] + d[m]))]
  : [])));

function solid(name, han, made, metal, corners, faces) {
  // inner: how far the faces are from the middle
  const inner = Math.max(...corners.map(v => dot(v, faces[0]))), on = (v, f) => dot(v, f) > inner - 1e-6;
  const edges = corners.flatMap((a, i) => corners.flatMap((b, j) => {
    const both = i < j ? faces.flatMap((f, n) => on(a, f) && on(b, f) ? n : []) : [];
    return both.length === 2 ? [[i, j, ...both]] : [];
  }));
  const panes = faces.map(f => {  // the corners of each face, one after the other
    const u = unit(Math.abs(f[2]) < .9 ? [-f[1], f[0], 0] : [1, 0, -f[0] / f[2]]),
      v = [f[1] * u[2] - f[2] * u[1], f[2] * u[0] - f[0] * u[2], f[0] * u[1] - f[1] * u[0]];
    const turn = i => Math.atan2(dot(corners[i], v), dot(corners[i], u));
    return corners.flatMap((p, i) => on(p, f) ? i : []).sort((i, j) => turn(i) - turn(j));
  });
  return { name, han, made, metal, corners, faces, edges, panes, inner };
}
const GOLD = { rim: WORD, core: '#f8ebc8', pane: '255,236,190', thin: .04, full: .2 },
  STEEL = { rim: DEEP, core: '#a9bdf0', pane: '74,104,190', thin: .03, full: .12 };
const SOLIDS = [
  solid('Octahedron', '正八面体', '8 triangles', GOLD, OCTA, CUBE),
  solid('Icosahedron', '正二十面体', '20 triangles', STEEL, ICOSA, DODECA),
  solid('Dodecahedron', '正十二面体', '12 pentagons', GOLD, DODECA, ICOSA),
  solid('Tetrahedron', '正四面体', '4 triangles', STEEL, TETRA, TETRA.map(v => v.map(x => -x))),
  solid('Cube', '正方体', '6 squares', GOLD, CUBE, OCTA)
];

// the nest, built from the Earth outwards and inwards. mean: the distance that the solids give; near, far: between
// them lies the shell. r: from the middle of a solid to its corners
const put = (p, mean) => Object.assign(p, { mean, near: mean * (1 - p.e), far: mean * (1 + p.e) });
put(PLANETS[2], 1);
for (const i of [3, 4, 5]) {
  const b = SOLIDS[i - 1];
  b.r = PLANETS[i - 1].far / b.inner;
  put(PLANETS[i], b.r / (1 - PLANETS[i].e));
}
for (const i of [1, 0]) {
  const b = SOLIDS[i];
  b.r = PLANETS[i + 1].near;
  put(PLANETS[i], b.r * b.inner / (1 + PLANETS[i].e));
}

// the journey has five halts, one for each solid. STOPS: how far one sees there
const STOPS = [5, 4, 3, 2, 1].map(i => PLANETS[i].far * 1.012);
PLANETS.forEach((p, i) => { p.halt = 5 - i; });
SOLIDS.forEach((b, i) => { b.halt = 4 - i; });

// distance and direction of a planet on a day, by the laws that Kepler found later
function place(p, day) {
  const M = (p.L + p.turn * day / 36525 - p.w) * RAD;
  let E = M;
  for (let i = 0; i < 6; i++) E -= (E - p.e * Math.sin(E) - M) / (1 - p.e * Math.cos(E));
  const x = Math.cos(E) - p.e, y = root(1 - p.e * p.e) * Math.sin(E);
  return [p.mean * Math.hypot(x, y), Math.atan2(y, x) + p.w * RAD];
}

// the foot of the cup, turned on a lathe. FOOT: how deep under the middle of the largest ball, and how wide there,
// both in its radius
const bump = (z, at, wide) => Math.exp(-(((z - at) / wide) ** 2)),
  FOOT = Array.from(
    { length: 121 },
    (_, i) => {
      const z = 1 + i * .0039;
      return [
        z,
        .03 + .05 * bump(z, 1, .05) + .042 * bump(z, 1.185, .028) + .3 * Math.max(0, (z - 1.24) / .228) ** 3
      ];
    }
  );

export default {
  ratio: 1.24,
  label: 'Kepler\'s model of 1596 as the cup he wanted: six halved balls for the six planets, and between them the '
    + 'five regular solids. Rulers compare the distances it predicts with the measured ones.',
  hint: 'Drag to turn it, tap to go deeper',
  start() {
    return {
      day: (Date.now() - Date.UTC(2000, 0, 1, 12)) / 864e5,
      turn: 4.24,
      rush: 0,
      high: HIGH,
      shift: 0,
      goal: null,
      idle: 99
    };
  },

  draw(k, s, { w, h, time, dt, drag, tap, still }) {
    const c = k.c, small = w < 560, [left, right] = sides(w, small), beat = time / LAP * TAU;
    const x2 = right - (small ? 62 : 90), x1 = x2 - (small ? 15 : 38);                   // the rulers at the side
    // the journey. deep 0: everything, 4: only Venus and Mercury. A tap goes to the next halt; after your hand it
    // waits a while
    let deep = clamp(2 - WIDE * Math.cos(beat + s.shift), 0, 4);
    if (tap) {
      const at = s.goal ?? deep;
      s.goal = at > 3.9 ? 0 : Math.floor(at + 1.1);
      s.idle = 0;
    }
    if (s.goal != null) {
      deep = still ? s.goal : deep + (s.goal - deep) * (1 - Math.exp(-dt * 3.2));
      s.shift = Math.acos((2 - deep) / WIDE) - beat;
      if (s.idle > 11) s.goal = null;
    } else if (s.idle < 7) s.shift -= dt / LAP * TAU;
    const n = Math.min(3, Math.floor(deep)),
      f = deep - n,
      view = STOPS[n] * (STOPS[n + 1] / STOPS[n]) ** (f + (f * f * (3 - 2 * f) - f) * .7);
    // the whole cup needs room for its foot. Without it the model is larger
    const u = part(deep, 0, .8),
      cup = 1 - u * u * (3 - 2 * u),
      X = (x1 - (small ? 6 : 16)) / 2,
      R = Math.min(X - 6, h * (small ? .4 : .43)) * (1 - .15 * cup),
      Y = h * (small ? .455 : .53) - h * (small ? .03 : .105) * cup,
      S = R / view;
    if (drag[0] || drag[1]) {
      const d = drag[0] / R;
      s.turn += d;
      s.high = clamp(s.high + drag[1] / R, .06, 1.5);
      if (dt) s.rush += (d / dt - s.rush) * .4;
      s.idle = 0;
    } else {
      s.turn += s.rush * dt;
      s.rush *= Math.exp(-dt * 1.6);
      s.idle += dt;
    }
    const yaw = s.turn + time / SPIN * TAU,
      sy = Math.sin(yaw),
      cy = Math.cos(yaw),
      se = Math.sin(s.high),
      ce = Math.cos(s.high),
      day = s.day + time * DAYS;
    const eye = ([x, y, z]) => {
      const a = x * cy - y * sy, b = x * sy + y * cy;
      return [a, -(z * ce + b * se), z * se - b * ce];
    };  // right, down, towards us
    const stroke = (width, colour, alpha = 1) => {
      c.lineWidth = width;
      c.strokeStyle = colour;
      c.globalAlpha = alpha;
      c.lineCap = c.lineJoin = 'round';
      c.stroke();
    };
    // faint while it is tiny; and when the next halt is reached, it has grown out of the picture and is gone
    const seen = (r, halt) => part(r / view, .07, .2)
      * (halt > 3 ? 1 : part(Math.log(view), Math.log(STOPS[halt + 1]) + .05, Math.log(STOPS[halt]) - .04));
    // a colour for the far half of a ring: as strong as the near half where they meet, weaker towards the back
    const along = (o, rgb, side, back) => {
      const g = c.createLinearGradient(X - o, 0, X + o, 0);
      for (const x of [0, .07, .25, .5, .75, .93, 1])
        g.addColorStop(x, `rgba(${rgb},${side + (back - side) * root(1 - (2 * x - 1) ** 2)})`);
      return g;
    };

    // the foot. Its outline is exact: where the turned wall runs along our line of sight
    const foot = () => {
      const o = PLANETS[5].far * S,
        a = seen(PLANETS[5].far, 0) * cup,
        [low, wide] = FOOT.at(-1),
        y = Y + low * ce * o,
        base = wide * o,
        wall = [];
      if (!a) return;
      const ring = (i, width, colour, to = TAU) => k.ring(X, Y + FOOT[i][0] * ce * o, FOOT[i][1] * o, {
        flat: se,
        width,
        colour,
        from: 0,
        to
      });
      for (let i = 1; i < 120; i++) {
        const [z, r] = FOOT[i], t = (FOOT[i - 1][1] - FOOT[i + 1][1]) / .0078 * se / ce, x = r * o * root(1 - t * t);
        if (t < -1 || i > 70 && x < wall.at(-1)?.[0]) break;
        if (t < 1) wall.push([x, Y + (z * ce + r * se * t) * o]);
      }
      const metal = c.createLinearGradient(X - base, 0, X + base, 0);
      [
        [0, '#b3c2dc'], [.3, '#eaf0f8'], [.47, '#ffffff'], [.68, '#dde6f2'], [1, '#a5b7d6']
      ].forEach(q => metal.addColorStop(...q));
      c.globalAlpha = a;
      c.fillStyle = metal;
      for (const d of [.02, 0]) {
        c.beginPath();
        c.ellipse(X, y + d * o, base, base * se, 0, 0, TAU);
        c.globalAlpha = a;
        c.fill();
        stroke(d ? .8 : 1, INK, a);
      }
      for (const i of [92, 100, 108, 114]) ring(i, .5, 'rgba(20,26,51,.4)');
      k.path([...wall.map(([x, y]) => [X - x, y]), ...wall.map(([x, y]) => [X + x, y]).reverse()], true);
      c.fill();
      for (const m of [-1, 1]) { k.path(wall.map(([x, y]) => [X + m * x, y])); stroke(1, INK, a); }
      for (const i of [41, 47, 54]) ring(i, .6, INK, PI);
      c.globalCompositeOperation = 'destination-out';
      c.globalAlpha = .6;
      c.beginPath();
      c.arc(X, Y, o, 0, TAU);
      c.fill();
      c.globalCompositeOperation = 'source-over';  // behind the glass it is faint
    };
    // a halved ball: the wall that we see from within, or the one in front of everything in it. Engraved with circles
    // of 15 degrees
    const bowl = (p, near) => {
      const a = seen(p.far, p.halt), o = p.far * S, m = o < 90 ? 12 : 24;
      if (!a) return;
      c.globalAlpha = a;
      c.beginPath();
      c.arc(X, Y, o, 0, PI);
      c.ellipse(X, Y, o, o * se, 0, PI, near ? 0 : TAU, near);
      c.closePath();
      const g = c.createRadialGradient(X - o * .2, Y - o * .1, o * .2, X, Y, o);
      g.addColorStop(0, `rgba(226,234,247,${near ? .1 : .5})`);
      g.addColorStop(.8, `rgba(180,198,229,${near ? .12 : .4})`);
      g.addColorStop(1, `rgba(104,130,190,${near ? .26 : .46})`);
      c.fillStyle = g;
      c.fill();
      if (near) {
        c.beginPath();
        c.arc(X, Y, o, 0, PI);
        stroke(1, INK, a);
      }
      c.beginPath();
      for (let b = 15; b < 90; b += 15) {
        const t = Math.tan(b * RAD) * se / ce,
          r = Math.cos(b * RAD) * o,
          y = Y + Math.sin(b * RAD) * o * ce,
          l = t < 1 ? Math.asin(t) : PI / 2;
        if (near ? l < PI / 2 : l > -1) {
          const [from, to] = near ? [l, PI - l] : [PI - l, TAU + l];
          c.moveTo(X + r * Math.cos(from), y + r * se * Math.sin(from));
          c.ellipse(X, y, r, r * se, 0, from, to);
        }
      }
      for (let i = 0; i < m; i++) {  // the circles from the rim down to the foot
        const q = yaw + i / m * TAU,
          x = Math.cos(q),
          b = Math.sin(q),
          turn = b < 0 ? Math.atan(-b * ce / se) : 0,
          [from, to] = near ? [0, turn] : [turn, PI / 2];
        if (to - from < .02) continue;
        for (let j = 0; j <= 8; j++) {
          const v = from + (to - from) * j / 8, C = Math.cos(v);
          c[j ? 'lineTo' : 'moveTo'](X + x * C * o, Y + (Math.sin(v) * ce - b * C * se) * o);
        }
      }
      stroke(.5, near ? 'rgba(20,26,51,.4)' : 'rgba(43,79,198,.26)', a);
      if (!near) {
        c.beginPath();
        c.arc(X, Y, o, PI, TAU);
        stroke(.7, 'rgba(20,26,51,.34)', a);
      }  // of the other half only the outline
    };
    // the cut through the wall, in which the planet moves: degrees, the orbit in brass, the planet
    const rim = (p, near) => {
      const a = seen(p.far, p.halt),
        o = p.far * S,
        i = p.near * S,
        wide = o - i,
        from = near ? 0 : PI,
        ink = near ? 'rgba(20,26,51,.95)' : along(o, '20,26,51', .95, .5);
      if (!a) return;
      c.globalAlpha = a;
      c.beginPath();
      c.ellipse(X, Y, o, o * se, 0, from, from + PI);
      c.ellipse(X, Y, i, i * se, 0, from + PI, from, true);
      c.fillStyle = near ? 'rgba(247,249,253,.95)' : along(o, '247,249,253', .95, .75);
      c.fill();
      for (const r of [o, i])
        k.ring(X, Y, r, { flat: se, width: wide > 5 ? 1.1 : .8, colour: ink, from, to: from + PI });
      if (wide > 7) {
        c.beginPath();
        for (let d = 0; d < 360; d += wide > 22 ? 1 : wide > 14 ? 2 : 5) {
          const x = Math.cos(d * RAD + yaw),
            y = Math.sin(d * RAD + yaw),
            l = o - wide * (d % 30 ? d % 10 ? d % 5 ? .1 : .16 : .24 : 1);
          if (y < 0 === near) { c.moveTo(X + x * o, Y - y * se * o); c.lineTo(X + x * l, Y - y * se * l); }
        }
        stroke(.5, ink, a);
      }
      if (wide > 3) {
        c.beginPath();
        for (let m = 0; m <= 60; m++) {
          const t = (near ? PI : 0) + m / 60 * PI,
            r = p.mean * (1 - p.e * p.e) / (1 + p.e * Math.cos(t - yaw - p.w * RAD)) * S;
          c.lineTo(X + Math.cos(t) * r, Y - Math.sin(t) * r * se);
        }
        stroke(1.1, near ? WORD : along(o, '124,93,39', 1, .6), a);
      }
      const [r, t] = place(p, day), v = eye([r * Math.cos(t), r * Math.sin(t), 0]);
      if (v[2] >= 0 === near) stone(X + v[0] * S, Y + v[1] * S, clamp(3 + o / 60, 3.4, small ? 5 : 8.5), p.stone, a);
    };
    // the stones that Kepler chose, cut with n corners or left round
    const stone = (x, y, r, [light, deep, n], a) => {
      c.globalAlpha = a;
      k.glow(x, y, r * 1.9, '255,255,255', .7);
      const g = c.createRadialGradient(x - r * .4, y - r * .5, r * .1, x, y, r * 1.1);
      g.addColorStop(0, light);
      g.addColorStop(1, deep);
      c.fillStyle = g;
      if (!n) {
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
        stroke(.8, INK, a);
        return;
      }
      const at = (i, q) => {
          const t = (i + .5) / n * TAU;
          return [x + Math.sin(t) * r * q, y - Math.cos(t) * r * q];
        },
        P = Array.from({ length: n }, (_, i) => at(i, 1.08)),
        T = P.map((_, i) => at(i + .5, .6));
      k.path(P, true);
      c.fill();
      k.path(T, true);
      c.fillStyle = 'rgba(255,255,255,.5)';
      c.fill();
      if (r > 4.5) {
        P.forEach((p, i) => {
          c.moveTo(...T[(i + n - 1) % n]);
          c.lineTo(...p);
          c.lineTo(...T[i]);
        });
        stroke(.45, INK, a * .6);
      }
      k.path(P, true);
      stroke(.8, INK, a);
    };
    // a solid: enamelled rods in front of what it holds, or thin lines and panes of glass behind it
    const wire = (b, near) => {
      const a = seen(b.r, b.halt),
        r = b.r * S,
        fat = clamp(b.r / view * 1.15, .42, 1) * (small ? .75 : 1) * (.4 + .6 * a),
        { rim, core, pane, thin, full } = b.metal;
      if (!a) return;
      const P = b.corners.map(eye).map(([x, y, z]) => [X + x * r, Y + y * r, z]),
        F = b.faces.map(eye),
        front = f => F[f][2] > 1e-9;
      if (!near)
        b.panes.forEach((q, m) => {
          const [x, y, z] = F[m];
          if (z > -1e-9) return;
          k.path(q.map(i => P[i]), true);
          c.globalAlpha = a;
          c.fillStyle = `rgba(${pane},${thin + full * Math.max(0, (x + y - z) / 2)})`;
          c.fill();
        });
      c.beginPath();
      for (const [i, j, f, g] of b.edges)
        if ((front(f) || front(g)) === near) { c.moveTo(P[i][0], P[i][1]); c.lineTo(P[j][0], P[j][1]); }
      if (near) { stroke(3.4 * fat, rim, a); stroke(1.9 * fat, core, a); } else stroke(1.1 * fat, rim, a * .55);
      for (const [x, y, z] of P)
        if (z >= 0 === near) {
          c.globalAlpha = a * (near ? 1 : .55);
          k.dot(x, y, (near ? 3.2 : 2) * fat, rim);
          if (near) k.dot(x, y, 1.9 * fat, core);
        }
    };

    foot();
    for (let i = 5; i >= 0; i--) {
      bowl(PLANETS[i], false);
      rim(PLANETS[i], false);
      if (i) wire(SOLIDS[i - 1], false);
    }
    // the Sun is a carbuncle, the stone that was said to glow by itself
    const sun = clamp(.05 * S, 3, small ? 5 : 8);
    c.globalAlpha = 1;
    k.glow(X, Y, clamp(.3 * S, 16, R * .3), '255,196,92', .5);
    k.glow(X, Y, sun * 4, '255,190,90', .95);
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, p = Math.cos(a) * sun, q = Math.sin(a) * sun, l = i % 2 ? 1.8 : 2.4;
      c.moveTo(X + p * 1.35, Y + q * 1.35);
      c.lineTo(X + p * l, Y + q * l);
    }
    stroke(small ? .7 : 1, BRASS);
    stone(X, Y, sun, ['#ffd0b0', RED, 0], 1);
    for (let i = 0; i < 6; i++) {
      if (i) wire(SOLIDS[i - 1], true);
      rim(PLANETS[i], true);
      bowl(PLANETS[i], true);
    }
    // all this is seen through a round window with a soft edge, which is wide open for the whole cup
    const open = R * (1 + .6 * part(cup, .3, .9)), lens = c.createRadialGradient(X, Y, open - 1, X, Y, open + 9);
    lens.addColorStop(0, 'rgba(0,0,0,0)');
    lens.addColorStop(1, '#000');
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'destination-out';
    c.fillStyle = lens;
    c.beginPath();
    c.rect(-9, -9, w + 18, h + 18);
    c.moveTo(X + open - 1, Y);
    c.arc(X, Y, open - 1, 0, TAU, true);         // only what lies outside is painted: that is much quicker
    c.fill();
    c.globalCompositeOperation = 'source-over';
    // the names of the planets, each on the outline of its ball
    const size = small ? 12 : 13,
      plain = { size, halo: false },
      wide = (s, size, weight = 500) => { c.font = `${weight} ${size}px ${FACE}`; return c.measureText(s).width; };
    PLANETS.forEach((p, i) => {
      const r = p.far * S,
        m = i % 2 ? -1 : 1,
        t = (m < 0 ? -132 : w > 700 ? -48 : -56) * RAD,
        x = X + Math.cos(t) * r + m * 7,
        y = Y + Math.sin(t) * r - 4,
        a = part(r / R, small ? .53 : .23, small ? .56 : .28) * part(r, 48, 55) * (1 - part(r / R, 1.02, 1.1)),
        l = wide(p.name, size) + 5;
      if (!a) return;
      const from = m > 0 ? x : Math.max(left, x - l - (small ? 0 : size * 2));
      c.globalAlpha = a;
      k.text(p.name, from, y, { size });
      if (!small) k.text(p.han, from + l, y, { size, han: true });
    });

    // the solid that fills the picture: what it asks for, and what the sky has
    const halt = Math.round(deep),
      j = 4 - halt,
      b = SOLIDS[j],
      y = small ? h - 11 : w * .05,
      big = small ? 14 : w * .034,
      inner = PLANETS[j],
      outer = PLANETS[j + 1],
      asks = 1 / b.inner,
      has = outer.a * (1 - outer.e) / inner.a / (1 + inner.e);
    c.globalAlpha = 1 - part(Math.abs(deep - halt), .4, .48);
    k.text(b.name, left, y, { size: big, weight: small ? 500 : 350, halo: false });
    k.text(b.han, left + wide(b.name, big, small ? 500 : 350) + big * .3, y, {
      size: big * .9,
      han: true,
      halo: false
    });
    if (!small) {
      k.text(b.made, left, y + w * .029, { ...plain, colour: SOFT });
      if (w > 700) k.text(`${inner.name} to ${outer.name}`, left, h - 56, { ...plain, colour: SOFT });
      k.text(`solid 1 : ${asks.toFixed(2)}`, left, h - 37, { ...plain, colour: WORD });
      k.text(`sky 1 : ${has.toFixed(2)}`, left, h - 18, { ...plain, colour: RED });
    }
    c.globalAlpha = 1;

    // two rulers: how far the planets are if the solids are right, and how far they are in the sky. The star and the
    // thick line say how much of it is in the picture
    const top = small ? 22 : 66,
      low = h - (small ? 16 : 24),
      tall = low - top,
      at = r => low - Math.log(r / .3) / Math.log(40) * tall;
    c.beginPath();
    for (const [x, m] of [[x1, 1], [x2, -1]]) {
      c.moveTo(x, top);
      c.lineTo(x, low);
      for (let r = 3; r <= 120; r += r < 10 ? 1 : 10) {
        c.moveTo(x, at(r / 10));
        c.lineTo(x + m * ([5, 10, 50, 100].includes(r) ? 9 : 5) * (small ? .5 : 1), at(r / 10));
      }
    }
    stroke(.8, INK);
    k.line([[x1, at(view)], [x1, low]], 1.8, WORD);
    PLANETS.forEach((p, i) => {
      const y1 = at(p.mean), y2 = at(p.a), off = (p.mean / p.a - 1) * 100, x = x2 + (small ? 5 : 10);
      k.line([[x1, y1], [x2, y2]], 1.3, i === 2 ? WORD : RED);
      k.dot(x1, y1, 2.6, WORD);
      k.dot(x2, y2, 2.6, INK);
      k.text(p.name, x, y2, plain);
      if (!small && tall > 290 && i !== 2)
        k.text(`${off > 0 ? '+' : '−'}${Math.abs(off).toFixed(0)}%`, x, y2 + 16, { ...plain, colour: RED });
    });
    k.star(x1, at(view), small ? 9 : 12, PAPER);
    k.star(x1, at(view), small ? 7 : 9.5, WORD);
    if (small) return;
    for (const r of [.5, 1, 5, 10]) k.text(`${r}`, x1 - 9, at(r), { ...plain, align: 'right', colour: SOFT });
    k.text('solids', x1 + 4, top - 18, { ...plain, align: 'right', colour: WORD });
    k.text('sky', x2 - 4, top - 18, plain);
  }
};
