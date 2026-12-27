// The parts of the stage that can be checked without a browser: the sky, the repo tree, the layout, the patterns
import assert from 'node:assert/strict';
import test from 'node:test';
import { RAD } from '../site/js/draw.js';
import { space } from '../site/js/band.js';
import { finish, layout, stageSize } from '../site/js/layout.js';
import { standing } from '../site/js/orrery.js';
import { latest, tidy, treeOf } from '../site/js/repos.js';
import { bodies, house, sunAt } from '../site/js/sky.js';
import { sound } from '../site/js/sound.js';

const near = (a, b, by, what) => assert.ok(Math.abs(((a - b) % 360 + 540) % 360 - 180) <= by, `${what}: ${a} should be ${b}`);

test('the sky is the real one', () => {
  for (const [when, degrees] of [['2026-03-20T14:46Z', 0], ['2026-06-21T08:24Z', 90], ['2026-09-23T00:05Z', 180], ['2026-12-21T20:50Z', 270]]) near(sunAt(Date.parse(when)) / RAD, degrees, .1, 'the Sun on ' + when);
  for (const [when, phase] of [['2026-12-09T00:52Z', 0], ['2026-12-24T01:28Z', 180], ['2026-08-12T17:37Z', 0], ['2026-08-28T04:18Z', 180]]) near(bodies(Date.parse(when)).phase, phase, 1.5, 'the Moon on ' + when);
  const at = (name, when) => bodies(Date.parse(when)).find(b => b.name === name).lon / RAD; near(at('Jupiter', '2026-01-10T08:00Z') - at('Sun', '2026-01-10T08:00Z'), 180, 1.5, 'Jupiter opposite the Sun'); near(at('Saturn', '2026-10-04T12:00Z') - at('Sun', '2026-10-04T12:00Z'), 180, 1.5, 'Saturn opposite the Sun');
  assert.equal(house(275 * RAD), 'Sagittarius'); assert.equal(house(0), 'Pisces');
});

const repo = (name, more) => ({ name, html_url: 'https://github.com/me/' + name, description: '', topics: [], pushed_at: '2026-01-01T00:00:00Z', stargazers_count: 0, fork: false, archived: false, private: false, ...more }), rules = { user: 'me', names: { 'ABC1234-Fall-26': 'Short' }, hide: ['secret'], groups: { cli: 'Tools' }, next: 'Next' };
test('every repo finds its branch', () => {
  const list = tidy([repo('ABC1234-Fall-26', { pushed_at: '2026-12-01T00:00:00Z', description: 'XY ABC1234 Long title | Fall 26' }), repo('ABC2345-Spring-26', { description: 'XY ABC2345 Long title | Spring 26' }), repo('tool', { topics: ['cli'] }), repo('game', { topics: ['pixel-art'] }), repo('other'), repo('me.github.io', { pushed_at: '2026-12-31T00:00:00Z' }), repo('me'), repo('fork', { fork: true }), repo('old', { archived: true }), repo('hush', { private: true }), repo('secret')], rules);
  const of = n => list.find(r => r.name === n); assert.deepEqual(list.map(r => r.name).sort(), ['ABC1234-Fall-26', 'ABC2345-Spring-26', 'game', 'me.github.io', 'other', 'tool']);
  assert.equal(of('ABC1234-Fall-26').title, 'Short'); assert.equal(of('ABC2345-Spring-26').title, 'Long title'); assert.equal(of('tool').group, 'Tools'); assert.equal(of('game').group, 'Pixel art'); assert.equal(of('other').group, 'Projects'); assert.equal(latest(list).last.name, 'ABC1234-Fall-26', 'this site pushes itself, so it does not count');
  const tree = treeOf(list, rules); assert.equal(tree.nodes.filter(n => n.repo).length, 6); assert.equal(tree.nodes[0].name, 'me'); for (const n of tree.nodes.slice(1)) assert.ok(tree.nodes[n.parent].kids.includes(n.id)); assert.ok(tree.nodes.at(-1).open);
});
test('a long tree folds its oldest terms', () => {
  const many = []; for (let y = 20; y < 30; y++) for (const s of ['Spring', 'Fall']) for (let i = 0; i < 5; i++) many.push(repo(`ABC${1000 + i}-${s}-${y}`, { pushed_at: `20${y}-0${s === 'Fall' ? 9 : 2}-0${i + 1}T00:00:00Z` })); const tree = treeOf(tidy(many, rules), { ...rules, most: 26 }); assert.ok(tree.rows <= 26, String(tree.rows)); assert.ok(tree.nodes.some(n => n.more === 5)); assert.ok(tree.nodes.some(n => n.name === 'ABC1000-Fall-29'));
  assert.equal(treeOf([], rules).rows, 1); assert.equal(latest([]).last, undefined);
});
const laid = (s, order, src) => finish(layout(s.w, s.h, { order, figure: { w: 1240, h: 1524, x: .47, y: .615, src }, phone: s.phone, nav: { offsetHeight: 38, offsetLeft: s.w - 500, querySelectorAll: () => order.map((_, i) => ({ offsetLeft: 40 + i * 60, offsetWidth: 50 })) } }));
test('the names of the planets keep clear of each other, for ten years', () => {
  const long = { Mercury: 26, Venus: 26, Earth: 26, Mars: 26, Jupiter: 26, Saturn: 26, Uranus: 39, Neptune: 39 }, meet = (a, b) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > 1 && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > 1;
  for (const [W, H, few] of [[1440, 900, 0], [1024, 768, .01], [390, 844, .02]]) { // where it is narrow, a corner may touch when two planets pass each other
    const s = stageSize(W, H), L = laid(s, ['home', 'repos', 'ship', 'signal', 'now', 'sky']), wide = Object.fromEntries(Object.entries(long).map(([n, w]) => [n, s.phone ? w : w + 5 + n.length * 7.6])), was = {}; let days = 0, bad = 0;
    for (let d = 0; d < 3650; d += 10) { const ms = Date.UTC(2026, 11, 27) + d * 864e5, b = { ...L.bandAt.sky, rot: L.bandAt.sky.rot + sunAt(ms) }, list = standing(space(b), ms, b.rot, wide, L, was); days++; for (const p of list) was[p.name] = p.seat; if (list.some(p => list.some(q => q !== p && (meet(p.box, q.box) || meet(p.box, [q.x - q.r * .8, q.y - q.r * .8, q.x + q.r * .8, q.y + q.r * .8]))))) bad++; }
    assert.ok(bad <= few * days, `${W}x${H}: ${bad} of ${days} days`);
  }
});
test('nothing in the layout is lost, in any window, with any scenes', () => {
  const all = ['home', 'repos', 'ship', 'writing', 'signal', 'now', 'sky'], sound = o => { for (const v of Object.values(o)) if (typeof v === 'number') assert.ok(Number.isFinite(v)); else if (v && typeof v === 'object') sound(v); };
  for (const [W, H] of [[1440, 900], [2560, 1080], [1024, 768], [844, 390], [667, 375], [390, 844], [320, 480], [820, 1180], [721, 600]]) for (const order of [all, all.filter(s => s !== 'writing')]) for (const src of [undefined, 'her.webp']) {
    const s = stageSize(W, H), L = laid(s, order, src);
    for (const list of [L.band, L.plate, L.sign, L.ship.stops]) { assert.equal(list.length, order.length + 1); sound(list); assert.ok(list.every(Boolean)); } assert.ok(s.h >= 519 && L.mark.u > 0);
  }
});
test('patterns travel in links', () => { for (const name of sound.sets) { sound.load(name); const code = sound.code(); sound.load('Techno'); assert.ok(sound.open('#' + code)); assert.equal(sound.code(), code); } assert.equal(sound.open('#nonsense'), false); assert.equal(sound.open('#999/' + '.'.repeat(16)), false); });
