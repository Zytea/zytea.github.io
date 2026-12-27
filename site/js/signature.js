/* Your name on the stage. Its three open lines do most of the moving: the left one runs to the edge, the right one grows into the
   repo tree or runs to the name of the scene, the one that hangs down draws her. Now and then a light runs through it. */
import { PI, clamp, line, mix, smooth, wrap } from './draw.js';
import { STAR, drawMark, lightOnRail, runLight, writeMark } from './mark.js';
import { sunAt } from './sky.js';

export function signature(star, { tree, sheets, colours, sound }) {
  let sign, stars = [], done = '', written = 0, light = -1, rested = 0, beat = 0; const me = { get now() { return sign; }, get written() { return written; } };

  me.write = () => { written = 0; }; me.finish = () => { written = 1; };
  me.lay = (L, latest) => { // the star: over the last line at home, on the repo pushed last, then on the name of the scene you are in
    const m = L.mark, size = L.phone ? 9 : 12.5, end = tree.end(latest); done = '';
    stars = L.order.map((name, i) => name === 'home' ? { x: m.x + STAR[0] * m.u, y: m.y + STAR[1] * m.u, h: Math.max(15, m.u * 1.4) } : name === 'repos' ? { x: end[0] + 4, y: end[1], h: size } : { x: L.stops[i], y: L.h - L.navH, h: size }); stars.push(stars[0]);
  };
  me.changed = () => { done = ''; };

  me.pose = (F, L) => {
    const a = L.sign[F.k], b = L.sign[F.k + 1], e = smooth(.06, .82, F.f), late = smooth(.36, .74, F.f), home = L.order[F.k] === 'home'; sign = {};
    for (const n in a) sign[n] = mix(a[n], b[n], home && n === 'r' ? late : e);
    sign.u = a.u * (b.u / a.u) ** e; sign.x = sign.jx - 9 * sign.u; sign.y = sign.jy - 11 * sign.u;                  // it grows and shrinks round the point where its lines meet
    written = F.calm ? 1 : Math.min(1, written + F.dt / 1.7);
    const now = sound.playing ? sound.position() : -1, go = now >= 0 ? now < beat : rested > 6; beat = now;           // the light: when it has been quiet for a while, or once a bar
    rested = F.rest < .01 && written >= 1 ? rested + F.dt : 0; if (go && light < 0 && F.name === 'home' && !F.calm) light = rested = 0; if (light >= 0) { light += F.dt / 1.9; if (light > 1 || F.home < .5) light = -1; }
    return sign;
  };

  // the left-hand line lies behind her, so the pen at the back draws it
  me.rail = c => {
    const { x, y, u, w, l } = sign, end = mix(l, x + 1, clamp(written / .3, 0, 1)); c.line([[l, y], [end, y]], w * u, colours.ink);
    if (light >= 0) { const [from, to] = lightOnRail(sign, light); if (to > from) c.line([[from, y], [to, y]], w * u, colours.red); }
  };

  me.draw = (c, F, L) => {
    const name = L.order[F.k], hung = Math.abs(F.from('writing')) < .16, all = tree.length, to = name === 'home' ? smooth(.40, .97, F.f) * all : name === 'repos' ? all : 0, from = name === 'repos' ? smooth(.03, .6, F.f) * all : 0;
    const key = [sign.x, sign.y, sign.u, sign.r, sign.b, from, to, written, light, tree.hot, hung ? F.time : 0].map(v => v.toFixed(3)).join(); if (key === done) return; done = key;
    c.clearRect(0, 0, L.w, L.h); c.fillStyle = c.strokeStyle = colours.ink;
    if (hung) sheets.strings(c, L, F.time, colours.ink);
    if (to > from) { // while it grows, the tree hangs on the line and travels with it
      c.save(); if (name === 'home') L.phone ? c.translate(sign.jx - L.signAt.repos.jx, sign.jy - L.signAt.repos.jy) : c.translate(sign.x + 36 * sign.u - tree.root[0], sign.jy - tree.root[1]);
      tree.draw(c, from, to); c.restore();
    }
    const corner = name !== 'home' && (F.k < L.order.length - 1 || F.f < .3), ends = { l: corner ? sign.l : sign.x, r: sign.r, b: sign.b }; c.fillStyle = colours.ink;
    written < 1 ? writeMark(c, sign, ends, written) : drawMark(c, sign, ends); if (light >= 0) runLight(c, sign, light, colours.red);
    if (name === 'repos' && F.f < .05 && tree.hot >= 0) point(c, L);
  };

  function point(c, L) { // the way from the name to one repo, and a line from the day it was pushed
    const bent = (P, w) => { c.strokeStyle = colours.red; c.lineWidth = w; c.beginPath(); line(c, P); c.stroke(); }, way = tree.way(tree.hot), repo = tree.hotRepo; if (way.length) bent(way, tree.unit * 1.1);
    if (!repo?.pushed || L.phone) return; const now = Date.now(), pushed = Date.parse(repo.pushed), x = L.w / 2 + wrap(sunAt(pushed) - sunAt(now) - L.bandAt.repos.rot) * L.perRadian, y = L.ruler, right = L.w * .99, end = tree.end(repo)[1];
    if (now - pushed < 330 * 864e5 && x > L.plateAt.repos.w) bent([[x, y - 14], [x, y + 10], [right, y + 10], [right, end], [right - 8, end]], 2.5);
  }

  me.star = F => {
    const a = stars[F.k], b = stars[F.k + 1], e = smooth(.04, .9, F.f), up = Math.sin(PI * e), far = Math.hypot(b.x - a.x, b.y - a.y);
    star.style.transform = `translate(${mix(a.x, b.x, e).toFixed(1)}px,${(mix(a.y, b.y, e) - up * far * .16).toFixed(1)}px) rotate(${(up * clamp((b.x - a.x) / 9, -70, 70)).toFixed(1)}deg) scale(${(mix(a.h, b.h, e) / 30 * (1 + up * clamp(far / 900, 0, 1))).toFixed(3)})`;
    star.style.opacity = written < .9 ? 0 : '';
  };
  me.light = () => { light = 0; };
  return me;
}
