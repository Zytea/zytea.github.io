// Builds whole sites into a temporary folder: with no post, with a few, with many. No network
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import settings from '../content/settings.mjs';
import { ownFonts } from '../tools/fonts.mjs';
import { readNow } from '../tools/pages.mjs';
import { readPosts } from '../tools/posts.mjs';
import { buildSite } from '../tools/site.mjs';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'site-')), into = n => path.join(root, n), write = (f, text) => { fs.mkdirSync(path.dirname(into(f)), { recursive: true }); fs.writeFileSync(into(f), text); }, read = f => fs.readFileSync(into(f), 'utf8'); after(() => fs.rmSync(root, { recursive: true, force: true }));
const list = ['CSC4120-Fall-26', 'CSC3200-Fall-25', 'a-tool', 'zytea.github.io'].map((name, i) => ({ name, html_url: 'https://github.com/Zytea/' + name, description: i ? 'What it is <b>' : 'XYZU CSC4120 What it is <b> | Fall 26 Review', topics: i === 2 ? ['tools'] : [], pushed_at: `2026-12-0${i + 1}T00:00:00Z`, stargazers_count: i, fork: false, archived: false, private: false }));
const post = (title, date, more = '', body = 'Words with $x^2$.\n\n## A part\n\nMore.\n\n## Another\n\nEnd.') => `---\ntitle: ${title}\ndate: ${date}\n${more}---\n\n${body}\n`, png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const build = (out, posts, more) => buildSite({ out: into(out), posts: [into(posts)], list, settings, log() {}, ...more });

test('without a post there is no Writing, and nothing leads to it', async () => {
  const site = await build('none', 'nothing-here'); assert.deepEqual(site.dead, []); assert.ok(!fs.existsSync(into('none/writing'))); const home = read('none/index.html'); assert.ok(!home.includes('/writing/"')); assert.match(home, /<title>Zytea<\/title>/); assert.ok(home.includes('What it is &lt;b&gt;') || home.includes('CSC4120')); JSON.parse(/id="page">([^<]*)</.exec(home)[1]);
  for (const s of ['repos', 'ship', 'signal', 'now', 'sky']) { const page = read(`none/${s}/index.html`); assert.match(page, new RegExp(`data-first="${s}"`)); assert.match(page, /rel="canonical" href="https:\/\/[^/]+\/"/); } for (const f of ['404.html', 'feed.xml', 'sitemap.xml', 'robots.txt', 'repos.json', 'favicon.svg', 'card.jpg', 'icon.png']) assert.ok(fs.existsSync(into('none/' + f)), f);
});
test('posts become pages', async () => {
  write('few/first.md', post('The first <one>', '2026-01-02', 'kind: Note\ncover: moon\n')); write('few/with-pictures/index.md', post('With pictures', '2026-03-04', 'cover: a.png\n', '![Seen](a.png "Caption")\n\nSee [the first](../first.md).')); fs.writeFileSync(into('few/with-pictures/a.png'), png); write('few/hidden.md', post('Hidden', '2026-01-03', 'draft: true\n')); write('few/later.md', post('Later', '2999-01-01'));
  const site = await build('some', 'few'); assert.deepEqual(site.dead, []); assert.deepEqual(site.posts.map(p => p.slug), ['with-pictures', 'first'], 'newest first, no drafts, nothing from the future'); assert.ok(!fs.existsSync(into('some/writing/hidden'))); for (const f of ['index.html', 'feed.xml', 'sitemap.xml', 'writing/all/index.html']) assert.ok(!/Hidden|Later/.test(read('some/' + f)), f);
  const page = read('some/writing/with-pictures/index.html'); assert.match(page, /<img[^>]*src="\/writing\/with-pictures\/a\.png"[^>]*width="1" height="1"/); assert.ok(page.includes('href="/writing/first/"')); assert.ok(fs.existsSync(into('some/writing/with-pictures/a.png'))); assert.match(read('some/writing/first/index.html'), /<h1>The first &lt;one&gt;<\/h1>/); assert.match(read('some/feed.xml'), /<entry>[^]*<entry>/); assert.ok(read('some/index.html').includes('data-scene="writing"'));
  const own = await build('own', 'few', { preview: true }); assert.equal(own.posts.length, 4, 'the preview shows drafts and what is still to come');
});
test('many posts', async () => { for (let i = 1; i <= 12; i++) write(`many/p${i}.md`, post('Post ' + i, `2025-${String(i).padStart(2, '0')}-01`)); const site = await build('lots', 'many'); assert.deepEqual(site.dead, []); const s = read('lots/writing/index.html'); assert.equal(s.split('class="asp-card').length - 1, 7); assert.ok(s.includes('All 12 posts')); assert.equal(read('lots/writing/all/index.html').split('<li><a').length - 1, 12); });
test('mistakes are named, with the file they are in', () => {
  const wrongs = { 'no-head.md': 'Only text', 'no-date.md': '---\ntitle: A\n---\n', 'bad-date.md': post('A', 'yesterday'), 'no-title.md': '---\ndate: 2026-01-01\n---\n', 'no-folder.md': post('A', '2026-01-01', '', '![x](x.png)'), 'all.md': post('A', '2026-01-01') }; for (const [f, text] of Object.entries(wrongs)) { fs.rmSync(into('wrong'), { recursive: true, force: true }); write('wrong/' + f, text); const { wrong } = readPosts([into('wrong')], { today: '2026-12-31', macros: {}, covers: [] }); assert.equal(wrong.length, 1, f); assert.ok(wrong[0].includes(f), wrong[0]); }
});
test('nothing private gets out', async () => {
  await build('open', 'nothing-here'); for (const e of fs.readdirSync(into('open'), { recursive: true, withFileTypes: true })) if (/\.(html|json|xml|txt)$/.test(e.name)) assert.ok(!fs.readFileSync(path.join(e.parentPath || e.path, e.name), 'utf8').includes('XYZU'), e.name + ' names the university'); const again = JSON.parse(read('open/repos.json')); assert.equal(again.length, list.length); assert.ok(again.every(r => r.pushed_at && r.html_url));
  const names = fs.readdirSync(into('open'), { recursive: true }).join('\n'), figure = JSON.parse(/id="page">([^<]*)</.exec(read('open/index.html'))[1]).figure; for (const f of fs.existsSync('private') ? fs.readdirSync('private') : []) if (!fs.existsSync('site/img/' + f)) assert.ok(!names.includes(f), f); assert.equal(!!figure.src, fs.existsSync('site/img/' + settings.portrait.picture)); });
test('files from any editor', () => {
  const text = post('Same', '2026-01-02', 'kind: Note\n', 'One\ntwo.  \nthree\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```js\nlet a = 1;\n\nlet b = 2;\n```\n\n$$\nx^2 \\\\\ny\n$$\n\n> [!NOTE]\n> Text\n\n- a\n- b\n\n[^1]: Note'), save = t => { write('editor/same.md', t); return readPosts([into('editor')], { today: '2026-12-31', macros: {}, covers: [] }); };
  const unix = save(text), windows = save('\uFEFF' + text.replace(/\n/g, '\r\n')); assert.deepEqual([...unix.wrong, ...windows.wrong, ...unix.notes, ...windows.notes], []); assert.equal(windows.posts[0].html, unix.posts[0].html); assert.equal(windows.posts[0].title, 'Same');
  assert.deepEqual(readNow('\uFEFFOn repeat: A\r\n\r\nInto:\r\n- one\r\n- two\r\n', '2026-01-01'), readNow('On repeat: A\n\nInto:\n- one\n- two\n', '2026-01-01'));
});
test('the site brings its own typefaces', async () => {
  const face = (name, script, style = 'normal') => `/* ${script} */\n@font-face {\n  font-family: '${name}';\n  font-style: ${style};\n  src: url(https://fonts.gstatic.com/${name.length}${script}${style}.woff2) format('woff2');\n}\n`, asked = [], stored = [];
  const css = { SC: face('Noto Serif SC', 'x').replace(/\/\*.*\*\/\n/, ''), Math: face('STIX Two Math', 'x').replace(/\/\*.*\*\/\n/, ''), Sans: ['latin', 'latin-ext', 'vietnamese'].flatMap(s => [face('Zalando Sans Expanded', s), face('Zalando Sans', s), face('Zalando Sans', s, 'italic')]).join('') };
  const get = async url => { asked.push(url); return new Response(url.includes('css2') ? url.includes('Noto') ? css.SC : url.includes('Math') ? css.Math : css.Sans : 'bytes of ' + url); }; const html = await ownFonts('星', true, (name, bytes) => { stored.push(name); return '/assets/fonts/' + name; }, get);
  assert.equal(stored.length, 8, stored.join()); assert.ok(!html.includes('gstatic')); assert.match(html, /rel="preload"[^>]*zalando-sans-expanded-latin-/); assert.match(html, /local\('STIX Two Math'\)/); await assert.rejects(ownFonts('星', false, () => '', async () => new Response('', { status: 500 })));
});
