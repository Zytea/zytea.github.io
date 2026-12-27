/* Where everything stands in each scene, for a window of any size.
   To move something, change its pose here. Everything between two poses is worked out from them.

     band    see band.js
     plate   { x, y, w, h, round }        the red plate; round 1 is a circle, the Sun
     sign    { jx, jy, u, w, l, r, b }    the signature: the point where its lines meet, its grid unit, its weight, where its three open lines end
     ship    { x, y, far }                left edge and top edge; far: a speck in front of the Moon

   A scene that is missing from the page is simply skipped. */
import { RAD as D, clamp } from './draw.js';

// How large the stage is in a window of W by H. A window that is too low or too narrow for the scenes gets the whole stage smaller, not squeezed.
// The style sheets decide what a phone is by the same rule: max-width: 719px and min-height: 521px, or max-aspect-ratio: 5/6
export function stageSize(W, H) {
  const phone = W < 720 && H > 520 || H > W * 1.2, k = Math.min(1, H / 520, phone ? 1 : W / 900);
  return { w: Math.round(W / k), h: Math.round(H / k), k, phone };
}

export function layout(w, h, { order, figure, nav, phone }) {
  const pick = (a, b) => phone ? a : b, two = (o, more) => ({ ...o, ...more });
  const L = { w, h, phone, order, navH: nav.offsetHeight || 38 };

  // her. The ring goes round figure.x, figure.y of the picture. Without a picture the Moon takes her place inside it
  const [navX, stops] = [nav.offsetLeft, [...nav.querySelectorAll('a')].map(a => nav.offsetLeft + a.offsetLeft + a.offsetWidth / 2)];
  const ratio = figure.w / figure.h, unit = Math.min((w - 32) / 36, h * .0145);
  const ph = phone ? Math.min(h * .55, w * 1.2, h * .98 - 152 - unit * 18.4) : Math.min(h * .965, w * .53 / ratio), pw = ph * ratio;
  const her = L.her = phone ? { x: w - pw * .997, y: h * .02, w: pw, h: ph } : { x: Math.max(w * .012, w * .285 - pw * figure.x), y: h - ph * .988, w: pw, h: ph };
  const cut = L.cut = her.x + pw * .985;                             // she ends here, at the right side of the plate
  const plate = clamp(w * .078, phone ? 46 : 60, 132), thin = phone ? 40 : plate * .72;
  L.plateW = plate;

  // ---------- the band
  const near = 4.2 / 3.2;                                            // how much larger the front of a ring looks
  const rr = (phone ? w * 1.25 : w * .414) / near, rh = phone ? 22 : clamp(h * .034, 24, 34), ry = phone ? 40 : rh + clamp(h * .03, 14, 30), today = phone ? 22 : 50;
  const ring = { inc: 21 * D, roll: 23.44 * D, bend: 1, flare: 0, half: 7 * D, figures: 1, deg: 1, days: 1, bodies: 1 };
  const ruler = { cx: w / 2, cy: ry, r: rr, inc: 0, roll: 0, bend: 0, flare: 0, half: rh / (rr * near), figures: 0, deg: 1, days: 1, bodies: 1 };
  L.ruler = ry + rh; L.perRadian = rr * near;                        // its lower edge, and px for each radian of the sky
  const band = {
    home: two(ring, figure.src
      ? { cx: her.x + pw * figure.x, cy: her.y + ph * figure.y, r: pw * pick(.52, .594), rot: 0 }
      : { cx: her.x + pw * pick(.47, .50), cy: pick(her.y + ph * .52, h * .535), r: pick(Math.min(w * .43, ph * .5), Math.min(h * .455, w * .292)), rot: 0 }),
    repos: two(ruler, { rot: -today * D }),
    ship: two(ring, { cx: w * pick(.5, .60), cy: h * pick(.48, .50), r: Math.min(h * pick(.27, .405), w * .60), inc: 25 * D, roll: 90 * D, half: 8.5 * D, rot: -(today + 3) * D }),
    writing: two(ruler, { rot: -(today + 6) * D }),
    signal: { cx: w * pick(.5, .362), cy: h * pick(.33, .53), r: phone ? Math.min(w * .455, h * .27) : Math.min(w * .315, h * .56), inc: 61 * D, roll: -13 * D, bend: 1, flare: 90 * D, half: 3.6 * D, rot: -140 * D, figures: 0, deg: 0, days: 1, bodies: 0 },
    now: two(ring, { cx: w * pick(.5, .715), cy: phone ? h - 194 - Math.min(w * .41, h * .215) : h * .5, r: phone ? Math.min(w * .41, h * .215) : Math.min(h * .43, w * .262), inc: 90 * D, roll: 0, flare: -90 * D, half: 6.4 * D, rot: -180 * D }),
    sky: two(ring, { cx: w * pick(.5, .425), cy: h * pick(.40, .505), r: phone ? w * .47 : Math.min(w * .312, h * .54), inc: pick(50, 61) * D, roll: 10 * D, half: 6 * D, rot: -300 * D, bodies: 0 })
  };
  L.bandAt = band;

  // ---------- the plate
  const sun = pick(10, 17), plates = {
    home: { x: cut - plate, y: 0, w: phone ? w - cut + plate : plate, h, round: 0 },
    repos: { x: 0, y: 0, w: thin, h, round: 0 },
    ship: { x: w * pick(.12, .335), y: 0, w: plate, h, round: 0 },
    writing: { x: w - thin, y: 0, w: thin, h, round: 0 },
    signal: phone ? { x: 0, y: h * .61, w: 46, h: h * .39, round: 0 } : { x: w * .735, y: 0, w: plate, h: h * .40, round: 0 },
    now: phone ? { x: 0, y: 0, w: 46, h: h * .40, round: 0 } : { x: w * .405, y: 0, w: plate, h, round: 0 },
    sky: { x: band.sky.cx - sun, y: band.sky.cy - sun, w: sun * 2, h: sun * 2, round: 1 }
  };
  L.plateAt = plates;

  // ---------- the signature. Large at home, the root of the tree at Repos (tree.js puts it there), small in the corner elsewhere.
  // Its open lines always run to an edge, or to the thing they point at
  const x = phone ? 16 : cut + clamp(w * .042, 26, 64), u = phone ? unit : Math.min((w - x - w * .012) / 36, h * .40 / 18), us = phone ? 2.1 : clamp(w / 440, 2.9, 4.4), top = L.ruler + 16;
  const sign = (x, y, u, weight, l, r, b) => ({ jx: x + 9 * u, jy: y + 11 * u, u, w: weight, l, r, b });
  const mark = L.mark = { x, y: phone ? her.y + ph + 16 : h * .085, u }, signs = { home: sign(x, mark.y, u, .7, -9, w + 9, x + 9 * u > navX + 26 ? h - L.navH : h + 9) };
  for (const [i, name] of order.entries()) if (name !== 'home') signs[name] = phone ? sign(w - 36 * us - 12, top, us, .95, w - 36 * us - 12, w + 9, top + 18 * us) : sign(24, h - L.navH - 11 * us, us, .92, -9, stops[i], h + 9);
  L.signAt = signs; L.small = us; L.stops = stops;

  // ---------- the Moon and the ship, which is longer than the screen
  L.moon = figure.src
    ? phone ? { x: 8, y: 6, d: 96 } : { x: her.x + pw * .035, y: mark.y + u * .35, d: h * .27 }
    : (d => ({ x: band.home.cx - d / 2, y: band.home.cy - d / 2, d }))(band.home.r * pick(1.5, 1.52));
  const sh = phone ? h * .34 : Math.min(h * .52, w * .40), sw = sh * 6420 / 1424, low = h * pick(1.02, .79), m = L.moon;
  L.ship = {
    w: sw, h: sh, room: Math.max(0, sw - w) / 2 + w * .04, far: m.d * (figure.src ? 1.34 : .46) / sw,
    at: {
      home: figure.src ? { x: m.x - m.d * .17, y: m.y + m.d * .10, far: 1 } : { x: m.x + m.d * .30, y: m.y + m.d * .30, far: 1 },
      repos: { x: -.08 * sw, y: low }, ship: { x: (w - sw) / 2, y: h * pick(.48, .50) - sh * .5 }, writing: { x: -.55 * sw, y: low }, signal: { x: -1.2 * sw, y: h * 1.02, gone: 1 }
    }
  };
  return L;
}

// the poses in the order of the scenes, and home once more at the end, one turn of the sky later
export function finish(L) {
  const list = (poses, last = o => o) => [...L.order.map(n => poses[n]), last(poses.home)];
  L.band = list(L.bandAt, o => ({ ...o, rot: -360 * D })); L.plate = list(L.plateAt); L.sign = list(L.signAt);
  L.ship.stops = [...L.order.map(n => L.ship.at[n] || L.ship.at.signal), L.ship.at.home];
  return L;
}
