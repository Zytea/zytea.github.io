/* Where everything stands in each scene, for a window of any size.
   To move something, change its pose here. Everything between two poses is worked out from them.

     orbit   the line round her, see orbit.js
     sign    the signature: { jx, jy the point where its lines meet, u its grid unit, w its weight, l, r, b where its
             three open lines end }
     her     { x, y, w } the painting of her, in px
     look    where the room is seen from, see rooms.js

   A scene that is missing from the page is simply skipped. Sky is one scene with seven steps, from the planets to
   everything. */
import { RAD as D, TAU, clamp, mix, smooth } from './draw.js';
import { roomAt } from './rooms.js';
import { orbit } from './orbit.js';

export const STEPS = 7;                                              // how often you can move away in Sky

/* o = { order: the scenes on this page, high: { name: height for its width } of the paintings,
         s, phone, low, least, slim, over: see stageSize() in draw.js, navH: how high the list of scenes is,
         stops: where the names of the scenes stand in the list,
         top: how far down the title of each scene reaches,
         only: a page, with one scene at the top and the way down under it
         dive: on the page of Sky. There the universe steps aside for the text, and every chapter of it is one step
         gallery: on the page of her paintings. Only she, the rooms and the line; she stands on one side, and the
         words on the other } */
export function layout(w, h, { order, high, s, phone, low, least, slim, over, navH, stops, top = {}, only, dive, gallery }) {
  const L = {
      w,
      h,
      phone,
      low,
      least,
      order,
      only,
      gallery,
      navH,
      stops,
      top,
      s
    },
    pick = (a, b) => phone ? a : b,
    // on a phone: how large the letters are, as in stage.css
    em = clamp(13 * s, 12.5, 22);
  // how much larger than at first the names in the universe are
  L.type = phone ? clamp(w / 520, 1, 1.5) : Math.max(1, Math.min(1.6, s), least / 12 || 0);
  const plain = { wide: 1.6, lead: 0, ticks: .8, figures: 0, stars: 1, bodies: 1, rot: 0, tall: 1, there: 1 };
  L.look = Object.fromEntries(order.map(n => [n, roomAt(n, w, h, phone)]));
  // where something in the painted room is on the stage
  const paint = (n, u, v) => {
    const b = L.look[n] || roomAt(n, w, h, phone);
    return [b.x + u * b.w, b.y + v * b.h];
  };

  // On a phone the clock of Now has the room between the title and the time to itself: the painter's name above it and
  // the digits below it stay clear of the ring
  const digits = h - navH - (only ? 46 : 16) - 11.4 * em - h * .07;                         // .asp-face in stage.css
  if (phone) {
    const above = gallery ? h * .105 : Math.max(top.now || 0, 88 * Math.min(1, s)) + 14,
      below = gallery ? h * .585 : digits - 10;
    L.clock = { x: w * .5, y: (above + below) / 2, r: Math.min(w * .44, (below - above) / 2) };
  }

  // ---------- she
  const pw = phone ? Math.min(w * 1.42, h * .74) : Math.min(w * .75, h * 1.2), her = {},
    // 1: a window that is hardly wider than it is high, such as half of a screen
    half = phone ? 0 : smooth(1.25, .98, w / h);
  her.home = phone
    ? { x: w * .5 - pw * .37, y: h * .03, w: pw }
    : { x: w * -.007 + Math.max(0, w - h * 1.7) * .16, y: h * 1.089 - pw * high.home, w: pw };
  {
    const v = phone ? Math.min(w * 1.75, h * .84) : Math.min(w * .69, h * 1.12);
    // she is there from head to foot, and stands on the line that runs from the name
    her.ship = { x: w * (phone ? -.16 : .015), y: h - navH - (phone ? 10 : -3) - v * high.ship, w: v };
  }
  {
    const v = phone ? Math.min(w * 1.15, h * .52) : Math.min(w * .60, h * .96);
    her.signal = phone
      ? { x: w * .5 - v * .43, y: h * .455 - v * high.signal * .62, w: v }
      : { x: w * .385 - v * .46, y: h * 1.03 - v * high.signal, w: v };
  }
  {
    // in half of a screen she steps aside for the words
    const [cx, cy] = paint('now', .708, .455),
      v = phone ? Math.min(w * 1.02, h * .52) : Math.min(h * .90, w * mix(.56, .52, half));
    her.now = phone
      ? { x: w * .5 - v * .42, y: L.clock.y - v * .30, w: v }
      : { x: cx - v * .40 + half * w * .085, y: cy - v * .30, w: v };
  }
  {
    const v = phone ? Math.min(w * 1.2, h * .56) : Math.min(w * .47, h * mix(.64, .75, smooth(600, 880, h)));
    her.sky = { x: w * (phone ? -.22 : -.025), y: h - v * high.sky, w: v };
  }
  if (gallery) {
    // how wide, where its middle is, where it ends below
    const put = (n, wide, middle, foot) => { her[n] = { x: middle - wide / 2, y: foot - wide * high[n], w: wide }; };
    if (phone) {
      const v = w * 1.5;
      put('home', Math.min(w * 1.42, h * .72), w * .62, h * .66);
      her.ship = { x: w * .5 - v * .30, y: h * .10, w: v };
      put('sky', Math.min(w * 1.25, h * .66), w * .54, h * .63);
    } else {
      put('home', Math.min(w * .69, h * 1.14), w * .315, h * 1.07);
      her.ship = { x: w * -.022, y: h * .07, w: Math.min(w * 1.02, h * 1.66) };
      put('signal', Math.min(w * .64, h * 1.04), w * .70, h * 1.04);
      put('sky', Math.min(w * .60, h * .98), w * .29, h * 1.0);
    }
  }
  L.her = her;

  // ---------- the orbit
  const poses = {};
  {
    const f = her.home;
    poses.home = {
      ...plain,
      cx: f.x + f.w * .3537,
      cy: f.y + f.w * .5444,
      r: f.w * .4352,
      inc: 24 * D,
      roll: 23.44 * D,
      wide: 2.4,
      lead: 10,
      figures: .8,
      rot: -24 * D
    };
  }
  // on the floor of the archive
  poses.repos = {
    ...plain,
    cx: w * pick(.5, .60),
    // its highest point stays under the last line of the tree
    cy: phone ? h * 1.06 : Math.max(h * 1.04, h * .805 + 26 + w * .1145),
    r: w * pick(1.05, .66),
    inc: 9.5 * D,
    roll: -3 * D,
    rot: -70 * D,
    // on a phone the list of scenes stands there
    there: pick(0, 1)
  };
  poses.writing = { ...poses.repos, rot: -80 * D };
  {
    // down to here there is room on the right of these two scenes: there the line begins
    const at = orbit(poses.writing), P = Array.from({ length: 90 }, (_, i) => at(i * TAU / 90));
    L.shelf = Math.min(h - navH, ...P.filter(p => p[0] > w * .5 && p[0] < w).map(p => p[1])) - 14 * Math.max(1, s);
  }
  poses.ship = {
    ...plain,
    cx: w * pick(.5, .55),
    cy: h * pick(.36, .47 + half * .018),
    r: w * pick(.78, .56),
    inc: 13 * D,
    roll: 9 * D,
    stars: 1,
    rot: -100 * D
  };
  {
    const f = her.signal;
    poses.signal = {
      ...plain,
      cx: f.x + f.w * .45,
      cy: phone ? f.y + f.w * .50 : (h - navH) * .51,         // the lowest step stands above the list of scenes
      r: phone ? f.w * .404 : Math.min(w * .31, (h - navH) * .48),
      inc: 63 * D,
      roll: -9 * D,
      ticks: 0,
      stars: 0,
      bodies: 0,
      rot: -140 * D
    };
  }
  {
    const [x, y] = paint('now', .708, .455), r = L.look.now ? L.look.now.h * .462 : h * .46,
      { x: cx, y: cy, r: ring } = L.clock || { x, y, r };
    poses.now = {
      ...plain,
      cx,
      cy,
      r: ring,
      inc: 90 * D,
      roll: 0,
      stars: 0,
      bodies: 0,
      ticks: 0,
      wide: 1.2,
      rot: -180 * D
    };
  }
  {
    const r = phone ? w * .52 : Math.min(w * .53, h * .85),
      // on a phone it hangs between the words above it, and the names and the words below it. Where there is less
      // room it is flatter
      over = (top?.models || 0) + 16,
      under = h - navH - (only ? 44 : 10) - 9.4 * em - 28,
      flat = phone ? Math.asin(clamp((under - over) / 2 / r, .22, .454)) : 21 * D,
      tall = r * Math.hypot(Math.sin(flat), Math.sin(5 * D));
    poses.models = {
      ...plain,
      cx: w * .5,
      cy: phone
        ? Math.min(Math.max(h * .54, over + tall), under - tall)
        : Math.min(h * .60, h - navH - 26 - 84 * clamp(s, .8, 1.5) - r * .37),
      r,
      inc: flat,
      roll: 5 * D,
      stars: 0,
      bodies: 0,
      ticks: .7,
      wide: 2,
      rot: -230 * D
    };
  }
  // on a phone the ring hangs below the words, and does not go lower than her eyes. FLAT: how far it reaches up and
  // down for its radius
  const FLAT = .795,
    words = top?.sky || 224 * clamp(L.s, .93, 1.34),
    ring = phone
      ? Math.min(w * .45, h * .27, (her.sky?.y + .22 * her.sky?.w - words) / FLAT / 2 || 1e9)
      : Math.min(h * .415, w * .272);
  poses.sky = {
    ...plain,
    cx: phone ? Math.min(w * .54, w - 22 - ring) : w * .597,
    cy: phone ? Math.max(h * .43, words + 4 + ring * FLAT) : h * .455,
    r: ring,
    inc: 52 * D,
    roll: 10 * D,
    stars: 0,
    bodies: 0,
    ticks: .8,
    wide: 1.8,
    rot: -300 * D
  };
  {
    // on the page of Sky the words pass by on the right of the ring. In a narrow window they run over it, as on a phone,
    // and in one that is low, too, the ring stands at the left edge. page.css puts the words there
    const edge = 24 * least / 11,
      r = phone ? Math.min(w * .44, h * .27)
        : over ? Math.min(w * .40, h * .40)
        : Math.min(h * .445, w * (slim ? .235 : .30)),
      cx = slim ? edge + r : w * (phone ? .48 : over ? .43 : .345);
    poses.dive = { ...poses.sky, cx, cy: h * pick(.36, .485), r };
    // no name of the sky stands where words may stand while the ring is bright
    L.passing = phone ? [[0, 0, w, 140], [w * .88, 0, w, h], [0, h * .45, w, h]]
      : [[over ? w * .86 : slim ? cx + r + edge : w * .655, 0, w, h], [0, h - navH * 2.2, w, h]];
  }
  if (gallery) { // here the line goes round her in every room
    const round = (n, u, v, r, inc, roll, more) => {
      const f = her[n];
      poses[n] = {
        ...poses.home,
        cx: f.x + u * f.w,
        cy: f.y + v * f.w,
        r: r * f.w,
        inc: inc * D,
        roll: roll * D,
        ...more
      };
    };
    round('ship', .225, .235, .20, 26, -17, { rot: -90 * D });
    round('signal', .42, .50, .43, 20, 14, { rot: -150 * D });
    round('sky', .39, .47, .42, 22, -15, { rot: -300 * D });
    for (const n in poses) poses[n].lead = 0;
    poses.now = { ...poses.now, ticks: .7, wide: 2 };
  }
  // no orbit in here: the line goes to the things
  poses.cabin = { ...plain, cx: w * .5, cy: h * .5, r: w * .5, inc: 20 * D, roll: 0, stars: 0, bodies: 0, there: 0 };
  L.orbits = poses;

  // ---------- the signature
  // Large at home, where the line that hangs from the Y flows into the orbit; small in the corner elsewhere.
  // Its open lines run out into the light, or to the thing they point at
  const at = orbit(poses.home),
    us = L.small = phone ? 2.2 * Math.min(1, s) : clamp(w / 460, 2.7, 4),
    edge = phone ? w - 14 : w * .985;
  const u = phone ? Math.min((w - 32) / 36, h * .0135) : Math.min((edge - at.stemX) / 28.6, h * .0218),
    x = phone ? (w - 36 * u) / 2 : at.stemX - 9 * u,
    y = phone
      // under it stand the words, and under them who painted her
      ? Math.min(h * .665, h - navH - 18.8 * u - 5.4 * em - 8)
      : Math.max(h * .085, 34);
  const sign = (x, y, u, w, l, r, b) => ({ jx: x + 9 * u, jy: y + 11 * u, u, w, l, r, b });
  poses.home.lead = phone || gallery ? 0 : u * .52;
  L.mark = { x, y, u };
  L.stem = phone ? y + 18 * u : at.stemY + 1.5;
  const signs = { home: sign(x, y, u, .52, -20, w + 20, L.stem) },
    small = i => phone
      ? sign(w - 15.5 * us - 36 * us, 20, us, .72, w - 15.5 * us - 33 * us, w + 12, 20 + 18 * us)
      : sign(26 * s, h - navH - 11 * us, us, .66, -12, stops[i] ?? w * .5, h + 12);
  order.forEach((name, i) => { if (name !== 'home' || gallery) signs[name] = small(i); });
  L.signs = signs;

  // ---------- the instruments at home, and the ship
  // They circle her like everything else, each on its orbit round the same middle: its name, the number of its orbit,
  // how far to the right and how far down in the free space, and how wide it is. kit.js does the rest
  L.kit = null;
  if (!phone) {
    const k = clamp(s, .60, 1.5),
      left = at.stemX + 44 * k,
      right = w - 30 * k,
      top = y + 12.4 * u,
      foot = h - navH - 4,
      // where the free space is tall and narrow they stand in two columns
      tall = right - left < (foot - top) * .72;
    L.kit = {
      k: tall ? clamp((right - left) / 430, .6, 1.5) : k,
      left,
      right,
      top,
      foot,
      all: tall
        ? [
          ['display', 0, .2, 0, 184],
          ['tape', 1, .84, .13, 160],
          ['sphere', 1, .2, .54, 104],
          ['chronometer', 2, .88, .54, 106],
          ['model', 2, .27, .98, 160],
          ['notes', 3, .88, .95, 122]
        ]
        : [
          ['display', 0, .235, 0, 184],
          ['tape', 1, .645, 0, 160],
          ['sphere', 1, .365, .8, 104],
          ['chronometer', 2, .905, .4, 106],
          ['model', 2, .59, .82, 160],
          ['notes', 3, .885, .94, 122]
        ]
    };
  }
  // Most paintings end in a straight edge below. Where that lies inside the window she dissolves above it, from here
  // to there. The violinist is there from head to foot. On a phone the clock of Now stands under her
  L.hem = {};
  // and the long ribbon of the violinist ends where the words of the gallery begin
  L.side = gallery && !phone ? { ship: [w * .52, w * .63] } : {};
  // these stand on the one side of her or on the other, and no constellation there: .asp-chapter in page.css
  const right = [w * .64, w], left = [0, w * .345];
  L.column = gallery && !phone ? { home: right, ship: right, signal: left, now: left, sky: right } : {};
  for (const [n, f] of Object.entries(her)) {
    const foot = Math.min(f.y + f.w * high[n], phone && n === 'now' && !gallery ? digits + 6 : h);
    if (n !== 'ship' && foot < h - 8) L.hem[n] = [foot - f.w * .24, foot];
  }
  {
    // on a phone and a tablet ship.js fits it in between the title and the notes
    const v = phone ? w * 2.5 : Math.min(w * .82, h * 1.36);
    L.vessel = { x: w * .985 - v, y: h * (.075 + half * .03), w: v };
  }

  // ---------- the stops in their order
  // Sky has several, and home comes once more at the end, one turn of the sky later.
  L.list = [];
  for (const scene of order)
    for (let step = 0; step < (gallery ? (scene === 'home' ? 3 : 1) : scene === 'sky' ? STEPS : 1); step++)
      L.list.push({ scene, step, orbit: poses[dive ? 'dive' : scene], sign: signs[scene] });
  if (dive) L.list.unshift({ ...L.list[0], orbit: poses.sky });
  L.first = Object.fromEntries(order.map(n => [n, L.list.findIndex(p => p.scene === n)]));
  L.last = Object.fromEntries(order.map(n => [n, L.list.findLastIndex(p => p.scene === n)]));
  L.count = L.list.length;
  if (order.length > 1 && !gallery)
    L.list.push({ ...L.list[0], orbit: { ...L.list[0].orbit, rot: L.list[0].orbit.rot - TAU } });
  else L.list.push(L.list.at(-1));
  return L;
}
