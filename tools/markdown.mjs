/* Markdown to HTML, the way GitHub reads it, and a little more:

     paragraphs, headings, lists, tasks, tables, quotes, code, links, pictures, footnotes, HTML       as everywhere
     > [!NOTE]  > [!TIP]  > [!IMPORTANT]  > [!WARNING]  > [!CAUTION]                                  boxes
     ==marked==   ~~struck out~~                                                                      marks
     $a^2$   $$ \sum_i x_i $$                                                                         formulas
             (maths.mjs)
     ![what it shows](picture.jpg "The caption")                                                      a picture on a
                                                                                                      line of its own
                                                                                                      gets a caption

   markdown(text, { image, link, macros, warn }) -> { html, headings: [{ level, id, text }], lead } */
import { highlight } from './code.mjs';
import { maths } from './maths.mjs';

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plainText = html => html.replace(/<math[^]*?<\/math>/g, inOneLine)
  .replace(/\u2060?<sup class="fn">[^]*?<\/sup>/g, '')
  .replace(/<[^>]*>/g, '')
  .replace(/&lt;/g, '<')
  .replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim();
export const slug = text => text.toLowerCase()
  .normalize('NFC')
  .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, '')
  .trim()
  .replace(/\s+/g, '-');

// a formula in one line of plain text, for places that know no formulas: x², a/b, √(a+b)
const SMALL = {
    0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '−': '⁻', '-': '⁻',
    n: 'ⁿ', '′': '′'
  },
  OVER = { '^': '\u0302', '~': '\u0303', '¯': '\u0304', '‾': '\u0304', '˙': '\u0307', '→': '\u20d7' };
function inOneLine(math) {
  const top = { kids: [] }, open = [top];
  for (const [, end, tag, , words] of math.matchAll(/<(\/?)(\w+)([^>]*)>([^<]*)/g)) {
    if (end) open.pop();
    else {
      const n = { tag, kids: [] };
      open.at(-1).kids.push(n);
      open.push(n);
    }
    if (words) open.at(-1).kids.push(words.replace(/[\u2061-\u2064]/g, ''));
  }
  const say = n => typeof n === 'string' ? n : (HOW[n.tag] || (kids => kids.join('')))(n.kids.map(say)),
    whole = t => (t = t.replace(/ /g, ''), /^([\p{L}\p{M}\p{N}.∞]*|\([^()]*\))$/u.test(t) ? t : `(${t})`),
    up = t => [...t].every(c => SMALL[c]) ? [...t].map(c => SMALL[c]).join('') : '^' + whole(t),
    HOW = {
      msup: ([a, b]) => a + up(b),
      msub: ([a, b]) => `${a}_${whole(b)}`,
      msubsup: ([a, b, c]) => `${a}_${whole(b)}${up(c)}`,
      mo: ([a = '']) => /^[=≠<>≤≥≈≡∼∈⊂⊆→⇒⇔]$/.test(a) ? ` ${a} ` : a,
      mover: ([a, b]) => a + (OVER[b.trim()] || up(b)),
      munder: ([a, b]) => `${a}_${whole(b)} `,
      munderover: ([a, b, c]) => `${a}_${whole(b)}^${whole(c)} `,
      mfrac: ([a, b]) => `${whole(a)}/${whole(b)}`,
      msqrt: kids => '√' + whole(kids.join('')),
      mroot: ([a, n]) => `${up(n)}√${whole(a)}`,
      mtable: rows => rows.join('; '),
      mtr: kids => kids.join(' '),
      mspace: () => ' '
    };
  return say(top);
}

const HAN = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\u3000-\u303f\uff00-\uffef]/u,
  PUNCT = /[\p{P}\p{S}]/u,
  SPACE = /\s/;
// a formula begins here: $$x$$, $`x`$ or $x$. Two prices in one line, $5 and $6, are none
const SUM = [
    /^\$\$((?:\\[^]|[^$\\])+)\$\$/, /^\$`([^`]+)`\$/, /^\$(?![\s$])((?:\\[^]|[^$\\])*?(?:\\[^]|[^\s$\\]))\$(?!\d)/
  ],
  formulaAt = text => SUM.map(r => r.exec(text)).find(Boolean);
const FENCE = /^( {0,3})(`{3,}|~{3,})\s*([^`]*)$/,
  HEADING = /^ {0,3}(#{1,6})(?:[ \t]+(.*?))?(?:[ \t]+#+)?[ \t]*$/,
  RULE = /^ {0,3}([-*_])(?:[ \t]*\1){2,}[ \t]*$/,
  QUOTE = /^ {0,3}>/,
  ITEM = /^( {0,3})([-+*]|\d{1,9}[.)])([ \t]+|$)/;
const TABLE = /^ {0,3}\|?[ \t]*:?-+:?[ \t]*(\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/,
  HTML = /^ {0,3}<(?:!--|\/?(?:address|article|aside|audio|blockquote|center|details|dialog|dd|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|iframe|li|main|nav|ol|p|picture|section|source|summary|table|tbody|td|tfoot|th|thead|tr|ul|video)(?=[\s/>]|$))/i,
  RAW = /^ {0,3}<(pre|script|style|textarea|svg|math)(?=[\s>]|$)/i,
  ALONE = /^ {0,3}<\/?[a-z][\w-]*(?:\s[^<>]*)?>\s*$/i;
const TAG = /^(?:<\/?[a-z][\w-]*(?:\s+[\w:@.-]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*\s*\/?>|<!--[^]*?-->)/i;
const BOX = { NOTE: 'Note', TIP: 'Tip', IMPORTANT: 'Important', WARNING: 'Warning', CAUTION: 'Caution' };
const blank = s => !s.trim(),
  indent = s => s.length - s.trimStart().length,
  untab = s => {
    let out = '';
    for (const [i, ch] of [...s].entries()) {
      if (ch === '\t') out += ' '.repeat(4 - out.length % 4);
      else if (ch === ' ') out += ' '; else return out + s.slice(i);
    }
    return out;
  };

export function markdown(text, { image = src => ({ src }), link = href => href, macros = {}, warn = () => {} } = {}) {
  const refs = new Map(), notes = new Map(), used = [], headings = [], ids = new Map();
  let lead = '';

  const formula = (tex, display) => {
    try {
      const { html, tag } = maths(tex, { display, macros });
      return display ? `<div class="math">${html}${tag && `<span class="tag">(${esc(tag)})</span>`}</div>` : html;
    } catch (e) {
      warn(`${e.message} in the formula ${tex.trim().slice(0, 60)}`);
      return `<code class="wrong" title="${esc(e.message)}">${esc(tex)}</code>`;
    }
  };
  const idOf = t => {
    const base = slug(t) || 'section', n = ids.get(base) || 0;
    ids.set(base, n + 1);
    return n ? `${base}-${n}` : base;
  };

  // ---------- first the lines that only define something: [name]: address, and [^1]: a footnote
  function collect(lines) {
    const kept = [];
    let fence = '';
    for (let i = 0; i < lines.length; i++) {
      const f = FENCE.exec(lines[i]);
      if (f && (!fence || f[2][0] === fence[0] && f[2].length >= fence.length && !f[3])) {
        fence = fence ? '' : f[2];
        kept.push(lines[i]);
        continue;
      }
      if (fence) { kept.push(lines[i]); continue; }
      const note = /^ {0,3}\[\^([^\]\s]+)\]:[ \t]*(.*)$/.exec(lines[i]);
      if (note) {
        const body = [note[2]];
        while (
          i + 1 < lines.length
          && (/^( {2,}|\t)\S/.test(lines[i + 1]) || blank(lines[i + 1]) && /^( {2,}|\t)\S/.test(lines[i + 2] || ''))
        )
          body.push(untab(lines[++i]).replace(/^ {1,4}/, ''));
        notes.set(note[1].toLowerCase(), body);
        continue;
      }
      const ref = /^ {0,3}\[([^\]^][^\]]*)\]:[ \t]*(<[^>]*>|\S+)(?:[ \t]+["'(](.*)["')])?[ \t]*$/.exec(lines[i]);
      if (ref) {
        refs.set(ref[1].toLowerCase().replace(/\s+/g, ' '), { href: ref[2].replace(/^<|>$/g, ''), title: ref[3] });
        continue;
      }
      kept.push(lines[i]);
    }
    return kept;
  }

  // ---------- blocks
  const starts = (s, next) => FENCE.test(s)
    || HEADING.test(s)
    || RULE.test(s)
    || QUOTE.test(s)
    || HTML.test(s)
    || RAW.test(s)
    || /^ {0,3}\$\$/.test(s)
    || /^ {0,3}\\\[/.test(s)
    || /^ {0,3}(?:[-+*]|1[.)])[ \t]+\S/.test(s)
    || !!next && s.includes('|') && TABLE.test(next) && next.includes('-') && cells(s).length === cells(next).length;

  function blocks(lines) { // -> [html, ...], one for each block
    const out = [];
    let i = 0;
    while (i < lines.length) {
      const s = lines[i];
      let m;
      if (blank(s)) { i++; continue; }
      if (indent(untab(s)) >= 4) {
        const code = [];
        while (i < lines.length && (blank(lines[i]) || indent(untab(lines[i])) >= 4))
          code.push(untab(lines[i++]).slice(4));
        while (blank(code.at(-1))) code.pop();
        out.push(codeBlock(code.join('\n'), ''));
        continue;
      }
      if (m = FENCE.exec(s)) {
        const code = [], end = new RegExp(`^ {0,3}${m[2][0] === '`' ? '`' : '~'}{${m[2].length},}[ \\t]*$`);
        i++;
        while (i < lines.length && !end.test(lines[i]))
          code.push(lines[i++].replace(new RegExp(`^ {0,${m[1].length}}`), ''));
        i++;
        out.push(
          m[3].trim().split(/\s/)[0] === 'math'
            ? formula(code.join('\n'), true)
            : codeBlock(code.join('\n'), m[3].trim())
        );
        continue;
      }
      if (m = /^ {0,3}(\$\$|\\\[)(.*)$/.exec(s)) { // a formula of its own
        const end = m[1] === '$$' ? '$$' : '\\]', at = m[2].indexOf(end);
        if (at >= 0 && !blank(m[2].slice(at + 2).replace(/[.,;]/, ''))) {
          out.push(paragraph([lines[i++]]));
          continue;
        }
        if (at >= 0) {
          out.push(formula(m[2].slice(0, at), true));
          i++;
          continue;
        }
        const body = [m[2]];
        let j = i + 1;
        while (j < lines.length && !lines[j].includes(end)) body.push(lines[j++]);
        if (j < lines.length) {
          body.push(lines[j].slice(0, lines[j].indexOf(end)));
          out.push(formula(body.join('\n'), true));
          const rest = lines[j].slice(lines[j].indexOf(end) + 2);
          if (blank(rest)) i = j + 1;
          else {
            lines = [...lines];
            lines[j] = rest;
            i = j;
          }
          continue;
        }
        warn(`a formula begins with ${m[1]} and never ends: ${s.trim().slice(0, 60)}`);
      }
      if (m = HEADING.exec(s)) {
        out.push(heading(m[1].length, m[2] || ''));
        i++;
        continue;
      }
      if (RULE.test(s)) {
        out.push('<hr>');
        i++;
        continue;
      }
      if (QUOTE.test(s)) {
        const body = [];
        while (
          i < lines.length
          && (QUOTE.test(lines[i]) || !blank(lines[i]) && body.length && !blank(body.at(-1)) && !starts(lines[i]))
        )
          body.push(lines[i++].replace(/^ {0,3}> ?/, ''));
        out.push(quote(body));
        continue;
      }
      if (ITEM.test(s)) {
        const [html, n] = list(lines, i);
        out.push(html);
        i = n;
        continue;
      }
      if (m = RAW.exec(s)) {
        const body = [], end = new RegExp(`</${m[1]}>`, 'i');
        do body.push(lines[i]); while (!end.test(lines[i++]) && i < lines.length);
        out.push(body.join('\n'));
        continue;
      }
      if (HTML.test(s) || ALONE.test(s)) {
        const body = [];
        if (/^ {0,3}<!--/.test(s)) {
          do body.push(lines[i]); while (!lines[i++].includes('-->') && i < lines.length);
        } else
          do body.push(lines[i++]); while (
            i < lines.length && !blank(lines[i]) && !/^ {0,3}(\$\$|```)/.test(lines[i])
          );
        out.push(body.join('\n'));
        continue;
      }
      if (
        s.includes('|')
        && lines[i + 1]
        && TABLE.test(lines[i + 1])
        && lines[i + 1].includes('-')
        && cells(s).length === cells(lines[i + 1]).length
      ) {
        const rows = [s, lines[i + 1]];
        i += 2;
        while (i < lines.length && !blank(lines[i]) && !(starts(lines[i]) && !lines[i].trim().startsWith('|')))
          rows.push(lines[i++]);
        out.push(table(rows));
        continue;
      }
      const body = [s];
      i++;
      let level = 0;
      while (i < lines.length && !blank(lines[i])) {
        if (m = /^ {0,3}(=+|-+)[ \t]*$/.exec(lines[i])) {
          level = m[1][0] === '=' ? 1 : 2;
          i++;
          break;
        }
        if (starts(lines[i], lines[i + 1])) break;
        body.push(lines[i++]);
      }
      out.push(level ? heading(level, body.join(' ').trim()) : paragraph(body));
    }
    return out;
  }

  function paragraph(lines) {
    const text = lines.map((l, i) => i ? l.trimStart() : l.trimStart()).join('\n').trimEnd(),
      alone = /^!\[((?:[^\]\\]|\\.)*)\]\(\s*(<[^>]*>|[^\s)]+)(?:\s+"((?:[^"\\]|\\.)*)")?\s*\)$/.exec(text);
    if (alone) {
      const caption = alone[3];
      return `<figure>${media(alone[2].replace(/^<|>$/g, ''), alone[1])}${caption ? `<figcaption>${inline(caption)}</figcaption>` : ''}</figure>`;
    }
    const html = inline(text);
    if (!lead) lead = plainText(html);
    return /^<div class="math">[^]*<\/div>$/.test(html) && html.indexOf('</div>') === html.length - 6 ? html
      : html.includes('<div class="math">') ? `<div class="p">${html}</div>`
      : `<p>${html}</p>`;
  }
  function heading(level, text) {
    const html = inline(text), id = idOf(plainText(html));
    headings.push({ level, id, text: plainText(html) });
    return { heading: level, id, html };
  }
  function codeBlock(code, info) {
    const [language = '', ...more] = info.split(/\s+/), title = /title="([^"]*)"/.exec(more.join(' '))?.[1];
    return `<figure class="code">${title ? `<figcaption>${esc(title)}</figcaption>` : ''}<pre${language ? ` data-lang="${esc(language)}"` : ''} tabindex="0"><code>${highlight(code, language)}</code></pre></figure>`;
  }
  function quote(body) {
    const m = /^\[!(\w+)\][-+]?[ \t]*(.*)$/.exec(body[0] || ''), kind = m?.[1].toUpperCase();
    if (!m || !BOX[kind]) return `<blockquote>${flat(blocks(body))}</blockquote>`;
    return `<aside class="box ${kind.toLowerCase()}"><p class="box-title">${m[2] ? inline(m[2]) : BOX[kind]}</p>${flat(blocks(body.slice(1)))}</aside>`;
  }

  function list(lines, i) {
    const first = ITEM.exec(lines[i]), ordered = /\d/.test(first[2]), sign = first[2].at(-1), items = [];
    let loose = false, gap = false;
    while (i < lines.length) {
      const m = ITEM.exec(lines[i]);
      if (!m || m[2].at(-1) !== sign || /\d/.test(m[2]) !== ordered || RULE.test(lines[i])) break;
      if (gap) loose = true;
      const wide = untab(m[3]).length,
        inside = m[1].length + m[2].length + (wide > 4 || wide === 0 ? 1 : wide),
        body = [untab(lines[i].slice(m[1].length + m[2].length).replace(/^\t/, '    ')).slice(wide > 4 ? 1 : wide)];
      i++;
      gap = false;
      while (i < lines.length) {
        const l = untab(lines[i]);
        if (blank(l)) {
          gap = true;
          body.push('');
          i++;
          continue;
        }
        if (indent(l) >= inside) {
          if (gap && body.some(b => !blank(b))) body.inner = true;
          body.push(l.slice(inside));
          gap = false;
          i++;
          continue;
        }
        // a line that simply goes on without being indented
        if (gap || ITEM.test(l) || starts(l)) break;
        body.push(l.trimStart());
        i++;
      }
      while (body.length && blank(body.at(-1))) body.pop();
      items.push(body);
    }
    // a list with air between its items is set in paragraphs
    const spread = b => {
      const top = [];
      let depth = 0;
      for (const l of b) { if (FENCE.test(l)) depth ^= 1; top.push(!depth && blank(l)); }
      return b.some((l, k) => top[k] && b[k + 1] !== undefined && !/^\s{2,}/.test(b[k + 1]));
    };
    loose ||= items.some(b => b.inner && spread(b));
    const html = items.map(b => {
        const task = /^\[([ xX])\][ \t]+(.*)$/.exec(b[0] || '');
        if (task) b[0] = task[2];
        const inner = blocks(b).map(x => typeof x === 'string' ? loose ? x : x.replace(/^<p>([^]*)<\/p>$/, '$1') : x);
        return `<li${task ? ' class="task"' : ''}>${task ? `<input type="checkbox" disabled${task[1] === ' ' ? '' : ' checked'}> ` : ''}${flat(inner)}</li>`;
      }).join('\n'),
      start = parseInt(first[2], 10);
    return [ordered ? `<ol${start !== 1 ? ` start="${start}"` : ''}>\n${html}\n</ol>` : `<ul>\n${html}\n</ul>`, i];
  }

  function cells(row) { // a | inside code or a formula does not end a cell
    const out = [''];
    let code = '';
    const s = row.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '');
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '\\' && s[i + 1] === '|') {
        out[out.length - 1] += code ? '|' : '\\|';
        i++;
        continue;
      }
      if (ch === '`') {
        const run = /^`+/.exec(s.slice(i))[0];
        if (!code && s.indexOf(run, i + run.length) > 0) code = run; else if (code === run) code = '';
        out[out.length - 1] += run;
        i += run.length - 1;
        continue;
      }
      const sum = ch === '$' && !code && formulaAt(s.slice(i));
      if (sum) {
        out[out.length - 1] += sum[0];
        i += sum[0].length - 1;
      } else if (ch === '|' && !code) out.push(''); else out[out.length - 1] += ch;
    }
    return out.map(c => c.trim());
  }
  function table(rows) {
    const side = cells(rows[1]).map(c => c.endsWith(':') ? c.startsWith(':') ? 'center' : 'right'
        : c.startsWith(':') ? 'left'
        : ''),
      row = (r, tag) => {
        const c = cells(r);
        if (c.length > side.length)
          warn(`this row has ${c.length} cells, and its table ${side.length} columns: ${r.trim().slice(0, 60)}`);
        return `<tr>${side.map((a, i) => `<${tag}${a ? ` style="text-align:${a}"` : ''}>${inline(c[i] || '')}</${tag}>`).join('')}</tr>`;
      };
    return `<div class="table"><table><thead>${row(rows[0], 'th')}</thead>${rows.length > 2 ? `<tbody>${rows.slice(2).map(r => row(r, 'td')).join('\n')}</tbody>` : ''}</table></div>`;
  }

  // ---------- within a line
  function media(src, alt, title) {
    const p = image(src), size = p.width ? ` width="${p.width}" height="${p.height}"` : '';
    if (/\.(mp4|webm|mov)$/i.test(src))
      return `<video src="${esc(p.src)}" controls playsinline preload="metadata"${size}></video>`;
    if (/\.(mp3|ogg|m4a|wav|flac)$/i.test(src))
      return `<audio src="${esc(p.src)}" controls preload="metadata"></audio>`;
    return `<img src="${esc(p.src)}" alt="${esc(alt.replace(/\\(.)/g, '$1'))}"${title ? ` title="${esc(title)}"` : ''}${size} loading="lazy" decoding="async">`;
  }
  const anchor = (
    href,
    title,
    inner
  ) => `<a href="${esc(link(href))}"${title ? ` title="${esc(title)}"` : ''}>${inner}</a>`;

  function inline(src) {
    const N = [], put = html => N.push({ html }), brackets = [];
    let plain = '', i = 0, quoted = false;
    const flush = () => {
      if (plain) { put(plain); plain = ''; }
    };
    while (i < src.length) {
      const ch = src[i], rest = src.slice(i), before = src[i - 1] || ' ';
      let m;
      if (ch === '\\') {
        if ((m = /^\\\(([^]+?)\\\)/.exec(rest))) {
          flush();
          put(formula(m[1], false));
          i += m[0].length;
          continue;
        }
        if (src[i + 1] === '\n') {
          flush();
          put('<br>\n');
          i += 2;
          continue;
        }
        if (/[!-/:-@[-`{-~]/.test(src[i + 1] || '')) {
          plain += esc(src[i + 1]);
          i += 2;
          continue;
        }
        plain += '\\';
        i++;
        continue;
      }
      if (ch === '`') {
        const run = /^`+/.exec(rest)[0], end = new RegExp(`(?<!\`)${run}(?!\`)`).exec(rest.slice(run.length));
        if (end) {
          let code = rest.slice(run.length, run.length + end.index).replace(/\n/g, ' ');
          if (/^ .* $/.test(code) && code.trim()) code = code.slice(1, -1);
          flush();
          put(`<code>${esc(code)}</code>`);
          i += run.length * 2 + end.index;
        } else { plain += run; i += run.length; }
        continue;
      }
      if (ch === '$' && (m = formulaAt(rest))) {
        flush();
        put(formula(m[1], rest.startsWith('$$')));
        i += m[0].length;
        continue;
      }
      if (ch === '<') {
        if (
          (m = /^<([a-z][a-z\d+.-]{1,31}:[^\s<>]*)>/i.exec(rest))
          || (m = /^<([\w.!#$%&'*+/=?^`{|}~-]+@[\w-]+(?:\.[\w-]+)+)>/.exec(rest))
        ) {
          flush();
          put(anchor(m[1].includes(':') ? m[1] : 'mailto:' + m[1], '', esc(m[1])));
          i += m[0].length;
          continue;
        }
        if ((m = TAG.exec(rest))) {
          flush();
          put(m[0]);
          i += m[0].length;
          continue;
        }
      }
      if (ch === '&' && (m = /^&(?:#\d{1,7}|#x[\da-f]{1,6}|[a-z][a-z\d]{1,31});/i.exec(rest))) {
        plain += m[0];
        i += m[0].length;
        continue;
      }
      if (
        ch === 'h'
        && !/[\w/]/.test(before)
        && !brackets.some(b => b.live && !b.image)
        && (m = /^https?:\/\/[^\s<>"'`\u3000-\u303f\uff00-\uffef]+/.exec(rest))
      ) {
        let url = m[0].replace(/[.,;:!?*_~]+$/, '');
        while (url.endsWith(')') && (url.match(/\)/g) || []).length > (url.match(/\(/g) || []).length)
          url = url.slice(0, -1);
        flush();
        put(anchor(url, '', esc(url.replace(/^https?:\/\//, '').replace(/\/$/, ''))));
        i += url.length;
        continue;
      }
      if (ch === '[' || ch === '!' && src[i + 1] === '[') {
        if ((m = /^\[\^([^\]\s]+)\]/.exec(rest)) && notes.has(m[1].toLowerCase())) {
          const key = m[1].toLowerCase();
          let n = used.findIndex(u => u.key === key) + 1;
          if (!n) n = used.push({ key, times: 0 });
          const t = ++used[n - 1].times;
          flush();
          // the sign in front of it (a word joiner) keeps the number from beginning a line of its own
          put(`\u2060<sup class="fn"><a href="#fn-${n}" id="fnref-${n}${t > 1 ? '-' + t : ''}" aria-label="Footnote ${n}">${n}</a></sup>`);
          i += m[0].length;
          continue;
        }
        flush();
        brackets.push({ at: N.length, from: i + (ch === '!' ? 2 : 1), image: ch === '!', live: true });
        put(ch === '!' ? '![' : '[');
        i += ch === '!' ? 2 : 1;
        continue;
      }
      if (ch === ']') {
        const b = brackets.pop();
        if (!b) {
          plain += ']';
          i++;
          continue;
        }
        if (!b.live) {
          plain += ']';
          i++;
          continue;
        }
        const text = src.slice(b.from, i),
          direct = /^\]\(\s*(?:(<[^<>\n]*>)|((?:\\.|[^\s()\\]|\((?:\\.|[^\s()\\])*\))*))(?:\s+(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'))?\s*\)/.exec(
            rest
          ),
          named = direct ? null : /^\](?:\[([^\]]*)\])?/.exec(rest),
          ref = named && refs.get((named[1] || text).toLowerCase().replace(/\s+/g, ' '));
        if (direct || ref) {
          const href = (direct ? (direct[1]?.slice(1, -1) ?? direct[2]) : ref.href).replace(
              /\\([!-/:-@[-`{-~])/g,
              '$1'
            ),
            title = direct ? (direct[3] ?? direct[4])?.replace(/\\(.)/g, '$1') : ref.title;
          flush();
          const inner = emphasis(N.splice(b.at + 1));
          N.pop();
          put(b.image ? media(href, plainText(inner) || text, title) : anchor(href, title, inner));
          if (!b.image) for (const o of brackets) if (!o.image) o.live = false;
          i += (direct || named)[0].length;
          continue;
        }
        plain += ']';
        i++;
        continue;
      }
      if (ch === '*' || ch === '_' || ch === '~' || ch === '=') {
        const run = new RegExp(`^\\${ch}+`).exec(rest)[0],
          n = run.length,
          a = src.slice(0, i).match(/.$/u)?.[0] || ' ',
          b = src.slice(i + n).match(/^./su)?.[0] || ' ';
        i += n;
        if ((ch === '=' || ch === '~') && n !== 2) { plain += run; continue; }
        const left = !SPACE.test(b) && (!PUNCT.test(b) || SPACE.test(a) || PUNCT.test(a) || HAN.test(a)),
          right = !SPACE.test(a) && (!PUNCT.test(a) || SPACE.test(b) || PUNCT.test(b) || HAN.test(b));
        flush();
        N.push({
          mark: ch,
          n,
          was: n,
          open: ch === '_' ? left && (!right || PUNCT.test(a)) : left,
          close: ch === '_' ? right && (!left || PUNCT.test(b)) : right,
          opened: '',
          closed: ''
        });
        continue;
      }
      if (ch === '\n') {
        const hard = / {2,}$/.test(src.slice(0, i));
        plain = plain.replace(/ +$/, '');
        const a = src.slice(0, i).trimEnd().match(/.$/u)?.[0], b = rest.trimStart().match(/^./u)?.[0];
        if (hard) { flush(); put('<br>\n'); } else if (!(a && b && HAN.test(a) && HAN.test(b))) plain += '\n';
        i++;
        while (src[i] === ' ') i++;
        continue;
      }
      if (ch === '"' || ch === "'") {
        // what stands before it, apart from the signs for bold and the like. Where that does not say it, in Chinese and
        // after a tag, the second one closes what the first one opened
        const last = /([^*_~=]?)[*_~=]*$/.exec(src.slice(0, i))[1] || ' ',
          opens = /[\s([{\u2014\u2013\-/\u201c\u2018]/.test(last) || ch === '"' && !quoted && !/[\w)\]]/.test(last);
        if (ch === '"') quoted = opens;
        plain += ch === '"' ? opens ? '“' : '”' : opens && !/^'\d\ds?\b/.test(rest) ? '‘' : '’';
        i++;
        continue;
      }
      const run = /^[^\\`$<&h[\]!*_~=\n"']+|^[^]/u.exec(rest)[0];
      plain += esc(run);
      i += run.length;
    }
    flush();
    return emphasis(N);
  }

  function emphasis(N) { // pairs up * _ ~~ ==, the way CommonMark does it
    for (let c = 0; c < N.length; c++) {
      const e = N[c];
      if (!e.mark || !e.close) continue;
      while (e.n > 0) {
        let o = c - 1;
        for (; o >= 0; o--) {
          const s = N[o];
          if (
            s.mark === e.mark
            && s.open
            && s.n > 0
            && !(
              (s.close || e.open)
              && (s.was + e.was) % 3 === 0
              && (s.was % 3 || e.was % 3)
              && (e.mark === '*' || e.mark === '_')
            )
          )
            break;
        }
        if (o < 0) break;
        const s = N[o],
          two = s.n >= 2 && e.n >= 2,
          tag = e.mark === '=' ? 'mark' : e.mark === '~' ? 'del' : two ? 'strong' : 'em',
          n = two ? 2 : 1;
        if ((e.mark === '=' || e.mark === '~') && !two) break;
        s.n -= n;
        e.n -= n;
        // Chinese does not lean, it has dots under its characters (base.css)
        const dots = tag === 'em' && N.slice(o + 1, c).some(x => !x.mark && HAN.test(x.html));
        s.opened = `<${tag}${dots ? ' class="dots"' : ''}>` + s.opened;
        e.closed += `</${tag}>`;
        for (let k = o + 1; k < c; k++) if (N[k].mark) N[k].open = N[k].close = false;
      }
    }
    return N.map(e => e.mark ? e.closed + e.mark.repeat(e.n) + e.opened : e.html).join('');
  }

  // ---------- together
  let shift = 0;
  const flat = list => list.map(b => typeof b === 'string'
    ? b
    : `<h${Math.min(6, b.heading + shift)} id="${b.id}">${b.html}<a class="here" href="#${b.id}" aria-label="Link to this part">#</a></h${Math.min(6, b.heading + shift)}>`).join(
    '\n'
  );
  const lines = collect(text.replace(/\r\n?/g, '\n').split('\n')), all = blocks(lines);
  if (headings.some(h => h.level === 1)) shift = 1;
  let html = flat(all);
  const feet = [];
  for (let i = 0; i < used.length; i++) {                                 // one note may name another, which then follows
    const body = flat(blocks(notes.get(used[i].key))), back = ` <a href="#fnref-${i + 1}" class="back" aria-label="Back to the text">↩</a>`;
    feet.push(`<li id="fn-${i + 1}">${/<\/p>$/.test(body) ? body.replace(/<\/p>$/, back + '</p>') : body + back}</li>`);
  }
  if (feet.length)
    html += `\n<section class="footnotes" aria-label="Footnotes"><ol>${feet.join('\n')}</ol></section>`;
  return { html, headings: headings.map(h => ({ ...h, level: h.level + shift })), lead };
}
