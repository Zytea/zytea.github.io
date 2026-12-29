// Builds whole sites into a temporary folder: with no post, with a few, with many. No network
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import vm from 'node:vm';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import settings from '../content/settings.mjs';
import { ownFonts } from '../tools/fonts.mjs';
import { tellsPlace } from '../tools/pictures.mjs';
import { readNow } from '../tools/pages.mjs';
import { readPosts } from '../tools/posts.mjs';
import { buildSite } from '../tools/site.mjs';
import { inOrder, tidy } from '../site/js/repos.js';
import { STEPS } from '../site/js/universe.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-')),
  into = n => path.join(root, n),
  write = (f, text) => { fs.mkdirSync(path.dirname(into(f)), { recursive: true }); fs.writeFileSync(into(f), text); },
  read = f => fs.readFileSync(into(f), 'utf8');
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

test('without a post there is no Writing, and nothing leads to it', async () => {
  const site = await build('none', 'nothing-here');
  assert.deepEqual(lost(site), []);
  assert.ok(!fs.existsSync(into('none/writing')));
  const home = read('none/index.html');
  assert.ok(!home.includes('/writing/"'));
  assert.match(home, /<title>Zytea<\/title>/);
  assert.ok(home.includes('What it is &lt;b&gt;') || home.includes('CSC4120'));
  const { repos, rules } = JSON.parse(/id="page">([^<]*)</.exec(home)[1]);
  assert.deepEqual(
    tidy(list, rules),
    repos,
    'the list that comes fresh from GitHub gives the same tree, with the same links'
  );
  assert.equal(repos.filter(r => r.page).length, 3);
  for (const s of ['repos', 'ship', 'signal', 'now', 'models', 'sky']) {
    const page = read(`none/${s}/index.html`);
    assert.match(page, new RegExp(`data-first="${s}"`));
    assert.ok(page.includes(`rel="canonical" href="${settings.address}/${s}/"`), s);
    assert.ok(page.includes('id="read"'), s + ' has something to read under its scene');
  }
  for (const f of [
    '404.html',
    'feed.xml',
    'sitemap.xml',
    'robots.txt',
    'repos.json',
    'favicon.svg',
    'card.jpg',
    'icon.png',
    'about/index.html',
    'astesia/index.html',
    'credits/index.html',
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
      'kind: Note\ncover: name\nupdated: 2026-05-06\n',
      'Words.\n\n![](plate:name "The name")\n\n## A part\n\nEnd.'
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
  assert.ok(!fs.existsSync(into('some/writing/hidden')));
  for (const f of ['index.html', 'feed.xml', 'sitemap.xml', 'writing/index.html'])
    assert.ok(!/Hidden|Later/.test(read('some/' + f)), f);
  const page = read('some/writing/with-pictures/index.html'), first = read('some/writing/first/index.html');
  assert.match(page, /<img[^>]*src="\/writing\/with-pictures\/a\.png"[^>]*width="1" height="1"/);
  assert.ok(page.includes('href="/writing/first/"'));
  assert.ok(page.includes('data-next="/writing/first/"'), 'the older post follows');
  assert.ok(fs.existsSync(into('some/writing/with-pictures/a.png')));
  assert.match(first, /<h1[^>]*>The first &lt;one&gt;<\/h1>/);
  assert.equal(first.split('data-plate="name"').length - 1, 2, 'one drawing beside the text and one in it');
  assert.match(read('some/feed.xml'), /<entry>[^]*<entry>/);
  assert.match(read('some/feed.xml'), /<id>[^<]*<\/id>\s*<updated>2026-05-06T/, 'an old post was changed last');
  assert.ok(!read('some/feed.xml').includes('plate:'));
  assert.ok(read('some/index.html').includes('data-scene="writing"'));
  assert.ok(!fs.existsSync(into('some/writing/true')), 'True and yes hold a post back, too');
  assert.ok(!fs.existsSync(into('some/writing/yes')));
  const own = await build('own', 'few', { preview: true });
  assert.equal(own.posts.length, 7, 'the preview shows drafts and what is still to come');
  assert.match(read('own/writing/later/index.html'), /Comes out on 1 Jan 2999/);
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
  assert.equal(s.split('class="asp-row"').length - 1, 12);
  assert.ok(s.includes('id="y2025"') && s.includes('id="y2026"'));
  assert.equal(read('lots/index.html').split('<time ').length - 1, 6, 'the scene shows the newest six');
});

// only what the pages cannot do without. Everything else in content/ may change at any time, and the build says what
// it does not understand
test('what is written in content/ fits together', async () => {
  const site = await build('real', 'nothing-here');
  for (const [n, d] of Object.entries(site.drawings)) assert.ok(d, `the drawing ${n} can be read`);
  assert.deepEqual(site.steps.map(s => s.name), STEPS.map(s => s.name));
  const at = site.about.pages.find(p => p.name === 'astesia'),
    files = Object.values(site.figures.scenes).map(f => f.file);
  assert.deepEqual(at?.headings.map(h => h.id), files, 'a part for each painting');
  for (const n of ['ship', 'signal', 'now', 'about', 'astesia', 'credits'])
    assert.ok(site.about.pages.some(p => p.name === n), n);
  const count = (f, piece) => read(`real/${f}/index.html`).split(piece).length - 1,
    parts = site.about.pages.find(p => p.name === 'ship').headings.length,
    wall = site.now.rows.find(r => r.label === 'Pictures')?.items?.length || 0;
  assert.equal(count('ship', 'class="asp-hull"'), parts, 'a piece of the painting for each part of the ship');
  assert.equal(count('about', 'class="asp-canvas"'), wall, 'a canvas for each picture on the wall');
});
test('every room has a door to the next one, and the clock has the courses of the newest term', () => {
  const at = path => read(`real${path}index.html`), way = ['/repos/'];
  for (let next; way.at(-1) !== '/'; way.push(next)) {
    next = /<nav class="asp-next is-door[^>]*><a href="([^"]+)"/.exec(at(way.at(-1)))?.[1];
    assert.ok(next && !way.includes(next), way.at(-1) + ' leads on');
  }
  assert.deepEqual(way, ['/repos/', '/ship/', '/signal/', '/now/', '/models/', '/sky/', '/']);
  const hours = [...at('/now/').matchAll(/<li style="--at:[^>]*><a href="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(hours, ['/repos/csc4120-fall-26/']);
});
test('every page can be read without eyes, and says who painted her', async () => {
  const pages = fs.readdirSync(into('real'), { recursive: true }).filter(f => f.endsWith('.html'));
  assert.ok(pages.length > 10);
  for (const f of pages) {
    const page = read('real/' + f);
    assert.equal(page.split('<h1').length - 1, 1, f + ' has one title');
    assert.match(page, /<html lang="en">/);
    assert.match(page, /<meta name="description" content="[^"]{10,}">/, f);
    for (const [img] of page.matchAll(/<img[^>]*>/g)) assert.match(img, / alt="/, `${f}: ${img.slice(0, 90)}`);
    for (const [, name] of page.matchAll(/data-plate="([^"]+)"/g))
      assert.ok(fs.existsSync(`site/js/plates/${name}.js`), `${f}: ${name}`);
    for (const [c] of page.matchAll(/<canvas[^>]*>/g))
      assert.match(c, /aria-hidden="true"|aria-label="[^"]{10,}"/, `${f}: ${c}`);
    assert.ok(page.includes('/credits/'), f);
    if (/data-scene="(home|ship|signal|now|sky)"|winter-small/.test(page))
      assert.ok(page.includes('Immeasurable'), f + ' names the painter');
    const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], f + ': no name twice');
  }
  const credits = read('real/credits/index.html');
  for (const f of Object.values((await import('../content/figures.mjs')).default.scenes))
    assert.ok(credits.includes(`artworks/${f.work}`), f.title);
  assert.ok(credits.includes('by-nc-sa/4.0'));
});
test('the page knows whether the stage may start, whatever else is written on it', async () => {
  await buildSite({ out: into('start'), settings, list, posts: [], log() {} });
  const page = read('start/repos/index.html'),
    script = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => s.includes('function staged'));
  const names = new Set(), late = [], style = {}, link = { inert: true }, deaf = [], gone = [],
    asp = { removeAttribute() {}, classList: { remove: (...n) => gone.push(...n) } };
  const html = {
    classList: { contains: n => names.has(n), add: n => names.add(n) },
    get className() { return [...names].join(' '); },
    set className(v) { names.clear(); v.split(' ').filter(Boolean).forEach(n => names.add(n)); },
    style: { setProperty: (name, value) => { style[name] = value; } }
  };
  const world = vm.createContext({
    document: { documentElement: html, querySelector: () => asp, querySelectorAll: () => [link] },
    addEventListener: (kind, f, first) => { if (first) deaf.push(kind); },
    CSS: { supports: () => true },
    location: { search: '' },
    console: { error() {} },
    setTimeout: f => late.push(f),
    scrollY: 0,
    innerWidth: 720,
    innerHeight: 450,
    name: 'through'
  });
  world.window = world;
  vm.runInContext(script, world);
  assert.ok(world.staged());
  assert.equal(style['--s'], .5, 'half as large as in a window of 1440 by 900');
  assert.ok(names.has('is-through') && !world.name, 'somebody came through a door, and that is said only once');
  html.classList.add('is-index');
  assert.ok(world.staged(), 'another name on the page does not stop the scripts');
  late.forEach(f => f());
  assert.equal(html.className, '', 'after twenty seconds without a stage the plain page is there');
  assert.ok(!link.inert && gone.includes('is-phone'), 'with all its links and all its words');
  assert.equal(deaf.length, 0);
  assert.ok(world.staged(), 'scripts that come later still may start, while nobody reads');
  world.plain(Error('broken'));
  assert.ok(!world.staged(), 'but not when something is broken');
  assert.ok(deaf.includes('wheel') && deaf.includes('click'), 'then what has begun already keeps its hands off the page');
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
  const titles = ['XYZU MAT 2040 Linear Algebra | Notes', 'XYZU Linear Algebra', ''].map(description =>
    tidy([{ ...list[0], name: 'MAT2040-Fall-26', description }], { user: 'Zytea' })[0].title);
  assert.deepEqual(titles, ['Linear Algebra', '', '']);
  const names = fs.readdirSync(into('open'), { recursive: true }).join('\n');
  for (const f of fs.existsSync('private') ? fs.readdirSync('private', { recursive: true }) : [])
    assert.ok(!names.includes(path.basename(f, '.md')), f);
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
  assert.deepEqual(
    readNow('\uFEFFOn repeat: A\r\n\r\nInto:\r\n- one\r\n- two\r\n', '2026-01-01'),
    readNow('On repeat: A\n\nInto:\n- one\n- two\n', '2026-01-01')
  );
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
    SC: face('Noto Serif SC', 'x').replace(/\/\*.*\*\/\n/, ''),
    Math: face('STIX Two Math', 'x').replace(/\/\*.*\*\/\n/, ''),
    Sans: ['latin', 'latin-ext', 'vietnamese'].flatMap(s => [
      face('Zalando Sans Expanded', s),
      face('Zalando Sans', s),
      face('Zalando Sans', s, 'italic')
    ]).join('')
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
  assert.equal(stored.length, 9, stored.join());
  // two parts, and no character in both of them
  assert.deepEqual([...html.matchAll(/unicode-range: ([^;]+)/g)].map(m => m[1]), ['U+5929,U+661f', 'U+7a7a']);
  assert.ok(!html.includes('gstatic'));
  assert.match(html, /rel="preload"[^>]*zalando-sans-expanded-latin-/);
  assert.match(html, /local\('STIX Two Math'\)/);
  await assert.rejects(ownFonts(['星'], false, () => '', async () => new Response('', { status: 500 }), 0));
});

test('the tree, the index and the way from repo to repo have one order', async () => {
  // an older course was pushed last, and a tool has a long sentence on GitHub in place of a title
  const repo = (name, day, more) => ({ ...list[0], name, description: '', pushed_at: `2026-12-${day}T00:00:00Z`, ...more }),
    site = await build('order', 'nothing-here', {
      list: [
        repo('ABC1000-Fall-25', 28),
        repo('ABC2000-Fall-26', 12),
        repo('ABC3000-Spring-26', 13),
        repo('ABC4000-Fall-26', 14),
        repo('leetcode', 15, { description: 'Every problem I solved, with a sentence on how' }),
        repo('.github', 11)
      ]
    }),
    order = ['ABC4000-Fall-26', 'ABC2000-Fall-26', 'ABC3000-Spring-26', 'ABC1000-Fall-25', 'leetcode'],
    paths = order.map(n => `/repos/${n.toLowerCase()}/`),
    leaves = f => [...read(f).matchAll(/href="(\/repos\/[^"#]+\/)"/g)].map(m => m[1]);
  assert.deepEqual(site.inTree.filter(r => r.page).map(r => r.name), order);
  const index = html => [...new Set(html.slice(html.indexOf('id="index"')).match(/\/repos\/[^"#]+\//g))];
  assert.deepEqual(index(read('order/index.html')), paths);
  assert.deepEqual([...new Set(leaves('order/repos/index.html'))].slice(0, 5), paths);
  paths.forEach((p, i) => assert.equal(
    /data-next="([^"]+)"/.exec(read(`order${p}index.html`))[1],
    paths[(i + 1) % paths.length]
  ));
  // GitHub Pages does not take what begins with a dot
  assert.ok(!fs.existsSync(into('order/repos/.github')));
  const tool = read('order/repos/leetcode/index.html');
  assert.match(tool, /<title>leetcode · /);
  assert.ok(tool.includes('Every problem I solved'));
  assert.deepEqual(inOrder([]), []);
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
test('no page overwrites a colour or a typeface of the whole site', () => {
  const root = /:root \{([^]*?)\n\}/.exec(fs.readFileSync('site/css/base.css', 'utf8'))[1],
    taken = [...root.matchAll(/(--[\w-]+)\s*:/g)].map(m => m[1]).filter(v => !['--s', '--vw', '--vh'].includes(v));
  assert.ok(taken.includes('--wide') && taken.includes('--ink'));
  const sources = ['tools', 'site/js', 'site/js/plates'].flatMap(dir => fs.readdirSync(dir)
    .filter(f => /\.m?js$/.test(f))
    .map(f => path.join(dir, f)));
  for (const f of sources)
    for (const [, v] of fs.readFileSync(f, 'utf8').matchAll(/style="[^"]*?(--[\w-]+):|setProperty\('(--[\w-]+)'/g).map(m => [0, m[1] || m[2]]))
      assert.ok(!taken.includes(v), `${f} writes ${v}, which belongs to the whole site`);
});
test('every script can be read', async () => {
  const run = promisify(execFile),
    scripts = ['site/js', 'site/js/plates'].flatMap(dir => fs.readdirSync(dir)
      .filter(f => f.endsWith('.js'))
      .map(f => path.join(dir, f)));
  assert.ok(scripts.length > 50);
  // eight at a time
  const next = scripts[Symbol.iterator](), broken = [];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (const f of next) await run(process.execPath, ['--check', f]).catch(e => broken.push(e.stderr));
  }));
  assert.deepEqual(broken, []);
});
