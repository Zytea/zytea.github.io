/* The list of public repos. When GitHub does not answer: the list from the last time on this computer, or the one
   that is online now. */
import fs from 'node:fs';
import path from 'node:path';
import { FIELDS } from '../site/js/github.js';

export async function listRepos({ user, address, token, file, rest = 0 }) {
  const kept = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  if (rest && fs.existsSync(file) && Date.now() - fs.statSync(file).mtimeMs < rest) return kept();
  const pick = r => Object.fromEntries(FIELDS.map(f => [f, r[f]])),
    headers = {
      accept: 'application/vnd.github+json',
      'user-agent': 'site-build',
      ...(token && { authorization: `Bearer ${token}` })
    };
  let trouble;
  for (const wait of [0, 2, 8])
    try {
      await new Promise(ok => setTimeout(ok, wait * 1000));
      const all = [];
      for (let page = 1;; page++) {
        const answer = await fetch(
          `https://api.github.com/users/${user}/repos?per_page=100&type=owner&sort=pushed&page=${page}`,
          { headers, signal: AbortSignal.timeout(15000) }
        );
        if (!answer.ok) throw Error(`GitHub answers ${answer.status} ${answer.statusText}`);
        const list = await answer.json();
        all.push(...list.filter(r => !r.private).map(pick));
        if (list.length < 100) break;
      }
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, JSON.stringify(all));
      return all;
    } catch (e) { trouble = e; if (/ 40[134] /.test(e.message)) break; }
  console.warn(`  ! The repo list did not load (${trouble.message}). I use the last one I know.`);
  if (fs.existsSync(file)) return kept();
  const answer = await fetch(`${address}/repos.json`, { signal: AbortSignal.timeout(15000) }).catch(() => null);
  if (answer?.ok) return answer.json();
  throw Error('GitHub does not answer and there is no older repo list. Try again in a while.');
}
