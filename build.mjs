/* Builds the site. Nothing to install: it needs Node 20 or newer and nothing else.

     npm run dev               the preview, on this computer: with drafts, and it follows every change you save
     npm run dev public        the same, but exactly what visitors get
     npm run new "A title"     starts a post, in drafts/: only this computer has it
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

if (what === 'build') {
  const { dead } = await buildSite({ out: 'dist', ownFaces: !!process.env.GITHUB_ACTIONS }).catch(stop);
  // which repos there are is decided on GitHub, so a link to one can go dead without anybody touching the site. All the
  // others are slips of the pen, and the site that is online stays as it is until they are corrected
  const slips = dead.filter(d => !d.includes(' leads to /repos/'));
  if (slips.length) stop(`Please look at ${slips.length === 1 ? 'this link' : 'these links'}:\n${slips.map(d => '  ! ' + d).join('\n')}`);
}
else if (what === 'preview') await buildSite({ preview: !open, out: '.preview' }).catch(stop);
else if (what === 'dev') {
  // in a process of its own, so that changed scripts are read anew
  const again = () => spawnSync(process.execPath, ['build.mjs', 'preview', ...more], {
    stdio: 'inherit'
  }).status === 0;
  again();
  const { address, changed } = await serve('.preview', 4173);
  console.log(`\n  ${address}\n\n  ${open
    ? 'This is what visitors get.'
    : 'Drafts are visible here, and only here.'} Save a file and the page follows. Ctrl+C stops it.\n`);
  fs.mkdirSync('drafts', { recursive: true });
  let timer;
  for (const dir of ['content', 'site', 'tools', 'drafts'])
    fs.watch(
      dir,
      { recursive: true },
      () => {
        clearTimeout(timer);
        timer = setTimeout(() => again() && changed(), 120);
      }
    );
} else if (what === 'new') {
  const title = more.join(' ').trim(), name = slug(title), [drafts, posts] = ['drafts', 'content/posts'];
  if (!name) stop('Give it a title: npm run new "A title"');
  for (const dir of [drafts, posts])
    for (const f of [`${dir}/${name}.md`, `${dir}/${name}`]) if (fs.existsSync(f)) stop(`${f} is already there.`);
  fs.mkdirSync(drafts, { recursive: true });
  fs.writeFileSync(`${drafts}/${name}.md`, `---\ntitle: ${title}\ndate: ${today()}\nkind: Note\nsummary: \n---\n\n`);
  console.log(`${drafts}/${name}.md is ready. Only this computer has it, and the preview shows it. To publish it, move it to ${posts} and push.`);
} else stop(`I know build, dev and new, but not "${what}".`);

function stop(e) {
  if (e instanceof SyntaxError) throw e;                  // Node names the file and the line of such a mistake
  console.error(typeof e === 'string' ? e : /^(Please|GitHub|The typefaces)/.test(e.message) ? e.message : e.stack);
  process.exit(1);
}
