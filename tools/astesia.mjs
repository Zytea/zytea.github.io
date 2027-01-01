/* The page about her: a row of the lives that her painter has given her, then her story in five lines, one for each of the paintings
   that stand on it, and at the end the painter's own sentence. The words are in content/pages/astesia.md, the paintings in
   content/figures.mjs. The stars tell the story as well: they turn round her, go out, are measured, come back behind a broken sky,
   become a map, and the map becomes the night. That is drawn by site/js/astesia.js and pole.js; colours and places are in
   site/css/astesia.css. */
import { ARROW, OUT, css, end, esc, head, html, json, mist, page, picture, star, view } from './parts.mjs';
import { between, hex } from './colour.mjs';
import { nameSvg } from './han.mjs';
import { chance } from '../site/js/draw.js';
import { inLetters, titleSvg } from '../site/js/type.js';

// the painter writes these two sentences under almost every painting
const VOW = {
  rows: ['Tu es lux noctis', 'sine stellis', 'Ego illuminabo', 'noctem sine stellis'], short: ['Tu es', 'lux noctis', 'sine stellis', 'Ego', 'illuminabo', 'noctem', 'sine stellis'], latin: 'Tu es lux noctis sine stellis. Ego illuminabo noctem sine stellis.',
  zh: '你即是无光之夜的星光。我亦会照亮这无边黑夜。', means: 'You are the starlight of a night without light. I too will light this boundless black night.'
};

/* ---------- the row. A light walks along it, and the grey of the window leans to the hue that belongs to the life it stands under
   (figures.mjs). Of each hue there are two colours: the light behind her, and the sky, which is always on the cool side */
const aired = l => ({ ...l, ground: [hex(.915, .018, l.air), hex(.56, .036, between(262, l.air, .3))] });
// the words of the header are white there: its ground is the same sky, somewhat darker (astesia.js says so for every life)
const dusk = c => `color-mix(in oklab, ${c} 44%, #0d1420)`;
const lives = (site, says) => {
  const { file } = site.figures.lives, all = site.figures.lives.all.map(aired), one = Math.floor(all.length * .42);
  return html`
    <section class="lives">
      <i class="is-dark" data-menu="${dusk(all[one].ground[1])}"></i>
      <div class="stage">
        <div class="grounds"><i class="ground" style="${css({ '--a': all[one].ground[0], '--b': all[one].ground[1] })}"></i></div>
        ${head('Astesia', { weight: .74 })}
        <div class="row">${picture(site, file, { alt: `${all.length} figures of Astesia side by side, each dressed for another life`, eager: true, sizes: '350vh', more: ' fetchpriority="high"' })}</div>
        <i class="floor"></i>
        ${star(0, 0, 128, { cls: 'at' })}
        <p class="who">${all[one].says}</p>
        <p class="says">${says}</p>
        <ul class="vh">${all.map(l => `<li>${esc(l.says)}</li>`)}</ul>
      </div>
    </section>`;
};

/* ---------- a part of her story: its line, a painting, and a few words. Two of the five pass by like any page. The others stand still in
   the window while something happens in them (scene) */
const ROWS = { 'new-year': 84, autumn: 66, violin: 100, winter: 84, viola: 84 };        // where a line breaks, see type.js
const read = (f, text) => ({
  line: head(/<h3[^>]*>([^]*?)<\/h3>/.exec(text)?.[1].replace(/<a class="here"[^]*?<\/a>/, '') || f.means, { tag: 'h2', most: ROWS[f.file], weight: .84 }),
  own: [...text.replace(/<h3[^]*?<\/h3>/, '').matchAll(/<p>[^]*?<\/p>/g)].map(m => m[0])
});
const her = (site, f, sizes = '(max-width: 1000px) 130vw, 78vw') => picture(site, f.file, {
  cls: 'her', alt: f.shows, sizes, more: ` data-wind="${Object.keys(site.figures.scenes).find(k => site.figures.scenes[k] === f)}"`
});
const plate = f => html`<p class="plate"><a href="https://www.pixiv.net/artworks/${f.work}"><b class="is-named" lang="zh">${esc(f.title)}</b>&nbsp;${OUT}</a> ${esc(f.means)}</p>`;

const part = (site, f, text, { before = '', menu, more = '' }) => {
  const { line, own } = read(f, text), note = own.pop();
  return html`
    <section class="part is-${f.file} is-dark" id="${f.file}" data-menu="${menu}">
      ${before}
      ${line}
      ${her(site, f)}
      <div class="words">
        ${more}
        <div class="text">${own}</div>
        <div class="note text">${plate(f)}${note}</div>
      </div>
    </section>`;
};
const scene = (cls, menu, inside, { id, after = '', below = '' } = {}) => html`
    <section class="part stands ${cls}"${id && ` id="${id}"`} data-menu="${menu}">
      <div class="held"><div class="scene"><div class="leaf">${inside}</div>${after}</div></div>${below}
    </section>`;

/* ---------- the moor at the end of autumn: two ridges, one behind the other, with grass on the near one. The wind that has her hair
   blows here as well. Places are on a field of 1600 by 300 */
function moor() {
  const roll = chance(1601), ridge = (high, waves) => x => high + waves.reduce((sum, [deep, long, at]) => sum + deep * Math.sin(x / long + at), 0),
    far = ridge(96, [[17, 190, .6], [8, 71, 2.1], [3, 29, 0]]), near = ridge(182, [[24, 260, 3.7], [9, 97, 1.1], [3, 37, 2]]),
    shape = f => 'M-20 300' + Array.from({ length: 83 }, (_, i) => `L${i * 20 - 20} ${f(i * 20 - 20).toFixed(1)}`).join('') + 'L1640 300Z';
  const grass = Array.from({ length: 340 }, () => {
    const x = roll() * 1620 - 10, high = 14 + roll() ** 2.2 * 46, lean = high * (.55 + roll() * .55), y = near(x) + 5;
    return `M${x.toFixed(1)} ${y.toFixed(1)}q${(lean * .12).toFixed(1)} ${(-high * .72).toFixed(1)} ${lean.toFixed(1)} ${(-high).toFixed(1)}`;
  });
  return html`<svg class="moor is-far" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true"><path d="${shape(far)}"/></svg>`
    + '\n' + html`<svg class="moor is-near" viewBox="0 0 1600 300" preserveAspectRatio="none" aria-hidden="true"><path d="${shape(near)}"/><path class="grass" d="${grass.join('')}"/></svg>`;
}

export function astesiaPages(site) {
  const own = site.about.pages.find(p => p.name === 'astesia'), { scenes, artist, profile } = site.figures, by = Object.fromEntries(Object.values(scenes).map(f => [f.file, f])),
    texts = Object.fromEntries(own.html.split(/(?=<h2[\s>])/).map(t => [/^<h2[^>]*?id="([^"]+)"/.exec(t)?.[1] || '', t.replace(/^<h2[^]*?<\/h2>/, '')])),
    row = site.pictures[site.figures.lives.file], [whole] = by.winter.whole, sky = ['winter-sky', whole].find(n => site.pictures[n]), last = site.pictures['one-life'] && 'one-life';
  const says = own.lives.replace('the painter', `the painter <a href="${profile}">${artist}</a>`).replace('Arknights', '<a href="https://arknights.wiki.gg/wiki/Astesia">Arknights</a>');
  const autumn = read(by.autumn, texts.autumn), winter = read(by.winter, texts.winter), viola = read(by.viola, texts.viola);
  return {
    'astesia/index.html': page(site, {
      path: '/astesia/',
      title: own.title,
      description: `${own.title}: ${own.summary[0].toLowerCase()}${own.summary.slice(1)}`,
      styles: ['astesia'],
      scripts: ['astesia.js'],
      cls: `is-hers${row ? '' : ' has-no-row'}`,
      dark: !row,
      look: { ground: row ? aired(site.figures.lives.all[Math.floor(site.figures.lives.all.length * .42)]).ground[1] : '#2c3343' },
      wind: Object.keys(scenes),
      data: row ? json('lives', site.figures.lives.all.map(aired)) : '',
      body: html`
        <main id="main">
          ${row ? lives(site, says) : `<h1 class="vh">${esc(own.title)}</h1>`}
          ${part(site, by['new-year'], texts['new-year'], {
            menu: '#2c3343',
            before: '<canvas class="trails" aria-hidden="true"></canvas>',
            more: `<p class="names" aria-hidden="true">${['星极', '星源'].map(n => nameSvg(n, .36)).join('')}</p>`
          })}
          ${scene('is-autumn is-dark', '#3b3b4d', html`
            <div class="pic">
              <i class="dayside"></i>
              <canvas class="lights" aria-hidden="true"></canvas>
              <i class="sun"></i>
              ${autumn.line}
              ${moor()}
              ${her(site, by.autumn)}
            </div>
            <div class="words"><div class="text">${autumn.own}</div>${plate(by.autumn)}</div>`, { id: 'autumn' })}
          ${part(site, by.violin, texts.violin, { menu: '#253143', before: '<canvas class="measured" aria-hidden="true"></canvas>' })}
          ${scene('is-winter is-dark', '#1c2332', html`
            <div class="pic">
              ${sky && html`<div class="frame">${view(site, sky, [-400, 0, 2007])}</div><canvas class="shell" aria-hidden="true"></canvas>`}
              ${winter.line}
              ${her(site, by.winter)}
            </div>
            <div class="words"><div class="text">${winter.own.map((p, i) => `<div class="${i ? 'behind' : 'before'}">${p}</div>`)}</div>${plate(by.winter)}</div>`, { id: 'winter' })}
          ${scene('is-viola', '#eeebec', html`
            <div class="pic">
              <canvas class="paper" aria-hidden="true"></canvas><i class="map"></i>
              ${viola.line}
              <i class="fall"></i><canvas class="unlit" aria-hidden="true"></canvas>
              ${her(site, by.viola)}
            </div>
            <div class="words"><div class="text">${viola.own}</div><a class="go" href="/repos/">To the repos ${ARROW()}</a>${plate(by.viola)}</div>`, { id: 'viola', after: '<i class="rim"></i>' })}
          ${scene('vow is-dark', '#161c29', html`
            <i class="dusk"></i>
            <canvas class="night" aria-hidden="true"></canvas><i class="map"></i>
            ${last && picture(site, last, { cls: 'one', alt: 'Astesia, small, on the ground below her map', sizes: '12vw' })}
            <i class="floor"></i><i class="lamp"></i>
            <blockquote>
              <p class="latin" lang="la"><span class="vh">${VOW.latin}</span><span class="wide">${VOW.rows.map(r => titleSvg(inLetters(r), { weight: .78, most: 400 }))}</span><span class="tight">${VOW.short.map(r => titleSvg(inLetters(r), { weight: .7, most: 400 }))}</span></p>
              <p class="zh" lang="zh">${VOW.zh}</p>
              <p>${VOW.means}</p>
              <footer><a href="${profile}">${artist}</a> writes this under the paintings.</footer>
            </blockquote>`, { below: `<div class="water">${mist(31, { h: 300, n: 230 })}</div>` })}
        </main>
        ${end(site, {
          path: '/astesia/', from: '#161c29', hers: [...Object.keys(by), whole, ...row ? [site.figures.lives.file] : []]
        })}`
    })
  };
}
