// The parts of the stage that can be checked without a browser: the sky, the repo tree, the layout, the letters, the
// patterns, her paintings
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import cabin from '../content/cabin.mjs';
import figures from '../content/figures.mjs';
import { RAD } from '../site/js/draw.js';
import { stageSize } from '../site/js/draw.js';
import { STEPS, layout } from '../site/js/layout.js';
import { lettering, writable } from '../site/js/letters.js';
import { orbit } from '../site/js/orbit.js';
import { latest, tidy, treeOf } from '../site/js/repos.js';
import { ROOMS } from '../site/js/rooms.js';
import { scroller } from '../site/js/scroll.js';
import { bodies, house, sunAt } from '../site/js/sky.js';
import { sound } from '../site/js/sound.js';
import * as universe from '../site/js/universe.js';
import { LOOP, SCENES } from '../tools/parts.mjs';
import { pictureSize } from '../tools/pictures.mjs';

const near = (a, b, by, what) => assert.ok(
  Math.abs(((a - b) % 360 + 540) % 360 - 180) <= by,
  `${what}: ${a} should be ${b}`
);

test('the sky is the real one', () => {
  for (const [when, degrees] of [
    ['2026-03-20T14:46Z', 0], ['2026-06-21T08:24Z', 90], ['2026-09-23T00:05Z', 180], ['2026-12-21T20:50Z', 270]
  ])
    near(sunAt(Date.parse(when)) / RAD, degrees, .1, 'the Sun on ' + when);
  for (const [when, phase] of [
    ['2026-12-09T00:52Z', 0], ['2026-12-24T01:28Z', 180], ['2026-08-12T17:37Z', 0], ['2026-08-28T04:18Z', 180]
  ])
    near(bodies(Date.parse(when)).phase, phase, 1.5, 'the Moon on ' + when);
  const at = (name, when) => bodies(Date.parse(when)).find(b => b.name === name).lon / RAD;
  near(at('Jupiter', '2026-01-10T08:00Z') - at('Sun', '2026-01-10T08:00Z'), 180, 1.5, 'Jupiter opposite the Sun');
  near(at('Saturn', '2026-10-04T12:00Z') - at('Sun', '2026-10-04T12:00Z'), 180, 1.5, 'Saturn opposite the Sun');
  assert.equal(house(275 * RAD), 'Sagittarius');
  assert.equal(house(0), 'Pisces');
});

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
    next: 'Next'
  };
test('every repo finds its branch', () => {
  const list = tidy(
    [
      repo('ABC1234-Fall-26', { pushed_at: '2026-12-01T00:00:00Z', description: 'XY ABC1234 Long title | Fall 26' }),
      repo('ABC2345-Spring-26', { description: 'XY ABC2345 Long title | Spring 26' }),
      repo('tool', { topics: ['cli'] }),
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
  assert.equal(of('ABC1234-Fall-26').title, 'Short');
  assert.equal(of('ABC2345-Spring-26').title, 'Long title');
  assert.equal(of('tool').group, 'Tools');
  assert.equal(of('game').group, 'Pixel art');
  assert.equal(of('other').group, 'Projects');
  assert.equal(latest(list).last.name, 'ABC1234-Fall-26', 'this site pushes itself, so it does not count');
  const tree = treeOf(list, rules);
  assert.equal(tree.nodes.filter(n => n.repo).length, 6);
  assert.equal(tree.nodes[0].name, 'me');
  for (const n of tree.nodes.slice(1)) assert.ok(tree.nodes[n.parent].kids.includes(n.id));
  assert.ok(tree.nodes.at(-1).open);
});
test('a long tree folds its oldest terms', () => {
  const many = [];
  for (let y = 20; y < 30; y++)
    for (const s of ['Spring', 'Fall'])
      for (let i = 0; i < 5; i++)
        many.push(repo(
          `ABC${1000 + i}-${s}-${y}`,
          { pushed_at: `20${y}-0${s === 'Fall' ? 9 : 2}-0${i + 1}T00:00:00Z` }
        ));
  const tree = treeOf(tidy(many, rules), { ...rules, most: 26 });
  assert.ok(tree.rows <= 26, String(tree.rows));
  assert.equal(treeOf([], rules).rows, 1);
  // and with many branches that have no terms, each keeps its newest names. No repo is lost on the way
  for (let i = 0; i < 60; i++)
    many.push(repo('thing-' + i, { topics: i % 2 ? [['tools', 'games', 'music'][i % 3]] : [] }));
  const all = tidy(many, rules);
  for (const most of [26, 18, 15]) {
    const { rows, nodes } = treeOf(all, { ...rules, most });
    assert.ok(rows <= most, `${rows} rows for ${most}`);
    assert.equal(nodes.reduce((n, q) => n + (q.repo ? 1 : q.more || 0), 0), all.length);
  }
  assert.equal(latest([]).last, undefined);
});
test('the term that is going on stays when somebody pushes to an older one', () => {
  const { last, term, inTerm } = latest(tidy([
    repo('ABC1111-Fall-26', { pushed_at: '2026-10-01T00:00:00Z' }),
    repo('ABC2222-Fall-26', { pushed_at: '2026-10-02T00:00:00Z' }),
    repo('ABC3333-Spring-26', { pushed_at: '2026-11-01T00:00:00Z' })
  ], rules));
  assert.deepEqual([last.name, term, inTerm], ['ABC3333-Spring-26', 'Fall 26', 2]);
});

const high = Object.fromEntries(Object.entries(figures.scenes).map(([n, f]) => [n, f.size[1] / f.size[0]])),
  WINDOWS = [
    [1440, 900], [2560, 1080], [3840, 2160], [1024, 768], [844, 390], [667, 375], [390, 844], [320, 480],
    [820, 1180], [721, 600]
  ];
const laid = (W, H, order, more) => {
  const s = stageSize(W, H);
  return layout(s.w, s.h, {
    order,
    high,
    phone: s.phone,
    navH: 46,
    stops: order.map((_, i) => s.w * .56 + i * 60),
    ...more
  });
};
test('nothing in the layout is lost, in any window, on any page', () => {
  const sound = (o, where = '') => {
      for (const [k, v] of Object.entries(o))
        if (typeof v === 'number') assert.ok(Number.isFinite(v), `${where}.${k}`);
        else if (v && typeof v === 'object') sound(v, where + '.' + k);
    },
    one = s => s === 'sky' ? STEPS : 1;
  const pages = [
    [LOOP],
    [LOOP.filter(s => s !== 'writing')],
    ...Object.keys(SCENES).filter(s => s !== 'home').map(s => [[s]]),
    [['sky'], { dive: true }],
    [['home', 'ship', 'signal', 'now', 'sky'], { gallery: true }]
  ];
  for (const [W, H] of WINDOWS)
    for (const [order, more = {}] of pages) {
      const s = stageSize(W, H),
        L = laid(W, H, order, more),
        many = more.gallery ? order.length + 2 : order.reduce((n, s) => n + one(s), 0) + (more.dive ? 1 : 0);
      assert.equal(L.count, many, order.join());
      assert.ok(L.list.length === many + 1, 'one more, to travel to');
      sound(L.list);
      sound(L.her);
      sound(L.look);
      sound(L.mark);
      assert.ok(L.list.every(p => p.orbit && p.sign), order.join());
      for (const n of order) {
        assert.equal(L.list[L.first[n]].scene, n);
        assert.equal(L.list[L.last[n]].scene, n);
        const r = L.look[n];
        assert.ok(r.w >= s.w || n === 'cabin', `the room ${n} fills the window ${W}x${H}`);
      }
      assert.ok(s.h >= (s.phone ? 519 : 459) && L.mark.u > 0);
    }
});
test('at home the line goes round her, and leaves her face alone', () => {
  for (const [W, H] of WINDOWS) {
    const L = laid(W, H, LOOP),
      at = orbit(L.orbits.home),
      f = L.her.home,
      [x, y, wide] = figures.scenes.home.head,
      face = { x: f.x + x * f.w, y: f.y + y * f.w, r: wide * f.w / 2 };
    let left = 0, right = 0;
    for (let i = 0; i < 360; i++) {
      const p = at(i * RAD);
      assert.ok(p.slice(0, 2).every(Number.isFinite));
      if (p[0] < face.x - face.r) left++;
      if (p[0] > face.x + face.r) right++;
      if (p[2] > .05)
        assert.ok(Math.hypot(p[0] - face.x, p[1] - face.y) > face.r * .8, `the line crosses her face in ${W}x${H}`);
    }
    assert.ok(left > 20 && right > 60, 'it comes out on both sides');
  }
});

test('one swipe on a trackpad is one scene, and a wheel goes as far as it is turned', () => {
  globalThis.addEventListener ??= () => {};
  // deltas in pixels, one every so many milliseconds; then half a second of rest
  const goes = (deltas, every = 14) => {
    const on = {},
      s = scroller(
        { addEventListener(type, f) { on[type] = f; } },
        {
          count: () => 9,
          only: false,
          calm: () => false,
          ring: { under: () => false, radius: () => 1 },
          woken() {}
        }
      );
    let now = 1000;
    for (const deltaY of deltas) {
      on.wheel({ deltaX: 0, deltaY, deltaMode: 0, timeStamp: now += every, preventDefault() {} });
      s.step(every / 1000);
    }
    for (let i = 0; i < 200; i++) s.step(.016);
    return s.goal;
  };
  // how a trackpad goes on after the fingers have left it: up in a few steps, then slower and slower
  const swipe = (most, way = 1) => Array.from(
    { length: 90 },
    (_, i) => way * Math.round(i < 7 ? most * (i + 1) / 7 : most * Math.exp((7 - i) / 17))
  );
  assert.equal(goes(swipe(60)), 1, 'a small swipe');
  assert.equal(goes(swipe(260)), 1, 'a strong one');
  assert.equal(goes(swipe(260, -1)), -1, 'and back');
  assert.equal(goes([120]), 1, 'one notch of a wheel');
  assert.equal(goes(Array(16).fill(120), 40), 2, 'sixteen quick notches');
  assert.equal(goes(Array(30).fill(120), 40), 4, 'thirty');
});

test('the letters of the titles', () => {
  for (const t of [
    ...Object.values(SCENES), 'Astesia', 'Credits', 'Lost', 'C++ & more', 'Café 9/10', 'Don’t panic'
  ]) {
    assert.ok(writable(t), t);
    const { lines, w, h } = lettering(t, 92);
    assert.ok(lines.length && w > 0 && h >= 4, t);
    assert.ok(lines.flat(2).every(Number.isFinite), t);
  }
  for (const t of ['星极', '月面ツアー', 'α and ω', '!?', '']) assert.ok(!writable(t), t);
  assert.ok(lettering('Probability and statistics', 40).h > 4, 'a long title gets a second row');
});

test('patterns travel in links', () => {
  for (const name of sound.sets) {
    sound.load(name);
    const code = sound.code();
    sound.load('Techno');
    assert.ok(sound.open('#' + code));
    assert.equal(sound.code(), code);
    assert.doesNotMatch(code, /[?!.,:*_~]$/, 'a chat cuts such a sign off the end of a link');
  }
  assert.ok(sound.open('#100/x////'), 'a line may end early, and be empty');
  assert.equal(sound.on(0, 0) && !sound.on(0, 15) && !sound.on(4, 0), true);
  assert.equal(sound.open('#nonsense'), false);
  assert.equal(sound.open('#999/' + '.'.repeat(16)), false);
});

test('every picture is there, in two sizes, and says whose it is', () => {
  for (const f of [figures.artist, figures.profile, figures.licence, figures.terms]) assert.ok(f);
  assert.match(figures.licence, /BY-NC-SA/);
  for (const [scene, f] of Object.entries(figures.scenes)) {
    assert.ok(SCENES[scene], scene);
    for (const k of ['file', 'title', 'means', 'changed', 'work', 'head', 'strands'])
      assert.ok(f[k], `${f.file} has no ${k}`);
    const { width, height } = pictureSize(`site/img/${f.file}.avif`),
      small = pictureSize(`site/img/${f.file}-small.avif`);
    assert.deepEqual([width, height], f.size, f.file);
    assert.ok(Math.abs(small.height / small.width - height / width) < .01, f.file);
  }
  for (const [n, r] of Object.entries(ROOMS)) {
    assert.ok(SCENES[n], n);
    const { width, height } = pictureSize(`site/img/${r.file}.avif`),
      small = pictureSize(`site/img/${r.file}-small.avif`);
    assert.ok(width > 1600 && Math.abs(width / height - 1672 / 941) < .02, r.file);
    assert.ok(small.width < width && Math.abs(small.width / small.height - width / height) < .02, r.file);
  }
  const all = fs.readdirSync('site/img').reduce((n, f) => n + fs.statSync('site/img/' + f).size, 0);
  assert.ok(all < 4e6, `all pictures together: ${Math.round(all / 1e3)} kB`);
});
test('the things in the cabin', () => {
  assert.equal(new Set(cabin.map(t => t.name)).size, cabin.length);
  for (const t of cabin) {
    const [x, y] = t.at, [w, h] = t.size;
    assert.ok(x - w / 2 >= 0 && x + w / 2 <= 1 && y - h / 2 >= -.02 && y + h / 2 <= 1.02, t.name);
    assert.ok(t.say && t.to.length === 2 && /^(\/|https:)/.test(t.to[0]), t.name);
    if (t.does) assert.ok(['keys', 'tape', 'lamp'].includes(t.does), t.does);
  }
});

test('the seven steps of the universe', () => {
  const { STEPS: all, grown, reach, camera } = universe;
  assert.equal(all.length, STEPS);
  for (let i = 1; i < all.length; i++)
    assert.ok(all[i].ly > all[i - 1].ly * 10, 'every step goes at least ten times as far');
  assert.equal(new Set(all.map(s => s.id)).size, STEPS);
  all.forEach((s, i) => {
    assert.ok(Math.abs(reach(i) / s.ly - 1) < 1e-9, s.name);
    assert.ok(Math.abs(grown(i, i) - 1) < 1e-9);
    assert.ok(s.han && s.name);
  });
  const see = camera({ z: 3, cx: 500, cy: 400, r: 300, inc: 1, rot: 0 }), q = see([0, 0, 0]);
  assert.ok(q.slice(0, 2).every(Number.isFinite));
});
