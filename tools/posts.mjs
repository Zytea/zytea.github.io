/* Reads the posts. A post is one Markdown file, or a folder with index.md and its pictures:

     content/posts/a-good-idea.md                 -> /writing/a-good-idea/
     content/posts/a-good-idea/index.md           -> the same, with room for pictures next to it

   It starts with a few lines between two rows of dashes:

     ---
     title: Every model of the universe was a good idea once
     date: 2026-12-27
     kind: Essay            what it is, in a word or two          (may be left out)
     summary: One line.     otherwise the first sentences are used (may be left out)
     cover: record          a live drawing from site/js/plates, or a picture (may be left out)
     sky: aurora            which of the skies in content/skies.mjs its cover has (may be left out)
     draft: true            not on the site, only in the preview   (may be left out)
     lang: zh               when it is not in English              (may be left out)
     ---

   What lies in drafts/ is a draft in any case, and it stays on this computer. */
import fs from 'node:fs';
import path from 'node:path';
import SKIES from '../content/skies.mjs';
import { readText } from './content.mjs';
import { markdown } from './markdown.mjs';
import { pictureSize } from './pictures.mjs';

const KEYS = new Set(['title', 'date', 'kind', 'summary', 'cover', 'sky', 'draft', 'lang', 'updated']),
  PICTURE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
// Windows does not mind capital letters in the name of a file, GitHub does
const isThere = f => fs.existsSync(f) && fs.readdirSync(path.dirname(f)).includes(path.basename(f));

// the first paragraph stands in for a summary: as many whole sentences as fit, or else as many words
function brief(text) {
  const most = /\p{Script=Han}/u.test(text) ? 110 : 240, start = text.slice(0, most);
  if (text.length <= most) return text;
  const whole = /^[^]*(?:[.!?](?=\s)|[。！？])/.exec(start)?.[0];
  return whole?.length > most / 3 ? whole : start.replace(/\s+\S*$/, '') + ' …';
}
const plainName = src => {
  try { return decodeURI(src); } catch { return src; }
};

export function readPosts(folders, { preview, macros, today, covers }) {
  const posts = [], wrong = [], notes = [];
  for (const folder of folders.filter(f => fs.existsSync(f)))
    for (const entry of fs.readdirSync(folder, { withFileTypes: true })) read(folder, entry);
  posts.sort((a, b) => a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? 1 : -1);
  return { posts, wrong, notes };

  function read(folder, entry) {
    const own = entry.isDirectory(),                              // a post with a folder of its own
      base = own ? path.join(folder, entry.name) : folder,
      file = path.join(base, own ? 'index.md' : entry.name);
    if (!file.endsWith('.md') || !fs.existsSync(file)) {
      const name = `${folder}/${entry.name}`;
      if (own) notes.push(`${name}: a post with a folder of its own needs an index.md in it`);
      else if (!/^\.|^(thumbs\.db|desktop\.ini)$/i.test(entry.name))
        notes.push(`${name}: this is no post. A post is a file that ends in .md`);
      return;
    }
    const slug = (own ? entry.name : entry.name.slice(0, -3)).toLowerCase(),
      url = `/writing/${encodeURI(slug)}/`,
      where = path.relative(process.cwd(), file).replace(/\\/g, '/'),
      say = t => notes.push(`${where}: ${t}`),
      bad = t => wrong.push(`${where}: ${t}`);

    const text = readText(file, where, wrong);
    if (!text) return;
    const { about, body } = text;
    for (const key of Object.keys(about)) if (!KEYS.has(key)) say(`I do not know "${key}", so I leave it out`);
    if (!about.title) bad('it has no title');
    if (!isDay(about.date)) return bad('its date must look like 2026-12-27');
    if (about.updated && !isDay(about.updated)) bad('the day after "updated" must look like 2026-12-27');
    if (!/^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(slug) || slug === 'all')
      bad(`"${slug}" cannot be an address; rename the file`);
    if (posts.some(p => p.slug === slug)) bad(`there are two posts called ${slug}`);

    const marked = 'draft' in about && !/^(false|no)$/i.test(about.draft),
      draft = marked || folder === 'drafts',
      early = about.date > today;
    if (early && !draft) say(`it waits for ${about.date}`);
    if (early && marked) say(`it says "draft", so it will not come out on ${about.date} by itself`);
    if (!preview && (draft || early)) return;

    const image = src => {
      if (/^(https?:)?\/\/|^data:|^\//.test(src)) return { src };
      if (src.startsWith('plate:')) {
        if (!covers.includes(src.slice(6)))
          say(`there is no drawing "${src.slice(6)}"; there are ${covers.join(', ')}`);
        return { src };
      }
      const f = path.join(base, plainName(src));
      if (own && isThere(f)) return { src: url + src.replace(/^\.\//, ''), ...pictureSize(f) };
      bad(
        own
          ? `there is no picture ${src} (capital letters count)`
          : `pictures need a folder: move this file to ${slug}/index.md and put ${src} beside it`
      );
      return { src };
    };
    // to another post, the way files link to each other: first.md, ../first.md#part, folder/index.md
    const link = href => {
      const [, to, part = ''] = /^(?:\.{0,2}\/)*([^#:?]+?)(?:\/index)?\.md(#.*)?$/.exec(href) || [];
      return to ? `/writing/${to.toLowerCase()}/${part}` : href;
    };
    const { html, headings, lead } = markdown(body, { image, link, macros, warn: say });

    if (about.sky && !SKIES[about.sky]) say(`there is no sky "${about.sky}"; there are ${Object.keys(SKIES).join(', ')}`);
    let cover = about.cover || '';
    if (PICTURE.test(cover)) cover = image(cover);
    else if (cover && !covers.includes(cover)) {
      say(`there is no cover "${cover}"; there are ${covers.join(', ')}`);
      cover = '';
    }
    posts.push({
      slug,
      url,
      where,
      title: about.title || '',
      date: about.date,
      updated: about.updated,
      kind: about.kind || '',
      lang: about.lang || '',
      summary: about.summary || brief(lead),
      cover,
      sky: SKIES[about.sky] ? about.sky : '',
      draft: draft || early,
      waits: early && !draft,                                     // comes out by itself on its day
      html,
      headings,
      files: own ? base : null
    });
  }
}
