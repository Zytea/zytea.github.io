/* The page about now, and it is a day of its own. The morning wears the light of the real hour (LOOKS); the stem of the
   signature comes down through it and breaks into as many beams as there are courses this term. The pictures stand in the mist
   of the afternoon, a record turns at sunset, in the evening the moons of the coming year wind round the Earth, and after hours
   there is a whole galaxy. Every line of content/now.md finds a place here, whatever it is called: a list in the afternoon,
   everything else in the morning. */
import { clock, inWords } from '../site/js/draw.js';
import { longDate, longTerm } from '../site/js/lists.js';
import { called, latest } from '../site/js/repos.js';
import { sky } from '../site/js/ring.js';
import { tonight } from '../site/js/tonight.js';
import { digit } from '../site/js/type.js';
import { hex, lch, mixed as blend, quiet } from './colour.mjs';
import { coverOf, number } from './covers.mjs';
import { BREATH, ARROW, OUT, alive, css, drawing, end, esc, head, html, json, line, page, picture, sources, star, view } from './parts.mjs';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  dayOf = ms => DAYS[new Date(ms + 288e5).getUTCDay()], large = s => s.replace(/^./, c => c.toUpperCase());

/* ---------- the hour. From each of these hours on (UTC+8) the page has another light, see now.css. The painting is mixed anew for it: the
   numbers say how much of its red, green and blue stays, and what is added. The small script puts the right hour in before anything is
   seen; without scripts it is day, and the hour is the one when the page was made */
const LOOKS = [[0, 'night'], [6, 'dawn'], [8, 'day'], [17, 'dusk'], [19, 'night']],
  LIGHT = {
    dawn: [1.02, .94, .97, .03, .02, .03], day: [1.03, 1.05, 1.08, .02, .02, .03], dusk: [.72, .62, .72, .02, .005, .04], night: [.29, .34, .45, .002, .006, .025],
    // at dusk and by night she herself keeps her own colours, only the land gets dark
    'dusk-her': [.94, .85, .92, .01, 0, .02], 'night-her': [.84, .86, .94, 0, 0, .01]
  };
const how = () => `{const h=document.documentElement,t=new Date(Date.now()+288e5).toISOString(),n=+t.slice(11,13),l=${JSON.stringify(LOOKS)}.filter(l=>n>=l[0]).pop()[1];h.classList.toggle('is-laid',matchMedia('${LAID}').matches);h.classList.remove('at-day');h.classList.add('at-'+l);h.classList.toggle('is-dark',l==='night'||l==='dusk');document.querySelectorAll('.pair use').forEach((u,i)=>u.setAttribute('href','#n'+t.slice(11,16).replace(':','')[i]));document.querySelector('.second').style.setProperty('--at',-t.slice(17,19)+'s')}`;
const pair = (cls, n) => html`
  <svg class="pair ${cls}" viewBox="-.3 -.3 14.5 4.6" aria-hidden="true">
    ${cls === 'is-hours' && `<defs>${Array.from({ length: 10 }, (_, i) => `<path id="n${i}" d="${digit(i, .36)}"/>`).join('')}</defs>`}
    <use href="#n${n[0]}"/><use href="#n${n[1]}" x="5.9"/>
  </svg>`;
/* the painting twice: the empty land, and she herself in front of the digits. On her lie, cut out along her outline, a shade from
   above and the colours into which the star in the corner breaks, and along her edge the light of that star and that of the sky, each
   of them a picture of its own (.her in now.css). A bank of snow stands before her, so that nobody sees where the painting ends */
const NEAR = [-662, 4, 2600];
const herself = site => {
  const p = site.pictures['snow-her'], at = n => `url(${site.assets.img}${site.pictures[n].file})`, [x, y, w] = BREATH.map(v => `${(100 * v).toFixed(3)}%`);
  return p && html`
        <div class="frame"><div class="her view" style="${css({ '--x': NEAR[0], '--y': NEAR[1], '--w': NEAR[2], '--her': at('snow-her'), '--from-sky': at('snow-rim-sky'), '--from-star': at('snow-rim-star'), 'aspect-ratio': `${p.width} / ${p.height}` })}">
          ${picture(site, 'snow-her', { cls: 'near', sizes: 'max(163vw, 303vh)', eager: true })}
          <i class="shade"></i><i class="colours"></i><i class="rim is-sky"></i><i class="rim is-star"></i>
          ${picture(site, 'snow-breath', { cls: 'breath', sizes: '10vw', eager: true, style: css({ left: x, top: `calc(${y} * ${(p.width / p.height).toFixed(4)})`, width: w, height: 'auto' }) })}
        </div></div>`;
};
// a picture without a colour (tools/scenes/drift.py): that comes from the hour. On a phone the words lie on it, so there it is higher
const bank = site => ['drift', 'drift-tall'].map((name, i) => {
  const at = n => `url(${site.assets.img}${site.pictures[n].file})`;
  return html`<i class="bank is-${i ? 'tall' : 'wide'}" style="--drift:image-set(${at(name + '-small')} 1x, ${at(name)} 2x)" aria-hidden="true"></i>`;
}).join('');
function hour(site, count, rows, beams) {
  const ms = Date.now(), t = clock(ms), repeat = rows.get('On repeat'), after = rows.get('After hours'), first = r => esc(r.name),
    rest = [...rows].filter(([label, r]) => !r.items && !['On repeat', 'After hours'].includes(label));
  return html`
    <section class="hour" data-menu="" style="--beams:${beams}">
      <svg class="defs" aria-hidden="true"><defs>${Object.entries(LIGHT).map(([name, [r, g, b, x, y, z]]) => `<filter id="${name}" color-interpolation-filters="sRGB"><feColorMatrix values="${r} 0 0 0 ${x} 0 ${g} 0 0 ${y} 0 0 ${b} 0 ${z} 0 0 0 1 0"/></filter>`).join('')}</defs></svg>
      <div class="frame">
        ${view(site, 'snow-land', NEAR, { cls: 'far', eager: true, alt: `Astesia on a winter morning`, more: ' fetchpriority="high"' })}
      </div>
      <canvas class="aurora" data-level="${650 / 860}" aria-hidden="true"></canvas>
      <div class="frame stars">${[[236, 112, 84], [742, 92, 60], [1236, 104, 70], [1490, 150, 90], [560, 560, 64]].map(([x, y, s], i) => star(x, y, s, { alive: i * 1.7 }))}</div>
      <i class="second" aria-hidden="true"></i>
      <h1><span class="vh">Now: <time>${t.hm}</time></span>${pair('is-hours', t.hh)}${pair('is-minutes', t.mm)}</h1>
      <div class="frame colon">${star(1012, 200, 66)}${star(988, 250, 66)}</div>
      ${herself(site)}
      ${bank(site)}
      <script>${how()}</script>
      <p class="says">
        <a href="#term">${large(inWords(count))} ${count === 1 ? 'course' : 'courses'}</a> this term${repeat && html`, <a href="#repeat">${first(repeat)}</a> on repeat`}${after && html`, <a href="#after">${first(after)}</a> after hours`}.
      </p>
      <div class="day">
        <p><b>${dayOf(ms)}, ${longDate(ms)}</b> <span>UTC+8</span></p>
        <p class="signs">${sky(ms).words}</p>
        <p class="planets">${tonight(ms)}</p>
        ${rest.map(([label, r]) => html`<p class="text">${esc(label)}: ${r.html}</p>`)}
      </div>
    </section>`;
}

/* ---------- the courses of this term: one light, broken into as many colours. They stand in the order of the rainbow, whatever their
   order in time is. --t: which part of the fan a beam begins and ends at (now.css turns that into angles) */
const hue = hex => {
  const n = parseInt(hex.slice(1), 16), [r, g, b] = [n >> 16, n >> 8 & 255, n & 255], most = Math.max(r, g, b), d = most - Math.min(r, g, b) || 1;
  return ((most === r ? (g - b) / d : most === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 380) % 360;
};
const pale = colour => quiet(colour, .011, .9);
const inBeams = list => list.map(r => [r, coverOf(r)]).sort((a, b) => hue(a[1].ground[0]) - hue(b[1].ground[0]));
function courses(term, list) {
  const all = inBeams(list), n = all.length;
  return html`
    <section class="term" id="term" data-menu data-falls="--foot 0%,--rise 50%,--mist 86%,--mist 100%" style="--n:${n}">
      <i class="trunk" aria-hidden="true"></i>
      <div class="head">
        ${head(longTerm(term), { tag: 'h2', weight: .5 })}
        <p>${large(inWords(n))} ${n === 1 ? 'course, with an open repo of its own' : 'courses, each with an open repo of its own'}.</p>
      </div>
      <ul class="fan" style="--all:${all.map(([, c], i) => `${pale(c.ground[1])} ${114 + i * 96}px`).join(',')}">
        ${all.map(([r, c], i) => html`
          <li style="${css({ '--i': i, '--c': c.ground[1], '--d': c.ground[2], '--q': pale(c.ground[1]), '--r': quiet(c.ground[2], .014, .87), '--ink': c.ink, '--no': c.number, '--s': (1720 * (i + .5) / n - 137) / 990 })}">
            <a href="${r.page || esc(r.url)}">
              <span class="what">${number(r, .5)}<b>${esc(called(r))}</b><span>${esc(r.short)}</span></span>
            </a>
          </li>`)}
      </ul>
      ${star(0, 0, 'var(--burst)', { cls: 'source' })}
    </section>`;
}

/* ---------- the afternoon and all that follows: one round light in four parts. It is a world in the light of the star, then the label of a record, then the
   ring of the coming moons, at last the heart of a galaxy, and all the time it stands in the same place while the words go by (LAID, now.css and now.js).
   Every part has a .hold, which keeps its place in the window, and its .words. Where a window is narrow, or somebody wants less motion, the parts
   simply lie below each other. at: where links lead to; wears: from where on the menu has the colours of this part */
const LAID = '(min-width: 1001px) and (min-aspect-ratio: 5/4) and (min-height: 560px) and (prefers-reduced-motion: no-preference)';
const part = (name, { menu, dark, id = name, hold, words }) => html`
  <section class="part ${name}${dark ? ' is-dark' : ''}">
    <i class="at" id="${id}"></i><i class="wears${dark ? ' is-dark' : ''}" data-menu="${menu}"></i>
    <div class="hold"><i class="ground"></i>${hold}</div>
    <div class="words">${words}</div>
  </section>`;

/* the lists of content/now.md. A line is "[title](address) who made it {world, four greys, one loud colour}"; words in Chinese or Japanese say so, for the right letters */
const HAN = /[\u3040-\u30ff\u3400-\u9fff]+/g, KANA = /[\u3040-\u30ff]/,
  split = t => {
    const [, text, world, colours] = /^(.*?)\s*(?:\{\s*([a-z]*)\s*((?:#[\da-f]{6}\s*)+)\})?$/i.exec(t), m = /^\[(.*)\]\(([^)\s]+)\)\s*(.*)$/.exec(text);
    return { ...m ? { name: m[1], href: m[2], who: m[3] } : { name: text }, world, colours: colours?.trim().split(/\s+/) };
  },
  mixed = (t, all = t) => esc(t).replace(HAN, w => `<span lang="${KANA.test(all) ? 'ja' : 'zh'}">${w}</span>`);
// a long title stands in two rows: it is parted where the longer one gets as short as possible, behind a space or a dash
const long = t => [...t].reduce((n, c) => n + (/[\u2e80-\u9fff\uff00-\uffef]/.test(c) ? 1 : c === ' ' ? .26 : /[A-Z\d]/.test(c) ? .7 : .54), 0),
  inRows = name => {
    if (long(name) < 8) return [name];
    const cuts = [...name.matchAll(/[ -](?=\S)/g)].map(m => [name.slice(0, m.index + 1), name.slice(m.index + 1)]).map(two => [Math.max(...two.map(long)), two]);
    return cuts.sort((a, b) => a[0] - b[0])[0]?.[1] || [name];
  };
/* What one likes belongs to those who made it, so nothing of it is shown here. But each has a world of its own: tools/scenes/worlds.py works them out, as nothing but light, shadow
   and a spark, and a filter gives them the greys of the picture and its one loud colour. That is what the braces say: which world (WORLDS: how far each reaches from its middle, in
   its own radii), four greys from dark to light, and the loud colour. Its sky has the hue of the lighter greys, and is as light for all, so that the words can be read on each */
const WORLDS = { giant: 1.14, moon: 1.1, ring: 1.62, sea: 1.12, mast: 1.5, fossil: 1.26 }, SHAPES = Object.keys(WORLDS), GREYS = ['#1d222b', '#4b535f', '#989ea8', '#d6d6da', '#ff5a3c'],
  part255 = (c, k) => +(parseInt(c.slice(k, k + 2), 16) / 255).toFixed(3),
  dress = (q, i, id) => {
    const [a, b, c, d, spark] = q.colours?.length === 5 ? q.colours : GREYS, [l, much, hue] = lch(d), ramp = [a, b, c, d, hex(Math.max(l, .975), much * .4, hue)],
      // a sky is never without any hue: if the light grey has hardly one, it takes that of the most coloured of the others
      tone = much > .008 ? [much, hue] : [b, c].map(c => lch(c).slice(1)).sort((a, b) => b[0] - a[0])[0], air = (light, most) => hex(light, Math.min(most, Math.max(tone[0], .8 * most)), tone[1]),
      steps = Array.from({ length: 9 }, (_, i) => { const n = Math.min(3, i >> 1); return blend(ramp[n], ramp[n + 1], i / 2 - n); });
    return {
      ...q, id, world: q.world in WORLDS ? q.world : SHAPES[i % SHAPES.length],
      sky: [air(.795, .021), air(.905, .015)],
      filter: `<filter id="${id}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix values="0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 0 0 1 0"/><feComponentTransfer result="grey">${
        [['R', 1], ['G', 3], ['B', 5]].map(([n, k]) => `<feFunc${n} type="table" tableValues="${steps.map(c => part255(c, k)).join(' ')}"/>`).join('')}</feComponentTransfer><feColorMatrix in="SourceGraphic" values="0 0 0 0 ${
        part255(spark, 1)} 0 0 0 0 ${part255(spark, 3)} 0 0 0 0 ${part255(spark, 5)} 1.08 -1.08 0 0 -.02" result="spark"/><feComposite in="spark" in2="grey" operator="atop"/></filter>`
    };
  },
  ball = (site, q, sizes) => html`<i class="ball" style="${css({ '--h': WORLDS[q.world], '--tint': `url(#${q.id})` })}">${picture(site, 'world-' + q.world, { sizes })}</i>`;
const lists = (site, rows) => [...rows].filter(([, r]) => r.items).map(([label, r], k) => {
  const all = r.items.map((t, i) => dress(split(t), i, `world-${k}-${i}`)), n = all.length, hosts = new Set(all.map(q => q.href?.startsWith('http') && new URL(q.href).hostname.replace(/^www\./, ''))),
    [host] = hosts.size === 1 ? hosts : [], what = label.toLowerCase();
  return part('liked', {
    id: esc(label.toLowerCase().replace(/\W+/g, '-')), menu: '#c6c7cb',
    hold: html`
      <svg class="defs" aria-hidden="true"><defs>${all.map(q => q.filter)}</defs></svg>
      <div class="sun" data-skies="${all.map(q => q.sky.join(' ')).join(',')}" aria-hidden="true">
        ${all.map(q => ball(site, q, '(max-width: 1000px) 40vw, 82vh'))}
        <svg class="ticks" viewBox="-120 -120 240 240"><circle r="106.5" pathLength="720"/></svg>
        ${all.map(() => '<i class="mark"></i>')}
      </div>
      <i class="haze-below"></i>`,
    words: html`
      ${head(label, { tag: 'h2', weight: .72 })}
      <p>${large(inWords(n))} ${esc(n === 1 ? what.replace(/s$/, '') : what)} I keep going back to. ${n === 1 ? 'This world has its colours' : 'Each world here has the colours of one of them'}${host && `, and ${n === 1 ? 'the' : 'its'} arrow leads to the ${esc(what.replace(/s$/, ''))} on ${esc(host)}`}.</p>
      <ol>
        ${all.map(q => html`
          <li><${q.href ? `a href="${esc(q.href)}"` : 'span'}>${ball(site, q, '(max-width: 700px) 56vw, 30vw')}<b>${inRows(q.name).map(t => `<span class="row">${mixed(t, q.name)}</span>`)}</b>${q.who && html`<i class="who">${mixed(q.who)}${q.href && '\u00a0' + OUT}</i>`}</${q.href ? 'a' : 'span'}></li>`)}
      </ol>`
  });
});

/* on repeat: the whole window is a record, and its label is the one that both Voyagers carry. The upper word runs on to it, like the arm
   of a player. ARM: how far, in units of a letter */
const ARM = 60;
const repeat = (site, row) => part('repeat', {
  dark: true, menu: '#3a3738',
  hold: html`
    <div class="disc" aria-hidden="true"><i class="grooves"></i><i class="gleam"></i></div>
    <div class="lid" aria-hidden="true"><div class="label">${picture(site, 'record', { sizes: '(max-width: 1000px) 90vw, 48vw' })}</div></div>`,
  words: html`
    <h2>On repeat</h2>
    <${row.href ? `a href="${esc(row.href)}"` : 'p'} class="whose">
      ${head(row.name, { tag: 'span', most: 52, right: ARM, row: 0, weight: .72 })}
      ${(row.more || row.href) && html`<span class="there"><span>${esc(large(row.more))}${row.href && html`${row.more && ': '}<span class="last">${esc(new URL(row.href).host)} ${OUT}</span>`}</span></span>`}
    </${row.href ? 'a' : 'p'}>
    <div class="own">
      <p>In the middle turns the cover of the golden record that both Voyagers carry out of the solar system, at the speed of the record itself: 16⅔ times a minute.</p>
      <a class="go" href="/signal/">Make a tune yourself ${ARROW()}</a>
    </div>`
});

// the moons of the coming year. How the drawing is to be read folds away
const moons = (site, own) => {
  const [intro, ...more] = own.html.split(/(?=<h2[\s>])/), all = sources(more.join('')), at = all.indexOf('<details class="sources"'),
    [, id, title, rest] = /^<h2[^>]*?id="([^"]+)"[^>]*>([^]*?)<\/h2>([^]*)$/.exec(at < 0 ? all : all.slice(0, at)) || [];
  return part('moons', {
    dark: true, menu: '#2b3240',
    hold: drawing(site, 'moons', { bare: true }),
    words: html`
      ${head(own.title, { tag: 'h2', most: 54, weight: .72 })}
      ${alive(site, intro)}
      ${title && html`<details class="more"><summary>${title.replace(/<a\b[^]*?<\/a>/g, '')}</summary><div id="${id}">${alive(site, rest)}</div></details>`}
      ${at >= 0 && all.slice(at)}`
  });
};

/* after hours: a galaxy as on the map of a game, with a realm for each course of this term (realms.js draws them). The first one begins at
   the marked star, and it is the one in red: "you are here" */
const after = (site, row, colours) => part('after', {
  dark: true, menu: '#161c27',
  hold: html`
    <div class="deep" aria-hidden="true">
      <div class="galaxy">${picture(site, 'realm', { sizes: '125vw' })}</div>
      <canvas class="realms" data-colours="${colours.join(' ')}" aria-hidden="true"></canvas>
    </div>`,
  words: html`
    <p>After hours</p>
    ${head(row.name, { tag: 'h2', weight: .72 })}
    ${row.more && html`<p>${esc(large(row.more))}.</p>`}
    <a class="go" href="/sky/#galaxy">See the real one ${ARROW()}</a>`
});

export function nowPage(site) {
  const own = site.about.pages.find(p => p.name === 'now'), { term } = latest(site.repos), list = site.repos.filter(r => r.branch === term),
    rows = new Map(site.now.rows.map(r => {
      // what stands behind the first comma says more about it
      const whole = r.value ? line(r.value) : '', [name, ...more] = whole.replace(/<[^>]+>/g, '').split(/,\s*/);
      return [r.label, { html: whole, name, more: more.join(', '), href: /^<a href="([^"]+)"/.exec(whole)?.[1], items: r.items }];
    })), music = rows.get('On repeat'), late = rows.get('After hours');
  return {
    'now/index.html': page(site, {
      path: '/now/',
      title: 'Now',
      description: `${large(inWords(list.length))} ${list.length === 1 ? 'course' : 'courses'} this term${music ? `, ${music.name} on repeat` : ''}, and a year of moons.`,
      styles: ['now'],
      scripts: ['now.js'],
      cls: 'is-now at-day',
      body: html`
        <main id="main">
          ${hour(site, list.length, rows, inBeams(list).map(([, c], i, { length }) => `${c.ground[1]} ${(i + .25) * 54 / length}deg ${(i + .75) * 54 / length}deg`).join(','))}
          ${courses(term, list)}
          <div class="later">
            ${lists(site, rows)}
            ${music && repeat(site, music)}
            ${moons(site, own)}
            ${late && after(site, late, inBeams(list).map(([, c], i) => i ? quiet(c.ground[1], .06, .74) : '#ff5a3c'))}
          </div>
        </main>
        ${end(site, {
          path: '/now/', from: late ? '#131822' : '#151a24', hers: ['snow']
        })}`,
      data: json('now-data', { looks: LOOKS, laid: LAID })
    })
  };
}
