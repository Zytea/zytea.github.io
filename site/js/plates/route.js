/*
  The map of this site as a small planetary system, engraved like an orrery. The scenes are planets on one ring, in
  the order in which they follow each other when one scrolls; the pages below a scene are its moons, single pages are
  comets. The red star is the ship: eight seconds from planet to planet, once round every plate, and the hand of the
  compass follows it. What is real: the pages come from /sitemap.xml, so a new page is a new moon. Moons and comets
  keep Kepler's laws: their periods grow with the distance to the power of 1.5, and the beads on a comet's way lie
  equal times apart. Hatching, shadows and the phases of the moons follow from the star in the middle. The hand on Now
  shows the time of day in UTC+8, noon towards the star. The plate of Signal plays the pattern "Trance" of sound.js at
  half speed. The plate of Models has the loops that Ptolemy's two circles for Mars make, 60 and 39.5, seven in eight
  turns (really in 7.95). To change it: SCENES has the names, the mottos (the same as in tools/stage.mjs), the colours
  and the axes, COMETS the long ways, DIALS the engraving of the plates; YEAR, MONTH and LAP are the seconds that
  things take.
*/
import { chance, clamp, clock, count, fourStar, mix, mod, smooth, wrap } from '../draw.js';
import { BRASS, INK, PI, RED, SOFT, TAU, FACE, sides } from './kit.js';
const { sin, cos, tan, acos, asin, atan2, hypot, min, max, abs, floor, ceil, round, sqrt, exp, sign } = Math,
  D = PI / 180,
  ROLL = 20 * D,
  cr = cos(ROLL),
  sr = sin(ROLL),
  GOLDEN = 2.399963;
const YEAR = 300,
  MONTH = 30,
  LAP = 8,
  BEATS = 138 / 60 / 2,
  SIZE = .372,
  HATCH = [[2, .4, .32], [.45, .6, .5], [.12, .85, .62], [-.2, 1.15, .74]];
const grey = a => `rgba(20,26,51,${a})`,
  gold = a => `rgba(160,124,60,${a})`,
  fade = (g, ...stops) => { stops.forEach(([at, colour]) => g.addColorStop(at, colour)); return g; };
const SCENES = { // the name, the motto, the colour, and the axis: how far it leans and where to
    home: ['Home', '众星环极', '#a3bdea', 23, 150],
    repos: ['Repos', '传之其人', '#ead9b4', 7, 40],
    writing: ['Writing', '见字如面', '#ece9e0', 24, 55],
    ship: ['Ship', '循此苦旅', '#c3cddd', 20, 120],
    signal: ['Signal', '天籁', '#d9deef', 12, 140],
    now: ['Now', '此刻', '#ecc3a0', 23, 60],
    models: ['Models', '天问', 'rgba(232,239,250,.7)', 14, 100],
    sky: ['Sky', '太虚', '#35539a', 20, 160]
  },
  ORDER = Object.keys(SCENES);
const kepler = (M, e) => {
  let E = M + e * sin(M);
  for (let i = 0; i < 8; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E));
  return E;
};
// where the far end points (round, up), how the way leans, how far it goes (the planets are at 1), how narrow it is,
// where the comet starts
const COMETS = [[15, 20, -40, 1.6, .86, .3], [150, 22, 20, 1.24, .74, .87], [-66, -20, -40, 1.3, .62, .4]].map(([
  a, b, l, far, e, from
]) => ({
  a: a * D,
  b: b * D,
  l: l * D,
  far,
  e,
  from,
  beads: Array.from({ length: 48 }, (_, i) => { const E = kepler(i * TAU / 48, e); return [cos(E) - e, sin(E)]; })
}));
// the engraving of the plates, in a circle of radius 1: lines, and dots that are filled
const curve = (p, n, at) => {
  for (let i = 0; i <= n; i++) {
    const [a, r] = at(i / n);
    i ? p.lineTo(r * cos(a), r * sin(a)) : p.moveTo(r * cos(a), r * sin(a));
  }
};
const bead = (p, a, r, e) => {
    const x = r * cos(a), y = r * sin(a);
    p.moveTo(x + e, y);
    p.arc(x, y, e, 0, TAU);
  },
  circles = (p, ...all) => {
    for (const r of all) bead(p, 0, 0, r);
  };
const spokes = (p, n, from, to) => {
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n, r = from(i);
    p.moveTo(r * cos(a), r * sin(a));
    p.lineTo(to * cos(a), to * sin(a));
  }
};
const DIALS = {
  home(p) {
    for (let i = 0; i < 40; i++) {
      const a = i * GOLDEN * 3, r = .3 + .62 * i / 40;
      p.moveTo(r * cos(a), r * sin(a));
      p.arc(0, 0, r, a, a + 48 * D);
    }
  },
  now(p) { spokes(p, 24, i => i % 6 ? i % 3 ? .86 : .8 : .7, .94); circles(p, .66, .94); },
  repos: p => circles(p, .6, .7, .8, .9),
  writing: p => circles(p, .6, .7, .8, .9),
  ship: p => curve(p, 260, t => [t * TAU * 6, .46 / sqrt(1 - .75 * t)]),
  signal(p, dots) {
    ['x...x...x...x...', '....x.......x...', '..x...x...x...x.', '.xx..xx..xx..xx.', 'xxxxxxxxxxxxxxxx'].forEach((
      line,
      k
    ) => {
      circles(p, .92 - k * .1);
      [...line].forEach((x, i) => { if (x === 'x') bead(dots, i * TAU / 16, .92 - k * .1, .022); });
    });
  },
  models: p => curve(p, 560, t => {
    const a = t * 8 * TAU, x = 60 * cos(a) + 39.5 * cos(a * 15 / 8), y = 60 * sin(a) + 39.5 * sin(a * 15 / 8);
    return [atan2(y, x), hypot(x, y) / 107];
  }),
  sky(p, dots) {
    const r = chance(8);
    circles(p, .5, .71, .92);
    spokes(p, 12, () => .3, .92);
    for (let i = 0; i < 40; i++) bead(dots, r() * TAU, .5 + .4 * r(), .008 + .02 * r() ** 2);
  }
};
function engrave(w, h, R, q) { // everything that never changes: the sky, and in parts of R what lies in the plane
  const r = chance(4),
    P = () => new Path2D(),
    sky = P(),
    rays = P(),
    rose = P(),
    ring = P(),
    dials = {},
    to = (a, l) => [cos(a) * l, sin(a) * l];
  for (let i = 0; i < 90; i++) {
    const x = r() * w, y = (.1 + r() * .8) * h, e = .3 + r() * .6;
    if (i < 10) fourStar(sky, x, y, e * 8 * q, e * 2.8 * q);
    else { sky.moveTo(x + e, y); sky.arc(x, y, e, 0, TAU); }
  }
  spokes(rays, 240, i => .33 + .55 * mod(i * .618034, 1) ** 1.6, .255);
  spokes(ring, 72, i => i % 6 ? .222 : .212, .235);
  circles(ring, .235, .245);
  for (let j = 0; j < 8; j++) { // a point of the compass, one side of it hatched
    const a = j * PI / 4, tip = to(a, j % 2 ? .13 : .2), notch = to(a + PI / 8, .058), n = j % 2 ? 9 : 14;
    rose.moveTo(...to(a - PI / 8, .058));
    rose.lineTo(...tip);
    rose.lineTo(...notch);
    rose.moveTo(0, 0);
    rose.lineTo(...tip);
    for (let i = 0; i < n; i++) {
      const s = i / n;
      ring.moveTo(s * tip[0], s * tip[1]);
      ring.lineTo(mix(notch[0], tip[0], s), mix(notch[1], tip[1], s));
    }
  }
  for (const id of ORDER) { dials[id] = [P(), P()]; DIALS[id](...dials[id]); }
  return { R, sky, rays, rose, ring, dials };
}
const nice = t => {
  t = decodeURIComponent(t).replace(/[-_]+/g, ' ');
  return /^[a-z]{2,4}\d{3}/.test(t)
    ? t.replace(/^\S+/, a => a.toUpperCase()).replace(/ [a-z]/g, a => a.toUpperCase())
    : t[0].toUpperCase() + t.slice(1);
};
// the addresses by their first part; the names stand in the list of all pages at the foot of the page
function group(list) {
  const moons = Object.fromEntries(ORDER.map(id => [id, []])),
    comets = [],
    called = (go, t) => globalThis.document?.querySelector?.(`.asp-index a[href="${go}"]`)?.textContent || nice(t);
  for (const go of list) {
    const p = go.split('/').filter(Boolean), of = moons[p[0]];
    if (p.length > 1)
      of?.push({ go, name: called(go, p.at(-1)), term: /(spring|summer|fall|autumn|winter)-\d\d$/.exec(p[1])?.[0] });
    else if (p.length && !of) comets.push({ go, name: called(go, p[0]), spot: 0, at: -9 });
  }
  return { moons, comets, pages: list.length };
}
function look(c, cx, cy, open) { // from the tilted plane to the paper and back
  const si = sin(open),
    ci = cos(open),
    view = (x, y, up = 0) => {
      const v = y * si + up * ci;
      return [x * cr - v * sr, -x * sr - v * cr, up * si - y * ci];
    };
  return {
    si,
    ci,
    view,
    at(x, y, up) {
      const v = view(x, y, up);
      v[0] += cx;
      v[1] += cy;
      return v;
    },
    back: (x, y) => [(x - cx) * cr - (y - cy) * sr, -((x - cx) * sr + (y - cy) * cr) / si],
    plane(draw, k = 1, x = 0, y = 0, turn = 0) {
      c.save();
      c.transform(cr, -sr, -si * sr, -si * cr, cx, cy);
      c.translate(x, y);
      c.rotate(turn);
      c.scale(k, k);
      c.beginPath();
      draw();
      c.restore();
    }
  };
}
function place(s, R, q, T, grow, eye) { // where everything is at the time T
  const first = -118 * D + T * TAU / YEAR,
    P = ORDER.filter(id => id !== 'writing' || s.moons.writing.length && grow).map(id => {
      const [name, han, tint, lean, to] = SCENES[id];
      return {
        id,
        name,
        han,
        tint,
        lean: lean * D,
        to: to * D,
        go: id === 'home' ? '/' : `/${id}/`,
        moons: s.moons[id],
        part: id === 'writing' ? grow : 1
      };
    });
  P.forEach((p, i) => {
    const n = p.moons.length,
      m = p.m = (1 - .15 * sin(first + i * TAU / P.length)) * p.part,
      u = q * m,
      gaps = p.moons.map((n, j) => j && n.term !== p.moons[j - 1].term ? 1.8 : 1);
    // r: the ball, H: the plate, f: the bends beside it; out and in: the angles at which the bends outside and inside
    // the ring touch ring and plate
    p.r = 25.5 * u * (.92 + .06 * sqrt(n));
    p.H = mix(p.r * 2.3, n ? min(.35 * R * m, p.r + (18 + 5.6 * n) * u) : p.r * 2.3, grow);
    p.f = min(p.H / 2, 24 * u);
    const step = max(0, p.H - p.r - 12 * u) / max(1, gaps.reduce((a, b) => a + b, 0)), thin = ceil(2.6 * u / step);
    let far = p.r + 5 * u;
    p.moons.forEach((n, j) => {
      n.r = far += gaps[j] * step;
      n.groove = j % thin === 0;
      n.edge = gaps[j] > 1 ? far - .9 * step : 0;
    });
    [p.out, p.in] = [1, -1].map(d => {
      const g = R + d * p.f, half = acos(clamp((R * R + g * g - (p.H + p.f) ** 2) / (2 * R * g), -1, 1));
      return [g, half, atan2(g * sin(half), g * cos(half) - R)];
    });
  });
  const free = (TAU - 2 * P.reduce((a, p) => a + p.out[1], 0)) / P.reduce((a, p) => a + p.part, 0);
  let a = first;
  P.forEach((p, i) => {
    if (i) a += P[i - 1].out[1] + free * (P[i - 1].part + p.part) / 2 + p.out[1];
    p.a = a;
    p.X = R * cos(a);
    p.Y = R * sin(a);
    [p.u, p.v] = eye.at(p.X, p.Y);
    [p.x, p.y] = eye.at(p.X, p.Y, p.r * 1.5);
    p.moons.forEach((n, j) => {
      const a = j * GOLDEN + T * TAU / (MONTH * (n.r / p.moons[0].r) ** 1.5);
      n.of = p;
      n.big = clamp(grow * (p.moons.length + 1) - j, 0, 1);
      n.X = p.X + n.r * cos(a);
      n.Y = p.Y + n.r * sin(a);
      [n.x, n.y] = eye.at(n.X, n.Y, 3 * q);
    });
  });
  s.comets.forEach((f, i) => {
    const { a, b, l, far, e, from, beads } = COMETS[i % 3],
      long = far * R / (1 + e),
      wide = long * sqrt(1 - e * e),
      E = kepler(TAU * (T / YEAR / (far / (1 + e)) ** 1.5 + from + floor(i / 3) * .37), e),
      [x, y] = eye.at(0, 0);
    const A = eye.view(-cos(a) * cos(b), -sin(a) * cos(b), -sin(b)).map(v => v * long),
      B = eye.view(
        -sin(a) * cos(l) - cos(a) * sin(b) * sin(l),
        cos(a) * cos(l) - sin(a) * sin(b) * sin(l),
        cos(b) * sin(l)
      ).map(v => v * wide);  // the half axes, seen from here
    const d = A.map((v, i) => v * (cos(E) - e) + B[i] * sin(E));
    Object.assign(f, {
      A,
      B,
      e,
      beads,
      d,
      x: x + d[0],
      y: y + d[1],
      go2: A.map((v, i) => -v * sin(E) + B[i] * cos(E))
    });
  });
  return P;
}
function track(P, R) { // the line of the ship: round a plate, a bend, the ring, a bend, round the next plate
  const way = [], stops = [0];
  let all = 0;
  const arc = (x, y, r, a, b) => { way.push([x, y, r, a, b]); all += r * abs(b - a); };
  P.forEach((p, i) => {
    const n = P[(i + 1) % P.length],
      b = n.a + (i + 1 === P.length ? TAU : 0),
      [g, half, side] = p.out,
      [G, Half, Side] = n.out,
      A = p.a + half,
      B = b - Half;
    arc(p.X, p.Y, p.H, p.a + PI, p.a + side + TAU);
    arc(g * cos(A), g * sin(A), p.f, p.a + side + PI, A + PI);
    arc(0, 0, R, A, B);
    arc(G * cos(B), G * sin(B), n.f, B + PI, b - Side + PI);
    arc(n.X, n.Y, n.H, b - Side, b + PI);
    stops.push(all);
  });
  return {
    way,
    stops,
    at(d) {
      d = mod(d, all);
      let i = 0, l;
      while (d > (l = way[i][2] * abs(way[i][4] - way[i][3])) && i < way.length - 1) { d -= l; i++; }
      const [x, y, r, a, b] = way[i], t = mix(a, b, d / l);
      return [x + r * cos(t), y + r * sin(t), i % 5];
    }
  };
}
export default {
  ratio: 1,
  hint: 'Drag to turn it, tap a planet or a moon to land there',
  label: 'A map of this site as a small planetary system: the scenes are planets on one ring, their pages are '
    + 'moons, a few single pages are comets, and a red star, the ship, travels from planet to planet.',
  start() {
    const s = {
      ...group([]), crank: 0, lag: 0, flow: 1, spin: 0, rest: 1, aim: 0, open: 42 * D, side: {}, lines: {}
    };
    if (globalThis.document)
      fetch('/sitemap.xml')
        .then(a => a.ok ? a.text() : '')
        .then(t => {
          const list = [...t.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => new URL(m[1].replace(
            /&amp;/g,
            '&'
          )).pathname);
          if (list.length) { Object.assign(s, group(list), { fresh: true }); s.again?.(); }
        })
        .catch(() => {});
    return s;
  },
  draw(k, s, o) {
    const { c } = k,
      { w, h, small, time, dt } = o,
      R = w * SIZE,
      cx = w / 2,
      cy = h * .48,
      q = .3 + .7 * R / 320,
      fine = small ? .8 : 1,
      stroke = (width, colour, path, scale = 1) => {
        c.lineWidth = width * fine / scale;
        c.strokeStyle = colour;
        path ? c.stroke(path) : c.stroke();
      },
      disc = (x, y, r, a = 0, b = TAU) => { c.moveTo(x + r * cos(a), y + r * sin(a)); c.arc(x, y, r, a, b, b < a); };
    if (s.fresh) { s.since = time; s.fresh = false; }
    const grow = s.since === undefined ? 0 : dt ? smooth(0, 1.8, time - s.since) : 1;
    s.again = o.still
      ? () => { c.clearRect(0, 0, w, h); this.draw(k, s, { ...o, drag: [0, 0], tap: false }); }
      : null;  // for a list that comes late, while nothing moves
    const [dx, dy] = o.drag, held = c.canvas?.classList?.contains('is-held');
    let eye = look(c, cx, cy, s.open);
    if (dx || dy) {  // round the star the hand turns the ring, away from the star it tilts the plane
      const [px, py] = o.pointer ? [o.pointer[0] - dx / 2, o.pointer[1] - dy / 2] : eye.at(0, -R),
        [X, Y] = eye.back(px, py),
        [X2, Y2] = eye.back(px + dx, py + dy),
        l = max(hypot(X, Y), R * .4),
        by = (X * (Y2 - Y) - Y * (X2 - X)) / l / l * YEAR / TAU;
      s.crank += by;
      if (dt) s.spin = o.pointer ? mix(s.spin, by / (dt + min(s.rest, .1)), .4) : by * 24;
      s.open = clamp(
        s.open + (X * (X2 - X) + Y * (Y2 - Y)) * Y * Y / l ** 4 * eye.si / eye.ci,
        (small ? 28 : 20) * D,
        (small ? 46 : 50) * D
      );
      eye = look(c, cx, cy, s.open);
      s.rest = 0;
      s.aim = o.pointer ? 0 : 3;
    } else {
      if (!held) s.crank += s.spin * dt;
      s.spin *= exp(-dt * (held ? 12 : s.hot ? 9 : 2));
      s.rest += dt;
      s.aim -= dt;
    }
    s.flow += ((s.hot ? 0 : 1) - s.flow) * min(1, dt * 7);
    s.lag += dt * (1 - s.flow);
    const T = time + s.crank - s.lag,
      P = place(s, R, q, T, grow, eye),
      N = P.length,
      line = track(P, R),
      front = P.reduce((a, b) => b.Y < a.Y ? b : a);
    const legs = time / LAP + .35,
      leg = mod(floor(legs), N),
      part = mod(legs, 1),
      gone = mix(line.stops[leg], line.stops[leg + 1], part - .62 * sin(TAU * part) / TAU),
      [X, Y, piece] = line.at(gone),
      [sx, sy] = eye.at(X, Y);
    let hot = o.tap && !o.pointer ? s.hot : null;
    if (o.pointer && (s.rest > .15 || !dt || o.tap)) {
      const [x, y] = o.pointer, [X, Y] = eye.back(x, y);
      let best = small ? 14 : 12;
      for (const b of [...P.flatMap(p => p.moons), ...s.comets]) {
        const d = hypot(b.x - x, b.y - y), of = b.of;
        if (d < best && !(of && b.Y > of.Y && hypot(b.x - of.x, b.y - of.y) < of.r)) { best = d; hot = b; }
      }
      hot ||= P.find(p => hypot(p.x - x, p.y - y) < p.r + 3)
        || P.find(p => hypot(p.X - X, p.Y - Y) < p.H)
        || (hypot(x - cx, y - cy) < R * .235 && (o.tap && P.find(p => p.id === s.hot?.id) || front))
        || null;
    } else if (!hot && (s.aim > 0 || c.canvas?.matches?.(':focus-visible'))) hot = front;
    s.hot = hot;
    if (o.tap && hot) o.go?.(hot.go);
    if (c.canvas?.style) c.canvas.style.cursor = hot && o.pointer ? 'pointer' : '';
    if (s.made?.R !== R) s.made = engrave(w, h, R, q);
    const E = s.made;
    // the sky, the light, the ways of the comets, and the compass, let into the plane
    c.lineCap = 'round';
    c.fillStyle = grey(.3);
    c.fill(E.sky);
    k.glow(cx, cy, R * .62, '255,214,140', .5);
    eye.plane(
      () => stroke(
        .6,
        fade(
          c.createRadialGradient(0, 0, .2, 0, 0, .86),
          [0, 'rgba(188,140,50,.62)'],
          [.35, 'rgba(188,140,50,.26)'],
          [1, 'rgba(188,140,50,0)']
        ),
        E.rays,
        R
      ),
      R
    );
    for (const { A, B, e, beads } of s.comets) {
      c.beginPath();
      c.save();
      c.transform(A[0], A[1], B[0], B[1], cx - A[0] * e, cy - A[1] * e);
      disc(0, 0, 1);
      c.restore();
      stroke(.6, gold(.34));
      c.beginPath();
      for (const [a, b] of beads) disc(cx + A[0] * a + B[0] * b, cy + A[1] * a + B[1] * b, .85 * fine);
      c.fillStyle = gold(.75);
      c.fill();
    }
    eye.plane(
      () => {
        c.arc(0, 0, .245, 0, TAU);
        c.fillStyle = 'rgba(255,253,246,.78)';
        c.fill();
        stroke(.7, BRASS, E.ring, R);
        stroke(.9, BRASS, E.rose, R);
      },
      R
    );
    eye.plane(
      () => {
        c.moveTo(-.05, 0);
        c.lineTo(.166, 0);
        c.moveTo(.2, 0);
        c.arc(.183, 0, .017, 0, TAU);
        c.lineTo(.23, 0);
        stroke(1.1, RED, null, R);
      },
      R,
      0,
      0,
      atan2(Y, X)
    );
    // the plates: brighter towards the star, warm where the ship is
    for (const p of P) {
      const n = 1 - .8 * p.H / R, [x, y] = eye.at(p.X * n, p.Y * n);
      eye.plane(() => disc(p.X, p.Y, p.H));
      c.fillStyle = fade(
        c.createRadialGradient(x, y, 0, x, y, p.H * 1.9),
        [0, 'rgba(255,255,255,.95)'],
        [.45, 'rgba(255,255,255,.62)'],
        [1, 'rgba(178,197,230,.5)']
      );
      c.fill();
    }
    eye.plane(() => {
      for (const p of P) disc(p.X, p.Y, p.H);
    });
    c.fillStyle = fade(c.createRadialGradient(sx, sy, 0, sx, sy, R * .32), [0, 'rgba(255,190,84,.55)'], [
      1,
      'rgba(255,200,110,0)'
    ]);
    c.fill();
    for (const p of P)
      if (!p.moons.length) {
        const { hh, mm } = clock(Date.now()),
          hand = p.id === 'now' ? (hh / 24 + mm / 1440 - .5) * TAU : p.id === 'signal' ? T * BEATS / 4 * TAU : null;
        eye.plane(
          () => {
            stroke(.55, grey(.46), E.dials[p.id][0], p.H);
            c.fillStyle = grey(.85);
            c.fill(E.dials[p.id][1]);
            if (hand !== null) {
              c.moveTo(0, 0);
              c.lineTo(.95 * cos(hand), .95 * sin(hand));
              stroke(1.1, RED, null, p.H);
            }
          },
          p.H,
          p.X,
          p.Y,
          p.id === 'now' ? p.a + PI : p.a + T * .05
        );
      }
    const marks = (x, y, r, a, b, n, long) => {
      c.beginPath();
      c.arc(x, y, r - long / 2, a, b);
      c.setLineDash([.8, max(.2, TAU / n * (r - long / 2) - .8)]);
      c.lineWidth = long;
      c.stroke();
    };
    eye.plane(() => {
      c.lineCap = 'butt';
      c.strokeStyle = grey(.5);
      line.way.forEach(([x, y, r, a, b], i) => {
        if (i % 5 === 2) for (const [n, long] of [[288, 3], [72, 6]]) marks(x, y, r, a, b, n, long * q);
      });
      for (const p of P)
        if (p.moons.length)
          for (const [n, long] of [[72, 2.4], [12, 4.5]]) marks(p.X, p.Y, p.H, p.a, p.a + TAU, n, long * q * p.m);
    });
    eye.plane(() => {
      for (const p of P) for (const n of p.moons) if (n.groove) disc(p.X, p.Y, n.r);
    });
    stroke(.6, grey(.3));
    eye.plane(() => {
      for (const p of P) for (const n of p.moons) if (n.edge > 0) disc(p.X, p.Y, n.edge);
    });
    stroke(.7, gold(.8));
    // the shadow of a ball lies in the grooves of its plate: an ellipse a long and b wide, its middle s away; every
    // groove ends where it leaves the ellipse
    for (const [s, a, b, width, ink] of [[1, 1.2, .84, .8, .34], [.8, .85, .56, .9, .4]]) {
      eye.plane(() => {
        for (const p of P)
          for (let g = .3; g < s + a; g += 2.5 * q * p.m / p.r) {
            const A = g * g * (1 / a ** 2 - 1 / b ** 2),
              B = -2 * g * s / a ** 2,
              d = B * B - 4 * A * (s * s / a ** 2 + g * g / b ** 2 - 1),
              half = d < 0 ? PI : acos(clamp((-B - sqrt(d)) / (2 * A), -1, 1));
            if (half) disc(p.X, p.Y, g * p.r, p.a - half, p.a + half);
          }
      });
      stroke(width, grey(ink));
    }
    // the brass edge, and the line of the ship, stronger in front
    eye.plane(() => {
      for (const p of P) {
        const [g, half, side] = p.in;
        for (const v of [1, -1]) {
          const t = p.a + v * half;
          disc(g * cos(t), g * sin(t), p.f, t, p.a + v * (side - PI));
        }
        if (p !== hot) disc(p.X, p.Y, p.H + 2.6 * q);
      }
    });
    stroke(.7, gold(.85));
    P.forEach((p, i) => {
      eye.plane(() => {
        for (const a of line.way.slice(i * 5 + 1, i * 5 + 4)) disc(...a);
        disc(p.X, p.Y, p.H);
      });
      stroke(1.05 - .3 * p.Y / R, INK);
    });
    if (hot?.H) { eye.plane(() => disc(hot.X, hot.Y, hot.H + 2.6 * q)); stroke(1.3, RED); }
    if (hot?.of) { eye.plane(() => disc(hot.of.X, hot.of.Y, hot.r)); stroke(1, BRASS); }
    c.lineCap = 'round';
    const tail = Array.from({ length: 30 }, (_, i) => eye.at(...line.at(gone - i * R * .03).slice(0, 2)));
    for (const n of [30, 18, 9]) k.taper(tail.slice(0, n), 3.4 * fine, .2, 'rgba(236,172,66,.45)');
    const moons = (p, near) => { // each with its phase
      const e = (small ? 2.8 : 3.8) * q * p.m, list = p.moons.filter(n => n.big && n.Y < p.Y === near);
      if (!list.length) return;
      c.beginPath();
      for (const n of list) disc(n.x, n.y, e * n.big);
      c.fillStyle = INK;
      c.fill();
      c.beginPath();
      for (const n of list) {
        const f = max(0, e * n.big - .7),
          l = hypot(n.X, n.Y),
          v = eye.view(-n.X / l, -n.Y / l, .1),
          a = atan2(v[1], v[0]),
          z = clamp(v[2], -1, 1);
        disc(n.x, n.y, f, a - PI / 2, a + PI / 2);
        c.ellipse(n.x, n.y, f * abs(z), f, a, PI / 2, z > 0 ? PI * 1.5 : -PI / 2, z < 0);
      }
      c.fillStyle = '#fff';
      c.fill();
    };
    for (const p of [...P, { Y, ship: 1 }, { Y: 0 }].sort((a, b) => b.Y - a.Y))
      if (p.id) {
        moons(p, false);
        planet(k, p, s, T, eye, stroke);
        moons(p, true);
      } else if (p.ship) { k.glow(sx, sy, 26 * q, '255,206,120', .85); k.star(sx, sy, 13 * q, RED); } else {
        const h = R * .17, y = cy - h;
        k.glow(cx, y, R * .24, '255,226,160', .9);
        c.beginPath();
        fourStar(c, cx, y, h, h * .36);
        c.fillStyle = fade(c.createRadialGradient(cx, y, 0, cx, y, h), [0, '#fffdf2'], [.3, '#ffe9b4'], [
          1,
          '#d9a94e'
        ]);
        c.fill();
        stroke(.8, BRASS);
      }  // from far to near: planets with their moons, the ship, the star in the middle
    // a straight tail of gas, away from the star, and one of dust that lags behind; both grow near the star
    for (const { x, y, d, go2 } of s.comets) {
      const l = hypot(...d) / R,
        m = min(.55, .15 / l ** 1.3) / l,
        u = d[0] * m,
        v = d[1] * m,
        long = hypot(u, v),
        n = long / hypot(...go2);
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const b = (.06 + i * .055) * n, e = 1 - i * .055;
        c.moveTo(x, y);
        c.quadraticCurveTo(x + u * .5 * e, y + v * .5 * e, x + u * e - go2[0] * b, y + v * e - go2[1] * b);
      }
      stroke(.6, fade(c.createRadialGradient(x, y, 0, x, y, long * 1.05), [0, gold(.95)], [1, gold(0)]));
      c.beginPath();
      for (const i of [-.03, 0, .03]) { c.moveTo(x, y); c.lineTo(x + u * 1.2 - v * i, y + v * 1.2 + u * i); }
      stroke(.7, fade(c.createRadialGradient(x, y, 0, x, y, long * 1.25), [0, grey(.7)], [1, grey(0)]));
      k.glow(x, y, 10 * q, '255,214,140', .8);
      k.star(x, y, 7 * q, INK);
    }
    // the names: a box is [x, y, half its width, half its height]; room is 1 where a name stands free and 0 where it
    // would touch
    const size = small ? 12 : 13,
      half = (t, size) => { c.font = `560 ${size}px ${FACE}`; return c.measureText(t).width / 2; },
      low = sqrt(sr * sr + eye.si ** 2 * cr * cr),
      aside = sr * cr * eye.ci ** 2 / low,
      pale = p => !hot || hot === p || hot.of === p ? 1 : .45;
    const tags = [],
      room = (x, y, wide, boxes) => min(
        1,
        ...boxes.map(([u, v, a, b = 7]) => smooth(1, 8, max(abs(u - x) - wide - a, abs(v - y) - 7 - b)))
      );
    if (hot && !hot.H) {
      let t = hot.name;
      while (half(t, size + 1) * 2 > w - 8 && / /.test(t)) t = t.replace(/[,.]? [^ ]*$/, '') + '…';
      const wide = half(t, size + 1), up = small ? 40 : 24, d = hot.y > up + 10 ? -1 : 1;
      tags.push([clamp(hot.x, wide + 4, w - wide - 4), hot.y + d * up, wide, 7, t, d]);
    }
    const names = P.map(p => { // below the plate in front, above plate or ball at the back, and clear of the ring
      let e = s.side[p.id];
      if (!e || p.Y * e.d > .1 * R) e = s.side[p.id] = { d: p.Y < 0 ? 1 : -1, at: e ? time : -9 };
      const wide = half(p.name, size),
        t = clamp(p.X / R, -1, 1),
        side = sign(p.u - cx),
        rim = p.v - p.H * low,
        top = p.y - p.r,
        y = clamp(e.d > 0 ? p.v + p.H * low + 10 + 8 * q : min(rim, top) - 13, 9, h - 9);
      let x = mix(p.x, p.u - e.d * p.H * aside * .8, e.d > 0 ? 1 : smooth(-8, 8, top - rim)) + t * abs(t) * wide;
      for (let i = 0; i < 3; i++) x += side * max(0, 1.05 * R - hypot(...eye.back(x - side * wide, y)));
      x = clamp(x, wide + 4, w - wide - 4);
      c.globalAlpha = p.part * pale(p) * (dt ? smooth(0, .6, time - e.at) : 1) * room(x, y, wide, tags);
      k.text(p.name, x, y, { size, weight: 560, align: 'center', colour: hot === p ? RED : INK });
      return [x, y, wide];
    });
    if (!small)
      for (const f of s.comets)
        if (f !== hot) {  // four places beside a comet; the best one is free, off the ring, and away from the tail
          const wide = half(f.name, 12),
            boxes = [
              ...tags,
              ...names,
              [cx, cy - .06 * R, .22 * R, .28 * R],
              ...P.map(p => [p.u, p.v, p.H * .97, p.H * low])
            ],
            spot = i => [f.x + (i & 1 ? -1 : 1) * (10 + wide), f.y + (i & 2 ? -11 : 11)];
          const free = i => {
              const [x, y] = spot(i), off = [-1, 0, 1].map(e => hypot(...eye.back(x + e * wide, y)) / R - 1);
              return x - wide < 4 || x + wide > w - 4 || min(...off) * max(...off) < 0
                ? 0
                : min(room(x, y, wide, boxes), smooth(.05, .1, min(...off.map(abs))));
            },
            worth = i => free(i) - .2 * ((i & 1 ? -1 : 1) * f.d[0] > 0) - .1 * ((i & 2 ? -1 : 1) * f.d[1] > 0);
          if (worth(f.spot) < .75) {
            const best = [0, 1, 2, 3].reduce((a, b) => worth(b) > worth(a) ? b : a);
            if (worth(best) > worth(f.spot) + .15) { f.spot = best; f.at = time; }
          }
          c.globalAlpha = min(pale(f), smooth(.3, .7, free(f.spot)), dt ? smooth(0, .6, time - f.at) : 1);
          k.text(f.name, ...spot(f.spot), { size: 12, colour: SOFT, align: 'center' });
        }
    c.globalAlpha = 1;
    for (const [x, y, , , t, d] of tags) {
      k.ring(hot.x, hot.y, 6.5 * q, { width: 1.2, colour: RED });
      k.line([[hot.x, hot.y + d * 6.5 * q], [hot.x, y - d * 9]], .8, RED);
      k.text(t, x, y, { size: size + 1, weight: 560, align: 'center' });
    }
    const soft = { size: 12, colour: SOFT, halo: false },
      there = piece % 4 === 0,
      near = P[(leg + (piece ? 1 : 0)) % N],
      said = near.id === 'ship'
        ? `The ship ${there ? 'meets' : 'is on its way to'} itself`
        : `The ship is ${there ? 'at' : 'on its way to'} ${near.name}`;
    c.font = `500 12px ${FACE}`;
    const [left, right] = sides(w, small), x = right - c.measureText(said).width, y = h - 10;
    const out = P.reduce((a, p) => a + p.moons.filter(n => n.big > .5).length, 0);
    c.globalAlpha = room(24, 26, 24, tags.map(([x, y, a]) => [x, y, a, 20]));
    k.text(
      `${s.pages && grow < 1 ? min(s.pages, N + out + s.comets.length) : s.pages || N}`,
      left,
      small ? 16 : 22,
      { size: small ? 24 : 34, weight: 300, halo: false }
    );
    k.text(s.pages ? 'pages' : 'scenes', left, small ? 36 : 50, soft);
    c.globalAlpha = 1;
    k.text(near.han, right, y - (small ? 20 : 27), { han: true, size: small ? 16 : 22, align: 'right', halo: false });
    k.star(x - 9, y, 6.5, RED);
    // what the instrument reads: the pages, where the ship is, what is in the sky or under the hand
    k.text(said, x, y, soft);
    if (!small)
      k.text(
        hot ? (w > 560 && globalThis.location?.host || '') + hot.go
          : s.pages ? `${count(N, 'planet')}, ${count(out, 'moon')}, ${count(s.comets.length, 'comet')}`
          : '',
        left,
        y,
        soft
      );
  }
};
// V: where the axis points, seen from here; L: where the light comes from, with a little help from the reader's side
function planet(k, p, s, T, eye, stroke) {
  const { c } = k, { x, y, r } = p, turn = -T * .25;
  if (r < 2) return;
  k.line([[p.u, p.v], [x, y]], 1.4, BRASS);
  const V = eye.view(sin(p.lean) * cos(p.to), sin(p.lean) * sin(p.to), cos(p.lean)),
    z = V[2],
    cz = sqrt(1 - z * z),
    t = atan2(V[0], -V[1]),
    ct = cos(t),
    st = sin(t),
    l = eye.view(-cos(p.a), -sin(p.a), .1).map((v, i) => v + [-.05, -.1, .5][i]),
    L = l.map(v => v / hypot(...l));
  const spot = (f, l, q = 1) => {
      const a = sin(f), b = cos(f) * cos(l), d = cos(f) * sin(l);
      return [
        x + r * q * (a * V[0] + b * ct - d * z * st),
        y + r * q * (a * V[1] + b * st + d * z * ct),
        a * z + d * cz
      ];
    },
    axis = (f, l) => { const n = spot(f, l); return [(n[0] - x) / r, (n[1] - y) / r, n[2]]; };
  const patch = (f, l, a, b, colour) => {
      const [X, Y, Z] = spot(f * D, l);
      if (Z > .1) {
        c.beginPath();
        c.ellipse(X, Y, r * a * Z, r * b, t, 0, TAU);
        c.fillStyle = colour;
        c.fill();
      }
    },
    whole = () => { c.beginPath(); c.arc(x, y, r, 0, TAU); },
    inside = draw => {
      c.save();
      whole();
      c.clip();
      draw();
      c.restore();
    };
  const hoop = (q, part, A = V) => {
      const s = A[2] < 0 ? -1 : 1, t = atan2(A[0] * s, -A[1] * s), d = part < 0 ? -1 : 1;
      c.moveTo(x + d * r * q * cos(t), y + d * r * q * sin(t));
      c.ellipse(x, y, r * q, r * q * abs(A[2]), t, part < 0 ? PI : 0, part > 0 ? PI : TAU);
    },
    hoops = (Q, part, width, colour, A) => {
      c.beginPath();
      for (const q of Q) hoop(q, part, A);
      stroke(width, colour);
    };
  const belt = (f, front) => {
    const a = sin(f * D) * r, b = cos(f * D) * r, d = z < 0 === front ? PI : 0;
    c.moveTo(x + a * V[0] + b * cos(t + d), y + a * V[1] + b * sin(t + d));
    c.ellipse(x + a * V[0], y + a * V[1], b, b * abs(z), t, d, d + PI);
  };  // rings and circles of latitude: the half in front, the half behind
  const ball = (dark = '#7f90ba', light = '#fff') => {
    whole();
    c.fillStyle = fade(
      c.createRadialGradient(
        x + L[0] * r * .6, y + L[1] * r * .6, r * .05, x + L[0] * r * .2, y + L[1] * r * .2, r * 1.18
      ),
      [0, light],
      [.45, p.tint],
      [1, dark]
    );
    c.fill();
  };
  // circles of latitude: the less light, the longer and the stronger the lines; they are kept until the light has
  // moved a quarter of a degree
  const hatch = () => {
    const key = [p.a * 230, eye.si * 300, r * 4].map(round).join();
    let kept = s.lines[p.id];
    if (kept?.key !== key) {
      const n = max(7, round(r / 1.55)),
        ul = ct * L[0] + st * L[1],
        vl = z * (ct * L[1] - st * L[0]) + cz * L[2],
        night = wrap(atan2(vl, ul) + PI / 2);
      kept = s.lines[p.id] = { key, paths: HATCH.map(() => new Path2D()) };
      for (let i = 0; i < n; i++) {
        const f = asin(-.985 + 1.97 * (i + .5) / n),
          e = cos(f),
          X = sin(f) * V[0],
          Y = sin(f) * V[1],
          A = acos(clamp(-z * tan(f) / cz, -1, 1)),
          base = sin(f) * (V[0] * L[0] + V[1] * L[1] + z * L[2]);
        if (A > .03)
          HATCH.forEach(([light], j) => {
            const H = PI - acos(clamp((light - base) / e / hypot(ul, vl), -1, 1));
            if (H > .01)
              for (const d of [night, night > 0 ? night - TAU : night + TAU]) {
                const lo = PI / 2 + max(-A, d - H), hi = PI / 2 + min(A, d + H), a = cos(lo), b = sin(lo) * z;
                if (hi > lo + .02) {
                  kept.paths[j].moveTo(X + e * (a * ct - b * st), Y + e * (a * st + b * ct));
                  kept.paths[j].ellipse(X, Y, e, e * abs(z), t, z < 0 ? -lo : lo, z < 0 ? -hi : hi, z < 0);
                }
              }
          });
      }
    }
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    c.lineCap = 'round';
    HATCH.forEach(([, width, ink], j) => stroke(width, grey(ink), kept.paths[j], r));
    c.restore();
    whole();
    stroke(.9, INK);
  };
  switch (p.id) {
    case 'home': {
      const stand = axis(0, .5);
      hoops([1.22], -1, 1, BRASS, stand);
      ball();
      hatch();
      for (let i = 0; i < 4; i++) hoops([1], 1, .5, grey(.35), axis(0, turn + i * PI / 4));
      hoops([1.22], 1, 1.2, BRASS, stand);
      for (const d of [1.22, -1.22]) k.dot(x + V[0] * r * d, y + V[1] * r * d, 1.6, BRASS);
      break;
    }
    case 'repos':
      ball('#a08a62');
      inside(() => {
        for (const [f, wide] of [[-42, .1], [-17, .17], [12, .12], [38, .15], [60, .08]]) {
          c.beginPath();
          belt(f, true);
          stroke(wide * r, gold(.4));
        }
      });
      hatch();
      patch(-22, turn, .17, .1, RED);
      break;
    case 'writing': {
      const lines = [1.32, 1.41, 1.5, 1.59, 1.76, 1.85, 1.94];
      hoops(lines, -1, .6, grey(.55));
      ball();
      hatch();
      hoops(lines, 1, .6, grey(.9));
      break;
    }
    case 'ship':
      hoops([1.36, 1.5], -1, .8, BRASS);
      ball();
      hatch();
      hoops([1.36, 1.5], 1, 1, BRASS);
      for (let i = 0; i < 8; i++) {
        const a = spot(0, turn + i * PI / 4, 1.43);
        if (a[2] > 0 || hypot(a[0] - x, a[1] - y) > r) k.dot(a[0], a[1], 1.3, INK);
      }
      break;
    case 'signal': {
      const waves = (part, ink) => {
        for (let i = 0; i < 4; i++) {
          const far = (i + mod(T * BEATS, 1)) / 4;
          hoops([1.14 + .8 * far], part, 1.4 - 1.1 * far, grey(ink * sqrt(1 - far)));
        }
      };
      waves(-1, .6);
      ball();
      hatch();
      waves(1, 1);
      break;
    }  // one leaves with every beat
    case 'now':
      ball('#8b6f86');
      inside(() => {
        for (const [f, l, a, b] of [[6, 0, .36, .2], [-20, 2, .5, .14], [24, 4.1, .4, .12]])
          patch(f, turn + l, a, b, 'rgba(122,72,60,.3)');
        c.beginPath();
        c.ellipse(x + V[0] * r * .93, y + V[1] * r * .93, r * .36, r * .36 * abs(z), t, 0, TAU);
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.fill();
      });
      hatch();
      break;
    // an armillary sphere: equator, tropics, two circles through the poles, the earth in the middle, and the sun on
    // its way through the year
    case 'models': {
      const e = 23.44,
        u = T * .2,
        path = axis((90 - e) * D, turn - PI / 2),
        sun = spot(asin(sin(e * D) * sin(u)), turn + atan2(cos(e * D) * sin(u), cos(u))),
        dot = () => k.dot(sun[0], sun[1], 1.8, RED);
      ball('rgba(150,172,214,.7)');
      const cage = (front, width, colour) => {
        c.beginPath();
        for (const f of [-e, 0, e]) belt(f, front);
        for (const l of [0, 1]) hoop(1, front ? 1 : -1, axis(0, turn + l * PI / 2));
        stroke(width, colour);
      };
      cage(false, .5, grey(.4));
      hoops([1], -1, 1, gold(.5), path);
      if (sun[2] < 0) dot();
      k.dot(x, y, r * .1, BRASS);
      cage(true, .7, INK);
      hoops([1], 1, 1.5, BRASS, path);
      if (sun[2] >= 0) dot();
      whole();
      stroke(.9, INK);
      break;
    }
    case 'sky': {
      ball('#0f1b45', '#6d8bcc');
      inside(() => {
        c.lineCap = 'butt';
        for (const wide of [.5, .32, .14]) hoops([.93], 1, r * wide, 'rgba(255,255,255,.07)', axis(27.13 * D, turn));
      });
      const e = chance(5);  // the band of the Milky Way, as steep as it is
      for (let i = 0; i < 46; i++) {
        const [X, Y, Z] = spot(asin(e() * 2 - 1), e() * TAU + turn), d = e();
        if (Z > .1) d > .86 ? k.star(X, Y, r * .13 * Z, '#fff') : k.dot(X, Y, .4 + d * .5, 'rgba(255,255,255,.85)');
      }
      whole();
      stroke(.9, INK);
    }
  }
}
