/* The repo tree, in the geometry of the signature: level runs and one slope, 3 across to 4 down.
   It grows out of the right-hand line of the name. Every line knows how far from the name it starts,
   so the tree can be drawn up to any length: that is the whole animation. */
import { $, clamp, clock, count, line, make, shortDate } from './draw.js';
import { treeOf } from './repos.js';

export function repoTree(box, stage, rules, changed) {
  let repos = [], tree, most = 0, els = [], T = null, hot = -1;

  // one element for each name. The page positions them, the browser does the rest: links, focus, reading order
  function fill() {
    tree = treeOf(repos, { ...rules, most }); hot = -1;
    els = tree.nodes.map((n, i) => {
      const link = n.repo || n.more, el = make(link ? 'a' : 'span', `asp-node d${n.depth}${link ? ' leaf' : ''}`), r = n.repo;
      if (!link) el.textContent = n.name;
      else {
        el.href = r ? r.url : n.url; el.target = '_blank'; el.rel = 'noopener'; el.append(make('b'), make('i'));
        $('b', el).textContent = r ? r.short : n.name; $('i', el).textContent = r ? r.title : count(n.more, 'repo');
        if (r && r.name !== r.short) $('b', el).append(make('s', '', r.name.slice(r.short.length)));                      // the term is already on the branch: narrow windows leave it out
        if (r?.stars) $('i', el).append(make('u', '', `${r.title ? ', ' : ''}${count(r.stars, 'star')}`));
        if (r?.pushed) { const ms = Date.parse(r.pushed), t = make('time', '', shortDate(ms)); t.dateTime = r.pushed; t.append(make('u', '', ', ' + clock(ms).hm)); el.append(t); }
      }
      const on = () => { hot = i; changed(); }, off = () => { if (hot === i) { hot = -1; changed(); } };
      el.addEventListener('pointerenter', on); el.addEventListener('focus', on); el.addEventListener('pointerleave', off); el.addEventListener('blur', off);
      return el;
    });
    box.replaceChildren(...els);
  }

  function lay(L) {
    const { w, h, phone } = L, want = phone ? Math.max(8, Math.floor((h - 100) / 21) - 8) : Math.max(8, Math.floor(h * .575 / 19) + 1);
    if (want !== most) { most = want; fill(); }
    const nodes = tree.nodes, k = clamp(w / 1440, .62, 1.12), u = phone ? 3.1 : clamp(w / 312, 3.3, 5.8), X = [], Y = [], S = [0];
    const weights = (phone ? [.94, .94, .72, .5] : [1, .86, .7, .5]).map(v => v * u * .96), weight = d => weights[Math.min(3, d)];
    const kids = i => nodes[i].kids, leaf = i => !kids(i).length, x0 = L.plateAt.repos.w + (phone ? 14 : w * .02);
    T = { lines: [], way: [], length: 0, u, X, Y };
    const add = (P, d, start) => { let n = 0; for (let i = 1; i < P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); T.lines.push({ P, w: weight(d), start, n }); T.length = Math.max(T.length, start + n); return start + n; };
    const put = (i, x, y, width, middle) => { els[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateY(${middle ? -50 : -100}%)`; els[i].style.width = width ? width.toFixed(0) + 'px' : ''; };
    let pitch;

    if (phone) { // too narrow for five columns: the same tree, and its trunk is the line that runs down from the Y
      const y0 = L.ruler + 16 + 11 * u; pitch = Math.min(46, (h - L.navH - 26 - y0) / nodes.length); X[0] = x0 + 9 * u - 4; Y[0] = y0;
      L.signAt.repos = { jx: x0 + 9 * u, jy: y0, u, w: .94, l: -9, r: x0 + 36 * u, b: y0 + 7 * u };
      nodes.forEach((n, i) => {
        if (!i) return; const xp = X[n.parent] + 4; Y[i] = y0 + (i + .7) * pitch; X[i] = xp + 16;
        T.way[i] = [[xp, Y[n.parent]], [xp, Y[i] - 13.3], [xp + 10, Y[i]], [X[i] + 10, Y[i]]]; S[i] = add(T.way[i], n.depth, S[n.parent]); put(i, X[i] + 15, Y[i], w - X[i] - 25, true);
      });
    } else {
      const from = Math.max(L.ruler + h * .085, h * .20), to = h * .775, gaps = Math.max(1, tree.rows - 1); pitch = Math.min(74, (to - from) / gaps);
      const y0 = (from + to - pitch * gaps) / 2; nodes.forEach((n, i) => { Y[i] = y0 + n.row * pitch; });
      const run = [34, 142, 92].map((v, d) => Math.max(v * k, d ? 18 + Math.max(0, ...nodes.map((n, i) => n.depth === d && !leaf(i) ? els[i].offsetWidth : 0)) : 0));      // a level run is as long as the name on it
      X[0] = x0 + 36 * u; L.signAt.repos = { jx: x0 + 9 * u, jy: Y[0], u, w: .96, l: -9, r: X[0] + 1, b: h + 9 };
      (function grow(i) {
        const d = nodes[i].depth, own = kids(i); if (!own.length) return;
        const rise = own.map(c => Math.abs(Y[c] - Y[i])), column = X[i] + (run[d] ?? 92 * k) + Math.max(...rise) * .75, last = Math.max(...rise.map(r => column - r * .75));
        add([[X[i], Y[i]], [last + weight(d) * .2, Y[i]]], d, S[i]);
        own.forEach((c, j) => {
          const fork = column - rise[j] * .75, end = column + (leaf(c) ? 26 * k : 0), P = rise[j] < 1 ? [[fork, Y[i]], [end, Y[c]]] : [[fork, Y[i]], [column, Y[c]], [end + (leaf(c) ? 0 : 1), Y[c]]];
          X[c] = end; S[c] = add(P, d + 1, S[i] + fork - X[i]); T.way[c] = [[X[i], Y[i]], ...P]; grow(c);
        });
      })(0);
      nodes.forEach((n, i) => leaf(i) ? put(i, X[i] + 15 * k, Y[i], w * .978 - X[i] - 15 * k, true) : put(i, X[i] + 3, Y[i] - weight(n.depth) / 2 - 8));
    }
    stage.style.setProperty('--pit', pitch.toFixed(1) + 'px');
  }

  return {
    set(list) { repos = list; if (most) fill(); }, lay,
    get hot() { return hot; }, get hotRepo() { return tree.nodes[hot]?.repo; }, get length() { return T.length; }, get root() { return [T.X[0], T.Y[0]]; }, get unit() { return T.u; },
    draw(c, from, to) { // the part of the tree between two distances from the name
      c.lineJoin = 'miter';
      for (const e of T.lines) { const a = Math.max(0, from - e.start), b = Math.min(e.n, to - e.start); if (b <= a) continue; c.setLineDash(a > 0 || b < e.n ? [b - a, 1e5] : []); c.lineDashOffset = -a; c.lineWidth = e.w; c.beginPath(); line(c, e.P); c.stroke(); }
      c.setLineDash([]); c.lineDashOffset = 0;
    },
    way: i => tree.path(i).flatMap(n => T.way[n] || []),             // from the name to one repo, as one bent line
    end(repo) { const i = tree.nodes.findIndex(n => n.repo === repo); return i < 0 ? T.way.at(-1).at(-1) : T.way[i].at(-1); }
  };
}
