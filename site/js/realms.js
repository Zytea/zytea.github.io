/* A galaxy as on the map of a game: lanes run from star to star, and realms grow along them until they meet. Everything lies in
   the plane of the galaxy, which style sheets turn and tilt together with its picture; here the same is done by hand, so that lines stay
   thin and stars round.

     realms(canvas, tilt, colours)      tilt() gives how it lies at the moment: { x, y, r, turn, lean, far }     its middle and half its width in
                                        pixels, its two angles in degrees, and how far away the eye is
                                        colours: one realm for each. The first one begins at the marked star */
import { PI, RAD, TAU, chance, clamp, glint, mix, smooth } from './draw.js';
import { watch } from './watch.js';

const { abs, atan2, cos, floor, hypot, max, min, sin, sqrt } = Math, N = 460, HOME = [0, .42], REACH = .062, MOST = 46;

/* ---------- the map: stars with about the same room for each, lanes between neighbours, and round each star the land that is nearer to it
   than to any other */
function map() {
  const any = chance(2350), P = [[...HOME]];
  while (P.length < N) {
    let best = null, far = -1;
    for (let k = 0; k < 9; k++) {
      const a = any() * TAU, r = .19 + .68 * any() ** .72, q = [r * cos(a), r * sin(a)];
      let d = 9;
      for (const p of P) d = min(d, hypot(p[0] - q[0], p[1] - q[1]));
      d /= .55 + r;                                                          // farther out they stand farther apart
      if (d > far) { far = d; best = q; }
    }
    P.push(best);
  }
  const dist = (a, b) => hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]),
    near = P.map((_, i) => P.map((_, j) => j).filter(j => j !== i && dist(i, j) < .17).sort((a, b) => dist(i, a) - dist(i, b)).slice(0, 14)),
    lanes = [], ways = P.map(() => []);
  // a lane where no third star is nearer to both ends than they are to each other
  near.forEach((list, i) => list.forEach(j => {
    if (j < i || !near[j].includes(i)) return;
    const d = dist(i, j);
    if (near[i].every(k => k === j || max(dist(i, k), dist(j, k)) >= d * .94)) { lanes.push([i, j]); ways[i].push(j); ways[j].push(i); }
  }));
  const land = P.map((p, i) => {
    let ring = Array.from({ length: 14 }, (_, k) => ({ x: p[0] + REACH * cos(k / 14 * TAU), y: p[1] + REACH * sin(k / 14 * TAU), by: -1 }));
    for (const j of near[i]) {
      const q = P[j], nx = q[0] - p[0], ny = q[1] - p[1], m = (q[0] ** 2 + q[1] ** 2 - p[0] ** 2 - p[1] ** 2) / 2, side = v => v.x * nx + v.y * ny - m, next = [];
      ring.forEach((v, k) => {
        const w = ring[(k + 1) % ring.length], a = side(v), b = side(w), t = a / (a - b), cross = { x: mix(v.x, w.x, t), y: mix(v.y, w.y, t) };
        // by: which star is on the other side of the edge that begins here
        if (a <= 0) next.push(v);
        if (a <= 0 !== b <= 0) next.push({ ...cross, by: a <= 0 ? j : v.by });
      });
      ring = next;
    }
    return ring;
  });
  return { P, lanes, ways, land, any };
}

/* ---------- the realms take one star after the other, always the one that is nearest to where they began, and leave each other
   some at the end. order: [star, realm] */
function growth({ P, ways, any }, n) {
  const owner = new Int8Array(P.length).fill(-1), seeds = [0], order = [];
  while (seeds.length < n) {
    let best = 0, far = -1;
    P.forEach((p, i) => {
      const r = hypot(...p), d = min(...seeds.map(s => hypot(P[s][0] - p[0], P[s][1] - p[1]))) - abs(r - .5) * .6;
      if (d > far) { far = d; best = i; }
    });
    seeds.push(best);
  }
  seeds.forEach((s, k) => { owner[s] = k; order.push([s, k]); });
  for (let turn = 1; turn < MOST; turn++) seeds.forEach((s, k) => {
    let best = -1, d = 9;
    P.forEach((p, i) => {
      if (owner[i] >= 0 || !ways[i].some(j => owner[j] === k)) return;
      const f = hypot(p[0] - P[s][0], p[1] - P[s][1]) * (.8 + any() * .4);
      if (f < d) { d = f; best = i; }
    });
    if (best >= 0) { owner[best] = k; order.push([best, k]); }
  });
  return order;
}

/* ---------- the border of a realm: the edges of its land on whose other side somebody else begins, one after the other, as closed lines.
   Where three lands meet, their corners do not fall together exactly, so the nearest one is the next */
function border(land, mine) {
  const E = [], loops = [];
  land.forEach((ring, i) => {
    if (mine(i)) ring.forEach((p, k) => { if (p.by < 0 || !mine(p.by)) { const q = ring[(k + 1) % ring.length]; if (hypot(p.x - q.x, p.y - q.y) > 1e-4) E.push([p, q]); } });
  });
  while (E.length) {
    const [first, second] = E.pop(), loop = [first, second];
    for (;;) {
      const end = loop.at(-1);
      let best = -1, d = .02;
      E.forEach(([p], i) => { const f = hypot(p.x - end.x, p.y - end.y); if (f < d) { d = f; best = i; } });
      if (best < 0 || hypot(first.x - end.x, first.y - end.y) < d) break;
      loop.push(E.splice(best, 1)[0][1]);
    }
    if (loop.length > 4) loops.push(loop);
  }
  return loops;
}

export function realms(canvas, tilt, colours) {
  const c = canvas.getContext('2d'), M = map(), n = colours.length, order = growth(M, n), { P, lanes, land, any } = M,
    size = P.map(() => .7 + any() ** 4 * 1.5), tone = P.map(() => ['#fff', '#cfe4ff', '#ffe9c0', '#ffd0c4'][floor(any() * 4)]),
    // small lights that go along the lanes of the realms
    ships = Array.from({ length: 5 * n }, (_, i) => ({ realm: i % n, at: 0, from: -1, to: -1, pace: .35 + any() * .5 })), owner = new Int8Array(N);
  let age = 10, last = 0, w = 0, h = 0, took = 0, borders = [];

  watch(canvas, now => {
    if (last && now - last < 30) return;
    const dt = last ? min(.1, (now - last) / 1000) : 0, W = canvas.clientWidth, H = canvas.clientHeight, k = min(1.75, devicePixelRatio || 1);
    last = now;
    if (!W) return;
    if (w !== W || h !== H) { w = W; h = H; canvas.width = W * k; canvas.height = H * k; }
    const v = tilt(), { x, y, r, far } = v, a = v.turn * RAD, l = v.lean * RAD, ca = cos(a), sa = sin(a), cl = cos(l), sl = sin(l), u = r / 980;
    c.setTransform(k, 0, 0, k, 0, 0);
    c.clearRect(0, 0, W, H);
    if (v.much < .02) return;
    age = min(MOST, age + dt * .9);
    const young = age - floor(age);
    if (floor(age) !== took) {
      took = floor(age);
      owner.fill(-1);
      order.forEach(([star, realm], i) => { if (i < took * n) owner[star] = realm; });
      borders = colours.map((_, q) => border(land, i => owner[i] === q));
    }
    // from the plane of the galaxy to the window
    const lay = (px, py) => {
        const X = (px * ca - py * sa) * r, Y = (px * sa + py * ca) * r, s = far / (far - Y * sl);
        return [x + X * s, y + Y * cl * s, s];
      },
      S = P.map(p => lay(...p)), out = ([X, Y]) => X < -60 || X > W + 60 || Y < -60 || Y > H + 60;
    c.lineCap = c.lineJoin = 'round';

    // ---------- the land of each realm, and its border: a soft line, bright, with light on its inner side
    borders.forEach((loops, q) => {
      const path = new Path2D();
      for (const loop of loops) {
        const p = loop.map(v => lay(v.x, v.y)), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        path.moveTo(...m(p.at(-1), p[0]));
        p.forEach((v, i) => path.quadraticCurveTo(v[0], v[1], ...m(v, p[(i + 1) % p.length])));
        path.closePath();
      }
      c.fillStyle = c.strokeStyle = colours[q];
      c.globalAlpha = .2 * v.much;
      c.fill(path, 'evenodd');
      c.save();
      c.clip(path, 'evenodd');
      for (const [wide, much] of [[30, .1], [17, .16], [8, .32]]) { c.lineWidth = wide * u; c.globalAlpha = much * v.much; c.stroke(path); }
      c.restore();
      c.globalAlpha = v.much;
      c.lineWidth = max(1.2, 2.2 * u);
      c.stroke(path);
    });

    // ---------- the lanes, brighter within a realm
    const open = new Path2D(), own = new Path2D();
    for (const [i, j] of lanes) {
      if (out(S[i]) && out(S[j])) continue;
      const g = owner[i] >= 0 && owner[i] === owner[j] ? own : open;
      g.moveTo(S[i][0], S[i][1]);
      g.lineTo(S[j][0], S[j][1]);
    }
    c.lineWidth = 1;
    c.strokeStyle = '#a9c4ff';
    c.globalAlpha = .26 * v.much;
    c.stroke(open);
    c.strokeStyle = '#fff';
    c.globalAlpha = .44 * v.much;
    c.stroke(own);

    // ---------- the stars, and what travels between them
    P.forEach((_, i) => {
      if (out(S[i])) return;
      const [X, Y, s] = S[i], big = size[i] * s * max(.8, u) * (owner[i] >= 0 ? 1.3 : 1);
      c.fillStyle = tone[i];
      c.globalAlpha = (owner[i] >= 0 ? 1 : .8) * v.much;
      c.beginPath();
      c.arc(X, Y, big, 0, TAU);
      c.fill();
    });
    for (const s of ships) {
      const mine = i => owner[i] === s.realm;
      if (s.from < 0 || !mine(s.from) || !mine(s.to) || (s.at += dt * s.pace) >= 1) {
        const at = s.to >= 0 && mine(s.to) ? s.to : order[s.realm + n * floor(any() * min(took, MOST))]?.[0] ?? -1, on = at < 0 ? [] : M.ways[at].filter(j => mine(j) && j !== s.from);
        [s.from, s.to, s.at] = [at, on.length ? on[floor(any() * on.length)] : M.ways[at]?.find(mine) ?? at, 0];
      }
      if (s.from < 0) continue;
      const A = S[s.from], B = S[s.to], t = smooth(0, 1, s.at), X = mix(A[0], B[0], t), Y = mix(A[1], B[1], t), L = hypot(B[0] - A[0], B[1] - A[1]) || 1, tail = min(9 * u, L * t) / L;
      c.strokeStyle = '#fff';
      c.lineWidth = 2;
      c.globalAlpha = sin(PI * clamp(s.at, 0, 1)) * v.much;
      c.beginPath();
      c.moveTo(X, Y);
      c.lineTo(X - (B[0] - A[0]) * tail, Y - (B[1] - A[1]) * tail);
      c.stroke();
    }
    // a star that has just been taken lights up
    order.slice((took - 1) * n, took * n).forEach(([i]) => {
      if (age >= MOST || out(S[i])) return;
      c.globalAlpha = (1 - young) * v.much;
      c.fillStyle = '#fff';
      c.beginPath();
      glint(c, S[i][0], S[i][1], (10 + 12 * young) * u * S[i][2]);
      c.fill();
    });
    // the star at home
    const [hx, hy, hs] = S[0], big = 52 * max(.6, u) * hs, glow = c.createRadialGradient(hx, hy, 0, hx, hy, big * .7);
    glow.addColorStop(0, '#ffffffe6');
    glow.addColorStop(.25, '#dff1ff88');
    glow.addColorStop(1, '#8fc6ff00');
    c.globalAlpha = v.much;
    c.fillStyle = glow;
    c.beginPath();
    c.arc(hx, hy, big * .7, 0, TAU);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    glint(c, hx, hy, big, .06);
    c.fill();
    c.globalAlpha = 1;
  }, { always: true });
}
