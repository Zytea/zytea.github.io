/* The name on its grid, 36 by 18. Everything slanted in it is the long side of a triangle with the sides 3, 4 and 5;
   a brass triangle goes from stroke to stroke and shows it. The Z has it twice as large: 6, 8 and 10. Three of its
   lines have open ends: pull them. A tap plays the name: a line over it shows how high each of its sixteen steps
   lies, and that is the tune called ZYTEA in Signal. The strokes themselves are in ../mark.js. SLOPES lists the
   slanted ones, from one end to the other, in grid units. */
import { clamp, mix, smooth } from '../draw.js';
import { STAR, drawMark, runLight } from '../mark.js';
import { sound } from '../sound.js';
import { BRASS, FAINT, INK, RED, SOFT } from './kit.js';

const SLOPES = [
    [[11, 0], [5, 8]], [[5, 8], [9, 11]], [[9, 11], [12, 7]], [[16, 7], [13, 11]], [[25.5, 7], [22.5, 11]],
    [[25.5, 7], [28.5, 11]]
  ],
  TUNE = [...'9742566554455444'].map(Number),
  STEP = .119,
  EACH = 2.6;
// how far the open ends run out when nobody pulls: 1 is to the edge of the drawing
const reach = { l: 1, r: 1, b: 1 };

export default {
  ratio: 1.34,
  label: 'The name Zytea as it is drawn on this site, on a grid of 36 by 18 units. Every slanted stroke is the long '
    + 'side of a triangle with the sides 3, 4 and 5, and three lines run out to the left, to the right and down.',
  hint: 'Pull one of its open ends, or tap to hear the name as a tune',
  start: () => ({ pull: { ...reach }, speed: { l: 0, r: 0, b: 0 }, held: '', song: -1, last: -1, light: 0 }),
  draw(k, s, o) {
    const { c } = k,
      u = o.w * (o.small ? .84 : .80) / 36,
      m = { x: (o.w - 36 * u) / 2, y: o.h * .5 - 7.6 * u, u, w: .62 },
      X = x => m.x + x * u,
      Y = y => m.y + y * u,
      P = ([x, y]) => [X(x), Y(y)];

    // the hand: whatever is nearest to it gets pulled. When it lets go, the line swings back. An arrow key pushes the
    // end that lies against its way
    const [dx, dy] = o.drag;
    if (dx || dy) {
      if (o.held && o.pointer) s.held ||= o.pointer[1] > Y(12.5) ? 'b' : o.pointer[0] < X(14) ? 'l' : 'r';
      const e = s.held ||= dy ? 'b' : dx < 0 ? 'r' : 'l',
        by = e === 'b' ? dy / (o.h - Y(11)) : e === 'l' ? -dx / X(0) : dx / (o.w - X(29));
      s.pull[e] = clamp(s.pull[e] + by * .9, e === 'l' ? -.9 : 0, 1.06);
      s.speed[e] = 0;
    } else if (!o.held) {
      s.held = '';
      for (const e in s.pull) {
        s.speed[e] += ((1 - s.pull[e]) * 60 - s.speed[e] * 5) * o.dt;
        s.pull[e] += s.speed[e] * o.dt;
      }
    }
    const l = mix(m.x, 0, s.pull.l),
      r = mix(X(29), o.w, s.pull.r),
      b = mix(Y(11.6), o.h, s.pull.b),
      sway = o.still ? 0 : Math.sin(o.time * .5) * .01;

    // the grid, and its two scales
    c.fillStyle = 'rgba(20,26,51,.3)';
    c.beginPath();
    for (let i = 0; i <= 36; i++)
      for (let j = 0; j <= 18; j++) {
        const d = i % 6 || j % 6 ? .55 : 1.05;
        c.rect(X(i) - d, Y(j) - d, d * 2, d * 2);
      }
    c.fill();
    const top = Y(-1.4), left = X(-1.1);
    for (let i = 0; i <= 36; i++) k.line([[X(i), top], [X(i), top - (i % 6 ? 4 : 9)]], .8, i % 6 ? FAINT : BRASS);
    for (let j = 0; j <= 18; j++)
      if (!o.small) k.line([[left - 6, Y(j)], [left - 6 - (j % 6 ? 4 : 9), Y(j)]], .8, j % 6 ? FAINT : BRASS);
    for (let i = 0; i <= 36; i += o.small ? 12 : 6)
      k.text(String(i), X(i), top - 19, { size: 12, weight: 440, colour: BRASS, align: 'center', halo: false });
    if (!o.small)
      for (let j = 6; j <= 18; j += 6)
        k.text(String(j), left - 22, Y(j), { size: 12, weight: 440, colour: BRASS, align: 'right', halo: false });

    // every slope, drawn on beyond the letters: there are only two directions, and the foot of the Z stands square to
    // one of them
    for (const [p, q] of SLOPES) {
      const d = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(...d), far = 7.5;
      k.line(
        [P([p[0] - d[0] / n * far, p[1] - d[1] / n * far]), P([q[0] + d[0] / n * far, q[1] + d[1] / n * far])],
        .7,
        'rgba(20,26,51,.17)',
        [1, 4]
      );
    }

    drawMarkWith(INK);
    function drawMarkWith(colour) { c.fillStyle = colour; drawMark(c, m, { l, r, b: b + sway }); }
    if (!o.still) { const t = o.time % 9 / 3.4; if (t < 1) runLight(c, { ...m, l, r }, t, '#7fa0f0'); }

    // the brass triangle: 3 across, 4 down, 5 along the stroke
    const at = o.time / EACH,
      i = Math.floor(at) % SLOPES.length,
      f = o.still ? .5 : at % 1,
      a = smooth(0, .16, f) * (1 - smooth(.86, 1, f)),
      [p, q] = SLOPES[i],
      corner = i === 1 ? [p[0], q[1]]
        : i === 0 ? [q[0], p[1]]
        : i === 2 ? [q[0], p[1]]
        : i === 3 ? [p[0], q[1]]
        : [p[0], q[1]],
      times = Math.abs(q[1] - p[1]) === 8 ? 2 : 1,
      run = smooth(0, .3, f);
    if (o.song < 0 || s.song < 0) {
      c.globalAlpha = a;
      const A = P(p),
        C = P(corner),
        B = P(q),
        go = (u, v) => [u[0] + (v[0] - u[0]) * run, u[1] + (v[1] - u[1]) * run];
      k.path([A, C, B], true);
      c.fillStyle = 'rgba(214,176,104,.17)';
      c.fill();
      k.line([A, go(A, C)], 1.3, BRASS);
      k.line([B, go(B, C)], 1.3, BRASS);
      k.line([A, B], 1.1, BRASS, [5, 4]);
      const flat = Math.abs(corner[1] - p[1]) < .01 ? [A, C] : [B, C],
        tall = flat[0] === A ? [B, C] : [A, C],
        mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2],
        M = mid(...flat),
        N = mid(...tall),
        H = mid(A, B),
        out = Math.sign(M[1] - H[1]) || 1,
        side = Math.sign(N[0] - H[0]) || 1,
        size = o.small ? 13 : 15,
        off = m.w * u / 2 + size * .8;
      k.text(String((i === 1 ? 4 : 3) * times), M[0], M[1] + out * off, { size, colour: BRASS, align: 'center' });
      k.text(String((i === 1 ? 3 : 4) * times), N[0] + side * off, N[1], { size, colour: BRASS, align: 'center' });
      k.text(String(5 * times), H[0] - side * off * .95, H[1] - out * off * .72, {
        size,
        colour: BRASS,
        align: 'center'
      });
      c.globalAlpha = 1;
    }

    // the three open ends
    for (const [x, y, dx, e] of [
      [clamp(l, 12, o.w) + (s.pull.l < .92 ? 0 : 6), Y(0), -1, 'l'],
      [clamp(r, 0, o.w - 12) - (s.pull.r < .92 ? 0 : 6), Y(11), 1, 'r'],
      [X(9), clamp(b, 0, o.h - 12) - (s.pull.b < .92 ? 0 : 6), 0, 'b']
    ]) {
      const beat = 1 + .16 * Math.sin(o.time * 2.2 + dx * 2), hot = s.held === e;
      k.glow(x, y, 26, '255,214,140', hot ? .8 : .45);
      k.star(x, y, (hot ? 15 : 11) * beat, hot ? RED : e === 'b' ? '#fffaf0' : INK);
    }
    k.glow(X(STAR[0]), Y(STAR[1]), u * 2.4, '255,196,120', .5);
    k.star(X(STAR[0]), Y(STAR[1]), u * 1.12, RED);

    // the tune
    const n = TUNE.length, spot = i => [X((i + .5) * 36 / n), Y(-3.9 - TUNE[i] * .52)];
    if (o.tap || (o.pointer && !s.was && o.tap === undefined)) { s.song = 0; s.last = -1; }
    s.was = !!o.pointer;
    if (s.song >= 0) {
      const now = Math.floor(s.song / STEP);
      if (now !== s.last && now < n) {
        s.last = now;
        if (o.tap !== undefined)
          try { sound.strike(4, TUNE[now]); } catch {
            /* a computer without a loudspeaker */
          }
      }
      s.song += o.still ? 1 / 60 : o.dt;
      const gone = 1 - smooth(n * STEP + .6, n * STEP + 1.8, s.song);
      c.globalAlpha = gone;
      k.line(TUNE.slice(0, Math.min(n, now + 1)).map((_, i) => spot(i)), .9, SOFT);
      for (let i = 0; i < n; i++) {
        const [x, y] = spot(i), since = s.song - i * STEP;
        if (since < 0) { k.dot(x, y, 1.4, FAINT); continue; }
        const hot = Math.exp(-since * 4);
        if (hot > .05) k.glow(x, y, 30, '255,196,120', hot * .8);
        k.star(x, y, 5 + 9 * hot, hot > .3 ? RED : INK);
      }
      c.globalAlpha = 1;
      if (gone <= 0) s.song = -1;
    }
  }
};
