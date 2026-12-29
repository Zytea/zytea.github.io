/* The six instruments at home. They are painted, and what moves on them is live: the display shows the repo tree, the
   reels turn while the pattern plays, the chronometer keeps the time. Each of them leads to its scene. They circle
   her on orbits of their own, round the same middle as the constellations. */
import { $, $$, PI, TAU, clamp, clock, fit, fourStar, line, mix, setText, smooth } from './draw.js';
import { orbit } from './orbit.js';
import { treeOf } from './repos.js';

const LIGHT = '#eaf2ff', BRASS = '#b98f4a', INK = '#141a33', RED = '#c8242b';
// where the live part sits on each painting: its middle and its radius, in widths and heights of the picture
const FACE = { display: [.501, .482, .292], chronometer: [.5023, .491, .338], tape: [.284, .4286, .172, .72] };

export function instruments(box, sound) {
  if (!box) return { set() {}, lay() {}, draw() {}, orbits() {} };
  const all = Object.fromEntries($$('.g', box).map((e, i) => [
    e.dataset.kit,
    { e, c: $('canvas', e), body: $('.g-body', e), label: $('b', e), phase: i * 2.4 }
  ]));
  let tree = null, last = null, drawnAt = -1, turn = 0, told = '', rings = [], came = 0;
  // nothing moves on a painting that is not there yet
  for (const { body } of Object.values(all)) {
    const i = $('img', body);
    if (i.complete && i.naturalWidth) continue;
    body.classList.add('is-coming');
    i.addEventListener('load', () => body.classList.remove('is-coming'));
    // no network just now: ask again, after 2, 4, 8 seconds and so on
    let pause = 1;
    const again = () => { if ((pause *= 2) < 60) setTimeout(() => { i.src = i.src; }, pause * 1000); };
    i.addEventListener('error', again);
    if (i.complete) again();
  }

  return {
    set(repos, latest) { tree = treeOf(repos, { user: '', next: '', most: 14 }); last = latest; },
    lay(L) {
      drawnAt = -1;
      rings = [];
      if (!L.kit) for (const a of Object.values(all)) { a.at = null; a.e.style.cssText = ''; }
      else place(L);
      for (const a of Object.values(all)) if (a.c) { a.w = a.body.offsetWidth; a.h = a.body.offsetHeight; }
    },
    draw(F, L) {
      came = F.calm ? 1 : clamp(came + F.dt / 2.2, 0, 1);
      for (const a of Object.values(all))
        if (a.at) {
          // when the page opens they come in along their orbits, and they leave the same way
          const t = F.time * .3 + a.phase,
            away = 1 - smooth(0, 1, came - .02 * a.phase * (1 - came)) + (1 - F.home) * .8,
            [x, y] = ringOf(F, a.at.r)(a.at.a + (Math.sin(t) * 5 / a.at.r) + away * .5);
          a.x = x;
          a.y = y;
          a.e.style.transform = `translate(${(x - a.at.w / 2).toFixed(2)}px,${(y - a.high / 2).toFixed(2)}px)`;
          a.e.style.opacity = (1 - smooth(.08, .42, away)).toFixed(3);     // not while it still flies over the words
          // the words under it stay level
          a.body.style.transform = `rotate(${(Math.sin(t * .9 + 1) * 1.5).toFixed(3)}deg)`;
        }
      // for somebody who wants no motion time stands still here, but the chronometer goes on
      const hm = F.calm && clock(F.ms).hm;
      if (drawnAt >= 0 && F.time - drawnAt < .032 && F.time >= drawnAt && hm === told) return;
      told = hm;
      turn += (sound.playing ? sound.bpm / 60 * PI / 2 : .12) * Math.min(.1, Math.max(0, F.time - drawnAt));
      drawnAt = F.time;
      const D = all.display, T = all.tape, C = all.chronometer;
      if (D?.w) screen(fit(D.c, D.w, D.h), D.w, D.h, F.time);
      if (T?.w) reels(fit(T.c, T.w, T.h), T.w, T.h);
      if (C?.w) hands(fit(C.c, C.w, C.h), C.w, C.h);
    },
    // Their orbits: thin lines that come out of the light and go on behind the window. Not through the words under an
    // instrument
    orbits(pen, F, covers) {
      const show = smooth(.75, 1, F.home) * smooth(.2, 1, came);
      if (!rings.length || show < .01) return;
      const { left, top, k } = rings,
        words = Object.values(all).filter(a => a.at).map(({ x, y, high, body, label, at }) => {
          const from = y - high / 2 + body.offsetHeight,
            half = Math.max(at.w * .3, label.parentElement.offsetWidth * .5, 62 * k);
          return [x - half, from + 2 * k, x + half, y + high / 2 + 3 * k];
        });
      for (const r of rings) {
        const at = ringOf(F, r), n = 120, P = [], A = [];
        for (let i = 0; i <= n; i++) {
          const [x, y] = at(mix(-.1, 1.5, i / n));
          P.push([x, y]);
          A.push(
            words.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3]) || covers(x, y) > .3
              ? 0
              : smooth(left - 60 * k, left + 60 * k, x) * smooth(top - 10 * k, top + 90 * k, y)
          );
        }
        const soft = A.map((v, i) => (v + (A[i - 1] ?? v) + (A[i + 1] ?? v)) / 3);
        pen.alpha = show;
        pen.ribbon(P, 1.3 * k, i => [...F.INK, soft[i] * .5]);
      }
      pen.alpha = 1;
    }
  };

  // An orbit follows the pointer only half as far as the line round her: it is much larger
  function ringOf(F, r) {
    const { cx, cy, inc, roll } = F.pose, own = rings.pose;
    return orbit({ cx, cy, inc: mix(own.inc, inc, .4), roll: mix(own.roll, roll, .4), r });
  }
  // Which orbit leads through the place each of them should have. Two that share one stand where it is as high as
  // they should be. Only where that would move them far aside each gets an orbit of its own
  function place(L) {
    const { left, right, foot, all: list } = L.kit,
      lead = $('.asp-lead', box.parentElement),
      top = Math.max(L.kit.top, lead?.offsetHeight ? lead.offsetTop + lead.offsetHeight + 13 * L.kit.k : 0),
      room = foot - top,
      k = Math.min(L.kit.k, room / mix(530, 455, smooth(310, 420, room))),       // in a low window they are smaller
      pose = L.orbits.home,
      { cx, cy } = pose,
      [ci, si] = [Math.sin(pose.inc) * Math.cos(pose.roll), Math.sin(pose.roll)],
      lift = Math.hypot(ci, si),
      lean = Math.atan2(ci, si);
    const want = list.map(([name, n, u, v, wide]) => {
      const a = all[name], w = wide * k;
      if (!a) return null;
      a.e.style.width = w.toFixed(1) + 'px';
      a.high = a.e.offsetHeight;
      const x = clamp(mix(left, right, u), left + w / 2, right - w / 2),
        y = mix(top + a.high / 2, foot - a.high / 2, v);
      // the point of the circle that is seen at x, y
      const dx = x - cx, dy = cy - y, c = Math.cos(pose.roll), s = Math.sin(pose.roll);
      return { a, n, w, x, y, r: Math.hypot(dx * c + dy * s, (dx * s - dy * c) / Math.sin(pose.inc)) };
    }).filter(Boolean);
    for (const p of want) {
      const same = want.filter(q => q.n === p.n),
        mean = same.reduce((s, q) => s + q.r, 0) / same.length,
        r = same.some(q => Math.abs(q.r - mean) > 110 * k) ? p.r : mean;
      if (!rings.includes(r)) rings.push(r);
      // twice on its way round it is as high as that
      const up = Math.asin(clamp((cy - p.y) / r / lift, -1, 1)),
        at = orbit({ ...pose, r }),
        off = a => Math.abs(at(a)[0] - p.x),
        two = [lean + up, lean + PI - up];
      p.a.at = { r, w: p.w, a: off(two[1]) < off(two[0]) ? two[1] : two[0] };
    }
    Object.assign(rings, { pose, left, top, k });
  }

  function screen(c, w, h, time) { // the repo tree, as it looks from far away. The one that was pushed last blinks
    const [u, v, r] = FACE.display, x = u * w, y = v * h, R = r * w;
    if (!tree) return;
    const g = c.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, 'rgba(150,190,255,.30)');
    g.addColorStop(1, 'rgba(150,190,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.arc(x, y, R, 0, TAU);
    c.fill();
    c.clip();
    const rows = tree.rows,
      deep = Math.max(...tree.nodes.map(n => n.depth)),
      X = d => x + (d / deep - .5) * R * 1.36,
      Y = row => y + ((row + .5) / rows - .5) * R * 1.62;
    c.strokeStyle = LIGHT;
    c.lineWidth = Math.max(.9, w / 130);
    c.lineJoin = 'round';
    c.beginPath();
    for (const n of tree.nodes)
      if (n.parent >= 0) {
        const p = tree.nodes[n.parent],
          x0 = X(p.depth),
          y0 = Y(p.row),
          y1 = Y(n.row),
          s = Math.min(Math.abs(y1 - y0) * .75, X(1) - X(0));
        line(c, [[x0, y0], [X(n.depth) - s, y0], [X(n.depth), y1]]);
      }
    c.stroke();
    for (const n of tree.nodes)
      if (!n.kids.length) {
        c.fillStyle = LIGHT;
        c.beginPath();
        c.arc(X(n.depth), Y(n.row), w / 95, 0, TAU);
        c.fill();
        if (n.repo === last) {
          c.fillStyle = '#ffd9a0';
          c.beginPath();
          fourStar(c, X(n.depth), Y(n.row), w / 15 * (1 + .22 * Math.sin(time * 3)), w / 46);
          c.fill();
        }
      }
  }
  function reels(c, w, h) {
    // tape on both reels, and three arms on each
    const [u, v, r, u2] = FACE.tape, full = [.93, .66];
    [u, u2].forEach((U, i) => {
      const x = U * w, y = v * h, R = r * w;
      c.fillStyle = 'rgba(16,22,46,.9)';
      c.beginPath();
      c.arc(x, y, R * full[i] * .92, 0, TAU);
      c.fill();
      c.lineWidth = .6;
      c.strokeStyle = 'rgba(180,200,235,.25)';
      for (const k of [.5, .62, .74, .84])
        if (k < full[i]) {
          c.beginPath();
          c.arc(x, y, R * k, 0, TAU);
          c.stroke();
        }
      c.save();
      c.translate(x, y);
      c.rotate(turn * (i ? 1.25 : 1));
      c.strokeStyle = '#e8edf5';
      c.lineWidth = R * .16;
      c.lineCap = 'round';
      for (let k = 0; k < 3; k++) {
        c.rotate(TAU / 3);
        c.beginPath();
        c.moveTo(0, R * .2);
        c.lineTo(0, R * .86);
        c.stroke();
      }
      c.lineWidth = R * .07;
      c.beginPath();
      c.arc(0, 0, R * .9, 0, TAU);
      c.stroke();
      c.fillStyle = BRASS;
      c.beginPath();
      c.arc(0, 0, R * .2, 0, TAU);
      c.fill();
      c.fillStyle = INK;
      c.beginPath();
      c.arc(0, 0, R * .07, 0, TAU);
      c.fill();
      c.restore();
    });
  }
  function hands(c, w, h) {
    const [u, v, r] = FACE.chronometer,
      x = u * w,
      y = v * h,
      R = r * w,
      now = Date.now() + 288e5,
      s = now / 1000 % 60,
      m = now / 6e4 % 60,
      H = now / 36e5 % 12;
    c.translate(x, y);
    c.strokeStyle = c.fillStyle = INK;
    c.lineCap = 'butt';
    for (let i = 0; i < 60; i++) {
      const a = i * TAU / 60, long = i % 5 ? .04 : .13;
      c.lineWidth = i % 5 ? .7 : 1.5;
      c.beginPath();
      c.moveTo(Math.sin(a) * R * .95, -Math.cos(a) * R * .95);
      c.lineTo(Math.sin(a) * R * (.95 - long), -Math.cos(a) * R * (.95 - long));
      c.stroke();
    }
    const hand = (a, from, to, wide, colour) => {
      c.save();
      c.rotate(a);
      c.fillStyle = colour;
      c.beginPath();
      c.moveTo(-wide, -R * from);
      c.lineTo(0, -R * to);
      c.lineTo(wide, -R * from);
      c.lineTo(0, R * .12);
      c.closePath();
      c.fill();
      c.restore();
    };
    hand(H / 12 * TAU, .1, .52, R * .055, INK);
    hand(m / 60 * TAU, .1, .82, R * .042, INK);
    c.strokeStyle = RED;
    c.lineWidth = 1.1;
    c.beginPath();
    c.moveTo(-Math.sin(s / 60 * TAU) * R * .2, Math.cos(s / 60 * TAU) * R * .2);
    c.lineTo(Math.sin(s / 60 * TAU) * R * .88, -Math.cos(s / 60 * TAU) * R * .88);
    c.stroke();
    c.fillStyle = BRASS;
    c.beginPath();
    c.arc(0, 0, R * .055, 0, TAU);
    c.fill();
  }
}

// the short line under each instrument
export function captions(box, news, now) {
  if (!box) return;
  const say = (kit, text) => setText($(`[data-kit=${kit}] i`, box), text), c = clock(now);
  if (news.last) {
    const p = clock(Date.parse(news.last.pushed));
    say('display', `Last notes ${p.year === c.year ? `${p.day}, ${p.hm}` : p.date}`);
  }
  say('chronometer', `${c.hm}, UTC+8`);
}
