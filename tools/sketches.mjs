/* A drawing for a chapter on the page of a repo. Every one shows the rule that the chapter talks about, and whatever looks like data in
   it is worked out here by that rule, while the site is built. Which chapter gets which is said in content/repos, under "drawn".
   The pen is in tools/pen.mjs. A sketch gives back:

     lay     'across': from one edge of the window to the other, mostly 1600 units wide, or 'aside': on one side, larger than half of the
             window, 1000 units wide, and what lies left of its 0 runs out of the window. mirrored() puts it on the right
     w, h    how large the sheet is, in units
     say     what one sees on it, for those who do not see it
     svg     the drawing itself      over: what is loud in it. It lies above everything else and is drawn last, from the left to the right
     words   its small words, see word() of the pen
     fades   'below' or 'aside': where a ground that would run on is lost in the haze
     text    if the words of the chapter stand on a sheet that goes across: { y, two: true } puts the heading beside the text, two: '5fr 8fr'
             in columns of these widths, { y, wide } both into the margin of the page, { x, y, wide } anywhere else. foot: how much of the
             sheet, from below, has to stay free of them. If they need more room, the sheet lies lower
     cut     [left, above]: how much of such a sheet a small window cuts off, because it was only left free for these words
     high    a sheet for one side that is much higher than the window: the words stay beside it while it passes
     tall    the same once more for a phone, on an upright sheet of its own: { w, h, svg, over, words }. put() takes parts of the first one */
import { light } from '../site/js/light.js';
import { digit } from '../site/js/type.js';
import { RAD, TAU, across, along, behind, bend, block, camera, chance, cross, dot, dots, drum, far, globe, hatch, hills, hoop, ink, ladder, many, mix, patch, plus, rings, shade, slant, stars, steps, ticks, truss, turned, unit, way, word, words } from './pen.mjs';

const { abs, acos, cos, exp, hypot, log, max, min, round, sin, sqrt } = Math;
// a part of a drawing, that is a group with a name, once more in another place, k times as large, or k times as broad and l times as high: for
// the upright sheet. moved() does the same with the places of the words. "uneven" are those that are squeezed: see the pen in repo.css
const named = (id, svg) => `<g id="${id}">${svg}</g>`, put = (id, x, y, k = 1, l = k) => `<use href="#${id}"${k === l ? '' : ' class="uneven"'} transform="translate(${x} ${y})${k === 1 && l === 1 ? '' : ` scale(${k} ${l})`}"/>`, moved = (x, y, k = 1, l = k) => p => [x + p[0] * k, y + p[1] * l];
// the same drawing the other way round: on every second page the one that runs out of the window does so on the right
const mirrored = s => {
  const turn = svg => svg && `<g transform="matrix(-1 0 0 1 ${s.w} 0)">${svg}</g>`, other = { left: 'right', right: 'left' };
  return { ...s, side: 'right', svg: turn(s.svg), over: turn(s.over), words: s.words?.replace(/class="([^"]*)" style="--x:(-?[\d.]+)/g, (_, cls, x) => `class="${cls.replace(/\b(left|right)\b/g, w => other[w])}" style="--x:${round((s.w - x) * 10) / 10}`) };
};

// ---------- Cloud Computing
/* Ten machines on one clock. Nine are done after a second, one needs a hundred, and a second copy of its task is done after two. Along the
   front lies a ruler with a hundred seconds in black and white */
function straggler() {
  const see = camera({ eye: [8.57, -15.34, 7.56], at: [19.62, 1.34, 7.51], long: 466.7, mid: [1094.6, 350] }), pitch = 1.4, wide = 1.3, high = 8, Y = j => j * pitch, late = 6, copy = 3, c = chance(5);
  const floor = (x, y) => see([x, y, 0]), lane = j => Y(j) + wide / 2, back = Y(9) + wide;
  let racks = '';
  for (let j = 9; j >= 0; j--) {
    const y = Y(j), door = (u, v) => see([0, y + u * wide, v * high]), dark = j === late, white = dark ? ' snow' : '';
    // the door: a frame, and in it forty-two units, one above the other. Most of them have eight bays and a lamp, some are closed
    const at = steps(.03, .97, 42), closed = new Set(many(6, () => Math.floor(c() * 41))), open = many(42, k => k).filter(k => !closed.has(k)), near = j < 6;
    racks += ink(dark ? 'dark' : 'lit', patch(door, 0, 1, 0, 1)) + ink(dark ? 'shade' : 'dark', [...closed].map(k => patch(door, .08, .92, at[k], at[k + 1])).join(''))
      + ink('hair' + white, at.map(v => along(door, v, .08, .92)).join('') + (near ? open.map(k => ticks((u, v) => door(u, v), steps(.15, .69, k % 3 ? 6 : 12 - j), at[k] + .004, at[k + 1] - .004)).join('') : ''))
      + ink('fine' + white, [.08, .75, .92].map(u => across(door, u, .03, .97)).join('')) + `<g style="--pen:${[2.2, 2, 1.8, 1.6, 1.5, 1.4, 1.5, 1.2, 1, 1][j]}">${ink(dark ? 'fine loud' : 'fine', dots(open.map(k => door(.835, (at[k] + at[k + 1]) / 2))))}</g>`
      + ink('line', patch(door, 0, 1, 0, 1));
  }
  // the side of the first one, with two plates screwed to it, and above all of them the trays for the cables
  const wall = (u, v) => see([-4.4 * u, 0, v * high]), tray = (u, v) => see([-.55 - v * .5, u * back, 8.55]);
  const side = ink('tone', patch(wall, 0, 1, 0, 1)) + ink('hair', [[.03, .49], [.51, .97]].map(([a, b]) => patch(wall, .05, .97, a, b) + ticks(wall, steps(0, 1, 30).map(t => .055 + t ** 1.6 * .42), a, b)).join('')) + ink('snow fine', across(wall, .03, .02, .98)) + ink('edge', across(wall, 0, 0, 1) + along(wall, 1, 0, 1) + along(wall, 0, 0, 1)),
    trays = ink('fine', along(tray, 0, -.12, 1) + along(tray, 1, -.12, 1)) + ink('hair', ticks(tray, steps(-.12, 1, 64), 0, 1)) + ink('hair', many(10, j => [.3, .4, .5, .62, .7].map(q => { const [x0, y0] = see([-.8, Y(j) + q * wide - .5, 8.55]), [x1, y1] = see([-.3, Y(j) + q * wide, high]); return `M${x0.toFixed(1)} ${y0.toFixed(1)}Q${x1.toFixed(1)} ${y0.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }).join('')).join(''));
  // on that side stands the number of the course, as on a container: from below upwards, in the digits of the signature
  const k0 = .205, number = [[4, 0], [1, 3.3], [6, 9.9], [0, 16.5]].map(([d, x]) => digit(d, .9).split('Z').filter(Boolean).map(p => way(p.slice(1).split('L').map(q => q.split(' ').map(Number)).map(([a, b]) => wall((.34 + (4 - b) * k0) / 4.4, .2 + (x + a) * k0 / high)), true)).join('')).join('');
  // the rest of the hall: rows and rows of them, away into the haze
  const others = (from, to) => many(to - from, i => to - 1 - i).map(i => { const x = 18 + i * 8.5, y0 = back + 3.4, b = block(see, [x, y0, 0], [x + 2.6, y0 + 8 * pitch, high], true), front = (u, v) => see([x + u * 2.6, y0, v * high]), left = (u, v) => see([x, y0 + u * 8 * pitch, v * high]); return far(.5 - i * .036, ink('tone fine', way(b.front, true)) + ink('lit fine', way(b.side, true)) + ink('hair', ticks(front, steps(.1, .9, 7), .03, .97) + ticks(left, steps(0, 1, 8), 0, 1) + many(i < 4 ? 20 : 9, k => along(left, (k + 1) / (i < 4 ? 21 : 10), 0, 1)).join(''))); }).join('');
  // the clock on the floor
  const ruler = (u, v) => floor(u, -1.75 - v * .32), tens = steps(0, 100, 10), run = (j, a, b) => way([floor(a, lane(j)), floor(b, lane(j))]), first = [0, 1].map(k => ladder((u, v) => ruler(u, v + k), steps(k, 40 + k, 40), 0, 1, { edge: 'fine' })).join(''), then = [0, 1].map(k => ladder((u, v) => ruler(u, v + k), steps(40 + k, 104 + k, 64), 0, 1, { edge: 'hair' })).join('');
  const ends = many(10, j => [...floor(1, lane(j)), 12.5 - j * .6]).filter((_, j) => j !== late), at2 = floor(2, lane(copy)), end = floor(100, lane(late)), last = floor(1, lane(9));
  // every machine has a track of its own, all as long as the clock. Nine of them stay empty after the first second
  const rail = (j, d, a, b) => way([floor(a, lane(j) + d), floor(b, lane(j) + d)]), tracks = (a, b) => many(10, j => j === late ? '' : rail(j, -.16, a, b) + rail(j, .16, a, b)).join(''), sleepers = many(10, j => j === late ? '' : ticks((x, y) => floor(x, lane(j) + y), steps(1.5, 13, 23), -.3, .3)).join('');
  const shadow = hatch([floor(.02, 0), ...many(10, j => [floor(.85, Y(j) + .1), floor(.85, Y(j) + wide - .1)]).flat(), floor(.02, back)], 3.4, 4), numbers = [10, 20, 30, 40, 50].map(n => { const [x, y] = ruler(n, 3.6); return word([x + 8, y + 9], String(n), 'left soft fine'); });
  const lead = ([x, y], bend, y1) => way([[x, y - 13], [bend, y1], [688, y1]]);
  const slim = moved(0, -190, .5, 1);
  return { lay: 'across', text: { y: 84, two: true, foot: 665 }, cut: [0, 240], w: 1600, h: 940, say: 'Ten machines on one clock. Nine of them are done after one second, one goes on for a hundred. A copy of its task, begun elsewhere after the first second, is done after two.',
    svg: named('hall', others(3, 11) + far(.55, ink('hair mist', tracks(24, 104))) + far(.8, ink('hair mist', tracks(9, 24) + sleepers)) + ink('hair mist', tracks(1, 9)) + ink('hair mist', many(9, i => across(floor, (i + 2) * 10, -1.6, back)).join('') + many(9, i => across(floor, i + 1, -1.6, back)).join('')) + ink('hair', shadow) + far(.62, then) + first + ink('fine', ticks(ruler, tens, 2, u => u % 50 ? 3.2 : 4.4)) + ink('hair', ticks(ruler, steps(0, 40, 40), 2, u => u % 5 ? 2.5 : 2.9))
      + trays + side + ink('lit', number) + racks + ink('line', many(10, j => j === late ? '' : run(j, 0, 1)).join('')) + ink('dark', stars(ends)) + ink('line', run(copy, 1, 2))) + ink('hair', lead(last, 664, 338) + lead(at2, 654, 446)) + others(0, 3),
    over: named('late', ink('loud edge', run(late, 0, 100)) + ink('loud hair', ticks((x, y) => floor(x, lane(late) + y), steps(1, 60, 59), -.3, .3))) + light(...at2, 52, 'steel') + light(...end, 64, 'steel'),
    words: words([word([698, 326], '1 s', 'left strong', 'nine of ten are done'), word([698, 434], '2 s', 'left strong', 'a second copy'), word([1540, 297], '100 s', 'right strong loud', 'the tenth itself'), ...numbers]),
    // on a phone the words stand where the three nearest rows would be
    tall: { w: 800, h: 760, svg: put('hall', 0, -190, .5, 1) + ink('hair', way([slim(last), [350, 44], [366, 44]]) + way([slim(at2), [326, 136], [366, 136]])), over: put('late', 0, -190, .5, 1) + light(...slim(at2), 44, 'steel') + light(...slim(end), 54, 'steel'), words: words([word([378, 40], '1 s', 'left strong', 'nine of ten'), word([378, 132], '2 s', 'left strong', 'a copy'), word([770, 84], '100 s', 'right strong loud', 'the tenth itself')]) } };
}

/* What Spark remembers, as an optical bench: four versions of the same data stand one behind the other on a rail, the file far away,
   the newest in front. Every piece is made from the piece of its own number, or from two, in the version behind it. The newest is kept in
   memory, which is hatched. One piece of it is gone, and the red threads lead back to all that is needed to make it again: one piece, then
   two, then four of the file, which are hatched in red */
function recipe() {
  const eye = [-3.81, -3.27, 2.39], see = camera({ eye, at: [14.44, 3.74, -1.86], long: 1540, mid: [702, 376] }), Z = 1.2, X = [8, 5.33, 2.67, 0], count = [48, 24, 12, 12], turn = [42, 28, 14, 0], air = [.5, .66, .84, 1], lost = 2, hub = .27, inner = .9, deep = .085;
  // a place on version k: a is a turn from the top with the clock, r how far from its middle, x how far behind its face
  const spot = (k, a, r, x = 0) => [X[k] + x, -r * sin((a + turn[k]) * RAD), Z + r * cos((a + turn[k]) * RAD)], face = (k, x = 0) => (a, r) => see(spot(k, a, r, x)), step = k => 360 / count[k], round = (k, r, x) => way(steps(0, 360, 72).map(a => face(k, x)(a, r)), true);
  const from = k => i => count[k - 1] === count[k] ? [i] : [2 * i, 2 * i + 1], need = [[], [], [], [lost]];
  for (let k = 3; k; k--) need[k - 1] = need[k].flatMap(from(k));
  // n threads from a piece to each of those it is made from, spread over both
  const threads = (k, i, n) => from(k)(i).map((j, m, all) => many(n, t => way([see(spot(k, (i + (m + (t + .5) / n) / all.length) * step(k), .95, deep)), see(spot(k - 1, (j + (t + .5) / n) * step(k - 1), .95))])).join('')).join('');
  const disc = k => {
    const at = face(k), n = count[k], s = step(k), near = k === 3, kept = many(n, i => i).filter(i => !near || i !== lost), hair = near ? 26 : 0, holder = block(see, [X[k] - .2, -.2, 0], [X[k] + .3, .2, .15]);
    const foot = ink('lit fine', way(holder.top, true)) + ink('shade fine', way(holder.front, true)) + ink('tone fine', way(block(see, [X[k] - .2, -.2, 0], [X[k] + .3, .2, .15], true).side, true)) + ink('hair', hatch(holder.front, near ? 5 : 3, 60));
    return foot + ink('shade line', round(k, 1, deep)) + ink('tone', patch((a, x) => at(a, 1).map((v, i) => v + (face(k, deep)(a, 1)[i] - v) * x), 0, 360, 0, 1, 90)) + ink('fine', round(k, 1, deep * .5))
      + (near ? ink('body line', patch(face(k, deep), lost * s, (lost + 1) * s, hub, inner, 8)) + ink('shade fine', patch((r, x) => see(spot(k, lost * s, r, x * deep)), hub, inner, 0, 1) + patch((a, x) => see(spot(k, a, hub, x * deep)), lost * s, (lost + 1) * s, 0, 1, 6)) : '')
      + ink(near ? 'lit' : 'tone', kept.map(i => patch(at, i * s, (i + 1) * s, hub, inner, 8)).join(''))
      + (near ? ink('hair', kept.map(i => shade(at, steps(i * s + 1, (i + 1) * s - 1, hair), inner, hub + .1, { loose: .74, seed: 7 + i })).join('')) : ink('hair mist', [.4, .52, .64, .77].map(r => round(k, r)).join('')))
      + ladder(at, steps(0, 360, near ? 96 : 72), inner + .025, 1, { n: 2, edge: near ? 'line' : 'fine' }) + ink('fine', round(k, inner)) + ink('hair', ticks(at, steps(0, 360, near ? 240 : 144), inner, u => u % s ? inner - .018 : inner - .05))
      + ink(near ? 'line' : 'fine', kept.concat(near ? lost + 1 : []).map(i => across(at, i * s, hub, inner)).join('')) + ink('lit line', round(k, hub)) + (near ? ink('edge', round(k, 1)) : ink('hair', round(k, hub * .84)));
  };
  const top = (u, v) => see([u, v, 0]), rail = ink('lit fine', patch(top, -2.2, 12.4, -.15, .15, 12)) + ink('shade fine', patch((u, z) => see([u, -.15, z]), -2.2, 12.4, -.1, 0, 12)) + ink('hair', ticks(top, steps(-2, 11, 260), -.15, u => abs(u * 2 - Math.round(u * 2)) < .01 ? .02 : -.07));
  // the red ones begin in the gap, one for each piece that is needed. What the newest version hides of the first one is left out
  const node = (k, i, x = 0) => spot(k, (i + .5) * step(k), .95, x), gap = spot(3, (lost + .5) * step(3), .66, deep), hidden = p => [0, deep].some(x => { const t = (x - eye[0]) / (p[0] - eye[0]), [y, z] = [1, 2].map(i => eye[i] + (p[i] - eye[i]) * t), r = hypot(y, z - Z), a = (Math.atan2(-y, z - Z) / RAD + 360) % 360 / step(3); return t < 1 && r < 1 && !(r > hub && r < inner && a > lost && a < lost + 1); });
  const seen = (p, q) => { const all = steps(0, 1, 160).map(t => p.map((v, i) => mix(v, q[i], t))), out = [[]]; for (const x of all) hidden(x) ? out.at(-1).length && out.push([]) : out.at(-1).push(see(x)); return out.filter(l => l.length > 1).map(l => way([l[0], l.at(-1)])).join(''); };
  const red = seen(gap, node(2, lost)) + [2, 1].map(k => need[k].map(i => from(k)(i).map(j => way([see(node(k, i, deep)), see(node(k - 1, j))])).join('')).join('')).join(''), pieces = [2, 1, 0].flatMap(k => need[k].map(i => see(node(k, i)))), again = need[0].map(i => shade(face(0), steps(i * step(0) + 1, (i + 1) * step(0) - 1, 5), inner, hub, { loose: .3, seed: i })).join('');
  return { lay: 'aside', fades: 'below', w: 1000, h: 960, say: 'Four versions of the same data as discs on a rail. A piece is missing in the newest one, and threads lead from it to one piece of the version before, to two of the one before that, and to four of the 48 pieces of the file.',
    svg: far(.6, rail) + [0, 1, 2, 3].map(k => far(air[k], disc(k)) + (k ? '' : ink('fine loud', again)) + (k < 3 ? far(air[k + 1], ink('hair', many(count[k + 1], i => need[k + 1].includes(i) ? '' : threads(k + 1, i, [0, 2, 3, 5][k + 1])).join(''))) : '')).join('')
      + ink('fine', patch(face(3), lost * step(3) + 3, (lost + 1) * step(3) - 3, hub + .06, inner - .05, 8), 'stroke-dasharray="5 6"'),
    over: ink('loud line', red) + ink('ball loud', dots(pieces), 'stroke-width="7"') + light(...see(gap), 58, 'steel'),
    words: words([word(see([0, 0, Z + .035]), '11', 'strong clear'), word(see([0, 0, Z - .055]), 'in memory', 'soft fine faint clear'), word(see(spot(3, (lost + .5) * step(3), .43)), 'lost', 'loud fine'), word(plus(see([X[0], 0, Z + 1]), [1, [0, -14]]), 'the file', 'soft up'), word([980, 420], '4 of 48', 'right strong loud', 'pieces are<br>read again')]) };
}

// ---------- Operating Systems
/* Two threads and one number, as a bridge. The number runs along the deck. One thread hops from pier to pier: it reads, adds one, writes,
   and every hop makes the number larger by one. The other one has read the 0 at the far end, and now comes down in front and writes 1 */
function milk() {
  const see = camera({ eye: [26.26, -12.28, 1.97], at: [15.76, 4.74, 1.97], long: 1115, mid: [860.9, 560] }), N = 24, last = N + 1, wide = 1.1, mid = last / 2, high = 9.7, foot = -1.9, air = x => min(1, .34 + max(0, x) / 30), c = chance(12);
  const front = (x, z) => see([x, 0, z]), hop = (i, y) => (t, r) => see([i + .5 - cos(t * Math.PI) * r, y, sin(t * Math.PI) * r * 1.06]), leap = y => (t, r) => see([mid - cos(t * Math.PI) * (mid - r), y, sin(t * Math.PI) * (high - r)]);
  // the piers stand in dark water: their light side is ruled, and every one has a few short waves round its foot
  const piers = many(last + 6, i => i - 3).map(i => {
    const at = (u, v) => see([i - .1 + .2 * u, 0, -.4 + v * (foot + .4)]), side = (y, v) => see([i - .1, y, -.4 + v * (foot + .4)]), cap = block(see, [i - .15, -.04, -.5], [i + .15, wide, -.38], true), near = i > 12;
    const waves = many(near ? 14 : 8, () => { const y = -1.5 + c() * 4.2, x = i + (c() - .5) * .9, l = .12 + c() * .5; return way([see([x - l, y, foot]), see([x + l, y, foot])]); }).join('');
    return far(air(i), ink('hair mist', waves) + ink('body', patch(side, 0, wide, 0, 1)) + ink('hair mist', shade(side, steps(.06, .94, near ? 13 : 7), 0, 1, { loose: .4, seed: i + 9 })) + ink('body', patch(at, 0, 1, 0, 1)) + ink('hair', shade(at, steps(.12, .88, near ? 7 : 4), 0, 1, { loose: .6, seed: i + 40 })) + ink('fine', across(at, 0, 0, 1) + across(at, 1, 0, 1)) + ink('hair', across(side, wide, 0, 1)) + ink('tone hair', way(cap.side, true)) + ink('body fine', way(cap.front, true)));
  });
  const hops = (y, much) => many(last + 5, i => i - 3).map(i => {
    const at = hop(i, y), n = i < 10 ? 12 : 24, k = i < 6 ? 5 : i < 14 ? 7 : 11, rods = many(k, j => .4 - .8 * (j + .5) / k).map(x => way([[x, 0], [x, Math.sqrt(.16 - x * x) * 1.06]].map(([a, z]) => see([i + .5 + a, y, z])))).join('');
    return far(air(i) * much, ink('hair', rods) + ladder(at, steps(0, 1, n), .4, .49, { edge: 'hair' }));
  }).join('');
  // the deck: the number on a band as on a measuring tape, and under it in black and white what one hop is made of: read, add, write
  const deck = (u, v) => see([u, 0, -v]), top = (u, v) => see([u, v * wide, 0]), part = (a, b, much) => far(much, ink('dark', patch(deck, a, b, 0, .27)) + ladder(deck, steps(a, b, (b - a) * 3), .27, .4, { edge: 'hair' }) + ink('hair night', ticks(deck, steps(a, b, (b - a) * 3), 0, u => abs(u - Math.round(u)) < .01 ? .08 : .05)));
  const rib = (y, n) => { const at = leap(y); return [along(at, 0, 0, 1, 90) + along(at, .55, 0, 1, 90), way(many(n + 1, i => at(i / n, i % 2 ? .55 : 0)))]; }, one = leap(0), two = leap(wide * 1.6), braces = many(46, i => (i + .5) / 46).map(t => way([one(t, .55), two(t + .011, .55)]) + way([one(t, 0), two(t + .011, 0)])).join('');
  // where it says what each of the two ends is. slim: the same place on the upright sheet, where the bridge is pushed together
  const zero = [front(0, 0)[0] + 24, front(0, foot)[1] + 64], slim = moved(0, 0, .6, 1);
  return { lay: 'across', text: { x: 474, y: 192, wide: 680, foot: 248 }, fades: 'below', w: 1600, h: 880, say: `A number on a bridge. One thread takes it from pier to pier, ${N} times, and adds one each time. The other has read 0 at the very beginning, comes down after them all and writes 1.`,
    svg: named('bridge', far(.42, ink('hair', rib(wide * 1.6, 90).join('') + braces)) + piers.join('') + far(.8, ink('tone hair', patch(top, -3, last + 3, 0, 1)) + ink('hair mist', ticks(top, steps(-3, last + 3, (last + 6) * 4), 0, 1))) + hops(wide, .55)
      + many(last + 6, i => part(i - 3, i - 2, min(1, .46 + (i - 3) / 34))).join('') + hops(0, 1) + ink('hair', way([front(0, -.4), [zero[0] - 8, zero[1] + 10]]))) + ink('hair', way([[1494, 584], [1442, 654], front(last + .2, .72)])),
    over: named('leap', ink('loud line', rib(0, 130)[0]) + ink('loud hair', rib(0, 130)[1]) + ink('glow', patch(deck, last - .5, last + .5, 0, .27) + patch(deck, -.6, .6, 0, .4))) + light(...front(last, .66), 72),
    words: words([...many(12, i => N - i).map(i => word(front(i, -.165), String(i), i % 4 ? 'on large' : 'on fine')), word(front(last, -.165), '1', 'on dark fine'), word([1536, 566], '1 was written last', 'right soft'), word(zero, '0 was read first', 'left soft down')]),
    tall: { w: 960, h: 880, fades: 'below', svg: put('bridge', 0, 0, .6, 1), over: put('leap', 0, 0, .6, 1) + ink('hair', way([slim(front(last, -.4)), [900, 862]])) + light(...slim(front(last, .66)), 60), words: words([word(slim(front(N, -.165)), String(N), 'on'), word(slim(front(last, -.165)), '1', 'on dark'), word([930, 872], '1 was written last', 'right soft down'), word(slim(zero), '0 was read first', 'left soft down')]) } };
}

/* Three tasks as three wires that run across Mars to the lander, the urgent one on top. A tube is a task at work. The humble one takes the
   lock (the ring), the urgent one waits for it (the spring), and one of middling importance works on and on. So nothing moves until the
   watchdog, the next mast, starts everything again. What happens between two masts is worked out as the lander does it: whoever has the
   highest rank and need not wait works, one tick after the other */
function lander() {
  const eye = [-4.16, -2.88, 1.08], HY = 536, VX = 737.7, long = 1172, see = camera({ eye, at: [15.57, .41, 1.08], long, mid: [VX, HY] }), P = 5, W = 24, tick = P / W, Z = [.85, 1.72, 2.6];
  // rank 0 humble, 1 middling, 2 urgent. The lock is taken after two ticks of humble work and would be given back after seven
  const done = [0, 0, 0], work = [], since = [0, 6, 4], waits = [];
  for (let t = 0; t < W; t++) {
    const held = done[0] >= 2 && done[0] < 7, stuck = done[2] >= 1 && held, who = t >= since[2] && !stuck ? 2 : t >= since[1] ? 1 : 0;
    if (t >= since[2] && stuck) waits.push(t);
    done[who]++;
    work.at(-1)?.who === who ? work.at(-1).to++ : work.push({ who, from: t, to: t + 1 });
  }
  const X = (k, t) => k * P + t * tick, air = k => [1, 1, .86, .74][k + 1], near = -2.2;
  // the ground, line behind line from the horizon to our feet: each of them hides what is behind it. On the horizon stand the two small
  // hills that Pathfinder saw, and the lander, at L, on a low rise. spot: the place on the ground that is D away from us and lies at X on the sheet
  const F = [.9864, .1645], land = hills(5), spot = (x, D) => { const l = (x - VX) * D / long; return [eye[0] + F[0] * D + F[1] * l, eye[1] + F[1] * D - F[0] * l]; }, L = spot(838, 13.9);
  const ground = (x, y, D, X) => (land(x * .4 + 9, y * .4) - .5) * min(.3, D * .02) + (land(x * 1.3, y * 1.3 + 7) - .5) * .05 + .42 * Math.exp(-((x - L[0]) ** 2 + (y - L[1]) ** 2) / 1.7) + max(0, D - 24) * .02 * land(x * .05, y * .07 + 3) + (D > 60 ? D * (.034 * Math.exp(-(((X - 822) / 34) ** 2)) + .027 * Math.exp(-(((X - 948) / 30) ** 2))) : 0);
  const rows = many(50, i => HY + 3 + 336 * (i / 49) ** 1.7).map(y => {
    const D = long * eye[2] / (y - HY), line = steps(-20, 1020, 70).map(x => { const p = spot(x, D); return see([...p, ground(...p, D, x)]); });
    return far(min(1, .3 + 4.6 / D), ink('body', way([...line, [1020, y + 40], [-20, y + 40]], true)) + ink('hair', way(line)));
  }).join('');
  const c = chance(31), stones = many(90, () => [c() * 1000, 4.2 + c() ** 1.6 * 26, .025 + c() ** 3 * .13]).sort((a, b) => b[1] - a[1]).map(([x, D, r]) => {
    const [px, py] = spot(x, D), z = ground(px, py, D, x), s = long / D * r, [X0, Y0] = see([px, py, z]), top = many(7, i => { const a = Math.PI * (1 - i / 6), k = .72 + c() * .4; return [X0 + cos(a) * s * k * 1.25, Y0 - sin(a) * s * k]; });
    return s < 1.2 ? '' : far(min(1, .3 + 5 / D), ink('body', way(top, true)) + ink('hair', way(top) + many(Math.floor(s / 2.4), i => { const x1 = X0 + s * (.1 + i * .9 / (s / 2.4)); return way([[x1, Y0 - s * .08], [x1 + s * .1, Y0 - s * (.6 - .4 * i / (s / 2.4))]]); }).join('') + way([[X0 - s * .9, Y0 + 1], [X0 + s * 2.1, Y0 + 1]])));
  }).join('');
  const wire = (k, z, i) => k > 1 ? way(steps(0, 1, 12).map(t => { const [x, y, top] = plug[i]; return see([mix(2 * P, x, t), mix(0, y, t), mix(z, top, t) - .5 * t * (1 - t)]); })) : way([see([max(near, k * P), 0, z]), see([k * P + (i ? P : 6 * tick), 0, z])]);
  const span = k => far(air(k), ink('fine', Z.map((z, i) => wire(k, z, i)).join('')) + ink('fine', way([see([X(k, 6), 0, Z[0]]), see([X(k, W), 0, Z[0]])]), 'stroke-dasharray="4 7"') + work.map(({ who, from, to }) => {
    if (X(k, to) < near) return '';
    const x0 = max(near, X(k, from)), d = drum(see, [x0, 0, Z[who]], [X(k, to), 0, Z[who]], .075), n = Math.round((X(k, to) - x0) / tick), hole = [...see([x0, 0, Z[who]]), see.size([x0, 0, Z[who]]) * .035];
    return ink('tone', patch(d.at, 0, 1, 0, 1, 1, 9)) + ink('hair', many(n * 2 + 1, i => across(d.at, i / n / 2, i % 2 ? .6 : 0, 1, 9)).join('') + [.14, .2, .27, .35].map(v => along(d.at, v, 0, 1)).join('')) + ink('fine', along(d.at, 0, 0, 1) + along(d.at, 1, 0, 1)) + ink('body fine', way(d.end(0), true)) + ink('fine', rings([hole]));
  }).join(''));
  // the mast: four legs that lean together, braced on the two sides that we see, with an insulator for each wire
  const mast = k => {
    const x = k * P, w = z => .17 - z * .042, leg = (i, j) => way([0, 2.85].map(z => see([x + i * w(z), j * w(z), z]))), Zs = steps(0, 2.85, 15), zig = f => way(Zs.map((z, i) => see(f(i % 2 ? 1 : -1, z)))) + Zs.map(z => way([see(f(-1, z)), see(f(1, z))])).join('');
    const side = (i, j) => ink('body', way([[0, i[0], j[0]], [2.85, i[0], j[0]], [2.85, i[1], j[1]], [0, i[1], j[1]]].map(([z, a, b]) => see([x + a * w(z), b * w(z), z])), true));
    return far(air(k), side([-1, -1], [-1, 1]) + side([-1, 1], [-1, -1]) + ink('hair', zig((j, z) => [x - w(z), j * w(z), z]) + zig((i, z) => [x + i * w(z), -w(z), z])) + ink(k ? 'fine' : 'line', leg(-1, -1) + leg(-1, 1) + leg(1, -1))
      + Z.map(z => [[.02, .055], [-.09, .11], [-.16, .055]].map(([a, r]) => { const d = drum(see, [x + a - .08, 0, z], [x + a, 0, z], r); return ink('tone fine', patch(d.at, 0, 1, 0, 1, 1, 10)) + ink('body fine', way(d.end(0), true)); }).join('')).join(''));
  };
  // the lander: three petals that have opened round its middle, one towards us, with cells for the Sun on them. Its place to us and to the right
  const low = ground(...L, 14, 0), on = (d, r, z) => [L[0] - F[0] * d + F[1] * r, L[1] - F[1] * d - F[0] * r, low + z], put = (...p) => see(on(...p)), turn = (a, d, r) => [d * cos(a) - r * sin(a), d * sin(a) + r * cos(a)];
  const petal = (a, up) => {
    const at = (u, v) => put(...turn(a, .4 + 1.3 * v, (u - .5) * 1.42 * (1 - v)), .16 + up * v), rim = [...steps(0, 1, 9).map(v => [0, v]), ...steps(1, 0, 9).slice(1).map(v => [1, v])], cuts = (n, f) => many(n - 1, i => f((i + 1) / n)).join('');
    // the empty airbags look out from under it, in folds
    const bag = rim.map(([u, v], i) => { const wide = .16 + c() * .2, r = (u - .5) * 1.42 * (1 - v), out = [.4 + 1.3 * v + (v > .8 ? wide : wide * .4), r + (v > .95 ? 0 : (u - .5) * 2 * wide)]; return put(...turn(a, ...out), -.12 + up * v * .5 + i % 2 * .07); }), top = rim.map(p => at(...p));
    return ink('body fine', way([...top, ...bag.reverse()], true)) + ink('hair', bag.reverse().map((p, i) => way([p, top[i].map((v, j) => mix(p[j], v, .4 + i % 3 * .25))])).join('')) + ink('dark fine', way([at(0, 0), at(.5, 1), at(1, 0)], true))
      + ink('hair night', cuts(9, v => way([at(0, v), at(1, v)])) + cuts(10, q => { const v = min(2 * q, 2 - 2 * q); return way([at(q, 0), at((q - .5) / max(.02, 1 - v) + .5, v * .98)]); }));
  };
  const chest = (w, h, z) => { const [a, b, e, f] = [[w, -w], [w, w], [-w, w], [-w, -w]].map(([x, y]) => turn(.5, x, y)), side = (p, q) => way([put(...p, z), put(...q, z), put(...q, z + h), put(...p, z + h)], true), face = [f, a].map(p => put(...p, z)); return ink('tone fine', side(f, a)) + ink('hair', hatch([...face, put(...a, z + h), put(...f, z + h)], 2.6, 90)) + ink('body fine', side(a, b)) + ink('lit fine', way([a, b, e, f].map(p => put(...p, z + h)), true)); };
  // on it a mast with the camera, a rod, and a dish that looks up. The small rover stands beside it already
  const dish = many(28, i => { const a = i / 28 * TAU; return put(-.1 + cos(a) * .12, .62 + cos(a) * .2, 1.02 + sin(a) * .24); }), plug = [on(0, 0, 1.66), on(.1, -.36, 1.2), on(0, -.3, .4)];
  const [rd, rr] = [2, -2.35], wheels = many(3, i => way(many(18, j => put(rd + .12, rr - .26 + i * .26 + cos(j / 18 * TAU) * .085, -.31 + sin(j / 18 * TAU) * .085)), true)).join(''), rover = ink('body fine', wheels) + ink('lit fine', way([put(rd + .16, rr - .34, -.2), put(rd + .16, rr + .34, -.2), put(rd - .3, rr + .34, -.13), put(rd - .3, rr - .34, -.13)], true)) + ink('fine', way([put(rd, rr + .28, -.16), put(rd, rr + .28, .2)]));
  const craft = petal(2.1, .52) + petal(-2.1, .52) + chest(.3, .34, .16) + truss(see, on(0, 0, .5), on(0, 0, 1.72), .16, .16, 9) + chest(.11, .17, 1.72)
    + ink('fine', way([on(.1, -.36, .5), on(.1, -.36, 1.24)].map(see)) + way([on(0, .45, .5), on(-.1, .6, 1)].map(see))) + ink('body fine', way(dish, true)) + ink('hair', hatch(dish, 3, 20)) + petal(0, -.52) + rover;
  // where the humble one takes the lock, the thread of whoever waits for it, and the waiting
  const lock = k => [.17, .135].map(r => way(many(49, i => { const a = i / 48 * TAU; return see([X(k, 2), cos(a) * r, Z[0] + sin(a) * r]); }))).join(''), thread = k => way([see([X(k, 2), 0, Z[0] + .17]), see([X(k, 5), 0, Z[2] - .085])]);
  const spring = k => { const from = k < 0 ? (near / P + 1) * W : waits[0] + 1, turns = [16, 34, 18][k + 1], n = turns * 18; return way(many(n + 1, i => { const a = i / n * TAU * turns; return see([X(k, mix(from, W, i / n)), cos(a) * .085, Z[2] + sin(a) * .085]); })); };
  return { lay: 'aside', w: 1000, h: 860, fades: 'aside', say: 'Three wires run from mast to mast to a lander on Mars. On the lowest a short stretch of work and a ring, on the middle one work without an end, and on the top one nothing but waiting, again and again.',
    svg: rows + stones + far(.74, ink('fine', Z.map((z, i) => wire(2, z, i)).join(''))) + far(.94, craft) + mast(2) + [1, 0].map(k => span(k) + mast(k)).join('') + span(-1),
    over: ink('loud hair', spring(1)) + ink('loud fine', [0, -1].map(spring).join('') + [1, 0].map(thread).join('') + [1, 0].map(lock).join('')) + [2, 1, 0].map(k => light(...see([k * P, 0, 2.95]), see.size([k * P, 0, 3]) * .3)).join(''),
    words: words([word(see([1.1, 0, Z[2] + .27]), 'urgent', 'left'), word(see([1.05, 0, Z[1] + .27]), 'middling', 'left'), word(see([1.95, 0, Z[0] + .2]), 'humble', 'left'), word(see([P, -.5, 2.98]), 'restart', 'left soft')]) };
}

// ---------- Algorithms
/* A thousand balls thrown into a thousand boxes, twice. On the left every ball falls into the first box it meets, on the right it looks at
   two and takes the emptier one. The fuller a box, the darker its balls; the fullest of each board are loud. Five or six in the
   fullest box on the left and three on the right are usual, and this is such a throw */
function glances() {
  const see = camera({ eye: [0, -16.66, 12.26], at: [0, 3.34, 12.26], long: 699.3, mid: [800, 311.3] }), wide = 20, deep = 50, N = wide * deep, c = chance(2729), any = () => Math.floor(c() * N), one = Array(N).fill(0), two = Array(N).fill(0), D = .94;
  for (let i = 0; i < N; i++) one[any()]++;
  for (let i = 0; i < N; i++) { const [a, b] = [any(), any()]; two[two[a] <= two[b] ? a : b]++; }
  const board = (load, x0) => {
    const at = (u, v, z = 0) => see([x0 + u, v, z]), most = max(...load), cell = i => [i % wide, Math.floor(i / wide)], inner = i => { const [u, v] = cell(i); return [[.1, .1], [.9, .1], [.9, .9], [.1, .9]].map(([a, b]) => at(u + a, v + b)); }, free = many(N, i => i).filter(i => !load[i]);
    let out = ink('lit line', patch(at, 0, wide, 0, deep)) + ink('hair mist', ticks(at, steps(0, wide, wide), 0, deep) + many(deep + 1, j => along(at, j, 0, wide)).join('')) + ink('shade', free.filter(i => cell(i)[1] > 9).map(i => way(inner(i), true)).join('')) + ink('tone hair', free.filter(i => cell(i)[1] < 10).map(i => way(inner(i), true)).join('')) + ink('hair', free.filter(i => cell(i)[1] < 10).map(i => hatch(inner(i), 5, 45)).join(''));
    for (let j = deep - 1; j >= 0; j--) {
      const s = see.size([0, j + .5, 0]) * D, row = load.slice(j * wide, (j + 1) * wide).flatMap((n, i) => many(n, k => [...at(i + .5, j + .5, (k + .5) * D), n === most ? 'loud' : n > 4 ? 'dark' : n > 3 ? 'shade' : 'lit']));
      let line = ink('ball', dots(row), `stroke-width="${s.toFixed(1)}"`);
      for (const cls of ['lit', 'shade', 'loud']) { const b = row.filter(p => p[2] === cls); line += ink(`ball ${cls}`, dots(b.map(([x, y]) => [x - s * .02, y - s * .024])), `stroke-width="${(s * .95 - 1.4).toFixed(1)}"`); }
      // the near ones are round: a few lines on the side away from the light, white ones on the dark
      if (j < 13) for (const dark of [false, true]) line += ink(dark ? 'hair snow' : 'hair', row.filter(p => (p[2] === 'dark') === dark).map(([x, y]) => (dark ? [.36, .28] : j < 7 ? [.38, .31, .24] : [.36, .26]).map((r, i) => { const [a, b] = dark ? [3.4 + i * .2, 4.4 - i * .2] : [-.25 + i * .25, 1.9 - i * .25]; return `M${(x + s * r * cos(a)).toFixed(1)} ${(y + s * r * sin(a)).toFixed(1)}A${(s * r).toFixed(1)} ${(s * r).toFixed(1)} 0 0 1 ${(x + s * r * cos(b)).toFixed(1)} ${(y + s * r * sin(b)).toFixed(1)}`; }).join('')).join(''));
      out += far(min(1, 1.08 - j / 90), line);
    }
    const edge = (u, v) => at(u, 0, -v), side = (v, z) => at(x0 < 0 ? wide : 0, v, -z);
    return ink('tone line', patch(side, 0, deep, 0, .5)) + out + ladder(edge, steps(0, wide, wide), 0, .5, { edge: 'line' }) + ink('tone line', patch(edge, 0, wide, .5, 1.5)) + ink('hair', shade(edge, steps(0, wide, wide * 7), .5, 1.4, { loose: .6, seed: 4 }));
  };
  // one more ball over each of them, and its glances: at one box, whatever is in it, or at two, and it takes the one that is empty. [how many
  // balls lie there, and about where]
  const more = (x0, load, [u, v, z], ...looks) => {
    const eye = see([x0 + u, v, z]), s = see.size([0, v, z]) * D, box = ([n, a, b]) => { const i = many(N, i => i).filter(i => load[i] === n).reduce((p, q) => hypot(q % wide - a, Math.floor(q / wide) - b) < hypot(p % wide - a, Math.floor(p / wide) - b) ? q : p); return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([p, q]) => see([x0 + i % wide + p, Math.floor(i / wide) + q, n * D])); };
    return looks.map(look => { const Q = box(look), [l, r] = [min, max].map(f => Q.find(q => q[0] === f(...Q.map(p => p[0])))), low = Q.filter(q => q !== l && q !== r).sort((p, q) => q[1] - p[1])[0]; return ink('dark', way([eye, l, low, r], true), 'fill-opacity=".13"') + ink('hair', Q.map(q => way([eye, q])).join('')) + ink(look[0] ? 'fine' : 'edge', way(Q, true)); }).join('')
      + ink('ball', dots([eye]), `stroke-width="${s.toFixed(1)}"`) + ink('ball lit', dots([[eye[0] - s * .02, eye[1] - s * .024]]), `stroke-width="${(s * .95 - 1.4).toFixed(1)}"`) + ink('hair', [.38, .31, .24].map((r, i) => way(steps(-.25 + i * .25, 1.9 - i * .25, 10).map(a => [eye[0] + s * r * cos(a), eye[1] + s * r * sin(a)]))).join(''));
  };
  return { lay: 'across', text: { y: 84, two: true, foot: 465 }, cut: [0, 380], w: 1600, h: 860, say: `Two boards of a thousand boxes. Where every ball takes the first box it sees, the fullest holds ${max(...one)}. Where it takes the emptier one of two, the fullest holds ${max(...two)}.`,
    svg: named('glance', board(one, -21.2) + more(-21.2, one, [12.5, 5, 9.4], [5, 10, 9])) + named('glances', board(two, 1.2) + more(1.2, two, [8.5, 5, 9.4], [2, 3.4, 5], [0, 13, 6])),
    words: words([word([124, 412], String(max(...one)), 'left strong loud', 'in the fullest box'), word([1476, 412], String(max(...two)), 'right strong loud', 'after a second glance')]),
    tall: { w: 780, h: 1130, svg: put('glance', 0, -350) + put('glances', -820, 236), words: words([word([44, 120], String(max(...one)), 'left strong loud', 'in the fullest box'), word([736, 706], String(max(...two)), 'right strong loud', 'after a second glance')]) } };
}

/* Every check catches at least half of what is wrong. So this tower has a storey for each of twenty checks, and each covers half the ground
   of the one below it: that much still slips through. After ten of them it is a mast. The glass shows the mast from above, 32 times
   larger: there the halving goes on, and the last storey is the loud spot */
function halves() {
  const ground = [[0, 1, 0, 1]], high = .104, S = 560, see = slant({ turn: 34, tilt: 25, size: S, mid: [384, 1372] });
  for (let k = 0; k < 20; k++) { const r = [...ground[k]], way = k % 2 ? 0 : 2; r[way + (k % 4 < 2 ? 0 : 1)] = (r[way] + r[way + 1]) / 2; ground.push(r); }
  const storey = ([x0, x1, y0, y1], k) => {
    const z = k * high, b = block(see, [x0, y0, z], [x1, y1, z + high], true), wide = (x1 - x0) * S, long = (y1 - y0) * S, n = (l, gap) => max(2, Math.round(l / gap)), top = (u, v) => see([mix(x0, x1, u), mix(y0, y1, v), z + high]), front = (u, v) => see([mix(x0, x1, u), y0, z + high * v]), side = (u, v) => see([x0, mix(y0, y1, u), z + high * v]), thirds = [1 / 3, 2 / 3];
    if (wide < 2.5) return ink(k < 16 ? 'line' : 'fine', way([see([x0, y0, z]), see([x0, y0, z + high])]));
    return ink('lit', way(b.top, true)) + (wide > 10 ? ink('hair mist', ticks(top, steps(0, 1, n(wide, 13)), 0, 1) + steps(0, 1, n(long, 13)).map(v => along(top, v, 0, 1)).join('')) : '')
      + ink('shade', way(b.front, true)) + ink('hair', ticks(front, steps(0, 1, n(wide, 5.4)), 0, 1) + thirds.map(v => along(front, v, 0, 1)).join('')) + ink('lit', way(b.side, true)) + ink('hair', shade(side, steps(0, 1, n(long, 7)), 0, 1, { loose: .55, seed: k + 3 }) + thirds.map(v => along(side, v, 0, 1)).join(''))
      + ink(wide > 60 ? 'line' : 'fine', way(b.top, true) + way(b.front.slice(0, 3)) + way([b.side[2], b.side[1], b.side[0], b.side[3]]));
  };
  // the staff at the corner: a field for every check, and a thread from it to every fifth storey
  const staff = (u, v) => see([0, 1, u * high]).map((c, i) => i ? c : c - 24 + v * 9), tip = z => see([2 / 3, 2 / 3, z * high]), fives = [5, 10, 15, 20];
  // the glass
  const [gx, gy, R] = [700, 372, 186], rim = (a, r) => [gx + sin(a) * r, gy - cos(a) * r], q = 230, plan = (x, y) => { const [x0, x1, y0, y1] = ground[10]; return [gx + ((x - x0) / (x1 - x0) - .5) * q, gy - ((y - y0) / (y1 - y0) - .5) * q]; };
  const cut = many(10, i => { const [a, b] = [ground[10 + i], ground[11 + i]], half = i % 2 ? [a[0] === b[0] ? b[1] : a[0], a[0] === b[0] ? a[1] : b[0], a[2], a[3]] : [a[0], a[1], a[2] === b[2] ? b[3] : a[2], a[2] === b[2] ? a[3] : b[2]], P = [[0, 2], [1, 2], [1, 3], [0, 3]].map(([m, n]) => plan(half[m], half[n])); return ink('lit', way(P, true)) + ink('hair', hatch(P, max(1.9, 9 * .82 ** i), i % 2 ? 45 : -45)) + ink('fine', way(P, true)); }).join('');
  const last = ground[20], spot = [[0, 2], [1, 2], [1, 3], [0, 3]].map(([m, n]) => plan(last[m], last[n])), from = tip(10.5), touch = [-2.62, -.98].map(a => rim(a, R));
  return { lay: 'aside', high: true, w: 900, h: 1400, say: `A tower of twenty storeys on a square. Each covers half the ground of the one below it, and the last one covers one part in ${(2 ** 20).toLocaleString('en')}.`,
    svg: ink('hair', fives.map(k => way([staff(k, 1), [tip(k)[0], staff(k, 1)[1]]])).join(''), 'stroke-dasharray="1 5"') + ground.map(storey).join('') + ladder(staff, steps(0, 20, 20), 0, 1, { edge: 'fine' })
      + ink('hair', touch.map(p => way([from, p])).join('')) + ink('tone', rings([[gx, gy, R]])) + ladder(rim, steps(0, TAU, 80), R - 10, R, { n: 3, edge: 'line' }) + ink('hair', ticks(rim, steps(0, TAU, 160), R - 10, R - 16)) + cut,
    over: ink('glow', way(spot, true)) + ink('loud fine', way([[(spot[0][0] + spot[1][0]) / 2, spot[0][1]], [gx - 34, gy + R + 24]])) + light(...tip(21), 64, 'steel'),
    words: words([...fives.map(k => word([staff(k, 0)[0] - 6, staff(k, 0)[1]], String(k), 'right fine')), word([gx, gy + 146], '× 32', 'fine'), word([gx, gy + R + 46], `1 in ${(2 ** 20).toLocaleString('en')}`, 'strong loud', 'still slips through')]) };
}

// ---------- Science Fiction
/* The seven works on a line of years, and the thirty balloons of the novel of 1908. A mirror hangs under each of them. They float on a
   surface with a gift: whatever leaves one of its two points of focus is thrown to the other. One is the year of the novel, the other the
   year that it tells of, so all the light of 1908 meets again in 1999. That holds for every ray here: the mirrors are really turned so */
const WORKS = [1818, 1896, 1908, 1932, 1980, 1999, 2002];
function years() {
  const see = camera({ eye: [11.59, -12.93, 3.44], at: [5.15, 6, 3.44], long: 1330, mid: [1206, 430] }), X = y => (y - 1908) / 10, half = X(1999) / 2, a = 7.3, b = Math.sqrt(a * a - half * half), from = [X(1908), 0, 0], to = [X(1999), 0, 0], c = chance(4), R = .42, balloons = [];
  // each of them takes, of many places on that surface, the one that is farthest from all the others on the sheet
  const place = () => { const t = (30 + 105 * c()) * RAD, turn = (30 + 122 * c()) * RAD, p = [half + a * cos(t), b * sin(t) * cos(turn), b * sin(t) * sin(turn)], n = [cos(t) / a, sin(t) * cos(turn) / b, sin(t) * sin(turn) / b], l = hypot(...n), top = [p[0], p[1], p[2] + 1.06], [x, y] = see(top); return { p, n: n.map(v => v / l), top, x, y, s: see.size(top), d: see.deep(p) }; };
  while (balloons.length < 30) {
    const free = many(160, place).filter(q => q.x > 726 && q.x < 1566 && q.y > 70).map(q => [q, min(...balloons.map(o => hypot(o.x - q.x, (o.y - q.y) * .72) / (o.s + q.s)), 9)]).sort((p, q) => q[1] - p[1]);
    balloons.push(free[0][0]);
  }
  balloons.sort((p, q) => q.d - p.d);
  const unit = v => { const l = hypot(...v); return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sun = unit([-.62, -.5, .6]);
  const lift = ({ p, n, top, s }) => {
    const ball = globe(see, top, R), dark = (up, round) => cos(up) * cos(round) * sun[0] + cos(up) * sin(round) * sun[1] + sin(up) * sun[2] < .12, u = unit(cross(n, [0, 0, 1])), w = cross(u, n), side = unit([see.from(top)[1], -see.from(top)[0], 0]), disc = r => way(steps(0, TAU, 28).map(q => see(p.map((v, i) => v + (cos(q) * u[i] + sin(q) * w[i]) * r))), true), ring = [p[0], p[1], p[2] + .3];
    // it is shaded where the light does not get to: lines round it, each only as long as it is dark
    const shades = many(s > 90 ? 17 : 11, i => (-80 + 160 * i / (s > 90 ? 16 : 10)) * RAD).map(up => { const out = []; let run = null; for (let i = 0; i <= 72; i++) { const round = i / 72 * TAU; if (dark(up, round)) run ? run[1] = round : run = [round, round]; else if (run) { out.push(run); run = null; } } if (run) out.push(run); return out.map(([m, n]) => ball.line(t => [up, mix(m, n, t)])).join(''); }).join('');
    return ink('hair', [-1, -.4, .4, 1].map(v => way([see(top.map((c, i) => c + side[i] * v * R * .8 - (i === 2 ? R * Math.sqrt(1 - v * v * .64) : 0))), see(ring.map((c, i) => c + side[i] * v * .1))])).join('')) + ink('fine', way([see(ring.map((c, i) => c - side[i] * .12)), see(ring.map((c, i) => c + side[i] * .12))]) + way([see(ring), see(p)]))
      + ink('lit fine', way(ball.edge, true)) + ink('hair mist', many(12, i => i / 12 * TAU).map(round => ball.line(t => [mix(-1.4, 1.5, t), round])).join('')) + ink('hair', shades) + ink('fine', ball.line(t => [0, t * TAU], 60)) + ink('lit fine', disc(.22)) + ink('hair', disc(.17));
  };
  const tape = (y, v) => see([X(y), .2 - v * .8, 0]);
  return { lay: 'across', text: { y: 84, wide: 440, foot: 232 }, cut: [590, 40], w: 1600, h: 860, say: 'A line of years with seven works on it. Thirty mirrors under balloons throw the light that leaves 1908 on one single year, 1999.',
    svg: named('fleet', ink('lit fine', patch(tape, 1804, 2020, 0, 1)) + ink('hair', ticks(tape, steps(1804, 2020, 216), 0, y => y % 10 ? y % 5 ? .16 : .26 : .4)) + ladder(tape, steps(1800, 2020, 44), .8, 1, { edge: 'fine' }) + ink('dark', stars(WORKS.map(y => [...see([X(y), 0, 0]), 13]))) + balloons.map(q => ink('hair', way([see(from), see(q.p)])) + lift(q)).join('')),
    over: named('rays', ink('loud fine', balloons.map(q => way([see(q.p), see(to)])).join('')) + light(...see(from), 60, 'steel') + light(...see(to), 110, 'steel')),
    words: words(WORKS.map(y => { const [u, v] = see([X(y), 0, 0]), named = y === 1908 || y === 1999; return word([u + ({ 1896: -14, 2002: 30 }[y] || 0), v + (named ? 48 : 36)], String(y), named ? y > 1950 ? 'strong loud' : 'strong' : y > 2000 ? 'soft fine left' : 'soft fine'); })),
    tall: { w: 1000, h: 900, svg: put('fleet', -562, -30), over: put('rays', -562, -30), words: words([from, to].map((p, i) => { const [x, y] = see(p); return word([x - 562, y + 34], i ? '1999' : '1908', i ? 'strong loud' : 'strong'); })) } };
}

/* People from bottles, on a belt that comes from far away, turns, and passes in front of us; the words stand in its bend. In every one of
   them somebody sleeps, one curled line with a light in it. Lots are drawn: of every ten, one is made dull and ugly, and has no light */
const ASLEEP = [[-.36, .1], [-.5, .2], [-.57, .33], [-.53, .47], [-.55, .62], [-.42, .84], [-.14, .97], [.16, .88], [.32, .64], [.3, .42], [.42, .22], [.6, -.06], [.64, -.4], [.5, -.72], [.2, -.9], [-.16, -.95], [-.5, -.93], [-.62, -.84], [-.44, -.74], [-.4, -.55], [-.5, -.3], [-.5, -.12], [-.34, -.08], [-.08, -.22], [.11, -.29], [.13, -.08], [.17, .12], [.02, .12], [-.14, 0], [-.32, .01]], LID = [[-.42, .44], [-.36, .39], [-.28, .41]];
function bottles() {
  const eye = [0, 0, 4.73], see = camera({ eye, at: [0, 10, 4.73], long: 2200, mid: [800, -40] }), up = .22, wide = .5, thick = .15, c = chance(12), G = .36;
  // the belt goes through these places. Then it is measured, so that all bottles have the same distance
  const K = [[-12, 8.9], [-4.6, 9.7], [0, 10.05], [3.1, 10.6], [4.35, 12.4], [5.2, 16.4], [6.7, 23], [8.8, 35], [7.6, 49], [-2, 60], [-16, 70], [-32, 80], [-50, 92]], curve = [];
  for (let i = 1; i < K.length - 2; i++) for (let t = 0; t < 1; t += .02) curve.push(bend(K[i - 1], K[i], K[i + 1], K[i + 2], t));
  const run = [0]; curve.forEach((p, i) => i && run.push(run[i - 1] + hypot(p[0] - curve[i - 1][0], p[1] - curve[i - 1][1])));
  const at = s => { let i = run.findIndex(v => v > s); if (i < 1) i = s <= 0 ? 1 : run.length - 1; const t = (s - run[i - 1]) / (run[i] - run[i - 1]), [p, q] = [curve[i - 1], curve[i]], l = hypot(q[0] - p[0], q[1] - p[1]); return { p: [mix(p[0], q[0], t), mix(p[1], q[1], t)], n: [(q[1] - p[1]) / l, -(q[0] - p[0]) / l] }; };
  const belt = (s, v, z = up) => { const { p, n } = at(s); return see([p[0] + n[0] * v * wide, p[1] + n[1] * v * wide, z]); }, all = Math.floor(run.at(-1)), air = s => max(.34, min(1, 1.14 - at(s).p[1] / 90)), near = s => at(s).p[1] < 11.6;
  // which of every ten it is. In front it is the sixth, so that all of it can be seen
  const odd = new Set(many(Math.ceil(all / 10), k => k * 10 + (k ? Math.floor(c() * 10) : 5))), level = .93;
  const shape = [[.33, 0], [.355, .05], [G, .3], [G, .6], [G, .88], [.335, 1.02], [.25, 1.15], [.155, 1.25], [.125, 1.37], [.125, 1.53], [.15, 1.56], [.15, 1.63]], inner = shape.slice(1, 10).map(([r, z], i) => [r - .035, i ? z : .07]);
  const bottle = i => {
    const { p } = at(i + .5), foot = [...p, up], s = see.size(foot), big = near(i + .5), glass = turned(see, foot, shape, big ? 4 : s > 60 ? 3 : 2), dull = odd.has(i), dash = dull && big ? 'stroke-dasharray="7 6"' : dull ? 'stroke-dasharray="3 3"' : '', band = (z, v0, v1, r = G) => way(glass.ring(r, z).filter((_, k, l) => k / (l.length - 1) >= v0 - .01 && k / (l.length - 1) <= v1 + .01)), spot = (x, z) => see([p[0] + x, p[1], up + z]);
    const lip = [1.56, 1.63].map(z => way(glass.ring(.15, z))).join('') + way(glass.ring(.15, 1.63, true)), water = way([...glass.ring(G, level), ...glass.ring(G, level, true)], true);
    if (!big) return ink('lit', way(glass.edge, true), 'fill-opacity=".86"') + ink(dull ? 'loud fine' : 'fine', way(glass.edge, true) + (s > 40 ? lip : ''), dash) + ink('hair', band(level, 0, 1) + (s > 60 ? way(glass.ring(G, level, true)) + along(glass.at, .86, .06, .72, 8) + along(glass.at, .94, .06, .7, 8) : along(glass.at, .88, .06, .7, 4))) + (dull ? '' : s > 60 ? light(...spot(0, .46), s * .24, 'steel') : ink('dark', stars([[...spot(0, .46), s * .17]])));
    // a large one: two lines for the glass, the water, a scale for whoever pays by the centimetre, and the light that runs down its side
    const wall = turned(see, foot, inner, 4), child = [ASLEEP, LID].map(l => way(many((l.length - 1) * 4 + 1, k => { const j = min(l.length - 2, k >> 2), [x, z] = bend(l[max(0, j - 1)], l[j], l[j + 1], l[min(l.length - 1, j + 2)], k / 4 - j); return spot(x * .29, .47 + z * .29); }))).join(''), wallAt = (v, u0, u1) => along(wall.at, v, u0, u1, 16);
    return ink('lit', way(glass.edge, true), 'fill-opacity=".72"') + ink('tone', way([...glass.ring(G - .03, .07), ...glass.ring(G - .03, level, true)], true), 'fill-opacity=".5"') + ink('lit fine', water, dash)
      + ink('hair', shade((v, u) => glass.at(u, v), steps(.8, .985, 9), .05, .5, { loose: .3, seed: i + 3, n: 7 }) + shade((v, u) => glass.at(u, v), steps(.9, .985, 5), .5, .74, { loose: .7, seed: i + 5, n: 5 })) + ink('hair', way(wall.edge), dash) + ink('hair', many(9, k => band(.12 + k * .09, .1, k % 4 ? .17 : .24)).join('') + many(8, k => band(.165 + k * .09, .1, .14)).join(''))
      + ink('snow edge', wallAt(.33, .1, .6)) + ink('snow line', wallAt(.38, .16, .5) + wallAt(.3, .7, .8))
      + (dull ? '' : light(...spot(.07, .36), s * .3, 'steel')) + ink(dull ? 'loud line' : 'line', child + way(glass.edge, true) + lip, dash);
  };
  // the belt: slats, and a front with a field for every bottle, in black and white below it. It stands on thin legs
  const rim = v => (s, t) => belt(s, v, up - thick * t), front = i => { const [p, q] = [belt(i + .5, 1), belt(i + .5, -1)]; return p[1] > q[1] ? 1 : -1; };
  const stretch = i => { const e = front(i), close = near(i), n = close ? 12 : i < 24 ? 6 : 2; return far(air(i), ink('hair mist', [-.8, .8].map(v => way([belt(i + .5, v, up - thick), belt(i + .5, v, 0)])).join('')) + ink('lit', way([...steps(i, i + 1, 6).map(s => belt(s, -1)), ...steps(i + 1, i, 6).map(s => belt(s, 1))], true)) + ink('hair mist', many(n, k => way([belt(i + k / n, -1), belt(i + k / n, 1)])).join('')) + ink('fine', along(rim(-e), 0, i, i + 1, 6))
    + (close ? ink('dark', patch(rim(e), i, i + 1, 0, .66, 4)) + ladder(rim(e), steps(i, i + 1, 4), .66, 1, { n: 1, edge: 'fine' }) : ladder(rim(e), steps(i, i + 1, 2), 0, 1, { n: 2, edge: 'hair' }))); };
  const order = many(all, i => i).sort((p, q) => at(q + .5).p[1] - at(p + .5).p[1]), lot = [...odd][0], numbers = many(all, i => [String(i + 1), near(i + .5) && rim(front(i))(i + .5, .33)]).filter(([, p]) => p && p[0] > 0 && p[0] < 1600).map(([text, p]) => word(p, text, 'on fine')), [tx, ty] = rim(1)(lot + .5, 1), told = x => word([x, ty + 40], '1 in 10', 'strong loud', 'drawn by lot');
  return { lay: 'across', text: { y: 236, two: '5fr 8fr', wide: 1184, foot: 572 }, w: 1600, h: 1130, say: `A belt with ${all} bottles comes from far away and turns. In nine of every ten somebody sleeps with a light in the heart. One, drawn by lot, has none.`,
    svg: named('belt', order.map(stretch).join('') + order.map(i => far(air(i), bottle(i))).join('')),
    words: words([...numbers, told(tx)]),
    tall: { w: 800, h: 1160, svg: put('belt', -800, 0), words: words([told(tx - 800)]) } };
}

// ---------- Probability & Statistics
/* A hundred thousand people take a test. Everybody whom it alarms sits in this theatre, one dot for each. The few who are really ill have
   a red pin over them. They sit anywhere: chance has placed them, and the throw is one where they do not hide behind each other */
function needle() {
  const people = 100000, ill = people * .00008, found = Math.round(ill * .84), crowd = Math.round(ill * .84 + (people - ill) * .1);
  const see = camera({ eye: [0, -19, 10.4], at: [0, 2.5, .6], long: 1330, mid: [800, 672] }), rows = 57, [r0, r1] = [4.3, 12.9], [a0, a1] = [-9, 189], R = i => mix(r0, r1, i / (rows - 1)), high = i => .3 + 4.5 * (i / (rows - 1)) ** 1.15, spot = (a, r, z) => see([r * cos(a * RAD), r * sin(a * RAD), z]), row = (a, i) => spot(a, R(i), high(i));
  // seats: blocks with stairs in between. As many to a row as there is room for, and as many in all as there are alarms
  const blocks = 18, turn = (a1 - a0) / blocks, room = i => turn * RAD * R(i) - .36, all = many(rows, room).reduce((s, v) => s + v, 0) * blocks / crowd, count = many(rows, i => Math.round(room(i) / all)), seats = [];
  let left = crowd - count.reduce((s, v) => s + v * blocks, 0);
  for (let i = rows - 1; i >= 0; i--) for (let b = 0; b < blocks; b++) {
    const n = count[i] + Math.sign(left), edge = .18 / R(i) / RAD; left -= Math.sign(left);
    for (let k = 0; k < n; k++) { const a = a0 + b * turn + edge + (turn - 2 * edge) * (k + .5) / n; seats.push({ a, i, q: spot(a, R(i), high(i) + .1), d: see.deep([R(i) * cos(a * RAD), R(i) * sin(a * RAD), high(i)]) }); }
  }
  // from far to near, in fourteen steps: the nearer, the larger and the darker
  const [near, away] = [min(...seats.map(p => p.d)), max(...seats.map(p => p.d))], steps14 = many(14, k => seats.filter(p => min(13, Math.floor((p.d - near) / (away - near) * 14)) === k)), crowdOf = (list, k) => far(.94 - k * .026, ink('ball', dots(list.map(p => p.q)), `stroke-width="${(1330 / mix(near, away, (k + .5) / 14) * .07).toFixed(1)}"`));
  const c = chance(58), pins = many(found, () => seats[Math.floor(c() * seats.length)]), over = p => spot(p.a, R(p.i), high(p.i) + 1.7);
  // where the rows end one sees the steps from the side, cut through
  const cut = a => { const P = [spot(a, r0, 0), ...many(rows, i => [spot(a, R(i) - .06, high(i)), spot(a, R(i) + .1, high(i))]).flat(), spot(a, r1 + .3, high(rows - 1)), spot(a, r1 + .3, 0)]; return ink('body', way(P, true)) + ink('hair', hatch(P, 5, 58)) + ink('fine', way(P, true)); };
  const stair = many(blocks - 1, b => a0 + (b + 1) * turn), wall = (a, z) => spot(a, r1 + .3, high(rows - 1) + z), floor = (a, r) => spot(a, r, 0);
  const mark = (put, size) => ink('loud line', pins.map(p => way([p.q, over(p)].map(put))).join('')) + ink('ball loud', dots(pins.map(p => put(over(p)))), `stroke-width="${size}"`), told = [String(found), 'strong loud clear', `of ${crowd.toLocaleString('en')} are ill`];
  return { lay: 'across', text: { y: 84, two: true, foot: 575 }, cut: [0, 270], w: 1600, h: 860, say: `A theatre with ${crowd.toLocaleString('en')} people whom the test has alarmed. Only ${found} of them, marked with red pins, are ill.`,
    svg: named('theatre', far(.6, ladder(wall, steps(a0, a1, 132), 0, .3, { edge: 'fine' }) + ink('hair', ticks(wall, steps(a0, a1, 264), .3, .42))) + ink('hair mist', many(29, k => along(row, k * 2, a0, a1, 60)).join(''))
      + ink('hair', stair.map(a => many(rows, i => { const e = .1 / R(i) / RAD; return way([row(a - e, i), row(a + e, i)]); }).join('')).join('')) + steps14.map(crowdOf).reverse().join('') + cut(a0) + cut(a1)
      + ink('lit fine', way(steps(a0, a1, 60).map(a => floor(a, r0)).concat([floor(270, .6)]), true)) + ink('hair', [3.9, 2.6, 2.5].map(r => along(floor, r, a0, a1, 60)).join('')) + ink('hair', ticks(floor, steps(a0, a1, 99), 3.9, 4.1))),
    over: mark(p => p, 10), words: words([word([800, 730], ...told)]),
    // on a phone it is pushed together, as if one sat higher up, and the people in it stand
    tall: { w: 900, h: 700, svg: put('theatre', 0, -220, .5625, 1), over: mark(moved(0, -220, .5625, 1), 15), words: words([word([450, 600], ...told)]) } };
}

/* One count, two portraits, as thin plates that stand in a block, one for every number of tries. The edge of a plate says how likely each
   number of successes is. At the far end, with six tries, both are the same. Then the chance stays at one in two for the one: it walks off to
   the right and turns into the bell. For the other a success gets rarer as the tries grow, three are expected every time: it stays where it
   is and turns into the Poisson distribution */
function portraits() {
  const least = 6, most = 40, wide = 30, F = many(most - least + 1, i => least + i), dy = 21 / (F.length - 1), see = camera({ eye: [15.63, -32.64, 27.1], at: [15.81, -12.64, 27.1], long: 905, mid: [512, -106] }), high = 34, c = chance(2), Y = n => (most - n) * dy, last = n => min(n, wide), both = n => [.5, 3 / n];
  // the chance of k successes in n tries. Between two whole numbers it runs on smoothly (x! is known there, too), so that a plate is round
  const fact = x => { let v = 1; while (x < 12) v /= ++x; return v * sqrt(TAU * x) * (x / Math.E) ** x * (1 + 1 / 12 / x + 1 / 288 / x / x); }, chanceOf = (n, k, q) => fact(n) / fact(k) / fact(n - k) * q ** k * (1 - q) ** (n - k) * high;
  const up = (n, k, q) => see([k, Y(n), chanceOf(n, k, q)]), foot = (n, k) => see([k, Y(n), 0]), edge = (n, q, a = 0, b = last(n)) => steps(a, b, Math.ceil((b - a) * (n > 12 && n < most ? 3 : 6))).map(k => up(n, k, q)), body = (n, q) => ink('lit', way([foot(n, 0), ...edge(n, q), foot(n, last(n))], true));
  // the light comes from the left. Where a plate falls off to the right strokes hang from its edge, the steeper the longer
  const hang = (n, q) => {
    const from = q * n, gap = (n > 24 ? 4.6 : 4) / see.size([from, Y(n), 0]), to = min(last(n), from + 4.2 * sqrt(from * (1 - q)));
    return ink('hair', many(Math.floor((to - from) / gap), i => from + (i + .3 + c() * .4) * gap).map(k => { const h = chanceOf(n, k, q), l = min(h, .1 + (h - chanceOf(n, k + .1, q)) * 10 * (.35 + 1.1 * c())); return h > .1 && l > .13 ? way([[h], [h - l]].map(([z]) => see([k, Y(n), z]))) : ''; }).join(''));
  };
  const plate = n => far(min(1, .5 + .55 * (n - least) / (most - least)), both(n).map(q => body(n, q) + hang(n, q) + ink(n % 10 ? 'hair' : 'line', way(edge(n, q)))).join(''));
  // in front one sees what they are: a chance for each number of successes
  const pegs = q => many(wide + 1, k => k).filter(k => chanceOf(most, k, q) > .12), front = both(most).map(q => body(most, q) + ink('hair', pegs(q).map(k => way([foot(most, k), up(most, k, q)])).join(''))).join(''), heads = q => dots(pegs(q).map(k => up(most, k, q)));
  // the block has a slot for each of them, never longer than there are tries, and their names in front
  const [x0, x1, y0, y1] = [-.9, 31, -2.1, 21.7], top = (u, v) => see([u, v, 0]), wall = (u, v) => see([u, y0, -v]), scale = (u, v) => see([u, y0 + 1.1 - v, 0]), summit = up(least, 3, .5);
  const stand = ink('tone line', patch(top, x0, x1, y0, y1)) + ink('hair mist', many(wide + 1, k => way([see([k, Y(max(least, k)), 0]), foot(most, k)])).join('')) + ink('hair', F.map(n => way([foot(n, 0), foot(n, last(n))])).join('')) + ink('fine', way([foot(least, least), foot(wide, wide), foot(most, wide)])) + ink('lit line', patch(wall, x0, x1, 0, 2.3)) + ink('hair', [2, 2.1, 2.2].map(v => along(wall, v, x0, x1)).join(''));
  return { lay: 'aside', w: 1000, h: 820, say: `The same count in ${least} to ${most} tries, as plates that stand one behind the other in a block. At ${least} tries there is one ridge. Then it parts: where the chance stays the same, the ridge moves on and becomes the bell, and where successes get rarer, it stays at three and becomes the Poisson distribution.`,
    svg: stand + F.map(plate).join('') + front + ink('edge', way(edge(most, .5, 7.4))) + ink('ball', heads(.5), 'stroke-width="6"') + ladder(scale, steps(0, wide, wide), 0, .55, { edge: 'fine' }) + ink('hair', ticks(scale, steps(0, wide, wide), .55, k => k % 10 ? .75 : 1.02)),
    over: ink('loud edge', way(edge(most, 3 / most, 0, 10.6))) + ink('ball loud', heads(3 / most), 'stroke-width="6"') + light(summit[0], summit[1] - 6, 44, 'steel'),
    words: words([word(wall(3, 1), 'Poisson', 'loud clear'), word(wall(20, 1), 'the bell', 'clear'), ...[0, 10, 20].map(k => word(wall(k, 3.2), String(k), 'soft fine')), word(wall(x1, 3.2), `${wide} successes`, 'soft right'), ...[10, 20, 30, 40].map(n => word([see([x1, Y(n), 0])[0] + 8, foot(n, 0)[1] - 2], n === 10 ? `${n} tries` : String(n), 'left soft fine')), word([summit[0] + 44, summit[1] - 18], `${least} tries`, 'strong left', 'one and the same')]) };
}

// ---------- Speech & Language
/* Three tubes of glass on a board, as long as the way from the vocal folds to the lips: 17 centimetres, counted by the ruler in front. Each
   sounds in one of its tones. At the folds it is closed, so the air there cannot move, and at the lips it swings most. In between fit one, three
   or five quarters of a wave. At every millimetre stands a hoop, as wide as the air swings there */
function tube() {
  const L = 17, r = 1.05, see = camera({ eye: [19.44, -43.12, 18.45], at: [14.39, -25, 11.66], long: 3440.6, mid: [650, 499] }), air = [.72, .86, 1], ax = [1, 0, 0], base = -r - .06, x0 = -.9, x1 = L + .9, y0 = -2.1, y1 = 12.4, swing = (n, x) => abs(sin((2 * n - 1) * Math.PI * x / 2 / L));
  const top = (u, v) => see([u, v, base]), edge = (u, v) => see([u, y0, base - v]), side = (v, w) => see([x1, v, base - w]), cm = steps(0, L, L), mm = steps(0, L, L * 10), whole = u => abs(u - round(u)) < .01;
  const board = ink('tone', patch(top, x0, x1, y0, y1)) + ink('hair mist', ticks(top, cm, y0, y1) + along(top, y0 + .5, x0, x1) + along(top, y1 - .4, x0, x1)) + ink('shade', patch(side, y0, y1, 0, .62)) + ink('hair', shade(side, steps(y0 + .1, y1 - .1, 110), 0, .62, { seed: 3 })) + ink('tone', patch(edge, x0, x1, 0, .62)) + ladder((u, v) => edge(u, .16 + .3 * v), cm, 0, 1, { edge: 'fine' }) + ink('hair', ticks(edge, mm, 0, u => whole(u) ? .16 : whole(u * 2) ? .12 : .07))
    + ink('line', patch(top, x0, x1, y0, y1) + patch(edge, x0, x1, 0, .62) + patch(side, y0, y1, 0, .62)) + ink('body hair', [x0 + .4, x1 - .45].flatMap(x => [y0 + .45, y1 - .45].map(y => hoop(see, [x, y, base], [0, 0, 1], .16))).join(''));
  const all = [[3, 10.6], [2, 5.3], [1, 0]].map(([n, y], k) => {
    const { at } = drum(see, [0, y, 0], [L, y, 0], r), under = (u, v) => see([u, y - .5 + v, base]), ring = (x, r) => hoop(see, [x, y, 0], ax, r), lens = w => way([...steps(-1, 1, 14).map(t => see([0, y + w * (1 - t * t), t * r * .66])), ...steps(1, -1, 14).map(t => see([0, y - w * (1 - t * t), t * r * .66]))], true);
    // its shadow on the board, the two folds in the closed end, the glass, the hoops, and last what carries it
    const shadow = ink('shade', patch(under, 0, L, 0, 1.75)) + ink('hair', shade(under, mm, 0, 1.75, { loose: .35, seed: n })), folds = ink('lit line', ring(0, r)) + ink('fine', ring(0, r * .86)) + ink('hair', hatch(many(30, i => see([0, y + r * .84 * cos(i / 30 * TAU), r * .84 * sin(i / 30 * TAU)])), k ? 4.5 : 3.6, 78)) + ink('body fine', lens(.26)) + ink('fine', lens(.05));
    const glass = ink('tone', patch(at, 0, 1, 0, 1)) + ink('hair mist', cm.slice(1).map(x => ring(x, r)).join('')), hoops = ink('hair', mm.filter(x => swing(n, x) > .012).map(x => ring(x, r * .94 * swing(n, x))).join('')), shine = ink('fine', along(at, .84, .03, .4) + along(at, .84, .44, .47) + along(at, .8, .06, .3) + along(at, 0, 0, 1) + along(at, 1, 0, 1)), lips = ink('line', ring(L, r) + ring(L + .12, r * 1.08));
    const cradle = x => { const q = (e, z) => see([x + e, y - r * (z > base ? .7 : 1.05), z]), h = base + .62; return ink('lit fine', way([q(-.16, base), q(.16, base), q(.16, h), q(-.16, h)], true)) + ink('hair', way([q(0, base), q(0, h)])); };
    return { n, y, svg: far(air[k], shadow + folds + glass + hoops + shine + lips + [2.1, 14.9].map(cradle).join('')), shape: [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], lines: [0, 1].map(v => mm.map(x => drum(see, [x - .01, y, 0], [x + .01, y, 0], max(.004, r * .94 * swing(n, x))).at(.5, v))) };
  });
  const slim = moved(56, -230, .575, 1), tones = put => all.map(({ n, y }) => word(put(see([-1.02, y, .3])), String(n * 1000 - 500), 'strong loud right', n === 1 ? 'hertz' : ''));
  return { lay: 'across', text: { y: 84, two: true, foot: 618 }, cut: [0, 262], w: 1600, h: 960, say: 'Three glass tubes of 17 centimetres on a board with a ruler, each closed at the vocal folds and open at the lips. They ring at 500, 1500 and 2500 hertz. Hoops show how far the air swings: not at all at the folds, most at the lips, with one still place in between in the second tube and two in the third.',
    svg: named('tubes', board + all.map(a => a.svg).join('')), over: named('waves', all.map((a, i) => ink('loud line', a.lines.map(l => behind(l, all.slice(i + 1).map(o => o.shape))).join(''))).join('')),
    tall: { w: 1000, h: 740, svg: put('tubes', 56, -230, .575, 1), over: put('waves', 56, -230, .575, 1), words: words([...tones(slim), word(slim(see([L - .4, 10.6, 1.75])), 'the lips', 'soft up'), word(slim(edge(0, 1.05)), '0', 'soft'), word(slim(edge(17.2, 1.05)), '17 cm')]) },
    words: words([...tones(p => p), word(see([-.6, 10.6, 1.6]), 'the folds', 'soft'), word(see([L + .8, 10.6, 0]), 'the lips', 'soft left'), ...[0, 5, 10, 15].map(x => word(edge(x, 1.05), String(x), 'soft fine')), word(edge(17.2, 1.05), '17 cm')]) };
}

/* Three words as three dishes on a plain, each turned to where its word points. How often a word stands near computer, data, result, pie and
   sugar is the table of the notes. The angles between these three rows of numbers are the angles between the dishes: 14 degrees from cherry
   to strawberry, 89 and 90 from the two to digital */
function fruit() {
  const near = { cherry: [2, 8, 9, 442, 25], strawberry: [0, 0, 1, 60, 19], digital: [1670, 1683, 85, 5, 4] }, alike = (a, b) => near[a].reduce((s, v, i) => s + v * near[b][i], 0) / hypot(...near[a]) / hypot(...near[b]), toward = (round, up) => [cos(round * RAD) * cos(up * RAD), sin(round * RAD) * cos(up * RAD), sin(up * RAD)], angle = (a, b) => round(acos(dot(a, b)) / RAD);
  // cherry looks where it likes. digital looks to the other side, just as high as its angle to cherry wants it. strawberry keeps its own
  // angle to cherry, and is turned round it until the one to digital is right as well
  const cherry = toward(-28, 42), p = unit(cross(cherry, [0, 0, 1])), q = cross(p, cherry), k = alike('cherry', 'strawberry'), digital = steps(0, 89, 8900).map(up => toward(152, up)).find(v => dot(cherry, v) > alike('cherry', 'digital')),
    strawberry = steps(0, 360, 36000).map(t => plus([0, 0, 0], [k, cherry], [sqrt(1 - k * k) * cos(t * RAD), p], [sqrt(1 - k * k) * sin(t * RAD), q])).find(v => v[1] < -.2 && abs(dot(v, digital) - alike('strawberry', 'digital')) < 2e-4);
  const see = camera({ eye: [1, -54, 8], at: [1, 0, 13.6], long: 1330, mid: [546, 470] });
  const dish = ([x, y], d, r) => {
    const f = r * .8, h = unit(cross(d, [0, 0, 1])), v = cross(h, d), axis = [x, y, r * 1.2], m = plus(axis, [r * .3, d]), g = unit([d[0], d[1], 0]), on = (w, a, up = 0) => plus(m, [w * cos(a), h], [w * sin(a), v], [w * w / 4 / f + up, d]), put = (...q) => see(on(...q)), ring = (w, up = 0) => hoop(see, plus(m, [w * w / 4 / f + up, d]), d, w), inside = dot(see.from(m), d) > 0;
    // the face: panels, a rim in black and white, and the shadow that hangs from its upper side
    const c = chance(4), panel = ink('hair', many(48, i => way(steps(r * (i % 2 ? .36 : .14), r * .955, 7).map(w => put(w, i / 48 * TAU)))).join('') + [.36, .52, .67, .81].map(t => ring(r * t)).join('')), hang = ink('hair', steps(-.12, 1.02, y < 0 ? 150 : 90).map(t => t * Math.PI).map(a => { const e = (.5 + .42 * c()) * abs(sin(a)) ** .8 + .06; return way([put(r * .955, a), put(r * (.955 - e * .5), a), put(r * (.955 - e), a)]); }).join(''));
    const face = ink('shade', ring(r)) + ink('shade line', ring(r, -r * .035)) + ink('lit line', ring(r)) + panel + hang + ladder((a, w) => put(r * (.955 + .045 * w), a), steps(0, TAU, 72), 0, 1, { n: 2, edge: 'fine' });
    // the back: ribs from the hub to the rim, held by two rings, and the hub itself
    const rib = (w, a) => see(plus(on(w, a), [-r * .16 * (1 - w / r) - r * .02, d])), back = ink('tone line', ring(r)) + ink('hair', many(64, i => way(steps(r * .2, r, 6).map(w => put(w, i / 64 * TAU)))).join('') + [.4, .6, .8].map(t => ring(r * t)).join('')) + ink('fine', many(20, i => way(steps(r * .2, r, 5).map(w => rib(w, i / 20 * TAU)))).join('') + [.45, .72].map(t => ring(r * t, -r * (.16 * (1 - t) + .02))).join('')) + ink('hair', many(20, i => [.45, .72].map(t => way([rib(r * t, i / 20 * TAU), put(r * t, i / 20 * TAU)])).join('')).join(''));
    const cap = (o, w) => hoop(see, plus(m, [o, d]), d, w), hub = ink('shade fine', cap(-r * .02, r * .24)) + ink('tone fine', cap(-r * .24, r * .24)) + ink('hair', many(40, i => { const a = i / 40 * TAU; return way([-.02, -.24].map(o => see(plus(m, [o * r, d], [r * .24 * cos(a), h], [r * .24 * sin(a), v])))); }).join('')) + ink('lit fine', cap(-r * .24, r * .24)) + ink('hair', cap(-r * .24, r * .16));
    // what catches the light in front of it, on four legs
    const F = plus(m, [f, d]), box = drum(see, plus(F, [-r * .05, d]), plus(F, [r * .05, d]), r * .11), feed = ink('fine', many(4, i => { const a = (i + .5) / 4 * TAU; return [-1, 1].map(s => way([put(r * .7, a + s * .02), see(plus(F, [r * .06 * cos(a), h], [r * .06 * sin(a), v]))])).join(''); }).join('')) + ink('shade fine', way(box.end(0), true)) + ink('tone fine', patch(box.at, 0, 1, 0, 1, 1, 8)) + ink('lit fine', way(box.end(box.open), true));
    // what carries it: a round rail with ticks, a frame on each side, and the arc with teeth that tilts it
    const w = r * .86, rail = s => hoop(see, [x, y, 0], [0, 0, 1], w * s), bed = ink('body fine', rail(1.08)) + ink('hair', many(120, i => way([1.08, i % 10 ? 1.02 : .97].map(s => see([x + w * s * cos(i / 120 * TAU), y + w * s * sin(i / 120 * TAU), 0])))).join('') + rail(.92));
    const frame = s => { const t = plus(axis, [s * r * .4, h]), [a, b] = [-1, 1].map(e => plus([x, y, 0], [s * r * .52, h], [e * r * .62, g])), [i, j] = [a, b].map(p => p.map((c, k) => mix(c, t[k], .45))), pin = plus(t, [s * r * .03, h]); return truss(see, a, t, r * .1, r * .07) + truss(see, b, t, r * .1, r * .07) + truss(see, i, j, r * .05, r * .05, 9) + ink('lit line', hoop(see, pin, h, r * .085)) + ink('fine', hoop(see, pin, h, r * .04)); };
    const arc = (a, t) => see(plus(axis, [-r * t * cos(a), d], [-r * t * sin(a), v])), teeth = steps(-70 * RAD, 70 * RAD, 28), gear = ladder((u, t) => arc(u, .6 + t * .07), teeth, 0, 1, { edge: 'fine' }) + ink('hair', teeth.map(u => way([arc(u, .67), arc(u, .695)])).join('') + [-70, -35, 0, 35, 70].map(a => way([see(axis), arc(a * RAD, .6)])).join('')), [one, two] = dot(h, see.from(axis)) > 0 ? [-1, 1] : [1, -1];
    return { end: to => see(plus(F, [to, d])), svg: inside ? bed + frame(one) + gear + frame(two) + face + feed : bed + feed + back + frame(one) + hub + gear + frame(two) };
  };
  const S = dish([13, 16], strawberry, 9), D = dish([-19.5, 27], digital, 9.4), C = dish([-4.4, -5], cherry, 9.6), c = chance(6), land = hills(8), ray = (o, to) => way([o.end(0), o.end(to)]);
  // the plain with hills on the horizon. Every line of it ends where it likes, and what is far lies behind what is near. In front, where the
  // ground gets light, there are only lines
  const plain = many(34, i => { const y = -26 + i * 1.7 + i ** 2.35 * .22, P = steps(-70, 80, 70).map(x => see([x * (1 + (y + 26) / 60), y, (land(x / 9 + 20, y / 9) - .5) * min(.7, max(0, y + 30) / 60)])).filter(([x]) => x > -40 && x < 985), end = 985 - c() * 210; return (P[0][1] < 860 ? ink('body', way([...P, [P.at(-1)[0], 870], [P[0][0], 870]], true)) : '') + ink('hair mist', way(P.filter(([x]) => x < end))); }).reverse().join('');
  return { lay: 'aside', w: 1000, h: 960, say: `Three radio dishes on a plain. Cherry and strawberry look almost the same way, ${angle(cherry, strawberry)} degrees apart. Digital looks ${angle(cherry, digital)} degrees away from cherry.`,
    svg: plain + far(.7, ink('line', ray(D, 11)) + D.svg) + far(.84, S.svg) + C.svg, over: ink('loud line', ray(C, 10.6) + ray(S, 6.3)) + light(...C.end(10.6), 60) + light(...S.end(6.3), 46) + light(...D.end(11), 40),
    words: words([word(see([-4.4, -16.4, 0]), 'cherry', 'strong', '442 times near pie'), word(plus(see([13, 1.5, 0]), [1, [-12, 0]]), 'strawberry', 'strong', '60 times'), word([40, see([-21.5, 10, 0])[1]], 'digital', 'strong left', '5 times'), word([S.end(6.3)[0] - 42, S.end(6.3)[1] - 58], `${angle(cherry, strawberry)}°`, 'strong right', 'from cherry'), word([18, D.end(11)[1] - 32], `${angle(cherry, digital)}°`, 'strong left up', 'from cherry')]) };
}

// ---------- Stochastic Processes
/* A dish with thirty-two cells in its middle, and from each its line grows outwards: at every one of the twelve rings a cell dies, stays as it
   is, or splits, one time in four, one time in four, and otherwise. Red are the lines of which nothing is left */
function family() {
  const first = 32, G = 12, c = chance(36), grow = g => { const luck = g === G ? 0 : c(), kids = g === G || luck < .25 ? [] : luck < .5 ? [grow(g + 1)] : [grow(g + 1), grow(g + 1)]; return { g, kids, lives: g === G || kids.some(k => k.lives) }; }, all = many(first, () => grow(0)), dead = all.filter(t => !t.lives), alive = all.filter(t => t.lives), whole = t => [t, ...t.kids.flatMap(whole)];
  // every end gets a place of its own round the dish, one of a dead line a little more. A cell stands in the middle of those that come from it
  const need = t => t.need ??= max(t.lives ? .7 : 1.1, t.kids.reduce((n, k) => n + need(k), 0)), room = t => max(7, need(t) + 2), sum = all.reduce((n, t) => n + room(t), 0), wide = v => v / sum * TAU, even = i => (i + .5) / first * TAU;
  const place = (t, from) => { let at = from; for (const k of t.kids) { place(k, at); at += need(k); } t.a = t.kids.length ? t.kids.reduce((n, k) => n + k.a, 0) / t.kids.length : from + need(t) / 2; };
  let turn = 0; for (const t of all) { place(t, turn + (room(t) - need(t)) / 2); turn += room(t); }
  // all of it is turned until the lines lie as near as possible to their first cells, which stand evenly round the hub
  const lean = all.reduce((s, t, i) => s + wide(t.a) - even(i), 0) / first; all.flatMap(whole).forEach(t => { t.a = wide(t.a) - lean; }); all.forEach((t, i) => { t.a = even(i); });
  const see = camera({ eye: [0, -2.62, 2.2], at: [.02, -.06, 0], long: 1712, mid: [452, 438] }), R = g => g ? .355 + .58 * (g / G) ** .95 : .272, on = (r, a, z = 0) => see([r * cos(a), r * sin(a), z]), circle = (r, z = 0) => hoop(see, [0, 0, z], [0, 0, 1], r), f = v => String(round(v * 10) / 10);
  const limb = (p, k) => { const m = mix(R(p.g), R(k.g), .5), [[x, y], ...P] = [on(R(p.g), p.a), on(m, p.a), on(m, k.a), on(R(k.g), k.a)]; return `M${f(x)} ${f(y)}c${P.map(q => f(q[0] - x) + ' ' + f(q[1] - y)).join(' ')}`; }, limbs = (list, fits = () => true) => list.flatMap(whole).flatMap(t => t.kids.filter(fits).map(k => limb(t, k))).join(''), trunk = k => k.lives && need(k) > 14;
  const cells = alive.flatMap(whole), ends = cells.filter(t => t.g === G), lost = cells.filter(t => t.g < G && !t.kids.length);
  // the cells at the rim are short rods, each as wide as there is room for it: a white line on a dark one
  const sorted = {}; for (const t of ends) { const [p, q] = [t.a, t.a + wide(.7)].map(a => on(R(G), a)), w = Math.floor(max(2.2, min(6.4, hypot(q[0] - p[0], q[1] - p[1]) * .8)) * 2.5) / 2.5; (sorted[w] ??= []).push(way([p, on(R(G) + .032, t.a)])); }
  const rods = Object.entries(sorted).map(([w, d]) => ink('ball', d.join(''), `stroke-width="${w}"`) + ink('ball lit', d.join(''), `stroke-width="${f(max(1, w - 1.7))}"`)).join(''), seeds = dots(alive.map(t => on(R(0), t.a)));
  const dish = ink('shade line', circle(1.075, -.05)) + ink('tone line', circle(1.05)) + ink('lit line', circle(1.03)) + ink('hair', many(360, i => way([1, i % 10 ? 1.012 : 1.024].map(r => on(r, i / 360 * TAU)))).join('')) + ink('hair mist', many(G, g => circle(R(g + 1))).join('')), glass = ink('fine', circle(1.06, .13) + circle(1.03, .13)) + ink('hair mist', many(60, i => { const a = Math.PI * (1 + (i + .5) / 60); return way([on(1.06, a, -.02), on(1.06, a, .13)]); }).join(''));
  return { lay: 'aside', w: 1000, h: 900, say: `A round dish. In its middle lie ${first} cells, and from each its line branches outwards for twelve generations. ${dead.length} of the lines have died out, the others reach the rim with ${ends.length} cells.`,
    svg: dish + ink('hair', limbs(alive, k => !trunk(k))) + ink('line', limbs(alive, trunk)) + ink('body hair', rings(lost.map(t => [...on(R(t.g), t.a), 2.1]))) + rods + ladder((a, w) => on(.242 + .03 * w, a), steps(0, TAU, first), 0, 1, { n: 3, edge: 'fine' }) + ink('ball', seeds, 'stroke-width="9"') + ink('ball lit', seeds, 'stroke-width="6"') + glass + ink('fine', way([[560, 60], [538, 60], on(R(G) + .035, 1.4)])),
    over: ink('loud line', limbs(dead)) + ink('ball loud', dots(dead.map(t => on(R(0), t.a))), 'stroke-width="9"') + ink('loud fine', rings(dead.flatMap(whole).filter(t => t.g && !t.kids.length).map(t => [...on(R(t.g), t.a), 3.4]))),
    words: words([word([on(0, 0)[0], mix(on(.242, Math.PI / 2)[1], on(.242, -Math.PI / 2)[1], .5)], `${dead.length} of ${first}`, 'strong loud centre clear', 'died out'), word([566, 60], 'twelfth generation', 'left')]) };
}

/* Ninety minutes of a waiting line as a town on a bridge: as many storeys high as people are there, and the lowest one, in black and white, is
   being served. People fall on it like rain, wait, sink by a storey whenever somebody leaves, and drip off below. Both the rain that comes and the
   rain that goes follow no plan. On average about three people come every four minutes, and it takes a minute to serve one of them. In this throw
   as many come as go, so the line is as long in the end as it was at first */
function stream() {
  const T = 90, c = chance(17439), loose = chance(5), wait = r => -log(1 - c()) / r, all = [];
  // the line has gone on for a long time before minute 0
  for (let t = -500, free = -500; t < T;) { t += wait(.74); const begin = max(t, free); free = begin + wait(1); if (free > 0 && t < T) all.push({ in: t, begin, out: free }); }
  const comes = all.filter(p => p.in >= 0), goes = all.filter(p => p.out <= T), n = t => all.filter(p => p.in <= t && p.out > t).length, luck = chance(9);
  const see = camera({ eye: [20, -68, 26], at: [44, 0, 2.5], long: 1290, mid: [893, 606] }), h = 1.35, D = 3, top = 13.4, low = -9.5, front = (x, z) => see([x, 0, z]), roof = (x, y, k) => see([x, y, k * h]), wet = p => [p.out, D / 2, low];
  const times = [...new Set([0, ...comes.map(p => p.in), ...goes.map(p => p.out), T])].sort((a, b) => a - b), runs = times.slice(1).map((b, i) => ({ a: times[i], b, k: n((times[i] + b) / 2) }));
  // the way of one person through the line: a storey down whenever somebody before them leaves
  const path = p => { const from = max(0, p.in), ahead = all.filter(o => o.in < p.in && o.out > from), P = [[from, ahead.length]]; ahead.filter(o => o.out <= T).forEach((o, i) => P.push([o.out, ahead.length - i], [o.out, ahead.length - i - 1])); return [...P, [min(T, p.out), P.at(-1)[1]]]; };
  const water = ink('hair mist', many(30, i => { const y = -30 + i * 2.5 + i * i * .13; const [a, b] = [-90, 420].map(x => see([x, y, low])), end = 945 - loose() * 150, t = max(0, (a[1] - end) / (a[1] - b[1])); return way([a.map((v, i) => mix(v, b[i], t)), b]); }).join('')) + [['fine', .5], ['hair', 1.1], ['hair mist', 1.8]].map(([cls, r]) => ink(cls, goes.map(p => hoop(see, wet(p), [0, 0, 1], r)).join(''))).join('');
  // the bridge is a ruler too: a pair of legs every ten minutes, and ticks for all of them
  const legs = many(10, i => 90 - i * 10).map(x => [D - .5, .5].map(y => truss(see, [x, y, low], [x, y, -.7], .9, .9, 7)).join('') + ink('fine', way([see([x, .5, -.7]), see([x, D - .5, -.7])]))).join(''), slab = (u, v) => see([u, -.3, -v * .75]), deck = block(see, [-.4, -.3, -.75], [T + .4, D + .3, 0]);
  const bridge = legs + ink('shade fine', way(deck.side, true)) + ink('body fine', way(deck.top, true)) + ink('tone fine', way(deck.front, true)) + ink('hair', ticks(slab, steps(0, T, T), 0, .45)) + ink('fine', ticks(slab, steps(0, T, 18), 0, .75)) + ink('line', ticks(slab, steps(0, T, 9), 0, 1));
  const town = runs.slice().reverse().filter(r => r.k).map(({ a, b, k }) => { const side = (u, v) => see([b, u * D, v * h]); return ink('shade fine', patch(side, 0, 1, 0, k)) + ink('hair', ticks((u, v) => side(v, u), steps(0, k, k * 4), 0, 1)) + ink('tone fine', way([roof(a, 0, k), roof(b, 0, k), roof(b, D, k), roof(a, D, k)], true)) + ink('lit', way([front(a, 0), front(b, 0), roof(b, 0, k), roof(a, 0, k)], true)); }).join('')
    + ink('fine', all.map(p => way(path(p).map(([t, l]) => roof(t, 0, l + 1)))).join('') + runs.map(({ a, k }, i) => { const l = i ? runs[i - 1].k : 0; return k === l ? '' : way([roof(a, 0, k), roof(a, 0, l)]); }).join('')) + ink('dark', all.filter((p, i) => i % 2).map(p => patch((t, v) => front(t, v * h * .42), max(0, p.begin), min(T, p.out), 0, 1)).join(''));
  // one person is marked, the one who stays longest
  const one = comes.filter(p => p.out < T).sort((a, b) => b.out - b.in - a.out + a.in)[0], [others, gone] = [comes, goes].map(l => l.filter(p => p !== one)), drop = (t, z0, z1) => { const z = mix(z0, z1, .15 + .7 * luck()); return [...front(t, z), see.size([t, 0, z]) * .62]; }, from = front(one.in, top + 2.6);
  const rain = ink('hair', others.map(p => way([front(p.in, top + luck() * 3), roof(p.in, 0, n(p.in))])).join('') + gone.map(p => way([slab(p.out, 1), see(wet(p))])).join('')) + ink('lit fine', stars([...others.map(p => drop(p.in, n(p.in) * h + .5, top + 1)), ...gone.map(p => drop(p.out, low + .8, -1.4))]));
  const told = (put, every, come, go) => words([...many(10, i => i).filter(i => i % every === 0).map(i => word(put(see([i * 10, -.3, low - .5])), i < 9 ? String(i * 10) : '90 min', 'down soft')), word(come, String(comes.length), 'strong', 'come'), word(go, String(goes.length), 'strong', 'go')]);
  return { lay: 'across', text: { y: 84, two: true, foot: 615 }, cut: [0, 325], w: 1600, h: 960, say: `Ninety minutes of a waiting line, drawn as a town on a bridge, as high as people are waiting. ${comes.length} people fall on it like rain, ${goes.length} drip off it below, the ones as irregularly as the others. One of them is marked, and sinks through the line in ${round(one.out - one.in)} minutes.`,
    svg: named('town', water + bridge + town + rain), over: named('drop', ink('loud edge', way([from, ...path(one).map(([t, l]) => roof(t, 0, l + .5)), front(one.out, 0), see(wet(one))])) + ink('glow', stars([[...from, 15], [...see(wet(one)), 15]]))),
    words: told(p => p, 1, front(35.5, 4.4), front(35.5, -4.6)),
    tall: { w: 960, h: 740, svg: put('town', 0, -230, .6, 1), over: put('drop', 0, -230, .6, 1), words: told(moved(0, -230, .6, 1), 3, [110, 84], [600, 660]) } };
}

// ---------- Network Programming
/* The race of the chapter after one hour. The road is a ruler of 200 kilometres, and the disc in the car has rolled along half of it, whole. The
   cable on the masts brings 800,000 bits a second, so half of the 720 million bytes are there, and the disc at the end of the road is half
   written. A disc is written from the inside to the outside, and every square millimetre of it holds the same number of bytes. A phone gets a
   camera of its own, because circles cannot be pushed together */
function carcable() {
  const all = 720e6, there = 800000 * 3600 / 8 / all, km = v => v / 5, len = km(200), X = km(100), W = 1.5, R = 3.9, G = [43.9, 1.2, R + .15], up = [0, 0, 1], million = v => `${v / 1e6} million bytes`, land = hills(7);
  const scene = ({ eye, turn, long, mid, h, few, face, leave }) => {
    const c = chance(4), see = camera({ eye, at: plus(eye, [1, [-cos(turn * RAD), sin(turn * RAD), 0]]), long, mid }), top = (u, v) => see([u, v, 0]), air = p => min(1, max(.4, 1.25 - see.deep(p) / 62));
    // the plain, line behind line, and each hides what is behind it
    const high = (x, y) => (land(x / 5 + 30, y / 5 + 9) - .5) * min(.7, max(0, abs(y - 2) - 6) * .06) + max(0, y - 26) * .05 * land(x / 12 + 7, y / 40) - .3, plain = many(few ? 20 : 26, i => -11 + i * 1.6 + i * i * (few ? .1 : .05)).reverse().map(y => { const P = steps(-90, 74, few ? 60 : 90).map(x => [x * (1 + max(0, y) / 40) + 6, y, 0]).filter(p => see.deep(p) > 5).map(([x, y]) => see([x, y, high(x, y)])), end = h - 15 - c() * 170, low = P.filter(p => p[1] < h); return far(min(1, max(.3, 1.15 - (y + 13) / 74)), ink('body', way([...low, [low.at(-1)[0], h], [low[0][0], h]], true)) + ink('hair mist', way(P.filter(p => p[1] < end)))); }).join('');
    const road = ink('tone fine', patch(top, 0, len, -W, W)) + ink('shade fine', patch((u, z) => see([u, -W, -z]), 0, len, 0, .3)) + [-W, W - .36].map(v => ladder(top, steps(0, len, 20), v, v + .36, { edge: 'fine' })).join('') + ink('fine', many(few ? 50 : 100, (i, n = few ? .8 : .4) => patch(top, (i + .1) * n, (i + .55) * n, -.03, .03)).join('')) + ink('hair', ticks((u, v) => see([u, -W, -v]), steps(0, len, few ? 40 : 200), .3, u => abs(u / 2 - round(u / 2)) < .01 ? .62 : .44));
    // a disc round m that faces the way d, written up to here. The light lies on it in four fans of n lines
    const disc = (m, d, full, n, rim = 'line') => {
      const h = unit(cross(d, up)), v = cross(h, d), on = (t, a) => see(plus(m, [t * R * cos(a), h], [t * R * sin(a), v])), ring = (t, o = 0) => hoop(see, plus(m, [o * R, d]), d, t * R), [r0, r1] = [25 / 60, 58 / 60], end = part => sqrt(r0 * r0 + part * (r1 * r1 - r0 * r0)), fan = (a, wide, k) => many(k, i => { const t = a + ((i + .5) / k - .5) * wide; return way([on(r0, t), on(end(full), t)]); }).join('');
      return { h, v, end, on, svg: ink('shade line', ring(1, -.05)) + ink('tone ' + rim, ring(1)) + (full < 1 ? ink('hair mist', many(few ? 9 : 18, (i, k = few ? 10 : 19) => ring(end(full + (1 - full) * (i + 1) / k))).join('')) + ink('hair', ring(r1)) : '') + ink('lit fine', ring(end(full))) + ink('hair', many(n, i => ring(end(full * (i + .5) / n))).join('') + fan(.7, .8, n) + fan(.7 + Math.PI, .8, n) + fan(2.35, .34, n >> 1) + fan(2.35 + Math.PI, .34, n >> 1)) + ink('tone fine', ring(r0)) + ink('hair', [22, 18.5, 17].map(r => ring(r / 60)).join('')) + ink('body line', ring(7.5 / 60)) };
    };
    const goal = disc(G, unit(face), there, few ? 30 : 56), slab = block(see, [G[0] - 2.5, G[1] - 1.6, -.26], [G[0] + 2.5, G[1] + 1.4, .35]), stand = [slab.top, slab.side, slab.front].map((P, i) => ink(['lit fine', 'shade fine', 'tone fine'][i], way(P, true))).join('');
    // the other one rolls like a wheel, from the left to the right. Short lines behind it and a shadow under it say so
    const roll = disc([X, 0, R], [0, -1, 0], 1, few ? 18 : 34, 'edge loud'), swift = many(few ? 17 : 27, (i, k = few ? 17 : 27) => { const a = ((i + .5) / k - .5) * 2.7, x = X - R * cos(a) - .25, z = R + R * sin(a); return way([see([x, 0, z]), see([x - (.5 + 3.4 * c()) * cos(a) ** .5, 0, z])]); }).join(''), shadow = hatch(steps(0, TAU, 24).map(a => top(X + 1.1 + 2.1 * cos(a), .3 + .34 * sin(a))), 3, 60);
    // the cable hangs from mast to mast behind the road. Along the near wire run beads, evenly spaced: what is under way
    const Y = 4.4, Z = 4.8, span = 4, sag = u => { const t = (u % span) / span; return Z - 3 * t * (1 - t); }, wire = (x, y) => way(steps(x, x + span - .001, 20).map(u => see([u, y, sag(u)]))), thick = (x, k) => `stroke-width="${(see.size([x, Y, 3]) * k).toFixed(1)}"`;
    const masts = many(11, i => i * span).map(x => far(air([x, Y, 2]), truss(see, [x, Y, -.3], [x, Y, Z + .9], .8, .34, few ? 9 : 13) + truss(see, [x, Y - 1, Z + .2], [x, Y + 1, Z + .2], .3, .3, few ? 4 : 6) + ink('ball', dots([[x, Y - .9, Z], [x, Y + .9, Z]].map(see)), thick(x, .18)) + (x < len ? ink('fine', wire(x, Y - .9) + wire(x, Y + .9)) + ink('ball', dots(many(few ? 12 : 20, (i, k = few ? 12 : 20) => x + (i + .5) * span / k).map(u => see([u, Y - .9, sag(u)]))), thick(x + 2, few ? .2 : .15)) : ''))).join('');
    // it leaves the masts and ends where the disc is being written: on its left, at the edge of what is there
    const pen = plus(G, [R * goal.end(there), unit(plus([0, 0, 0], [goal.h[0] > 0 ? -1 : 1, goal.h], [.42, goal.v]))], [.05, unit(face)]), last = way(steps(0, 1, 24).map(t => see([mix(leave, pen[0], t), mix(Y - .9, pen[1], t), mix(sag(leave), pen[2], t) - 1.2 * t * (1 - t)])));
    return { see, svg: plain + masts + road + ink('hair', shadow) + roll.svg + stand + goal.svg + ink('line', last), over: ink('hair loud', swift) + light(...see(pen), 60) };
  };
  const wide = scene({ eye: [49.73, -17.29, 9.4], turn: 52.6, long: 1150, mid: [872, 318], h: 1010, face: [-.42, -1, 0], leave: len }), slim = scene({ eye: [58, -9, 12], turn: 25, long: 1000, mid: [392, 66], h: 950, face: [.22, -1, 0], leave: 37.2, few: true });
  const above = ({ see }, x, y, z) => plus(see([x, y, z]), [1, [0, -14]]), under = ({ see }, n, text = String(n), ...more) => word(see([km(n), -W, -1.25]), text, ...more);
  return { lay: 'across', text: { y: 84, two: true, foot: 640 }, cut: [0, 196], w: 1600, h: 1010, say: `A road of 200 kilometres, and beside it a cable on masts, after one hour. The disc in the car has rolled half of the way, with all its ${million(all)}. The cable has written half of such a disc, which stands at the end of the road.`,
    svg: wide.svg, over: wide.over, words: words([word(above(wide, X, 0, 2 * R), 'the car', 'strong up loud', `all ${million(all)}`), word(above(wide, G[0], G[1], G[2] + R), 'the cable', 'strong up', `${all * there / 1e6} of ${million(all)}`), under(wide, 0, '0', 'soft fine'), under(wide, 50, '50', 'soft fine'), under(wide, 100, '100 km', '', 'after one hour'), under(wide, 150, '150', 'soft fine'), under(wide, 200, '200', 'soft fine')]),
    tall: { w: 800, h: 950, svg: slim.svg + ink('hair', way([slim.see([X, -W, -1]), [80, 518]])), over: slim.over, words: words([word([49, 60], 'the car', 'strong left loud', `all ${million(all)}`), word(plus(above(slim, G[0], G[1], G[2] + R), [1, [16, -18]]), 'the cable', 'strong up', `${all * there / 1e6} of ${million(all)}`), under(slim, 0, '0', 'soft fine'), word([49, 540], '100 km', 'left', 'after one hour'), under(slim, 200, '200', 'soft fine')]) } };
}

/* Nine machines as the nine masts of a gasholder. Each counts what happens to it: a plate on the mast, as high as the number it got. Threads are
   messages, and carry the number of their sender along. Whoever gets one takes the larger of the two numbers and adds one. The marked chain
   leads from cause to cause, so its numbers only ever rise */
function clocks() {
  const M = 9, most = 13, c = chance(259863), count = Array(M).fill(0), events = [], mail = [];
  const add = (m, from) => { const before = events.findLast(e => e.m === m), n = max(count[m], from ? from.n : 0) + 1, heard = from?.n === n - 1; if (n > most) return; const e = { m, n, by: heard ? from : before, heard }; count[m] = n; events.push(e); return e; };
  for (let t = 1; max(...count) < most; t++) {
    for (const x of mail) if (!x.end && x.at <= t) x.end = add(x.to, x.start);
    const m = Math.floor(c() * M), start = add(m);
    if (start) mail.push({ start, to: (m + 1 + Math.floor(c() * (M - 1))) % M, at: t + 1 + Math.floor(c() * 2) });
  }
  const chain = []; for (let e = events.find(e => e.n === most); e; e = e.by) chain.unshift(e);
  // everything stands on a round floor with a rim in black and white
  const R = 9.4, dz = 1.2, top = most * dz + 1.5, w = .3, level = 8.2, up = [0, 0, 1], see = camera({ eye: [1.5, -28, level], at: [0, 0, 7.6], long: 915, mid: [500, 478] }), turn = i => (i / M + .022) * TAU, base = i => [R * cos(turn(i)), R * sin(turn(i))], spot = (m, n) => [...base(m), n * dz], on = (r, a, z) => see([r * cos(a), r * sin(a), z]), deep = i => see.deep([...base(i), 7]), ring = (r, z) => hoop(see, [0, 0, z], up, r), air = d => min(1, 1.3 - (d - 18) / 32);
  const floor = ink('shade line', ring(R + 1.6, -.8)) + ink('tone line', ring(R + 1.6, 0)) + ink('hair', many(89, i => way([0, -.8].map(z => on(R + 1.6, (i + 91) / 180 * TAU, z)))).join('')) + ladder((a, v) => on(R + 1 + .5 * v, a, 0), steps(0, TAU, 72), 0, 1, { n: 2, edge: 'fine' }) + ink('body fine', ring(R - 1.4, 0)) + ink('hair mist', ring(R - 1.7, 0) + ring(R, 0)), crown = ink('fine', ring(R, top) + ring(R, top - .7)) + ink('hair', way(steps(0, TAU, 180).map((a, k) => on(R, a, k % 2 ? top : top - .7))));
  // a mast is a lattice with four sides, of which one sees two
  const mast = i => {
    const [x, y] = base(i), a = turn(i), at = ([u, v], z) => see([x + (u * cos(a) - v * sin(a)) * w, y + (u * sin(a) + v * cos(a)) * w, z]), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], sides = Q.map((p, k) => [p, Q[(k + 1) % 4]]).filter(([p, q]) => { const [u, v] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return dot([u * cos(a) - v * sin(a), u * sin(a) + v * cos(a), 0], see.from([x, y, 8])) > 0; });
    return ink('shade fine', way(Q.map(p => at(p.map(v => v * 1.7), 0)), true)) + sides.map(([p, q], j) => ink(j ? 'body' : 'tone', way([at(p, 0), at(q, 0), at(q, top), at(p, top)], true)) + ink('hair', way(steps(0, top, 46).map((z, k) => at(k % 2 ? p : q, z)))) + ink('fine', way([at(p, 0), at(p, top)]) + way([at(q, 0), at(q, top)]))).join('');
  };
  // a plate. Those above our eyes show their lower side
  const plate = e => { const m = spot(e.m, e.n), low = plus(m, [-.18, up]), r = .66, white = ink('dark fine', hoop(see, m, up, r)), under = ink('shade fine', hoop(see, low, up, r)), lines = r => hoop(see, m, up, r) + (deep(e.m) < 26 ? many(24, k => { const a = k / 24 * TAU; return way([.66, .9].map(q => see(plus(m, [.66 * q, [cos(a), sin(a), 0]])))); }).join('') : ''); return m[2] > level ? white + under + ink('hair', hoop(see, low, up, r * .62)) : under + white + ink('hair night', lines(r * .62)); };
  const thread = (s, e, n = 18) => { const [a, b] = [spot(s.m, s.n), spot(e.m, e.n)]; return steps(0, 1, n).map(t => a.map((v, i) => mix(v, b[i], t) - (i === 2 ? 1.3 * t * (1 - t) : 0))); }, between = x => see.deep([0, 1, 2].map(i => mix(spot(x.start.m, 7)[i], spot(x.end.m, 7)[i], .5)));
  const parts = [...many(M, i => [deep(i), mast(i) + events.filter(e => e.m === i).map(plate).join('')]), ...mail.filter(x => x.end).map(x => { const P = thread(x.start, x.end).map(see); return [between(x), ink('fine', way(P)) + ink('ball', dots([P[9]]), 'stroke-width="6"')]; })].sort((a, b) => b[0] - a[0]).map(([d, s]) => far(air(d), s)).join('');
  // the marked chain. What a nearer mast hides of a thread is left out
  const shapes = many(M, i => { const [x, y] = base(i), k = w * 1.35 * see.size([x, y, 7]), [[a, b], [c, d]] = [0, top].map(z => see([x, y, z])); return Object.assign([[a - k, b], [a + k, b], [c + k, d], [c - k, d]], { deep: deep(i) + 1.2 }); }), link = e => behind(thread(e.by, e, 160).map(p => [...see(p), see.deep(p)]), shapes);
  const loud = chain.filter(e => e.by).map(e => e.heard ? link(e) : way([see(spot(e.m, e.by.n)), see(spot(e.m, e.n))])).join(''), inner = i => chain[i - 1]?.m === chain[i].m && chain[i + 1]?.m === chain[i].m;
  // a number stands beside its plate, on the outside, past any plate of another mast that reaches out there. The first one has the rim beside it and stands higher
  const label = (e, i) => { const [x, y] = see(spot(e.m, e.n)), out = x > 500 ? 1 : -1, clear = max(...events.map(o => { const [u, v] = see(spot(o.m, o.n)), away = (u - x) * out; return abs(v - y) < 16 && abs(away) < 40 ? away + see.size(spot(o.m, 7)) * .66 + 8 : 0; })); return word([x + out * clear, y - (e.n < 2 ? 13 : 0)], String(e.n), `loud ${out > 0 ? 'left' : 'right'}${inner(i) ? ' fine' : ''}${chain[i + 1]?.m === e.m && chain[i + 1].n === e.n + 1 ? ' close' : ''}`); };
  return { lay: 'aside', w: 1000, h: 960, say: `Nine lattice masts in a circle, one for each machine, with a plate for every number that it has counted. Threads between them are messages. A chain of ${most} plates is marked, on ${new Set(chain.map(e => e.m)).size} of the masts, and each has a number one larger than the one before.`,
    svg: floor + ink('hair mist', many(most, k => ring(R, (k + 1) * dz)).join('')) + crown + parts, over: ink('loud edge', loud) + light(...see(spot(chain.at(-1).m, most)), 64), words: words(chain.map(label)) };
}

// ---------- Machine Learning
/* Two groups of points in a hilly land, globes of glass on the left and spires on the right, and between them the widest street that fits. It is
   found here by turning the street a little, as long as that makes it wider. Then only a few points touch it, and those are twice as high: take
   all others away, and it would stay. The lines across it go from each of them to the other side, and its middle halves them */
function street() {
  const c = chance(19), sky = 366, eye = [-9, -36, 24], see = camera({ eye, at: [3.5, 24, 24], long: 1150, mid: [752, sky] }), points = [], lean = 15 * RAD, G = 7.7, half = 5.2, ragged = hills(5), land = hills(11);
  // the edge of each group runs in bays. It comes close to the other one at three places, two on the left and one on the right. A point lies a
  // along the clearing and b from its middle, on the side s
  const near = s => s < 0 ? [17, 70] : [38], bay = (a, s) => { const d = min(...near(s).map(q => abs(a - q))); return half + min(9, max(0, d - 1) * .36) * (.35 + .9 * ragged(a / 9 + 7, s * 5 + 9)) + min(5, d * .12); }, spot = (s, a, b) => [a * sin(lean) + s * b * cos(lean) - 6, a * cos(lean) - s * b * sin(lean)], add = (s, a, b) => points.push({ s, p: spot(s, a, b), r: 1.02 + c() * .3, h: 3.6 + c() * 1.6 });
  for (const s of [-1, 1]) near(s).forEach(a => add(s, a, half));
  for (let i = -3; i < 30; i++) for (let j = 0; j < 18; j++) for (const s of [-1, 1]) {
    const a = (i + (c() - .5) * .8 + j % 2 * .5) * G, b = bay(a, s) + .8 + (j + (j && (c() - .5) * .7)) * G * .96, [x, y] = see([...spot(s, a, b), 0]);
    // two glades are left for the words, one of them for narrow windows
    if (!(x > 150 && x < 480 && y > 800 && y < 1040 || x > 800 && x < 1080 && y > 860 && y < 1040 || j && c() < .16 || near(s).some(q => abs(a - q + 1) < 6 && b < half + 6))) add(s, a, b);
  }
  const all = points.filter(({ p }) => { if (see.deep([...p, 0]) < 14) return false; const [x, y] = see([...p, 0]); return x > -60 && x < 1660 && y < 1080 && y > sky + 17; });
  // how much room there is between the two groups for a street that runs this way
  const off = (p, q) => p[0] * cos(q) - p[1] * sin(q), [left, right] = [-1, 1].map(s => all.filter(t => t.s === s)), room = q => { const L = max(...left.map(t => off(t.p, q))), H = min(...right.map(t => off(t.p, q))); return { L, H, wide: H - L }; };
  let turn = lean; for (let step = .04; step > 1e-10; step /= 2) for (const k of [-3, -2, -1, 1, 2, 3]) if (room(turn + k * step).wide > room(turn).wide) turn += k * step;
  const { L, H, wide } = room(turn), mid = (L + H) / 2, at = (a, b) => see([a * sin(turn) + b * cos(turn), a * cos(turn) - b * sin(turn), 0]), hold = all.filter(t => abs(off(t.p, turn) - (t.s < 0 ? L : H)) < 1e-4), pale = y => min(1, max(.1, (y - sky + 8) / 230));
  // the land rises from the kerbs. high: how high it is somewhere
  const high = (x, y) => { const d = max(0, abs(off([x, y], turn) - mid) - wide / 2 - 1.4), k = min(1, d / 15); return k * k * (3 - 2 * k) * (land(x / 17 + 9, y / 17 + 9) * 6.4 - .8 + min(9, max(0, y - 40) * .05)); };
  // it is drawn in strips, from far to near, and each of them hides what is behind it: a line of the land, a piece of the street, and what stands there
  const rows = many(44, i => -17 + i * 2.35 + i * i * .062), strips = rows.map((y, i) => {
    const D = see.deep([0, y, 0]), x0 = eye[0] + (y - eye[1]) * .21, reach = D * .84, P = steps(x0 - reach, x0 + reach, i < 16 ? 60 : 40).map(x => [x, y, high(x, y)]), S = P.map(see), much = pale(see([0, y, 0])[1]);
    // the line stops at the street
    const [w, e] = [L - .1, H + .1].map(b => (b + y * sin(turn)) / cos(turn)), line = [P.filter(p => p[0] < w), P.filter(p => p[0] > e)].filter(l => l.length > 1).map(l => way(l.map(see))).join('');
    return { y, much, land: ink('body', way([...S, [S.at(-1)[0], S.at(-1)[1] + 240], [S[0][0], S[0][1] + 240]], true)) + ink(i < 20 && i % 4 === 0 ? 'hair' : 'hair mist', line) };
  });
  // the street in pieces, a field long: two kerbs in black and white, fine lines along it, and a broken one in the middle. Far away two fields are one
  const long = 2.4, cuts = [...many(60, k => -12 + k * long), ...many(44, k => 132 + k * 2 * long)], pieces = cuts.slice(1).map((b, k) => {
    const a = cuts[k], part = (p, q) => [mix(a, b, p), mix(a, b, q)];
    return { y: a * cos(turn) - mid * sin(turn), d: ink('body', patch(at, a, b, L, H)) + ink('hair mist', many(k < 40 ? 6 : 2, i => along(at, mix(L + 1.6, H - 1.6, i / (k < 40 ? 5 : 1)), a, b)).join('')) + ink('lit', [L, H - .9].map(v => patch(at, a, b, v, v + .9)).join('')) + ink('dark', patch(at, ...part(0, .5), L, L + .9) + patch(at, ...part(.5, 1), H - .9, H) + patch(at, ...part(.2, .7), mid - .09, mid + .09)) + ink('fine', [L, L + .9, H - .9, H].map(v => along(at, v, a, b)).join('')) };
  });
  // a globe on its mast, and a spire. What is far away has fewer lines
  const beam = (a, b, w, v, n) => { const e = unit(cross(plus(b, [-1, a]), see.from(a))), on = (t, q) => see(plus(a.map((o, i) => mix(o, b[i], t)), [q * mix(w, v, t), e])), ts = many(n + 1, i => 1 - (1 - i / n) ** 1.2); return { on, edge: way([on(0, -1), on(1, -1)]) + way([on(0, 1), on(1, 1)]), lace: (from, to) => way(ts.map((t, i) => on(t, i % 2 ? from : to))) + ts.slice(0, -1).map(t => way([on(t, from), on(t, to)])).join('') }; };
  const bulb = ({ p, r, h }) => {
    const z = high(...p), m = [...p, z + h + r], k = see.size(m), [x, y] = see(m), R = k * r, w = min(.4, .11 * h), post = beam([...p, z], [...p, z + h], w, w * .6, k > 22 ? 8 : k > 14 ? 5 : 3), line = (a, q = 0) => hoop(see, [m[0], m[1], m[2] + r * q], a, r * sqrt(1 - q * q)), up = [0, 0, 1];
    // it is dark where the light, from the left above, does not get to
    const dark = many(R > 26 ? 7 : R > 15 ? 5 : R > 9 ? 3 : 0, i => { const q = R * (.93 - i * (R > 15 ? .085 : .15)), [a, b] = [-.42 + i * .13, 2.05 - i * .16], f = v => v.toFixed(1); return `M${f(x + q * cos(a))} ${f(y + q * sin(a))}A${f(q)} ${f(q)} 0 0 1 ${f(x + q * cos(b))} ${f(y + q * sin(b))}`; }).join('');
    return { edge: post.edge + rings([[x, y, R]]), hair: (k > 9 ? post.lace(-1, 1) : '') + line(up) + (R > 9 ? line([1, .25, 0]) + line([.42, 1, 0]) : '') + (R > 16 ? line([-.55, .8, 0]) + line(up, .5) + line(up, -.5) : '') + dark, lit: rings([[x, y, R]]), tone: '' };
  };
  const spire = ({ p, r, h }) => {
    const z = high(...p), top = [...p, z + h * 2.05], k = see.size([...p, z]), body = beam([...p, z], top, r * .52, .02, k > 22 ? 12 : k > 14 ? 8 : 5), [tip, a, b, c] = [see(top), body.on(0, -1), body.on(0, .24), body.on(0, 1)], low = [b[0], b[1] + k * .16];
    return { edge: way([a, tip, c]) + (k > 9 ? way([a, low, c]) + way([tip, low]) : ''), hair: k > 9 ? body.lace(-1, .24) + many(k > 16 ? 5 : 3, (i, n = k > 16 ? 6 : 4) => way([[0, 1].map(j => mix(tip[j], mix(low[j], c[j], (i + 1) / n), .1 + i % 2 * .12)), [0, 1].map(j => mix(low[j], c[j], (i + 1) / n))])).join('') : '', lit: way([tip, a, low], true), tone: way([tip, low, c], true) };
  };
  const drawn = list => { const parts = list.map(t => (t.s < 0 ? bulb : spire)(t)), join = i => parts.map(q => q[i]).join(''), big = list[0].big; return ink('lit', join('lit')) + ink('shade', join('tone')) + ink(big ? 'fine' : 'hair', join('hair')) + ink(big ? 'line' : 'fine', join('edge')); };
  // what stands in one strip and does not touch goes into one path
  const stand = (from, to, much) => { const list = all.filter(t => t.p[1] >= from && t.p[1] < to).map(t => ({ ...t, big: hold.includes(t), ...(hold.includes(t) && { h: t.h * 2, r: t.r * 1.3 }) })).sort((p, q) => q.p[1] - p.p[1]); const groups = []; for (const t of list) { const x = see([...t.p, 0])[0], w = see.size([...t.p, 0]) * t.r * 1.1, g = groups.at(-1); g && !g.big && !t.big && g.all.every(o => abs(o.x - x) > o.w + w) ? g.all.push({ ...t, x, w }) : groups.push({ big: t.big, all: [{ ...t, x, w }] }); } return groups.map(g => far(g.big ? 1 : min(.94, much), drawn(g.all))).join(''); };
  const scene = strips.map((q, i) => { const next = i ? rows[i - 1] : -99; return far(q.much, q.land + pieces.filter(o => o.y < q.y + .01 && o.y >= next).sort((a, b) => b.y - a.y).map(o => o.d).join('')) + stand(next, q.y, q.much); }).reverse().join('');
  // the measures: from the foot of each of the three to the other kerb. Both halves are equally long
  const touch = hold.map(t => { const a = t.p[0] * sin(turn) + t.p[1] * cos(turn); return { here: at(a, t.s < 0 ? L : H), there: at(a, t.s < 0 ? H : L), middle: at(a, mid), quarter: [at(a, mix(L, mid, .5)), at(a, mix(mid, H, .5))], y: t.p[1], top: see([...t.p, high(...t.p) + (t.s < 0 ? t.h * 2 + t.r * 2.6 : t.h * 4.1)]), k: see.size([...t.p, 0]) }; }).sort((a, b) => a.y - b.y), number = all.length.toLocaleString('en'), away = (wide / 2).toFixed(1), told = [String(hold.length), 'strong loud left', `of ${number} points<br>hold the street`];
  return { lay: 'across', text: { y: 84, two: true, foot: 630 }, fades: 'below', cut: [0, 300], w: 1600, h: 960, say: `A hilly land with ${number} points, globes on the left and spires on the right, and a straight street between them, as wide as they let it be. Only ${hold.length} of them touch its edge.`,
    svg: named('land', scene), tall: { w: 800, h: 700, fades: 'below', svg: put('land', -350, -290), over: put('measures', -350, -290), words: words([word([476, 640], ...told)]) }, over: named('measures', ink('loud line', touch.map(t => way([t.here, t.there])).join('')) + ink('ball loud', dots(touch.flatMap(t => [t.here, t.there])), 'stroke-width="7"') + ink('glow', stars(touch.map(t => [...t.middle, 9]))) + touch.map(t => light(...t.top, t.k * 1.5, 'steel')).join('')),
    words: words([word([196, 856], ...told), ...touch.slice(0, 1).flatMap(t => t.quarter.map(q => word([q[0], q[1] - 6], away, 'up soft fine')))]) };
}

/* 210 points on a sheet, and nobody has said which belong together. Two guesses take turns: whose is every point, and where do the clouds lie.
   Every round is a storey, the first guess on top, where the three rings are still beside the groups. From the third round on threads go down
   from ring to ring, every third ring is drawn, and the last ones lie on the sheet. The violet threads follow the three middles, and the rod counts the rounds */
function clouds() {
  const c = chance(4), bell = () => sqrt(-2 * log(1 - c())) * cos(TAU * c()), P = [[2.4, 3, 1.2, .8, .5], [7.8, 3.4, .9, 1, -.4], [5.2, 7.4, 1.35, .8, -.2]].flatMap(([x, y, a, b, t]) => many(70, () => { const [u, v] = [bell() * a, bell() * b]; return [x + u * cos(t) - v * sin(t), y + u * sin(t) + v * cos(t)]; }));
  // a cloud: w how many of all points it has, m its middle, S how wide it is, whose[i] how much of point i belongs to it
  const likely = ({ w, m, S: [a, b, d] }, [x, y]) => { const D = a * d - b * b, u = x - m[0], v = y - m[1]; return w * exp(-(d * u * u - 2 * b * u * v + a * v * v) / D / 2) / sqrt(D); }, sum = f => P.reduce((s, p, i) => s + f(p, i), 0);
  const all = [[[2.1, 1.2], [3.6, 5.1], [.8, 7.8]].map(m => ({ w: 1 / 3, m, S: [1, 0, 1] }))];
  for (let far = 1; far > .02 || all.length < 5;) {
    const old = all.at(-1), R = P.map(p => { const q = old.map(k => likely(k, p)), s = q[0] + q[1] + q[2]; return q.map(v => v / s); });
    all.push(old.map((_, j) => { const whose = R.map(r => r[j]), n = sum((p, i) => whose[i]), m = [0, 1].map(k => sum((p, i) => whose[i] * p[k]) / n); return { w: n / P.length, m, whose, S: [[0, 0], [0, 1], [1, 1]].map(([a, b]) => sum((p, i) => whose[i] * (p[a] - m[a]) * (p[b] - m[b])) / n) }; }));
    far = max(...all.at(-1).map((k, j) => hypot(k.m[0] - old[j].m[0], k.m[1] - old[j].m[1])));
  }
  const N = all.length - 1, end = all[N], eye = [9, -18.35, 29.06], see = camera({ eye, at: [4.9, 4.9, 4.6], long: 1840, mid: [484, 474] }), dz = 11 / N, Z = k => (N - k) * dz, floor = (u, v) => see([u, v, 0]), n = 72, A = steps(0, TAU, n);
  // the ring round a cloud, r times as wide as it is, and the way that points out of it there
  const root = ({ S: [p, r, d] }) => { const a = sqrt(p), b = r / a; return [a, b, sqrt(d - b * b)]; }, spot = (k, t, r = 1.02) => { const [a, b, d] = root(k), [u, v] = [cos(t) * r, sin(t) * r]; return [k.m[0] + a * u, k.m[1] + b * u + d * v]; }, out = (k, t) => { const [a, b, d] = root(k), v = sin(t) / d, u = (cos(t) - b * v) / a, l = hypot(u, v); return [u / l, v / l]; };
  const near = (q, a) => { const [x, y] = spot(q, a), [u, v] = out(q, a); return u * (eye[0] - x) + v * (eye[1] - y) > 0; }, at = (k, j, a, z = 0) => see([...spot(all[k][j], a), Z(k) + z]);
  // a hoop falls into the half that is turned to us and the other one
  const halves = (q, make) => { const side = A.slice(0, n).map(a => near(q, a)), first = side.findIndex((v, i) => v && !side[(i || n) - 1]), turn = many(n + 1, i => A[(first + i) % n]), cut = turn.findIndex((a, m) => m && !near(q, a)); return [turn.slice(cut), turn.slice(0, cut + 1)].map(make); };
  const hoop = (k, j) => halves(all[k][j], half => way([...half.map(a => at(k, j, a, .1)), ...half.map(a => at(k, j, a, -.1)).reverse()], true));
  const tower = j => {
    const rows = many(N - 2, i => i + 3), shown = rows.filter(k => k % 3 === 0), strings = [[], []];
    // more threads where no light reaches
    for (const a of steps(0, TAU, 60).slice(1)) if (round(a / TAU * 60) % 2 || (u => .8 * u[0] - .5 * u[1] > .1)(out(end[j], a))) { let line = [], was; for (const k of rows) { const now = near(all[k][j], a), p = at(k, j, a); if (line.length && now !== was) { strings[+was].push([...line, p]); line = []; } line.push(p); was = now; } strings[+was].push(line); }
    const hoops = shown.slice(0, -1).map(k => hoop(k, j)), front = shown.slice(1).map((k, i) => { const half = halves(all[k][j], h => h)[1].filter((_, i, l) => i % 4 === 0 || i === l.length - 1); return way([...half.map(a => at(shown[i], j, a)), ...half.map(a => at(k, j, a)).reverse()], true); }).join('');
    return ink('hair mist', strings[0].map(l => way(l)).join('')) + ink('tone hair', hoops.map(h => h[0]).join('')) + ink('lit', front, 'fill-opacity=".5"') + ink('hair', strings[1].map(l => way(l)).join('')) + ink('lit fine', hoops.map(h => h[1]).join(''));
  };
  // the sheet with the points, each tied to its cloud
  const [x0, x1, y0, y1] = [-1.4, 11.4, -.9, 10.9], edge = (u, v) => see([u, y0, -v]), own = P.map((p, i) => [0, 1, 2].sort((a, b) => end[b].whose[i] - end[a].whose[i])[0]), points = P.map((p, i) => [...floor(...p), own[i]]).sort((p, q) => p[1] - q[1]), circle = (q, r) => way(A.slice(1).map(a => floor(...spot(q, a, r))), true);
  const sheet = ink('tone', patch(floor, x0, x1, y0, y1)) + ink('hair mist', ticks(floor, steps(0, 10, 10), y0, y1) + many(11, i => along(floor, i, x0, x1)).join('')) + ladder((u, v) => floor(u, y0 + v * .28), steps(x0, x1, 32), 0, 1, { edge: 'fine' }) + ladder((u, v) => floor(x0 + v * .28, u), steps(y0 + .28, y1, 28), 0, 1, { edge: 'fine' }) + ink('shade', patch(edge, x0, x1, 0, .3)) + ink('hair', shade(edge, steps(x0, x1, 150), 0, .3, { seed: 2 })) + ink('line', patch(floor, x0, x1, y0, y1) + patch(edge, x0, x1, 0, .3))
    + end.map((q, j) => ink('lit fine', circle(q, 2.6)) + ink('hair', [.5, 1.5, 2.05].map(r => circle(q, r)).join('') + P.map((p, i) => own[i] === j ? way([floor(...p), floor(...q.m)]) : '').join('')) + ladder((a, v) => floor(...spot(q, a, 1.02 + (v - .5) * .12)), steps(0, TAU, 36), 0, 1, { n: 2, edge: 'fine' })).join('') + ink('ball', dots(points), 'stroke-width="9.6"') + ['lit', 'shade'].map((v, j) => ink('ball ' + v, dots(points.filter(p => p[2] === j)), 'stroke-width="7"')).join('');
  const rod = (z, v) => see([x1 - .3 - v * .3, y1 - .3, z]), pole = ladder(rod, many(N + 1, k => Z(N - k)), 0, 1, { edge: 'fine' }) + ink('fine', ticks(rod, [0, 10, 20, N].map(Z), 1.2, 1.9));
  const first = ink('lit fine', many(3, j => hoop(0, j)[0]).join('')) + ink('lit line', many(3, j => hoop(0, j)[1]).join('')), threads = many(3, j => way(all.map((k, i) => see([...k[j].m, Z(i)])))).join(''), beads = many(3, j => all.filter((_, i) => i % 3 === 0).map((k, i) => see([...k[j].m, Z(i * 3)]))).flat();
  return { lay: 'aside', w: 1000, h: 960, say: `${P.length} points on a sheet, and above it three towers of threads and rings. Every storey is one round of guessing where the three clouds lie. At the top the rings are still beside the groups, after ${N} rounds each of them lies round one group.`,
    svg: sheet + pole + [2, 0, 1].map(tower).join('') + first, over: ink('loud line', threads) + ink('ball loud', dots(beads), 'stroke-width="5"') + end.map(q => light(...floor(...q.m), 34)).join(''),
    words: words([...[[0, 'first guess', ''], [10, '10', ' soft'], [20, '20', ' soft']].map(([k, text, cls]) => word(rod(Z(k), 2.4), text, 'right' + cls)), word(rod(Z(N), -1.4), `${N}<br>rounds`, 'left')]) };
}

// ---------- Computer Systems
/* A loop inside a loop, as a roller coaster: five times round, then on, and all that three times. After every turn a rule has to guess whether the
   track goes round again. Where it guesses wrong, a piece of track leads into nothing. The rule behind expects what happened last time. The one
   in front changes its mind only after two misses. Both are followed here from one round to the next */
function forgives() {
  const L = 5, rounds = 3, r = 3.35, p = 3, gap = 8.5, g = .55, base = -1.5, see = camera({ eye: [-6.83, -52.28, 28.65], at: [.35, -33.82, 25.88], long: 1829.2, mid: [640, 130] }), start = q => q * (L * p + gap) + 1, near = see.deep([0, 0, 0]), air = v => min(1, max(.42, 1 - (see.deep(v) - near) / 95));
  // sure: 0 and 1 expect that the track goes on, 2 and 3 that it goes round again. The first round only lets the rules settle
  const last = [], sure = []; let was = 0, s = 3;
  for (let i = 0; i < (rounds + 1) * L; i++) { const again = +((i + 1) % L > 0); last.push(was !== again); was = again; sure.push(+(s > 1) !== again); s = max(0, min(3, s + (again ? 1 : -1))); }
  const wrong = [last, sure].map(m => m.slice(L)), loop = (x0, k, t) => { const a = t * TAU; return [x0 + (k + t) * p + r * sin(a), -.95 * sin(a), r * (1 - cos(a))]; }, up = (p, q) => unit(cross(unit(plus(q, [-1, p])), [0, 1, 0])), parts = [], loud = [];
  // a piece of track along f: two rails with ties, and a third one under them. In short pieces, so that what is near hides what is far
  const track = (f, n, y, pieces, ghost) => {
    const P = many(n + 1, i => plus(f(i / n), [y, [0, 1, 0]])), at = (i, o, d = 0) => see(plus(P[i], [o * g, [0, 1, 0]], [-d, up(P[max(0, i - 1)], P[min(n, i + 1)])])), [a, b, c] = [[-1], [1], [0, .5]].map(q => P.map((_, i) => at(i, ...q))), m = n / pieces, cls = ghost ? ' loud' : '';
    for (let i = 0; i < n; i += m) {
      const e = i + m, h = i + (m >> 1), part = A => A.slice(i, e + 1), above = (a[e][0] - a[i][0]) * (b[h][1] - a[h][1]) < (a[e][1] - a[i][1]) * (b[h][0] - a[h][0]);
      (ghost ? loud : parts).push([see.deep(P[h]), ghost ? 1 : air(P[h]), (ghost ? '' : ink(above ? 'lit' : 'shade', way([...part(a), ...part(b).reverse()], true))) + ink('hair' + cls, many(m + 1, k => k % 2 ? '' : way([a, c, b].map(A => A[i + k]))).join('') + way(part(c)) + many(m, k => way([a[i + k], b[i + k]])).join('')) + ink((see.size(P[h]) > 24 ? 'line' : 'fine') + cls, way(part(a)) + way(part(b)))]);
    }
  };
  // a train of seven cars on turn k, each a small block that leans with the track
  const train = (x0, k, y) => many(7, i => {
    const f = t => plus(loop(x0, k, t), [y, [0, 1, 0]]), t = .16 + i * .05, m = f(t), n = up(f(t - .01), f(t + .01)), u = unit(plus(f(t + .01), [-1, f(t - .01)])), at = (a, b, c) => plus(m, [a * .44, u], [b * .36, [0, 1, 0]], [.14 + c * .56, n]), Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    const sides = [Q.map(q => [...q, 1]), Q.map(q => [...q, 0]), ...Q.map((q, i) => { const w = Q[(i + 1) % 4]; return [[...q, 0], [...w, 0], [...w, 1], [...q, 1]]; })].map(F => F.map(q => at(...q))).map(F => { const c = [0, 1, 2].map(i => (F[0][i] + F[2][i]) / 2); return { F: F.map(see), deep: see.deep(c), seen: dot(plus(c, [-1, at(0, 0, .5)]), see.from(c)) > 0 }; }).filter(s => s.seen).sort((a, b) => b.deep - a.deep), [a, b, c, d] = sides.at(-1).F, wall = (u, v) => [0, 1].map(k => mix(mix(a[k], b[k], u), mix(d[k], c[k], u), v));
    parts.push([see.deep(m) - .5, 1, sides.map((s, i) => ink(i === sides.length - 1 ? 'dark fine' : 'lit fine', way(s.F, true))).join('') + ink('hair night', along(wall, .45, .12, .88) + ticks(wall, [.32, .5, .68], .45, .86))]);
  });
  wrong.forEach((miss, m) => {
    const y = m ? 0 : 21, fine = m ? [48, 40, 32] : [32, 32, 24];
    for (let q = 0; q < rounds; q++) {
      const x0 = start(q), way0 = q ? gap : 16;
      track(t => [x0 - way0 + t * way0, 0, 0], q ? 16 : 28, y, 2);
      for (let k = 0; k < L; k++) {
        const x = x0 + (k + .5) * p, high = 2 * r + .7;
        track(t => loop(x0, k, t), fine[q], y, 8);
        parts.push([see.deep([x, y + 2.1, 3]) + .3, air([x, y + 2.1, 3]), truss(see, [x, y + 2.1, base], [x, y + 2.1, high], .62, .4, 13, { ties: false }) + ink('fine', way([see([x, y + 2.1, high]), see([x, y, 2 * r + .3])]))]);
        // after the last turn it had expected one more, after any other that the track goes on
        if (miss[q * L + k]) { const f = k === L - 1 ? t => loop(x0, L, t * .46) : t => [x0 + (k + 1) * p + t * 7.6, -2 * min(1, t * 2.6) ** .8, 0], e = plus(f(1), [y, [0, 1, 0]]); track(f, 18, y, 1, true); loud.push([0, 1, light(...see(e), see.size(e) * 1.25)]); }
      }
    }
    track(t => [start(rounds) - gap + t * 60, 0, 0], 60, y, 1);
    train(start(0), 1, y);
  });
  const c = chance(3), ground = many(23, i => { const y = -24 + i * 2.1 + i * i * .1; return far(min(1, max(.25, 1.1 - (y + 24) / 170)), ink('hair mist', many(5, () => { const x = -70 + c() * 260, l = 20 + c() * 90, [a, b] = [x, x + l].map(x => see([x, y, base])); return b[0] > 790 && b[1] < 300 ? '' : way([a, b]); }).join(''))); }).join(''), sort = list => list.sort((a, b) => b[0] - a[0]).map(([, much, s]) => much < 1 ? far(much, s) : s).join(''), count = wrong.map(m => m.filter(Boolean).length / rounds), often = count.map(n => ['never', 'once', 'twice'][n] ?? `${n} times`);
  const told = (a, b) => words([word(a, String(count[0]), 'strong loud left', 'wrong guesses a round,<br>expecting the last way again'), word(b, String(count[1]), 'strong loud left', 'wrong guess a round,<br>waiting for two misses')]);
  return { lay: 'across', text: { y: 84, two: true, foot: 640 }, cut: [0, 200], w: 1600, h: 900, say: `Two roller coasters, one behind the other, each with three rounds of five turns. Where a rule guesses the way wrong, a piece of track leads into nothing: ${often[0]} a round on the one behind, which expects the last way again, and ${often[1]} a round on the one in front, which waits for two misses.`,
    svg: named('coasters', ground + sort(parts)), over: named('misses', sort(loud)), words: told([124, 294], [1100, 800]),
    tall: { w: 960, h: 880, fades: 'below', svg: put('coasters', 0, -110, .6, 1), over: put('misses', 0, -110, .6, 1), words: told([59, 60], [520, 716]) } };
}

/* A table of sixteen by sixteen numbers, twice, and far behind it the memory, a hall with a door for every line of the table. A trip brings a
   whole line. On the left somebody goes along the rows: a line stays until all of it is used. On the right somebody goes down the columns, and
   when a line is wanted again it is gone. The first sixteen numbers are marked on both sides */
function rows() {
  const N = 16, see = camera({ eye: [0, -42.4, 26.6], at: [0, -23.1, 21.4], long: 1062, mid: [486, 378] }), store = 78, door = v => (v - 7.5) * 2.5;
  const table = (x0, whole) => {
    const at = (u, v, z = 0) => see([x0 + u, v - 9, z]), edge = (u, v) => at(u, -.5, -v), side = (u, v) => at(whole ? N + .4 : -.4, u, -v), marked = whole ? ([, v]) => !v : ([u]) => !u;
    // a trip begins behind the roof of the hall, goes high through the air, and ends on the table
    const trip = (u, v) => way(steps(.05, 1, 30).map(t => at(mix(door(v) - x0, u + .5, t), mix(store + 17, v + .5, t), mix(2, .7, t) + (17 + (whole ? 0 : u * .5) + v * .1) * 4 * t * (1 - t)))), trips = whole ? many(N, v => [0, v]) : many(N * N, i => [i % N, Math.floor(i / N)]), first = trips.filter(marked), others = trips.filter(q => !marked(q)), arcs = list => list.map(q => trip(...q)).join('');
    const board = ink('shade fine', patch(side, -.5, N + .5, 0, 1.1)) + ink('body fine', patch(at, -.4, N + .4, -.5, N + .5)) + ladder(edge, steps(-.4, N + .4, N), 0, .45, { edge: 'fine' }) + ink('shade fine', patch(edge, -.4, N + .4, .45, 1.1)) + ink('hair', shade(edge, steps(-.4, N + .4, 130), .45, 1.1, { loose: .6, seed: 3 })), box = (u, v, l) => block(see, [x0 + u, v - 8.84, 0], [x0 + u + l, v - 8.16, .5]);
    // what has come: whole lines on the left, single numbers on the right
    const lines = many(N, i => N - 1 - i).map(v => {
      if (whole) { const k = box(.1, v, N - .2); return ink(v ? 'lit fine' : 'dark fine', way(k.top, true)) + ink('tone fine', way(k.front, true)) + ink(v ? 'hair' : 'hair night', many(N - 1, u => way([at(u + 1, v + .16, .5), at(u + 1, v + .84, .5)])).join('')); }
      const all = many(N, u => box(u + .16, v, .68)); return ink('lit hair', all.slice(1).map(k => way(k.top, true)).join('')) + ink('dark hair', way(all[0].top, true)) + ink('tone hair', all.map(k => way(k.front, true) + way(k.side, true)).join(''));
    }).join('');
    return { n: trips.length, at, svg: board + lines, arcs: ink('hair', arcs(others.filter(([u]) => u % 3 === 0))) + ink('hair mist', arcs(others.filter(([u]) => u % 3))), loud: ink('loud fine', arcs(first)) + ink('ball loud', dots(first.map(([u, v]) => at(u + .5, v + .5, .6))), 'stroke-width="7"') };
  };
  // the hall has a saw-tooth roof
  const x0 = door(0) - 2, x1 = door(N - 1) + 2, h = 5.2, f = (u, z, y = 0) => see([u, store + y, z]), walls = block(see, [x0, store, 0], [x1, store + 9, h]), step = (x1 - x0) / N, roof = many(N, i => { const a = x0 + i * step, b = a + step, P = [f(a, h), f(a, h + 2.2), f(b, h)]; return ink('tone hair', way([P[1], P[2], f(b, h, 9), f(a, h + 2.2, 9)], true)) + ink('body hair', way(P, true)) + ink('hair', hatch(P, 2.4, 90)); }).join('');
  const hall = ink('tone fine', way(walls.top, true)) + roof + ink('body fine', way(walls.front, true)) + ink('hair', many(7, i => along(f, 3.6 + i * .24, x0, x1)).join('')) + ink('dark', many(N, v => patch(f, door(v) - .8, door(v) + .8, 0, 3)).join('')) + ink('hair night', many(N, v => many(4, i => along(f, .5 + i * .6, door(v) - .8, door(v) + .8)).join('')).join(''));
  const c = chance(8), plain = many(30, i => -30 + i * 2.6 + i ** 2.2 * .16).map(y => { const [, v] = see([0, y, 0]); return far(min(1, max(.25, 1.05 - (y + 24) / 210)), ink('hair mist', v < 930 ? way([[0, v], [985 - c() * 190, v]]) : '')); }).join(''), A = table(-17.2, true), B = table(1.2, false);
  return { lay: 'aside', w: 1000, h: 960, say: `Two tables of ${N} by ${N} numbers, and far behind them a hall, the memory. Arcs are trips from there. Along the rows ${A.n} trips bring all the numbers, a whole line each. Down the columns every number needs a trip of its own, ${B.n} of them.`,
    svg: plain + far(.85, hall) + A.svg + B.svg + A.arcs + B.arcs, over: A.loud + B.loud, words: words([[A, 'along the rows'], [B, 'down the columns']].map(([t, how]) => word([t.at(N / 2, -2.7)[0], 905], `${t.n} trips`, 'strong', how))) };
}

// ---------- Data Structures
/* A ring of sixteen places as a big wheel with sixteen cabins, twice. On the left everybody is on board and the cabins are lit, on the right nobody
   is. The two hands are the front and the back of the queue. On both wheels they stand at the same cabin, so they alone do not say which is which */
function full() {
  const N = 16, R = 10, hub = 12.6, turn = 58 * RAD, up = [0, 0, 1], see = camera({ eye: [0, -41, 4.4], at: [0, 0, 4.4], long: 1148, mid: [800, 706] }), near = 41;
  const wheel = (s, taken) => {
    // t runs along the wheel, n out of it towards us. a is a turn from the top, o how far in front of its middle
    const C = [s * 16.1, 0, hub], t = [-s * cos(turn), sin(turn), 0], n = [-s * sin(turn), -cos(turn), 0], spot = (r, a, o = 0) => plus(C, [r * sin(a), t], [r * cos(a), up], [o, n]), on = (...q) => see(spot(...q)), ring = (r, o) => hoop(see, plus(C, [o, n]), n, r), a = k => k / N * TAU;
    const rim = o => ink('hair', way(many(8 * N + 1, i => on(i % 2 ? R : R - .6, a(i / 8), o)))) + ink('fine', ring(R, o) + ring(R - .6, o)), spokes = (o, h) => ink('hair', many(2 * N, i => way([on(1.4, a((i + (i % 2 ? .85 : -.85)) / 2), h), on(R - .6, a(i / 2), o)])).join(''));
    // a cabin hangs from the rim and stays upright
    const cabin = p => {
      const b = turned(see, p, [[.5, -2.02], [.64, -1.8], [.66, -1.2], [.62, -.92], [.76, -.84], [.44, -.58], [.09, -.46]], 3), post = (r0, z0, r1, z1, vs) => { const [A, B] = [b.ring(r0, z0), b.ring(r1, z1)]; return vs.map(v => way([A, B].map(l => l[round(v * 18)]))).join(''); }, night = taken ? ' night' : '';
      return ink('fine', way([see(plus(p, [.5, n])), see(plus(p, [-.5, n]))]) + way([see(p), see(plus(p, [-.48, up]))])) + ink(taken ? 'dark fine' : 'body fine', way(b.edge, true)) + ink('hair' + night, [[.76, -.84], [.65, -1.36], [.62, -1.86]].map(q => way(b.ring(...q))).join('') + post(.62, -.92, .65, -1.36, [.1, .3, .5, .7, .9]) + (taken ? post(.65, -1.36, .62, -1.86, [.62, .68, .74, .8, .86, .92, .97]) : ''));
    };
    const cabins = many(N, k => spot(R, a(k))).sort((p, q) => see.deep(q) - see.deep(p)), some = f => cabins.filter(f).map(cabin).join('');
    // it stands on four legs, each on a block, and carries a dial with a tick for every quarter of a place
    const leg = (o, e) => { const [x, y] = plus(C, [e * 5.4, t], [o * 3, n]), b = block(see, [x - .8, y - .8, 0], [x + .8, y + .8, .55], s > 0); return truss(see, [x, y, .5], plus(C, [o * 1.4, n], [e * .3, t]), .95, .5, 24) + ink('shade fine', way(b.side, true)) + ink('body fine', way(b.top, true)) + ink('tone fine', way(b.front, true)) + ink('hair', hatch(b.front, 4, 90)); };
    const face = 1.45, axle = drum(see, plus(C, [-1.5, n]), plus(C, [1.6, n]), .6), dial = ink('shade line', ring(2.3, face - .4)) + ink('body line', ring(2.3, face)) + ink('fine', ring(1.88, face)) + ink('hair', many(N * 4, i => way([on(2.3, a(i / 4), face), on(i % 4 ? 2.1 : 1.88, a(i / 4), face)])).join(''));
    const hand = v => way([[2.32, v - .03], [5, v * .6 - .035], [R - 1.3, v * .22], [5, v * .6 + .035], [2.32, v + .03]].map(([r, b]) => on(r, b, 1.1 - r * .06)), true);
    return { C, middle: on(0, 0, face), over: ink('glow', hand(-.2)) + ink('loud line', hoop(see, plus(C, [R - 1.22, up]), [0, 1, 0], 1.32)),
      svg: leg(-1, -1) + leg(-1, 1) + spokes(-.5, -1) + rim(-.5) + ink('hair', many(N * 4, i => way([on(R, a(i / 4), -.5), on(R, a(i / 4), .5)])).join('')) + some(p => see.deep(p) > near) + ink('tone fine', patch(axle.at, 0, 1, 0, 1, 1, 8)) + spokes(.5, 1) + rim(.5) + ink('ball', dots(many(N * 3, i => i).filter(i => i % 3).map(i => on(R, a(i / 3), .5))), 'stroke-width="2.6"')
        + ladder((k, v) => on(6.3 + v * .36, a(k - .5), .3), steps(0, N, N), 0, 1, { n: 6, edge: 'fine' }) + some(p => see.deep(p) <= near) + leg(1, -1) + leg(1, 1) + dial + ink('dark', hand(.2)) };
  };
  // the quay in front, paved, and from its middle a pier with lamps, out to sea
  const W = 4.6, edge = 13, last = 600, at = (x, y, z = 0) => see([x, y, z]), c = chance(5), courses = [...many(20, i => -33 + i * 1.32 + i * i * .06).filter(y => y < edge), edge], quay = ink('body', patch(at, -60, 60, -33, edge)) + ink('hair mist', courses.map(y => way([at(-60, y), at(60, y)])).join('') + courses.slice(1).flatMap((y, i) => many(17, j => { const x = (j - 8) * 7 + i % 2 * 3.5 + c() * .8; return way([at(x, courses[i]), at(x, y)]); })).join(''));
  const pier = ink('body', patch(at, -W, W, edge, last)) + ink('hair mist', many(46, i => edge + i * 1.3 + i * i * .16).map(y => way([at(-W, y), at(W, y)])).join('')) + ink('fine', [-W, W].map(x => way([at(x, edge), at(x, last)])).join('')), bars = (a, b) => [1.1, .6].map(z => way([at(...a, z), at(...b, z)])).join(''), post = (x, y, z = 1.1) => way([at(x, y), at(x, y, z)]), lamps = many(7, i => edge + i * 17 + i * i * 6).reverse();
  const rails = [-1, 1].map(s => many(15, i => post(s * W, edge + i * 5 + i * i * .7)).join('') + bars([s * W, edge], [s * W, last]) + many(26, i => post(s * (W + i * 1.7), edge)).join('') + bars([s * W, edge], [s * 60, edge]) + lamps.map(y => post(s * W, y, 4.7)).join('')).join(''), lights = lamps.map(y => ink('ball', dots([-W, W].map(x => at(x, y, 4.9))), `stroke-width="${max(1.6, see.size([0, y, 4]) * .42).toFixed(1)}"`)).join('');
  const sea = many(20, i => many(9, () => { const x = c() * 1600, y = 709 + 92 * (i / 19) ** 1.5, l = (5 + c() * 40) * (.3 + i / 19); return abs(x - 800) < (y - 706) * 1.1 + 16 ? '' : way([[x - l, y], [x + l, y]]); }).join('')).join(''), both = [wheel(-1, true), wheel(1, false)];
  const names = ['wheel-taken', 'wheel-empty'], shift = [[0, -74], [-780, 436]], count = i => i ? '0' : String(N), top = both.map(({ C }) => see(plus(C, [R + .95, up])));
  return { lay: 'across', text: { x: 588, y: 92, wide: 428, foot: 290 }, cut: [0, 98], fades: 'below', w: 1600, h: 940, say: `Two big wheels at the sea, with ${N} cabins each. On the left one all of them are taken and lit, on the right one all are empty. Yet the two hands, front and back, point at the same cabin on both.`,
    svg: ink('hair mist', way([[0, 706], [1600, 706]]) + sea) + pier + ink('hair', rails) + lights + quay + both.map((b, i) => named(names[i], b.svg)).join(''), over: both.map((b, i) => named(names[i] + '-hands', b.over)).join(''), words: words(both.flatMap(({ middle }, i) => [word(middle, count(i), 'strong', 'taken'), word(top[i], 'front and back', 'up')])),
    // on a phone the empty one stands before the other, a little lower. Its dials are too small for words, which stand in the free corners
    tall: { w: 820, h: 1350, svg: names.map((id, i) => put(id, ...shift[i])).join(''), over: names.map((id, i) => put(id + '-hands', ...shift[i])).join(''),
      words: words([word(moved(...shift[0])(top[0]), 'front and back', 'up'), word([590, 118], count(0), 'left strong', 'taken'), word([806, 540], 'front and back', 'right'), word([40, 1010], count(1), 'left strong', 'taken')]) } };
}

/* A shuffled shelf, and below it the same books, the tallest first. Every book hangs on a thread that leads to its place. Two threads cross once
   if their books stand the wrong way round, and not at all if they do not. An exchange of two neighbours undoes one crossing at most. The book
   with the longest way is marked */
function swaps() {
  const n = 44, c = chance(11), order = many(n, i => i); for (let i = n - 1; i; i--) { const j = Math.floor(c() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const place = many(n, i => order.indexOf(i)), pairs = many(n, i => many(i, j => [j, i])).flat().filter(([a, b]) => place[a] > place[b]), trip = i => abs(place[i] - i), long = many(n, i => i).reduce((a, b) => trip(b) > trip(a) ? b : a);
  const books = many(n, i => ({ h: mix(4.1, 1.7, (i / (n - 1)) ** .9), w: .36 + c() * .26, d: 1.7 + c() * .5, kind: Math.floor(c() * 5) })), total = books.reduce((s, b) => s + b.w, 0), shelf = (list, z) => { let x = 0; return list.map(i => { const b = { ...books[i], x, z }; x += b.w; return b; }); };
  const eye = [1.6, -21, 11.2], high = 11.3, see = camera({ eye, at: [9.3, 0, 6.9], long: 1050, mid: [500, 452] }), upper = shelf(order, high), lower = shelf(many(n, i => i), 0), r1 = high - .75, r2 = 5;
  const book = ({ x, z, w, h, d, kind }) => {
    const left = x > eye[0], a = x + .015, b = x + w - .015, k = block(see, [a, 0, z], [b, d, z + h], left), back = (u, v) => see([mix(a, b, u), 0, z + v * h]), side = (u, v) => see([left ? a : b, u * d, z + v * h]), white = kind === 3, title = [[.2, .45], [.55, .74], [.3, .7], [.4, .7], [.2, .5]][kind];
    return ink('shade fine', way(k.side, true)) + ink('hair', many(5, i => across(side, (i + .6) / 5.2, .02, .98)).join('')) + ink('tone fine', way(k.top, true)) + ink('hair', many(4, i => { const y = (i + .7) / 4.6 * d; return way([see([a, y, z + h]), see([b, y, z + h])]); }).join('')) + ink((white ? 'dark' : kind === 2 ? 'tone' : 'lit') + ' fine', way(k.front, true))
      + ink('hair' + (white ? ' night' : ''), [.1, .125, .8, .825].map(v => along(back, v, .06, .94)).join('') + (kind % 2 ? ticks((u, v) => back(v, u), steps(...title, 6), .24, .76) : many(4, i => across(back, .2 + i * .2, ...title)).join(''))) + ink('dark', kind === 1 ? patch(back, .02, .98, .13, .19) : kind === 4 ? patch(back, .02, .98, .74, .79) : '');
  };
  const row = list => list.slice().sort((p, q) => abs(q.x - eye[0]) - abs(p.x - eye[0])).map(book).join(''), board = z => { const k = block(see, [-1, -.35, z - .34], [total + .6, 2.6, z]); return ink('shade line', way(k.side, true)) + ink('lit line', way(k.top, true)) + ladder((u, v) => see([u, -.35, z - v * .34]), steps(-1, total + .6, 50), 0, 1); };
  // two sides carry the shelves, and one sees each of them from within
  const side = x => { const at = (y, z) => see([x, y, z]), o = x < 0 ? -.34 : .34; return ink('tone fine', patch(at, -.35, 2.6, -1.5, high + 4.5)) + ink('hair', shade((u, v) => at(v, u), steps(-1.4, high + 4.4, 150), 2.6, -.1, { loose: .5, seed: 7 })) + ladder((z, v) => see([x + o * v, -.35, z]), steps(-1.5, high + 4.5, 40), 0, 1); };
  // the threads run between two rails, all in the same way: slowly, quickly, slowly
  const soft = t => t * t * (3 - 2 * t), from = i => upper[place[i]].x + books[i].w / 2, to = i => lower[i].x + books[i].w / 2, on = (i, t) => see([mix(from(i), to(i), soft(t)), -.1, mix(r1, r2, t)]), thread = i => way([see([from(i), -.1, high - .3]), ...steps(0, 1, 36).map(t => on(i, t)), see([to(i), -.1, books[i].h])]);
  const meet = ([a, b]) => { const p = from(a) - from(b), s = p / (p - to(a) + to(b)); let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const t = (lo + hi) / 2; if (soft(t) < s) lo = t; else hi = t; } return on(a, lo); }, mine = pairs.filter(p => p.includes(long)), rest = pairs.filter(p => !p.includes(long)), rail = z => { const { at } = drum(see, [-1, -.1, z], [total + .6, -.1, z], .09); return ink('body fine', patch(at, 0, 1, 0, 1)) + ink('hair', along(at, .4, 0, 1)); };
  return { lay: 'aside', w: 1000, h: 960, say: `${n} books on two shelves, shuffled above, by height below, and a thread from every book to its place. The threads cross ${pairs.length} times, once for every pair of books that stands the wrong way round above.`,
    svg: side(total + .6) + side(-1) + board(high) + row(upper) + board(0) + row(lower) + ink('hair', many(n, i => i === long ? '' : thread(i)).join('')) + ink('ball', dots(rest.map(meet)), 'stroke-width="4.2"') + rail(r1) + rail(r2), over: ink('loud line', thread(long)) + ink('ball loud', dots(mine.map(meet)), 'stroke-width="6"'),
    words: words([word([464, 852], String(pairs.length), 'strong left', 'crossings, one for every<br>pair the wrong way round')]) };
}

const right = f => () => mirrored(f());
export const SKETCHES = { straggler, recipe: right(recipe), milk, lander: right(lander), glances, halves: right(halves), years, bottles, needle, portraits, tube, fruit, family: right(family), stream, carcable, clocks, street, clouds: right(clouds), forgives, rows, full, swaps: right(swaps) };
