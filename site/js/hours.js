/* Now: the hands of the great clock are light, with a star at the end of each, and the time stands beside it in the
   line alphabet. */
import { $, TAU, clamp, clock, mix, smooth } from './draw.js';
import { star, stepBack } from './orbit.js';
import { lettering } from './letters.js';
import { veil } from './rooms.js';

// where the second digit of a pair begins
const DIGIT = Object.fromEntries([...'0123456789'].map(d => [d, lettering(d)])),
  second = (a, b) => lettering(a + b).w - DIGIT[b].w;
const lengthOf = P => P.slice(1).reduce((n, p, i) => n + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
function part(P, k) { // the first part of a bent line, k of its length
  if (k >= 1) return P;
  let left = lengthOf(P) * k;
  const out = [P[0]];
  for (let i = 1; i < P.length; i++) {
    const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
    if (left < d) { out.push([mix(P[i - 1][0], P[i][0], left / d), mix(P[i - 1][1], P[i][1], left / d)]); break; }
    out.push(P[i]);
    left -= d;
  }
  return out;
}

export function hours(section) {
  if (!section) return {};
  const cells = Array.from({ length: 4 }, () => ({ now: '', was: '', t: 1 })), face = $('.asp-face', section);
  let box = null;
  return {
    lay(L) {
      // the digits end above the list, however long that is: on a phone they move up, on a computer they get smaller,
      // and on a phone that lies on its side there may be no room for them at all: the clock and its hands stay
      const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = face,
        end = $('.asp-list', section).offsetTop;
      box = L.phone ? { x, y: Math.min(y, end - h - 12), w, h } : { x, y, w, h: Math.min(h, end - y - 18) };
    },
    draw(back, front, F, L) {
      const d = F.from('now'), alpha = smooth(.45, .1, Math.abs(d));
      if (alpha <= 0) return;
      const at = F.ring,
        c = clock(F.now),
        s = F.now / 1000 % 60,
        m = +c.mm + (F.calm ? 0 : s / 60),
        h = (+c.hh % 12) + m / 60,
        { LIGHT, RED } = F,
        up = v => Math.PI - v * TAU;
      // where the four digits stand: in a row, or two by two
      const text = c.hh + c.mm,
        rows = L.phone || box.w > box.h * 3 ? 1 : 2,
        u = Math.min(box.w / (rows === 1 ? 41 : 19.4), box.h / (rows === 1 ? 4.6 : 11)),
        at1 = second(text[0], text[1]),
        at2 = second(text[2], text[3]),
        colon = at1 + DIGIT[text[1]].w + 1.6,
        left = rows === 1 ? [0, at1, colon + 3.4, colon + 3.4 + at2] : [0, at1, 0, at2],
        end = Math.max(...left.map((x, i) => x + DIGIT[text[i]].w)),
        room = box.h > 16,
        words = [...L.words.now, ...room ? [[box.x, box.y, box.x + end * u, box.y + (rows === 1 ? 4.6 : 11) * u]] : []];
      const shine = { base: LIGHT, light: LIGHT, dusk: 1 },
        // in a low window the rim reaches down to the names of the scenes. There it sinks into the mist. In a narrow
        // one it runs behind the words, and steps back
        seen = p => smooth(L.h - L.navH * .62, L.h - L.navH * 1.15, p[1]) * stepBack(words, p),
        lit = p => [...LIGHT.slice(0, 3), seen(p)];
      back.alpha = alpha;
      veil(back, L, [46, 28, 36], .66, .3);
      // where the light has been in this hour
      const P = Array.from({ length: 80 }, (_, i) => at(up(m / 60 * i / 79), 0, 1));
      back.alpha = alpha * .9;
      back.ribbon(P, i => 26 * i / 79, i => [255, 226, 176, .55 * i / 79 * seen(P[i])], true);
      back.ribbon(P, i => .6 + 2.4 * i / 79, i => lit(P[i]));
      back.alpha = alpha;
      for (let i = 0; i < 60; i++)
        if (i % 5) {
          const a = up(i / 60), p = at(a, 0, .975), q = at(a, 0, .955);
          back.alpha = alpha * .7 * seen(p);
          back.line([p, q], 1.1, LIGHT);
        }
      // two hands from the middle, which lies behind her, each with its star
      const big = clamp(L.h * .05, 26, 60), hub = at(0, 0, 0);
      for (const [turn, far, wide, high, thin] of [[h / 12, .62, 7, big, .24], [m / 60, 1, 4.4, big * .82, .2]]) {
        const a = up(turn),
          end = at(a, 0, far),
          hand = [hub, at(a, 0, far * .5), end],
          w = wide * clamp(L.h / 900, .7, 1.5);
        back.alpha = alpha;
        back.ribbon(hand, w * 5, i => [255, 226, 176, .5 * seen(hand[i])], true);
        back.ribbon(hand, i => [w * .5, w, w * .22][i], i => lit(hand[i]));
        const size = Math.min(high, L.h - L.navH * .68 - end[1]),
          clear = Math.min(...[-.7, -.35, 0, .35, .7].map(v => stepBack(words, [end[0], end[1] + v * size])));
        star(back, end, size, alpha * clear, { ...shine, thin });
      }
      // the second runs round the rim and draws a short tail
      const now = (F.calm ? Math.floor(s) : s) / 60, q = at(up(now), 0, 1);
      back.alpha = alpha * seen(q);
      if (!F.calm)
        back.ribbon(
          Array.from({ length: 13 }, (_, i) => at(up(now - .05 * (1 - i / 12)), 0, 1)),
          i => 1 + 4 * i / 12,
          i => [...RED, i / 12]
        );
      back.glow(q[0], q[1], 26, [255, 180, 140]);
      back.dot(q[0], q[1], clamp(L.h * .0065, 4.4, 8), LIGHT);
      back.dot(q[0], q[1], clamp(L.h * .0065, 4.4, 8) - 1.5, RED);

      // the time in lines. A digit that changes is unwritten and written anew
      const pen = L.phone ? front : back;
      pen.alpha = alpha;
      if (room) [...text].forEach((ch, i) => {
        const e = cells[i];
        if (e.now !== ch) {
          e.was = e.now;
          e.now = ch;
          e.t = F.calm || !e.was ? 1 : 0;
        }
        e.t = Math.min(1, e.t + F.dt / 1.1);
        const x = box.x + left[i] * u,
          y = box.y + (rows === 1 ? .3 : [.3, 6.5][i >> 1]) * u,
          wide = u * (L.phone ? .3 : .22);
        const write = (lines, k) => {
            for (const l of lines) {
              const Q = part(l, k).map(([a, b]) => [x + a * u, y + b * u]);
              if (Q.length < 2) continue;
              pen.line(Q, wide, LIGHT);
            }
          },
          glow = lines => {
            for (const l of lines)
              for (let j = 1; j < l.length; j++)
                pen.ribbon(
                  [l[j - 1], l[j]].map(([a, b]) => [x + a * u, y + b * u]),
                  wide * 5,
                  [255, 214, 160, .30 * alpha],
                  true
                );
          };
        if (e.t >= 1) {
          glow(DIGIT[ch].lines);
          write(DIGIT[ch].lines, 1);
        } else {
          if (e.t < .5) write(DIGIT[e.was].lines, 1 - e.t * 2); else write(DIGIT[ch].lines, e.t * 2 - 1);
        }
      });
      if (rows === 1 && room)
        for (const k of [.32, .72])
          star(
            pen,
            [box.x + (colon + 1.6) * u - k * 2.4 * u, box.y + (.3 + k * 4) * u],
            u * .8,
            alpha * (.6 + .4 * Math.cos(s * TAU)),
            shine
          );
      back.alpha = front.alpha = 1;
    }
  };
}
