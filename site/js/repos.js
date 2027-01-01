/* From GitHub's list of repos to the one that this site uses. The builder and the page both use this file, so nothing
   in it touches the page.

   A repo finds its own place in the tree (lists.js draws it):
     named like a course (CSC4120-Fall-26)   ->  its term
     has a topic on GitHub (say "tools")     ->  a branch with that name
     anything else                           ->  Projects
   This site is a repo too. It says so with "here", and no list shows it. */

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
        made: r.created_at || '',
        stars: r.stargazers_count || 0,
        title: names[r.name] ?? r.title ?? plainTitle(r.description, course?.[1]),
        short: course ? course[1] : r.name,
        here,
        page: pages.includes(r.name) ? `/repos/${r.name.toLowerCase()}/` : '',
        group: course ? 'Course notes' : topic ? groups[topic] || headline(topic) : 'Projects',
        branch: course ? `${course[2]} ${course[3]}` : '',
        age: course ? +course[3] * 4 + SEASON[course[2]] : 0
      };
    })
    .sort((a, b) => (a.pushed < b.pushed) - (a.pushed > b.pushed));
}

// the same list to keep for later: only the repos that are shown, with their titles in place of the descriptions
export function shown(list, rules) {
  const titles = new Map(tidy(list, rules).map(r => [r.name, r.title]));
  return list.filter(r => titles.has(r.name)).map(({ description, ...r }) => ({ ...r, title: titles.get(r.name) }));
}

// a course goes by its title. Any other repo goes by its name, and what GitHub says about it is a sentence
export const called = r => r.branch && r.title || r.short;

// the repo that was pushed last (this site pushes itself, so it does not count), the newest term, also when somebody
// has just pushed to an older one, and how many repos there are in it
export function latest(repos) {
  const newest = Math.max(0, ...repos.map(r => r.age)), courses = repos.filter(r => r.branch && r.age === newest);
  return { last: repos.find(r => !r.here) || repos[0], term: courses[0]?.branch || '', inTerm: courses.length };
}
