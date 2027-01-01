/* What all pages with a longer text share: the text in its parts, and the list of the parts beside it, on the stem of the
   signature (read.css, read.js). */
import { html, sources } from './parts.mjs';

/* A text as HTML, cut before every second-level heading: [{ id, name, html }]. What stands before the first heading is a
   part without a name. The list of sources at its end folds away and belongs to the last part */
export function told(text) {
  return sources(text).split(/(?=<h2[\s>])/).filter(t => t.trim()).map(t => {
    const [, id = '', name = ''] = /^<h2[^>]*?id="([^"]*)"[^>]*>([^]*?)<\/h2>/.exec(t) || [];
    return { id, name: name.replace(/<a class="here"[^]*?<\/a>/g, '').replace(/<[^>]+>/g, ''), html: `<section${id && ` id="${id}"`}>${id ? t.replace(/^(<h2[^>]*?) id="[^"]*"/, '$1') : t}</section>` };
  });
}

// more: further lines of the list, as HTML
export const contents = (parts, more = '') => {
  const all = parts.filter(p => p.name);
  return html`
    <nav class="toc" aria-label="On this page">
      <i class="done"></i>
      ${(all.length > 1 || more) && html`<ol>${all.length > 1 && all.map(p => html`<li><a href="#${p.id}">${p.name}</a></li>`)}${more}</ol>`}
    </nav>`;
};
