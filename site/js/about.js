/* The page about me: the light under the tree and what becomes of it while the page goes by. The light itself is drawn by shade.js, and
   whatever only fades or moves is in about.css. */
import { $, $$, chance, clamp, density, mix, ready, smooth, softly } from './draw.js';
import { SLOPES, drawn, folded, numbers, rope, through } from './name.js';
import { markPath } from './mark.js';
import { cast, hers, ride, wall } from './shade.js';
import { field, galaxy, sky } from './spots.js';
import { calm, near, soon, watch } from './watch.js';

// where the browser cannot move things along with the page, or somebody wants less motion, every part has a picture of its light instead
const still = calm || !CSS.supports('animation-timeline: view()');
const root = document.documentElement, stage = $('.stage'), sheet = $('.wall'), name = $('.stage .name'), [made, moon] = ['.made', '.moon'].map(q => $(q)),
  // how far a part has come, in windows: 0 when its upper edge is at the top of the window
  since = part => -part.getBoundingClientRect().top / innerHeight,
  // how far a part that is higher than the window has gone by: 0 when it begins to fill the window, 1 when it begins to leave it
  gone = part => { const b = part.getBoundingClientRect(); return -b.top / Math.max(1, b.height - innerHeight); };

/* ---------- what costs something is made only when its part of the page is not far any more, and what is drawn once is drawn again when it
   has got another size */
async function fitted(canvas, distance, draw) {
  await near(canvas, distance);
  let was = '', due = 0;
  new ResizeObserver(() => {
    clearTimeout(due);
    due = setTimeout(() => { const now = `${canvas.clientWidth} ${canvas.clientHeight}`; if (canvas.clientWidth && now !== was) { was = now; draw(); } }, was && 300);
  }).observe(canvas);
}

/* ---------- the light on the wall. Dark paint gets less of it, so the letters are drawn once more, for the light alone. The large
   crescents are where the first records will be, and where words stand the crown of the tree is open */
const all = $$('.disc'), discs = $$('.moon .disc'), said = $$('.who, .made p'), menu = $$('.top nav, .top .tool'),
  letters = c => {
    const b = name.getBoundingClientRect(), s = stage.getBoundingClientRect();
    c.translate(b.left - s.left, b.top - s.top);
    c.scale(b.width / 36, b.width / 36);
    c.fill(new Path2D(markPath(.62, -60, 200, 120)));
  },
  unit = () => Math.max(innerWidth / 1600, Math.min(innerWidth / 800, innerHeight / 1200)),
  // where words are on a picture whose upper left corner is that of the part
  boxes = (part, words, much) => {
    const s = part.getBoundingClientRect();
    return words.map(e => { const b = e.getBoundingClientRect(); return [b.left - s.left + b.width / 2, b.top - s.top + b.height / 2, b.width / 2 + 30, b.height / 2 + 26, much(e)]; }).filter(w => w[4] > .02 && w[1] > -200 && w[1] < innerHeight + 200);
  };
let light = null, places = [], over = [];
const measure = () => {
  const m = menu.map(e => e.getBoundingClientRect()).filter(b => b.width), left = Math.min(...m.map(b => b.left)), right = Math.max(...m.map(b => b.right)), s = $('.moon .discs').getBoundingClientRect();
  over = [(left + right) / 2, 26, (right - left) / 2 + 20, 34, .82];
  places = discs.map(d => { const b = d.getBoundingClientRect(); return [b.left - s.left + b.width / 2, b.top - s.top + b.height / 2, b.width / 2]; });
};
let last = 0, moves = 0;
function shine(now) {
  // by itself the wind needs no more than thirty pictures a second
  if (now - last < 30 && now - moves > 150) return;
  last = now;
  // in the evening the wall fades out (about.css), and then nobody sees it any more
  const t = since(made), m = since(moon), covers = smooth(-.36, .22, m), silver = smooth(-.48, .04, m);
  if (m < .92) light.draw(now / 1000, {
    one: unit(), moon: mix(2.2, .36, covers), silver, more: covers, paint: 1 - smooth(.88, 1.06, t), leaves: 1 - .3 * smooth(0, .4, t) - .3 * silver,
    // at first the large ones are as pale as light that is spread so far; what the Moon leaves of them is sharp and bright
    big: covers > .01 ? places.map(p => [...p, mix(.26, 2.4, smooth(-.18, .12, m)) * smooth(-.5, -.2, m)]) : [],
    words: [over, ...boxes(stage, said, e => +getComputedStyle(e).opacity).sort((a, b) => b[4] - a[4])]
  });
}
/* where nothing moves, the light of each of the first three parts is drawn once, and lies on that part like a print */
function lay() {
  const alone = { one: unit() }, pictures = [
    [moon, { ...alone, moon: .36, silver: 1, more: 1, paint: 0, leaves: .4, big: places.map(p => [...p, 2.4]) }], [made, { ...alone, leaves: .7, words: boxes(made, $$('p', made), () => 1) }],
    [stage, { ...alone, words: [over, ...boxes(stage, [said[0]], () => 1)] }]
  ];
  for (const [part, how] of pictures) {
    light.draw(3, how);
    if (part === stage) continue;
    // it lies on what is drawn, but under the words
    const own = $('.own', part) || Object.assign(document.createElement('canvas'), { className: 'own', ariaHidden: 'true' });
    $('.text, .told', part).before(own);
    Object.assign(own, { width: sheet.width, height: sheet.height });
    own.getContext('2d').drawImage(sheet, 0, 0);
  }
}

addEventListener('scroll', () => { moves = performance.now(); }, { passive: true });
addEventListener('resize', () => { measure(); soon(); });
measure();
document.fonts?.ready.then(measure);
wall(sheet, letters).then(l => {
  light = l;
  // only then the words about the eclipse stand in the dark of a Moon (about.css)
  root.classList.toggle('is-lit', !!l);
  if (l && still) fitted(sheet, '0px', lay);
  else if (l) watch(stage, shine, { always: true });
  // a phone may take the light away to save memory: then the Moon goes too, and they get dark ink again
  if (l && !still) sheet.addEventListener('webglcontextlost', () => { sheet.remove(); root.classList.remove('is-lit'); });
});

/* ---------- she stands in the same light */
const girl = $('.girl');
if (girl) {
  const picture = $('.her', girl);
  ready(picture).then(() => hers($('.lit', girl), picture)).then(draw => {
    let before = 0;
    if (draw) watch(girl, now => { if (now - before > 30 || calm) { before = now; draw(calm ? 3 : now / 1000); } }, { always: true });
  });
}

/* ---------- the rope: it lies on the ground in curves, is pulled tight round the triangle over one stroke, and then goes on to the next */
const tied = $('.rope'), knots = $$('circle', tied), cord = $('path', tied), long = $$('.long'), loose = knots.map((_, k) => { const a = k * Math.PI / 6; return [Math.cos(a) * .3 + Math.cos(2 * a + 1) * .34, Math.sin(a) * .2 + Math.sin(3 * a) * .26]; }),
  // the knots of each triangle are counted from where they are nearest to those of the one before, or the rope would cross itself on the way
  ropes = SLOPES.reduce((all, _, i) => {
    const mine = rope(i), before = all.at(-1), far = l => l.reduce((sum, p, k) => sum + (p[0] - before[k][0]) ** 2 + (p[1] - before[k][1]) ** 2, 0);
    return [...all, before ? [mine, mine.toReversed()].flatMap(l => l.map((_, by) => [...l.slice(by), ...l.slice(0, by)])).reduce((a, b) => far(b) < far(a) ? b : a) : mine];
  }, []);
function pull(p) {
  const at = clamp(p, 0, .9999) * SLOPES.length, i = Math.floor(at), t = at - i, next = Math.min(i + 1, SLOPES.length - 1), way = i === next ? 0 : smooth(.52, .96, t),
    slack = i || t > .3 ? Math.sin(Math.PI * way) : 1 - smooth(0, .3, t), a = ropes[i], b = ropes[next];
  const now = a.map((q, k) => [0, 1].map(j => mix(q[j], b[k][j], way) + loose[k][j] * slack));
  cord.setAttribute('d', through(now, slack));
  knots.forEach((c, k) => { c.setAttribute('cx', now[k][0].toFixed(3)); c.setAttribute('cy', now[k][1].toFixed(3)); });
  numbers(way > .5 ? next : i).forEach(([n, x, y], k) => { long[k].style.cssText = `--x:${x.toFixed(2)};--y:${y.toFixed(2)};--seen:${1 - smooth(0, .25, slack)}`; if (long[k].textContent !== n) long[k].textContent = n; });
}
/* the letters get thin, down to the line in their middle, and this line folds up like a carpenter's rule (name.js) */
const strokes = $('path', name), folds = $('.folds path'), stem = $('.stem');
let thick = .62, lies = 1;
function fold(t) {
  // the line is 2.4 pixels wide, like all the others on the site
  const slim = smooth(.88, 1.08, t), now = mix(.62, 86.4 / name.clientWidth, slim), how = smooth(1.07, 1.42, t);
  if (now !== thick) {
    strokes.setAttribute('d', markPath(thick = now, -60, 200, 11.1));
    stem.style.scale = `${thick / .62} 1`;
  }
  if (how !== lies) folds.setAttribute('d', drawn(folded(lies = how, 200)));
  root.classList.toggle('is-folding', slim === 1);
}
if (!still) watch(stage, () => { pull((gone(made) - .29) / .58); fold(since(made)); });
// the small signature in the menu is there when the line of the large one has arrived at the menu, or the large one has left
const sign = () => root.classList.toggle('is-signed', still ? since(made) > .7 : since(moon) > -.02);
addEventListener('scroll', sign, { passive: true });
sign();

/* ---------- the records turn while they can be seen, and only the one in the middle of the window wears its colours, or the one that
   somebody points at */
const turns = new IntersectionObserver(l => { for (const e of l) e.target.classList.toggle('is-turning', e.isIntersecting); });
for (const d of all) turns.observe(d);
let front = null;
function choose() {
  let best = 1e9, next = null, under = false;
  for (const d of all) {
    const b = d.getBoundingClientRect(), far = Math.hypot(b.left + b.width / 2 - innerWidth / 2, b.top + b.height / 2 - innerHeight / 2) - b.width * .7;
    if (b.bottom <= 0 || b.top >= innerHeight) continue;
    if (far < best) { best = far; next = d; }
    under ||= b.top < 60;
  }
  root.classList.toggle('is-over', under);
  if (next === front) return;
  front?.classList.remove('is-front');
  (front = next)?.classList.add('is-front');
}
for (const part of ['.moon', '.records', '.space'].map(q => $(q))) watch(part, choose);

/* ---------- the deep sky is drawn once, shortly before it is needed. Some large ones stand where the picture wants them, in wide windows and
   in upright ones. Where the words are there is nothing large, and nothing lies over the Milky Way */
const space = $('.space');
async function heaven() {
  const f = Math.max(innerWidth / 1600, innerHeight / 860), [far, mid, near] = $$('.deep'), w = far.clientWidth / f, h = far.clientHeight / f, x = w / 2, up = $('.space .still').getBoundingClientRect().top - innerHeight * .04, ours = $('.ours'), half = ours.clientWidth / 2, milky = $('canvas', ours),
    room = (e, more) => { const b = e.getBoundingClientRect(); return [b.left - more, b.top - up - more, b.right + more, b.bottom - up + more].map(v => v / f); }, words = room($('.vast'), 34), free = [words, room($('.here span'), 30)];
  // it is measured as it lies when it has turned away; its corners are empty
  milky.style.cssText = 'animation: none; transform: var(--tilted)';
  free.push(room(milky, -milky.getBoundingClientRect().height * .11));
  milky.style.cssText = '';
  const clear = ([cx, cy, r]) => cx + r < words[0] || cx - r > words[2] || cy + r < words[1] || cy - r > words[3], great = (innerWidth > innerHeight ? [
      [x - 470, 262, 122, { tilt: .82, angle: .5, seed: 4.2, wind: -2.9, warm: .12 }], [x + 560, 780, 168, { kind: 1, angle: -.55, seed: 2.6 }], [x - 30, 176, 60, { tilt: .42, angle: 2.2, seed: 7.3, arms: 3, wind: 3.1 }],
      [x + 285, 850, 30, { kind: 4 }], [x - 696, 640, 46, { kind: 4 }], [x - 188, 390, 24, { kind: 4, bright: .8 }]
    ] : [
      [w * -.01, h * .16, w * .19, { tilt: .82, angle: .5, seed: 4.2, wind: -2.9, warm: .12 }], [w * .78, h * .44, w * .2, { kind: 1, angle: -.55, seed: 2.6 }], [w * .08, h * .4, 26, { kind: 4 }], [w * .9, h * .1, 18, { kind: 4, bright: .8 }]
    ]).filter(clear);
  // the first two of them stand free as well
  free.push(...great.slice(0, 2).map(([cx, cy, r, { kind }]) => { const a = r * (kind ? .55 : .8); return [cx - a, cy - a, cx + a, cy + a]; }));
  $('.here').hidden = !await sky([
    { canvas: far, one: f, all: field(w, h, 'far') }, { canvas: mid, one: f, fine: density(1.5), all: field(w, h, 'mid', free) }, { canvas: near, one: f, fine: density(), all: [...field(w, h, 'near', free), ...great.map(g => galaxy(...g))] },
    { canvas: milky, one: 1, fine: 1.2 * density(1.7), all: [galaxy(half, half, half, { tilt: .99, seed: 5.2, wind: 2.6, warm: .15 })] }
  ]);
}
fitted($('.deep'), '2600px', heaven);

/* ---------- the car. What runs over it has to know its bodywork: a picture of it, painted in soft strokes on the field of the painting, which
   goes on for the door below it. Red is what lies level, green how much shade it takes, blue how it bulges (shade.js) */
const car = $('.car'), drive = $('.ride');
function bodywork() {
  const paper = (width, height) => Object.assign(document.createElement('canvas'), { width, height }).getContext('2d'), x = paper(1400, 800);
  const shape = (...p) => new Path2D(`M${p.join('L')}Z`), round = (...p) => { const o = new Path2D(); o.ellipse(...p); return o; };
  const soft = (r, colour, path) => softly(x, r, d => { d.shadowColor = colour; d.fill(path); });
  x.fillStyle = '#00ff80';
  x.fillRect(0, 0, 1400, 800);
  x.globalCompositeOperation = 'lighter';
  // the bonnet, the boot, the brim of her hat
  soft(44, '#ff0000', shape([-160, 160], [150, 190], [60, 380], [290, 500], [-160, 540]));
  soft(36, '#ff0000', shape([1050, 190], [1560, 260], [1560, 400], [1190, 420], [1060, 380]));
  x.globalCompositeOperation = 'source-over';
  // round things: her hat, and the two edges on which the flank bends away
  soft(26, '#80ffff', round(900, 120, 70, 90, -.5, 0, 7));
  soft(20, '#40ffc0', shape([330, 470], [1140, 412], [1440, 396], [1440, 440], [1140, 452], [330, 512]));
  soft(26, '#00ff48', shape([-60, 672], [1460, 610], [1460, 690], [-60, 760]));
  // what is written on the door stands in the sun
  soft(34, '#004c80', shape([520, 470], [1010, 440], [1000, 640], [540, 668]));
  // the glass, her arms and what is dark inside take little shade, and her face takes none
  soft(9, '#007080', shape([350, 62], [470, 62], [404, 250], [300, 450], [110, 425], [80, 330]));
  soft(14, '#006080', shape([440, 225], [700, 225], [760, 180], [900, 200], [1040, 300], [1040, 410], [440, 440]));
  soft(12, '#000080', round(805, 215, 62, 72, 0, 0, 7));
  // and outside of the car there is nothing
  x.globalCompositeOperation = 'multiply';
  const y = paper(1400, 800);
  y.fillStyle = '#ff00ff';
  y.fillRect(0, 0, 1400, 800);
  y.fillStyle = '#fff';
  y.fill(new Path2D(drive.dataset.car));
  y.fillRect(0, 610, 1400, 190);
  x.drawImage(y.canvas, 0, 0);
  return x.canvas;
}
near(drive, '2600px').then(() => ride(drive, bodywork())).then(draw => {
  let before = 0, way = 0;
  // she drives at the same speed on every window, some 500 units a second
  if (draw) watch(drive, now => { way += Math.min(60, now - before) * .5; before = now; draw(calm ? 640 : way); }, { always: true });
});
/* the trees behind her go by. They are those of the painting: three pieces of it without the car, one beside the other and once more turned
   round, smeared along the way until no seam is left. What is drawn goes round, so it lies there twice. Nearer than these go a few trunks */
const PIECES = [[1002, 398], [556, 122], [14, 150]], LONG = 1640, HIGH = 200;
async function woods(far, close) {
  const from = $('.trees'), c = document.createElement('canvas'), x = c.getContext('2d'), any = chance(8), once = Object.assign(document.createElement('canvas'), { width: LONG / 2, height: HIGH });
  if (!await ready(from)) return;
  // first the painting whole, as large as its field: a browser says how large it shows a picture, and not how many pixels the file has
  const field = Object.assign(document.createElement('canvas'), { width: 1400, height: 600 });
  field.getContext('2d').drawImage(from, 0, 0, 1400, 600);
  const sum = PIECES.reduce((s, [, w]) => s + w, 0) * 2, k = LONG / 2 / sum;
  Object.assign(c, { width: LONG / 2, height: HIGH });
  let at = 0;
  for (const back of [1, -1]) for (const [left, w] of PIECES) {
    x.setTransform(back, 0, 0, 1, (back > 0 ? at : at + w) * k, 0);
    x.drawImage(field, left, 8, w, 184, 0, 0, w * k + 1, HIGH);
    at += w;
  }
  // each time the mean of all pictures until then
  const y = once.getContext('2d');
  for (let i = 0; i < 40; i++) { y.globalAlpha = 1 / (i + 1); for (const by of [-LONG / 2, 0]) y.drawImage(c, by + i * 1.6, 0); }
  Object.assign(far, { width: LONG, height: HIGH });
  Object.assign(close, { width: LONG, height: HIGH });
  for (const by of [0, LONG / 2]) far.getContext('2d').drawImage(once, by, 0);
  const z = close.getContext('2d'), trunks = [90, 330, 420, 690].map(p => [p + any() * 40, 22 + 34 * any(), .34 + .3 * any()]);
  for (const by of [-LONG / 2, 0, LONG / 2, LONG]) for (const [p, wide, dark] of trunks) {
    const g = z.createLinearGradient(p + by - wide, 0, p + by + wide, 0);
    for (const [t, a] of [[0, 0], [.32, .8], [.5, 1], [.62, .72], [1, 0]]) g.addColorStop(t, `rgb(62 68 82 / ${a * dark})`);
    z.fillStyle = g;
    z.fillRect(p + by - wide, 0, wide * 2, HIGH);
  }
  car.classList.add('has-woods');
}
if (!still && $('.trees')) near(drive, '2600px').then(() => woods(...$$('.woods canvas'))).then(() => new IntersectionObserver(l => car.classList.toggle('is-driving', l.at(-1).isIntersecting)).observe(car));

/* ---------- the shadow of leaves on the sleeve, softer than anything before. The ink lies above it */
const shade = $('.shade');
fitted(shade, '900px', () => {
  const one = Math.max(shade.clientWidth / 1060, .6), W = shade.clientWidth / one, H = shade.clientHeight / one;
  cast(shade, { one, colour: '#33434c', seed: 12, layers: [
    [30, [[W + 60, -40, 2.6, 760, -.2, 9, 12, 120], [-80, 420, .1, 640, .3, 8, 12, 116], [W + 80, H * .7, 2.9, 700, .4, 9, 12, 120]], .55],
    [7, [[W + 40, 130, 2.8, 560, -.3, 6, 11, 108, 6], [-40, 640, -.2, 400, .4, 5, 10, 104, 5], [W + 60, H * .84, 3, 480, .3, 5, 11, 108, 6]]]
  ] });
});

/* ---------- how much this page was, as the browser has counted it */
const kept = $('.after details'), count = $('.count', kept);
kept.addEventListener('toggle', () => {
  const files = ['navigation', 'resource'].flatMap(kind => performance.getEntriesByType(kind)), size = files.reduce((sum, f) => sum + f.encodedBodySize, 0);
  count.textContent = `This page came as ${files.length} files, ${Math.round(size / 1000)}\u00a0KB.`;
  count.hidden = !size;
});
