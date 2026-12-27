/* Builds the site. Nothing to install: it needs Node 20 or newer and nothing else.

     npm run dev               the preview, on this computer: with drafts, with everything in private/, and it follows every change you save
     npm run dev public        the same, but exactly what visitors get
     npm run new "A title"     starts a post
     npm run build             the public site, into dist/. GitHub does this after every push
     npm test                  checks that everything still works */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug } from './tools/markdown.mjs';
import { serve } from './tools/serve.mjs';
import { buildSite, today } from './tools/site.mjs';

process.chdir(path.dirname(fileURLToPath(import.meta.url)));
const [what = 'build', ...more] = process.argv.slice(2), open = more[0] === 'public';

if (what === 'build') await buildSite({ out: 'dist', ownFaces: !!process.env.GITHUB_ACTIONS }).catch(stop);
else if (what === 'preview') await buildSite({ preview: !open, out: '.preview' }).catch(stop);
else if (what === 'dev') {
  const again = () => spawnSync(process.execPath, ['build.mjs', 'preview', ...more], { stdio: 'inherit' }).status === 0; again();      // in a process of its own, so that changed scripts are read anew
  const { address, changed } = await serve('.preview', 4173); console.log(`\n  ${address}\n\n  ${open ? 'This is what visitors get.' : 'Drafts and everything in private/ are visible here, and only here.'} Save a file and the page follows. Ctrl+C stops it.\n`);
  let timer; for (const dir of ['content', 'site', 'tools', 'private']) if (fs.existsSync(dir)) fs.watch(dir, { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(() => again() && changed(), 120); });
} else if (what === 'new') {
  const title = more.join(' ').trim(), name = slug(title), file = `content/posts/${name}.md`;
  if (!name) stop('Give it a title: npm run new "A title"'); if (fs.existsSync(file) || fs.existsSync(`content/posts/${name}`)) stop(`${file} is already there.`);
  fs.mkdirSync('content/posts', { recursive: true }); fs.writeFileSync(file, `---\ntitle: ${title}\ndate: ${today()}\nkind: Note\ndraft: true\n---\n\n`); console.log(`${file} is ready. Take the line "draft: true" out when others may read it.`);
} else stop(`I know build, dev and new, but not "${what}".`);

function stop(e) { console.error(typeof e === 'string' ? e : /^(Please|GitHub)/.test(e.message) ? e.message : e.stack); process.exit(1); }
