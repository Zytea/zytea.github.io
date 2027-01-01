/* The sky behind the list of the texts: Jupiter, its four large moons, and the light that is on its way from there. It is drawn on two canvases. On the one behind are the
   stars, which stand still, because they are too far away to notice that one flies. On the one in front is all that moves.

     const sky = await night(behind, ahead)        each of the two has a canvas, and the page has the symbols of tools/evenings.mjs
     sky.fit(unit, middle, words)               when the window has another size. unit: how large one unit of the drawing is, middle: where the band of the stars passes,
                                                words: how far to the right the words reach. It is thin behind them
     sky.paint({ … })                           one picture, see there

   Every evening the light of that evening leaves Jupiter in all directions, and it goes on for ever: a sphere round it that grows by a light day each day. Those that
   one has overtaken lie before one, as rings, and the one of the evening that one sees goes through the eye itself, so it is not to be seen as a ring */
import { $, $$, RAD, TAU, chance, clamp, density, smooth } from './draw.js';
import { along, isSeen, moonsAt } from './jupiter.js';
import { COLOURS, light } from './light.js';

// how wide a moon is drawn beside a Jupiter of 620: nearly twice what it would be, or one would not see it
const DISC = { Io: 28, Europa: 24, Ganymede: 40, Callisto: 37 };
// SLOPE: the one of the signature. DATE: where on a ring its date stands
const NAMES = Object.keys(DISC), HOUR = 36e5, SLOPE = -53.13 * RAD, DATE = 212 * RAD;
const sheet = (w, h) => { const c = document.createElement('canvas'); [c.width, c.height] = [w, h]; return c; };

/* ---------- a drawing as a picture, and smaller ones of it, each half as wide as the one before: a large one that is drawn very small would flicker */
async function levels(inside, wide, style = '') {
  const url = URL.createObjectURL(new Blob([`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-100 -100 200 200" width="${wide}" height="${wide}" style="${style}">${inside}</svg>`], { type: 'image/svg+xml' })), img = new Image(), all = [];
  img.src = url;
  await img.decode();
  URL.revokeObjectURL(url);
  for (let from = img, w = wide; w >= 12; from = all.at(-1), w = Math.ceil(w / 2)) {
    const to = sheet(w, w), c = to.getContext('2d');
    c.imageSmoothingQuality = 'high';
    c.drawImage(from, 0, 0, w, w);
    all.push(to);
  }
  return all;
}
// draws the one of them that is just large enough
function put(c, all, x, y, wide, turn = 0) {
  const one = all.findLast(p => p.width >= wide * c.dpr * .98) || all[0];
  c.save();
  c.translate(x, y);
  if (turn) c.rotate(turn);
  c.drawImage(one, -wide / 2, -wide / 2, wide, wide);
  c.restore();
}

/* ---------- the stars. A band of them lies across the window, with the slope of the signature: there they are so many that they become a haze, and dark clouds lie before it */
function clouds(seed) {
  const any = chance(seed), N = 256, at = Float32Array.from({ length: N * N }, any), soft = t => t * t * (3 - 2 * t);
  const noise = (x, y) => {
    const i = Math.floor(x), j = Math.floor(y), u = soft(x - i), v = soft(y - j), p = (a, b) => at[(b & N - 1) * N + (a & N - 1)];
    return (p(i, j) * (1 - u) + p(i + 1, j) * u) * (1 - v) + (p(i, j + 1) * (1 - u) + p(i + 1, j + 1) * u) * v;
  };
  // several of them, each finer than the one before
  return (x, y, n) => { let s = 0, a = .5, all = 0; for (let k = 0; k < n; k++) { s += a * noise(x, y); all += a; [x, y, a] = [x * 1.6 + y * 1.2 + 17.3, y * 1.6 - x * 1.2 + 9.1, a * .54]; } return s / all; };
}
// valid(): whether this size of the window is still the one that counts. -> whether they are drawn
async function stars(canvas, W, H, dpr, u, { x: X, y: Y }, words, valid) {
  const cloud = clouds(1610), any = chance(1892), cos = Math.cos(SLOPE), sin = Math.sin(SLOPE), k = 4, w = Math.ceil(W / k), h = Math.ceil(H / k), small = sheet(w, h), s = small.getContext('2d'), haze = s.createImageData(w, h),
    // how thick the stars stand at each place, from 0 to 1, for every fourth pixel
    thick = new Float32Array(w * h), rest = () => new Promise(on => setTimeout(on));
  let began = performance.now();
  for (let j = 0, i = 0; j < h; j++) {
    // the page goes on moving meanwhile
    if (performance.now() - began > 6) { await rest(); if (!valid()) return false; began = performance.now(); }
    for (let e = 0; e < w; e++, i++) {
      // q: how far it is from the middle of the band, s: how far along it
      const a = (e * k - X) / u, b = (j * k - Y) / u, s = a * cos + b * sin, q = b * cos - a * sin - 40, far = Math.exp(-((q / 330) ** 2));
      if (far < .02) continue;
      const bend = 60 * (cloud(s / 190 + 7, q / 190 + 3, 3) - .5), n = cloud(s / 150 + 40 + bend / 40, q / 120 + 40, 5), m = cloud(s / 210 + 90, q / 96 + 90 + bend / 30, 6),
        body = Math.exp(-(((q + bend) / (128 + 46 * Math.sin(s / 260 + .6))) ** 2)), lane = Math.exp(-(((q - 12 + bend * 1.4) / 74) ** 2)) * smooth(.43, .57, m) + .8 * Math.exp(-(((q - 118 + bend) / 80) ** 2)) * smooth(.5, .62, m),
        t = thick[i] = clamp((body * (.34 + 1.2 * n) + .42 * far * n) * (1 - .88 * Math.min(1, lane)), 0, 1) * (1 - .74 * smooth(words + 10, words - 90 * u, e * k)), warm = smooth(.42, .95, t);
      haze.data.set([128 + 84 * warm, 144 + 60 * warm, 180 + 38 * warm, 178 * t + 5 * any()], 4 * i);
    }
  }
  s.putImageData(haze, 0, 0);
  const c = canvas.getContext('2d');
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  c.scale(dpr, dpr);
  c.imageSmoothingQuality = 'high';
  c.drawImage(small, 0, 0, w * k, h * k);
  // the finest ones are as small as the screen can draw
  for (let i = Math.round(W * H / 26), one = 1 / dpr; i > 0; i--) {
    const x = any() * W, y = any() * H, t = thick[(y / k | 0) * w + (x / k | 0)];
    if (any() > .03 + .97 * t ** 1.3) continue;
    const big = any() ** 20, hue = any(), r = one * (.7 + .5 * any()) + 1.6 * Math.max(u, .7) * big;
    c.globalAlpha = Math.min(1, .14 + .5 * any() ** 3 + .5 * big + (t < .1 ? .16 : 0));
    c.fillStyle = hue < .1 ? '#ffe6c4' : hue < .5 ? '#ffffff' : '#d3e0f6';
    if (big < .16) c.fillRect(x, y, r, r);
    else { c.beginPath(); c.arc(x, y, r * .62, 0, TAU); c.fill(); }
  }
  return true;
}

export async function night(behind, ahead) {
  const deep = $('canvas', behind), top = $('canvas', ahead), c = top.getContext('2d'), wear = getComputedStyle(ahead), own = ['j1', 'j2', 'j3', 'j4', 'j5', 'j6', 'jc', 'jr'].map(k => `--${k}:${wear.getPropertyValue(`--${k}`)}`).join(';'),
    inside = (...ids) => ids.map(id => $(`#${id}`).innerHTML).join(''),
    // Jupiter with its night, on which its lines of latitude and longitude can be seen
    [planet, spark, ...moons] = await Promise.all([
      levels(`<defs><clipPath id="whole"><circle r="100"/></clipPath><linearGradient id="dark"><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset=".84" stop-color="#fff"/></linearGradient><mask id="unlit"><path fill="url(#dark)" d="M-100-100H100V100H-100z"/></mask></defs><g clip-path="url(#whole)"><g opacity=".999">${inside('planet', 'night')}</g></g><g fill="none" stroke="#b4c1d6" stroke-width=".3" opacity=".62" mask="url(#unlit)">${inside('net')}</g>`, 1536, own),
      levels(`<defs>${COLOURS}</defs>${light(0, 0, 100)}`, 256),
      ...NAMES.map(name => levels(inside(name.toLowerCase()), 256))
    ]), ball = Object.fromEntries(NAMES.map((name, i) => [name, moons[i]])),
    // the ways of the moons in the days round the evening of the newest text, as the page has them for whoever has no scripts
    ways = $$('.ways path', ahead).map(p => ({ d: new Path2D(p.getAttribute('d')), colour: getComputedStyle(p).stroke, front: !!p.closest('.is-front') }));
  let W = 0, H = 0, u = 1, size = 1, fitted = 0;

  // the air above Jupiter shines where the Sun stands: close to its edge warm, and farther out as cool as the night
  const air = sheet(1000, 1000);
  {
    const a = air.getContext('2d'), g = a.createRadialGradient(500, 500, 0, 500, 500, 500), side = a.createLinearGradient(300, 0, 660, 0);
    for (const [at, colour] of [[.392, '#fff2dc00'], [.398, '#fff2dc'], [.406, '#eee2ceb0'], [.43, '#c9c8ca66'], [.49, '#93a4bd40'], [.63, '#8396b41e'], [1, '#8396b400']]) g.addColorStop(at, colour);
    a.fillStyle = g;
    a.fillRect(0, 0, 1000, 1000);
    side.addColorStop(0, '#000');
    side.addColorStop(1, '#0000');
    a.globalCompositeOperation = 'destination-in';
    a.fillStyle = side;
    a.fillRect(0, 0, 1000, 1000);
  }

  // the rings are bright where they cross the band of the stars, and hardly there behind the words
  const round = (x, y, colour) => {
    const g = c.createConicGradient(SLOPE, x, y);
    for (const [t, a] of [[0, 1], [.12, .82], [.3, .55], [.42, .22], [.62, .22], [.74, .55], [.9, .82], [1, 1]]) g.addColorStop(t, `rgba(${colour},${a})`);
    return g;
  };
  function rings({ x, y, D, texts, reach, come, clear }) {
    const most = Math.hypot(Math.max(x, W - x), Math.max(y, H - y)), at = age => { const k = age / D; return k < 1 ? reach * k / Math.sqrt(1 - k * k) : Infinity; },
      ring = (r, a, wide, gap = 0) => { if (a * come < .01) return; c.globalAlpha = a * come; c.lineWidth = wide; c.beginPath(); c.arc(x, y, r, DATE + gap, DATE + TAU - gap); c.stroke(); };
    // one for every evening, as long as they do not lie too close together
    c.strokeStyle = round(x, y, '214,225,242');
    for (let age = texts[0].age % 1; age < D; age++) {
      const r = at(age);
      if (r > most) break;
      ring(r, .36 * clamp((at(age + 1) - r - 2.5) / 9, 0, 1) * clamp((r - 4) / 40, 0, 1), 1);
    }
    // and those of the texts, each with its date where there is room for it: not on Jupiter, not on another one, and not among the words
    const gold = round(x, y, '255,227,174');
    let last = Infinity;
    for (const { age, date } of texts.toReversed()) {
      const r = at(age), room = last - r;
      if (r > most || room < .5) continue;
      const long = c.measureText(date).width, seen = room > 22 * size ? smooth(64, 92, r) * smooth(reach, .77 * reach, r) * smooth(0, 24, clear(x + r * Math.cos(DATE), y + r * Math.sin(DATE)) - long / 2) : 0;
      c.strokeStyle = gold;
      ring(r, .9 * clamp(r / 60, .3, 1) * clamp(room / 14, .2, 1), Math.max(1.2, 1.6 * u), seen * (long / 2 + 9) / r);
      if (seen) write(date, x, y, r, long, seen);
      last = r;
    }
    c.globalAlpha = 1;
  }
  // words on a ring, letter by letter
  function write(text, x, y, r, long, a) {
    c.save();
    c.translate(x, y);
    c.globalAlpha = a;
    c.fillStyle = '#ffe3ae';
    let at = -long / 2;
    for (const ch of text) {
      const wide = c.measureText(ch).width;
      c.save();
      c.rotate(DATE + Math.PI / 2 + (at + wide / 2) / r);
      c.fillText(ch, -wide / 2, -r + 5 * size);
      c.restore();
      at += wide;
    }
    c.restore();
  }

  /* x, y: the middle of Jupiter    r: its radius    step: how long one radius of it is on the line of the moons, beyond its edge    turn: how that line lies
     ms: the time that one sees     blur: over how long a time the picture is exposed, in milliseconds
     D: how far away one is, in light days    texts: { age, date } of each, in days and as words    reach: how large the rings are, come: how clearly one sees them
     clear(x, y): how far it is from there to the next words
     from: how far to the left of Jupiter the line goes    line: how clearly one sees it
     woven: the same for the ways of the moons, since: how many hours it is from the evening for which they are drawn
     stars: where the picture covers what is behind it, it has the stars as well. How bright they are */
  function paint(q) {
    const { x, y, r, step, turn, ms, blur = 0, woven = 0, since = 0, line = 1, from = -W } = q, cos = Math.cos(turn), sin = Math.sin(turn), small = smooth(112 * u, 64 * u, r);
    c.clearRect(0, 0, W, H);
    if (q.stars && deep.width) { c.globalAlpha = q.stars; c.drawImage(deep, 0, 0, W * c.dpr, H * c.dpr, 0, 0, W, H); c.globalAlpha = 1; }
    if (q.D) rings(q);
    put(c, [air], x, y, 5 * r, turn);
    const weave = front => {
      if (!woven) return;
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.scale(u, u);
      // time runs down the page: so what was before comes from above while one goes back
      c.translate(0, since * 9.5);
      c.lineWidth = 1.4 / u;
      c.setLineDash(front ? [] : [5 / u, 6 / u]);
      for (const w of ways) {
        if (w.front !== front) continue;
        // they come out of nothing and go back into it, and do not reach the words
        const g = c.createRadialGradient(0, -since * 9.5, 340, 0, -since * 9.5, 640);
        g.addColorStop(0, w.colour);
        g.addColorStop(1, w.colour.replace('rgb(', 'rgba(').replace(')', ', 0)'));
        c.globalAlpha = .85 * woven;
        c.strokeStyle = g;
        c.stroke(w.d);
      }
      c.restore();
    };
    weave(false);
    // the line of the moons has a mark for every radius of Jupiter, and a longer one for every fifth
    c.save();
    c.translate(x, y);
    c.rotate(turn);
    const long = c.createLinearGradient(from, 0, from + 200 * u, 0);
    long.addColorStop(0, '#dfe7f000');
    long.addColorStop(1, '#dfe7f0b0');
    c.strokeStyle = long;
    c.globalAlpha = line;
    c.lineWidth = Math.max(1, 1.4 * u);
    c.beginPath();
    c.moveTo(from, 0);
    c.lineTo(2 * W, 0);
    c.stroke();
    c.lineWidth = 1;
    c.beginPath();
    for (let i = 1; i < 27; i++) for (const side of [-1, 1]) {
      const at = side * (r + i * step);
      c.moveTo(at, 0);
      c.lineTo(at, (i % 5 ? 6 : 12) * Math.max(u, .7));
    }
    c.stroke();
    c.restore();

    /* The moons. As long as time runs fast they are drawn out along their line, as on a picture that was exposed for some hours: a ball so many times one after the other
       that one does not see it, each of them so faint that together they are as bright as one, and a point of light as a line that is brighter where it was slower. drawn says
       how much of a line it is: where that would be shorter than the light is wide it stays a point */
    const fast = blur > .15 * HOUR, now = moonsAt(ms).map((m, i) => {
      const moon = { ...m, big: Math.max(1, DISC[m.name] * u * (r / u / 310) ** (r / u < 310 ? .5 : 1.6)), high: m.high * 66 * Math.max(u, .7), d: along(m.at, r, step), a: 1, drawn: 0 };
      if (!fast) return { ...moon, many: [moon] };
      const at = (k, n) => { const o = moonsAt(ms + (k / (n - 1) - .5) * blur)[i]; return { ...o, d: along(o.at, r, step) }; }, path = Array.from({ length: 30 }, (_, k) => at(k, 30)), long = path.reduce((sum, o, k) => k ? sum + Math.abs(o.d - path[k - 1].d) : 0, 0),
        n = small < 1 ? clamp(Math.ceil(long / 1.5), 1, 120) : 0, seen = clamp(1.5 * moon.big / (long + moon.big), .2, .96);
      return { ...moon, path, drawn: smooth(.15, 1.2, long / moon.high), many: n > 1 ? Array.from({ length: n }, (_, k) => at(k, n)) : n ? [moon] : [], a: n > 1 ? 1 - (1 - seen) ** (1 / Math.max(1, n * moon.big / (long + moon.big))) : 1 };
    });
    const place = d => [x + d * cos, y + d * sin], draw = front => {
      for (const m of now) {
        if (small < 1) for (const o of m.many) if (o.front === front && isSeen(o)) { c.globalAlpha = m.a * (1 - small); put(c, ball[m.name], ...place(o.d), m.big, turn); }
        if (small && m.drawn < 1 && m.front === front && isSeen(m)) { c.globalAlpha = small * (1 - m.drawn); put(c, spark, ...place(m.d), m.high); }
        if (!small || !m.drawn) continue;
        c.strokeStyle = '#f2f6fc';
        for (let k = 1; k < m.path.length; k++) {
          const [p, q] = [m.path[k - 1], m.path[k]];
          if (q.front !== front || !isSeen(q)) continue;
          const bright = (6 * u / (m.path.length * Math.max(.2, Math.abs(q.d - p.d)))) ** .4;
          for (const [wide, a] of [[7, .22], [2.2, 1]]) { c.globalAlpha = small * m.drawn * m.high / 66 * Math.min(1, a * bright); c.lineWidth = wide * Math.max(u, .6); c.beginPath(); c.moveTo(...place(p.d)); c.lineTo(...place(q.d)); c.stroke(); }
        }
      }
      c.globalAlpha = 1;
    };
    draw(false);
    put(c, planet, x, y, 2 * r, turn);
    weave(true);
    draw(true);
    // where each of them stands, for its name
    return now.map(m => ({ name: m.name, seen: isSeen(m), d: m.d, x: x + m.d * cos, y: y + m.d * sin, big: small > .5 ? m.high * .3 : m.big }));
  }
  return {
    // -> once more when the stars are there as well
    fit(unit, middle, words) {
      const dpr = density(), now = ++fitted;
      [W, H, u, c.dpr] = [ahead.clientWidth, ahead.clientHeight, unit, dpr];
      top.width = Math.round(W * dpr);
      top.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = clamp(u, .95, 1.5);
      c.font = `550 ${14.5 * size}px ${wear.fontFamily}`;
      return stars(deep, behind.clientWidth, behind.clientHeight, dpr, unit, middle, words, () => now === fitted);
    },
    paint
  };
}
