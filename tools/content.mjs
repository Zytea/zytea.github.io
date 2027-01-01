/* Reads what is written in content/, apart from the posts (those are in posts.mjs). Every file starts with a few
   lines between two rows of dashes:

     content/repos/<repo>.md      repo, summary, topics (a > notes/a.md | b | c), also (words for the search), and for the drawings:
                                  plate, caption, chapter (which one gets it, else the second), live (on which side of it),
                                  drawn (a | b), score (the order of the chapters: night / day)
                                                                                          the page of one repo
     content/sky/<step>.md        step, reach, short                                      one step of Sky
     content/sky/ways/<name>.md   from, to, title, han                                    what one passes between two steps
     content/pages/<name>.md      title, han, summary                                     a page of its own

   plate is the name of a live drawing in site/js/plates/. */
import fs from 'node:fs';
import path from 'node:path';
import { markdown } from './markdown.mjs';

/* One text: a few lines "key: value" between two rows of dashes, and then the words. What is wrong with it goes into
   the list `wrong` */
export function readText(file, where, wrong) {
  // these come along when text is copied out of a PDF
  const text = fs.readFileSync(file, 'utf8').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ''),
    [, head, body] = /^\uFEFF?---[ \t]*\r?\n([^]*?)\r?\n---[ \t]*(?:\r?\n|$)([^]*)$/.exec(text) || [];
  if (head === undefined) {
    wrong.push(`${where}: it must start with a few lines between two rows of dashes (---)`);
    return null;
  }
  const about = {};
  for (const line of head.split(/\r?\n/)) {
    const [, key, value] = /^(\w+)\s*:\s*(.*?)\s*$/.exec(line) || [];
    if (key) {
      const [, mark, inside] = /^(["'])(.*)\1(?:\s+#\s.*)?$/.exec(value) || [];
      about[key.toLowerCase()] = !mark ? value.replace(/\s+#\s.*$/, '')
        : mark === '"' ? inside.replace(/\\(["\\])/g, '$1') : inside.replace(/''/g, "'");
    }
    else if (line.trim() && !line.trim().startsWith('#')) wrong.push(`${where}: I cannot read the line "${line}"`);
  }
  return { about, body };
}

export function readAll(folder, { need = [], macros, plates = [], warn = () => {}, wrong = [] } = {}) {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder)
    .filter(f => f.endsWith('.md'))
    .sort()
    .map(file => {
      const where = `${folder}/${file}`, text = readText(path.join(folder, file), where, wrong);
      if (!text) return null;
      const about = { name: file.slice(0, -3), where, ...text.about };
      for (const k of need) if (!about[k]) wrong.push(`${where}: it has no ${k}`);
      if (about.plate && !plates.includes(about.plate)) {
        warn(`${where}: there is no drawing "${about.plate}"`);
        about.plate = '';
      }
      const { html, headings, lead } = markdown(text.body, { macros, warn: t => warn(`${where}: ${t}`) });
      return { ...about, html, headings, lead, words: text.body.split(/\s+/).length };
    })
    .filter(Boolean);
}
