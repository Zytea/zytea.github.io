/* From GitHub's list of repos to the tree of names. The builder and the page both use this file, so nothing in it touches the page.

   A repo finds its own place:
     named like a course (CSC4120-Fall-26)   ->  Course notes, under its term
     has a topic on GitHub (say "tools")     ->  a branch with that name
     is this site                            ->  This site
     anything else                           ->  Projects */

const COURSE = /^([A-Z]{2,4}\d{3,4}[A-Z]?)-(Spring|Summer|Fall|Autumn|Winter)-(\d\d)$/;
const SEASON = { Winter: 0, Spring: 1, Summer: 2, Fall: 3, Autumn: 3 };

// "ABCD CSC4120 Design and Analysis of Algorithms | Fall 26 Review" -> "Design and Analysis of Algorithms"
const plainTitle = (text, code) => {
  let t = (text || '').split(/\s[|·]\s/)[0].trim();
  if (code && t.includes(code)) t = t.slice(t.indexOf(code) + code.length).replace(/^[\s:,-]+/, '');
  return t;
};
const headline = s => { const t = s.replace(/[-_]+/g, ' ').trim(); return t[0].toUpperCase() + t.slice(1); };

/* list: what api.github.com/users/<name>/repos answers.
   rules: { user, names: { repo: short title }, hide: [repo], groups: { topic: branch name } } */
export function tidy(list, rules) {
  const { user, names = {}, hide = [], groups = {} } = rules, site = `${user}.github.io`.toLowerCase();
  return list
    .filter(r => !r.fork && !r.archived && !r.private && r.name !== user && !hide.includes(r.name))
    .map(r => {
      const course = COURSE.exec(r.name), topic = (r.topics || []).find(t => groups[t]) || (r.topics || [])[0], here = r.name.toLowerCase() === site;
      return {
        name: r.name, url: r.html_url || `https://github.com/${user}/${r.name}`, pushed: r.pushed_at, stars: r.stargazers_count || 0,
        title: here ? 'the page you are on' : names[r.name] ?? plainTitle(r.description, course?.[1]),
        short: course ? course[1] : r.name, here,
        group: here ? 'This site' : course ? 'Course notes' : topic ? groups[topic] || headline(topic) : 'Projects',
        branch: course ? `${course[2]} ${course[3]}` : '', age: course ? +course[3] * 4 + SEASON[course[2]] : 0
      };
    })
    .sort((a, b) => a.pushed < b.pushed ? 1 : -1);
}

/* The tree. Nodes come out in reading order, each with its depth, its parent, its children and a row.
   A leaf takes the next free row, a parent stands in the middle of its children.
   most: how many rows there is room for. When there are more, the oldest terms fold into one line each. */
export function treeOf(repos, { user, next, most = 26 }) {
  const groups = new Map();
  for (const r of repos) { if (!groups.has(r.group)) groups.set(r.group, new Map()); const g = groups.get(r.group); if (!g.has(r.branch)) g.set(r.branch, []); g.get(r.branch).push(r); }
  const order = [...groups.keys()].sort((a, b) => (a === 'This site') - (b === 'This site'));          // newest work first, this site last

  const leaf = r => ({ name: r.name, repo: r }), kinds = order.map(name => {
    const branches = [...groups.get(name)], plain = branches.length === 1 && !branches[0][0];
    return { name, children: plain ? branches[0][1].map(leaf) : branches.sort((a, b) => b[1][0].age - a[1][0].age).map(([term, list]) => term ? { name: term, children: list.map(leaf) } : list.map(leaf)).flat() };
  });
  if (next) kinds.push({ name: next, open: true });

  const rows = n => n.children?.length ? n.children.reduce((sum, c) => sum + rows(c), 0) : 1, all = { name: user, children: kinds };
  const terms = kinds.flatMap(k => k.children || []).filter(c => c.children?.length > 1).reverse();
  while (rows(all) > most && terms.length > 1) { const t = terms.shift(), word = t.name.split(' '); Object.assign(t, { more: t.children.length, url: `https://github.com/${user}?tab=repositories&q=${word.join('-')}`, children: [] }); }

  const nodes = []; let row = 0;
  const add = (n, depth, parent) => {
    const id = nodes.length, node = { id, parent, depth, name: n.name, repo: n.repo, open: n.open, more: n.more, url: n.url, kids: [] }; nodes.push(node);
    for (const c of n.children || []) node.kids.push(add(c, depth + 1, id));
    node.row = node.kids.length ? (nodes[node.kids[0]].row + nodes[node.kids.at(-1)].row) / 2 : row++;
    return id;
  };
  add(all, 0, -1);
  return { nodes, rows: row, path(i) { const p = []; while (i >= 0) { p.unshift(i); i = nodes[i].parent; } return p; } };
}

// the repo that was pushed last (this site pushes itself, so it does not count), and how many there are in its term
export function latest(repos) {
  const last = repos.find(r => !r.here) || repos[0];
  return { last, term: last?.branch || '', inTerm: repos.filter(r => r.branch && r.branch === last?.branch).length };
}
