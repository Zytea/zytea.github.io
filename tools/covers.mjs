/* The covers of the repos, and the same picture at the top of the page of a repo. What is on them stands in
   content/covers.mjs, what moves in them in site/css/cover.css. */
import covers, { FREE } from '../content/covers.mjs';
import { seedOf } from '../site/js/draw.js';
import { longTerm } from '../site/js/lists.js';
import { called } from '../site/js/repos.js';
import { canWrite, digit, fitting, inLetters, titleSvg } from '../site/js/type.js';
import { ART, freeOf, numbered } from './art.mjs';
import { between, hex, lch, quiet, turned, woken } from './colour.mjs';
import { css, esc, html, picture } from './parts.mjs';

/* A repo has its own entry in content/covers.mjs, or one of those that wait there for the next repos: in the order in which the repos were made.
   The first eleven had covers of their own, so the twelfth takes the first that waits */
const given = new Map(), FIRST = 11,
  // the age of the Moon on that night, from 0, the new moon, to 29
  nightOf = made => made ? Math.floor(((Date.parse(made) - Date.UTC(2000, 0, 6, 18, 14)) / 864e5 / 29.530588 % 1 + 1) % 1 * 30) : 14;
export const coverOf = r => covers[r.name] || given.get(r.name) || FREE[0];
export function dress(repos) {
  const key = r => [r.made, String(r.age).padStart(4, '0'), r.name].join(), all = repos.filter(r => !r.here).sort((a, b) => key(a) < key(b) ? -1 : 1), many = FREE.length * 3;
  given.clear();
  all.forEach((r, i) => {
    const n = ((i - FIRST) % many + many) % many, c = FREE[n % FREE.length], [angle, spark = c.spark] = [[0], ...c.again][Math.floor(n / FREE.length)], to = v => turned(v, angle);
    given.set(r.name, { ...c, spark, angle, ground: c.ground.map(to), foot: to(c.foot), ink: to(c.ink), number: to(c.number), air: c.air.map(h => (h + angle) % 360), more: { seed: seedOf(r.name) % 9973, night: nightOf(r.made) } });
  });
}
// the picture of a cover on a field, in its own colours if no others are given
export const artOf = (c, field) => ART[c.art]({ ...c.more && { t: v => turned(v, c.angle), s: () => c.spark }, ...c.more, ...field });
/* A cover is loud; a whole page like that would only make one dizzy. So the page of a repo is grey, but none of its greys is dead: they
   lean towards the two hues of c.air, that of the light above and that of the shadows below, and what counts is the light in them.
     ground    the air in the opening, from the upper left to the lower right       dusk    how it gets dark towards the back of the cover, dawn: and light again
     deep      that dark, and the words on every light ground                       days    the grounds of the chapters, one after the other
     paper, quiet, card, mark    see base.css                                       nights  the same for a page that begins in the dark
     plate     the field of the live drawing                                        red     what the texts call red: the pen that corrects
   Only the spark keeps its full colour; glow is the same for lines at night, where a dark one would not shine. Worked out once for each cover */
const calm = new Map(), isRed = colour => { const [light, , hue] = lch(colour); return light < .7 && (hue > 345 || hue < 45); };
export function calmOf(c) {
  if (calm.has(c)) return calm.get(c);
  const [a, b] = c.air, tint = (light, much, t) => hex(light, much, between(a, b, t)), [, , hue] = lch(c.ground[0]), deep = tint(.225, .026, 1), day = tint(.985, .004, 0),
    all = {
      ground: c.night ? [tint(.46, .024, 0), tint(.385, .028, .4), tint(.315, .03, .75), tint(.265, .028, 1)] : [tint(.905, .012, 0), tint(.84, .018, .2), tint(.745, .024, .5), tint(.64, .03, .8)],
      dusk: c.night ? [tint(.265, .028, 1)] : [tint(.6, .03, .85), tint(.44, .034, .95), tint(.32, .03, 1)], dawn: [tint(.33, .034, .95), tint(.5, .036, .7), tint(.72, .028, .3)],
      ink: c.night ? day : deep, soft: c.night ? tint(.88, .014, 0) : tint(.36, .034, 1), deep, day,
      paper: tint(.95, .008, 0), quiet: tint(.43, .032, 1), card: tint(.905, .014, 0), mark: hex(.47, .14, hue),
      plate: tint(.835, .022, .1), days: [tint(.885, .016, 0), tint(.915, .012, .25), tint(.85, .02, .5)], nights: [tint(.375, .028, .75), tint(.31, .03, 1)],
      spark: c.spark, glow: lch(c.spark)[0] < .56 ? hex(.68, .17, lch(c.spark)[2]) : c.spark, red: isRed(c.spark) ? c.spark : '#e8402a'
    };
  calm.set(c, all);
  return all;
}
// what a page in these colours has to know, see page() in parts.mjs
export const lookOf = c => { const q = calmOf(c); return { ground: q.ground[0], ink: q.ink, soft: q.soft, no: q.ink, paper: q.paper, deep: q.deep, quiet: q.quiet, mark: q.mark, card: q.card, plate: q.plate, stress: q.red }; };

// the number of a course in the digits of the signature, where the picture wants it (tools/art.mjs); any other repo has its name there
const numberOf = r => r.branch ? r.short.replace(/\D/g, '') : '';
// the same number by itself, in one line
export function number(r, weight = .44) {
  let x = 0;
  const n = [...numberOf(r)].map((d, i) => { if (i) x += d === '1' ? 3.3 : 6.6; return `<path transform="translate(${+x.toFixed(1)})" d="${digit(d, weight)}"/>`; });
  return n.length ? `<svg class="no" viewBox="-.5 -.5 ${+(x + 9).toFixed(1)} 5" aria-hidden="true">${n.join('')}</svg>` : '';
}
function placed(r, wide) {
  const ds = numberOf(r);
  if (ds) return numbered(coverOf(r).art, ds, wide);
  if (!canWrite(r.short)) return '';
  const box = wide ? [1600, 860] : [460, 640], { size, w, h, most } = fitting(inLetters(r.short), wide ? 860 : 410, wide ? 140 : 76), at = wide ? [1544 - w * size, 134] : [26, 26];
  return `<svg class="no${wide ? ' is-wide' : ''}" viewBox="0 0 ${box.join(' ')}" aria-hidden="true">${titleSvg(inLetters(r.short), { weight: .6, most }).replace(/^<svg/, `<svg x="${at[0]}" y="${at[1]}" width="${+(w * size).toFixed(1)}" height="${+(h * size).toFixed(1)}"`).replace(/ class="[^"]*"| style="[^"]*"/g, '')}</svg>`;
}
const field = (r, wide, tones) => { const c = coverOf(r), { art } = c, ds = numberOf(r), [w, h] = wide ? [1600, 860] : [460, 640]; return `<svg class="art${wide ? ' is-wide' : ''}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${artOf(c, { w, h, ...tones, ...ds && { free: freeOf(art, ds, wide) } })}</svg>`; },
  at = ([x, y, w]) => css({ '--x': x, '--y': y, '--w': w });
// on its own page a repo without a number does not say its name twice
const both = (r, wide, tones, own) => field(r, wide, tones) + (own && !numberOf(r) ? '' : placed(r, wide));

// the quiet version of it: colours give up their strength, but not their hue
const tones = (q, c, much = .03) => ({ t: v => quiet(c.angle ? turned(v, c.angle) : v, much), s: () => q.spark }),
  worn = (c, t = 0) => { const q = calmOf(c), all = c.ground.toReversed(), g = t ? q.ground.map((v, i) => woken(v, all[Math.min(i, all.length - 1)], t)) : q.ground; return `--bg:linear-gradient(118deg,${g.join(',')});--foot:${g[c.night ? 3 : 1]};--ink:${q.ink};--no:${c.number === '#fff' ? '#fff' : q.ink}`; };
/* The cover itself. as: 'a' leads to the page of the repo, 'span' is only a picture. hop: it travels to that page (parts.mjs).
   shape: '' is upright, 460 by 640. 'wide' and 'two' lie: they show the field of the page, 1600 by 860, or the right part of it, and
   they are as quiet as that page, because so large a field in full colours would shout at everything beside it. Only 'wide', which has nothing
   beside it, is half awake. No line of a name begins with an "&" */
export function cover(site, r, { as = 'a', shape = '', eager, sizes = '460px', cls = '', more = '' } = {}) {
  const c = coverOf(r), q = calmOf(c), [name, upright, lying] = c.her || [], place = shape ? lying : upright, wide = shape === 'wide';
  if (shape) cls += ` is-lying is-${shape}`;
  return html`
    <${as} class="cover is-${c.art}${cls && ' ' + cls}"${as === 'a' && ` href="${r.page || esc(r.url)}"`} data-hop="${r.page}"${more}
      style="${shape ? worn(c, wide && .46) : `--bg:linear-gradient(165deg,${c.ground.join(',')});--foot:${c.foot};--ink:${c.ink};--no:${c.number}${upright ? `;--head:${upright[1]}` : ''}`}">
      ${both(r, !!shape, shape && tones(q, c, wide ? .07 : .03))}
      ${site.pictures[name] && place && picture(site, name, { cls: 'her', eager, sizes, style: at(place) })}
      <b>${esc(called(r)).replace(' &amp;', '&nbsp;&amp;')}</b><span>${esc(r.branch ? longTerm(r.branch) : r.group)}</span>
    </${as}>`;
}
/* the same picture once more, far away in the haze behind the chapters: nothing but light and shade on the ground of each of them (--up and
   --down, see repo.css). It stands in the page once, and every chapter shows another part of it: x, y and how broad, of a field of 1600 by 860 */
const PARTS = {
  network: [[640, 60, 760], [860, 330, 620], [560, 260, 820]], rings: [[620, 90, 980], [900, 300, 760], [480, 160, 900]], slices: [[620, 60, 900], [980, 300, 620], [700, 330, 760]],
  walks: [[300, 200, 900], [760, -40, 820], [120, 380, 820]], voice: [[420, 150, 900], [900, 190, 700], [520, 280, 640]], cloud: [[720, 250, 900], [760, 400, 640], [980, 330, 620]],
  packets: [[420, 160, 760], [200, 330, 700], [760, 60, 760]], bell: [[580, 120, 860], [740, 440, 560], [660, 110, 600]],
  fit: [[200, 120, 1000], [700, 200, 800], [0, 160, 760]], bits: [[300, 60, 640], [40, 140, 560], [420, 180, 600]], balance: [[640, 60, 960], [860, 300, 620], [700, 160, 700]]
};
export const farOf = r => {
  const c = coverOf(r), shade = v => lch(v)[0] > .62 ? 'var(--up)' : 'var(--down)', [w, h] = c.art === 'bits' ? [1060, 560] : [1600, 860];
  return `<svg class="defs" aria-hidden="true"><defs><g id="far">${artOf(c, { w, h, t: shade, s: shade }).replaceAll('"#fff"', '"var(--up)"').replace(/<g class="(?:round"[^>]*><circle[^>]*>|light".*?<\/g>(?:<circle[^>]*>)?)<\/g>/gs, '')}</g></defs></svg>`;
};
export function far(r, i) {
  const all = PARTS[coverOf(r).art] || [[700, 240, 860], [860, 420, 620], [640, 330, 760]], [x, y, w] = all[i % all.length];
  return `<i class="haze" aria-hidden="true"><svg viewBox="${x} ${y} ${w} ${Math.round(w * .5375)}" preserveAspectRatio="xMidYMid slice"><use href="#far"/></svg></i>`;
}
/* the top of the page of a repo: the same world, as large as the window, and as quiet as the page. An upright window gets the field that is
   upright */
export function world(site, r) {
  const c = coverOf(r), quietly = tones(calmOf(c), c), [name, upright, place] = c.her || [];
  return html`
    <div class="world is-${c.art}${c.more ? ' is-spare' : ''}" aria-hidden="true" style="${worn(c)}">
      ${both(r, true, quietly, true)}${both(r, false, quietly, true)}
      ${site.pictures[name] && picture(site, name, { cls: 'her', eager: true, sizes: '(max-aspect-ratio: 13/10) and (max-width: 1000px) 105vw, 48vw', style: at(place) + `;--ux:${upright[0]};--uy:${upright[1]};--uw:${upright[2]}`, more: ' fetchpriority="high"' })}
    </div>`;
}
