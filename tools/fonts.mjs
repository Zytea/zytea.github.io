/* The typefaces: Mona Sans, Noto Sans SC for the Han characters and STIX Two Math for formulas. All are free (SIL Open
   Font License). The preview takes them from Google Fonts. The public site brings its own copy, so
   that visitors ask nobody else for anything. */
import { createHash } from 'node:crypto';

const FACES = ['Mona+Sans:wght@200..900'],
  HAN = 'Noto+Sans+SC:wght@500',
  MATHS = 'STIX+Two+Math',
  CSS = 'https://fonts.googleapis.com/css2?display=swap';
export const linked = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${CSS}${[...FACES, HAN].map(f => '&amp;family=' + f).join('')}">`;

// the same for a page that has a style sheet and no head of its own: the feed
export const forSheet = head => /<style>([^]*?)<\/style>/.exec(head)?.[1]
  || [...head.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(m => `@import url("${m[1].replace(/&amp;/g, '&')}");`).join('\n');

// han: the Han characters of the site, in parts: every part becomes a file of its own, and a browser only
// fetches those of which it shows something. maths: does a post have formulas? write(name, bytes) stores a file and
// says where
export async function ownFonts(han, maths, write, get = fetch, pause = 3000) {
  const headers = {
    'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'
  };
  const ask = async (url, more = 2) => {
    try {
      const r = await get(url, { headers, signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw Error(`Google Fonts answers ${r.status}`);
      return r;
    } catch (e) {
      if (!more) throw e;
      await new Promise(ok => setTimeout(ok, pause * (3 - more)));
      return ask(url, more - 1);
    }
  };
  const taken = new Set(),
    parts = han.map(text => [...new Set(text)].filter(c => !taken.has(c) && taken.add(c)).sort()).filter(p => p.length);
  const sheets = await Promise.all([
    [CSS + FACES.map(f => '&family=' + f).join('')],
    ...parts.map(p => [`${CSS}&family=${HAN}&text=${encodeURIComponent(p.join(''))}`, p]),
    ...(maths ? [[`${CSS}&family=${MATHS}`]] : [])
  ].map(async ([u, part]) => {
    const css = await (await ask(u)).text(), code = c => 'U+' + c.codePointAt(0).toString(16);
    return part ? css.replace(/;?\s*}/g, () => `; unicode-range: ${part.map(code).join()}; }`) : css;
  }));
  const rules = sheets.flatMap(css => [
    ...css.matchAll(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?(@font-face\s*{[^}]*})/g)
  ]).filter(m => !m[1] || /^latin(-ext)?$/.test(m[1]));
  if (rules.length < 2) throw Error('Google Fonts sent something I cannot read');
  let first = '';
  const done = await Promise.all(rules.map(async ([, script, rule]) => {
    const url = /url\((https:[^)]+)\)/.exec(rule)[1],
      bytes = Buffer.from(await (await ask(url)).arrayBuffer()),
      name = /font-family:\s*'([^']+)'/.exec(rule)[1].toLowerCase().replace(/ /g, '-'),
      italic = /font-style:\s*italic/.test(rule);
    const place = write(
      `${[name, script, italic && 'italic'].filter(Boolean).join('-')}-${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}.woff2`,
      bytes
    );
    if (name === 'mona-sans' && script === 'latin') first = place;
    // only who has no typeface for formulas loads this one
    return name === 'stix-two-math'
      ? rule.replace(/src:/, "src: local('STIX Two Math'), local('STIXTwoMath-Regular'),").replace(url, place)
      : rule.replace(url, place);
  }));
  return `<link rel="preload" href="${first}" as="font" type="font/woff2" crossorigin>\n<style>${done.join('').replace(/\s+/g, ' ')}</style>`;
}
