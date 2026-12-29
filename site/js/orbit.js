/* The orbit: one line round her, and everything that hangs on it. It is the path of the Sun through the zodiac, so
   all that you see on it stands where it really stands: the constellations, the Sun, the Moon and the planets. It
   never leaves the stage, it only takes another pose.

     pose = { cx, cy, r        its middle and its radius, in px
              inc              how far we look down on it: 0 from the side, 90 degrees from above
              roll             how far it leans: a positive angle lifts its right side
              rot              which longitude stands in front
              wide             width of the line in front, in px; behind it is thinner
              lead             width at the point where the signature flows into it (0: nothing flows into it)
              ticks, figures, stars, bodies     how much of these shows, 0..1 }

   Everything is seen from very far away: no perspective, so a circle always stays a true ellipse. */
import { PI, RAD as D, TAU, clamp, mix, smooth, starPoints, wrap } from './draw.js';
import { zodiac } from './sky.js';

export function orbit({ cx, cy, r, inc, roll }) {
  const ci = Math.cos(inc), si = Math.sin(inc), cr = Math.cos(roll), sr = Math.sin(roll);
  // a: the angle on the ring, 0 in front, a quarter turn to the right; up: height above the ring; out: distance from
  // its middle. Gives [x, y, how near]
  const at = (a, up = 0, out = 1) => {
    const X = Math.sin(a) * out, Z = Math.cos(a) * out, y = up * ci - Z * si;
    return [cx + (X * cr - y * sr) * r, cy - (X * sr + y * cr) * r, up * si + Z * ci];
  };
  // its rightmost point: there a line that comes from above runs into it
  const wide = Math.sqrt(cr * cr + si * si * sr * sr);
  at.stem = Math.atan2(cr, si * sr);
  at.stemX = cx + r * wide;
  at.stemY = cy - r * sr * cr * ci * ci / wide;
  return Object.assign(at, { cx, cy, r, inc });
}

// WIDE: how large the constellations are, compared with their true width on the line
const N = 216,
  WIDE = 1,
  HALF = N / 2,
  LEAD = 112 * D,
  signs = zodiac.map(k => {
    const s = k.stars.reduce((a, b) => b.mag < a.mag ? b : a);
    return { ...k, first: s, lon: s.lon };
  });
const blend = (a, b, k) => [
  a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, mix(a[3] ?? 1, b[3] ?? 1, k)
];

// how far it is to the nearest of these words, and how much of the line is left there
const toWords = (words, x, y, high = 0) => Math.min(
  99,
  ...words.map(([l, t, r, b]) => Math.hypot(Math.max(l - x, x - r, 0), Math.max(t - y - high, y - high - b, 0)))
);
export const stepBack = (words, [x, y], much = 1) => 1 - .86 * much * smooth(15, 3, toWords(words, x, y));

/* back, front: the pens behind her and before her
   o = { pose, rot, ink, light, brass, red, alpha, time, dt, s, bodies
         dusk             1: the room is dark, so everything is drawn in light
         shade(x, y)      how dark she is there: over her hair the lines turn light
         free(x, y, pen)  whether a constellation can be seen there. Without it there are none
         words, quiet     boxes of words, as [left, top, right, bottom]: no star and no name stands in them, and the
                          line steps back behind them. quiet: how much, 0..1
         mouse }          [x, y] of the pointer */
export function drawOrbit(back, front, at, o) {
  const { pose, ink, light, brass, red, dusk, alpha, time, shade, words = [], quiet = 0 } = o,
    flat = Math.abs(Math.cos(pose.inc)) < .02,
    side = (a, c = Math.cos(a)) => flat || c < 0 ? back : front,
    base = blend(ink, light, dusk),
    width = pose.wide;
  const apart = (x, y, high = 0) => toWords(words, x, y, high), left = p => stepBack(words, p, quiet);
  const over = (x, y) => shade ? smooth(.34, .62, shade(x, y)) : 0,
    tone = (x, y, pen) => pen === front ? blend(base, light, over(x, y)) : base;

  // the line
  for (const pen of [back, front]) {
    const from = pen === front ? -PI / 2 : PI / 2, P = [], K = [], W = [], A = [];
    if (flat && pen === front) continue;
    const n = flat ? N : HALF;
    for (let i = 0; i <= n; i++) {
      const a = from + (flat ? TAU : PI) * i / n,
        p = at(a),
        near = pose.lead && pen === front
          ? clamp(1 - (a > at.stem ? (a - at.stem) / (PI / 2 - at.stem) : (at.stem - a) / LEAD), 0, 1)
          : 0;
      P.push(p);
      A.push(left(p));
      K.push(pen === front ? over(p[0], p[1]) : 0);
      W.push(mix(width * .56, width, flat ? 1 : (p[2] + 1) / 2) + Math.max(0, pose.lead - width) * near ** 2.6);
    }
    const soft = K.map((k, i) => {
      let s = 0, m = 0;
      for (let j = -3; j <= 3; j++) if (K[i + j] !== undefined) { s += K[i + j]; m++; }
      return s / m;
    });
    pen.alpha = alpha;
    if (dusk > .02) {
      pen.alpha = alpha * dusk * .5;
      pen.ribbon(P, i => W[i] * 5 + 9, i => [...light.slice(0, 3), A[i]], true);
      pen.alpha = alpha;
    }
    if (pen === front) pen.ribbon(P, i => W[i] * 3 + 12, i => [255, 255, 255, soft[i] * .55 * A[i]], true);
    pen.ribbon(
      P,
      i => W[i],
      i => {
        const [r, g, b, a] = blend(base, light, soft[i]);
        return [r, g, b, a * A[i]];
      }
    );
  }

  // fine marks along it, one for every five degrees and a longer one where a sign begins
  if (pose.ticks > .01)
    for (let i = 0; i < 72; i++) {
      const a = wrap(i * 5 * D - o.rot),
        pen = side(a),
        long = i % 6 === 0,
        p = at(a, 0, 1 + 5 / at.r + .004),
        q = at(a, 0, 1 + 5 / at.r + (long ? .034 : .014));
      pen.alpha = alpha * pose.ticks * (pen === back ? .34 : long ? .85 : .55) * left(q) ** 2;
      pen.line([p, q], long ? 1.2 : .9, tone(q[0], q[1], pen));
    }

  // the brightest star of each constellation on the line, and the constellation that hangs from it
  const names = [], taken = [];
  for (const k of signs) {
    const a0 = wrap(k.lon - o.rot), pen = side(a0), near = flat ? .7 : (Math.cos(a0) + 1) / 2;
    if (pose.figures > .01 && o.free) hang(k, a0, pen, near);
    // where the signature flows in, no star may sit on the joint, and none may stand in words
    if (pose.stars > .01) {
      const [x, y] = at(a0),
        high = clamp(44 - k.first.mag * 7, 15, 44) * mix(.62, 1.12, near) * (pose.tall || 1),
        clear = pose.lead > 0 ? smooth(5 * D, 13 * D, Math.abs(wrap(a0 - at.stem))) : 1;
      star(
        pen,
        [x, y],
        high * clear * smooth(4, 24, apart(x, y, high)) * (1 + .07 * Math.sin(time * 1.3 + k.lon * 7)),
        alpha * pose.stars,
        { base, light, dusk, k: pen === front ? over(x, y) : 0 }
      );
    }
  }

  // Flat, and the way one sees it from the Earth, so that one knows it again. It is only there where it has room
  function hang(k, a0, pen, near) {
    const [x, y] = at(a0),
      s = o.s || 1,
      size = at.r * WIDE * mix(.86, 1.06, near),
      S = k.stars.map(p => [x - wrap(p.lon - k.lon) * size, y - (p.lat - k.first.lat) * size]);
    let good = 0, all = 0;
    for (const [i, j] of k.lines)
      for (let n = 0; n <= 4; n++, all++)
        good += o.free(mix(S[i][0], S[j][0], n / 4), mix(S[i][1], S[j][1], n / 4), pen);
    const clear = pose.lead > 0 ? smooth(9 * D, 20 * D, Math.abs(wrap(a0 - at.stem))) : 1,
      own = k.lines.map(([i, j]) => [S[i], S[j]]),
      want = own.some(l => taken.some(m => cross(l, m))) ? 0 : clear * smooth(.8, .95, good / all);
    if (want > .3) taken.push(...own);
    k.there = o.dt ? mix(k.there ?? want, want, 1 - Math.exp(-o.dt * 2.5)) : want;
    if (k.there < .01) return;
    const hot = o.mouse && S.some(p => Math.hypot(p[0] - o.mouse[0], p[1] - o.mouse[1]) < 22 * s),
      show = alpha * pose.figures * k.there;
    pen.alpha = show * (hot ? 1 : mix(.62, .92, near));
    for (const [i, j] of k.lines) {
      // the lines stop a little before the stars, as on a chart
      const [a, b] = [S[i], S[j]],
        long = Math.hypot(b[0] - a[0], b[1] - a[1]),
        gap = Math.min(.3, 5.5 * s / long),
        P = Array.from(
          { length: 6 },
          (_, n) => {
            const t = mix(gap, 1 - gap, n / 5);
            return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
          }
        );
      pen.ribbon(P, (hot ? 2.2 : 1.6) * s, n => tone(...P[n], pen));
    }
    pen.alpha = show;
    k.stars.forEach((p, i) => {
      if (p === k.first) return;
      const colour = tone(...S[i], pen), r = clamp(4.3 - p.mag * .6, 1.7, 3.9) * s * mix(.8, 1.05, near);
      if (over(...S[i]) > .5 || dusk > .5) pen.glow(S[i][0], S[i][1], r * 4, [...light.slice(0, 3), .5]);
      pen.dot(S[i][0], S[i][1], r, colour);
    });
    names.push({ k, S, pen, show, s });
  }
  // their names, each where there is room beside its figure. A name can be read, or it is not there
  const written = [];
  for (const { k, S, pen, show, s } of names) {
    if (show < .4) continue;
    const tall = Math.max(o.least || 0, 12.5 * s),
      text = `${k.han} ${k.name}`,
      wide = tall * (2.6 + k.name.length * .68),
      [l, r] = [Math.min, Math.max].map(f => f(...S.map(p => p[0]))),
      [t, b] = [Math.min, Math.max].map(f => f(...S.map(p => p[1]))),
      seats = [
        [(l + r) / 2, b + tall * 1.5],
        [(l + r) / 2, t - tall * 1.4],
        [r + wide / 2 + tall, (t + b) / 2],
        [l - wide / 2 - tall, (t + b) / 2],
        [r, b + tall * 1.5],
        [l, b + tall * 1.5],
        [r, t - tall * 1.4],
        [l, t - tall * 1.4]
      ],
      good = ([x, y]) => [-.5, -.25, 0, .25, .5].every(d => o.free(x + d * wide, y, pen)
        && Math.abs(over(x + d * wide, y) - over(x, y)) < .3
        && !near(x + d * wide, y, tall))
        && words.every(([a, b, c, d]) => x + wide / 2 < a - 6 || x - wide / 2 > c + 6 || y < b - tall || y > d + tall)
        && written.every(([a, b, w]) => Math.abs(a - x) > (w + wide) / 2 + tall || Math.abs(b - y) > tall * 1.7),
      seat = k.seat !== undefined && good(seats[k.seat]) ? k.seat : seats.findIndex(good);
    k.seat = seat < 0 ? undefined : seat;
    if (seat < 0) continue;
    written.push([...seats[seat], wide]);
    const [x, y] = seats[seat], lit = dusk > .5 || pen === front && over(x, y) > .5;
    pen.alpha = smooth(.4, .8, show) * (lit ? 1 : .85);
    pen.text(
      text,
      400,
      [x, y],
      [tall, 0],
      [0, tall],
      lit ? light : base,
      lit ? [14, 20, 62, .5] : [...light.slice(0, 3), .45]
    );
  }
  // whether the line or one of its stars runs through here
  function near(x, y, room) {
    for (let i = 0; i < N; i += 2) {
      const p = at(i * TAU / N);
      if (Math.abs(p[0] - x) < room * 1.4 && Math.abs(p[1] - y) < room * 1.15) return true;
    }
    return signs.some(k => {
      const p = at(wrap(k.lon - o.rot));
      return Math.abs(p[0] - x) < room * 1.2 && Math.abs(p[1] - y) < 44 * (o.s || 1);
    });
  }

  if (pose.bodies > .01 && o.bodies)
    for (const b of o.bodies) {  // where the Sun, the Moon and the planets stand now
      const a = wrap(b.lon - o.rot), pen = side(a), p = at(a), sun = b.name === 'Sun', moon = b.name === 'Moon';
      pen.alpha = alpha * pose.bodies * (pen === back ? .75 : 1);
      if (sun) {
        pen.glow(p[0], p[1], 34, [255, 176, 92, .75]);
        pen.dot(p[0], p[1], 6.4, light);
        pen.dot(p[0], p[1], 4.9, red);
      } else {
        pen.dot(p[0], p[1], moon ? 5 : 3.9, tone(p[0], p[1], pen));
        pen.dot(p[0], p[1], moon ? 3.9 : 2.9, moon ? light : brass);
      }
    }
  back.alpha = front.alpha = 1;
}

const turns = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]),
  cross = ([a, b], [c, d]) => turns(a, b, c) * turns(a, b, d) < 0 && turns(c, d, a) * turns(c, d, b) < 0;

// a tall star with four points: light inside, a thin edge in the colour of the line, and a glow
export function star(pen, [x, y], high, alpha, { base, light, dusk = 0, k = 0, thin = .2 }) {
  if (high < 1) return;
  pen.alpha = alpha * mix(.5, .85, Math.max(dusk, k));
  pen.glow(x, y, high * .95, dusk > .5 || k > .3 ? light : [255, 255, 255]);
  pen.alpha = alpha;
  const P = starPoints(x, y, high, high * thin + 1.2);
  pen.area(P, light);
  if (dusk < .9 && k < .9) pen.line([...P, P[0]], clamp(high / 24, .9, 1.6), blend(base, light, Math.max(dusk, k)));
}
