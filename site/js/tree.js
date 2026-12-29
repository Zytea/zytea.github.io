/* The repo tree, in the geometry of the signature: level runs and one slope, 3 across to 4 down.
   It grows out of the right-hand line of the name. Every line knows how far from the name it starts,
   so the tree can be drawn up to any length: that is the whole animation. */
import { $, clamp, clock, count, line, make, mix, shortDate, smooth } from './draw.js';
import { treeOf } from './repos.js';

export function repoTree(box, stage, rules, changed) {
  let repos = [], tree, most = 0, els = [], T = null, hot = -1;
  // without the hours, without the terms, without the dates, without the number of stars
  const LESS = ['is-short', 'is-shorter', 'is-shortest', 'is-bare'];
  // one element for each name. The page positions them, the browser does the rest: links, focus, reading order
  function fill() {
    tree = treeOf(repos, { ...rules, most });
    hot = -1;
    els = tree.nodes.map((n, i) => {
      const link = n.repo || n.more,
        el = make(link ? 'a' : 'span', `asp-node d${n.depth}${link ? ' leaf' : ''}`),
        r = n.repo;
      if (!link) el.textContent = n.name;
      else {
        el.href = r ? r.page || r.lead || r.url : n.url;
        if (el.origin !== location.origin) { el.target = '_blank'; el.rel = 'noopener'; }
        el.append(make('b'), make('i'));
        $('b', el).textContent = r ? r.short : n.name;
        $('i', el).textContent = r ? r.title : count(n.more, 'repo');
        // the term is already on the branch: narrow windows leave it out
        if (r && r.name !== r.short) $('b', el).append(make('s', '', r.name.slice(r.short.length)));
        if (r?.stars) $('i', el).append(make('u', '', `${r.title ? ', ' : ''}${count(r.stars, 'star')}`));
        if (r?.pushed) {
          const ms = Date.parse(r.pushed), t = make('time', '', shortDate(ms));
          t.dateTime = r.pushed;
          t.append(make('u', '', ', ' + clock(ms).hm));
          el.append(t);
        }
      }
      const on = () => { hot = i; changed(); },
        off = () => {
          if (hot === i) { hot = -1; changed(); }
        };
      el.addEventListener('pointerenter', on);
      el.addEventListener('focus', on);
      el.addEventListener('pointerleave', off);
      el.addEventListener('blur', off);
      return el;
    });
    box.replaceChildren(...els);
  }

  function lay(L) {
    // from, to: between these heights it stands. In a low window the title is one line above it
    const { w, h, phone, s } = L,
      from = phone ? L.top.repos + 36.6 : L.low ? L.top.repos + 20 : Math.max(h * .312, 205 * s),
      to = phone ? h - L.navH - (L.only ? 58 : 30) : L.low ? h - L.navH - 54 : h * .805;
    // on a phone every name has a line of its own, elsewhere only those at the tips of the branches
    let want = phone ? 60 : Math.max(8, Math.floor((to - from) / 18.5) + 1);
    if (phone) while (want > 5 && treeOf(repos, { ...rules, most: want }).nodes.length * 20.4 > to - from) want--;
    if (want !== most) { most = want; fill(); }
    // beside the tree there is room for what is inside of a repo, see inside.js
    const k = clamp(w / 1440, .66, 1.2),
      wide = !phone && w >= 1160 && h >= 560 ? clamp(w * mix(.212, .225, smooth(1280, 1440, w)), 250, 470) : 0,
      right = w * .975 - (wide && wide + 36 * k);
    L.inside = wide ? { x: right + 36 * k, y: h * .075, w: wide, h: h * .44 } : null;
    const nodes = tree.nodes,
      u = phone ? 2.6 : clamp(w / 330, 3.2, 5.2),
      X = [],
      Y = [],
      S = [0],
      weights = [.60, .46, .36, .30].map(v => Math.max(1.1, v * u)),
      weight = d => weights[Math.min(3, d)];
    const kids = i => nodes[i].kids,
      leaf = i => !kids(i).length,
      x0 = phone ? 20 : w * mix(.03, .075, smooth(900, 1440, w));
    T = { lines: [], way: [], length: 0, u, X, Y };
    const add = (P, d, start) => {
      let n = 0;
      for (let i = 1; i < P.length; i++) n += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
      T.lines.push({ P, w: weight(d), start, n });
      T.length = Math.max(T.length, start + n);
      return start + n;
    };
    const put = (i, x, y, width, middle) => {
      els[i].style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateY(${middle ? -50 : -100}%)`;
      els[i].style.width = width ? width.toFixed(0) + 'px' : '';
    };
    let pitch;
    // the letters are as large as the rows allow. Nothing is measured before they are
    const size = () => stage.style.setProperty('--pit', pitch.toFixed(1) + 'px');

    if (phone) { // too narrow for four columns: the same tree, and its trunk is the line that runs down from the Y
      const y0 = from;
      pitch = Math.min(46, (to - y0) / nodes.length);
      size();
      box.classList.remove(...LESS);
      box.classList.add('is-shorter', 'is-bare');
      X[0] = x0 + 9 * u - 4;
      Y[0] = y0;
      L.signs.repos = { jx: x0 + 9 * u, jy: y0, u, w: .66, l: x0, r: x0 + 36 * u, b: y0 + 7 * u };
      nodes.forEach((n, i) => {
        if (!i) return;
        const xp = X[n.parent] + 4;
        Y[i] = y0 + (i + .7) * pitch;
        X[i] = xp + 14;
        T.way[i] = [[xp, Y[n.parent]], [xp, Y[i] - 13.3], [xp + 10, Y[i]], [X[i] + 9, Y[i]]];
        S[i] = add(T.way[i], n.depth, S[n.parent]);
      });
      // a tablet has room for the drawing, too, under the link on the right. The names end before it
      for (const e of els) e.style.width = '';
      const names = Math.max(...els.map((e, i) => i ? X[i] + 17 + e.offsetWidth : 0)),
        side = Math.min(400, w - 20 - names - 36),
        end = side < 190 ? w - 13 : w - 20 - side - 18;
      if (side >= 190) L.inside = { x: w - 20 - side, y: y0 + 62, w: side, h: (to - y0) * .5 };
      nodes.forEach((n, i) => i && put(i, X[i] + 17, Y[i], end - X[i] - 17, true));
    } else {
      const gaps = Math.max(1, tree.rows - 1), names = i => leaf(i) && (nodes[i].repo || nodes[i].more);
      pitch = Math.min(Math.max(56 * s + 6, L.low ? 27 : 0), (to - from) / gaps, wide ? w * .0266 : 99);
      size();
      // a level run is as long as the name on it
      const run = [22, 118, 84].map((v, d) => Math.max(
        v * k,
        d ? 18 + Math.max(0, ...nodes.map((n, i) => n.depth === d && !leaf(i) ? els[i].offsetWidth : 0)) : 0
      ));
      X[0] = x0 + 36 * u;
      const spread = i => {
        const rise = kids(i).map(c => Math.abs(Y[c] - Y[i]));
        return { rise, column: X[i] + (run[nodes[i].depth] ?? 84 * k) + Math.max(...rise) * .75 };
      };
      // all names of repos stand in one column
      let edge;
      const reach = i => {
        if (leaf(i)) return;
        const { column } = spread(i);
        for (const c of kids(i)) {
          X[c] = column + (leaf(c) ? 24 * k : 0);
          if (names(c)) edge = Math.max(edge, X[c]);
          reach(c);
        }
      };
      const rows = () => {
        const y0 = (from + to - pitch * gaps) / 2;
        nodes.forEach((n, i) => { Y[i] = y0 + n.row * pitch; });
        edge = 0;
        reach(0);
      };
      rows();
      // the higher it is, the wider it gets, for its slope is always the same. In a narrow window its rows move closer
      // until the titles have room
      if (!wide) {
        box.classList.add(...LESS);
        for (const e of els) e.style.width = '';
        const spare = () => right - edge - 17 * k - Math.max(...els.map((e, i) => names(i) ? e.offsetWidth : 0));
        while (pitch > L.least * 1.4 && spare() < 1) { pitch--; size(); rows(); }
      }
      L.signs.repos = { jx: x0 + 9 * u, jy: Y[0], u, w: .60, l: -20, r: X[0] + 1, b: Y[0] + 7 * u };
      (function grow(i) {
        const d = nodes[i].depth, own = kids(i);
        if (!own.length) return;
        const { rise, column } = spread(i), last = Math.max(...rise.map(r => column - r * .75));
        add([[X[i], Y[i]], [last + weight(d) * .2, Y[i]]], d, S[i]);
        own.forEach((c, j) => {
          const fork = column - rise[j] * .75,
            end = !leaf(c) ? column : names(c) ? edge : column + 24 * k,
            P = rise[j] < 1
              ? [[fork, Y[i]], [end, Y[c]]]
              : [[fork, Y[i]], [column, Y[c]], [end + (leaf(c) ? 0 : 1), Y[c]]];
          X[c] = end;
          S[c] = add(P, d + 1, S[i] + fork - X[i]);
          T.way[c] = [[X[i], Y[i]], ...P];
          grow(c);
        });
      })(0);
      const room = i => right - X[i] - 17 * k;
      nodes.forEach((n, i) => leaf(i)
        ? put(i, X[i] + 17 * k, Y[i], room(i), true)
        // where rows are close, a name keeps close to its line
        : put(i, X[i] + 3, Y[i] - weight(n.depth) / 2 - clamp(pitch / 2 - 9.5, 1, 8)));
      // where not every line has room for all it has to say, the hours go first, then the term, which stands on the
      // branch already, and then the dates
      const tight = (i, room) => {
        const title = $('i', els[i]);
        return els[i].scrollWidth > els[i].clientWidth + 1 || title.clientWidth < Math.min(title.scrollWidth, room);
      };
      box.classList.remove(...LESS);
      for (const less of LESS) {
        const room = pitch * (less === 'is-bare' ? 4 : 10);
        if (nodes.some((n, i) => names(i) && tight(i, room))) box.classList.add(less);
      }
      // the number of stars is there as a whole or not at all
      for (const el of els) el.classList.remove('is-bare');
      const cut = els.filter(el => $('i u', el) && $('i', el).scrollWidth > $('i', el).clientWidth);
      for (const el of cut) el.classList.add('is-bare');
      // the few pixels that the longest name still needs come from the drawing beside it
      const long = Math.min(
        24,
        Math.max(0, ...els.map(el => $('i', el)).map(e => e ? e.scrollWidth - e.clientWidth : 0))
      );
      if (long && wide) {
        nodes.forEach((n, i) => { if (leaf(i)) els[i].style.width = room(i) + long + 1 + 'px'; });
        L.inside.x += long + 1;
        L.inside.w -= long + 1;
      }
    }
  }

  return {
    // the repo whose inside is shown while nobody points at one
    shown: null,
    set(list) { repos = list; if (most) fill(); },
    lay,
    get hot() { return hot; },
    get lit() {
      return hot >= 0 ? hot : Math.max(-1, tree.nodes.findIndex(n => n.repo && n.repo === this.shown));
    },
    get hotRepo() { return tree.nodes[hot]?.repo; },
    get length() { return T?.length || 0; },
    get root() { return [T.X[0], T.Y[0]]; },
    get unit() { return T.u; },
    draw(c, from, to) { // the part of the tree between two distances from the name
      c.lineJoin = 'miter';
      for (const e of T.lines) {
        const a = Math.max(0, from - e.start), b = Math.min(e.n, to - e.start);
        if (b <= a) continue;
        c.setLineDash(a > 0 || b < e.n ? [b - a, 1e5] : []);
        c.lineDashOffset = -a;
        c.lineWidth = e.w;
        c.beginPath();
        line(c, e.P);
        c.stroke();
      }
      c.setLineDash([]);
      c.lineDashOffset = 0;
    },
    way: i => tree.path(i).flatMap(n => T.way[n] || []),             // from the name to one repo, as one bent line
    tip: i => T.way[i]?.at(-1),
    end(repo) {
      if (!T) return null;
      const i = repo ? tree.nodes.findIndex(n => n.repo === repo) : -1;
      return i < 0 ? T.way.at(-1).at(-1) : T.way[i].at(-1);
    }
  };
}
