/* Reads the posts. A post is one Markdown file, or a folder with index.md and its pictures:

     content/posts/a-good-idea.md                 -> /writing/a-good-idea/
     content/posts/a-good-idea/index.md           -> the same, with room for pictures next to it

   It starts with a few lines between two rows of dashes:

     ---
     title: Every model of the universe was a good idea once
     date: 2026-12-27
     kind: Essay            what it is, in a word or two          (may be left out)
     summary: One line.     otherwise the first paragraph is used  (may be left out)
     cover: solids          a drawing from covers.js, or a picture (may be left out)
     draft: true            only you see it, in the preview        (take the line out to publish)
     lang: zh               when it is not in English              (may be left out)
     ---                                                                                              */
import fs from 'node:fs';
import path from 'node:path';
import { markdown } from './markdown.mjs';
import { pictureSize } from './pictures.mjs';

const KEYS = new Set(['title', 'date', 'kind', 'summary', 'cover', 'draft', 'lang', 'updated']), PICTURE = /\.(jpe?g|png|webp|avif|gif|svg)$/i;

export function readPosts(folders, { preview, macros, today, covers }) {
  const posts = [], wrong = [], notes = [];
  for (const folder of folders.filter(f => fs.existsSync(f))) for (const entry of fs.readdirSync(folder, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const own = entry.isDirectory(), file = own ? path.join(folder, entry.name, 'index.md') : path.join(folder, entry.name); if (!own && !entry.name.endsWith('.md') || !fs.existsSync(file)) continue;
    const slug = (own ? entry.name : entry.name.slice(0, -3)).toLowerCase(), where = path.relative(process.cwd(), file).replace(/\\/g, '/'), say = t => notes.push(`${where}: ${t}`), bad = t => wrong.push(`${where}: ${t}`);
    const [, head, body] = /^\uFEFF?---[ \t]*\r?\n([^]*?)\r?\n---[ \t]*(?:\r?\n|$)([^]*)$/.exec(fs.readFileSync(file, 'utf8')) || []; if (head === undefined) { bad('it must start with a few lines between two rows of dashes (---), with a title and a date'); continue; }
    const about = {}; for (const line of head.split(/\r?\n/)) { const m = /^(\w+)\s*:\s*(.*?)\s*$/.exec(line); if (!m) { if (line.trim() && !line.trim().startsWith('#')) bad(`I cannot read the line "${line}"`); continue; } if (!KEYS.has(m[1])) say(`I do not know "${m[1]}", so I leave it out`); about[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2').replace(/\s+#\s.*$/, ''); }
    if (!about.title) bad('it has no title'); if (!/^\d{4}-\d\d-\d\d$/.test(about.date || '') || isNaN(Date.parse(about.date))) { bad('its date must look like 2026-12-27'); continue; }
    if (!/^[\p{L}\p{N}][\p{L}\p{N}._-]*$/u.test(slug) || slug === 'all') bad(`"${slug}" cannot be an address; rename the file`); if (posts.some(p => p.slug === slug)) bad(`there are two posts called ${slug}`);
    const draft = about.draft === 'true', early = about.date > today; if (!preview && (draft || early)) { if (early && !draft) say(`it waits for ${about.date}`); continue; }

    const base = own ? path.join(folder, entry.name) : folder;
    const image = src => { if (/^(https?:)?\/\/|^data:|^\//.test(src)) return { src }; const f = path.join(base, decodeURI(src)); if (!own || !fs.existsSync(f)) { bad(own ? `there is no picture ${src}` : `pictures need a folder: move this file to ${slug}/index.md and put ${src} beside it`); return { src }; } return { src: `/writing/${encodeURI(slug)}/${src.replace(/^\.\//, '')}`, ...pictureSize(f) }; };
    const link = href => { // to another post, the way files link to each other: first.md, ../first.md#part, folder/index.md
      const [, to, part = ''] = /^(?:\.{0,2}\/)*([^#:?]+?)(?:\/index)?\.md(#.*)?$/.exec(href) || []; return to ? `/writing/${to.toLowerCase()}/${part}` : href;
    };
    const { html, headings, lead } = markdown(body, { image, link, macros, warn: say });
    let cover = about.cover || ''; if (PICTURE.test(cover)) cover = image(cover); else if (cover && !covers.includes(cover)) { say(`there is no cover "${cover}"; there are ${covers.join(', ')}`); cover = ''; }
    posts.push({ slug, url: `/writing/${encodeURI(slug)}/`, title: about.title, date: about.date, updated: about.updated, kind: about.kind || '', summary: about.summary || lead, cover, draft: draft || early, lang: about.lang || '', html, headings, files: own ? base : null, where });
  }
  posts.sort((a, b) => a.date === b.date ? a.title.localeCompare(b.title) : a.date < b.date ? 1 : -1);
  return { posts, wrong, notes };
}
