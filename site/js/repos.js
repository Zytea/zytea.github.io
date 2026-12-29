/* From GitHub's list of repos to the tree of names. The builder and the page both use this file, so nothing in it
   touches the page.

   A repo finds its own place:
     named like a course (CSC4120-Fall-26)   ->  Course notes, under its term
     has a topic on GitHub (say "tools")     ->  a branch with that name
     is this site                            ->  This site
     anything else                           ->  Projects */

const COURSE = /^([A-Z]{2,4}\d{3,4}[A-Z]?)-(Spring|Summer|Fall|Autumn|Winter)-(\d\d)$/;
const SEASON = { Winter: 0, Spring: 1, Summer: 2, Fall: 3, Autumn: 3 };

// "ABCD CSC4120 Design and Analysis of Algorithms | Fall 26 Review" -> "Design and Analysis of Algorithms". What
// stands before the code of a course often names a university, so it stays out. Without the code nobody can tell
// where it ends: then there is no title
const plainTitle = (text, code) => {
  const t = (text || '').split(/\s[|·]\s/)[0].trim();
  if (!code) return t;
  const at = new RegExp(code.replace(/(?=\d)/, '[\\s-]?')).exec(t);
  return at ? t.slice(at.index + at[0].length).replace(/^[\s:,-]+/, '') : '';
};
const headline = s => { const t = s.replace(/[-_]+/g, ' ').trim(); return t[0].toUpperCase() + t.slice(1); };

/* list: what api.github.com/users/<name>/repos answers.
   rules: { user, names: { repo: short title }, hide: [repo], groups: { topic: branch name }, pages: [repos that have
   a page here. A new one gets its page with the next build, until then its name leads to GitHub] } */
export function tidy(list, rules) {
  const { user, names = {}, hide = [], groups = {}, pages = [] } = rules, site = `${user}.github.io`.toLowerCase();
  return list.filter(r => !r.fork && !r.archived && !r.private && r.name !== user && !hide.includes(r.name))
    .map(r => {
      const course = COURSE.exec(r.name),
        topic = (r.topics || []).find(t => groups[t]) || (r.topics || [])[0],
        here = r.name.toLowerCase() === site;
      return {
        name: r.name,
        url: r.html_url || `https://github.com/${user}/${r.name}`,
        pushed: r.pushed_at,
        stars: r.stargazers_count || 0,
        title: here ? 'you are here' : names[r.name] ?? r.title ?? plainTitle(r.description, course?.[1]),
        short: course ? course[1] : r.name,
        here,
        page: pages.includes(r.name) ? `/repos/${r.name.toLowerCase()}/` : '',
        lead: here ? '/ship/' : '',                                   // the page about how this site is built
        group: here ? 'This site' : course ? 'Course notes' : topic ? groups[topic] || headline(topic) : 'Projects',
        branch: course ? `${course[2]} ${course[3]}` : '',
        age: course ? +course[3] * 4 + SEASON[course[2]] : 0
      };
    })
    .sort((a, b) => a.pushed < b.pushed ? 1 : -1);
}

// the same list to keep for later: only the repos that are shown, with their titles in place of the descriptions
export function shown(list, rules) {
  const titles = new Map(tidy(list, rules).map(r => [r.name, r.title]));
  return list.filter(r => titles.has(r.name)).map(({ description, ...r }) => ({ ...r, title: titles.get(r.name) }));
}

/* The tree. Nodes come out in reading order, each with its depth, its parent, its children and a row.
   A leaf takes the next free row, a parent stands in the middle of its children.
   most: how many rows there is room for. When there are more, the oldest terms fold into one line each, and long
   branches keep only their newest names. */
export function treeOf(repos, { user, next, most = 26 }) {
  const groups = new Map();
  for (const r of repos) {
    if (!groups.has(r.group)) groups.set(r.group, new Map());
    const g = groups.get(r.group);
    if (!g.has(r.branch)) g.set(r.branch, []);
    g.get(r.branch).push(r);
  }
  // newest work first, this site last
  const order = [...groups.keys()].sort((a, b) => (a === 'This site') - (b === 'This site'));

  const leaf = r => ({ name: r.name, repo: r }),
    kinds = order.map(name => {
      const branches = [...groups.get(name)], plain = branches.length === 1 && !branches[0][0];
      return {
        name,
        children: plain
          ? branches[0][1].map(leaf)
          : branches
            .sort((a, b) => b[1][0].age - a[1][0].age)
            .map(([term, list]) => term ? { name: term, children: list.map(leaf) } : list.map(leaf))
            .flat()
      };
    });
  if (next) kinds.push({ name: next, open: true });

  const rows = n => n.children?.length ? n.children.reduce((sum, c) => sum + rows(c), 0) : 1,
    all = { name: user, children: kinds };
  // all of them are on the page of Repos
  const page = '/repos/', terms = kinds.flatMap(k => k.children || []).filter(c => c.children).reverse();
  while (rows(all) > most && terms.length > 1) {
    const t = terms.shift();
    Object.assign(t, {
      more: t.children.length,
      url: page + '#' + t.name.toLowerCase().replace(/\s+/g, '-'),
      children: []
    });
  }
  for (const least of [3, 2, 1])
    for (const k of kinds.filter(k => k.children).sort((a, b) => rows(b) - rows(a))) {
      const over = rows(all) - most, keep = Math.max(least, k.children.length - over - 1);
      if (over <= 0 || keep + 1 >= k.children.length) continue;
      const older = k.children.splice(keep).reduce((n, c) => n + (c.more || 1), 0);
      k.children.push({ name: 'Older', more: older, url: page });
    }

  const nodes = [];
  let row = 0;
  const add = (n, depth, parent) => {
    const id = nodes.length,
      node = { id, parent, depth, name: n.name, repo: n.repo, open: n.open, more: n.more, url: n.url, kids: [] };
    nodes.push(node);
    for (const c of n.children || []) node.kids.push(add(c, depth + 1, id));
    node.row = node.kids.length ? (nodes[node.kids[0]].row + nodes[node.kids.at(-1)].row) / 2 : row++;
    return id;
  };
  add(all, 0, -1);
  return {
    nodes,
    rows: row,
    path(i) {
      const p = [];
      while (i >= 0) { p.unshift(i); i = nodes[i].parent; }
      return p;
    }
  };
}

// the repos as they stand in the tree, from top to bottom
export const inOrder = repos => treeOf(repos, { most: Infinity }).nodes.flatMap(n => n.repo || []);
// a course goes by its title. Any other repo goes by its name, and what GitHub says about it is a sentence
export const called = r => r.branch && r.title || r.short;

// the repo that was pushed last (this site pushes itself, so it does not count), the newest term, also when somebody
// has just pushed to an older one, and how many repos there are in it
export function latest(repos) {
  const newest = Math.max(0, ...repos.map(r => r.age)), courses = repos.filter(r => r.branch && r.age === newest);
  return { last: repos.find(r => !r.here) || repos[0], term: courses[0]?.branch || '', inTerm: courses.length };
}
