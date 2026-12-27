/* The typefaces: Zalando Sans in two widths, Noto Serif SC for the Han characters and STIX Two Math for formulas. All are free (SIL Open Font License).
   The preview takes them from Google Fonts. The public site brings its own copy, so that visitors ask nobody else for anything. */
import { createHash } from 'node:crypto';

const FACES = ['Zalando+Sans+Expanded:wght@200..900', 'Zalando+Sans:ital,wght@0,200..900;1,200..900'], SONG = 'Noto+Serif+SC:wght@900', MATHS = 'STIX+Two+Math', CSS = 'https://fonts.googleapis.com/css2?display=swap';
export const linked = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${CSS}${[...FACES, SONG].map(f => '&amp;family=' + f).join('')}">`;

export async function ownFonts(han, maths, write, get = fetch) { // han: every character that is set in the song face. maths: does a post have formulas? write(name, bytes) stores a file and says where
  const ask = async url => { const r = await get(url, { headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw Error(`Google Fonts answers ${r.status}`); return r; };
  const sheets = await Promise.all([CSS + FACES.map(f => '&family=' + f).join(''), `${CSS}&family=${SONG}&text=${encodeURIComponent([...new Set(han)].sort().join(''))}`, ...(maths ? [`${CSS}&family=${MATHS}`] : [])].map(async u => (await ask(u)).text()));
  const rules = sheets.flatMap(css => [...css.matchAll(/(?:\/\*\s*([\w-]+)\s*\*\/\s*)?(@font-face\s*{[^}]*})/g)]).filter(m => !m[1] || /^latin(-ext)?$/.test(m[1])); if (rules.length < 5) throw Error('Google Fonts sent something I cannot read');
  let first = ''; const done = await Promise.all(rules.map(async ([, script, rule]) => {
    const url = /url\((https:[^)]+)\)/.exec(rule)[1], bytes = Buffer.from(await (await ask(url)).arrayBuffer()), name = /font-family:\s*'([^']+)'/.exec(rule)[1].toLowerCase().replace(/ /g, '-'), italic = /font-style:\s*italic/.test(rule);
    const place = write(`${[name, script, italic && 'italic'].filter(Boolean).join('-')}-${createHash('sha256').update(bytes).digest('hex').slice(0, 8)}.woff2`, bytes); if (name === 'zalando-sans-expanded' && script === 'latin') first = place;
    return name === 'stix-two-math' ? rule.replace(/src:/, "src: local('STIX Two Math'), local('STIXTwoMath-Regular'),").replace(url, place) : rule.replace(url, place);      // only who has no typeface for formulas loads this one
  }));
  return `<link rel="preload" href="${first}" as="font" type="font/woff2" crossorigin>\n<style>${done.join('').replace(/\s+/g, ' ')}</style>`;
}
