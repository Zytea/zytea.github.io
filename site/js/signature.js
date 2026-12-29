/* Your name on the stage. Its three open lines do most of the moving: the left one runs out behind her, the right one
   grows into the repo tree or runs to the name of the scene, the one that hangs down flows into the orbit. Now and
   then a light runs through it. */
import { PI, clamp, line, mix, smooth } from './draw.js';
import { STAR, drawMark, lightOnRail, rail, runLight, writeMark } from './mark.js';

export function signature(star, { tree, sound }) {
  let sign, stars = [], done = '', written = 0, light = -1, rested = 0, beat = 0, glide = null;
  const me = { get now() { return sign; }, get written() { return written; } };

  // it writes itself. k: so much of it is there already
  me.write = (k = 0) => { written = k; };
  me.finish = () => { written = 1; };
  me.changed = () => { done = ''; };
  me.light = () => { light = 0; };
  // the star: over the last line at home, on the repo pushed last, then on the name of the scene you are in
  me.lay = (L, latest) => {
    const m = L.mark, size = L.phone ? 8 : 12, end = tree.end(latest);
    done = '';
    stars = L.list.map(({ scene }) => scene === 'home' && !L.gallery ? {
      x: m.x + STAR[0] * m.u,
      y: m.y + STAR[1] * m.u,
      h: Math.max(13, m.u * 1.05)
    }
      : scene === 'repos' && end ? { x: end[0] + 5, y: end[1], h: size }
      : { x: L.stops[L.order.indexOf(scene)] ?? -40, y: L.h - L.navH, h: size });
  };

  me.pose = (F, L) => {
    const a = F.a.sign,
      b = F.b.sign,
      e = smooth(.06, .82, F.f),
      late = smooth(.36, .74, F.f),
      home = F.a.scene === 'home';
    sign = {};
    for (const n in a) sign[n] = mix(a[n], b[n], home && n === 'r' ? late : e);
    // it grows and shrinks round the point where its lines meet
    sign.u = a.u * (b.u / a.u) ** e;
    sign.x = sign.jx - 9 * sign.u;
    sign.y = sign.jy - 11 * sign.u;
    // the line that hangs down follows the orbit
    if (F.home > .001 && F.stem) sign.b = mix(sign.b, F.stem, smooth(.3, .9, F.home));
    written = F.calm ? 1 : Math.min(1, written + F.dt / 1.7);
    // the light: when it has been quiet for a while, or once a bar
    const now = sound.playing ? sound.position() : -1, go = now >= 0 ? now < beat : rested > 6;
    beat = now;
    rested = F.rest < .01 && written >= 1 ? rested + F.dt : 0;
    if (go && light < 0 && F.name === 'home' && !F.calm) light = rested = 0;
    if (light >= 0) { light += F.dt / 1.9; if (light > 1 || F.home < .5) light = -1; }
    return sign;
  };

  // the left-hand line lies behind her, so the pen at the back draws it
  me.rail = (pen, ink, red) => {
    // they hardly overlap: two soft edges on top of each other would look like a step
    const it = rail(sign, sign.l, written);
    if (!it) return;
    pen.ribbon(it.points, it.wide, ink);
    if (light >= 0) {
      const [from, to] = lightOnRail(sign, light),
        P = Array.from({ length: 9 }, (_, i) => [mix(from, to, i / 8), sign.y]);
      if (to > from) pen.ribbon(P, i => it.at(P[i][0]) * .9, red);
    }
  };

  me.draw = (c, F, L, ink, red) => {
    const name = F.a.scene,
      all = tree.length,
      to = name === 'home' ? smooth(.40, .97, F.f) * all : name === 'repos' ? all : 0,
      from = name === 'repos' ? smooth(.03, .5, F.f) * all : 0;
    const key = [
      sign.x, sign.y, sign.u, sign.r, sign.b, from, to, written, light, tree.hot, ink
    ].map(v => typeof v === 'number' ? v.toFixed(3) : v).join();
    if (key === done) return;
    done = key;
    c.clearRect(0, 0, L.w, L.h);
    c.fillStyle = c.strokeStyle = ink;
    if (to > from && L.order.includes('repos')) { // while it grows, the tree hangs on the line and travels with it
      c.save();
      if (name === 'home')
        L.phone
          ? c.translate(sign.jx - L.signs.repos.jx, sign.jy - L.signs.repos.jy)
          : c.translate(sign.x + 36 * sign.u - tree.root[0], sign.jy - tree.root[1]);
      tree.draw(c, from, to);
      c.restore();
    }
    const small = name !== 'home' && F.b.scene !== 'home',
      ends = { l: small ? sign.l : sign.x, r: sign.r, b: sign.b };
    c.fillStyle = ink;
    written < 1 ? writeMark(c, sign, ends, written) : drawMark(c, sign, ends);
    if (light >= 0) runLight(c, sign, light, red);
    // the way from the name to one repo
    if (name === 'repos' && F.f < .05 && tree.hot >= 0) {
      const way = tree.way(tree.hot);
      if (way.length) {
        c.strokeStyle = red;
        c.lineWidth = tree.unit * .62;
        c.beginPath();
        line(c, way);
        c.stroke();
      }
    }
  };

  me.star = (F, L, colour) => {
    const a = stars[F.k],
      b = stars[F.k + 1] || a,
      hot = F.name === 'repos' && F.rest < .05 && tree.lit >= 0 && tree.tip(tree.lit),
      e = smooth(.04, .9, F.f),
      up = Math.sin(PI * e),
      far = Math.hypot(b.x - a.x, b.y - a.y);
    if (!a) return;
    let x = mix(a.x, b.x, e), y = mix(a.y, b.y, e) - up * far * .16;
    // from one repo to the next it glides
    if (hot) {
      const k = F.calm || !glide ? 1 : 1 - Math.exp(-F.dt * 11), [gx, gy] = glide || [x, y];
      glide = [x, y] = [mix(gx, hot[0] + 5, k), mix(gy, hot[1], k)];
    } else glide = null;
    star.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${(up * clamp((b.x - a.x) / 9, -70, 70)).toFixed(1)}deg) scale(${(mix(a.h, b.h, e) / 30 * (1 + up * clamp(far / 900, 0, 1))).toFixed(3)})`;
    star.style.opacity = written < .9 ? 0 : '';
    star.style.fill = colour;
  };
  return me;
}
