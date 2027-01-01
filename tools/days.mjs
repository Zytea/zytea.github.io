/* The drawings of the Atlas, one for each day that has no painting, and what stands in the sky of two that have one. Every drawing lies on a
   frame of 1600 by 860, like the paintings (.frame in base.css), and is made of layers, so that a layer can move by itself (site/css/atlas.css).
   The comet, the turning stars and the Earth by night are drawn by the browser: site/js/days.js.

     1  small things that all of them use
     2  how something that is built is drawn from points in three dimensions: stage()
     3  the worlds, in the order of the page: signal (Voyager), eclipse, flyby (Apophis), melody, moons (Europa), sunset (Mars), glider (Titan),
        laser (LISA), dusk (Halley), polar (the Pole Star), passing (the golden record) */
import { chance } from '../site/js/draw.js';
import { light } from '../site/js/light.js';
import * as tune from '../site/js/tune.js';
import { hex, lch, turned } from './colour.mjs';
import { inWire } from './han.mjs';
import { picture, star } from './parts.mjs';

/* ==================== 1  small things */
const { PI, abs, cos, hypot, max, min, sin, sqrt } = Math, RAD = PI / 180, TAU = 2 * PI,
  r = v => +v.toFixed(1), clamp = (v, a = 0, b = 1) => min(b, max(a, v)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); },
  span = (n, f) => Array.from({ length: n }, (_, i) => f(i)),
  layer = (cls, inside, defs = '') => `<svg class="draws ${cls}" viewBox="0 0 1600 860" aria-hidden="true">${(defs && `<defs>${defs}</defs>`) + inside}</svg>`.replaceAll('="0.', '=".'),
  stops = list => list.map(([at, colour, a = 1]) => `<stop offset="${at}" stop-color="${colour}"${a < 1 ? ` stop-opacity="${a}"` : ''}/>`).join(''),
  round = (id, x, y, rad, list) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${rad}">${stops(list)}</radialGradient>`,
  along = (id, x1, y1, x2, y2, list) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`,
  // colours from dark to light: [how light, how colourful, hue]
  ramp = (...list) => list.map(c => hex(...c));

/* small stars, in three sizes, each size one path. words: where words stand in a wide window, [left, top, right, bottom], so that no star looks like a full stop.
   The menu and the stem are among them in every world */
const MENU = [905, 0, 1560, 52], STEM = [62, 96, 192, 766];
function stars(seed, many, { x = [0, 1600], y = [0, 860], colour = '#fff', a = .8, words = [] } = {}) {
  const luck = chance(seed), all = [[], [], []];
  for (let i = 0; i < many; i++) {
    const size = luck() < .7 ? 0 : luck() < .75 ? 1 : 2, [u, v] = [x[0] + luck() * (x[1] - x[0]), y[0] + luck() * (y[1] - y[0])];
    if ([MENU, STEM, ...words].every(([left, top, right, bottom]) => u < left || u > right || v < top || v > bottom)) all[size].push(`M${r(u)} ${r(v)}h0`);
  }
  return all.map((d, i) => `<path d="${d.join('')}" stroke="${colour}" stroke-linecap="round" stroke-width="${[1.3, 2.1, 3.2][i]}" opacity="${[a * .6, a * .85, a][i]}"/>`).join('');
}
// waves of all sizes over a plain, -1 to 1
function rough(seed) {
  const any = chance(seed), T = Float32Array.from({ length: 4096 }, () => any() * 2 - 1), ease = t => t * t * (3 - 2 * t),
    at = (x, y) => { const i = Math.floor(x), j = Math.floor(y), s = ease(x - i), t = ease(y - j), q = (a, b) => T[(a * 73 + b * 1013) & 4095]; return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; };
  return (x, y, n = 1) => { let v = 0; for (let k = 0, a = 1; k < n; k++, a *= .5, x = x * 2.03 + 7.1, y = y * 2.03 + 3.7) v += at(x, y) * a; return v; };
}
// a line with fewer points, none of them moved by more than much
function thin(P, much = .3) {
  if (P.length < 3) return P;
  const [a, b] = [P[0], P.at(-1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; let far = 0, at = 0;
  P.forEach((p, i) => { const d = abs((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / l; if (d > far) [far, at] = [d, i]; });
  return far < much ? [a, b] : [...thin(P.slice(0, at + 1), much), ...thin(P.slice(at), much).slice(1)];
}
// a picture that a script has worked out (tools/scenes/land.py, craft.py, corona.py, rock.py), laid on the frame: its left edge, its top and how wide it is there
const laid = (site, name, [x, y, w], cls = '') => picture(site, name, { cls: `laid is-${name}${cls && ' ' + cls}`, sizes: `max(${r(w / 16)}vw, ${r(w / 8.6)}vh)`, style: `--x:${x};--y:${y};--w:${w}` });
/* true captions: small words that stand on a hair line, and a second hair line from there to the thing. The line is part of the drawing, the words are
   text, so that they stay large enough in a small window. to: the place on the thing, at: where the two lines meet, then the words go to the left
   or to the right */
const notes = list => layer('is-notes', `<path fill="none" stroke="currentColor" d="${list.map(({ at, to }) => to ? `M${at.map(r).join(' ')}L${to.map(r).join(' ')}` : '').join('')}"/>`)
  + list.map(({ at: [x, y], text, side = 'right', cls = '' }) => `<p class="note is-${side}${cls && ' ' + cls}" style="--x:${r(x)};--y:${r(y)}" aria-hidden="true">${text}</p>`).join('');

/* ==================== 2  things that are built
   A craft is written down in metres, as points in three dimensions, the way an engineer would do it. stage() says from where one looks at it and
   where its light comes from. part() collects sides, rods, turned bodies and boxes, sorts them by their distance, gives every one the light that
   falls on it, and writes them as SVG. What is far away takes the colour of the air (haze), so that one sees how deep it is. */
const add = (...l) => [0, 1, 2].map(i => l.reduce((s, p) => s + p[i], 0)), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit = a => mul(a, 1 / (hypot(...a) || 1)), mid = (a, b, t = .5) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t),
  // two directions square to d
  across = (d, hint = [0, 0, 1]) => { const a = unit(cross(d, abs(dot(unit(d), hint)) > .95 ? [1, 0, 0] : hint)); return [a, unit(cross(d, a))]; },
  lab = c => { const [l, much, hue] = lch(c); return [l, much * cos(hue * RAD), much * sin(hue * RAD)]; },
  short = (v, n = 10) => String(Math.round(v * n) / n).replace(/^(-?)0\./, '$1.');

/* points on the frame as a path, each one measured from the one before it. A drawing with many points is written in fifths of a unit, as whole numbers:
   that is a third shorter. fifths() brings what is inside it back to its size, so lines and gradients in there are five times as large as well */
const fifth = v => Math.round(v * 5), fifths = inside => `<g transform="scale(.2)">${inside}</g>`;
function path(P, open) {
  let [x, y] = P[0].map(fifth), d = `M${x} ${y}l`, first = true;
  for (const p of P.slice(1)) {
    const [X, Y] = p.map(fifth), a = X - x, b = Y - y;
    if (!a && !b) continue;
    d += (first || a < 0 ? '' : ' ') + a + (b < 0 ? '' : ' ') + b;
    [x, y, first] = [X, Y, false];
  }
  return first ? '' : d + (open ? '' : 'z');
}
// the outline round points on the frame
function hull(P) {
  const p = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]), turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]),
    half = l => { const h = []; for (const q of l) { while (h.length > 1 && turn(h.at(-2), h.at(-1), q) <= 0) h.pop(); h.push(q); } h.pop(); return h; };
  return [...half(p), ...half(p.reverse())];
}

/*   id            the names of its gradients begin with this
     at, scale     where the origin of the thing stands on the frame, and how many units a metre is there
     axes          its x, y, z as one sees them: [to the right, down, away from us]
     eye, middle   how many metres one is away from it, and the place on the frame that one looks at: what is above that is seen from below
     sun, below, fill    where the hard light, the soft light and the weak one come from, as one sees them
     air           the colour of the haze
     shadow(p)     0 to 1: how much of the hard light reaches the place p */
function stage({ id, at, scale, axes, eye, middle = at, sun, below, fill, air, shadow = () => 1 }) {
  const off = [(at[0] - middle[0]) / scale, (at[1] - middle[1]) / scale], sky = lab(air), S = unit(sun), B = unit(below), F = unit(fill), defs = new Map(), ramps = new Map(),
    turn = p => add(mul(axes[0], p[0]), mul(axes[1], p[1]), mul(axes[2], p[2])),
    from = p => { const q = turn(p); return [q[0] + off[0], q[1] + off[1], q[2] + eye]; },                                               // the way from the eye to it
    see = p => { const q = from(p), k = eye / q[2]; return [middle[0] + scale * k * q[0], middle[1] + scale * k * q[1], q[2], k]; },
    facing = (p, n) => dot(turn(n), from(p)) < 0;
  // how much light falls on the place p of a side that looks towards n
  const lit = (p, n, { key = 1, soft = .62, base = 0, both = true } = {}) => {
    let N = turn(n);
    if (both && dot(N, from(p)) > 0) N = mul(N, -1);
    return clamp(base + soft * (.5 + .5 * dot(N, B)) ** 1.3 + .2 * max(0, dot(N, F)) + key * max(0, dot(N, S)) * shadow(p));
  };
  const colour = (list, v, h = 0) => {
      const i = clamp(v) * (list.length - 1), a = min(list.length - 2, Math.floor(i)), t = i - a, A = ramps.get(list) || (ramps.set(list, list.map(lab)), ramps.get(list)),
        c = [0, 1, 2].map(j => (A[a][j] + (A[a + 1][j] - A[a][j]) * t) * (1 - h) + sky[j] * h);
      return hex(c[0], hypot(c[1], c[2]), Math.atan2(c[2], c[1]) / RAD);
    },
    step = v => Math.round(clamp(v) * 24) / 24;                                                                                         // equal colours can share a path
  // a gradient is written once, however often it is used, and without the colours that lie between their neighbours anyway
  const few = list => {
      const v = list.map(([t, c, a]) => [t, ...[1, 3, 5].map(i => parseInt(c.length < 5 ? c[(i + 1) / 2].repeat(2) : c.slice(i, i + 2), 16)), 255 * (a ?? 1)]), keep = new Set([0, v.length - 1]);
      (function split(i, j) {
        let most = 5, k = 0;
        for (let m = i + 1; m < j; m++) { const t = (v[m][0] - v[i][0]) / (v[j][0] - v[i][0] || 1), off = max(...[1, 2, 3, 4].map(q => abs(v[i][q] + (v[j][q] - v[i][q]) * t - v[m][q]))); if (off > most) [most, k] = [off, m]; }
        if (k) { keep.add(k); split(i, k); split(k, j); }
      })(0, v.length - 1);
      return list.filter((_, i) => keep.has(i));
    },
    paint = (kind, where, list) => {
      const text = `<${kind}Gradient id="@" gradientUnits="userSpaceOnUse" ${where}>${few(list).map(([t, c, a]) => `<stop offset="${short(t, 100)}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${short(a, 100)}"`}/>`).join('')}</${kind}Gradient>`;
      if (!defs.has(text)) defs.set(text, id + defs.size.toString(36));
      return `url(#${defs.get(text)})`;
    },
    fade = (a, b, list) => paint('linear', `x1="${fifth(a[0])}" y1="${fifth(a[1])}" x2="${fifth(b[0])}" y2="${fifth(b[1])}"`, list),
    glow = (c, rad, list, f = c) => paint('radial', `cx="${fifth(c[0])}" cy="${fifth(c[1])}" r="${fifth(rad)}" fx="${fifth(f[0])}" fy="${fifth(f[1])}"`, list);

  const part = (haze = 0) => {
    const list = [], put = (z, d, style) => { if (d) list.push({ z, d, style }); return me; }, flat = c => `color="${c}"`;
    const me = {
      // something of one's own, z metres away
      raw: put,
      /* a flat side. n: where it looks to, else that follows from its corners. v: how bright it is, else that follows from its light. closed: it is not
         drawn when it looks away from us */
      face(P, list, { v, n = unit(cross(sub(P[1], P[0]), sub(P.at(-1), P[0]))), closed, haze: h = haze, z = 0, more, by = 1 } = {}) {
        const c = mul(add(...P), 1 / P.length);
        return closed && !facing(c, n) ? me : put(from(c)[2] + z, path(P.map(see)), flat(colour(list, step((v ?? lit(c, n, more)) * by), h)));
      },
      // lines of one colour, w metres thick. They stay together, as far away as the first of them
      lines(all, w, c, { a = 1, z = 0, least = .7 } = {}) {
        const T = all.map(P => P.map(see)), [, , far, k] = T[0][0];
        return put(far + z, T.map(t => path(t, true)).join(''), `fill="none" stroke="${c}" stroke-width="${short(5 * max(least, w * scale * k))}"${a < 1 ? ` opacity="${short(a, 100)}"` : ''}`);
      },
      // a round rod from p to q: dark, with a lighter side, and a light on that. lost: from where to where on its way it goes under in the dark, 0 to 1
      rod(p, q, rad, list, { haze: h = haze, z = 0, v, more, shine = .5, to = rad, lost } = {}) {
        const s = turn(unit(sub(q, p))), A = see(p), C = see(q), dx = C[0] - A[0], dy = C[1] - A[1], l = hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, wa = max(.42, rad * scale * A[3]), wb = max(.42, to * scale * C[3]),
          up = [S[0] - s[0] * dot(s, S), S[1] - s[1] * dot(s, S)], side = Math.sign(up[0] * nx + up[1] * ny) || 1, m = mid(p, q), base = v ?? lit(m, across(sub(q, p))[0], more), bright = shadow(m),
          quad = (f, g) => path([[A[0] + nx * wa * f, A[1] + ny * wa * f], [C[0] + nx * wb * f, C[1] + ny * wb * f], [C[0] + nx * wb * g, C[1] + ny * wb * g], [A[0] + nx * wa * g, A[1] + ny * wa * g]]),
          Z = (A[2] + C[2]) / 2 + z, tint = x => { const c = colour(list, step(x), h); return `${lost ? `fill="${fade(A, C, [[0, c], [lost[0], c], [lost[1], c, 0]])}"` : flat(c)} stroke="none"`; };
        put(Z, quad(-1, 1), tint(base * (wa > .8 ? .6 : 1)));
        if (wa > .8) put(Z - 1e-4, quad(side * -.05, side), tint(base * 1.05 + shine * .4 * (.3 + .7 * bright)));
        if (wa > 1.6) put(Z - 2e-4, quad(side * .46, side * .84), tint(base + shine * (.35 + .65 * bright)));
        return me;
      },
      /* a body as it comes from a lathe: rings [how far along d from p, radius, name]. Round it the light goes over in a gradient; bands with the same
         name share one. Where only the radius changes there is a flat ring */
      lathe(p, d, rings, list, { haze: h = haze, more, z = 0, sides = 26 } = {}) {
        const D = unit(d), [u, w] = across(D), on = (t, rad, i) => add(p, mul(D, t), mul(u, rad * cos(i * TAU / sides)), mul(w, rad * sin(i * TAU / sides))), a = see(p), b = see(add(p, mul(D, .1))), l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
          sq = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l], own = new Map();
        for (let j = 1; j < rings.length; j++) {
          const [t0, r0] = rings[j - 1], [t1, r1, name] = rings[j], Z = from(add(p, mul(D, (t0 + t1) / 2)))[2] + z;
          if (t0 === t1) {
            const n = mul(D, Math.sign(r0 - r1)), c = add(p, mul(D, t0));
            if (facing(c, n)) put(Z, path(span(sides, i => see(on(t0, max(r0, r1), i)))), flat(colour(list, step(lit(c, n, more)), h)));
            continue;
          }
          const N = i => unit(add(mul(u, cos(i * TAU / sides) * (t1 - t0)), mul(w, sin(i * TAU / sides) * (t1 - t0)), mul(D, r0 - r1))), half = i => on((t0 + t1) / 2, (r0 + r1) / 2, i), sees = span(sides, i => facing(half(i), N(i)));
          if (!sees.includes(true)) continue;
          const i0 = sees.findIndex((v, i) => v && !sees[(i + sides - 1) % sides]), all = i0 < 0 ? span(sides + 1, i => i) : span(sees.filter(Boolean).length + 2, k => i0 - 1 + k);
          let fill = name && own.get(name);
          if (!fill) {
            const T = all.map(i => { const q = half(i), e = see(q); return [(e[0] - a[0]) * sq[0] + (e[1] - a[1]) * sq[1], lit(q, N(i), more)]; }).sort((x, y) => x[0] - y[0]), lo = T[0][0], hi = T.at(-1)[0],
              // six places are enough
              at = t => { const x = lo + (hi - lo) * t, k = max(1, T.findIndex(q => q[0] >= x - 1e-6)), [A, C] = [T[k - 1], T[k]]; return mid([A[1], 0, 0], [C[1], 0, 0], clamp((x - A[0]) / (C[0] - A[0] || 1)))[0]; };
            fill = fade([a[0] + sq[0] * lo, a[1] + sq[1] * lo], [a[0] + sq[0] * hi, a[1] + sq[1] * hi], [0, .12, .34, .6, .84, 1].map(t => [t, colour(list, at(t), h)]));
            if (name) own.set(name, fill);
          }
          put(Z, path([...all.map(i => see(on(t0, r0, i))), ...all.reverse().map(i => see(on(t1, r1, i)))]), `fill="${fill}" stroke="none"`);
        }
        return me;
      },
      ball(c, rad, list, { haze: h = haze, more, z = 0 } = {}) {
        const [x, y, far, k] = see(c), R = rad * scale * k, G = unit([S[0] + B[0], S[1] + B[1], 0]), back = q => axes.map(a => dot(a, q)),                // from what one sees to its own axes
          tone = t => { const s = clamp(t, -1, 1), n = back([G[0] * s, G[1] * s, -sqrt(1 - s * s)]); return colour(list, lit(add(c, mul(n, rad)), n, more), h); };
        return put(far + z, `M${fifth(x - R)} ${fifth(y)}a${fifth(R)} ${fifth(R)} 0 1 1 ${2 * fifth(R)} 0a${fifth(R)} ${fifth(R)} 0 1 1 ${-2 * fifth(R)} 0z`,
          `fill="${fade([x - G[0] * R, y - G[1] * R], [x + G[0] * R, y + G[1] * R], [0, .2, .4, .6, .8, 1].map(t => [t, tone(t * 2 - 1)]))}" stroke="none"`);
      },
      // a box: its middle, and three half edges. edge: how bright the lines on its edges are
      box(c, a, b, e, list, { haze: h = haze, more, z = 0, edge } = {}) {
        for (const [x, y, n] of [[a, b, e], [b, e, a], [e, a, b]]) for (const k of [1, -1]) {
          const m = add(c, mul(n, k)), P = [add(m, x, y), add(m, mul(x, -1), y), add(m, mul(x, -1), mul(y, -1)), add(m, x, mul(y, -1))], out = unit(mul(n, k));
          me.face(P, list, { n: out, closed: true, haze: h, more, z });
          if (edge && facing(m, out)) me.lines([[...P, P[0]]], .004, colour(list, edge, h), { z: z - .02, least: .6, a: .8 });
        }
        return me;
      },
      /* a lattice: rails of which each keeps its place q, with frames across them and ties aslant. spot(t, q): the place of a rail t metres along. c: the colours of
         rails, frames and ties */
      lattice(spot, rails, t0, t1, n, w, c) {
        const place = k => t0 + (t1 - t0) * k / n, L = [[], [], []];
        rails.forEach((q, j) => {
          const o = rails[(j + 1) % rails.length];
          L[0].push([spot(t0, q), spot((t0 + t1) / 2, q), spot(t1, q)]);
          for (let k = 0; k <= n; k++) { L[1].push([spot(place(k), q), spot(place(k), o)]); if (k < n) L[2].push(k % 2 ? [spot(place(k), q), spot(place(k + 1), o)] : [spot(place(k), o), spot(place(k + 1), q)]); }
        });
        L.forEach((l, i) => me.lines(l, w * [1, .72, .55][i], c[i], { z: i * .001 }));
        return me;
      },
      svg() {
        const out = [];
        for (const f of list.sort((a, b) => b.z - a.z)) if (out.at(-1)?.style === f.style) out.at(-1).d += f.d; else out.push({ ...f });
        // a flat side has a hair line of its own colour round it, so that no gap shows between two of them
        return `<g fill="currentColor" stroke="currentColor" stroke-width="3.5" transform="scale(.2)">${out.map(f => `<path ${f.style} d="${f.d}"/>`).join('')}</g>`;
      }
    };
    return me;
  };
  return { see, turn, from, facing, lit, colour, part, fade, glow, defs: () => [...defs].map(([text, name]) => text.replace('@', name)).join('') };
}

/* ==================== 3  the worlds */

/* ---------- tonight: Voyager 1 from behind and a little below, with its dish turned to the Earth, which is a point of light in the glow of the
   horizon. z runs from the craft to the Earth; angles go round that axis, and the half from 0 to 180 degrees lies towards us */
const METALS = [ramp([.24, .024, 238], [.37, .027, 236], [.53, .024, 232], [.72, .017, 225], [.90, .009, 200], [.985, .008, 92]),
  ramp([.12, .014, 245], [.19, .02, 240], [.28, .022, 236], [.42, .021, 230], [.66, .014, 210], [.94, .012, 85]),
  ramp([.18, .018, 242], [.32, .022, 236], [.50, .02, 230], [.71, .015, 220], [.94, .008, 90])];

/*   id, at, scale, middle, eye, sun, below, fill, air    as in stage()
     down, away                                           where its dish looks to: so many degrees below the level, to the left, and how much away from us
     home                                                 or the place on the frame that it looks to, for something as far away as the Sun
     dish                                                 how bright the back of the dish is at least, and how much the soft light adds
     hue                                                  by how many degrees the colours of its metals are turned */
export function voyager({ id = 'v', at, scale, away, down, home, hue = 0, middle = [1080, 360], eye = 9, sun = [-.62, .74, -.02], below = [-.45, .88, -.12], fill = [-.7, -.2, -.65], air = '#5d7380', dish: lies = { base: .3, soft: .86 } }) {
  const [WHITE, DARK, METAL] = METALS.map(list => hue ? list.map(c => turned(c, hue)) : list);
  if (home) { const [x, y, z] = unit([(home[0] - middle[0]) / scale / eye, (home[1] - middle[1]) / scale / eye, 1]); [away, down] = [z, Math.atan2(y, -x) / RAD]; }
  // the axis: down so many degrees from the level, and a little away from us
  const s = sqrt(1 - away * away), axis = [-cos(down * RAD) * s, sin(down * RAD) * s, away], side = [sin(down * RAD), cos(down * RAD), 0],
    // the dish is a mirror of 3.7 m whose focus lies 1.24 m before it
    F = 1.24, V = .5, R = 1.85, bowl = rad => V + rad * rad / (4 * F),
    W = stage({
      id, at, middle, scale, axes: [side, cross(axis, side), axis], eye, sun, below, fill, air,
      // seen from so far away, the Sun stands close to the Earth: all that is behind the dish lies in its shadow
      shadow: ([x, y, z]) => { const d = hypot(x, y); return z > bowl(d) + .05 ? 1 : .06 + .94 * smooth(1.6, 2.05, d); }
    }),
    any = chance(1977), dir = (f, z = 0) => [cos(f * RAD), sin(f * RAD), z], on = (f, d, z) => [d * cos(f * RAD), d * sin(f * RAD), z], U = [0, 0, 1],
    back = (f, d) => unit([cos(f * RAD) * d / (2 * F), sin(f * RAD) * d / (2 * F), -1]), skin = (f, d) => on(f, d, bowl(d)), seen = (f, d) => W.facing(skin(f, d), back(f, d));

  /* the back of the dish. The light goes over it in one gradient, whose direction and stops follow from the light on a few hundred places of it */
  const dish = W.part(), places = [];
  for (let d = .1; d <= R + .001; d += .125) for (let f = 0; f < 360; f += 7.5) places.push({ p: W.see(skin(f, d)), v: seen(f, d) ? W.lit(skin(f, d), back(f, d), lies) : null });
  const shape = hull(places.map(q => q.p)), all = places.filter(q => q.v != null), mean = g => all.reduce((s, q) => s + g(q), 0) / all.length, mx = mean(q => q.p[0]), my = mean(q => q.p[1]), mv = mean(q => q.v),
    by = (g, h) => mean(q => g(q) * h(q)), X = q => q.p[0] - mx, Y = q => q.p[1] - my, L = q => q.v - mv, gx = by(X, L) * by(Y, Y) - by(Y, L) * by(X, Y), gy = by(Y, L) * by(X, X) - by(X, L) * by(X, Y), e = [gx / hypot(gx, gy), gy / hypot(gx, gy)],
    how = p => (p[0] - mx) * e[0] + (p[1] - my) * e[1], lo = min(...shape.map(how)), hi = max(...shape.map(how));
  dish.raw(9, path(shape), `fill="${W.fade([mx + e[0] * lo, my + e[1] * lo], [mx + e[0] * hi, my + e[1] * hi], span(9, k => {
    const near = all.map(q => [Math.exp(-((((how(q.p) - lo) / (hi - lo) - k / 8) / .07) ** 2)), q.v]), w = near.reduce((s, [a]) => s + a, 0);
    return w > .01 && [k / 8, W.colour(WHITE, near.reduce((s, [a, v]) => s + a * v, 0) / w)];
  }).filter(Boolean))}" stroke="none"`);
  // it is made of panels, and no two of them are quite the same
  const tones = [[], [], []];
  for (let k = 0; k < 24; k++) for (const [d0, d1] of [[.98, 1.5], [1.5, 1.83], [.5, .98]]) {
    const f = span(4, i => k * 15 + 4 + i * 5), t = Math.floor(any() * 4);
    if (t < 3 && f.every(g => seen(g, d1) && seen(g, d0))) tones[t].push(path([...f.map(g => W.see(skin(g, d0))), ...f.reverse().map(g => W.see(skin(g, d1)))]));
  }
  tones.forEach((d, t) => dish.raw(8, d.join(''), `color="${['#101a22', '#f3f6f6', '#101a22'][t]}" stroke="none" opacity="${[.07, .06, .035][t]}"`));
  // the body stands close behind it: there it gets dark
  for (const d of [1.25, 1.1, .96, .82, .7, .6]) dish.raw(7, path(hull(span(48, i => W.see(skin(i * 7.5, d))))), 'color="#0f1920" stroke="none" opacity=".07"');
  // 24 ribs, each with its shadow beside it and a light on its back
  const shade = [], lights = [[], [], []];
  for (let k = 0; k < 24; k++) {
    const f = k * 15 + 4, steps = [.98, 1.06, 1.18, 1.34, 1.5, 1.66, 1.84].filter(d => seen(f, d));
    if (steps.length < 2) continue;
    const foot = steps.map(d => W.see(skin(f, d))), top = steps.map(d => W.see(add(skin(f, d), mul(back(f, d), .006 + .058 * smooth(.96, 1.2, d) * (1 - ((d - .98) / .9) ** 1.6 * .86))))), up = W.turn(back(f, 1.7))[1];
    shade.push(path([...foot, ...steps.map(d => W.see(skin(f + 1.1 + 1.3 / d, d))).reverse()]));
    lights[up > .25 ? 0 : up > -.1 ? 1 : 2].push(path(top, true));
    dish.raw(5.5, path([...foot, ...top.toReversed()]), `color="${W.colour(WHITE, Math.round(W.lit(skin(f, 1.6), dir(f + 90), { base: .2, soft: .62 }) * 14) / 14)}" stroke="none"`);
  }
  dish.raw(6, shade.join(''), 'color="#13202a" stroke="none" opacity=".3"');
  lights.forEach((d, t) => dish.raw(5, d.join(''), `fill="none" stroke="#fdfcf8" stroke-width="${[5.5, 4.5, 4][t]}" opacity="${[.9, .6, .34][t]}"`));
  // two rings that keep it stiff
  const arc = (d, o) => { const f = span(145, i => (i * 2.5 + 180) % 360).filter(g => seen(g, d)), gap = f.findIndex((g, i) => i && (g - f[i - 1] + 360) % 360 > 3), l = gap > 0 ? [...f.slice(gap), ...f.slice(0, gap)] : f; return path(l.map(g => W.see(add(skin(g, d), mul(back(g, d), o)))), true); };
  for (const d of [.98, 1.5]) dish.raw(4.5, arc(d + .035, 0), 'fill="none" stroke="#13202a" stroke-width="17" opacity=".28"').raw(4, arc(d, .03), 'fill="none" stroke="#fdfcf8" stroke-width="8" opacity=".62"');
  // the rim, which fades where it goes behind the bowl
  const zr = bowl(R), edge = (d, z) => span(145, i => i * 2.5).filter(f => W.facing(on(f, R, zr), dir(f, -.5))).map(f => W.see(on(f, d, z))), lip = edge(R + .012, zr + .02),
    soft = c => W.fade(lip[0], lip.at(-1), [[0, c, 0], [.05, c, .75], [.12, c, 1], [.9, c, 1], [.97, c, .75], [1, c, 0]]);
  for (const [d, z, w, c, more = ''] of [[R + .012, zr + .03, 75, '#e6eff1', ` opacity=".5" filter="url(#${id}-soft)"`], [R, zr - .012, 27, '#8ea1ad'], [R + .012, zr + .012, 16, '#eff3f2'], [R + .012, zr + .034, 6.5, '#ffffff']])
    dish.raw(1, path(edge(d, z), true), `fill="none" stroke="${soft(c)}" stroke-width="${w}"${more}`);

  // between the dish and the body
  const neck = W.part();
  neck.lathe([0, 0, 0], U, [[.2, .56, 'a'], [.42, .46, 'b'], [.56, .36, 'c']], DARK, { more: { base: .04 } });
  for (let i = 0; i < 10; i++) for (const o of [0, 36]) neck.rod(on(i * 36 + o, .86, .235), skin(i * 36 + 18, .98), .018, WHITE, { more: { base: .1 } });

  // the body with its ten bays: shutters that let heat out, foil, and on the bay that looks at us the record
  const body = W.part(), T = .936, H = .235, corner = (i, z) => on(i * 36, T, z), wide = 2 * T * sin(18 * RAD),
    bay = (i, u, v, out = 0) => add(mid(corner(i, 0), corner(i + 1, 0), .5 + u / wide), [0, 0, v], mul(dir(i * 36 + 18), out)), quad = (i, u0, v0, u1, v1, o) => [bay(i, u0, v0, o), bay(i, u1, v0, o), bay(i, u1, v1, o), bay(i, u0, v1, o)];
  for (let i = 0; i < 5; i++) {
    const n = dir(i * 36 + 18);
    if (!W.facing(bay(i, 0, 0), n)) continue;
    body.face([corner(i, -H), corner(i + 1, -H), corner(i + 1, H), corner(i, H)], DARK, { n, z: .04, more: { base: .1 } });
    if (i === 1 || i === 3) {
      body.face(quad(i, -.24, -.195, .24, .195, .012), METAL, { n, more: { base: .02 }, z: .02 });
      const slats = [[], [], []];
      for (let k = 0; k < 12; k++) for (const o of [-.115, .115]) slats[k % 4 === 2 ? 2 : any() < .4 ? 1 : 0].push(path(quad(i, o - .1, -.18 + k * .0305, o + .1, -.161 + k * .0305, .02).map(W.see)));
      slats.forEach((d, t) => body.raw(W.see(bay(i, 0, 0))[2] - .02, d.join(''), `color="${W.colour(METAL, [.52, .66, .88][t] * (i === 1 ? 1 : .86))}" stroke="none"`));
    } else if (i !== 2) {
      const a = 7, b = 5, crumpled = (k, n) => k % n ? (any() - .5) * .06 : 0, M = span(a + 1, j => span(b + 1, k => bay(i, -.275 + j * .55 / a + crumpled(j, a), -.22 + k * .44 / b + crumpled(k, b), .012 + any() * .035)));
      for (let j = 0; j < a; j++) for (let k = 0; k < b; k++) for (const t of any() < .5 ? [[[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 1], [0, 1]]] : [[[0, 0], [1, 0], [0, 1]], [[1, 0], [1, 1], [0, 1]]])
        body.face(t.map(([c, d]) => M[j + c][k + d]), DARK, { by: 1.1, more: { base: .34 * any() ** 2.4 } });
    } else body.face(quad(i, -.25, -.2, .25, .2, .012), DARK, { n, v: .3, z: .02 });
    body.lines([[corner(i, -H), corner(i, H)], [corner(i + 1, -H), corner(i + 1, H)]], .014, W.colour(METAL, .8), { z: -.04 });
    body.lines([[corner(i, H), corner(i + 1, H)]], .02, W.colour(WHITE, .84), { z: -.04 });
    body.lines([[corner(i, -H), corner(i + 1, -H)]], .016, W.colour(WHITE, .56), { z: -.04 });
    // small thrusters on some of the edges
    if (i % 2) for (const v of [-.1, .02]) body.lathe(add(corner(i, v), mul(dir(i * 36), .01)), dir(i * 36 + 30, .1), [[0, 0], [0, .022], [.05, .022, 'a'], [.055, .014, 'b'], [.1, .034, 'c'], [.1, 0]], METAL, { sides: 10, z: -.06 });
  }
  // the side that looks away from the Earth: beams, the round tank in the middle, and the ring on which the last rocket stood
  const under = W.part(), hoop = z => span(49, i => on(i * 7.5, .58, z));
  under.raw(29, path(span(10, i => W.see(corner(i, -H)))), `color="${W.colour(DARK, .2)}"`).raw(28.9, path(span(40, i => W.see(on(i * 9, .5, -H)))), `color="${W.colour(DARK, .02)}"`);
  under.lines(span(10, i => [corner(i, -H), on(i * 36, .5, -H)]), .022, W.colour(METAL, .46), { z: 5 }).lines([.5, .74].map(d => span(41, i => on(i * 9, d, -H))), .014, W.colour(METAL, .5), { z: 5 });
  under.ball([0, 0, -.12], .355, METAL, { more: { base: .05 }, z: 1 }).lines([hoop(-.62).slice(0, 25)], .05, W.colour(METAL, .42), { z: .5 });
  for (let i = 0; i < 8; i++) under.rod(on(i * 45 + 10, .84, -H), on(i * 45 + (i % 2 ? -12 : 32), .58, -.6), .018, WHITE, { more: { base: .1 } });
  under.lines([hoop(-.62)], .034, W.colour(METAL, .5), { z: -.2 }).lines([hoop(-.655)], .012, W.colour(WHITE, .86), { z: -.21 });

  // the golden record, with what is cut into its cover: how to play it, and where the Sun is
  const gold = W.part(), disc = (d, o, u = 0, v = 0, n = 44) => span(n, k => bay(2, u + d * cos(k * TAU / n), v + d * sin(k * TAU / n), o)), draw = P => path(P.map(W.see)), record = W.see(bay(2, 0, 0, .03)),
    cut = (P, w = 3.5) => gold.raw(7, P.map(p => path(p.map(W.see), p.length < 20)).join(''), `fill="none" stroke="#7d5820" stroke-width="${w}" opacity=".75"`);
  gold.raw(9, draw(disc(.182, .02)), `color="${W.colour(DARK, .1)}"`);
  gold.raw(8, draw(disc(.166, .032)), `fill="${W.glow(record, .2 * scale, [[0, '#fff3cf'], [.3, '#f2cf85'], [.72, '#d0a052'], [1, '#a87a38']], W.see(bay(2, .1, .1, .03)))}" stroke="#fff1cd" stroke-width="5.5"`);
  cut([disc(.152, .034), disc(.045, .034, -.07, .075, 20), disc(.012, .034, -.07, .075, 20), disc(.036, .034, -.055, -.1, 20)]);
  cut(span(14, k => { const f = k * 25.7 + 9, d = .03 + .055 * any(); return [bay(2, -.062, -.01, .034), bay(2, -.062 + d * cos(f * RAD), -.01 + d * sin(f * RAD), .034)]; }), 3);
  cut([[.03, .09, .11, .05], [.03, .03, .11, -.01], [.02, -.05, .1, -.1]].map(([a, b, c, d]) => [[a, b], [c, b], [c, d], [a, d], [a, b]].map(([u, v]) => bay(2, u, v, .034))), 3);

  // the three generators, one behind the other on their arm, which comes towards us
  const power = W.part(), ur = dir(117), tr = dir(207), long = .5, gap = .575, first = 1.52, tip = mul(ur, first + 2 * gap + long), around = (d, t, o) => add(tip, mul(ur, o), mul(tr, d * cos(t)), [0, 0, d * sin(t)]);
  for (const [z, t] of [[.17, .26], [.17, -.26], [-.17, .26], [-.17, -.26]]) power.rod(add(mul(ur, .88), mul(tr, t), [0, 0, z]), add(mul(ur, first), mul(tr, t * .3), [0, 0, z * .3]), .022, WHITE, { more: { base: .14 } });
  for (let k = 0; k < 3; k++) {
    const p = mul(ur, first + k * gap), rings = [[0, 0], [0, .1], [.03, .165, 'a']];
    for (let j = 0; j < 6; j++) { const t = .045 + j * .07; rings.push([t, .165, 'g'], [t, .202], [t + .02, .202, 'f'], [t + .02, .165]); }
    rings.push([long - .045, .165, 'g'], [long - .025, .15, 'b'], [long - .012, .105, 'c'], [long - .012, .085], [long, .085, 'd'], [long, 0]);
    power.lathe(p, ur, rings, DARK, { more: { base: .02, soft: .4, key: .62 }, z: -k * .02 });
    // eight bars along it
    for (let b = 0; b < 8; b++) {
      const n = add(mul(tr, cos(b * TAU / 8 + .3)), [0, 0, sin(b * TAU / 8 + .3)]), q = add(p, mul(n, .204));
      if (W.facing(q, n)) power.rod(add(q, mul(ur, .035)), add(q, mul(ur, .425)), .008, DARK, { v: clamp(W.lit(q, n, { base: .1, soft: .5, key: .8 }) * 1.1), z: -.4 });
    }
    if (k < 2) power.rod(add(p, mul(ur, long)), add(p, mul(ur, gap)), .05, METAL);
  }
  // the end of the last one: a cap with its bolts
  power.raw(-50, span(8, b => path(span(8, k => W.see(add(around(.066, b * TAU / 8, .002), mul(tr, .009 * cos(k * TAU / 8)), [0, 0, .009 * sin(k * TAU / 8)]))))).join(''), `color="${W.colour(DARK, .16)}" stroke="none"`)
    .raw(-51, path(span(20, k => W.see(around(.034, k * TAU / 20, .003)))), `color="${W.colour(DARK, .24)}" stroke="none"`);

  /* the arm with the instruments goes away from us: for cosmic rays, for slow particles, for plasma, and at its end the platform that turns the cameras to
     where they shall look. They look back at the place that they come from */
  const eyes = W.part(.36), us = dir(302), ts = dir(32), arm = (t, w, z) => add(mul(us, t), mul(ts, w), [0, 0, z]), thin = t => 1 - .4 * (t - .9) / 1.85;
  eyes.lattice((t, [z, w]) => arm(t, w * thin(t), z * thin(t)), [[.17, 0], [-.12, .15], [-.12, -.15]], .9, 2.75, 8, .02, [W.colour(WHITE, .9, .3), W.colour(WHITE, .78, .36), W.colour(WHITE, .7, .4)]);
  eyes.box(arm(1.5, 0, .3), mul(us, .15), mul(ts, .11), [0, 0, .13], METAL, { edge: .8 }).lathe(arm(1.5, 0, .43), U, [[0, 0], [0, .07], [.12, .07, 'a'], [.14, .05, 'b'], [.14, 0]], METAL);
  eyes.lathe(arm(2.02, .05, -.16), mul(U, -1), [[0, 0], [0, .1], [.13, .16, 'a'], [.2, .13, 'b'], [.2, 0]], WHITE).lathe(arm(2.02, .05, .16), add(U, mul(us, .35)), [[0, 0], [0, .1], [.2, .1, 'a'], [.24, .05, 'b'], [.24, 0]], METAL);
  eyes.box(arm(2.42, -.02, .24), mul(us, .09), mul(ts, .12), [0, 0, .1], METAL, { edge: .8 });
  const hub = arm(3.08, 0, .02), look = unit(add(U, mul(us, .06), mul(ts, -.16))),
    tube = (w, u, d, l0, l1, list, bands) => {
      const l = l1 - l0, rings = [[0, 0], [0, d * .7], [.02, d * .84, 'a'], [.02, d], [.05, d, 'b']];
      for (let i = 1; i <= bands; i++) { const t = .05 + (l * .7 - .05) * i / bands; rings.push([t - .02, d, 'b'], [t - .02, d * 1.07], [t, d * 1.07, 'c'], [t, d]); }
      eyes.lathe(add(hub, mul(us, u), mul(ts, w), mul(look, l0)), look, [...rings, [l * .72, d, 'b'], [l * .72, d * 1.16], [l, d * 1.16, 'd']], list, { more: { base: .02, soft: .56 } });
    };
  eyes.rod(arm(2.7, 0, 0), hub, .06, METAL).box(hub, mul(us, .17), mul(ts, .2), [0, 0, .15], METAL, { edge: .8 });
  tube(-.36, .05, .115, -.5, .95, WHITE, 3);
  tube(-.1, .24, .095, -.3, .5, WHITE, 2);
  tube(.34, 0, .215, -.36, .34, METAL, 3);
  tube(.1, -.22, .05, -.24, .46, METAL, 1);

  // the lattice boom comes towards us and leaves the window. It was folded up in the canister at its root
  const boom = W.part(), um = dir(47), tm = dir(137), mast = (t, [a, b] = [0, 0]) => add(mul(um, t), mul(tm, a), [0, 0, b - .08]);
  boom.lathe(mast(.92), um, [[0, 0], [0, .15], [.025, .15, 'b'], [.025, .122], [.11, .122, 'c'], [.11, .135], [.125, .135, 'e'], [.125, .122], [.21, .122, 'c'], [.21, .135], [.225, .135, 'e'], [.225, .122], [.3, .122, 'c'], [.3, .15], [.33, .15, 'b'], [.33, 0]], METAL, { more: { base: .05 } });
  boom.lattice(mast, [[.12, 0], [-.06, .104], [-.06, -.104]], 1.25, 6.85, 24, .017, ['#f4f6f5', '#c9d4d8', '#9fb0b9']);

  // two antennas at a right angle. The upper one is lost in the dark before it could run through the words of the menu
  const whips = W.part(.1), whip = (f, t) => add(mul(dir(f), t), [0, 0, -.18]);
  for (const [f, lost] of [[350], [260, [.46, .72]]]) whips.lathe(whip(f, .82), dir(f), [[0, 0], [0, .05], [.16, .05, 'a'], [.22, .02, 'b']], METAL).rod(whip(f, 1), whip(f, 10.9), .012, WHITE, { v: .9, to: .01, lost });

  return {
    // tip: the end of its antenna, which one does not see from here, because it stands before the dish
    defs: W.defs, see: W.see, record, mast, lip, tip: W.see([0, 0, V + 1.6]),
    parts: { dish: [dish], arm: [eyes], neck: [neck], whips: [whips], body: [under, body, gold], near: [boom, power] }
  };
}

const CRAFT = { at: [1262, 204], scale: 156, away: .33, down: 62 };
export function signal() {
  const { parts, defs, see, record, mast, lip, tip } = voyager(CRAFT), y = 816,
    // the Earth stands where the axis of the dish points to
    far = see([0, 0, 20]), x = r(tip[0] + (far[0] - tip[0]) * (y - tip[1]) / (far[1] - tip[1])),
    // the captions: at which place of the craft each hair line ends, and how far from there the words stand
    note = (text, p, dx, dy, side = 'left') => ({ text, to: p.slice(0, 2), at: [p[0] + dx, p[1] + dy], side });
  return `<div class="rings" style="--x:${x};--y:${y}"><svg class="spreads" viewBox="-800 -430 1600 860" aria-hidden="true"><defs><radialGradient id="s-shell">${stops([[.84, '#eef5f7', 0], [1, '#eef5f7', .11]])}</radialGradient></defs><g fill="url(#s-shell)" stroke="#eef5f7">${span(17, k => `<circle r="${r(66 * 1.21 ** k)}"/>`).join('')}</g></svg></div>`
    + layer('is-stars', stars(4, 190, { y: [0, 620], words: [[205, 92, 830, 396], [205, 572, 905, 620], [1080, 590, 1560, 620], [1018, 96, 1158, 142], [918, 378, 984, 424], [1478, 446, 1540, 494]] }))
    + layer('is-way', `<path d="M${x} ${y}L${r(tip[0] + (tip[0] - x) * .16)} ${r(tip[1] + (tip[1] - y) * .16)}" stroke="#fff" stroke-width="2" stroke-dasharray="0 9" stroke-linecap="round"/>`)
    + layer('is-home', `<circle cx="${x}" cy="${y}" r="330" fill="url(#s-home)"/>${light(x, y, 78)}`,
      round('s-home', x, y, 330, [[0, '#fbfaf6', .95], [.1, '#eef2f2', .7], [.26, '#c9d5da', .3], [.5, '#9db0ba', .07], [.8, '#93a6af', 0]]))
    + `<i class="star calls" style="--x:${x};--y:${y};--s:calc(76 * var(--f));--dx:${r(tip[0] - x)};--dy:${r(tip[1] - y)}"></i>`
    + `<div class="craft">${Object.entries(parts).map(([name, list], i) => layer('is-' + name, list.map(p => p.svg()).join(''), i ? '' : '@')).join('').replace('@', `<filter id="v-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="35"/></filter>${defs()}`)}
      <i class="star hears" style="--x:${r(tip[0])};--y:${r(tip[1])};--s:calc(150 * var(--f))"></i><div class="upright">${notes([
      note('3.7 m', lip.find(p => p[0] < 1000 && p[1] > 330), -34, 46),
      note('the golden record', [record[0] - 17, record[1] - 21], -102, -90),
      note('13 m', see(mast(2.5)), -34, 62)
    ])}</div></div>`;
}

/* ---------- the long eclipse, from a hill above Tarifa: there the shadow comes in from the Atlantic at 08:46 UTC, and the Sun stands in the east, 38 degrees high.
   The corona and the Moon are worked out by tools/scenes/corona.py, the land by tools/scenes/land.py, once by day and once in the shadow, and the three who look up by
   tools/scenes/craft.py. By day one sees the thin Sun as the hole that the Moon has left of it, so the sky goes on behind the Moon as it does in truth */
export const SUN = [1086, 352, 146];
export function eclipse(site) {
  const [x, y, R] = SUN, place = (x, y, more = '') => `style="--x:${x};--y:${y}${more}"`,
    // wind turbines on two ridges: where they stand, and how far away. They are 78 metres high, and a blade has 40
    turbines = [[262, 734, 2510], [318, 745, 2520], [508, 754, 2880], [566, 740, 2890], [622, 740, 2890], [682, 761, 2890], [350, 744, 4650], [404, 738, 4710], [452, 731, 4710]].map(([x, y, far], i) => {
      const k = 1385 / far, up = 78 * k, long = 40 * k, turn = (a, u, v) => `${(+(u * cos(a) - v * sin(a)).toFixed(2))} ${+(u * sin(a) + v * cos(a)).toFixed(2)}`,
        blades = span(3, j => { const a = j * TAU / 3, p = (u, v) => turn(a, u * long, -v * long); return `M${p(-.03, .02)}C${p(-.075, .2)} ${p(-.05, .5)} ${p(-.006, 1)}L${p(.01, 1)}C${p(.045, .5)} ${p(.05, .2)} ${p(.03, .02)}Z`; }).join('');
      return `<g transform="translate(${x} ${y})"><path d="M${r(-2.1 * k)} 0L${r(-1.1 * k)} ${r(-up)}H${r(1.1 * k)}L${r(2.1 * k)} 0Z"/><g transform="translate(0 ${r(-up)})"><path class="blades" style="--by:${r(4.4 + (i * 5 % 7) * .22)}s;--turn:${i * 47}deg" d="${blades}"/><circle r="${r(max(.7, 2.2 * k))}"/></g></g>`;
    }).join(''),
    // ships in the strait, 230 metres long, with their lights: how far away they are says how high they stand in the picture
    ships = [[1168, 9000, 1], [1262, 15500, -1], [906, 24000, 1]].map(([x, far, to]) => {
      const k = 1385 / far, y = 693 + (330 + far * far / 1.49e7) * k;
      return `<g transform="translate(${x} ${r(y)}) scale(${+(k * to).toFixed(3)} ${+k.toFixed(3)})"><path fill="#2f3345" d="M-112 0L-118-12H-104V-44H-93V-12H-90V-27H-62V-31H-20V-28H20V-32H52V-25H84V-13L118-15 104 0Z"/></g><path stroke="#ffe2bd" stroke-width="1.5" stroke-linecap="round" d="M${r(x - 98 * k * to)} ${r(y - 46 * k)}h0M${r(x + 104 * k * to)} ${r(y - 20 * k)}h0"/>`;
    }).join(''),
    clouds = [[380, 662, 420, 7, .5], [150, 640, 300, 9, .42], [860, 676, 330, 5, .55], [1330, 652, 300, 8, .4], [1500, 634, 260, 9, .36], [700, 648, 210, 5, .34], [1180, 684, 240, 4, .5]].map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#e-cloud)" opacity="${a}"/>`).join('');
  return [
    layer('', `<rect x="-900" y="380" width="3400" height="330" fill="url(#e-dusk)"/>${clouds}${stars(9, 26, { x: [900, 1600], y: [0, 470], a: .7 })}${light(x + 330, y + 96, 34)}${light(x - 192, y - 268, 20)}`,
      along('e-dusk', 0, 380, 0, 706, [[0, '#6d6578', 0], [.42, '#84747f', .5], [.72, '#b1958f', .8], [.92, '#dbbca6', .96], [1, '#e8cbb2']])
      + `<radialGradient id="e-cloud">${stops([[0, '#5c5464'], [.4, '#625969', .72], [1, '#6d6371', 0]])}</radialGradient>`),
    laid(site, 'corona', [300, 0, 1300]), laid(site, 'dark-moon', [x - 150, y - 150, 300]),
    layer('is-day', '<rect x="-900" y="-60" width="3400" height="980" fill="url(#e-sky)"/>', along('e-sky', 0, 0, 0, 730, [[0, '#7f90a8'], [.42, '#a9b3c2'], [.74, '#cfcdd1'], [1, '#e9ddd3']])),
    `<div class="disc" ${place(x, y, `;--r:${R}`)}><i></i></div><i class="bloom" ${place(x, y + 96)}></i>`,
    laid(site, 'strait', [0, 600, 1600]), laid(site, 'strait-day', [0, 600, 1600]),
    layer('', ships + `<g fill="#cdc1c2">${turbines}</g>`), laid(site, 'people', [1338, 757, 60]),
    `<i class="glare" ${place(x - 20, y + 144)}></i><i class="glare is-last" ${place(x + 20, y - 144)}></i>`
  ].join('');
}

/* ---------- Apophis, on the evening on which it is nearest. The Earth by night is drawn by the browser, and the rock is a picture (tools/scenes/rock.py).
   Far behind the rock runs the ring of the satellites that carry television, 42,164 km round the middle of the Earth: seen from 50,000 km away and
   from 21 degrees south of its plane, as the Earth is here, its far side stands above the north of Europe */
export const GLOBE = { x: 930, y: 1716, r: 1108 };                                 // the Earth on the frame, also in site/js/days.js
export function flyby(site) {
  const any = chance(42164), away = 50000, R = 42164, tilt = 21 * RAD, long = GLOBE.r / Math.tan(Math.asin(6371 / away)),
    ring = a => { const deep = away + R * cos(a) * cos(tilt); return [GLOBE.x + long * R * sin(a) / deep, GLOBE.y - long * R * cos(a) * sin(tilt) / deep]; },
    all = [[], [], []];
  // over some countries they stand close together
  for (let a = -12; a < 4; a += .08 + any() ** 2 * .5) { const [x, y] = ring(a * RAD); all[any() < .6 ? 0 : any() < .7 ? 1 : 2].push(`M${r(x)} ${r(y + (any() - .5) * 1.6)}h0`); }
  const [ax, ay] = ring(-.5 * RAD);
  return [
    layer('is-stars', stars(21, 230, { x: [150, 1600], y: [0, 620], a: .8, words: [[992, 82, 1542, 592], [732, 200, 900, 264], [280, 300, 780, 484]] })),
    layer('is-chain', `<g mask="url(#f-soft)" fill="none" stroke="#f4f1ea" stroke-linecap="round"><path stroke="#c6d3e4" stroke-width="1" opacity=".5" d="M${span(33, i => ring((i - 24) * .5 * RAD).map(r).join(' ')).join('L')}"/>${
      all.map((d, i) => `<path d="${d.join('')}" stroke-width="${[2, 3, 4.4][i]}" opacity="${[.85, .95, 1][i]}"/>${i ? `<path d="${d.join('')}" stroke-width="${i * 6}" opacity=".12"/>` : ''}`).join('')}</g>`,
      `${along('f-fade', 0, 0, 1600, 0, [[.115, '#fff', 0], [.17, '#fff'], [.57, '#fff'], [.625, '#fff', 0]])}<mask id="f-soft" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="860"><rect width="1600" height="860" fill="url(#f-fade)"/></mask>`),
    [[-9.6, 0], [-5.9, 2.4], [-.42, 4.4]].map(([a, at]) => star(...ring(a * RAD).map(r), 'calc(46 * var(--f))', { alive: at })).join(''),
    notes([{ text: 'television satellites', at: [ax - 18, ay - 26], to: [ax, ay - 3], side: 'left' }]),
    '<canvas class="is-earth" data-draws="earth" aria-hidden="true"></canvas>',
    site.pictures.apophis && `<div class="rock">${picture(site, 'apophis', { sizes: '40vw', alt: 'A long heap of rubble with a waist, craters and boulders. This is how Apophis may look: nobody has seen it from near yet' })}
      <svg viewBox="0 0 520 318" aria-hidden="true"><path fill="none" stroke="#fff" d="M-12 190L470 353M-9.500 182.400L-14.500 197.600M472.500 345.400L467.500 360.600"/></svg><p class="note" style="--x:229;--y:271" aria-hidden="true">at least 450 m long</p></div>`
  ].join('');
}

/* ---------- music on its way, from the 32 metre dish near Tromsø (tools/scenes/craft.py), over the mountains there (tools/scenes/land.py), to a small red star with a planet
   (tools/scenes/globes.py). The ribbon and its notes: site/js/tune.js. Only as far as the music has come there are notes on it; from there to the planet the lines are
   empty and finer. When its turn comes, a note lights up */
export function melody(site, part) {
  const all = tune.notes(), INK = { a: '#fff', b: '#46546b', c: '#8492aa' }, turns = Map.groupBy(tune.notes(.74).filter(n => n.far < part + .05), n => n.beat);
  return [
    layer('is-stars', stars(33, 46, { x: [900, 1290], y: [6, 440], a: .9, words: [[1120, 206, 1262, 246]] })),
    laid(site, 'luyten', [1258, 2, 389]), laid(site, 'fjord', [0, 600, 1600]), laid(site, 'dish', [190, 536, 440]), laid(site, 'gj273b', [1305, 265, 34]),
    layer('is-tune', `<path fill="none" stroke="url(#m-far)" stroke-width=".9" opacity=".5" d="${tune.lines}"/><g mask="url(#m-part)"><path fill="none" stroke="url(#m-far)" stroke-width="1.3" opacity=".62" d="${tune.lines}"/>${
      Object.entries(INK).map(([k, ink]) => `<path fill="${ink}" d="${all.filter(n => n.colour === k).map(n => n.d).join('')}"/>`).join('')}</g><g fill="#fff">${
      [...turns].map(([beat, list]) => `<path class="sounds" style="--at:${r(list[0].far * 100)};--beat:${beat}" d="${list.map(n => n.d).join('')}"/>`).join('')}</g><g class="front" style="offset-path:path('${tune.middle}')"><circle r="30" fill="url(#m-front)"/><circle r="5" fill="#ff5a3c"/></g>`,
      along('m-far', 414, 738, 486, 648, [[0, '#33415a', 0], [1, '#33415a']]) + round('m-front', 0, 0, 30, [[0, '#ffd9cd'], [.18, '#ff8a70', .8], [.45, '#ff7a5c', .26], [1, '#ff7a5c', 0]]) + `<mask id="m-part" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="860"><path class="so-far" fill="none" stroke="#fff" stroke-width="180" pathLength="100" d="${tune.middle}"/></mask>`),
    notes([{ text: 'the planet GJ 273b', at: [1268, 236], to: [1301, 270], side: 'left' }])
  ].join('');
}

/* ---------- Europa: in the sky of the painting stands Jupiter, as large as nobody has seen it from a beach, and as pale as the Moon by day (tools/scenes/globes.py). Where the
   painting is dark one does not see it: so the feathers fly before it */
export function moons(site) {
  const [x, y] = [824, 150], sky = site.pictures.europa;
  return `<div class="giant"${sky ? ` style="--sky:url(${site.assets.img}${sky.file})"` : ''}>${laid(site, 'jupiter', [960, -30, 660])}</div>
    <div class="moon">${laid(site, 'europa-moon', [x - 33, y - 33, 66])}${notes([{ text: 'Europa', at: [x - 34, y + 44], to: [x - 24, y + 29], side: 'left' }])}</div>
    ${[[742, 598, 0], [1188, 566, 2.4], [676, 520, 4.4]].map(([x, y, at]) => star(x, y, 'calc(84 * var(--f))', { alive: at })).join('')}`;
}

/* ---------- evening on Mars. There the sky round the setting Sun is blue, and a rocket leaves the ground, with a piece of the planet on board. The land, the
   lander, its rocket and the smoke are worked out by tools/scenes/land.py and tools/scenes/craft.py, all with the same Sun. The land is two pictures, one of what is
   far away and one of the low ridge and the plain before it, because the year stands between them */
const SETS = [1168, 478];
/* where the light of the rocket stands at the end of its way. It comes from 1326, 700, and its curve is in the timing of its two movements in atlas.css
   (across by cubic-bezier(.55, 0, .9, .55), up evenly): smoke() in tools/scenes/craft.py has the same numbers, so that the light always stands at the end of the smoke */
const LEAVES = [1450, 136];
export function sunset(site, year = '') {
  const [sx, sy] = SETS, [x, y] = LEAVES, cloud = [[1040, 376, 300, 9, .3], [960, 384, 170, 5, .34], [1290, 352, 260, 8, .26], [1360, 358, 130, 4, .32], [1130, 402, 380, 10, .3], [1230, 408, 160, 4, .36], [1420, 416, 190, 6, .3], [1180, 326, 170, 5, .2]]
    .map(([x, y, rx, ry, a]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#a-veil)" opacity="${a}"/>`).join('');
  return [
    layer('is-dusk', `<rect x="-900" y="-500" width="3400" height="1360" fill="url(#a-sky)"/><ellipse cx="${sx}" cy="${sy}" rx="760" ry="430" fill="url(#a-blue)"/>${cloud}`,
      along('a-sky', 0, 0, 0, 600, [[0, '#8b8488'], [.3, '#9d9290'], [.62, '#a89b96'], [.86, '#b1a39d'], [1, '#bdafa8']])
      + `<radialGradient id="a-blue" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${sx} ${sy}) scale(760 430)">${stops([[0, '#dbe8f2'], [.08, '#cfdeea', .97], [.24, '#b4c5d5', .9], [.44, '#a2b3c5', .68], [.7, '#a5abb6', .3], [1, '#a89f9f', 0]])}</radialGradient>`
      + `<radialGradient id="a-veil">${stops([[0, '#e6eff6'], [.35, '#cfdbe6', .7], [1, '#b9c4d0', 0]])}</radialGradient>`),
    `<i class="sinks" style="--x:${sx};--y:${sy}"></i>`,
    laid(site, 'mars-far', [0, 360, 1600]), year, laid(site, 'mars-near', [0, 360, 1600]),
    `<div class="start"><i class="puffs"></i>${laid(site, 'lander', [1216, 680, 300])}
      <div class="smoke">${laid(site, 'smoke', [1240, 130, 230])}</div>
      <div class="up"><div class="over-there" style="--x:${x};--y:${y}">${picture(site, 'rocket', { cls: 'rocket', sizes: '2vw' })}<i class="burns"></i>
        <div class="is-late">${notes([{ text: '500 grams of Mars', at: [x - 46, y + 8], to: [x - 18, y + 2], side: 'left' }])}</div></div></div></div>`
  ].join('');
}

/* ---------- Titan: Dragonfly comes down before the brightest cloud of the painting (tools/scenes/craft.py). Its lamp looks at the ground, so the light falls on haze.
   Saturn is not in this sky: from the side of Titan on which it lands Saturn never rises */
export function glider(site) {
  const [x, y] = [1154, 200];
  return `<div class="sinks-down"><div class="hovers"><i class="lamp" style="--x:${x + 47};--y:${y + 78}"></i>${laid(site, 'dragonfly', [x, y, 180])}${notes([{ text: 'Dragonfly', at: [1330, 168], to: [1308, 212] }])}</div></div>`;
}

/* ---------- LISA: the station on which she plays is one of the three craft, and she stands before its corner of the triangle. From there two beams run into the depth, to
   the other two, which are so far away that one sees nothing but a light. On one of them the light goes out, on the other it comes in, and it needs as long as in truth.
   All of it lies behind her: `violin` is her cut-out from the same painting (found by comparing the two pictures: on the frame it lies at 254.6, 201.3 and is 1376.2
   wide), and .behind-her in atlas.css takes it away from what is drawn here. Where the beams begin and end is written down there too, for every shape of window */
export function laser(site) {
  const her = site.pictures['violin-small'];
  return `<div class="behind-her"${her ? ` style="--her:url(${site.assets.img}${her.file})"` : ''}>${['out', 'in'].map(way => `<i class="beam is-${way}"><i class="crosses"></i><i class="there"></i></i>`).join('')}</div>${
    notes([{ text: '2.5 million km', at: [1216, 144], to: [1236, 176] }])}`;
}

/* ---------- Halley: an evening in July, from a slope above a lake. The sky and the hills are drawn by hand, so to speak: a line through a few points, and a little
   chance on it. What people have built has its place in metres: X to the right, Z away from us, h above the water */
const VALE = { f: 1900, eye: 45, y: 640 }, vale = (X, Z, h = 0) => [800 + X * VALE.f / Z, VALE.y + (VALE.eye - h) * VALE.f / Z], at = (x, Z) => (x - 800) * Z / VALE.f;
// a soft line through points, and chance on it: much units high, size units long
function crest(P, seed, much, size, { sharp } = {}) {
  const n = rough(seed);
  return x => {
    const i = max(1, P.findIndex((p, j) => p[0] > x || j === P.length - 1)), [a, b] = [P[i - 1], P[i]], t = clamp((x - a[0]) / (b[0] - a[0])), [m, q] = [P[i - 2] || a, P[i + 1] || b], s0 = (b[1] - m[1]) / (b[0] - m[0]) * (b[0] - a[0]), s1 = (q[1] - a[1]) / (q[0] - a[0]) * (b[0] - a[0]),
      y = (2 * t ** 3 - 3 * t * t + 1) * a[1] + (t ** 3 - 2 * t * t + t) * s0 + (3 * t * t - 2 * t ** 3) * b[1] + (t ** 3 - t * t) * s1, v = n(x / size, 1, 4);
    return y - much * (sharp ? 1 - 2 * abs(v) : v);
  };
}
/* trees, a hundred units high. A row of them is one path, and every one of its points carries a tree (a marker, as large as the line would be wide). Each tree
   stands there twice, light and then dark, a little to the side: so it has an edge of light where the Sun has gone down */
const TREES = {
  f: 'M0-100 6-83 3-82 12-65 7-64 18-46 11-45 24-26 14-25 29-6 4-7 4 2-4 2-4-7-27-5-15-25-24-28-12-45-17-49-7-63-12-67-3-82-5-85z',
  l: 'M-4 2-4-20C-18-18-35-26-33-40-43-48-39-66-27-69-27-84-10-95 2-89 13-96 29-87 28-74 40-69 43-53 34-44 35-30 20-19 4-21L4 2z',
  t: 'M-3 2-3-12C-13-18-14-40-10-58-10-78-4-96 0-100 5-95 9-78 10-60 14-40 12-18 3-12L3 2z',
  b: 'M-42 2C-49-13-36-29-25-27-20-41 1-45 9-33 23-39 39-27 35-15 44-9 45-1 41 2z'
};
const grove = (id, dark, lit, [dx, dy] = [-7, 5]) => Object.keys(TREES).map(k => `<marker id="${id}${k}" overflow="visible"><use href="#h-${k}" fill="${lit}"/><use href="#h-${k}" x="${dx}" y="${dy}" fill="${dark}"/></marker>`).join('');
function row(id, list, size) {
  const by = {};
  for (const [kind, x, y] of list) (by[kind] ||= []).push([x, y]);
  return Object.entries(by).map(([k, P]) => {
    let [x, y] = P[0].map(v => Math.round(v * 2)), d = `M${x} ${y}l`, first = true;
    for (const p of P.slice(1)) { const [X, Y] = p.map(v => Math.round(v * 2)), a = X - x, b = Y - y; d += (first || a < 0 ? '' : ' ') + a + (b < 0 ? '' : ' ') + b; [x, y, first] = [X, Y, false]; }
    return P.length < 3 ? '' : `<path marker-mid="url(#${id}${k})" stroke-width="${short(size / 50, 100)}" d="${d}"/>`;
  }).join('');
}
// a house: its walls, its gables and its roof, seen from the slope. All of them together are four paths
function houses(list) {
  const all = { wall: [], gable: [], roof: [], ridge: [], window: [] };
  for (const { x, Z, h = 0, w, d, wall, roof, turn, lit = [] } of list) {
    const X = at(x, Z), c = cos(turn), s = sin(turn), p = (u, v, up) => vale(X + u * c - v * s, Z + u * s + v * c, h + up), side = P => P.reduce((sum, q, i) => { const o = P[(i + 1) % P.length]; return sum + q[0] * o[1] - o[0] * q[1]; }, 0),
      [a, b] = [w / 2, d / 2], top = wall + roof;
    for (const [P, kind] of [
      [[p(-a, -b, 0), p(a, -b, 0), p(a, -b, wall), p(-a, -b, wall)], 'wall'], [[p(a, b, 0), p(-a, b, 0), p(-a, b, wall), p(a, b, wall)], 'wall'],
      [[p(a, -b, 0), p(a, b, 0), p(a, b, wall), p(a, 0, top), p(a, -b, wall)], 'gable'], [[p(-a, b, 0), p(-a, -b, 0), p(-a, -b, wall), p(-a, 0, top), p(-a, b, wall)], 'gable'],
      [[p(-a - .5, -b - .6, wall - .4), p(a + .5, -b - .6, wall - .4), p(a + .5, 0, top), p(-a - .5, 0, top)], 'roof'], [[p(a + .5, b + .6, wall - .4), p(-a - .5, b + .6, wall - .4), p(-a - .5, 0, top), p(a + .5, 0, top)], 'roof']
    ]) if (side(P) < 0) all[kind].push(path(P));
    all.ridge.push(path([p(-a - .5, 0, top), p(a + .5, 0, top)], true));
    for (const [u, up] of lit) all.window.push(path([p(u - .8, -b, up), p(u + .8, -b, up), p(u + .8, -b, up + 1.7), p(u - .8, -b, up + 1.7)]));
  }
  return Object.fromEntries(Object.entries(all).map(([k, l]) => [k, l.join('')]));
}
// the radio telescope, a hundred metres wide, on its hill
function ear(foot, metre) {
  const v = stage({ id: 'e', at: foot, scale: metre, axes: [[1, 0, 0], [0, -1, 0], [0, 0, 1]], eye: 1400, middle: foot, sun: [-.75, -.1, .5], below: [-.35, -.9, .1], fill: [.6, -.4, -.6], air: '#8f8c97' }),
    skin = ramp([.24, .02, 265], [.36, .02, 268], [.53, .018, 280], [.75, .016, 20], [.93, .02, 60]), steel = ramp([.2, .02, 262], [.3, .02, 265], [.45, .018, 275], [.7, .016, 30]), m = v.part(.12), D = unit([-.6, .7, -.34]), [p, q] = across(D, [0, 1, 0]), E = [0, 50, 0], R = 50, V = add(E, mul(D, 7)),
    on = (k, t) => add(V, mul(D, 21 * k * k), mul(p, R * k * cos(t)), mul(q, R * k * sin(t))), n = 18, T = i => i * TAU / n;
  // the bowl
  [[.16, .5], [.5, .78], [.78, 1]].forEach(([k0, k1]) => { for (let i = 0; i < n; i++) { const P = [on(k0, T(i)), on(k0, T(i + 1)), on(k1, T(i + 1)), on(k1, T(i))], c = mul(add(...P), .25); m.face(P, skin, { n: unit(sub(add(V, mul(D, 60)), c)), more: { key: .75, soft: .5, base: .1 } }); } });
  m.lines([span(n * 2 + 1, i => on(1, i * PI / n))], .5, '#f6e6d8', { z: -3, a: .9, least: .9 }).lines(span(n, i => [on(.16, T(i)), on(.6, T(i)), on(1, T(i))]), .1, steel[2], { z: -1, a: .5, least: .45 });
  // four legs carry the room at its focus
  const F = add(V, mul(D, 33));
  for (let i = 0; i < 4; i++) m.lines([[on(.62, i * PI / 2 + .5), F]], .55, steel[1], { z: -30, least: .8 });
  m.lathe(add(F, mul(D, -3)), D, [[0, 0], [0, 3.4], [7, 3.4, 'c'], [7, 0]], steel, { sides: 10, z: -34 });
  // behind it the ribs that hold it, and the half wheel by which it is tilted
  const back = add(V, mul(D, -7));
  m.lines(span(n, i => [back, on(.55, T(i + .5)), on(.96, T(i))]), .35, steel[2], { z: 8, a: .8, least: .5 });
  const [, up2] = [0, unit(sub([0, -1, 0], mul(D, dot([0, -1, 0], D))))];
  m.lines([span(15, i => { const t = (i / 14 - .5) * 2.7; return add(E, mul(D, -26 * cos(t)), mul(up2, 26 * sin(t))); })], 1.4, steel[1], { z: 5, least: 1 });
  m.lines(span(7, i => { const t = (i / 6 - .5) * 2.4; return [E, add(E, mul(D, -26 * cos(t)), mul(up2, 26 * sin(t)))]; }), .4, steel[2], { z: 5, least: .5 });
  // the two towers in which it hangs, on a round track
  for (const z of [17, -17]) {
    const h = z > 0 ? .3 : .06;
    for (const x of [-24, 24]) m.rod([x, 0, z], [0, 51, z * .8], 1.3, steel, { haze: h });
    for (const k of [.28, .52, .74]) m.rod([-24 * (1 - k), 51 * k, z * (1 - .2 * k)], [24 * (1 - k), 51 * k, z * (1 - .2 * k)], .6, steel, { haze: h });
    m.lines([[-24, 0, z], [0, 14.3, z], [24, 0, z]].slice(1).map((e, i) => [[[-24, 24][i], 0, z], [[17.3, -17.3][i], 14.3, z]]), .5, steel[1], { least: .55 });
  }
  m.box([0, 3, 0], [31, 0, 0], [0, 1.6, 0], [0, 0, 24], steel, { edge: .8 }).box([4, 9, -4], [9, 0, 0], [0, 5, 0], [0, 0, 8], steel, { z: -6 }).box([44, 4.4, -8], [8, 0, 0], [0, 4.4, 0], [0, 0, 6], steel);
  const [top] = span(60, i => on(1, i * TAU / 60)).sort((a, b) => b[1] - a[1]);
  return [m.svg(), v.defs(), v.see(add(top, [0, 1.5, 0]))];
}
/* the two who look up, a hundred units high, with their feet at 0 0. Light first and dark on it, moved a little, as the trees */
const WATCHERS = {
  tall: '<path stroke-width="6.4" d="M-4-38-4.6-3M4.6-38 5-3"/><path stroke-width="4" d="M-5-1.6h-2.6M5-1.6h4"/><path d="M-9.4-78C-13-66-12.6-46-13-34-7-31.6 8-31.6 13.4-34 12.6-48 13-66 9.6-78 6-81.6-6-81.6-9.4-78z"/><path stroke-width="5" d="M-9.6-75C-13.6-66-14.6-58-14-45M9.6-75C15-66 17.6-60 20.4-52.6"/><path stroke-width="4.6" d="M0-79 1-86"/><ellipse cx="2" cy="-91.4" rx="6.6" ry="7.6" transform="rotate(16 2 -91)"/><path d="M-4.4-97C-9.6-93-8.6-85.6-4-84L1-88z"/>',
  small: '<path stroke-width="5.4" d="M-3-26-3.6-2.6M3.2-26 4.4-2.6"/><path stroke-width="3.6" d="M-3.6-1.4h-2M4.4-1.4h3"/><path d="M-7-53C-9-44-8.6-32-9.4-23-4-21 5-21 9.6-23 8.6-33 9-45 7-53 4-55.6-4-55.6-7-53z"/><path stroke-width="4" d="M-6.6-50C-10-44-11-38-10.4-29"/><path stroke-width="3.8" d="M6.4-51 15-58.6 23.6-68"/><path stroke-width="1.7" d="M23.6-68 27-72"/><path stroke-width="4" d="M0-53 .8-59"/><circle cx="2" cy="-64" r="6.7"/><path d="M-4-68C-9-66-10.6-60-13-58-8-56-4-58-2-61z"/>'
};
export function dusk() {
  const any = chance(2061), W = [-60, 1660], mist = (x, y, rx, ry, a = 1, c = 'h-mist') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#${c})" opacity="${a}"/>`,
    line = (f, step, x0 = W[0], x1 = W[1]) => span(Math.round((x1 - x0) / step) + 1, i => { const x = x0 + i * step; return [x, f(x)]; }),
    // a hill from its crest to its foot. colour: above, foot: the haze below
    hill = (id, P, foot, rim = '') => `<path fill="url(#${id})"${rim} d="${path([...P, [P.at(-1)[0], foot], [P[0][0], foot]])}"/>`, rim = a => ` stroke="url(#h-rim)" stroke-width="4.5" stroke-opacity="${a}"`;
  const one = crest([[-60, 630], [200, 622], [460, 628], [700, 624], [880, 612], [1010, 602], [1130, 610], [1290, 588], [1450, 604], [1660, 594]], 71, 9, 74, { sharp: true }),
    two = crest([[-60, 634], [240, 634], [500, 642], [760, 636], [930, 640], [1100, 626], [1260, 634], [1430, 614], [1660, 620]], 74, 7, 58, { sharp: true }),
    three = crest([[-60, 646], [180, 648], [420, 660], [640, 666], [800, 660], [960, 668], [1120, 660], [1280, 646], [1660, 640]], 77, 5, 120),
    four = crest([[-60, 632], [130, 644], [330, 670], [520, 690], [700, 696], [900, 694], [1060, 688], [1180, 668], [1280, 632], [1350, 618], [1420, 622], [1530, 642], [1660, 648]], 79, 4, 90),
    left = crest([[-60, 660], [120, 674], [280, 692], [420, 707], [560, 718], [650, 722]], 82, 2.4, 60), right = crest([[1130, 744], [1200, 738], [1330, 712], [1450, 690], [1660, 668]], 83, 2.4, 60),
    near = crest([[-60, 698], [60, 708], [230, 730], [430, 754], [620, 771], [760, 788], [900, 806], [1060, 816], [1220, 812], [1380, 800], [1520, 790], [1660, 778]], 85, 3, 46);
  // where trees stand: in woods, with meadows between them
  const wood = (f, foot, size, seed, { rows, gap, thick = .1, kinds = 'fflltb', x0 = W[0], x1 = W[1], free = () => false }) => {
    const n = rough(seed), out = [];
    for (let j = 0; j < rows; j++) {
      const list = [], s = size * (1 + j * .1);
      for (let x = x0 + any() * size; x < x1; x += s * (.34 + any() * .5)) { const y = f(x) + j * gap * (1 + j * .12) + any() * gap * .5; if (n(x / 150, j * .5, 2) > (j ? thick : thick - .3) && y < foot(x) && !free(x, y)) list.push([kinds[Math.floor(any() * kinds.length)], x, y + s * .06]); }
      out.push([s, list]);
    }
    return out;
  };
  const P1 = thin(line(one, 7), .5), P2 = thin(line(two, 6), .4), P3 = line(three, 5).map(([x, y]) => [x, y - any() ** 2 * 5]), P4 = thin(line(four, 12), .4), // the two shores beside the water: their upper edge, and below it the line where the water begins
    PL = [...thin(line(left, 10, -60, 640), .3), ...thin(span(24, i => { const t = i / 23; return [652 - 330 * t, 723 + 60 * t ** .7 + 2.5 * sin(t * 11)]; }), .3), [322, 860], [-60, 860]],
    PR = [...thin(line(right, 10, 1140, 1660), .3), [1660, 860], [1420, 860], ...thin(span(24, i => { const t = i / 23; return [1420 - 288 * t, 812 - 67 * t ** .8 + 2.5 * sin(t * 12)]; }), .3)], PN = thin(line(near, 9), .3),
    woodFour = wood(four, () => 704, 10, 91, { rows: 6, gap: 8, thick: .02, free: (x, y) => abs(x - 1346) < 66 && y < 650 || x > 905 && x < 1205 && y > 672 }), woodLeft = wood(left, () => 730, 17, 93, { rows: 4, gap: 10, thick: -.1, x1: 590 }), woodRight = wood(right, () => 744, 17, 95, { rows: 5, gap: 10, thick: -.06, x0: 1236 });
  // the village
  const spot = [], lights = [];
  for (const [Z, h, x0, x1, m] of [[1640, 17, 975, 1170, 8], [1470, 9, 945, 1196, 11], [1320, 2, 930, 1212, 12]]) for (let i = 0; i < m; i++) {
    const x = x0 + (x1 - x0) * (i + .2 + any() * .6) / m; if (abs(x - 1062) < 15 && Z === 1470) continue;
    const w = 11 + any() * 6, wall = 4.6 + any() * 2.4;
    spot.push({ x, Z: Z + any() * 40, h, w, d: 8 + any() * 2, wall, roof: 4.4 + any() * 1.8, turn: (any() - .5) * 1.5, lit: any() < .56 ? [[(any() - .5) * w * .5, 1.6 + any() * (wall - 3.4)], ...any() < .3 ? [[w * .3, 1.7]] : []] : [] });
  }
  const street = [spot.slice(0, 8), spot.slice(8, -12), spot.slice(-12)].map(houses), church = houses([{ x: 1070, Z: 1478, h: 9, w: 26, d: 12, wall: 9, roof: 8, turn: .16, lit: [[-6, 3.4], [0, 3.4], [6, 3.4]] }]), [tx, ty] = vale(at(1056, 1478), 1478, 9), tower = [[-4.4, 0], [4.4, 0], [4.4, -30], [2.6, -34], [0, -61], [-2.6, -34], [-4.4, -30]].map(([x, y]) => [tx + x, ty + y]),
    build = ({ wall, gable, roof, ridge }, k) => `<path fill="${['#626676', '#545a6b', '#474e60'][k]}" d="${wall}"/><path fill="${['#7a7a86', '#6f707e', '#62667a'][k]}" d="${gable}"/><path fill="${['#565b6c', '#474d5e', '#3a4152'][k]}" d="${roof}"/><path fill="none" stroke="#f0d9ca" stroke-width="4" opacity=".7" d="${ridge}"/>`;
  const [bowl, bowlDefs, top] = ear([1346, 623], 1.27);
  // the line of poles that comes over from the village: the last one stands beside it, on the other side of the water
  const poles = [[1530, 806, 214], [1388, 778, 118], [1312, 756, 73], [1266, 742, 48], [1236, 732, 33], [1217, 706, 23]], arm = .13, wires = [], posts = [];
  poles.forEach(([x, y, h], i) => {
    posts.push(`<path stroke-width="${r(max(4, h * .16))}" d="M${fifth(x)} ${fifth(y + 8)}V${fifth(y - h)}M${fifth(x - h * arm)} ${fifth(y - h * .93)}h${fifth(h * arm * 2)}${i < 3 ? `M${fifth(x - h * arm * .72)} ${fifth(y - h * .81)}h${fifth(h * arm * 1.44)}` : ''}"/>`);
    const q = poles[i + 1]; if (!q) return;
    for (const [k, l] of [[-1, .95], [0, 1], [1, .95], ...i < 3 ? [[-.7, .83], [.7, .83]] : []]) { const a = [x + k * h * arm, y - h * l], b = [q[0] + k * q[2] * arm, q[1] - q[2] * l], c = [(a[0] + b[0] * 1.35) / 2.35, (a[1] + b[1] * 1.35) / 2.35 + h * .15]; wires.push(`M${a.map(fifth).join(' ')}Q${c.map(fifth).join(' ')} ${b.map(fifth).join(' ')}`); }
  });
  const [px, py, ph] = poles[0]; wires.push(...[[-1, .95], [0, 1], [1, .95], [-.7, .83], [.7, .83]].map(([k, l]) => `M${fifth(px + k * ph * arm)} ${fifth(py - ph * l)}Q${fifth(1640)} ${fifth(py - ph * l + 34)} ${fifth(1760)} ${fifth(py - ph * l - 40 + k * 16)}`));
  /* grass: a tuft is a marker as well. It stands thick on the edge of the slope, where one sees it against the light, and thins out below */
  const tuft = (id, seed, dark, lit) => { const a = chance(seed); return `<marker id="${id}" overflow="visible"><g fill="none" stroke-linecap="round">${[[lit, 3], [dark, 5]].map(([c, w], k) => `<path stroke="${c}" stroke-width="${w}" d="${span(k ? 9 : 3, () => { const x = (a() - .5) * 130, l = 22 + a() ** 2 * 78, b = (a() - .4) * 80; return `M${Math.round(x)} 9q${Math.round(b * .1)}-${Math.round(l * .7)} ${Math.round(b)}-${Math.round(l)}`; }).join('')}"/>`).join('')}</g></marker>`; },
    grass = (ids, f, size, step, seed, thick) => { const a = chance(seed), n = rough(seed + 40); return ids.map((id, i) => row(id, span(Math.floor((W[1] - W[0]) / step), k => { const x = W[0] + (k + (i + a() * 1.6) / ids.length) * step; return ['', x, f(x) + a() * 5]; }).filter(([, x]) => n(x / 70, i * .3, 2) > thick), size * (.75 + i * .4))).join(''); };
  // a sprig: short leaves that stick out to all sides
  const sprig = (id, seed) => { const a = chance(seed); return `<marker id="${id}" overflow="visible"><path fill="none" stroke="#1f2635" stroke-width="15" stroke-linecap="round" d="${span(17, i => { const t = -PI * (1.15 - 1.3 * i / 16) + (a() - .5) * .3, k = 34 + a() * 52, l = 12 + a() * 10; return `M${Math.round(cos(t) * k)} ${Math.round(sin(t) * k)}l${Math.round(cos(t + (a() - .5)) * l)} ${Math.round(sin(t + (a() - .5)) * l)}`; }).join('')}"/></marker>`; };
  // water: lines of light and of shade that lie on it, wider the nearer they are
  const ripple = [[], [], []];
  for (let i = 0; i < 230; i++) { const y = 708 + any() ** 1.4 * 106, k = (y - 700) / 100, x = 380 + any() * 1000, w = (10 + any() ** 2 * 120) * (.3 + k), bright = 1 - clamp(abs(x + w / 2 - 860) / 420); ripple[any() < .34 + bright * .36 ? (bright > .45 ? 2 : 1) : 0].push(`M${fifth(x)} ${fifth(y)}h${fifth(w)}`); }
  const shimmer = (x, y0, y1, wide, m, seed) => { const a = chance(seed); return span(m, i => { const t = i / (m - 1), y = y0 + (y1 - y0) * t, w = wide * (.3 + .7 * sin(PI * (.12 + .8 * t))) * (.4 + a() * .8); return `M${fifth(x - w / 2 + (a() - .5) * wide * .4)} ${fifth(y)}h${fifth(w)}`; }).join(''); };
  // the windows are lit in three goes, and with each of them their light in the water
  const thirds = d => [0, 1, 2].map(k => d.match(/M[^M]+/g).filter((_, i) => i % 3 === k).join('')), windows = thirds([...street.map(s => s.window), church.window].join('')), mirrored = spot.filter(s => s.lit.length).map(({ x, Z }, i) => { const l = 5 + any() * 9; return `M${fifth(x + any() * 3)} ${fifth(709 + (Z - 1300) / 40)}v${fifth(l)}`; }).join(''), dim = thirds(mirrored);
  const person = (kind, x, y, high) => `<g transform="translate(${r(x)} ${r(y)}) scale(${short(high / 100, 1000)})" stroke-linecap="round" stroke-linejoin="round"><g fill="#d9c5bd" stroke="#d9c5bd" transform="translate(1.7 -1.2)">${WATCHERS[kind]}</g><g fill="#141822" stroke="#141822">${WATCHERS[kind]}</g></g>`;
  const umbel = '<g id="h-u" fill="none" stroke-linecap="round"><path stroke="#10141c" stroke-width="2.2" d="M0 0C-3-34 3-62 0-92"/><path stroke="#10141c" stroke-width="1.2" d="M0-92C-10-100-20-104-28-104M0-92C-7-104-13-109-18-112M0-92C-2-104-4-112-6-116M0-92C2-104 5-112 7-116M0-92C7-103 13-109 19-112M0-92C10-99 20-103 29-104M0-40C8-52 12-58 20-62M0-28C-8-40-13-46-22-48"/><path stroke="#10141c" stroke-width="7" d="M-28-105h0M-18-113h0M-6-117h0M7-117h0M19-113h0M29-105h0"/><path stroke="#c8b3ad" stroke-width="3.4" d="M-27-107h0M-22-108h0M-16-115h0M-11-115h0M-4-119h0M1-119h0M9-119h0M14-117h0M21-115h0M25-111h0M30-107h0"/></g>';
  const cloud = (x, y, l, h, a, seed) => { const n = rough(seed), up = span(33, i => { const t = i / 32; return [x + l * (t - .5), y - h * sin(PI * t) ** .8 * (.55 + .6 * n(t * 7, 1, 3))]; }), low = span(17, i => { const t = i / 16; return [x + l * (t - .5), y + h * .16 * sin(PI * t) * (1 + n(t * 9, 4))]; }).reverse(); return `<path opacity="${a}" d="${path([...up, ...low])}"/>`; };

  /* close to us at the left edge of the window stands a clump of trees, dark and without anything in it: there are the lowest names of the stem */
  const crowns = [[-30, 664, 74, 62], [44, 642, 62, 46], [118, 660, 58, 46], [168, 690, 48, 42], [206, 726, 40, 38], [84, 700, 110, 70]], n7 = rough(17),
    rough7 = (t, k) => 1 + .13 * n7(t * 2.6 + k * 9, k, 3), leaves = crowns.flatMap(([x, y, rx, ry], k) => span(54, i => { const t = -PI * (1.1 - 1.2 * i / 53) + any() * .05, q = rough7(t, k) * (.9 + any() * .16); return ['', x + rx * q * cos(t), y + ry * q * sin(t) + 3]; })).filter(([, x, y]) => !crowns.some(([a, b, c, d]) => hypot((x - a) / c, (y - b) / d) < .84)).sort((a, b) => a[1] - b[1]),
    crown = ([x, y, rx, ry], k) => path(span(40, i => { const t = i * TAU / 40, q = rough7(t > PI ? t - TAU : t, k) * .97; return [x + rx * q * cos(t), y + ry * q * sin(t)]; }));
  return [
    layer('is-sky', `<rect x="-900" y="-700" width="3400" height="1400" fill="url(#h-sky)"/><ellipse cx="985" cy="655" rx="800" ry="290" fill="url(#h-glow)"/><g fill="url(#h-cloud)" filter="url(#h-blur)">${fifths([[1180, 566, 560, 15, .6, 3], [760, 588, 420, 10, .5, 5], [1420, 536, 380, 13, .5, 7], [980, 602, 300, 7, .55, 9], [1330, 584, 300, 8, .5, 13]].map(c => cloud(...c)).join(''))}</g><g filter="url(#h-blur2)">${fifths(`<g fill="url(#h-bank)">${[[40, 612, 1640, 120, .74, 21], [410, 609, 1120, 84, .82, 23], [60, 606, 1300, 50, .7, 27]].map(c => cloud(...c)).join('')}</g>`)}</g>`,
      along('h-sky', 0, -80, 0, 660, [[0, '#1b2331'], [.36, '#293446'], [.6, '#3f4a5e'], [.78, '#566076'], [.9, '#7b7c8b'], [1, '#b9a8a4']])
      + `<radialGradient id="h-glow">${stops([[0, '#f7e2cf', .98], [.16, '#f0d5c3', .86], [.4, '#d8bdb2', .5], [.7, '#a59ba2', .18], [1, '#8a8995', 0]])}</radialGradient>`
      + along('h-cloud', 0, fifth(540), 0, fifth(604), [[0, '#59607299'], [.5, '#716f7d'], [1, '#a18e90']]) + along('h-bank', 0, fifth(505), 0, fifth(622), [[0, '#3f4a5e'], [.74, '#475166'], [.93, '#5f6375'], [1, '#9c8a8d']]) + '<filter id="h-blur" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="h-blur2" x="-5%" y="-30%" width="110%" height="160%"><feGaussianBlur stdDeviation="9 5"/></filter>'),
    '<i class="late-light"></i>',
    layer('is-stars', stars(33, 54, { y: [0, 400], a: .8, words: [[194, 90, 828, 400]] }) + light(862, 126, 34) + light(1512, 268, 30) + light(872, 292, 22)),
    '<canvas class="draws is-comet" data-draws="comet" aria-hidden="true"></canvas>',
    layer('is-far', `${fifths(hill('h-1', P1, 720, rim(.6)))}${mist(860, 640, 720, 26, .8)}${fifths(hill('h-2', P2, 720, rim(.55)))}${mist(760, 664, 800, 22, .8)}${fifths(hill('h-3', P3, 740, rim(.4)))}`,
      along('h-rim', fifth(200), 0, fifth(1500), 0, [[0, '#f5e0d0', .1], [.3, '#f8e6d6', .8], [.5, '#fff0e2'], [.72, '#f8e6d6', .8], [1, '#f5e0d0', .25]])
      + along('h-1', 0, fifth(590), 0, fifth(664), [[0, '#8f8c99'], [.5, '#a69da4'], [1, '#c4b3ad']]) + along('h-2', 0, fifth(610), 0, fifth(680), [[0, '#777a8b'], [.6, '#96919b'], [1, '#b5a7a6']]) + along('h-3', 0, fifth(640), 0, fifth(704), [[0, '#5e6577'], [.55, '#7b7c8a'], [1, '#a19a9f']])
      + `<radialGradient id="h-mist">${stops([[0, '#ecd8ca', .85], [.5, '#dcc8bf', .45], [1, '#d3c1ba', 0]])}</radialGradient><radialGradient id="h-low">${stops([[0, '#a9a3aa', .75], [.5, '#9a98a2', .4], [1, '#8f8f9b', 0]])}</radialGradient>`
      + Object.entries(TREES).map(([k, d]) => `<path id="h-${k}" d="${d}"/>`).join('') + grove('h-4', '#4d576a', '#8f8c98') + grove('h-5', '#2f3848', '#6f7180')),
    layer('is-valley', `${mist(640, 688, 700, 20, .7)}${fifths(hill('h-4', P4, 760))}${bowl}<g fill="none" transform="scale(.5)">${woodFour.slice(0, 1).map(([s, l]) => row('h-4', l, s)).join('')}</g>`,
      along('h-4', 0, fifth(618), 0, fifth(716), [[0, '#555d70'], [.6, '#687081'], [1, '#8f8c97']]) + bowlDefs),
    // (the woods are two layers and so is the slope below, because one alone takes a browser too long to paint)
    layer('is-woods', `<g fill="none" transform="scale(.5)">${woodFour.slice(1, 3).map(([s, l]) => row('h-4', l, s)).join('')}</g>`),
    layer('is-village', `<g fill="none" transform="scale(.5)">${woodFour.slice(3).map(([s, l]) => row('h-4', l, s)).join('')}</g>${mist(780, 706, 620, 18, .8)}${mist(1060, 700, 260, 14, .4)}
      ${fifths(street.map((s, k) => (k === 1 ? build(church, 1) + `<path fill="#4a5061" stroke="#f0d9ca" stroke-width="3" stroke-opacity=".5" d="${path(tower)}"/>` : '') + build(s, k)).join(''))}`),
    layer('is-water', `<path fill="url(#h-water)" d="M380 706H1390V830H380Z"/>${fifths(`<g fill="none" stroke-linecap="round" stroke-width="3.4"><path stroke="#6b7083" opacity=".5" d="${ripple[0].join('')}"/><path stroke="#d5c5be" opacity=".45" d="${ripple[1].join('')}"/><path stroke="#fdeee0" opacity=".6" d="${ripple[2].join('')}"/></g><g class="glints" fill="none" stroke="#fff" stroke-linecap="round"><ellipse cx="${fifth(962)}" cy="${fifth(778)}" rx="150" ry="150" fill="url(#h-glint)" stroke="none"/><path stroke-width="4.5" opacity=".75" d="${shimmer(962, 748, 806, 20, 15, 5)}"/><path stroke-width="8" opacity=".95" d="${shimmer(962, 764, 793, 26, 7, 6)}"/></g>`)}${mist(860, 706, 560, 7, .9)}`,
      `<radialGradient id="h-glint">${stops([[0, '#fff', .55], [.4, '#f4eeea', .2], [1, '#e6dedb', 0]])}</radialGradient>` + along('h-water', 0, 706, 0, 822, [[0, '#9a959c'], [.1, '#d2beb4'], [.36, '#c5b5b0'], [.7, '#9c98a1'], [1, '#737a8d']])),
    layer('is-shore', `${fifths(`<path fill="url(#h-5)" d="${path(PL)}${path(PR)}"/>`)}<g fill="none" transform="scale(.5)">${[...woodLeft, ...woodRight].map(([s, l]) => row('h-5', l, s)).join('')}</g>${mist(300, 736, 460, 18, .5, 'h-low')}${mist(1400, 742, 360, 18, .5, 'h-low')}`, along('h-5', 0, fifth(664), 0, fifth(760), [[0, '#394355'], [1, '#5a6172']])),
    '<i class="falls"></i>',
    `<div class="lights">${layer('is-windows', fifths(windows.map((d, k) => `<g fill="#ffd49a"${['', ' class="second"', ' class="third"'][k]}><path d="${d}"/><path fill="none" stroke="#ffd49a" stroke-width="7" stroke-dasharray="9 7" opacity=".55" d="${dim[k]}"/></g>`).join('')))}<i class="warns" style="--x:${r(top[0])};--y:${r(top[1])}"></i></div>`,
    layer('is-clump', `<g fill="#1e2533">${fifths(`<path d="${crowns.map(crown).join('')}"/>`)}<path d="M-120 700H244V900H-120z"/></g><g fill="none" transform="scale(.5)">${row('h-7', leaves.filter((_, i) => i % 2), 10)}${row('h-8', leaves.filter((_, i) => i % 2 < 1), 7)}</g>`, sprig('h-7', 21) + sprig('h-8', 22)),
    layer('is-poles', `<g fill="none" stroke="#232a38" stroke-linecap="round">${fifths(posts.join(''))}</g>${fifths(`<path fill="none" stroke="#2a3140" stroke-width="4" d="${wires.join('')}"/>`)}`),
    layer('is-slope', `${fifths(hill('h-6', PN, 1100))}<g fill="none" transform="scale(.5)">${grass(['h-g', 'h-j'], near, 10, 9, 3, -2)}${grass(['h-j', 'h-g'], x => near(x) + 2, 17, 16, 5, .05)}</g><g class="pair">${person('tall', 640, near(640) + 2, 50)}${person('small', 665, near(665) + 2, 48)}</g>`,
      along('h-6', 0, fifth(700), 0, fifth(870), [[0, '#2a3242'], [.4, '#202836'], [1, '#181d28']]) + tuft('h-g', 8, '#222938', '#6d6c79') + tuft('h-j', 9, '#1f2634', '#565a6a')),
    layer('is-grass', `<g fill="none" transform="scale(.5)">${grass(['h-q', 'h-r'], x => near(x) + 22, 22, 30, 4, 0)}${grass(['h-r', 'h-q'], x => near(x) + 52, 30, 40, 6, 0)}</g><use href="#h-u" transform="translate(398 800) scale(.62)"/><use href="#h-u" transform="translate(432 812) scale(-.48 .5)"/><use href="#h-u" transform="translate(1246 872) scale(.86)"/><use href="#h-u" transform="translate(1290 880) scale(-.7 .72)"/><use href="#h-u" transform="translate(1212 880) scale(.55 .56)"/>`,
      tuft('h-q', 10, '#1d2330', '#384052') + tuft('h-r', 12, '#1b212d', '#323a4b') + umbel)
  ].join('');
}

/* ---------- 2455: a night as long as six hours of light on one picture. The sky turns round the Pole Star (the trails are drawn by the browser), and from the horizon a fine
   line goes up to it, on the slope of the signature: the way of the song. The light on it is where the song is by now. On both sides of the line stands the name
   that means pole of the stars, in the same wire as the years */
const POLE = [700, 200], SENT = [250, 800];
export function polar() {
  const k = 16, foot = 604, left = POLE[0] - .75 * (foot - POLE[1]) - 11.1 * k, any = chance(446), ridge = crest([[-500, 812], [-60, 806], [250, 800], [470, 812], [760, 828], [1040, 832], [1320, 824], [1660, 806], [2100, 812]], 2008, 5, 130), wood = rough(24),
    trees = span(520, i => { const x = -500 + i * 5 + any() * 5; return ['fft'[Math.floor(any() * 3)], x, ridge(x) + 2 + any() * 5]; }).filter(([, x]) => abs(x - SENT[0]) > 26 && wood(x / 120, 3, 2) > -.12);
  return [
    '<canvas class="draws is-trails" data-draws="trails" aria-hidden="true"></canvas>',
    layer('is-song', `<path stroke="#e6eef2" stroke-width="1.2" opacity=".55" d="M${SENT.join(' ')}L${POLE.join(' ')}"/><path class="so-far" stroke="#fff" stroke-width="2.4" pathLength="100" d="M${SENT.join(' ')}L${POLE.join(' ')}"/>
      <path fill="#fdfbf6" d="${inWire('星极', [left, foot], k)}"/>
      <circle cx="${POLE[0]}" cy="${POLE[1]}" r="96" fill="url(#p-warm)"/>${light(...POLE, 88)}<circle cx="${POLE[0]}" cy="${POLE[1]}" r="5" fill="#fffaf0"/>
      <g class="front" style="offset-path:path('M${SENT.join(' ')}L${POLE.join(' ')}')"><circle r="26" fill="url(#p-front)"/><circle r="4" fill="#ff6a48"/></g>`,
      round('p-warm', ...POLE, 96, [[0, '#fff3dc', .8], [.12, '#ffeed2', .42], [.4, '#f3e2c8', .12], [1, '#e8dcc8', 0]]) + round('p-front', 0, 0, 26, [[0, '#ffd9cd'], [.18, '#ff8a70', .8], [.45, '#ff7a5c', .28], [1, '#ff7a5c', 0]])),
    layer('is-ridge', `${fifths(`<path fill="url(#p-land)" stroke="#6f868d" stroke-opacity=".35" stroke-width="4" d="${path([...thin(span(131, i => [-500 + i * 20, ridge(-500 + i * 20)]), .4), [2100, 1100], [-500, 1100]])}"/>`)}<g fill="none" transform="scale(.5)">${row('p-t', trees.filter((_, i) => i % 3), 13)}${row('p-t', trees.filter((_, i) => i % 3 < 1), 19)}</g>
      <path fill="#0d1417" d="M${SENT[0] - 9} ${SENT[1] - 9}a10.500 10.500 0 0 0 14.700 11z"/><path stroke="#0d1417" stroke-width="1.6" d="M${SENT[0] - 3} ${SENT[1]}l-4 9M${SENT[0] - 2} ${SENT[1]}l4 9"/>`,
      along('p-land', 0, fifth(800), 0, fifth(860), [[0, '#0f171b'], [1, '#0a1013']]) + grove('p-t', '#0d1417', '#1c2a30', [-4, 4]))
  ].join('');
}

/* ---------- 46000: between the stars. The small red one goes by, behind the golden record */
export const passing = () => layer('is-stars', stars(45, 170, { x: [-300, 1000], a: .75, words: [[196, 104, 824, 206], [196, 440, 760, 772]] }))
  + `<div class="passes">${layer('', `<circle cx="742" cy="330" r="34" fill="url(#g-red)"/><circle cx="742" cy="330" r="3.600" fill="#ffd7c4"/>`, round('g-red', 742, 330, 34, [[0, '#ff9a78', .95], [.14, '#ff6a48', .75], [.4, '#ff6a48', .2], [1, '#ff6a48', 0]]))}${notes([{ text: 'Gliese 445', at: [694, 284], to: [732, 321], side: 'left' }])}</div>`;
