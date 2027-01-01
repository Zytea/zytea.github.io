/* Puts the whole site together: reads content/, asks GitHub for the repos, writes every page into one folder and
   checks every link in it. */
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ZONE } from '../site/js/draw.js';
import { shown, tidy } from '../site/js/repos.js';
import { TITLES } from '../content/sky.mjs';
import { STEPS } from '../site/js/steps.js';
import { readAll } from './content.mjs';
import { dress } from './covers.mjs';
import { forSheet, linked, ownFonts } from './fonts.mjs';
import { listRepos } from './github.mjs';
import { HAN, feed, readNow, searchIndex, sitemap } from './machines.mjs';
import { movedPages } from './lost.mjs';
import { everyPage } from './pages.mjs';
import { pictureSize, tellsPlace } from './pictures.mjs';
import { readPosts } from './posts.mjs';

export const today = () => new Date(Date.now() + ZONE).toISOString().slice(0, 10);
const hash = parts => createHash('sha256').update(parts.join('\0')).digest('hex').slice(0, 8),
  slashes = f => f.replace(/\\/g, '/'),
  sameName = (a, b) => a.toLowerCase() === b.toLowerCase();
// the scripts that these scripts bring along: what they import, and what that imports. What is fetched later, with
// import(), is not among them. The browser gets this list at once and need not find out one after the other. All that
// the first one needs comes before the second one
const brings = (...names) => {
  const all = new Set(), add = name => {
    if (all.has(name)) return;
    all.add(name);
    for (const [, from] of fs.readFileSync(`site/js/${name}`, 'utf8').matchAll(
      /^(?:import|export)\s(?:[^'"]*?\sfrom\s)?\s*'(\.[^']+)'/gm
    ))
      add(path.posix.join(path.posix.dirname(name), from));
  };
  names.forEach(add);
  return [...all];
};
// Comments are a fifth of what the scripts and styles weigh, and a browser does not read them. Only those that stand on
// lines of their own go, and the lines stay, so that an error still names the right one
const lean = text => text
  .replace(/^[ \t]*\/\*(?:(?!\*\/)[^])*\*\/[ \t]*\r?$/gm, c => c.replace(/[^\n]+/g, ''))
  .replace(/^[ \t]*\/\/.*$/gm, '');
const files = dir => fs.existsSync(dir)
  ? fs.readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile() && !e.name.startsWith('.'))
    .map(e => path.join(e.parentPath || e.path, e.name))
    .sort()
  : [];

/* preview: with drafts                                      out: the folder to write to; everything in it is replaced
   ownFaces: bring the typefaces along                       posts, list, settings: for the tests, which bring their
                                                             own */
export async function buildSite({
  preview = false, out, ownFaces = false, posts: folders = ['content/posts', ...(preview ? ['drafts'] : [])],
  list, settings, log = console.log
}) {
  const began = performance.now(),
    day = today(),
    put = (name, data) => {
      const f = path.join(out, name);
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.writeFileSync(f, data);
    };
  settings ||= (await import('../content/settings.mjs')).default;
  settings = { ...settings, address: String(settings.address || '').trim().replace(/\/+$/, '') };
  if (!/^https:\/\/[^/\s]+$/.test(settings.address))
    throw Error(`Please look at "address" in content/settings.mjs. It says ${settings.address}, and it should look like https://zytea.github.io`);
  const figures = (await import('../content/figures.mjs')).default,
    { default: prints, OWN } = await import('../content/pictures.mjs'),
    plates = files('site/js/plates').map(f => path.basename(f, '.js')).filter(n => n !== 'kit');
  const drawings = Object.fromEntries(await Promise.all(plates.map(async n => {
    const f = path.resolve('site/js/plates', n + '.js');
    try {
      const { ratio, label, hint } = (await import(`${pathToFileURL(f)}?${fs.statSync(f).mtimeMs}`)).default;
      return [n, { ratio, label, hint }];
    } catch (e) { log(`  ! The drawing ${n} cannot be read: ${e.message}`); return [n, null]; }
  })));

  // ---------- everything that is written
  const { posts, wrong, notes } = readPosts(folders, {
      preview,
      today: day,
      macros: settings.macros,
      covers: plates
    }),
    read = (folder, need) => readAll('content/' + folder, {
      need,
      macros: settings.macros,
      plates,
      warn: n => notes.push(n),
      wrong
    });
  const about = {
    repos: read('repos', ['repo', 'summary']),
    sky: read('sky', ['step', 'short']),
    ways: read('sky/ways', ['title', 'from', 'to']),
    pages: read('pages', ['title'])
  };
  const ids = STEPS.map(s => s.id);
  for (const s of about.sky)
    if (!ids.includes(s.step)) notes.push(`${s.where}: there is no step "${s.step}"; there are ${ids.join(', ')}`);
  const hers = about.pages.find(p => p.name === 'astesia');
  for (const { file } of Object.values(figures.scenes))
    if (hers && !hers.headings.some(h => h.id === file))
      notes.push(`${hers.where}: nothing is said about this painting: ${file}. It needs a heading with that name`);
  for (const n of notes) log('  - ' + n);
  wrong.push(...gaps(settings, figures));
  if (wrong.length) throw Error('Please look at these:\n' + wrong.map(w => '  ! ' + w).join('\n'));
  list ||= await listRepos({
    user: settings.repos.user,
    address: settings.address,
    token: process.env.GITHUB_TOKEN,
    file: '.cache/repos.json',
    rest: preview ? Infinity : 0
  });
  fs.rmSync(out, { recursive: true, force: true });

  // scripts, styles and pictures go into folders that are named after what is in them: a browser never mixes an old
  // one with a new page
  const folder = kind => {
    const root = 'site/' + kind,
      sources = files(root),
      name = f => slashes(path.relative(root, f)),
      to = `assets/${kind}-${hash(sources.map(f => name(f) + hash([fs.readFileSync(f)])))}/`;
    for (const f of sources)
      put(to + name(f), kind !== 'img' && ownFaces ? lean(fs.readFileSync(f, 'utf8')) : fs.readFileSync(f));
    return '/' + to;
  };
  const assets = { js: folder('js'), css: folder('css'), img: folder('img'), fonts: linked },
    pictures = Object.fromEntries(files('site/img').map(f => [path.basename(f, path.extname(f)), { ...pictureSize(f), file: path.basename(f) }]));

  // ---------- everything the pages need to know
  const repos = tidy(list, settings.repos).map(r => {
      const own = about.repos.find(a => sameName(a.repo, r.name));
      // GitHub Pages leaves out everything that begins with a dot
      return { ...r, page: r.here || r.name.startsWith('.') ? '' : `/repos/${r.name.toLowerCase()}/`, own };
    });
  dress(repos);
  for (const a of about.repos)
    if (!list.some(r => sameName(a.repo, r.name))) log(`  - ${a.where}: there is no public repo called "${a.repo}"`);
  const site = {
    settings,
    posts,
    today: day,
    assets,
    pictures,
    figures,
    prints,
    drawings,
    cards: files('site/root/cards').map(f => path.basename(f, '.jpg')),      // the pictures for shared links (tools/cards.mjs)
    about,
    repos,                                                              // the one pushed last comes first
    steps: STEPS.map(({ id, name, han, ly }) => ({
      short: '',
      html: '',
      ...about.sky.find(s => s.step === id),
      title: (TITLES[id] || name).replace('-', ''),
      id,
      name,
      han,
      ly
    })),
    ways: about.ways.map(w => ({ ...w, from: +w.from, to: +w.to })).sort((a, b) => a.from - b.from),
    brings,
    now: readNow(fs.readFileSync('content/now.md', 'utf8'), t => log('  - ' + t))
  };

  const pages = everyPage(site);
  for (const [name, html] of Object.entries({ ...movedPages(site), ...pages })) put(name, html);
  for (const p of posts)
    if (p.files)
      for (const f of files(p.files))
        if (!f.endsWith('.md')) put(`writing/${p.slug}/${path.relative(p.files, f)}`, fs.readFileSync(f));
  let faces = linked;
  if (ownFaces)
    try {
      const front = pages['index.html'],
        all = Object.values(pages).join(''),
        text = f => fs.readFileSync(f, 'utf8');
      faces = await ownFonts(
        // those of the front page first, with the names of the constellations
        [HAN(front, text('site/js/sky.js')), HAN(all, files('site/js').map(text).join(''))],
        all.includes('<math'),
        (name, bytes) => { put('assets/fonts/' + name, bytes); return '/assets/fonts/' + name; }
      );
      for (const f of files(out).filter(f => f.endsWith('.html')))
        fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace(linked, () => faces));
    } catch (e) {
      throw Error(`The typefaces did not load (${e.message}). The site that is online stays as it is; start the workflow again later.`);
    }
  put('feed.xml', feed(site));
  put('feed.css', forSheet(faces) + '\n' + fs.readFileSync('site/css/feed.css', 'utf8'));
  put('search.json', JSON.stringify(searchIndex(site, pages)));
  put('sitemap.xml', sitemap(site, Object.keys(pages).filter(f => !pages[f].includes('<meta name="robots" content="noindex">'))));
  put('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${settings.address}/sitemap.xml\n`);
  // a reserve for nights when GitHub does not answer
  put('repos.json', JSON.stringify(shown(list, settings.repos)));
  for (const f of files('site/root')) put(path.relative('site/root', f), fs.readFileSync(f));

  for (const f of ['site/img', 'site/root', ...posts.map(p => p.files).filter(Boolean)].flatMap(files))
    if (tellsPlace(f))
      log(`  ! ${slashes(f)} says where it was taken. Save it without that before you push: everybody can read this repo`);
  const named = new Set([...Object.values(figures.scenes), ...figures.paintings].flatMap(f => f.file.split(' ')).concat(prints.flatMap(p => p.prints), Object.keys(OWN)));
  const open = Object.keys(site.pictures).filter(n => !/^credit-|-(small|tiny)$/.test(n) && !named.has(n));
  if (open.length) log(`  - Not on Credits yet: ${open.join(', ')}. A few lines in content/pictures.mjs, what it shows and who made it, put a picture there`);
  const dead = deadLinks(out);
  for (const d of dead) log('  ! ' + d);
  log(`${preview ? 'Preview' : 'Site'}: ${Object.keys(pages).length} pages, ${posts.length} ${posts.length === 1 ? 'post' : 'posts'}, ${repos.length} repos, ${Math.round(performance.now() - began)} ms`);
  return { ...site, pages, dead };
}

// what the pages cannot do without, in the two files that are scripts themselves
function gaps(settings, figures) {
  const need = (file, thing, what, keys) => keys.filter(k => {
    const v = k.split('.').reduce((o, part) => o?.[part], thing);
    return v == null || v === '' || Array.isArray(v) && !v.length;
  }).map(k => `content/${file}: ${what} has no "${k}"`);
  return [
    ...need('settings.mjs', settings, 'it', [
      'name', 'description', 'lead', 'repos.user', 'repos.next', 'epigraph.lines',
      'epigraph.meaning', 'epigraph.source'
    ]),
    ...need('figures.mjs', figures, 'it', ['artist', 'profile', 'licence', 'terms']),
    ...figures.paintings.flatMap((f, i) => need('figures.mjs', f, f.file || `painting ${i + 1}`, ['file', 'title', 'means', 'work'])),
    ...Object.entries(figures.scenes).flatMap(([scene, f]) => [
      ...need('figures.mjs', f, scene, ['file', 'title', 'work', 'size', 'head']),
      ...f.file
        ? [f.file, f.file + '-small'].filter(n => !fs.existsSync(`site/img/${n}.avif`))
          .map(n => `content/figures.mjs: there is no picture site/img/${n}.avif for ${scene}`)
        : []
    ])
  ];
}

// every address within the site that a page mentions must exist, and so must the part of the page it points at
function deadLinks(out) {
  const dead = new Set(),
    ids = new Map(),
    idsOf = f => {
      if (!ids.has(f))
        ids.set(f, new Set([...fs.readFileSync(f, 'utf8').matchAll(/\sid="([^"]+)"/g)].map(m => m[1])));
      return ids.get(f);
    };
  // a % that is only a % stays one
  const real = u => {
    try { return decodeURIComponent(u); } catch { return u; }
  };
  for (const f of files(out).filter(f => f.endsWith('.html')))
    for (const [, u, part] of fs.readFileSync(f, 'utf8').matchAll(
      // everything but https:, mailto: and the like
      /\s(?:href|src)="(?![a-z][a-z\d+.-]*:|\/\/)([^"#?]*)(?:\?[^"#]*)?(?:#([^"]*))?"/gi
    )) {
      if (!u && !part) continue;
      const to = real(u.replace(/&amp;/g, '&')),
        t = !u ? f : to.startsWith('/') ? path.join(out, to) : path.join(path.dirname(f), to),
        file = to.endsWith('/') ? path.join(t, 'index.html') : t,
        from = slashes(path.relative(out, f));
      if (!fs.existsSync(file)) dead.add(`${from} leads to ${u}, which does not exist`);
      else if (part && file.endsWith('.html') && !idsOf(file).has(real(part)))
        dead.add(`${from} leads to ${u}#${part}, but there is no such part`);
    }
  return [...dead];
}
