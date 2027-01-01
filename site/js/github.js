/* The newest list of repos, straight from GitHub, asked at most once in 15 minutes by each visitor.
   When GitHub does not answer, the list that came with the page stays: it is at most a day old. */
import { shown, tidy } from './repos.js';

const KEY = 'repos', REST = 15 * 6e4;

export async function fresh(rules) {
  try {
    let kept = null;
    // the storage may be forbidden or full, and a clock may once have been wrong
    try { kept = JSON.parse(localStorage.getItem(KEY)); } catch {}
    if (kept?.user === rules.user && Math.abs(Date.now() - kept.at) < REST) return tidy(kept.list, rules);
    const answer = await fetch(
      `https://api.github.com/users/${rules.user}/repos?per_page=100&type=owner&sort=pushed`,
      { headers: { accept: 'application/vnd.github+json' } }
    );
    if (!answer.ok) return null;
    const list = shown((await answer.json()).map(r => Object.fromEntries(FIELDS.map(f => [f, r[f]]))), rules);
    if (!list.length) return null;                         // that is no answer either: the list of the page is better
    try { localStorage.setItem(KEY, JSON.stringify({ user: rules.user, at: Date.now(), list })); } catch {}
    return tidy(list, rules);
  } catch { return null; }
}
export const FIELDS = [
  'name', 'html_url', 'description', 'topics', 'pushed_at', 'created_at', 'stargazers_count', 'fork', 'archived', 'private'
];
