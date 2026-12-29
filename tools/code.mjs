/* Colours for code in posts, put in while building. Five classes: c comment, s string, k keyword, n number, f
   function name. To add a language, add a line to LANGUAGES: its names, how its comments look, and its keywords. */
const C = 'if else for while do switch case default break continue return struct enum union typedef const static void int long short char float double unsigned signed sizeof inline extern volatile goto bool true false NULL';
const JS = 'if else for while do switch case default break continue return function class extends new delete typeof instanceof in of var let const import export from as async await yield try catch finally throw this super static get set null undefined true false void';
const LANGUAGES = {
  'c h': ['//', C],
  'cpp c++ cc hpp': [
    '//',
    C
      + ' class public private protected virtual override template typename namespace using new delete this try catch throw auto nullptr constexpr friend operator mutable explicit noexcept decltype concept requires co_await'
  ],
  'java kotlin kt': [
    '//',
    'if else for while do switch case default break continue return class interface enum record extends implements import package public private protected static final abstract synchronized volatile new this super try catch finally throw throws void int long short byte char float double boolean var val fun when true false null instanceof'
  ],
  'js javascript mjs jsx': ['//', JS],
  'ts typescript tsx': [
    '//',
    JS
      + ' type interface enum implements private public protected readonly abstract declare keyof infer is satisfies string number boolean any unknown never'
  ],
  'go golang': [
    '//',
    'break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var nil true false iota string int int64 uint64 byte rune error bool float64'
  ],
  'rust rs': [
    '//',
    'as async await break const continue crate dyn else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while i32 i64 u8 u32 u64 usize f32 f64 bool str String Vec Option Result Some None Ok Err'
  ],
  'python py': [
    '#',
    'and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case None True False self'
  ],
  'bash sh shell zsh console': [
    '#',
    'if then else elif fi for in do done while until case esac function return exit export local readonly set unset source echo cd sudo'
  ],
  'sql': [
    '--',
    'select from where group by order having limit offset insert into values update set delete create table index view drop alter add primary key foreign references join left right inner outer full on as and or not null is in exists between like union all distinct case when then else end with recursive begin commit rollback int integer varchar text date timestamp boolean',
    'i'
  ],
  'r': ['#', 'if else for while repeat function return next break TRUE FALSE NULL NA Inf NaN in library'],
  'julia jl': [
    '#',
    'if elseif else end for while function return struct mutable module using import let begin do try catch const true false nothing in'
  ],
  'matlab octave': [
    '%',
    'if elseif else end for while switch case otherwise function return break continue global true false'
  ],
  'latex tex': ['%', ''],
  'haskell hs': [
    '--',
    'module import where let in case of if then else do data type newtype class instance deriving infixl infixr qualified as'
  ],
  'lua': [
    '--',
    'and break do else elseif end false for function goto if in local nil not or repeat return then true until while'
  ],
  'yaml yml toml ini dockerfile makefile make': [
    '#',
    'true false null FROM RUN COPY CMD WORKDIR ENV EXPOSE ENTRYPOINT'
  ],
  'json jsonc': ['//', 'true false null'],
  'css scss': ['/*', 'important'],
  'asm nasm riscv mips x86asm': [
    '[;#]',
    'add addi sub mul div and or xor sll srl sra lw sw lb sb ld sd beq bne blt bge j jal jalr jr ret call push pop mov lea cmp jmp je jne la li mv nop syscall ecall'
  ]
};
const byName = new Map();
for (const [names, rule] of Object.entries(LANGUAGES)) for (const n of names.split(' ')) byName.set(n, rule);
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
  span = (c, s) => `<span class="${c}">${esc(s)}</span>`;

export function highlight(code, language = '') {
  const name = language.toLowerCase();
  if (name === 'diff')
    return code.split('\n')
      .map(l => /^\+/.test(l) ? span('ins', l) : /^-/.test(l) ? span('del', l) : esc(l))
      .join('\n');
  if (/^(html|xml|svg|vue)$/.test(name))
    return code.split(/(<!--[^]*?-->|<\/?[\w:-]+|\/?>|"[^"]*")/)
      .map((s, i) => i % 2 ? span(s.startsWith('<!--') ? 'c' : s[0] === '"' ? 's' : 'k', s) : esc(s))
      .join('');
  const rule = byName.get(name);
  if (!rule) return esc(code);
  const [comment, words, flag = ''] = rule, keywords = new Set(words.split(' '));
  const line = comment === '//' || comment === '/*' ? '\\/\\/[^\\n]*|\\/\\*[^]*?\\*\\/'
    : comment === '#' ? '(?<![\\w$&])#[^\\n]*'
    : comment.replace(/[-%]/g, '\\$&') + '[^\\n]*';
  const strings = name.startsWith('py')
    ? '[rbfu]{0,2}"""[^]*?"""|[rbfu]{0,2}\'\'\'[^]*?\'\'\'|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\''
    : '"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'' + (comment === '//' ? '|`(?:\\\\.|[^`\\\\])*`' : '');
  const all = new RegExp(`(${line})|(${/^(rust|rs|haskell|hs|matlab|octave|latex|tex)$/.test(name)
      ? '"(?:\\\\.|[^"\\\\\\n])*"'
      : strings})|(\\b(?:0x[\\da-f_]+|0b[01_]+|\\d[\\d_]*(?:\\.\\d+)?(?:e[+-]?\\d+)?)[a-z]*\\b)|([A-Za-z_]\\w*)`, 'gi');
  let out = '', from = 0;
  for (const m of code.matchAll(all)) {
    out += esc(code.slice(from, m.index));
    from = m.index + m[0].length;
    const [s, c, str, n, w] = m;
    out += c ? span('c', s)
      : str ? span('s', s)
      : n ? span('n', s)
      : keywords.has(flag ? w.toLowerCase() : w) ? span('k', s)
      : code[from] === '(' ? span('f', s)
      : esc(s);
  }
  return out + esc(code.slice(from));
}
