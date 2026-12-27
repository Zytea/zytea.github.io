/* Puts the whole site together: reads content/, asks GitHub for the repos, writes every page into one folder and checks every link in it. */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { coverNames } from '../site/js/covers.js';
import { ZONE } from '../site/js/draw.js';
import { tidy } from '../site/js/repos.js';
import { linked, ownFonts } from './fonts.mjs';
import { listRepos } from './github.mjs';
import { SCENES, everyPost, feed, nowhere, post, readNow, sitemap, stage } from './pages.mjs';
import { pictureSize } from './pictures.mjs';
import { readPosts } from './posts.mjs';

export const today = () => new Date(Date.now() + ZONE).toISOString().slice(0, 10);
const HAN = '众星环极水金地火木土天海王星球';                                 // on the red plate and beside the planets
const hash = parts => createHash('sha256').update(parts.join('\0')).digest('hex').slice(0, 8);
const files = dir => fs.existsSync(dir) ? fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter(e => e.isFile() && !e.name.startsWith('.')).map(e => path.join(e.parentPath || e.path, e.name)).sort() : [];

/* preview: with drafts, and with what lies in private/      out: the folder to write to; everything in it is replaced
   ownFaces: bring the typefaces along                       posts, list, settings: for the tests, which bring their own */
export async function buildSite({ preview = false, out, ownFaces = false, posts: folders = ['content/posts', ...(preview ? ['private/drafts'] : [])], list, settings, log = console.log }) {
  const began = performance.now(), day = today(), put = (name, data) => { const f = path.join(out, name); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, data); };
  settings ||= (await import('../content/settings.mjs')).default;

  const { posts, wrong, notes } = readPosts(folders, { preview, today: day, macros: settings.macros, covers: coverNames }); for (const n of notes) log('  - ' + n);
  if (wrong.length) throw Error('Please look at these:\n' + wrong.map(w => '  ! ' + w).join('\n'));
  list ||= await listRepos({ user: settings.repos.user, address: settings.address, token: process.env.GITHUB_TOKEN, file: '.cache/repos.json', rest: preview ? 36e5 : 0 });
  fs.rmSync(out, { recursive: true, force: true });

  // scripts, styles and pictures go into folders that are named after what is in them: a browser never mixes an old one with a new page
  const folder = (kind, sources) => { const to = `assets/${kind}-${hash(sources.map(f => path.basename(f) + hash([fs.readFileSync(f)])))}/`; for (const f of sources) put(to + path.basename(f), fs.readFileSync(f)); return '/' + to; };
  const { picture, wind, centre } = settings.portrait, find = n => ['site/img', ...(preview ? ['private'] : [])].map(d => path.join(d, n)).find(f => fs.existsSync(f)), her = find(picture) && find(wind) ? [find(picture), find(wind)] : [];
  const assets = { js: folder('js', files('site/js')), css: folder('css', files('site/css')), img: folder('img', [...new Set([...files('site/img'), ...her])]), fonts: linked };
  if (ownFaces) try { assets.fonts = await ownFonts(settings.epigraph.lines.join('') + HAN, posts.some(p => p.html.includes('<math')), (name, bytes) => { put('assets/fonts/' + name, bytes); return '/assets/fonts/' + name; }); } catch (e) { log(`  ! The typefaces did not load (${e.message}). This time they come from Google Fonts.`); }

  const size = her.length ? pictureSize(her[0]) : { width: 1240, height: 1524 }, figure = { w: size.width, h: size.height, x: centre[0], y: centre[1], ...(her.length && { src: assets.img + picture, wind: assets.img + wind }) };
  const order = Object.keys(SCENES).filter(s => s !== 'writing' || posts.length);          // without a post there is no Writing
  const site = { settings, posts, order, today: day, assets, figure, modules: files('site/js').map(f => path.basename(f)), repos: tidy(list, settings.repos), now: readNow(fs.readFileSync('content/now.md', 'utf8'), day) };

  for (const s of order) put(s === 'home' ? 'index.html' : `${s}/index.html`, stage(site, s));
  posts.forEach((p, i) => { const dir = `writing/${p.slug}/`; put(dir + 'index.html', post(site, p, i)); if (p.files) for (const f of files(p.files)) if (!f.endsWith('.md')) put(dir + path.relative(p.files, f), fs.readFileSync(f)); });
  if (posts.length) put('writing/all/index.html', everyPost(site));
  put('404.html', nowhere(site)); put('feed.xml', feed(site)); put('sitemap.xml', sitemap(site)); put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${settings.address}/sitemap.xml\n`);
  // a reserve for nights when GitHub does not answer. Only what the tree shows: full descriptions often name a university, and that stays out
  const shown = new Map(site.repos.map(r => [r.name, r.title])); put('repos.json', JSON.stringify(list.filter(r => shown.has(r.name)).map(r => ({ ...r, description: shown.get(r.name) }))));
  for (const f of files('site/root')) put(path.relative('site/root', f), fs.readFileSync(f));

  const dead = deadLinks(out); for (const d of dead) log('  ! ' + d);
  log(`${preview ? 'Preview' : 'Site'}: ${posts.length} ${posts.length === 1 ? 'post' : 'posts'}, ${site.repos.length} repos, ${her.length ? 'the portrait' : 'the Moon'} in the ring, ${Math.round(performance.now() - began)} ms`);
  return { ...site, dead };
}

// every address within the site that a page mentions must exist
export function deadLinks(out) {
  const dead = new Set();
  for (const f of files(out).filter(f => f.endsWith('.html'))) for (const [, u] of fs.readFileSync(f, 'utf8').matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)) {
    const t = path.join(out, decodeURI(u.replace(/&amp;/g, '&'))); if (!fs.existsSync(u.endsWith('/') ? path.join(t, 'index.html') : t)) dead.add(`${path.relative(out, f).replace(/\\/g, '/')} leads to ${u}, which does not exist`);
  }
  return [...dead];
}
