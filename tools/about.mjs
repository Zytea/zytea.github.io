/* The page about me: an afternoon under a tree, and the next morning. Under a tree every spot of light is a picture of the Sun, and these
   spots are what the page is made of. They lie on her and on the white dome behind her; the Moon goes before the Sun, and all of them are
   crescents; in the evening each is a record, in the night a galaxy, and in the morning they run over a white car. The trunk of the tree is
   the stem of the signature, one line from the first scene to the last. The words are in content/pages/about.md, the light is drawn by
   site/js/shade.js, the galaxies by site/js/spots.js, and site/js/about.js puts everything into its place. */
import days from '../content/atlas.mjs';
import { markPath } from '../site/js/mark.js';
import { drawn, folded, line, numbers, rope, through } from '../site/js/name.js';
import { called, latest } from '../site/js/repos.js';
import { sound } from '../site/js/sound.js';
import { digit, titleSvg } from '../site/js/type.js';
import { artOf, coverOf } from './covers.mjs';
import { CAR, cutOut } from './lost.mjs';
import { ARROW, OUT, css, end, esc, head, html, line as inline, page, picture, view } from './parts.mjs';
import { told } from './reading.mjs';

const r = v => +v.toFixed(2), go = (href, words, sign = ARROW()) => html`<a class="go" href="${href}">${words} ${sign}</a>`;

/* ---------- the wall is the dome of an observatory: the panels of a ball, 12 degrees wide and high, as one sees them from the ground. In its
   light and shadow each seam is a dark line with a bright one beside it, and rivets go along it on both sides */
const SEAMS = (() => {
  const all = [], at = (up, round) => {
    const [a, b] = [up, round].map(v => v * Math.PI / 180), y = Math.sin(a) * Math.cos(.26) + Math.cos(a) * Math.cos(b) * Math.sin(.26);
    return [r(1060 + 1500 * Math.cos(a) * Math.sin(b)), r(1200 - 1500 * y)];
  };
  for (let round = -54; round <= 30; round += 12) all.push([-12, -4, 4, 12, 20, 28, 36, 44, 52].map(up => at(up, round)));
  for (const up of [0, 12, 24, 36]) all.push(Array.from({ length: 21 }, (_, i) => at(up, -66 + i * 6)));
  return drawn(all);
})();

/* ---------- the light. The stage stays where it is while the first three scenes go by: the ground, on it the signature with its long stem, and
   over both the shadow of the leaves, drawn by the script. At the end the letters fold up, and two lines are left of them: to the right the one
   under the menu, downwards the trunk */
const stage = () => html`
    <div class="stage" aria-hidden="true">
      <i class="air is-silver"></i><i class="air is-evening"></i>
      <svg class="seams" viewBox="0 0 1600 860" preserveAspectRatio="xMidYMin slice"><path d="${SEAMS}"/><path class="bright" d="${SEAMS}"/><path class="rivets" d="${SEAMS}"/></svg>
      <svg class="name" viewBox="0 0 36 18"><path d="${markPath(.62, -60, 200, 11.1)}"/></svg><i class="stem"></i>
      <canvas class="wall" aria-hidden="true"></canvas>
      <svg class="folds" viewBox="0 0 36 18"><path d="${drawn(folded(1, 200))}"/></svg>
    </div>`;
/* the signature as a drawing: the grid, the one line in which it is written, and the rope. The letters under it are those of the stage; where
   nothing moves it has some of its own */
function board() {
  const grid = [...Array(37).keys()].map(x => `M${x} 0V18`).concat([...Array(19).keys()].map(y => `M0 ${y}H36`)), ticks = [...Array(37).keys()].map(x => `M${x} 0V${x % 6 ? .22 : .5}`).concat([...Array(19).keys()].map(y => `M36 ${y}h${y % 6 ? .22 : .5}`));
  return html`
    <div class="board" aria-hidden="true">
      <svg class="name" viewBox="0 0 36 18"><path d="${markPath(.62, -60, 200, 120)}"/></svg>
      <div class="grid"><svg viewBox="0 0 36 18"><path class="fine" d="${grid.join('')}"/><path class="ticks" d="${ticks.join('')}"/></svg>${[6, 12, 18, 24, 30, 36].map(n => `<b style="--x:${n}">${n}</b>`)}</div>
      <svg class="written" viewBox="0 0 36 18">${line(-60, 200, 120).map((p, i) => `<path pathLength="1" style="--i:${i}" d="${drawn([p])}"/>`)}</svg>
      <svg class="rope" viewBox="0 0 36 18"><path d="${through(rope(1))}"/><g>${rope(1).map(([x, y]) => `<circle cx="${r(x)}" cy="${r(y)}" r=".13"/>`)}</g></svg>
      ${numbers(1).map(([n, x, y]) => `<b class="long" style="--x:${r(x)};--y:${r(y)}">${n}</b>`)}
    </div>`;
}

/* ---------- she stands in the same light (hers() in shade.js), and her shadow falls on the wall */
const herself = site => site.pictures['smile-her'] && html`
      <div class="girl" style="--her:url(${site.assets.img}${(site.pictures['smile-her-small'] || site.pictures['smile-her']).file})">
        <i class="cast"></i>
        <div class="cut">
          ${picture(site, 'smile-her', { cls: 'her', alt: `Astesia with a bunch of blue flowers looks at you`, eager: true, sizes: '(max-aspect-ratio: 1/1) 110vw, 48vw', more: ' fetchpriority="high"' })}
          <canvas class="lit" aria-hidden="true"></canvas>
        </div>
      </div>`;

/* ---------- a record: a rim of black vinyl, which carries its name, and inside of it the cover. The picture turns; the grooves, the light on
   them and the name stand still. at: its middle and its size on a frame of 1600 by 860, then on an upright one of 390 by 844 (or from the edge
   of its part), how far in front it is, and where on the rim its name stands, in degrees from the top: not at 45 to 70, where the light lies.
   What of a cover lies on the disc: [x, y, how much], and how wide the cover is drawn. A motif is seen whole, or it fills everything */
const SEEN = {
  bell: [-147, 0, 620], rings: [-86, -84, 760, 640], slices: [2, 62, 460], walks: [-130, -10, 720], voice: [-60, -62, 620], cloud: [-115, 76, 700],
  packets: [0, 0, 640, 640], network: [-50, 40, 560], bits: [-50, 40, 560], balance: [-70, 34, 600], fit: [0, 0, 640, 640]
};
const disc = (site, repo, [x, y, d, tx, ty, td, z, where, there = where], { cls = '', turn = 60 } = {}) => {
  const c = coverOf(repo), [left, top, s, w = 460] = SEEN[c.art] || [0, 90, 460], name = esc(called(repo));
  return html`
    <a class="disc${cls && ' ' + cls}" href="${repo.page || esc(repo.url)}" style="${css({ '--x': x, '--y': y, '--d': d, '--tx': tx, '--ty': ty, '--td': td, '--z': z, '--where': where, '--there': there, '--turn': turn + 's', '--bg': `linear-gradient(165deg,${c.ground.join(',')})` })}">
      <span class="plate"><span class="print"><svg viewBox="${left} ${top} ${s} ${s}" aria-hidden="true">${artOf(c, { w, h: 640 })}</svg></span><i class="groove"></i></span>
      <svg class="says" viewBox="-100 -100 200 200" aria-hidden="true"><text dy=".34em"><textPath href="#rim" startOffset="50%">${name}</textPath></text></svg>
      <b class="vh">${name}</b>
    </a>`;
};
/* one window, one composition: a very large one, cut by the window, lies on two others; then the next large one, and from behind it comes the
   one that turns into a galaxy */
const FIRST = [[1150, 580, 980, 250, 330, 400, 4, -46], [648, 352, 420, 82, 534, 190, 2, -40], [445, 520, 260, 214, 636, 150, 1, -34], [1484, 176, 300, 344, 72, 130, 1, -60]],
  THEN = [[410, 720, 640, 96, -90, 300, 3, -28], [545, 420, 250, 322, -150, 150, 1, -34], [1490, 566, 330, 350, 30, 150, 1, -56]],
  LAST = [800, 450, 530, 195, 400, 276, 2, 21, -36];

/* ---------- the car: where the painting lies. Its outline and its glass are those of the page for lost visitors */
const AT = [-148, 50, 1748];
/* the painting ends in the middle of the door. Below it the door goes on, on the same field: in the colours of the last row of the painting, with
   the crease, the seam and the light from the road */
const below = () => html`
  <svg class="below" viewBox="0 560 1400 240" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="flank-side">${[['#e6dfde', 0], ['#e7e2e1', .2], ['#e3dad7', .37], ['#d8cecc', .52], ['#d6cbca', .66], ['#c5bfc5', .74], ['#c4b9bd', .85], ['#d0c7c9', .93], ['#e2d8d8', 1]].map(([c, at]) => `<stop offset="${at}" stop-color="${c}"/>`)}</linearGradient>
      <linearGradient id="flank-low" x2="0" y2="1"><stop offset=".2" stop-color="#e6e3ed" stop-opacity="0"/><stop offset=".62" stop-color="#e9e6ee" stop-opacity=".62"/><stop offset="1" stop-color="#e6e3ed"/></linearGradient>
      <filter id="flank-soft" x="-10%" y="-60%" width="120%" height="220%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>
    <path fill="url(#flank-side)" d="M0 560H1400V800H0Z"/><path fill="url(#flank-low)" d="M0 560H1400V800H0Z"/>
    <g fill="none" filter="url(#flank-soft)"><path stroke="#f6f4f6" stroke-width="13" d="M-40 690C300 686 760 664 1168 634"/><path stroke="#b4aab4" stroke-opacity=".55" stroke-width="16" d="M-40 712C300 708 760 688 1160 658"/><path stroke="#f3f1f5" stroke-width="10" d="M-40 762C360 760 800 744 1150 722"/></g>
    <path fill="none" stroke="#6f6f7c" stroke-width="1.8" d="M1172 566C1169 612 1168 670 1152 704 1142 722 1126 728 1100 730L300 764C180 768 60 770 -20 770"/>
  </svg>`;

/* ---------- the list of tracks: the places of this site in the order of the day, each with what is true about it today: how many, of what. A
   day without a date yet is not to come, and tonight is already there */
function tracks(site) {
  const row = (name, href, n, one, more = one + 's') => [name, href, n, n === 1 ? one : more];
  return [
    row('Now', '/now/', latest(site.repos).inTerm, 'course this term', 'courses this term'), row('Repos', '/repos/', site.repos.filter(q => q.page).length, 'cover'),
    row('Atlas', '/atlas/', days.filter(d => d.when && d.when !== 'tonight').length, 'day to come', 'days to come'), row('Sky', '/sky/', site.steps.length, 'step out', 'steps out'),
    ...site.posts.length ? [row('Writing', '/writing/', site.posts.length, 'text')] : [], row('Astesia', '/astesia/', site.figures.lives.all.length, 'life', 'lives'),
    row('Signal', '/signal/', sound.tracks.length, 'instrument'), ['About', '/about/'],
    // the prints that are there in the original on that page
    row('Credits', '/credits/', site.prints.filter(p => site.pictures[`credit-${p.prints[0]}`]).length, 'old print', 'prints and photographs')
  ];
}
const track = ([name, href, n, what], i, all) => {
  const half = Math.floor(all.length / 2), here = n == null;
  return html`
    <li${i % half === 0 && i <= half && ' class="is-side"'}>${i % half === 0 && i <= half && titleSvg(i ? 'B' : 'A', { weight: .5 })}
      <a href="${href}"${here && ' aria-current="page"'}><svg class="track" viewBox="-.3 -.3 8.6 4.6" aria-hidden="true"><path d="${digit(i + 1)}"/></svg><b>${name}</b>${here
        ? html`<svg class="pen" viewBox="0 0 330 64" aria-hidden="true"><path d="M150 13C112 3 42 4 16 20-6 34 14 55 70 58 128 61 176 50 172 31 168 13 118 6 74 12"/><path class="points" d="M178 32C206 38 228 37 246 33M237 26L247 33 238 41"/></svg><em>you are here</em>`
        : html`<i>${n}</i> <span>${what}</span>`}</a></li>`;
};

export function aboutPage(site) {
  const own = site.about.pages.find(p => p.name === 'about'), [intro, ...parts] = told(own.html.replace(/<!--[^]*?-->/g, '')),
    part = id => {
      const p = parts.find(q => q.id === id);
      if (!p) throw Error(`Please look at content/pages/about.md: the part "${id}" is missing`);
      return { id, name: p.name, all: [...p.html.matchAll(/<p>([^]*?)<\/p>/g)].map(m => m[1]) };
    },
    name = part('how-the-name-is-made'), moon = part('an-eclipse'), records = part('records'), galaxies = part('galaxies'), her = part('astesia'), made = part('how-this-is-made'), kept = part('what-your-browser-keeps'), contact = part('contact'),
    user = esc(site.settings.repos.user), issues = `https://github.com/${user}/${user.toLowerCase()}.github.io/issues`,
    // the record that turns into a galaxy has slices on its cover, which are half way there; it comes last
    repos = site.repos.filter(q => q.page), last = repos.find(q => coverOf(q).art === 'slices') || repos.at(-1),
    // the first one comes out of a white crescent, so it is the whitest
    order = ['bell', 'rings', 'walks', 'voice', 'network', 'bits', 'balance'], place = q => (order.indexOf(coverOf(q).art) + 99) % 99, others = repos.filter(q => q !== last).sort((a, b) => place(a) - place(b)),
    all = p => p.all.map(t => `<p>${t}</p>`).join('');
  return {
    'about/index.html': page(site, {
      path: '/about/',
      title: 'About',
      description: own.summary,
      styles: ['about'],
      scripts: ['about.js'],
      cls: 'is-about',
      look: { ground: '#bfcac9', ink: '#1b272e', soft: '#37464d', paper: '#e4e6df', deep: '#1b272e', quiet: '#37464d', mark: '#1b272e', glow: '#fffaf0' },
      body: html`
        <svg class="defs" aria-hidden="true"><path id="rim" d="M0 91A91 91 0 1 1 .01 91"/></svg>
        <main id="main">
          <div class="under">
            ${stage()}
            <section class="meet" data-menu="">
              <div class="still">
                <h1 class="vh">About ${esc(site.settings.name)}</h1>
                <div class="who">
                  <p class="first">${inline(own.summary)}</p>
                  <div class="text">${intro.html}</div>
                </div>
              </div>
              ${herself(site)}
            </section>
            <section class="made" id="${name.id}" data-menu="">
              <div class="still">
                ${board()}
                <h2 class="vh">${name.name}</h2>
                <div class="text">${name.all.map((t, i) => `<p class="is-${i + 1}">${t}</p>`)}</div>
              </div>
            </section>
            <section class="moon" id="${moon.id}">
              <i class="from" data-menu="#97a4b0"></i><i class="from is-dark" data-menu="#2a333c"></i>
              <i class="trunk"></i>
              <div class="still">
                <h2 class="vh">${moon.name}</h2>
                <div class="told">${all(moon)}${go('/atlas/#eclipse', 'The long eclipse of 2027 is in the Atlas')}</div>
                <div class="discs is-dark">${others.slice(0, FIRST.length).map((q, i) => disc(site, q, FIRST[i], { turn: 70 + i * 9 }))}<i class="close"></i></div>
              </div>
            </section>
          </div>
          <section class="records is-dark" id="${records.id}" data-menu="#3a414c">
            <h2 class="vh">${records.name}</h2>
            <i class="trunk"></i>
            <div class="discs">${others.slice(FIRST.length, FIRST.length + THEN.length).map((q, i) => disc(site, q, THEN[i], { turn: 64 + i * 8 }))}</div>
            <div class="love text">
              <p class="first">${records.all[0]}</p>
              <p>${records.all.slice(1).join(' ')}</p>
              <p class="ways">${go('/repos/', 'To the repos')}${go('/signal/', 'Make a tune yourself')}</p>
            </div>
          </section>
          <section class="space is-dark" id="${galaxies.id}" data-menu="#18202a">
            <i class="from" data-menu="#d1d6e2"></i>
            <div class="still">
              <i class="trunk"></i>
              ${['far', 'mid', 'near'].map(w => `<canvas class="deep is-${w}" aria-hidden="true"></canvas>`)}
              <h2 class="vh">${galaxies.name}</h2>
              ${last && disc(site, last, LAST, { cls: 'is-last', turn: 80 })}
              <div class="ours"><canvas aria-hidden="true"></canvas></div>
              <p class="here"><i></i><span>the solar system, somewhere in here</span></p>
              <div class="vast text">
                <p class="first">${galaxies.all[0]}</p>
                <p>${galaxies.all.slice(1).join(' ')}</p>
                ${go('/sky/', 'Go outward')}
              </div>
              <i class="dawn"></i>
            </div>
          </section>
          <section class="morning" id="${her.id}">
            <i class="from" data-menu="#d5d9e4"></i>
            <div class="still">
              <i class="sky"></i><i class="trunk"></i>
              <div class="car" style="${css({ '--ax': AT[0], '--ay': AT[1], '--aw': AT[2] })}">
                ${view(site, 'holiday', AT, { cls: 'trees' })}
                <div class="woods"><canvas aria-hidden="true"></canvas><canvas aria-hidden="true"></canvas></div>
                <div class="body" style="${cutOut(site)}">${site.pictures.holiday && below()}${view(site, 'holiday', AT, { alt: `Astesia drives by in a white convertible, in a hat with a very wide brim` })}<canvas class="ride" data-car="${CAR}" aria-hidden="true"></canvas></div>
                <div class="flank">
                  ${head('Astesia', { tag: 'h2', weight: .62 })}
                  <p>${her.all.join(' ')}</p>
                  ${go('/astesia/', 'Her whole story')}
                </div>
              </div>
            </div>
          </section>
          <section class="back" id="${made.id}" data-menu="#dfe0ea">
            <div class="record">
              <i class="trunk"></i>
              <div class="vinyl" aria-hidden="true"><i class="heart"><svg viewBox="0 0 36 18"><path d="${markPath(1, 0, 36, 18)}"/></svg></i><i class="groove"></i></div>
              <div class="sleeve">
                <div class="card" aria-hidden="true"><i class="front"><svg viewBox="0 0 36 18"><path d="${markPath(.62, -60, 200, 120)}"/></svg></i></div>
                <canvas class="shade" aria-hidden="true"></canvas>
                <h2 class="vh">${made.name}</h2>
                <ol>${tracks(site).map(track)}</ol>
                <div class="small text">${all(made)}</div>
              </div>
            </div>
            <div class="after">
              <div class="reach" id="${contact.id}"><i class="trunk"></i><h2 class="vh">${contact.name}</h2>${all(contact)}${go(issues, 'Open an issue', OUT)}</div>
              <details><summary><svg viewBox="0 0 15 11" aria-hidden="true"><path d="M1.5 2l6 7 6-7"/></svg>${kept.name}</summary><div class="text" id="${kept.id}">${all(kept)}<p class="count" hidden></p></div></details>
            </div>
          </section>
        </main>
        ${end(site, { path: '/about/', hers: ['smile-her', 'holiday'], from: '#dbe5eb' })}`
    })
  };
}
