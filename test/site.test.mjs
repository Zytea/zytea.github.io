// Builds whole sites into a temporary folder: with no post, with a few, with many. No network
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import settings from '../content/settings.mjs';
import { forSheet, linked, ownFonts } from '../tools/fonts.mjs';
import { readNow } from '../tools/machines.mjs';
import { tellsPlace } from '../tools/pictures.mjs';
import { readPosts } from '../tools/posts.mjs';
import { buildSite } from '../tools/site.mjs';
import { inOrder } from '../site/js/lists.js';
import { shown, tidy } from '../site/js/repos.js';
import { STEPS } from '../site/js/universe.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-')),
  into = n => path.join(root, n),
  write = (f, text) => { fs.mkdirSync(path.dirname(into(f)), { recursive: true }); fs.writeFileSync(into(f), text); },
  read = f => fs.readFileSync(into(f), 'utf8'),
  pagesIn = dir => fs.readdirSync(into(dir), { recursive: true }).filter(f => f.endsWith('.html')).map(f => f.replace(/\\/g, '/'));
after(() => fs.rmSync(root, { recursive: true, force: true }));
const list = ['CSC4120-Fall-26', 'CSC3200-Fall-25', 'a-tool', 'zytea.github.io'].map((name, i) => ({
  name,
  html_url: 'https://github.com/Zytea/' + name,
  description: i ? 'What it is <b>' : 'XYZU CSC4120 What it is <b> | Fall 26 Review',
  topics: i === 2 ? ['tools'] : [],
  pushed_at: `2026-12-0${i + 1}T00:00:00Z`,
  stargazers_count: i,
  fork: false,
  archived: false,
  private: false
}));
const post = (
    title,
    date,
    more = '',
    body = 'Words with $x^2$.\n\n## A part\n\nMore.\n\n## Another\n\nEnd.'
  ) => `---\ntitle: ${title}\ndate: ${date}\n${more}---\n\n${body}\n`,
  png = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );
const build = (out, posts, more) => buildSite({
  out: into(out),
  posts: [into(posts)],
  list,
  settings,
  log() {},
  ...more
});
// the real texts may lead to a post or to the page of a repo, and this made-up site has other ones
const lost = site => site.dead.filter(d => !/ leads to \/(writing|repos)\//.test(d));
// the data that a page hands to its scripts
const dataOf = (page, id) => JSON.parse(new RegExp(`id="${id}">([^<]*)<`).exec(page)[1]);

test('without a post there is no Writing, and nothing leads to it', async () => {
  const site = await build('none', 'nothing-here');
  assert.deepEqual(lost(site), []);
  for (const f of pagesIn('none').filter(f => f !== 'writing/index.html'))
    assert.ok(!read('none/' + f).includes('href="/writing/"'), f);
  // whoever types the address finds a page that says so, and search engines do not
  assert.match(read('none/writing/index.html'), /noindex[^]*Nothing is written yet/);
  assert.ok(!read('none/sitemap.xml').includes('/writing/'));

  const home = read('none/index.html'), { rules, pushed } = dataOf(home, 'repos-data');
  assert.match(home, /<title>Zytea<\/title>/);
  assert.deepEqual(pushed, tidy(list, rules).map(r => [r.name, r.pushed]), 'what comes fresh from GitHub is read in the same way');
  assert.equal(tidy(list, rules).filter(r => r.page).length, 3);
  for (const s of ['repos', 'atlas', 'sky', 'astesia', 'now', 'signal', 'about', 'credits']) {
    const page = read(`none/${s}/index.html`);
    assert.ok(page.includes(`rel="canonical" href="${settings.address}/${s}/"`), s);
    assert.ok(home.includes(`href="/${s}/"`), `the front page leads to ${s}`);
    assert.match(page, new RegExp(`href="/${s}/" aria-current="page"`), `the menu says that this is ${s}`);
  }
  for (const f of [
    '404.html',
    'feed.xml',
    'feed.css',
    'search.json',
    'sitemap.xml',
    'robots.txt',
    'repos.json',
    'favicon.svg',
    'card.jpg',
    'icon.png',
    'repos/csc4120-fall-26/index.html',
    'repos/a-tool/index.html'
  ])
    assert.ok(fs.existsSync(into('none/' + f)), f);
  assert.ok(!fs.existsSync(into('none/repos/zytea.github.io')), 'this site needs no page about itself');
  assert.match(read('none/feed.xml'), /<updated>2026-12-29T/, 'a feed without posts does not change every night');
});
test('posts become pages', async () => {
  write(
    'few/first.md',
    post(
      'The first <one>',
      '2026-01-02',
      'kind: Note\ncover: paths\nupdated: 2026-05-06\n',
      'Words.[^1]\n\n![](plate:paths "The caption")\n\n## A part\n\nEnd.\n\n[^1]: The note'
    )
  );
  write(
    'few/with-pictures/index.md',
    post('With pictures', '2026-03-04', 'cover: a.png\n', '![Seen](a.png "Caption")\n\nSee [the first](../first.md).')
  );
  fs.writeFileSync(into('few/with-pictures/a.png'), png);
  write('few/hidden.md', post('Hidden', '2026-01-03', 'draft: true\n'));
  write('few/later.md', post('Later', '2999-01-01'));
  write('few/true.md', post('Hidden', '2026-01-04', 'draft: True\n'));
  write('few/empty.md', post('Hidden', '2026-01-04', 'draft:\n'));
  write('few/yes.md', post('Hidden', '2026-01-05', 'Draft: yes\n'));
  const site = await build('some', 'few');
  assert.deepEqual(lost(site), []);
  assert.deepEqual(
    site.posts.map(p => p.slug),
    ['with-pictures', 'first'],
    'newest first, no drafts, nothing from the future'
  );
  for (const f of ['index.html', 'feed.xml', 'sitemap.xml', 'search.json', 'writing/index.html'])
    assert.ok(!/Hidden|Later/.test(read('some/' + f)), f);
  for (const name of ['hidden', 'later', 'true', 'empty', 'yes'])
    assert.ok(!fs.existsSync(into('some/writing/' + name)), name + ' is held back');
  assert.ok(read('some/index.html').includes('href="/writing/"') && read('some/index.html').includes('href="/writing/first/"'));

  const page = read('some/writing/with-pictures/index.html'), first = read('some/writing/first/index.html');
  assert.match(page, /<img[^>]*src="\/writing\/with-pictures\/a\.png"[^>]*width="1" height="1"/);
  assert.ok(page.includes('href="/writing/first/"'));
  assert.ok(fs.existsSync(into('some/writing/with-pictures/a.png')));
  assert.match(first, /<h1[^>]*>The first &lt;one&gt;<\/h1>/);
  assert.equal(first.split('data-plate="paths"').length - 1, 2, 'one drawing beside the text and one in it');
  assert.match(first, /<small class="aside"><b>1<\/b> *The note/, 'a note stands in the margin as well');
  assert.match(first, /Last changed on 6 May 2026/);
  assert.match(read('some/feed.xml'), /<entry>[^]*<entry>/);
  assert.match(read('some/feed.xml'), /<id>[^<]*<\/id>\s*<updated>2026-05-06T/, 'an old post was changed last');
  assert.ok(!read('some/feed.xml').includes('plate:'));

  const own = await build('own', 'few', { preview: true });
  assert.equal(own.posts.length, 7, 'the preview shows drafts and what is still to come');
  assert.match(read('own/writing/later/index.html'), /noindex/);
  assert.match(read('own/writing/later/index.html'), /<b>Draft<\/b>/);
});
test('a post may have a Chinese name, formulas in its first lines, and leftovers from a PDF', async () => {
  write(
    'han/为什么星星会闪/index.md',
    post(
      '为什么星星会闪',
      '2026-05-06',
      'cover: 图.png\n',
      'Let $X$ have the variance $\\sigma^2$.\n\n![](图.png)\n\nA page\fbreak.'
    )
  );
  fs.writeFileSync(into('han/为什么星星会闪/图.png'), png);
  const site = await build('han-out', 'han');
  assert.deepEqual(lost(site), []);
  for (const f of ['index.html', '图.png']) assert.ok(fs.existsSync(into('han-out/writing/为什么星星会闪/' + f)), f);
  assert.equal(site.posts[0].summary, 'Let X have the variance σ².');
  const feed = read('han-out/feed.xml');
  assert.ok(feed.includes(`<id>${settings.address}/writing/${encodeURI('为什么星星会闪')}/</id>`));
  assert.ok(!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(feed));
  assert.ok(read('han-out/sitemap.xml').includes(encodeURI('为什么星星会闪')));
});
test('an address with a slash too many, and one that is none', async () => {
  await build('slash', 'nothing-here', { settings: { ...settings, address: 'https://example.com/' } });
  assert.ok(read('slash/about/index.html').includes('rel="canonical" href="https://example.com/about/"'));
  await assert.rejects(
    build('bare', 'nothing-here', { settings: { ...settings, address: 'example.com' } }),
    /address/
  );
});
test('many posts', async () => {
  for (let i = 1; i <= 12; i++)
    write(`many/p${i}.md`, post('Post ' + i, `202${i > 6 ? 6 : 5}-${String(i).padStart(2, '0')}-01`));
  const site = await build('lots', 'many');
  assert.deepEqual(lost(site), []);
  const s = read('lots/writing/index.html');
  assert.equal(s.split('class="entry"').length - 1, 12);
  assert.ok(s.includes('id="y2025"') && s.includes('id="y2026"'));
  assert.equal(new Set(read('lots/index.html').match(/\/writing\/p\d+\//g)).size, 3, 'the front page shows the newest three');
});
test('pages that have moved lead to the new ones', async () => {
  await build('moved', 'nothing-here');
  const goes = f => /url=([^"]+)"/.exec(read(`moved/${f}/index.html`))?.[1];
  assert.equal(goes('ship'), '/about/');
  assert.equal(goes('models'), '/atlas/');
  assert.equal(goes('models/kepler'), '/atlas/');
  assert.equal(goes('atlas/kepler'), '/atlas/');
  assert.ok(!read('moved/sitemap.xml').includes('/models/'));
});

// only what the pages cannot do without. Everything else in content/ may change at any time, and the build says what
// it does not understand
test('what is written in content/ fits together', async () => {
  const site = await build('real', 'nothing-here');
  for (const [n, d] of Object.entries(site.drawings)) assert.ok(d, `the drawing ${n} can be read`);
  assert.deepEqual(site.steps.map(s => s.name), STEPS.map(s => s.name));
  const at = site.about.pages.find(p => p.name === 'astesia'),
    files = Object.values(site.figures.scenes).map(f => f.file);
  assert.deepEqual(at?.headings.map(h => h.id).filter(id => files.includes(id)).sort(), files.sort(), 'a part for each painting');
  for (const n of ['signal', 'now', 'about', 'astesia', 'credits']) assert.ok(site.about.pages.some(p => p.name === n), n);
});
test('every page can be read without eyes, and says who painted her', async () => {
  const pages = pagesIn('real').filter(f => !/url=/.test(read('real/' + f))), scenes = (await import('../content/figures.mjs')).default.scenes;
  assert.ok(pages.length > 12);
  for (const f of pages) {
    const page = read('real/' + f);
    assert.equal(page.split('<h1').length - 1, 1, f + ' has one title');
    assert.match(page, /<html lang="en"/);
    assert.match(page, /<main id="main"/, f);
    assert.match(page, /<meta name="description" content="[^"]{10,}">/, f);
    for (const [img] of page.matchAll(/<img[^>]*>/g)) assert.match(img, / alt="/, `${f}: ${img.slice(0, 90)}`);
    for (const [, name] of page.matchAll(/data-plate="([^"]+)"/g))
      assert.ok(fs.existsSync(`site/js/plates/${name}.js`), `${f}: ${name}`);
    for (const [c] of page.matchAll(/<canvas[^>]*>/g))
      assert.match(c, /aria-hidden="true"|aria-label="[^"]{10,}"/, `${f}: ${c}`);
    // those of the sequencer are switched off until its script names them
    for (const [, inside] of page.matchAll(/<button(?![^>]*(?:aria-label|\sdisabled))[^>]*>([^]*?)<\/button>/g))
      assert.match(inside.replace(/<[^>]+>/g, ''), /\S/, f + ': a button without a word');
    assert.ok(page.includes('/credits/'), f);
    if (Object.values(scenes).some(s => page.includes(s.file + '.avif')))
      assert.ok(page.includes('Immeasurable') && page.includes('by-nc-sa/4.0'), f + ' names the painter and the licence');
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], f + ': no name twice');
  }
  const credits = read('real/credits/index.html');
  for (const f of Object.values(scenes)) assert.ok(credits.includes(`artworks/${f.work}`), f.title);
  assert.ok(credits.includes('by-nc-sa/4.0'));
});

test('mistakes are named, with the file they are in', () => {
  const wrongs = {
    'no-head.md': 'Only text',
    'no-date.md': '---\ntitle: A\n---\n',
    'bad-date.md': post('A', 'yesterday'),
    'no-such-day.md': post('A', '2026-02-30'),
    'bad-update.md': post('A', '2026-01-01', 'updated: yesterday\n'),
    'no-title.md': '---\ndate: 2026-01-01\n---\n',
    'no-folder.md': post('A', '2026-01-01', '', '![x](x.png)'),
    'all.md': post('A', '2026-01-01'),
    'capitals/index.md': post('A', '2026-01-01', '', '![x](A.png)')
  };
  for (const [f, text] of Object.entries(wrongs)) {
    fs.rmSync(into('wrong'), { recursive: true, force: true });
    write('wrong/' + f, text);
    if (f.includes('/')) fs.writeFileSync(into('wrong/capitals/a.png'), png);
    const { wrong } = readPosts([into('wrong')], { today: '2026-12-31', macros: {}, covers: [] });
    assert.equal(wrong.length, 1, f);
    assert.ok(wrong[0].includes(f), wrong[0]);
  }
});
test('nothing private gets out', async () => {
  await build('open', 'nothing-here');
  for (const e of fs.readdirSync(into('open'), { recursive: true, withFileTypes: true }))
    if (/\.(html|json|xml|txt)$/.test(e.name))
      assert.ok(
        !fs.readFileSync(path.join(e.parentPath || e.path, e.name), 'utf8').includes('XYZU'),
        e.name + ' names the university'
      );
  const again = JSON.parse(read('open/repos.json'));
  assert.equal(again.length, list.length);
  assert.ok(again.every(r => r.pushed_at && r.html_url && r.title));
  assert.deepEqual(tidy(again, settings.repos), tidy(list, settings.repos), 'the reserve makes the same tree');
  assert.deepEqual(again, shown(list, settings.repos));
  const titles = ['XYZU MAT 2040 Linear Algebra | Notes', 'XYZU Linear Algebra', ''].map(description =>
    tidy([{ ...list[0], name: 'MAT2040-Fall-26', description }], { user: 'Zytea' })[0].title);
  assert.deepEqual(titles, ['Linear Algebra', '', '']);
});
test('files from any editor', () => {
  const text = post(
      'Same',
      '2026-01-02',
      'kind: Note\n',
      'One\ntwo.  \nthree\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```js\nlet a = 1;\n\nlet b = 2;\n```\n\n$$\nx^2 \\\\\ny\n$$\n\n> [!NOTE]\n> Text\n\n- a\n- b\n\n[^1]: Note'
    ),
    save = t => {
      write('editor/same.md', t);
      return readPosts([into('editor')], { today: '2026-12-31', macros: {}, covers: [] });
    };
  const unix = save(text), windows = save('\uFEFF' + text.replace(/\n/g, '\r\n'));
  assert.deepEqual([...unix.wrong, ...windows.wrong, ...unix.notes, ...windows.notes], []);
  assert.equal(windows.posts[0].html, unix.posts[0].html);
  assert.equal(windows.posts[0].title, 'Same');
  const written = ['"Say \\"hi\\" twice"', "'It''s late'", '"Half" a quote', 'A \\ sign', '"A name" # and a remark'];
  assert.deepEqual(
    written.map(t => save(text.replace('Same', () => t)).posts[0].title),
    ['Say "hi" twice', "It's late", '"Half" a quote', 'A \\ sign', 'A name']
  );
  assert.deepEqual(
    readNow('\uFEFFOn repeat: A\r\n\r\nInto:\r\n- one\r\n- two\r\n'),
    readNow('On repeat: A\n\nInto:\n- one\n- two\n')
  );
  const said = [];
  assert.deepEqual(readNow('On repeat: A\nInto:\n- one\nwhat is this', t => said.push(t)).rows, [
    { label: 'On repeat', value: 'A' }, { label: 'Into', value: '', items: ['one'] }
  ]);
  assert.match(said.join(), /cannot read the line "what is this"/);
});
test('the site brings its own typefaces', async () => {
  const face = (
      name,
      script,
      style = 'normal'
    ) => `/* ${script} */\n@font-face {\n  font-family: '${name}';\n  font-style: ${style};\n  src: url(https://fonts.gstatic.com/${name.length}${script}${style}.woff2) format('woff2');\n}\n`,
    asked = [],
    stored = [];
  const css = {
    SC: face('Noto Sans SC', 'x').replace(/\/\*.*\*\/\n/, ''),
    Math: face('STIX Two Math', 'x').replace(/\/\*.*\*\/\n/, ''),
    Sans: ['latin', 'latin-ext', 'vietnamese'].map(s => face('Mona Sans', s)).join('')
  };
  const get = async url => {
    asked.push(url);
    return new Response(
      url.includes('css2')
        ? url.includes('Noto') ? css.SC : url.includes('Math') ? css.Math : css.Sans
        : 'bytes of ' + url
    );
  };
  const html = await ownFonts(
    ['星天', '天空'],
    true,
    (name, bytes) => { stored.push(name); return '/assets/fonts/' + name; },
    get
  );
  // Latin and its accents, two parts with Han characters, and the formulas
  assert.equal(stored.length, 5, stored.join());
  assert.ok(!stored.some(f => f.includes('vietnamese')));
  // no character is in both parts
  assert.deepEqual([...html.matchAll(/unicode-range: ([^;]+)/g)].map(m => m[1]), ['U+5929,U+661f', 'U+7a7a']);
  assert.ok(!html.includes('gstatic'));
  assert.match(html, /rel="preload"[^>]*mona-sans-latin-[0-9a-f]{8}\.woff2/);
  assert.match(html, /local\('STIX Two Math'\)/);
  // a style sheet without a page, that of the feed, gets the same
  assert.match(forSheet(html), /^@font-face \{[^<]+\}$/);
  assert.match(forSheet(linked), /^@import url\("https:\/\/fonts\.googleapis\.com\/css2\?[^"]*&family=Mona\+Sans[^"]*"\);$/);
  await assert.rejects(ownFonts(['星'], false, () => '', async () => new Response('', { status: 500 }), 0));
});

test('the tree, the wall and the way from repo to repo have one order', async () => {
  // an older course was pushed last, and a tool has a long sentence on GitHub in place of a title
  const repo = (name, day, more) => ({ ...list[0], name, description: '', pushed_at: `2026-12-${day}T00:00:00Z`, ...more });
  await build('order', 'nothing-here', {
    list: [
      repo('ABC1000-Fall-25', 28),
      repo('ABC2000-Fall-26', 12),
      repo('ABC3000-Spring-26', 13),
      repo('ABC4000-Fall-26', 14),
      repo('leetcode', 15, { description: 'Every problem I solved, with a sentence on how' }),
      repo('.github', 11)
    ]
  });
  const order = ['ABC4000-Fall-26', 'ABC2000-Fall-26', 'ABC3000-Spring-26', 'ABC1000-Fall-25', 'leetcode'],
    paths = order.map(n => `/repos/${n.toLowerCase()}/`),
    links = (f, from, to) => {
      const page = read(f), a = page.indexOf(from), b = page.indexOf(to, a);
      assert.ok(a > 0 && b > a, `${f} has a part ${from}`);
      return [...new Set(page.slice(a, b).match(/\/repos\/[^"#]+\//g))];
    };
  assert.deepEqual(links('order/index.html', 'class="tree"', '</nav>'), paths);
  assert.deepEqual(links('order/repos/index.html', 'class="wall"', '</main>'), paths);
  // the round door at the end of each leads to the next one, and the last one's to the page after Repos
  paths.forEach((p, i) => assert.equal(/<a class="next" href="([^"]+)"/.exec(read(`order${p}index.html`))?.[1], paths[i + 1] || '/atlas/', p));
  // GitHub Pages does not take what begins with a dot
  assert.ok(!fs.existsSync(into('order/repos/.github')));
  const tool = read('order/repos/leetcode/index.html');
  assert.match(tool, /<title>leetcode · /);
  assert.ok(tool.includes('Every problem I solved'));
  assert.deepEqual(inOrder([]), []);
});
test('one page leads into the next, all the way to the last', async () => {
  // the head says which one follows, and site/js/onward.js puts it below the foot. It can use what is there already
  const head = f => read(f).split('</head>')[0], next = f => head(f).match(/<link rel="next" href="([^"]+)">/)?.[1],
    needs = f => [...head(f).matchAll(/<(?:script type="module" src|link rel="stylesheet" href)="([^"]+)"/g)].map(m => m[1]).sort();
  for (const [site, first, many] of [['order', '/repos/abc4000-fall-26/', 5], ['lots', '/writing/p12/', 12]]) {
    const way = [];
    for (let at = first; at; at = next(`${site}${at}index.html`)) {
      assert.ok(!way.includes(at), `${at} comes twice`);
      way.push(at);
      const page = read(`${site}${at}index.html`);
      assert.deepEqual(needs(`${site}${at}index.html`), needs(`${site}${first}index.html`), at);
      assert.match(page, /<main id="main"/, at);
      assert.match(page, /<\/main>\s*<footer class="end[ "]/, at);
    }
    assert.equal(way.length, many, way.join(' '));
  }
  assert.equal(next('order/index.html'), undefined);
});

test('a photo that says where it was taken is noticed', async () => {
  // the smallest one: a JPEG that has nothing but this entry
  const photo = tag => {
    const b = Buffer.alloc(40);
    b.writeUInt16BE(0xffd8, 0);
    b.writeUInt16BE(0xffe1, 2);
    b.writeUInt16BE(30, 4);
    b.write('Exif\0\0II*\0', 6, 'latin1');
    b.writeUInt32LE(8, 16);
    b.writeUInt16LE(1, 20);
    b.writeUInt16LE(tag, 22);
    return b;
  };
  write('photo/a.jpg', photo(0x8825));
  write('photo/b.jpg', photo(0x112));
  assert.ok(tellsPlace(into('photo/a.jpg')));
  assert.ok(!tellsPlace(into('photo/b.jpg')));
  write('trip/one/index.md', post('One', '2026-12-01', '', '![A](a.jpg)'));
  write('trip/one/a.jpg', photo(0x8825));
  write('trip/empty/notes.txt', 'no post');
  const said = [];
  await build('trip-site', 'trip', { log: t => said.push(t) });
  assert.ok(said.some(t => /a\.jpg says where it was taken/.test(t)), said.join('\n'));
  assert.ok(said.some(t => /empty: a post with a folder of its own needs an index\.md/.test(t)), said.join('\n'));
  // nothing that is on the site already does
  for (const dir of ['site/img', 'site/root'])
    for (const f of fs.readdirSync(dir)) assert.ok(!tellsPlace(path.join(dir, f)), f);
});
test('a link that leads nowhere is found', async () => {
  write('gone/one.md', post('One', '2026-12-01', '', '[a](/nowhere/) and [b](/sky/#signs) and [c](/sky/#nothing)\n\n## Here\n\n[d](#here) and [e](#there)'));
  const { dead } = await build('gone-site', 'gone', { log() {} });
  assert.deepEqual(dead.filter(d => d.startsWith('writing/one/')).sort(), [
    'writing/one/index.html leads to #there, but there is no such part',
    'writing/one/index.html leads to /nowhere/, which does not exist',
    'writing/one/index.html leads to /sky/#nothing, but there is no such part'
  ]);
});

const scripts = ['site/js', 'site/js/plates'].flatMap(dir => fs.readdirSync(dir)
  .filter(f => f.endsWith('.js'))
  .map(f => path.join(dir, f)));
test('no page overwrites a colour or a size of the whole site', () => {
  const root = /:root \{([^]*?)\n\}/.exec(fs.readFileSync('site/css/base.css', 'utf8'))[1],
    taken = [...root.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]);
  assert.ok(taken.includes('--u') && taken.includes('--ink'));
  // but for the colour that something lies on, and those it is written in: every part of a page may have its own
  const sources = [...scripts, ...fs.readdirSync('tools').filter(f => f.endsWith('.mjs')).map(f => path.join('tools', f))];
  for (const f of sources)
    for (const [, a, b, c] of fs.readFileSync(f, 'utf8').matchAll(/style="[^"]*?(--[\w-]+):|setProperty\('(--[\w-]+)'|'(--[\w-]+)':/g))
      assert.ok(!taken.includes(a || b || c) || /^--(ground|ink|soft)$/.test(a || b || c), `${f} writes ${a || b || c}, which belongs to the whole site`);
});
test('every script can be read', async () => {
  const run = promisify(execFile);
  assert.ok(scripts.length > 50);
  // eight at a time
  const next = scripts[Symbol.iterator](), broken = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (const f of next) await run(process.execPath, ['--check', f]).catch(e => broken.push(e.stderr));
  }));
  assert.deepEqual(broken, []);
});
test('no script needs a browser before it is asked to draw', async () => {
  // the builder reads the size of a drawing out of its file, where there is no page
  for (const f of scripts.filter(f => /[\\/]plates[\\/]/.test(f)))
    await assert.doesNotReject(import('../' + f.replace(/\\/g, '/')), f);
});
test('the search finds the place that somebody meant', async t => {
  await build('found', 'nothing-here');
  const { all, posters } = JSON.parse(read('found/search.json')), page = f => read(`found/${f}index.html`);
  for (const e of all) {
    assert.ok(e.name && e.kind, JSON.stringify(e).slice(0, 90));
    if (e.show != null) assert.ok(posters[e.show], `${e.name} has a picture`);
    const [to, part] = e.to.split('#');
    // a topic stands on the page of a repo, and this made-up site has other ones
    if (to.startsWith('/') && to.endsWith('/') && part && part !== 'topics') assert.ok(page(to.slice(1)).includes(` id="${part}"`), `${e.name} leads to ${e.to}`);
    // and so does every heading in the text of a page
    if (to.startsWith('/') && to.endsWith('/') && !part) for (const [id, text] of e.text || []) if (id) assert.ok(page(to.slice(1)).includes(` id="${id}"`), `${e.name} has the place ${id}, ${text.slice(0, 40)}`);
  }
  // every original on the page of credits can be found
  assert.equal(all.filter(e => e.kind === 'Original').length, page('credits/').split(' id="cut-').length - 1);

  t.mock.method(globalThis, 'fetch', async () => new Response(read('found/search.json')));
  const { guess } = await import('../site/js/search.js'), leads = async (...words) => (await guess(words.map(w => w.split('-')))).map(e => e.to);
  assert.equal((await leads('csc4120'))[0], '/repos/csc4120-fall-26/');
  assert.equal((await leads('atlas', 'haley'))[0], '/atlas/#halley', 'a slip of the pen');
  assert.ok((await leads('andromda')).some(to => to.startsWith('/sky/')), 'and another one');
  assert.deepEqual(await leads('qqqqqqqq'), []);
  assert.deepEqual(await leads('nothing'), [], 'a word that only stands in a text or in a heading leads nowhere');
  assert.ok((await leads('a', 'the', 'signal')).length <= 3);
});
