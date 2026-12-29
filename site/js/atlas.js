/* Sky: seven steps from the planets to the edge of all that can be seen. The scene has a ruler to travel on, a few
   words for each step, and the universe itself, which is in universe.js.

   The universe is the heaviest thing on this site. So that no page has to wait for it, it is fetched when somebody is
   on the way here, or a few seconds after the page has opened. */
import { $, $$, PI, clamp, clock, mix, setText, smooth, wrap } from './draw.js';
import { STEPS, grown, reach } from './steps.js';
import { orbit } from './orbit.js';

const LINE = [226, 236, 255],
  NIGHT = {
    ink: '#f2f6ff', paper: '#22386b', ground: '#2c4a80', red: '#ff9d7a', blue: '#9cc0ff', grey: '#9fb2d6',
    line: LINE, dark: true
  };
// one ring for every power of ten. They pass by on the way from one step to the next
const RINGS = [
  ...['1 light day', '10 light days', '100 light days'].map((name, i) => ({ ly: 10 ** i / 365.25, name })),
  ...[
    '1 light year', '10 light years', '100 light years', '1,000 light years', '10,000 light years',
    '100,000 light years', '1 million light years', '10 million light years', '100 million light years',
    '1 billion light years', '10 billion light years'
  ].map((name, i) => ({ ly: 10 ** i, name }))
];
// a distance as the time that light needs for it, for that is how far back one sees
const far = ly => {
  const n = (v, d = 0) => v.toLocaleString('en', { maximumFractionDigits: d }), days = ly * 365.25;
  return days < 1 ? `${n(days * 24, 1)} light hours`
    : days < 60 ? (v => `${v} light ${v === '1' ? 'day' : 'days'}`)(n(days, days < 9.5 ? 1 : 0))
    : ly < .95 ? `${n(ly, 1)} light years`
    : ly < 1e6 ? (v => `${v} light ${v === '1' ? 'year' : 'years'}`)(n(+ly.toPrecision(2)))
    : ly < 1e9 ? `${n(ly / 1e6, ly < 1e7 ? 1 : 0)} million light years`
    : `${n(ly / 1e9, 1)} billion light years`;
};

export function atlas(section, { wake, dive, soon }) {
  let z = 0;
  if (!section) return { step: () => 0, lines: () => [[1, 1]] };          // the page of her paintings has only the sky
  const tags = $('.asp-tags', section),
    ruler = $('.asp-ruler', section),
    hand = $('.asp-hand', section),
    wide = $('.asp-reach', section),
    texts = $$('.asp-step', section),
    days = $('.asp-days', section),
    couplet = $('.asp-couplet', section);
  let go = () => {}, shown = -1, turn = 0, places = [], words = [], verse = [];
  let sky = null, asked = false, since = 0, tries = 0;                // the universe, and when it came
  const fetchSky = () => {
    if (asked) return;
    asked = true;
    // some browsers remember for good that an address failed: the next try gets another one
    import('./universe.js' + (tries++ ? '?' + tries : '')).then(
      m => {
        sky = m.universe(tags, { colours: NIGHT });
        since = performance.now();
        wake();
      },
      () => setTimeout(() => { asked = false; }, 4000)
    );      // no network just now: ask again later
  };
  if (soon) fetchSky();
  else setTimeout(fetchSky, 7000);
  $$('button', ruler).forEach((b, i) => b.addEventListener('click', () => go(i)));
  // the star on it can be pulled along with a mouse, and a click beside a mark goes to the nearest one. A finger swipes
  // here as everywhere
  let pull = null, pulled = -1e9;
  const along = e => {
    const { top, height } = ruler.getBoundingClientRect(),
      y = (e.clientY - top) / height * ruler.offsetHeight,
      i = clamp(places.findLastIndex(p => p <= y), 0, places.length - 2);
    return clamp(i + (y - places[i]) / (places[i + 1] - places[i]), 0, places.length - 1);
  };
  const drop = e => {
    if (e.pointerId !== pull?.id) return;
    if (pull.on) { go(Math.round(pull.to)); pulled = e.timeStamp; }
    pull = null;
  };
  if (!dive) {
    ruler.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'touch' && !e.button && !pull?.on) pull = { id: e.pointerId, y: e.clientY, on: false };
    });
    ruler.addEventListener('pointermove', e => {
      if (e.pointerId !== pull?.id) return;
      if (!e.buttons) return drop(e);                        // it was let go of somewhere else
      if (!pull.on && Math.abs(e.clientY - pull.y) < 6) return;
      if (!pull.on) { pull.on = true; ruler.setPointerCapture(pull.id); }
      api.slide(pull.to = along(e));
    });
    ruler.addEventListener('pointerup', drop);
    ruler.addEventListener('pointercancel', drop);
    ruler.addEventListener('click', e => {
      if (e.timeStamp - pulled < 90) e.stopPropagation();
      else if (e.target === ruler) go(Math.round(along(e)));
    }, true);
  }
  $('.asp-today', section)?.addEventListener('click', () => api.today());
  days?.addEventListener('input', () => api.turnTo(+days.value));
  const api = {
    today() {},
    turnTo() {},
    slide() {},
    set go(f) { go = f; },
    lay(L) {
      sky?.lay();
      tags.style.setProperty('--type', L.type);
      places = $$('button', ruler).map(b => b.offsetTop + b.offsetHeight / 2);
      // where the words of the page stand no name of the sky is written. Of the ruler on a phone only the line counts
      const box = e => [e.offsetLeft, e.offsetTop, e.offsetLeft + e.offsetWidth, e.offsetTop + e.offsetHeight];
      words = [$('.asp-title', section), ruler, wide].map(box);
      if (L.phone) [words[0][2], words[1][0]] = [L.w, L.w - 22];
      verse = couplet?.offsetWidth ? [box(couplet)] : [];             // it shows at the last step
    },
    step(F) {
      if (F) {
        const d = F.from('sky'), first = F.at - (d > 0 ? d : 0);
        z = Math.abs(d) > .5
          ? (d < 0 ? 0 : STEPS.length - 1)
          : clamp(
            F.a.scene === 'sky' && F.b.scene === 'sky' ? mix(F.a.step, F.b.step, F.f)
              : F.name === 'sky' ? F.step
              : first,
            0,
            STEPS.length - 1
          );
      }
      return z;
    },
    // the line of this step and that of the next: how large each is, and how much of it shows
    lines() {
      const i = Math.floor(z);
      return z === i
        ? [[1, 1]]
        : [i, i + 1]
          .map(j => grown(j, z))
          .map(S => [S, smooth(.03, .3, S) * smooth(3.4, 1.2, S)])
          .filter(([, seen]) => seen > .01);
    },
    draw(back, front, F, L) {
      const d = F.from('sky'), alpha = smooth(.42, .06, Math.abs(d));
      tags.style.visibility = alpha > .5 ? '' : 'hidden';
      if (alpha <= 0) return;
      const p = F.pose, i = Math.round(z);
      if (!F.calm) turn = z < .6 ? 0 : wrap(turn + F.dt * .012);
      fetchSky();
      // where something is written no name of the sky may stand
      const full = dive && F.at > .5
        // on the long page the words pass by on the right. On a phone they come from below and leave at the top
        ? L.phone
          ? [[0, 0, L.w, 140], [L.w * .88, 0, L.w, L.h], [0, L.h * .45, L.w, L.h]]
          : [[L.w * .655, 0, L.w, L.h], [0, L.h - L.navH * 2.2, L.w, L.h]]
        // on a phone there is room for one line below the ring, about what was touched
        : [...words, ...i > 5 ? verse : [], [0, L.phone ? p.cy + p.r + 28 + 8 * L.type : L.h - L.navH - 8, L.w, L.h]];
      // on the way the rings of ten, a hundred, a thousand pass by
      const way = alpha * smooth(.04, .16, Math.abs(z - i)) * (L.phone ? .8 : 1);
      if (way > .01)
        for (const { ly, name } of RINGS) {
          const S = ly / reach(z), seen = way * smooth(.05, .3, S) * smooth(3, 1.3, S);
          if (seen < .01) continue;
          const at = orbit({ ...p, r: p.r * S });
          for (const [pen, from, k] of [[back, PI / 2, .34], [front, -PI / 2, .6]]) {
            pen.alpha = seen * k;
            pen.line(Array.from({ length: 73 }, (_, j) => at(from + PI * j / 72)), 1, LINE);
          }
          // its distance, where it comes nearest to us, but never beyond the edge of the window
          const tall = Math.max(L.least, L.phone ? 11 : 12 * L.s), long = 10 + name.length * tall * .57,
            edge = (L.w - (L.phone ? 38 : 8) - long - p.cx) / (p.r * S) - .14,
            [x, y] = at(Math.min(.5, Math.asin(clamp(edge, -1, 1)))),
            box = [x + 10, y + tall * .3, x + long, y + tall * 1.7],
            meets = ([a, b, c, d]) => box[0] < c && box[2] > a && box[1] < d && box[3] > b;
          if (S < .3 || F.covers(x, y) > .3 || y > L.h - L.navH * 2 || full.some(meets)) continue;
          full.push(box);
          front.alpha = seen * smooth(.3, .55, S);
          front.text(name, 500, [x + 10, y + tall], [tall, 0], [0, tall], LINE, [24, 40, 96, .5], 'left');
        }
      back.alpha = front.alpha = 1;
      sky?.draw(back, front, {
        z,
        alpha: alpha * (F.calm ? 1 : smooth(0, 700, performance.now() - since)),
        cx: p.cx,
        cy: p.cy,
        r: p.r,
        inc: p.inc,
        roll: p.roll,
        rot: z < .6 ? p.rot : p.rot + turn * smooth(.6, 1, z),
        time: F.time,
        ms: F.ms,
        w: L.w,
        h: L.h,
        shade: F.covers,
        avoid: full,
        mouse: F.mouse,
        short: L.phone,
        type: L.type,
        least: L.least,
        colours: NIGHT
      });
      if (places.length) {
        const a = Math.floor(z), y = mix(places[a], places[Math.min(a + 1, places.length - 1)], z - a);
        hand.style.transform = `translateY(${y.toFixed(1)}px)`;
        setText(wide, far(reach(z)));
      }
      if (i !== shown) {
        shown = i;
        couplet?.classList.toggle('is-on', i === STEPS.length - 1 && !dive);
        texts.forEach((e, j) => { e.classList.toggle('is-on', i === j); e.inert = i !== j; });
        $$('button', ruler).forEach((b, j) => j === i
          ? b.setAttribute('aria-current', 'step')
          : b.removeAttribute('aria-current'));
        wake();
      }
      if (!i && days) {
        const c = clock(F.ms), day = Math.round((F.ms - F.now) / 864e5);
        setText($('.asp-when', section), c.date + (Math.abs(day) > .5 ? '' : ', now'));
        if (document.activeElement !== days) days.value = clamp(day, -400, 400);
      }
    }
  };
  return api;
}
