/* The sky as a canopy over the earth (盖天): the diagram of the seven circles (七衡图), as an instrument that runs.

   All numbers are those of the Zhoubi suanjing (周髀算经), in thousands of li, seen in exact parallel projection:
     IN, OUT    the Sun's circle round the pole at midsummer and at midwinter; five more lie between them, in equal
                steps
     ZHOU       from the pole to the people who look up. The red pole there stands for the one of 8 chi with which it
                all was measured. Its shadow follows the rule of the book: one cun for every thousand li to the Sun
     LIGHT      how far sunlight reaches. END: as far as it ever comes, the edge of the known world
     HIGH       from the ground up to the sky, under the pole and at the outer circle
     RISE       how much higher the middle of the sky is than its sides, and the ground under the pole than the land
                where people live. How the two slope the book does not say: here the sky is an even vault, like the
                canopy of a carriage of that time, and the ground a hill
     HUB        the zone under the pole where nothing grows
   It is day at Zhou while the Sun is nearer than LIGHT. The length of the day follows from that and from nothing
   else; the red arc is the day that a clock measures. The canopy has 28 ribs, one for each lodge of the sky. Ribs and
   stars are those of huntian.js, laid out as in the book: a quarter of the sky is the way from the pole to the middle
   circle. TIP: how far the silk reaches, so that the southernmost of these stars finds room. HEM: how far its golden
   border hangs down. The Sun moves outwards or inwards by the same step every day, as in the book, so its equinoxes
   come two or three days away from ours. TURN: seconds for one day

   It begins with the date of today. LOW is how high we stand above the ground; now and then the view climbs until it
   looks straight down, and the canopy lies flat like the diagram in the book. Drag sideways: the date. Drag up or
   down: the view. */
import { INK, SOFT, BRASS, RED, PI, TAU, FACE, SONG, clamp, mod, sides, smooth } from './kit.js';
import { ZONE } from '../draw.js';
import { HOUSES, figures } from './huntian.js';

const IN = 119,
  OUT = 238,
  ZHOU = 103,
  LIGHT = 167,
  END = OUT + LIGHT,
  HIGH = 80,
  RISE = 60,
  HUB = 11.5,
  TIP = 262,
  HEM = 10,
  TURN = 36,
  WORD = '#7c5d27',
  DAY = 864e5,
  RAD = PI / 180,
  LOW = 38 * RAD,
  BLUE = a => `rgba(43,79,198,${a})`,
  NIGHT = a => `rgba(40,62,146,${a})`,
  DARK = a => `rgba(20,26,51,${a})`;
// the 24 terms of the old calendar, from midwinter on. Each is about fifteen days long
const TERMS = `
  Winter solstice 冬至, Little cold 小寒, Great cold 大寒, Start of spring 立春, Rain water 雨水, Insects wake 惊蛰
  Spring equinox 春分, Clear and bright 清明, Grain rain 谷雨, Start of summer 立夏, Grain fills 小满, Grain in ear 芒种
  Summer solstice 夏至, Little heat 小暑, Great heat 大暑, Start of autumn 立秋, End of heat 处暑, White dew 白露
  Autumn equinox 秋分, Cold dew 寒露, First frost 霜降, Start of winter 立冬, Light snow 小雪, Heavy snow 大雪
`.trim().split(/\n\s*|, /).map(t => [t.slice(0, -3), t.slice(-2)]);
const HOURS = [...'午未申酉戌亥子丑寅卯辰巳'],
  MONTHS = 'January,February,March,April,May,June,July,August,September,October,November,December'.split(',');
// the ribs and the stars, counted from the lodge of the Ox, where the Sun stands at midwinter
const OX = HOUSES.find(l => l.name === 'Ox').a,
  RIBS = HOUSES.map(l => mod(l.a - OX, TAU)).sort((a, b) => a - b),
  [STARS, LINES] = figures((a, d, m) => ({ a: a - OX, r: d / PI * (IN + OUT), m, x: 0, y: 0, near: 0 }));
const circle = p => OUT - IN * (1 - Math.abs(2 * p - 1)),
  sky = r => HIGH + RISE * (1 - (r / OUT) ** 2),
  hill = r => r < HUB ? RISE : r < ZHOU ? RISE * ((ZHOU - r) / (ZHOU - HUB)) ** 2 : 0,
  steep = r => r < ZHOU ? 2 * RISE * (ZHOU - r) / (ZHOU - HUB) ** 2 : 0,
  hm = t => { const m = Math.round(t * 60); return `${Math.floor(m / 60)} h ${m % 60} min`; };
// what never changes, seen from above, thousand li for thousand li: x to the east, y to the south
const flat = f => {
    const p = new Path2D();
    f((r, a, on) => p[on ? 'lineTo' : 'moveTo'](-Math.sin(a) * r, Math.cos(a) * r), p);
    return p;
  },
  spokes = (n, from, to, skip = 0) => flat(go => {
    for (let i = 0; i < n; i++) if (!skip || i % skip) { go(from, i / n * TAU); go(to, i / n * TAU, 1); }
  });

export default {
  ratio: 1.25,
  label: 'The sky as a canopy with 28 ribs and the stars on it, above a round earth disc: the Sun runs on one of '
    + 'seven circles round the pole, and the round of its light passes over the people at Zhou once a day.',
  hint: 'Drag to change the date or to tilt the sky',
  start() {
    const now = Date.now() + ZONE, zero = Date.UTC(new Date(now).getUTCFullYear(), 11, 22);
    return { zero, day: (now - zero) / DAY, rush: 0, lean: 0, idle: 0 };
  },

  draw(k, s, { w, h, time, dt, drag, still, small }) {
    const c = k.c, perPixel = 365 / (w * .8), [left, right] = sides(w, small);
    const art = s.art ||= {
      ke: spokes(100, END, END + 6),
      fine: spokes(500, END, END + 3, 5),
      twelve: flat(go => {
        for (let i = 0; i < 12; i++) { go(END - 12, (i + .5) / 12 * TAU); go(END, (i + .5) / 12 * TAU, 1); }
      }),
      du: spokes(365, OUT, OUT + 3),
      edge: flat((go, p) => {  // between two ribs the silk hangs in a little
        go(TIP, 0);
        RIBS.forEach((a, i) => {
          const b = i < 27 ? RIBS[i + 1] : TAU, m = (a + b) / 2, r = TIP * Math.cos((b - a) / 2) - 5;
          p.quadraticCurveTo(Math.sin(m) * r, Math.cos(m) * r, Math.sin(b) * TIP, Math.cos(b) * TIP);
        });
        p.closePath();
      }),
      folds: RIBS.flatMap((a, i) => {
        const b = i < 27 ? RIBS[i + 1] : TAU, m = (a + b) / 2, r = TIP * Math.cos((b - a) / 2) - 5;
        return [0, .25, .5, .75].map(t => {
          const u = TIP * (1 - t) ** 2, v = 2 * r * t * (1 - t), q = TIP * t * t,
            [x, y] = [Math.sin, Math.cos].map(f => f(a) * u + f(m) * v + f(b) * q);
          return [Math.hypot(x, y), Math.atan2(x, y)];
        });
      })
    };
    if (drag[0] || drag[1]) s.idle = 0; else s.idle += dt;
    if (drag[0] && dt) s.rush += (drag[0] * perPixel / dt - s.rush) * .4;
    s.day += drag[0]
      ? drag[0] * perPixel
      : s.rush * dt + (still ? 0 : dt * 15.2 / TURN * clamp((s.idle - 7) / 3, 0, 1));
    s.rush *= Math.exp(-dt * 5);
    if (s.idle > 12) s.lean *= Math.exp(-dt * .4);
    const plan = still ? 0 : smooth(15, 2, Math.abs(mod(time, 120) - 90)),
      own = LOW + (PI / 2 - LOW) * plan,
      high = clamp(own + s.lean + drag[1] * .005, .46, PI / 2);
    s.lean = high - own;

    // the date gives the circle, the circle gives the day
    const p = mod(s.day / 365.25, 1),
      R = circle(p),
      half = Math.acos(clamp((ZHOU ** 2 + R * R - LIGHT ** 2) / (2 * ZHOU * R), -1, 1)),
      H = time / TURN * TAU - .55,
      sx = R * Math.sin(H),
      sy = R * Math.cos(H),
      far = Math.hypot(sx, sy - ZHOU),
      sunny = far < LIGHT;
    const si = Math.sin(high),
      co = Math.cos(high),
      S = Math.min(w * .492 / (END + 17), (h - (small ? 16 : 56)) / 2 / (END + 17) / si),
      X = w / 2,
      Y = h / 2 + (small ? 4 : 12) * (1 - plan);
    const xy = (x, y, z = hill(Math.hypot(x, y))) => [X - x * S, Y + (y * si - z * co) * S],
      // r from the pole, a: the hour angle, clockwise from the south
      at = (r, a, z = hill(r)) => xy(Math.sin(a) * r, Math.cos(a) * r, z);
    const round = (r, z, o) => k.ring(X, Y - z * co * S, r * S, { flat: si, ...o }),
      sun = at(R, H, sky(R)),
      foot = at(R, H, 0),
      zhou = at(ZHOU, 0, 0),
      size = small ? 12 : 13;
    const ink = (path, width, style, alpha = 1) => {
      c.lineWidth = width;
      c.strokeStyle = style;
      c.globalAlpha = alpha;
      path ? c.stroke(path) : c.stroke();
      c.globalAlpha = 1;
    };
    const laid = (path, z = 0, turn = 0) => {
      const q = new Path2D(), u = Math.cos(turn), v = Math.sin(turn);
      q.addPath(path, new DOMMatrix([S * u, S * si * v, -S * v, S * si * u, X, Y - z * co * S]));
      return q;
    };
    // circles round the pole as one line, from r on in equal steps. Where the ground is steeper than our view, only
    // the near side of it can be seen
    const rounds = (r, to, step, z, slope) => {
      c.beginPath();
      for (; r <= to; r += step) {
        const n = slope(r) * co, a = n > si ? Math.acos(-si / n) : PI, y = Y - z(r) * co * S;
        c.moveTo(X + Math.sin(a) * r * S, y + Math.cos(a) * r * S * si);
        c.ellipse(X, y, r * S, r * S * si, 0, PI / 2 - a, PI / 2 + a);
      }
    };

    // the ground: warm where the light falls. Night is drawn in arcs round the pole: the farther from the Sun, the
    // darker they are, and the closer they stand
    const lit = new Path2D();
    for (let i = 0; i <= 120; i++)
      lit[i ? 'lineTo' : 'moveTo'](...xy(sx + LIGHT * Math.sin(i / 120 * TAU), sy + LIGHT * Math.cos(i / 120 * TAU)));
    lit.closePath();
    const from = stops => {
        const g = c.createRadialGradient(0, 0, 0, 0, 0, LIGHT * 3.85);
        for (const [r, colour] of stops) g.addColorStop(r / 3.85, colour);
        return g;
      },
      level = go => { c.save(); c.transform(S, 0, 0, S * si, ...foot); go(); c.restore(); },
      flood = stops => level(() => { c.fillStyle = from(stops); c.fillRect(-900, -900, 1800, 1800); }),
      night = new Path2D(lit),
      step = small ? 18 : 12;
    night.ellipse(X, Y, END * S, END * S * si, 0, 0, TAU);
    c.save();
    c.clip(night, 'evenodd');
    flood([[0, NIGHT(.02)], [1, NIGHT(.05)], [2, NIGHT(.12)], [3.85, NIGHT(.24)]]);
    for (const [shift, ...a] of [[0, .22, .4, .62], [.5, 0, .2, .62]]) {
      rounds(HUB + step * shift, END, step, hill, steep);
      level(() => ink(0, .75 / S, from([[1, NIGHT(a[0])], [2.2, NIGHT(a[1])], [3.85, NIGHT(a[2])]])));
    }
    c.restore();
    c.save();
    c.clip(lit);
    flood([[0, 'rgba(255,206,118,.85)'], [.45, 'rgba(255,226,166,.62)'], [1, 'rgba(255,249,236,.85)']]);
    rounds(HUB, END, step, hill, steep);
    ink(0, .6, BRASS, .3);
    c.restore();
    ink(lit, 1, BRASS);

    // the edge of the world, cut into the 100 ke of a water clock. The day at Zhou is brass on it, the day by the
    // clock red
    round(R, 0, { width: .8, colour: 'rgba(124,93,39,.5)', dash: [1.5, 5] });
    const arc = (r, b, a, back) => c.ellipse(X, Y, r * S, r * S * si, 0, PI / 2 - b, PI / 2 + a, back);
    c.beginPath();
    arc(END + 6, half, half);
    c.ellipse(X, Y, END * S, END * S * si, 0, PI / 2 + half, PI / 2 - half, true);
    c.closePath();
    c.fillStyle = 'rgba(226,182,98,.85)';
    c.fill();
    const lon = (p * 360 - 89.6 + 1.915 * Math.sin((p * 360 - 12.5) * RAD)) * RAD,
      down = Math.asin(Math.sin(lon) * .3978),
      clock = Math.acos(
        (Math.sin(-.833 * RAD) - Math.sin(34.5 * RAD) * Math.sin(down)) / (Math.cos(34.5 * RAD) * Math.cos(down))
      );
    round(END + 13, 0, { width: 1.1, colour: RED, from: PI / 2 - clock, to: PI / 2 + clock });
    for (const a of [-clock, clock]) k.line([at(END + 9, a, 0), at(END + 17, a, 0)], 1.1, RED);
    for (const [r, width] of [[END, 1], [END + 6, 1.1]]) round(r, 0, { width });
    ink(laid(art.ke), .7, INK);
    if (!small) ink(laid(art.fine), .45, INK);
    ink(laid(art.twelve), .7, INK, .6);

    // the rays, from the Sun down to the edge of its light, and the axis of the sky
    const rays = c.createRadialGradient(...sun, 0, ...sun, LIGHT * S);
    rays.addColorStop(0, 'rgba(160,124,60,.6)');
    rays.addColorStop(1, 'rgba(160,124,60,.12)');
    c.beginPath();
    for (let i = 0; i < 36; i++) {
      const a = i / 36 * TAU;
      c.moveTo(...sun);
      c.lineTo(...xy(sx + LIGHT * Math.sin(a), sy + LIGHT * Math.cos(a)));
    }
    ink(0, .5, rays);
    k.line([at(0, 0), at(0, 0, sky(0))], 1.2, BRASS);

    // the canopy: silk with a light side, fine circles that shade it, and lines that are darker towards us
    const turn = H + p * TAU,
      top = Y - (TIP * si + sky(TIP) * co) * S,
      low = Y + (TIP * si - sky(TIP) * co) * S,
      edge = laid(art.edge, sky(TIP), turn),
      hem = laid(art.edge, sky(TIP) - HEM, turn),
      near = c.createLinearGradient(0, top, 0, low),
      shade = c.createLinearGradient(X - TIP * S * .7, top, X + TIP * S * .7, low);
    near.addColorStop(0, DARK(.42));
    near.addColorStop(1, DARK(.95));
    [[0, 0], [.4, .05], [.75, .22], [1, .42]].forEach(([q, a]) => shade.addColorStop(q, BLUE(a)));
    c.save();
    c.translate(X, (top + low) / 2);
    c.scale(1, si);
    const silk = c.createRadialGradient(-TIP * S * .3, -TIP * S * .3, 0, 0, 0, TIP * S);
    silk.addColorStop(0, 'rgba(255,255,255,.92)');
    silk.addColorStop(.6, 'rgba(241,245,252,.78)');
    silk.addColorStop(1, 'rgba(205,217,243,.74)');
    c.restore();
    // its golden hem hangs down all round; the far side of it shows through the silk
    const border = new Path2D(edge);
    border.addPath(hem);
    c.fillStyle = '#f6e6bf';
    c.fill(border, 'evenodd');
    ink(hem, .9, WORD);
    c.beginPath();
    for (const [r, a] of art.folds) {
      c.moveTo(...at(r, turn - a, sky(TIP)));
      c.lineTo(...at(r, turn - a, sky(TIP) - HEM));
    }
    ink(0, .6, WORD, .7);
    c.save();
    c.clip(edge);
    c.translate(X, (top + low) / 2);
    c.scale(1, si);
    c.fillStyle = silk;
    c.fillRect(-TIP * S, -TIP * S, 2 * TIP * S, 2 * TIP * S);
    c.restore();
    rounds(OUT - IN / 18 * 33, TIP, IN / (small ? 12 : 18), sky, () => 0);
    ink(0, .6, shade);
    ink(edge, .9, near);
    // a rib is a parabola, so one curve draws it
    c.beginPath();
    for (const a of RIBS) {
      c.moveTo(...at(HUB, turn - a, sky(HUB)));
      c.quadraticCurveTo(
        ...at((HUB + TIP) / 2, turn - a, HIGH + RISE * (1 - HUB * TIP / OUT ** 2)),
        ...at(TIP, turn - a, sky(TIP))
      );
    }
    ink(0, .7, near, .55);
    if (!small) ink(laid(art.du, sky(OUT), turn), .45, near);
    for (let i = 0; i < 7; i++) {
      const r = IN + IN * i / 6;
      round(r, sky(r), { width: i % 6 ? .7 : 1.1, colour: near });
    }
    round(HUB, sky(HUB), { width: 1, colour: BRASS });
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const r = circle(i / 120);
      c[i ? 'lineTo' : 'moveTo'](...at(r, turn - i / 120 * TAU, sky(r)));
    }
    c.setLineDash([1, 4]);
    c.lineCap = 'round';
    ink(0, 1.4, BRASS);
    c.setLineDash([]);
    for (const t of STARS) [t.x, t.y] = at(t.r, turn - t.a, sky(t.r));
    c.beginPath();
    for (const [a, b] of LINES) { c.moveTo(STARS[a].x, STARS[a].y); c.lineTo(STARS[b].x, STARS[b].y); }
    ink(0, small ? .7 : .9, near, .7);
    for (const t of STARS) k.dot(t.x, t.y, (small ? .55 : .8) * (1 + (6 - t.m) * .22), near);
    for (const a of RIBS)
      if (Math.cos(turn - a) > 0) k.dot(...at(TIP, turn - a, sky(TIP) - HEM), small ? 1.3 : 2, WORD);
    round(R, sky(R), { width: small ? 4 : 7, colour: 'rgba(255,196,92,.3)' });
    round(R, sky(R), { width: small ? 1.4 : 1.8, colour: BRASS });

    // Zhou, its pole, and the shadow of the pole on the ground
    if (sunny) {
      const G = 18, long = far * G / HIGH, dx = -sx / far, dy = (ZHOU - sy) / far, P = [];
      for (let i = 0; i <= 8; i++) P.push(xy(dx * long * i / 8, ZHOU + dy * long * i / 8));
      k.taper(P, small ? 2 : 3, .5, INK);
    }
    k.line([zhou, at(ZHOU, 0, 18)], small ? 1.4 : 2, RED);
    k.ring(...zhou, 4.5 * S + 1, { flat: si, width: 1.1, colour: RED });

    // the Sun
    if (sunny) k.line([zhou, sun], 1, RED);
    k.line([sun, foot], .9, WORD, [2, 4]);
    const disc = small ? 4.5 : 7.5;
    k.glow(...sun, 46 * S, '255,200,104', .95);
    k.dot(...sun, disc, '#fffaf0');
    k.ring(...sun, disc, { width: 1.3, colour: BRASS });
    c.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, l = disc * (i % 2 ? 1.65 : 2.1);
      c.moveTo(sun[0] + Math.cos(a) * disc * 1.3, sun[1] + Math.sin(a) * disc * 1.3);
      c.lineTo(sun[0] + Math.cos(a) * l, sun[1] + Math.sin(a) * l);
    }
    ink(0, 1, BRASS);
    k.star(...at(0, 0, sky(0)), small ? 7 : 11, INK);

    // the words
    const date = new Date(s.zero + s.day * DAY),
      month = MONTHS[date.getUTCMonth()],
      y = small ? 20 : w * .052,
      line = y + (small ? 20 : w * .031),
      plain = { size, colour: SOFT, halo: false },
      big = { size: small ? Math.min(21, w * .058) : w * .037, weight: 350, halo: false };
    const wide = s => { c.font = `500 ${size}px ${FACE}`; return c.measureText(s).width; },
      both = (title, han, x, y, o) => {
        k.text(title, x, y, o);
        k.text(han, x + wide(title) + 6, y, { ...o, han: true, size: size + .5 });
      };
    HOURS.forEach((t, i) => {
      if (!small || i % 3 === 0)
        k.text(t, ...at(END - 21, i / 12 * TAU, 0), {
          han: true,
          size: small ? 12 : 14,
          align: 'center',
          halo: false,
          colour: Math.cos(i / 12 * TAU) > Math.cos(half) ? WORD : INK
        });
    });
    if (!small)      // beside noon and midnight the English word, along the rim
      for (const [t, a, colour] of [['noon', 0, WORD], ['midnight', PI, INK]]) {
        const [[x, y], [X, Y]] = [0, 1].map(i => at(END - 21, a + (a ? 1 : -1) * (.045 + i * .2), 0));
        k.text(t, x, y, { size: 12, halo: false, colour, turn: Math.atan2(Y - y, X - x) });
      }
    const day = hm(half / PI * 24),
      truly = hm(clock / PI * 24),
      end = { ...plain, align: 'right' },
      last = h - (small ? 10 : 18),
      tone = sunny ? RED : SOFT,
      li = `${Math.round(far)},000 li`,
      ring = `circle ${Math.round((R - IN) / IN * 6) + 1} of 7`;
    k.text(`${date.getUTCDate()} ${small ? month.slice(0, 3) : month}`, left, y, big);
    k.text(day, right, y, { ...big, align: 'right' });
    k.text(small ? 'of day' : 'of day at Zhou', right, line, { ...end, colour: WORD });
    if (small) {
      k.text(ring, left, line, plain);
      k.text('Sun at', left, last - 16, { ...plain, colour: tone });
      k.text(li, left, last, { ...plain, colour: tone });
      k.text('clock', right, last - 16, { ...end, colour: RED });
      k.text(truly, right, last, { ...end, colour: RED });
    } else {
      const n = p * 24, [term, han] = TERMS[Math.floor(n)];
      both((n % 1 < 24 / 365 ? '' : 'after ') + term, han, left, line, plain);     // its first day is the term itself
      k.text('near ' + ring, left, line + 19, plain);
      k.text((w < 600 ? 'clock ' : 'by the clock ') + truly, right, line + 19, { ...end, colour: RED });
      k.text('Sun to Zhou ' + li, left, last, { ...plain, colour: tone });
      k.text('light reaches 167,000 li', right, last, end);
    }
    // the names in the drawing. Their halo has the colour of the silk. Zhou has its name on the side where the Sun is
    // not
    const label = (title, han, x, y, colour) => {
      c.lineJoin = 'round';
      c.lineWidth = 5;
      c.strokeStyle = 'rgba(236,241,251,.85)';
      const l = wide(title);
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.strokeText(title, x, y);
      c.font = `600 ${size + .5}px ${SONG}`;
      c.strokeText(han, x + l + 6, y);
      both(title, han, x, y, { size, colour, halo: false });
    };
    c.globalAlpha = Math.min(1, Math.abs(sx) / 24);
    label('Zhou', '周', zhou[0] + (sx > 0 ? 11 : -17 - size * 1.1 - wide('Zhou')), zhou[1] + 3, RED);
    c.globalAlpha = 1;
    if (!small) label('Pole', '北极', X + 16, at(0, 0, sky(0))[1], INK);
  }
};
