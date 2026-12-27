/* The small instruments on the first screen. */
import { PI, TAU, colours, fit, fourStar, line } from './draw.js';
import { treeOf } from './repos.js';

// the repo tree as a small diagram, with the way to the repo that was pushed last lit up
export function smallTree(repos, latest) {
  const tree = treeOf(repos, { user: '', next: ' ', most: 40 }), last = tree.nodes.findIndex(n => n.repo === latest), way = tree.path(last);
  return (canvas, time) => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w) return; const c = fit(canvas, w, h), { paper, red } = colours(), row = (h - 14) / Math.max(1, tree.rows - 1), col = w / 4.1, X = n => 10 + n.depth * col, Y = n => 7 + n.row * row;
    for (const n of tree.nodes) {
      if (n.parent < 0) continue; const p = tree.nodes[n.parent], slope = Math.min(col * .92, Math.abs(Y(n) - Y(p)) * .75), on = way.includes(n.id), P = [[X(p), Y(p)], [X(n) - slope, Y(p)], [X(n), Y(n)]]; if (n.repo || n.more) P.push([X(n) + col * .32, Y(n)]);
      c.lineWidth = on ? 2.4 : 1.1; c.strokeStyle = on ? red : paper; c.beginPath(); line(c, P); c.stroke();
    }
    c.fillStyle = paper; for (const n of tree.nodes) if (n.repo || n.more) { c.beginPath(); c.arc(X(n) + col * .32, Y(n), 2.1, 0, TAU); c.fill(); }
    if (last >= 0) { const e = tree.nodes[last]; c.beginPath(); fourStar(c, X(e) + col * .32 + 2, Y(e), 11 + Math.sin(time * 2.4) * 1.6, 5); c.fill(); }
  };
}

// the sixteen steps as a disc. The hand turns even when nothing sounds
export function smallSteps(canvas, sound, time) {
  const s = canvas.clientWidth; if (!s) return; const c = fit(canvas, s, s), { ink, paper, red } = colours(), R = s / 2, hub = R * .47, each = (R * .93 - hub) / 5, at = sound.playing ? sound.position() : time * sound.bpm / 60 % 16;
  c.translate(R, R); c.fillStyle = ink; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill();
  for (let k = 0; k < 5; k++) for (let i = 0; i < 16; i++) {
    const a = -PI / 2 + i * TAU / 16, on = sound.on(k, i); c.beginPath(); c.arc(0, 0, R * .93 - (k + .42) * each, a + .05, a + TAU / 16 - .05);
    c.lineWidth = on ? each * .62 : 1; c.strokeStyle = !on ? 'rgba(245,247,248,.32)' : Math.floor(at) % 16 === i ? red : k === 4 ? '#7fa0ff' : paper; c.stroke();
  }
  const a = -PI / 2 + at / 16 * TAU; c.strokeStyle = red; c.lineWidth = 3; c.beginPath(); line(c, [[Math.cos(a) * hub * .92, Math.sin(a) * hub * .92], [Math.cos(a) * R, Math.sin(a) * R]]); c.stroke();
  c.fillStyle = paper; c.beginPath(); c.arc(0, 0, hub * .86, 0, TAU); c.fill(); c.fillStyle = ink; c.beginPath();
  if (sound.playing) { c.rect(-hub * .30, -hub * .32, hub * .22, hub * .64); c.rect(hub * .08, -hub * .32, hub * .22, hub * .64); } else line(c, [[-hub * .22, -hub * .38], [hub * .42, 0], [-hub * .22, hub * .38]]); c.fill();
}
