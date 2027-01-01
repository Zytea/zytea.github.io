// From GitHub's list to the tree of repos on the pages, and to the page of each repo
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import settings from '../content/settings.mjs';
import { branches, idOf, inOrder, newest, rowsOf, tree } from '../site/js/lists.js';
import { called, latest, tidy } from '../site/js/repos.js';
import { ART } from '../tools/art.mjs';
import { BACKS, PITCH } from '../tools/backs.mjs';
import { mixed } from '../tools/colour.mjs';
import { readAll } from '../tools/content.mjs';
import { coverOf, dress } from '../tools/covers.mjs';
import { placeOf, scoreOf, topicsOf } from '../tools/repos.mjs';
import { buildSite } from '../tools/site.mjs';

const repo = (name, more) => ({
    name,
    html_url: 'https://github.com/me/' + name,
    description: '',
    topics: [],
    pushed_at: '2026-01-01T00:00:00Z',
    stargazers_count: 0,
    fork: false,
    archived: false,
    private: false,
    ...more
  }),
  rules = {
    user: 'me',
    names: { 'ABC1234-Fall-26': 'Short' },
    hide: ['secret'],
    groups: { cli: 'Tools' },
    pages: ['ABC1234-Fall-26'],
    next: 'Next'
  };

test('every repo finds its branch', () => {
  const list = tidy(
    [
      repo('ABC1234-Fall-26', { pushed_at: '2026-12-01T00:00:00Z', description: 'XY ABC1234 Long title | Fall 26' }),
      repo('ABC2345-Spring-26', { description: 'XY ABC2345 Long title | Spring 26' }),
      repo('tool', { topics: ['cli'], description: 'What it does, in a sentence' }),
      repo('game', { topics: ['pixel-art'] }),
      repo('other'),
      repo('me.github.io', { pushed_at: '2027-01-01T00:00:00Z' }),
      repo('me'),
      repo('secret'),
      repo('copy', { fork: true }),
      repo('old', { archived: true })
    ],
    rules
  );
  const of = n => list.find(r => r.name === n);
  assert.deepEqual(list.map(r => r.name).sort(), [
    'ABC1234-Fall-26', 'ABC2345-Spring-26', 'game', 'me.github.io', 'other', 'tool'
  ]);
  assert.equal(called(of('ABC1234-Fall-26')), 'Short');
  assert.equal(called(of('ABC2345-Spring-26')), 'Long title', 'without the name of the school');
  assert.equal(called(of('tool')), 'tool', 'a repo that is no course goes by its name');
  assert.equal(latest(list).last.name, 'ABC1234-Fall-26', 'this site pushes itself, so it does not count');
  assert.deepEqual(branches(list).map(b => [b.name, b.list.map(r => r.name)]), [
    ['Fall 2026', ['ABC1234-Fall-26']],
    ['Spring 2026', ['ABC2345-Spring-26']],
    ['Tools', ['tool']],
    ['Pixel art', ['game']],
    ['Projects', ['other']]
  ]);
  assert.deepEqual(inOrder(list).map(r => r.name), ['ABC1234-Fall-26', 'ABC2345-Spring-26', 'tool', 'game', 'other']);
  assert.equal(latest([]).last, undefined);
  assert.deepEqual(branches([]), []);
});
test('the next repos get covers by themselves, no two alike, and keep them when another one comes', () => {
  const some = (code, n, year) => Array.from({ length: n }, (_, i) => repo(`${code}${1000 + i}-Fall-${year}`, { created_at: new Date(Date.UTC(2000 + year, 0, 1 + i * 9)).toISOString() })),
    looks = n => { const list = tidy([...some('OLD', 11, 26), ...some('NEW', n, 27)], rules); dress(list); return new Map(list.map(r => [r.name, coverOf(r)])); },
    before = looks(24), after = looks(25), next = [...before].filter(([name]) => name.startsWith('NEW')).sort(([a], [b]) => a < b ? -1 : 1).map(([, c]) => c), told = c => JSON.stringify([c.art, c.ground, c.spark]);
  assert.equal(new Set(next.map(told)).size, 24);
  next.forEach((c, i) => assert.notEqual(c.art, next[(i + 1) % 24].art, `the ${i + 1}th and the one after it`));
  for (const [name, c] of before) assert.equal(told(after.get(name)), told(c), name);
  for (const c of next) assert.ok(BACKS[c.art] && [...c.ground, c.foot, c.ink, c.number, c.spark].every(v => /^#([\da-f]{3}){1,2}$/.test(v)), c.art);
});
test('a picture that fits any repo can be drawn for any name', () => {
  for (const art of ['tracks', 'print', 'threads', 'seeds', 'moons', 'towers', 'comb', 'lake'])
    for (let seed = 0; seed < 60; seed++)
      for (const [w, h] of [[460, 640], [1600, 860]]) {
        const svg = ART[art]({ w, h, seed: seed * 163, night: seed % 30 });
        assert.ok(svg.length > 1000 && svg.length < 13000 && !/NaN|undefined|Infinity/.test(svg), `${art} ${seed * 163}: ${svg.length}`);
      }
});
test('the term that is going on stays when somebody pushes to an older one', () => {
  const { last, term, inTerm } = latest(tidy([
    repo('ABC1111-Fall-26', { pushed_at: '2026-10-01T00:00:00Z' }),
    repo('ABC2222-Fall-26', { pushed_at: '2026-10-02T00:00:00Z' }),
    repo('ABC3333-Spring-26', { pushed_at: '2026-11-01T00:00:00Z' })
  ], rules));
  assert.deepEqual([last.name, term, inTerm], ['ABC3333-Spring-26', 'Fall 26', 2]);
});
test('the lists on the front page lead to a page here, or to GitHub', () => {
  const list = tidy([
    repo('ABC1234-Fall-26', { pushed_at: '2026-12-26T17:00:00Z' }),
    repo('new', { pushed_at: '2026-12-26T18:00:00Z', description: 'A <b> & "c"' }),
    repo('ABC2345-Spring-26', { pushed_at: '2026-05-01T00:00:00Z' }),
    repo('older', { pushed_at: '2026-04-01T00:00:00Z' })
  ], rules);
  const top = newest(list);
  assert.equal(top.split('<li>').length - 1, 3);
  assert.ok(top.indexOf('github.com/me/new') < top.indexOf('/repos/abc1234-fall-26/'), 'the newest first');
  assert.match(top, /27 Dec/, 'the day of UTC+8');
  assert.equal(top.split('class="is-same"').length - 1, 1, 'the same day is said once');
  const all = tree(list, 'What comes <next>', r => `<img alt="${r.name.length}">`);
  assert.equal(all.split('data-show=').length - 1, 4);
  assert.ok(all.includes('<h3>Fall 2026</h3>') && all.includes('<h3>Projects</h3>'));
  assert.match(all, /<p class="open">What comes &lt;next/);
  assert.ok(!tree(list, '', () => '').includes('class="open"'));
});
test('the tree on the front page folds the older terms when there are many', () => {
  const terms = ['Spring-30', 'Fall-29', 'Spring-29', 'Fall-28', 'Spring-28', 'Fall-27', 'Spring-27', 'Fall-26'],
    list = tidy(terms.flatMap((t, i) => Array.from({ length: i ? 5 : 6 }, (_, k) => repo(`ABC${1000 + i * 10 + k}-${t}`))), rules),
    all = tree(list, 'next', () => ''), names = [...all.matchAll(/data-show="([^"]+)"/g)].flatMap(m => m[1].split(' '));
  assert.deepEqual(names, inOrder(list).map(r => r.name), 'every repo is in it once, in its order');
  assert.equal(all.split('<li><a href').length - 1, 6, 'only the newest term is written out');
  assert.equal(all.split('<h3><a href="/repos/#').length - 1, 7);
  assert.ok(all.includes(`<a href="/repos/#${idOf('Fall 2026')}"`) && all.includes('Fall 2026 <span>5 repos</span>'));
  assert.ok(rowsOf(list, 'next') < 17);
  // and as long as they fit, the earlier ones are written out too
  const few = tidy(['ABC1000-Fall-26', 'ABC2000-Fall-26', 'ABC3000-Spring-26', 'ABC4000-Fall-25'].map(n => repo(n)), rules);
  assert.ok(!tree(few, '', () => '').includes('<h3><a'));
  assert.equal(rowsOf(few, ''), 7.48);
});
test('every topic leads to its place in the repo', () => {
  const url = 'https://github.com/me/notes';
  assert.deepEqual(topicsOf('Hashing > lec/5_0_Hashing.md | Sockets > examples/1_Socket/ | TCP |'), [
    { name: 'Hashing', at: 'lec/5_0_Hashing.md' }, { name: 'Sockets', at: 'examples/1_Socket/' }, { name: 'TCP', at: '' }
  ]);
  assert.deepEqual(topicsOf(), []);
  assert.equal(placeOf(url, 'lec/chap 2 DTMC.md#1-definition'), url + '/blob/main/lec/chap%202%20DTMC.md#1-definition');
  assert.equal(placeOf(url, 'examples/1_Socket/'), url + '/tree/main/examples/1_Socket');
  for (const repo of readAll('content/repos')) for (const { name, at } of topicsOf(repo.topics)) {
    const topic = `${repo.where}: ${name}`, [place, part = ''] = at.split('#');
    assert.ok(at, `${topic} leads nowhere`);
    assert.ok(!/^[/.]|\\|\/\/|\.\.|%|:/.test(place), `${topic}: "${place}" is written as it stands in the repo, and begins without a slash`);
    assert.match(place, /\/$|\.\w+$/, `${topic}: a folder ends with a slash, a file with what kind it is`);
    assert.match(part, /^[\p{L}\p{M}\p{N}_-]*$/u, `${topic}: GitHub calls no part of a file "${part}"`);
    assert.equal(part, part.toLowerCase(), `${topic}: GitHub writes the parts of a file small`);
  }
});

/* The pages themselves, made in a temporary folder from what stands in content/repos. GitHub is not asked */
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'repos-')), written = readAll('content/repos'), list = written.map(o => repo(o.repo));
after(() => fs.rmSync(root, { recursive: true, force: true }));
const pages = buildSite({ out: path.join(root, 'site'), posts: [path.join(root, 'none')], list, settings, log() {} })
  .then(() => inOrder(tidy(list, settings.repos)).map(({ name }) => {
    const html = fs.readFileSync(path.join(root, 'site/repos', name.toLowerCase(), 'index.html'), 'utf8');
    // every chapter: its class, its ground, the colour that is loud in it, and what stands in it
    const parts = html.split(/(?=<section class="(?:back|scene|take)[ "])/).slice(1, -1).map(part => {
      const [, cls, style] = /^<section class="([^"]*)"[^>]*? style="([^"]*)"/.exec(part);
      return { part, cls: cls.split(' '), ground: /--ground:(#\w+)/.exec(style)[1], loud: (/--b:(#\w+)/.exec(style) || /<main [^>]*--b:(#\w+)/.exec(html))[1] };
    });
    return { ...written.find(o => o.repo === name), html, parts };
  }));

test('the score says in which order the chapters come, first those of the night', async () => {
  const told = (...a) => scoreOf(...a).map(c => c.k + (c.dark ? '!' : '')).join(' ');
  assert.equal(told('1 3 4 / 2', 4), '1! 3! 4! 2');
  assert.equal(told('3 1 /', 4), '3! 1! 2 4', 'what it does not name comes at the end');
  assert.equal(told('2 1 9 / 7', 2), '2! 1!', 'and what is not there is not missed');
  assert.equal(told(undefined, 3), '1! 2 3', 'without a score only the topics lie in the night');
  let before;
  for (const { where, score, live = 'right', headings, parts } of await pages) {
    const ids = headings.filter(h => h.level === 2).map(h => h.id), order = scoreOf(score, ids.length), dark = parts.map(p => p.cls.includes('is-dark'));
    assert.deepEqual(parts.map(p => /<h2 id="([^"]*)"/.exec(p.part)[1]), order.map(c => ids[c.k - 1]), where);
    assert.deepEqual(dark, order.map(c => c.dark), `${where}: night and day`);
    assert.deepEqual(parts.map(p => p.cls.includes('dawns')), dark.map((d, i) => d && !dark[i + 1]), `${where}: it gets light once`);
    assert.ok(['right', 'left', 'middle'].includes(live), `${where}: live is "${live}"`);
    assert.notEqual(`${score} ${live}`, before, `${where} is played like the page before it`);
    before = `${score} ${live}`;
  }
});
test('whatever a page draws is whole', async () => {
  for (const { where, html, parts } of await pages) {
    const ids = new Set([...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
    assert.ok(!/NaN|undefined|\[object/.test(html.replace(/<script[^]*?<\/script>/g, '')), where);
    for (const [, , id] of html.matchAll(/(href="|url\()#([^")]+)/g)) assert.ok(ids.has(id), `${where}: nothing is called #${id}`);
    for (const { part } of parts) for (const [, w, h, inner] of part.matchAll(/class="sheet[^"]*" style="--w:(\d+);--h:(\d+)[^"]*">([^]*?)(?=<div class="sheet|<\/figure>)/g))
      for (const [, x, y, text] of inner.matchAll(/style="--x:([-\d.]+);--y:([-\d.]+)">([^<]*)/g))
        assert.ok(+x >= 0 && +x <= +w && +y >= 0 && +y <= +h, `${where}: "${text}" stands beside its sheet, at ${x}, ${y} of ${w}, ${h}`);
  }
});
test('the topics hang beside the words, however many there are', () => {
  for (const [name, back] of Object.entries(BACKS)) for (const n of [1, 6, 14, 18]) {
    const b = back(n, 'What a repo is about, in one sentence.'), [x, , wide] = b.text, said = `${name}, ${n} topics`;
    assert.ok(!/NaN|undefined/.test(b.svg + b.over), said);
    assert.ok([b.h, b.up, b.down, ...b.text, ...b.list, ...b.view].every(Number.isFinite), said);
    assert.ok(x + wide <= 1600 && b.h >= b.list[1] + (b.hang ? n : Math.ceil(n / 2)) * PITCH, `${said}: there is room for the list`);
    if (b.hang) for (let i = 0; i < n; i++) {
      // no text reaches farther down than 800
      const y = b.list[1] + (i + .5) * PITCH, [mark, from] = b.hang(y);
      assert.ok(mark > 0 && mark < 1600 && from > 0 && from < 1600 && (from < x || from > x + wide || y > 800), `${said}: row ${i + 1} hangs at ${mark} and begins at ${from}, the words stand from ${x} to ${x + wide}`);
    }
  }
});
test('what is loud in a drawing can be read', async () => {
  const css = fs.readFileSync('site/css/repo.css', 'utf8'), [day, night] = [...css.matchAll(/--said: color-mix\(in oklab, var\(--b\) (\d+)%, (#\w+)\)/g)].map(([, much, to]) => c => mixed(to.length < 7 ? to.replace(/\w/g, '$&$&') : to, c, much / 100)),
    lum = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4).reduce((s, v, i) => s + v * [.2126, .7152, .0722][i], 0),
    contrast = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  for (const { where, parts } of await pages) for (const { part, cls, ground, loud } of parts) if (/<b class="[^"]*\bloud\b/.test(part)) {
    const much = contrast((cls.includes('is-dark') ? night : day)(loud), ground);
    assert.ok(much >= 4.5, `${where}: ${much.toFixed(2)} on ${ground}`);
  }
});
test('no line ends behind the K of K-means', async () => {
  const found = (await pages).filter(p => p.html.includes('K-means'));
  assert.ok(found.length);
  for (const { where, parts } of found) for (const { part } of parts)
    for (const [, before] of part.replace(/<[^>]* (?:id|href|aria-label)="[^"]*"[^>]*>/g, '').matchAll(/(.{20})K-means/g)) assert.match(before, /<span class="whole">$/, where);
});
