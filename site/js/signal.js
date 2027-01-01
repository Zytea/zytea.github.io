/* Signal: the instrument plays. tools/signal.mjs has drawn it, orbits.js knows where everything lies, sound.js makes the sounds,
   record.js cuts the record, and evening.js has the sky of this evening. A hand of light goes round her, a beam crosses the table, a
   needle reads the record, and what they pass sounds, when one hears it and not before. Nothing sounds until somebody presses
   something, and nothing goes on when nobody looks.

   Mouse        a click switches a step, on an orbit or in the table; dragging switches several. A note of Bass or Arp that is
                dragged up or to the right sounds higher
   A finger     does the same, but up and down belongs to the page: there it is to the right. On a narrow window the table shows one
                instrument, and their names choose which one
   Keys         Tab leads to the table, arrows walk about in it, Enter or Space switches a step, 0 to 9 give a step of Bass or
                Arp that note; Space anywhere else plays and stops
   A link       carries a tune behind its #, see sound.code() */
import { $, $$, clamp, density, make, mod, ready, setText } from './draw.js';
import { evening } from './evening.js';
import { FAR, LIFT, LIGHTS, MID, STEPS, dress, oval, place, round as angleOf, under } from './orbits.js';
import { record } from './record.js';
import { sound } from './sound.js';
import { titleSvg } from './type.js';

const root = document.documentElement, stage = $('.stage'), scene = $('.scene'), round = $('.round'), score = $('.score'), table = $('.rows'), sheet = $('.show'), pen = sheet.getContext('2d'),
  lights = FAR.map((_, k) => $$('.s').slice(k * STEPS, (k + 1) * STEPS)), cells = $$('.row').map(r => $$('.cell', r)), ghosts = $$('.row').map(r => $$('.ghost', r)), hears = $$('.hear'),
  sets = $$('.sets button'), yours = sets.at(-1), plays = $$('.play'), tempo = $('.tempo input'), links = $$('.link, .copy'), told = $('.told'), wire = $('.wire'), at = $('.at'),
  code = $('.code'), flashes = $$('.flash'), glow = $('.glow'), beams = $$('.beam'), bar = $('.bar'), staff = $('.staff canvas'), runs = $('.staff i'), drop = $('.drop'), disc = $('.disc'), she = $('.she'), swings = $$('.swing'),
  grooves = $$('.groove'), night = $('.tonight'), eve = $('.eve'), mine = $('.mine'), calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 859px)'), phone = matchMedia('(max-width: 699px), (max-width: 859px) and (max-aspect-ratio: 4/5)'),
  OVALS = FAR.map(oval), seen = new Set([stage]), sky = sound.cast();
// here: the step that Tab reaches. over: the one under the mouse, drag: what it has hold of. now: the step that sounds. own: the
// last tune of somebody's own. seen: the parts of the page in the window that move with the music
let here = [0, 0], over = null, drag = null, now = -1, frame = 0, own = '', done = 0, finger = false;

/* ---------- what the tune is. Only what has changed is touched */
const drawn = [], said = (k, i) => `${sound.tracks[k].name}, step ${i + 1}, ${!sound.on(k, i) ? 'off' : k < 3 ? 'on' : `on, note ${sound.sign(k, i)}`}`;
const signs = (() => {
  const lines = FAR.map((_, k) => { const e = make('span'); e.style.setProperty('--t', `var(--t${k})`); e.append(make('i', '', '/'), ...cells[k].map(() => make('b', '', '.'))); return e; }), head = make('span', 'fast');
  code.replaceChildren(head, ...lines);
  return { head, at: lines.map(e => $$('b', e)) };
})();
function put(k, i) {
  const on = sound.on(k, i), note = k > 2 && on, sign = sound.sign(k, i), cell = cells[k][i];
  for (const e of [lights[k][i], cell, ...ghosts[k].filter(g => +g.dataset.i === i)]) {
    e.classList.toggle('is-on', on);
    e.classList.toggle('is-note', note);
    if (note) e.style.setProperty('--n', sign); else e.style.removeProperty('--n');
    const use = $('use', e);
    if (use) if (note) use.setAttribute('href', `#s${sign}`); else use.removeAttribute('href');
  }
  cell.setAttribute('aria-label', said(k, i));
  setText(signs.at[k][i], sign);
}
let dressed = '', called = '';
function show() {
  let changed = false;
  cells.forEach((row, k) => row.forEach((_, i) => {
    const is = sound.sign(k, i) + sound.who(k, i);
    if (is === drawn[k * STEPS + i]) return;
    put(k, i);
    lights[k][i].replaceChildren(...sound.who(k, i) ? [make('b', '', sound.who(k, i))] : []);
    drawn[k * STEPS + i] = is;
    changed = true;
  }));
  if (sound.name === 'Tonight') apart();
  if (!sound.name) own = sound.code();
  yours.hidden = !own;
  const name = sound.name || 'Yours';
  sets.forEach(b => b.setAttribute('aria-pressed', b === yours ? !sound.name : b.textContent === sound.name));
  if (name !== called) {
    wire.innerHTML = titleSvg(called = name, { most: 84, weight: .62 });
    for (const e of $$('.which')) setText(e, name);
  }
  if (name !== dressed) {
    for (const [k, v] of Object.entries(dress(dressed = name))) root.style.setProperty('--' + k, v);
    $('meta[name=theme-color]').content = LIGHTS[name].ground;
    sprites = null;
    shine();
    changed = true;
  }
  tempo.value = sound.bpm;
  tempo.setAttribute('aria-valuetext', `${sound.bpm} beats a minute`);
  setText($('.tempo b'), String(sound.bpm));
  setText($('.label .fast'), `${sound.bpm} beats a minute`);
  setText(signs.head, `#${sound.bpm}`);
  if (changed) write();
  if (seen.has(drop)) plate.look();
  states();
  read();
}
/* tonight a name stands beside every light: on each side of her, none on another one */
function apart() {
  const all = $$('.s b').map(b => ({ b, left: b.parentNode.classList.contains('is-left'), box: b.getBoundingClientRect(), by: +(b.dataset.by || 0) }));
  for (const side of [true, false]) {
    const names = all.filter(n => n.left === side).sort((a, b) => (a.box.top - a.by) - (b.box.top - b.by));
    let last = -1e9;
    for (const n of names) {
      const y = n.box.top - n.by, by = Math.max(0, last - y);
      last = y + by + n.box.height * .96;
      n.b.dataset.by = by;
      n.b.style.marginTop = `${by}px`;
    }
  }
}
/* the whole tune once more in the bar at the lower edge: five lines, as notes stand on them */
function write() {
  const w = staff.offsetWidth, h = staff.offsetHeight, dots = density(2), c = staff.getContext('2d'), colours = colour();
  if (!w) return;
  staff.width = w * dots;
  staff.height = h * dots;
  c.scale(dots, dots);
  colours.forEach((ink, k) => {
    const y = (k + .5) * h / 5;
    c.fillStyle = ink;
    c.globalAlpha = .34;
    c.fillRect(0, y - .75, w, 1.5);
    c.globalAlpha = 1;
    for (let i = 0; i < STEPS; i++) if (sound.on(k, i)) {
      c.beginPath();
      c.ellipse((i + .5) * w / STEPS, y, Math.min(6, w / STEPS * .3), h / 15, -.2, 0, 7);
      c.fill();
    }
  });
}
const words = (b, on) => $$(':scope > span', b).forEach((word, i) => { word.hidden = on === !i; });        // Play or Stop
function states() {
  for (const b of plays) words(b, sound.playing);
  words(eve, sound.playing && sound.name === 'Tonight');
  words(mine, sound.playing && sound.name === 'ZYTEA');
}
// under the name of the tune: the step that somebody points at, or else how fast it is
let shown = null;
function read() {
  const b = over ? lights[over[0]][over[1]] : null;
  if (b !== shown) { shown?.classList.remove('is-over'); b?.classList.add('is-over'); shown = b; }
  setText(at, over ? sound.who(...over) || `${sound.tracks[over[0]].name}, step ${over[1] + 1}${over[0] > 2 && sound.on(...over) ? `, note ${sound.sign(...over)}` : ''}` : `${sound.bpm} beats a minute`);
}
const say = b => setText(told, b.dataset.say);
function flip(k, i, sign) {
  sound.flip(k, i, sign);
  show();
  if (sound.on(k, i)) strike(k, i);
  if (k > 2 && sound.on(k, i) && !drag?.moved) setText(told, `Drag it ${finger ? 'to the right' : 'up'}, and it sounds higher.`);
  else say(yours);
}

/* ---------- the show: a canvas over the orbits. Every stroke lights up its orbit, throws a ring on the plane, and Arp sends sparks up.
   "sprites": a light in the colour of each instrument, drawn once */
let sprites = null, wide = 0, blaze = 0, flared = 0, far = 0, warm = 0;
const bare = new Image(), her = new Image(), pulses = [0, 0, 0, 0, 0], hits = [], sparks = [];
bare.src = new URL('light-bare.svg', $('link[href$="signal.css"]').href);
{
  const url = /url\(["']?([^"')]+)/.exec(root.style.getPropertyValue('--her'))?.[1];
  if (url) her.src = url;
}
/* the lamps round her shine on her: Bass from the left, Arp from the right, and a little on the viola. The brighter the painting is at a
   place, the more light it takes. her: the outline of everything that is not her */
let lit = null;
function shine() {
  const e = $('.scene img');
  if (!e?.naturalWidth || !her.naturalWidth) return;
  const [w, h] = [glow.width, glow.height] = [1004, 430], p = glow.getContext('2d'), of = image => {
    const s = Object.assign(document.createElement('canvas'), { width: w, height: h }), q = s.getContext('2d', { willReadFrequently: true });
    q.drawImage(image, 0, 0, w, h);
    return [s, q.getImageData(0, 0, w, h), q];
  };
  if (!lit) {
    const [s, light, q] = of(e), [, other] = of(her), d = light.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i + 3] = clamp((.0008 * d[i] + .0028 * d[i + 1] + .0003 * d[i + 2] - .1) / .62, 0, 1) ** 1.35 * (255 - other.data[i + 3]);
      d[i] = d[i + 1] = d[i + 2] = 255;
    }
    q.putImageData(light, 0, 0);
    lit = s;
  }
  const c = colour();
  for (const [x, y, r, ink] of [[.415, .74, .17, c[3]], [.6, .68, .17, c[4]], [.56, .2, .09, c[3]]]) {
    const g = p.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
    g.addColorStop(0, ink);
    g.addColorStop(1, ink + '00');
    p.fillStyle = g;
    p.fillRect(0, 0, w, h);
  }
  p.globalCompositeOperation = 'destination-in';
  p.drawImage(lit, 0, 0);
}
const colour = () => LIGHTS[dressed].tracks;
function paints() {
  return sprites ||= colour().map(c => {
    const e = document.createElement('canvas'), p = e.getContext('2d'), g = p.createRadialGradient(128, 128, 0, 128, 128, 128);
    e.width = e.height = 256;
    g.addColorStop(0, '#fff');
    g.addColorStop(.12, '#fff');
    g.addColorStop(.26, c);
    g.addColorStop(.55, c + '40');
    g.addColorStop(1, c + '00');
    p.fillStyle = g;
    p.fillRect(0, 0, 256, 256);
    if (bare.naturalWidth) p.drawImage(bare, 6, 6, 244, 244);
    return e;
  });
}
function strike(k, i) {
  if (calm.matches || !seen.has(stage)) return;
  const note = k > 2 ? +sound.sign(k, i) || 0 : 0, t = performance.now(), p = place(FAR[k], i, note * LIFT);
  hits.push({ k, t, ...p, ground: place(FAR[k], i) });
  pulses[k] = 1;
  // not more than three times a second, whatever somebody has drawn: more is not good for everybody's eyes
  if (k === 0 && t - flared > 335) { blaze = 1; flared = t; }
  if (k === 1) far = 1;
  if (k === 3) warm = Math.max(warm, .9);
  if (k === 4) {
    warm = Math.max(warm, .6);
    for (let n = 0; n < 2; n++) sparks.push({ k, t: t + n * 90, x: p.x, y: p.y, s: p.s, way: (Math.random() - .5) * 90, fast: .8 + Math.random() * .5 });
  }
  frame ||= requestAnimationFrame(run);
}
// an orbit, open where the name of its instrument stands on it
let gaps = [];
function measure() {
  gaps = $$(`.names .${phone.matches ? 'tall' : 'wide'} text`).map((t, k) => {
    const o = OVALS[k], mid = angleOf(o, place(FAR[k], phone.matches ? 6.5 : 5.5)), long = Math.hypot(o.rx * Math.sin(mid), o.ry * Math.cos(mid));
    return [mid, (t.getComputedTextLength() / 2 + 7) / long];
  });
}
const line = (k, w, a, c) => {
  const o = OVALS[k], [mid, half] = gaps[k] || [0, 0];
  pen.globalAlpha = a;
  pen.strokeStyle = c;
  pen.lineWidth = w;
  pen.beginPath();
  pen.ellipse(o.cx, o.cy, o.rx, o.ry, 0, mid + half, mid - half + 2 * Math.PI);
  pen.stroke();
};
let before = 0;
function paint(t, pos, long) {
  const { offsetWidth: w, offsetHeight: h } = round, dots = Math.min(density(2), 1.5), size = Math.round(w * dots);
  if (size !== wide) { sheet.width = wide = size; sheet.height = Math.round(h * dots); measure(); }
  pen.setTransform(size / 1600, 0, 0, size / 1600, 0, 0);
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = 'source-over';
  pen.clearRect(0, 0, 1600, 860);
  pen.globalCompositeOperation = 'lighter';
  const all = paints(), c = colour();
  // the hand: a line of light with a fan behind it
  if (pos != null) {
    // one fan over the other, each a little wider: together they fade without a seam
    const PARTS = 22, STEP = .14, edge = r => Array.from({ length: PARTS + 1 }, (_, n) => place(r, mod(pos - n * STEP, STEPS))), out = edge(812), into = edge(286);
    pen.fillStyle = '#fff';
    for (let n = 1; n <= PARTS; n++) {
      pen.globalAlpha = .034 * (1 - n / (PARTS + 2));
      pen.beginPath();
      out.slice(0, n + 1).forEach((p, i) => pen[i ? 'lineTo' : 'moveTo'](p.x, p.y));
      into.slice(0, n + 1).reverse().forEach(p => pen.lineTo(p.x, p.y));
      pen.fill();
    }
    const [a, b] = [place(270, pos), place(816, pos)];
    pen.globalAlpha = .95;
    pen.strokeStyle = '#fff';
    pen.lineWidth = 2.6 * b.s;
    pen.beginPath();
    pen.moveTo(a.x, a.y);
    pen.lineTo(b.x, b.y);
    pen.stroke();
    if (bare.naturalWidth) pen.drawImage(bare, b.x - 44 * b.s, b.y - 44 * b.s, 88 * b.s, 88 * b.s);
  }
  pulses.forEach((v, k) => {
    const p = pulses[k] = v * Math.exp(-long / 170);
    if (p < .02) return;
    line(k, 22, .16 * p, c[k]);
    line(k, 9, .3 * p, c[k]);
    line(k, 3, .95 * p, '#fff');
  });
  for (let n = hits.length; n--;) {
    const e = hits[n], age = (t - e.t) / 620;
    if (age >= 1) { hits.splice(n, 1); continue; }
    const r = (18 + 130 * age ** .6) * e.ground.s;
    pen.globalAlpha = (1 - age) ** 1.4;
    pen.strokeStyle = c[e.k];
    pen.lineWidth = 3.4 * (1 - age);
    pen.beginPath();
    pen.ellipse(e.ground.x, e.ground.y, r, r * .358, 0, 0, 7);
    pen.stroke();
  }
  // on the far side she stands in front of all this
  if (her.naturalWidth) {
    const f = scene.offsetWidth / 2007 / (w / 1600);
    pen.save();
    pen.beginPath();
    pen.rect(0, 0, 1600, MID[1]);
    pen.clip();
    pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'destination-in';
    pen.drawImage(her, MID[0] - 1006 * f, MID[1] - MID[1] * f, 2007 * f, 861 * f);
    pen.restore();
    pen.globalCompositeOperation = 'lighter';
  }
  for (const e of hits) {
    const age = (t - e.t) / 620, r = (104 - 36 * age) * e.s;
    pen.globalAlpha = .85 * (1 - age) ** 2;
    pen.drawImage(all[e.k], e.x - r, e.y - r, 2 * r, 2 * r);
  }
  for (let n = sparks.length; n--;) {
    const e = sparks[n], age = (t - e.t) / 1700;
    if (age >= 1) { sparks.splice(n, 1); continue; }
    if (age < 0) continue;
    const r = 34 * (1 - age) * e.s, x = e.x + e.way * age, y = e.y - 330 * e.fast * age ** .75;
    pen.globalAlpha = 1 - age;
    pen.drawImage(all[e.k], x - r, y - r, 2 * r, 2 * r);
  }
  const fade = (v, over, e, most, least = 0) => { v *= Math.exp(-long / over); e.style.opacity = (least + (v < .01 ? 0 : most * v)).toFixed(3); return v; };
  blaze = fade(blaze, 150, flashes[0], .72);
  far = fade(far, 130, flashes[1], .55);
  warm = fade(warm, 210, glow, .5, .5);
}

/* ---------- the beam over the table. It stands on the middle of a step when that sounds, and where a line ends another one comes in at
   the beginning of the next. places: where the beam is then. On a wide window it goes through all five rows and leans about the middle
   of the table, on a narrow one it is as high as the line */
let places = [];
function lay() {
  const one = narrow.matches, half = table.offsetHeight / 2;
  places = cells[one ? +table.dataset.now : 0].map(e => {
    let x = e.offsetWidth / 2, y = 0;
    for (let o = e; o && o !== table; o = o.offsetParent) { x += o.offsetLeft; y += o.offsetTop; }
    return one ? { x, y } : { x: x + .75 * (y + e.offsetHeight / 2 - half), y: 0 };
  });
  write();
}
function cross(pos) {
  const i = Math.floor(pos) % STEPS, f = pos % 1, a = places[i], b = places[(i + 1) % STEPS], along = b.y === a.y && i < STEPS - 1, step = places[1].x - places[0].x,
    set = (e, x, y, o) => { e.style.transform = `translate(${x.toFixed(1)}px, ${y}px) skewX(-36.87deg)`; e.style.opacity = o; };
  set(beams[0], a.x + f * (along ? b.x - a.x : step), a.y, along ? 1 : 1 - f);
  set(beams[1], b.x - (1 - f) * step, b.y, along ? 0 : f);
}

/* ---------- time */
// the light beside a name flares up; with a kick the wave swells, and she hops on the edge of the record
const flare = (names, k, still = calm.matches) => $('i', names[k]).animate([{ opacity: 1, scale: still ? .8 : 1.35 }, { opacity: 0, scale: still ? .8 : .4 }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
const swell = () => {
  if (calm.matches) return;
  for (const e of swings) e.animate([{ transform: 'scaleY(1.55)' }, { transform: 'scaleY(.86)', offset: .34 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.3,1)' });
  she.animate([{ transform: 'none' }, { transform: 'translateY(-2.6%)', offset: .3 }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
};
function step(i) {
  for (let k = 0; k < 5; k++) if (sound.on(k, i)) {
    strike(k, i);
    if (seen.has(drop)) { flare(grooves, k); if (!k) swell(); }
    if (seen.has(score)) flare(hears, k);
    if (seen.has(night) && sound.who(k, i)) tonight.flare(sound.who(k, i));
  }
  mark(i);
  read();
}
// what sounds is lifted, wherever it stands
let marked = [];
function mark(i) {
  for (const e of marked) e.classList.remove('is-now', 'is-over');
  marked = [];
  if (i < 0) return;
  cells.forEach((row, k) => marked.push(row[i], signs.at[k][i], ...ghosts[k].filter(g => +g.dataset.i === i)));
  for (const e of marked) e.classList.add('is-now');
  if (calm.matches) for (const row of lights) { row[i].classList.add('is-over'); marked.push(row[i]); }
  runs.style.transform = `translateX(${(i + .5) * 100}%)`;
}
function run(t) {
  frame = 0;
  const on = sound.playing, pos = on ? sound.position() : null, long = Math.min(60, t - before);
  before = t;
  if (on) {
    const i = Math.floor(pos) % STEPS;
    // a clock that takes back a hundredth of a second does not turn the hand back
    if (i !== now && mod(i - now, STEPS) !== STEPS - 1) step(now = i);
    if (!calm.matches && seen.has(score) && places.length) cross(pos);
  }
  let more = hits.length || sparks.length || blaze > .01 || far > .01 || warm > .01 || pulses.some(p => p > .02);
  if (seen.has(stage) && (on || more)) paint(t, on && !calm.matches ? pos : null, long);
  else if (wide) { pen.clearRect(0, 0, 1600, 860); hits.length = sparks.length = more = 0; }
  if (seen.has(drop)) more = plate.run(calm.matches ? null : pos, long / 1000) || more;
  if (seen.has(night)) more = tonight.run(t) || more;
  // a stroke above may have asked for the next picture already
  if (on || more) frame ||= requestAnimationFrame(run);
}
const go = () => { if (!frame) { before = performance.now(); frame = requestAnimationFrame(run); } };
function state() {
  states();
  now = -1;
  root.classList.toggle('is-playing', sound.playing);
  if (!sound.playing) mark(-1);
  if (sound.playing && sound.name === 'Tonight') tonight.dim(); else tonight.light();
  rise();
  go();
}
const toggle = () => { sound.toggle(); state(); };

/* ---------- on the stage. A note that floats above its place is taken hold of where it floats */
function find(e) {
  const box = round.getBoundingClientRect(), unit = box.width / 1600, x = (e.clientX - box.left) / unit, y = (e.clientY - box.top) / unit;
  let best = null, near = 30;
  for (const k of [3, 4]) for (let i = 0; i < STEPS; i++) if (sound.on(k, i)) {
    const p = place(FAR[k], i, sound.sign(k, i) * LIFT), d = Math.hypot(p.x - x, p.y - y);
    if (d < near) [best, near] = [[k, i], d];
  }
  if (best) return best;
  const [r, i] = under(x, y), off = FAR.map(f => Math.abs(f - r)), k = off.indexOf(Math.min(...off));
  return off[k] > 56 ? null : [k, Math.round(i)];
}
const which = e => {
  const b = e?.closest?.('.cell, .ghost'), k = b ? cells.findIndex((r, k) => r.includes(b) || ghosts[k].includes(b)) : -1;
  return k < 0 ? null : [k, b.dataset.i ? +b.dataset.i : cells[k].indexOf(b)];
};
/* The same for both: a tap switches. Dragging from a note changes how high it is, from anywhere else it gives every step on the way
   what the first one has got */
for (const [area, seek] of [[round, find], [table, e => which(document.elementFromPoint(e.clientX, e.clientY))]]) {
  area.addEventListener('pointerdown', e => {
    const step = !e.button && seek(e);
    if (!step) return;
    drag = { at: step, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', note: step[0] > 2 && sound.on(...step) ? +sound.sign(...step) : null, moved: false };
    if (!drag.touch) area.setPointerCapture(e.pointerId);
  });
  area.addEventListener('pointermove', e => {
    if (drag) {
      const x = e.clientX - drag.x, y = drag.touch ? 0 : drag.y - e.clientY;
      if (!drag.moved && Math.hypot(x, y) > 7) {
        drag.moved = true;
        if (drag.note == null) { flip(...drag.at); drag.on = sound.on(...drag.at); }
      }
      if (drag.moved && drag.note != null) {
        const to = clamp(Math.round(drag.note + (Math.abs(x) > Math.abs(y) ? x : y) / 9), 0, 9);
        if (to !== +sound.sign(...drag.at)) flip(...drag.at, String(to));
      } else if (drag.moved) {
        const step = seek(e);
        if (step && step[0] === drag.at[0] && sound.on(...step) !== drag.on) flip(...step);
      }
    }
    if (area === round) { over = drag?.moved && drag.note != null ? drag.at : e.pointerType === 'touch' ? null : find(e); read(); }
  });
  const end = e => {
    if (!drag) return;
    if (e.type === 'pointerup' && !drag.moved) flip(...drag.at);
    done = performance.now();
    drag = null;
  };
  area.addEventListener('pointerup', end);
  area.addEventListener('pointercancel', end);
}
round.addEventListener('pointerleave', () => { over = null; read(); });
// a pointer has done its work by now. What comes here is the keyboard, or somebody who has the page read out
table.addEventListener('click', e => {
  const step = performance.now() - done > 400 && which(e.target);
  if (step) flip(...step);
});

/* ---------- the keyboard: Tab reaches one step, the arrows lead from there to all others. On a narrow window up and down go to the other
   line of the same instrument */
function reach(k, i) {
  cells[here[0]][here[1]].tabIndex = -1;
  here = [k, i];
  cells[k][i].tabIndex = 0;
}
table.addEventListener('focusin', e => { const step = which(e.target); if (step) reach(...step); });
table.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !e.target.closest('.cell')) return;
  const [k, i] = here, one = narrow.matches, way = {
    ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowUp: one ? [0, -8] : [-1, 0], ArrowDown: one ? [0, 8] : [1, 0]
  }[e.key];
  if (way) cells[mod(k + way[0], 5)][mod(i + way[1], STEPS)].focus();
  else if (e.key === 'Home' || e.key === 'End') cells[k][e.key === 'Home' ? 0 : STEPS - 1].focus();
  else if (/^\d$/.test(e.key) && k > 2) flip(k, i, e.key);
  else if (/^(Delete|Backspace)$/.test(e.key) && sound.on(k, i)) flip(k, i);
  else return;
  e.preventDefault();
});
// whoever has pressed a button with the mouse does not mean that button when they press Space afterwards
let keys = false, space = false;
addEventListener('pointerdown', e => { keys = false; finger = e.pointerType === 'touch'; }, true);
addEventListener('keydown', e => {
  if (e.key === 'Tab' || e.key.startsWith('Arrow')) keys = true;
  space = e.key === ' ' && seen.size && !(keys && e.target.closest('a, button, input, summary, canvas')) && !e.target.closest('dialog, input:not([type=range])');
  if (!space) return;
  e.preventDefault();
  if (!e.repeat) toggle();
}, true);
addEventListener('keyup', e => { if (space && e.key === ' ') e.preventDefault(); }, true);

/* ---------- everything else that one can press */
for (const b of plays) b.addEventListener('click', toggle);
tempo.addEventListener('input', () => { sound.tempo(+tempo.value); show(); });
const touch = (k, sign = k > 2 ? 5 : 0) => { sound.strike(k, sign); flare(grooves, k); if (!k) swell(); };
grooves.forEach((b, k) => b.addEventListener('click', () => touch(k)));
$('.boom').addEventListener('click', () => touch(0));
// the names beside the table: on a narrow window they also choose the instrument
function choose(k) {
  table.dataset.now = k;
  hears.forEach((b, n) => b.classList.toggle('is-chosen', n === k));
  reach(k, 0);
  lay();
}
hears.forEach((b, k) => b.addEventListener('click', () => { if (narrow.matches && +table.dataset.now !== k) choose(k); sound.strike(k, k > 2 ? 5 : 0); flare(hears, k); }));
function load(b) {
  if (b === yours) sound.open(own); else sound.load(b.textContent);
  show();
  say(b);
}
sets.forEach(b => b.addEventListener('click', () => { load(b); if (sound.playing) state(); }));
// a button in the text plays one certain tune
for (const [b, name] of [[eve, 'Tonight'], [mine, 'ZYTEA']]) b.addEventListener('click', () => {
  if (sound.playing && sound.name === name) return toggle();
  load(sets.find(b => b.textContent === name));
  if (sound.playing) sound.stop();
  toggle();
});
let soon = 0;
for (const link of links) {
  const word = $('span', link);
  word.dataset.says = word.textContent;
  link.addEventListener('click', async () => {
    const address = `${location.origin}${location.pathname}#${sound.code()}`;
    let is = 'Copied';
    try { await navigator.clipboard.writeText(address); } catch {
      history.replaceState(null, '', address);
      is = 'It is in the address bar';
    }
    for (const b of links) setText($('span', b), is);
    clearTimeout(soon);
    soon = setTimeout(() => { for (const b of links) setText($('span', b), $('span', b).dataset.says); }, 2400);
  });
}
function arrive() {
  if (!sound.open(location.hash)) return;
  show();
  say(yours);
}
addEventListener('hashchange', arrive);

/* ---------- what is in the window. The bar at the lower edge is there while the table is, and wherever something plays and the large
   key is gone */
const plate = record(disc, (k, sign) => touch(k, sign), colour), tonight = evening(night, sky);
for (const type of ['pointerup', 'pointercancel']) disc.addEventListener(type, () => go());          // it runs on for a while after a push
let key = true;
function rise() {
  const up = !key && (seen.has(score) || sound.playing);
  bar.classList.toggle('is-up', up);
  bar.inert = !up;
}
const watch = new IntersectionObserver(all => {
  for (const e of all) if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target);
  if (seen.has(drop)) plate.look();
  rise();
  go();
}, { rootMargin: '-1px' });
[stage, score, drop, night].forEach(e => watch.observe(e));
new IntersectionObserver(all => { key = all.at(-1).isIntersecting; rise(); }, { rootMargin: '-64px 0px 0px', threshold: .7 }).observe(plays[0]);
new ResizeObserver(() => { lay(); apart(); if (seen.has(drop)) plate.look(); }).observe(table);
document.fonts.ready.then(measure);
Promise.all([$('.scene img'), her].map(e => e && ready(e))).then(all => all.includes(false) || shine());
// the tune ends when the page is out of sight: behind another tab, or on the way to another page
const leave = () => { if (sound.playing) { sound.stop(); state(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) { leave(); sound.rest(); } else go(); });
addEventListener('pagehide', leave);

// from here on it can be played
for (const b of cells.flat()) b.disabled = false;
sound.load(sets.find(b => b.getAttribute('aria-pressed') === 'true').textContent);
show();
choose(0);
if (document.readyState === 'complete') plate.ahead(); else addEventListener('load', plate.ahead);
arrive();
