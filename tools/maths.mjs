/* LaTeX formulas to MathML, which every current browser draws by itself: no script and no font to load.

     maths('\\frac{a}{b}', { display: true, macros: { R: '\\mathbb{R}' } })      -> { html, tag }

   What it does not know it says: the error names the command. Add a sign by adding it to one of the lists. */

const list = text => Object.fromEntries(text.trim()
  .split(/\s+/)
  .map(p => { const i = p.indexOf('='); return [p.slice(0, i), p.slice(i + 1)]; }));

// ---------- signs. A command on the left, what it draws on the right
const LETTERS = list(`alpha=α beta=β gamma=γ delta=δ epsilon=ϵ varepsilon=ε zeta=ζ eta=η theta=θ vartheta=ϑ iota=ι kappa=κ varkappa=ϰ lambda=λ mu=μ nu=ν xi=ξ omicron=ο pi=π varpi=ϖ rho=ρ varrho=ϱ sigma=σ varsigma=ς tau=τ upsilon=υ phi=ϕ varphi=φ chi=χ psi=ψ omega=ω
  ell=ℓ hbar=ℏ imath=ı jmath=ȷ partial=∂`);
const UPRIGHT = list(`Gamma=Γ Delta=Δ Theta=Θ Lambda=Λ Xi=Ξ Pi=Π Sigma=Σ Upsilon=Υ Phi=Φ Psi=Ψ Omega=Ω infty=∞ emptyset=∅ varnothing=∅ nabla=∇ aleph=ℵ beth=ℶ Re=ℜ Im=ℑ wp=℘ top=⊤ bot=⊥ angle=∠ triangle=△ square=□ Box=□ blacksquare=■ qed=∎ checkmark=✓ degree=° prime=′ hslash=ℏ
  forall=∀ exists=∃ nexists=∄ neg=¬ lnot=¬ dagger=† ddagger=‡ clubsuit=♣ diamondsuit=♢ heartsuit=♡ spadesuit=♠ sharp=♯ flat=♭ natural=♮ copyright=© pounds=£ S=§ P=¶ ldots=… dots=… dotsc=… cdots=⋯ dotsb=⋯ dotsm=⋯ dotsi=⋯ vdots=⋮ ddots=⋱ cdotp=· #=# $=$ %=% &=&amp; _=_ exist=∃`);
const BINARY = list(`pm=± mp=∓ times=× div=÷ cdot=⋅ ast=∗ star=⋆ circ=∘ bullet=∙ cap=∩ cup=∪ uplus=⊎ sqcap=⊓ sqcup=⊔ vee=∨ lor=∨ wedge=∧ land=∧ setminus=∖ smallsetminus=∖ wr=≀ amalg=⨿ oplus=⊕ ominus=⊖ otimes=⊗ oslash=⊘ odot=⊙ bigcirc=◯ diamond=⋄ triangleleft=◁ triangleright=▷ ltimes=⋉ rtimes=⋊ bowtie=⋈ veebar=⊻ barwedge=⊼ boxplus=⊞ boxtimes=⊠ circledast=⊛ circledcirc=⊚ dotplus=∔ intercal=⊺`);
const RELATION = list(`leq=≤ le=≤ geq=≥ ge=≥ neq=≠ ne=≠ ll=≪ gg=≫ lll=⋘ ggg=⋙ leqslant=⩽ geqslant=⩾ equiv=≡ sim=∼ simeq=≃ approx=≈ cong=≅ propto=∝ varpropto=∝ asymp=≍ doteq=≐ prec=≺ succ=≻ preceq=⪯ succeq=⪰ subset=⊂ supset=⊃ subseteq=⊆ supseteq=⊇ subsetneq=⊊ supsetneq=⊋ nsubseteq=⊈ nsupseteq=⊉ sqsubseteq=⊑ sqsupseteq=⊒ in=∈ ni=∋ notin=∉ vdash=⊢ dashv=⊣ models=⊨ vDash=⊨ Vdash=⊩ perp=⊥ parallel=∥ nparallel=∦ nmid=∤ lesssim=≲ gtrsim=≳ triangleq=≜ coloneqq=≔ colon=: nless=≮ ngtr=≯ nleq=≰ ngeq=≱ therefore=∴ because=∵ smile=⌣ frown=⌢
  to=→ gets=← rightarrow=→ leftarrow=← leftrightarrow=↔ Rightarrow=⇒ Leftarrow=⇐ Leftrightarrow=⇔ implies=⟹ impliedby=⟸ iff=⟺ mapsto=↦ longmapsto=⟼ longrightarrow=⟶ longleftarrow=⟵ longleftrightarrow=⟷ Longrightarrow=⟹ Longleftarrow=⟸ Longleftrightarrow=⟺ uparrow=↑ downarrow=↓ updownarrow=↕ Uparrow=⇑ Downarrow=⇓ nearrow=↗ searrow=↘ swarrow=↙ nwarrow=↖ hookrightarrow=↪ hookleftarrow=↩ rightharpoonup=⇀ rightharpoondown=⇁ leftharpoonup=↼ leftharpoondown=↽ rightleftharpoons=⇌ rightleftarrows=⇄ leftrightarrows=⇆ rightrightarrows=⇉ nleftarrow=↚ nleftrightarrow=↮ nLeftarrow=⇍ nLeftrightarrow=⇎ dashrightarrow=⇢ circlearrowleft=↺ circlearrowright=↻ multimap=⊸ vartriangleleft=⊲ vartriangleright=⊳ trianglelefteq=⊴ trianglerighteq=⊵ eqsim=≂ approxeq=≊ backsim=∽ between=≬ pitchfork=⋔ precsim=≾ succsim=≿ curlyeqprec=⋞ curlyeqsucc=⋟ nprec=⊀ nsucc=⊁ nsim=≁ ncong=≇ eqcolon=≕ leadsto=⇝ rightsquigarrow=⇝ twoheadrightarrow=↠ rightarrowtail=↣ nrightarrow=↛ nRightarrow=⇏ upharpoonright=↾ restriction=↾`);
const LARGE = list(`sum=∑ prod=∏ coprod=∐ bigcup=⋃ bigcap=⋂ bigvee=⋁ bigwedge=⋀ bigoplus=⨁ bigotimes=⨂ bigodot=⨀ bigsqcup=⨆ biguplus=⨄`);
const INTEGRAL = list(`int=∫ iint=∬ iiint=∭ oint=∮ oiint=∯ smallint=∫`);
const FUNCTIONS = new Set('sin cos tan cot sec csc arcsin arccos arctan sinh cosh tanh coth log ln lg exp dim ker deg hom arg'.split(
  ' '
));
const LIMITS = {
  lim: 'lim',
  limsup: 'lim sup',
  liminf: 'lim inf',
  max: 'max',
  min: 'min',
  sup: 'sup',
  inf: 'inf',
  det: 'det',
  gcd: 'gcd',
  Pr: 'Pr',
  argmax: 'arg max',
  argmin: 'arg min',
  injlim: 'inj lim',
  projlim: 'proj lim'
};
const FENCE = list(`(=( )=) [=[ ]=] lbrack=[ rbrack=] lbrace={ rbrace=} {={ }=} |=‖ vert=| Vert=‖ lvert=| rvert=| lVert=‖ rVert=‖ langle=⟨ rangle=⟩ lfloor=⌊ rfloor=⌋ lceil=⌈ rceil=⌉ lgroup=⟮ rgroup=⟯ ulcorner=⌜ urcorner=⌝ llcorner=⌞ lrcorner=⌟ backslash=\\ uparrow=↑ downarrow=↓ updownarrow=↕ Uparrow=⇑ Downarrow=⇓`);
const OPEN = new Set('([{⟨⌊⌈⟮⌜⌞'), CLOSE = new Set(')]}⟩⌋⌉⟯⌝⌟');
const ACCENT = list(`hat=^ widehat=^ check=ˇ tilde=~ widetilde=~ bar=¯ overline=¯ vec=→ overrightarrow=→ overleftarrow=← dot=˙ ddot=¨ dddot=⃛ breve=˘ acute=´ grave=\` mathring=˚`);
const WIDE = new Set(['widehat', 'widetilde', 'overline', 'overrightarrow', 'overleftarrow']);
const SPACE = {
  ',': .1667,
  ':': .2222,
  '>': .2222,
  ';': .2778,
  '!': -.1667,
  ' ': .25,
  quad: 1,
  qquad: 2,
  enspace: .5,
  thinspace: .1667,
  medspace: .2222,
  thickspace: .2778,
  negthinspace: -.1667
};
const BIG = { big: 1.2, Big: 1.8, bigg: 2.4, Bigg: 3 };
const MATRIX = {
  matrix: ['', ''],
  pmatrix: ['(', ')'],
  bmatrix: ['[', ']'],
  Bmatrix: ['{', '}'],
  vmatrix: ['|', '|'],
  Vmatrix: ['‖', '‖'],
  smallmatrix: ['', ''],
  array: ['', ''],
  cases: ['{', ''],
  dcases: ['{', ''],
  rcases: ['', '}']
};
const LINES = new Set([
  'aligned', 'align', 'align*', 'alignat', 'alignat*', 'alignedat', 'split', 'eqnarray', 'eqnarray*', 'gathered',
  'gather', 'gather*', 'multline', 'multline*', 'equation', 'equation*'
]);

// ---------- other alphabets: where each begins in Unicode (capitals, small letters, digits), and the letters that live elsewhere
const ALPHABET = {
  mathbf: [0x1D400, 0x1D41A, 0x1D7CE],
  boldsymbol: [0x1D468, 0x1D482, 0x1D7CE],
  mathcal: [0x1D49C, 0x1D4B6, 0, 'Bℬ Eℰ Fℱ Hℋ Iℐ Lℒ Mℳ Rℛ eℯ gℊ oℴ'],
  mathfrak: [0x1D504, 0x1D51E, 0, 'Cℭ Hℌ Iℑ Rℜ Zℨ'],
  mathbb: [0x1D538, 0x1D552, 0x1D7D8, 'Cℂ Hℍ Nℕ Pℙ Qℚ Rℝ Zℤ'],
  mathsf: [0x1D5A0, 0x1D5BA, 0x1D7E2],
  mathtt: [0x1D670, 0x1D68A, 0x1D7F6]
};
Object.assign(ALPHABET, {
  bm: ALPHABET.boldsymbol,
  mathbfit: ALPHABET.boldsymbol,
  pmb: ALPHABET.boldsymbol,
  bold: ALPHABET.mathbf,
  mathscr: ALPHABET.mathcal,
  frak: ALPHABET.mathfrak,
  Bbb: ALPHABET.mathbb
});
function restyle(ch, face) {
  const [big, small, digit, odd = ''] = ALPHABET[face],
    c = ch.codePointAt(0),
    own = odd.split(' ').find(p => p[0] === ch);
  if (own) return own.slice(1);
  if (c >= 65 && c <= 90) return String.fromCodePoint(big + c - 65);
  if (c >= 97 && c <= 122) return String.fromCodePoint(small + c - 97);
  if (digit && c >= 48 && c <= 57) return String.fromCodePoint(digit + c - 48);
  if (big < 0x1D49C) {
    const italic = big === 0x1D468;
    if (c >= 0x391 && c <= 0x3A9) return String.fromCodePoint((italic ? 0x1D71C : 0x1D6A8) + c - 0x391);
    if (c >= 0x3B1 && c <= 0x3C9) return String.fromCodePoint((italic ? 0x1D736 : 0x1D6C2) + c - 0x3B1);
  }
  return ch;
}

const esc = s => s.replace(/&(?!amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const mo = (s, more = '') => `<mo${more && ' ' + more}>${esc(s)}</mo>`,
  space = em => `<mspace width="${em}em"></mspace>`;
const fence = (s, side) => s ? mo(s, `stretchy="true"${side ? ` form="${side}"` : ''}`) : '';

export function maths(source, { display = false, macros = {} } = {}) {
  let tokens = split(source), at = 0, tag = '';

  function split(text) { // commands, signs, and runs of white space as one blank
    return text.replace(/(^|[^\\])%[^\n]*\n?/g, '$1')
        .match(/\\[A-Za-z]+\*?|\\[^]|\s+|[^]/gu)
        ?.map(t => /^\s/.test(t) ? ' '
          : /^\\\s/.test(t) ? '\\ '
          : /^\\(?:operatorname|hspace|vspace)\*$/.test(t) || !t.endsWith('*') || t.length === 1 || t === '\\*' ? t
          : t.slice(0, -1) + '\0')
        .flatMap(t => t.endsWith('\0') ? [t.slice(0, -1), '*'] : [t])
      || [];
  }
  const skip = () => {
      while (tokens[at] === ' ') at++;
    },
    peek = () => { skip(); return tokens[at]; },
    next = () => { skip(); return tokens[at++]; };
  const fail = why => { throw Error(why); };
  function braces() { // the raw text of {...}
    if (peek() !== '{') {
      const t = next();
      if (t === undefined) fail('something is missing at the end');
      return t;
    }
    at++;
    let depth = 1, out = '';
    while (at < tokens.length) {
      const t = tokens[at++];
      if (t === '{') depth++;
      if (t === '}' && !--depth) return out;
      out += t;
    }
    fail('a { is never closed');
  }
  function brackets() {
    if (peek() !== '[') return null;
    at++;
    let out = '';
    while (at < tokens.length) {
      const t = tokens[at++];
      if (t === ']') return out;
      out += t;
    }
    fail('a [ is never closed');
  }
  function inner(text) {
    const kept = [tokens, at];
    tokens = split(text);
    at = 0;
    const html = wrap(row(() => false));
    [tokens, at] = kept;
    return html;
  }
  const argument = () => {
    const t = peek();
    if (t === undefined) fail('something is missing at the end');
    if (/^\d$/.test(t)) { at++; return `<mn>${t}</mn>`; }
    if (t !== '{') return wrap([atom()]);
    at++;
    const r = row(t => t === '}');
    if (next() !== '}') fail('a { is never closed');
    return wrap(r);
  };
  const wrap = items => {
    const html = join(items);
    return items.length === 1 && !html.startsWith('<mspace') ? html : `<mrow>${html}</mrow>`;
  };

  // A row of atoms. TeX decides the space between two atoms by what they are, and so does this: a minus after "=" or
  // "(" belongs to its number, and a function like log keeps a thin space from a letter but not from a bracket
  function join(items) {
    let out = '', before = 'none';
    for (const [i, a] of items.entries()) {
      if (a.kind === 'space') { out += a.html; continue; }
      const lone = a.kind === 'bin' && ['none', 'bin', 'rel', 'open', 'punct', 'op'].includes(before),
        kind = lone ? 'ord' : a.kind;
      if (
        kind === 'op' && ['ord', 'close', 'op', 'inner'].includes(before)
        || before === 'op' && ['ord', 'inner'].includes(kind)
      )
        if (items[i - 1]?.kind !== 'space') out += space(.1667);
      out += lone ? a.html.replace('<mo>', '<mo form="prefix">') : a.html;
      before = kind;
    }
    return out;
  }

  function row(stop) {
    const items = [];
    let t;
    while ((t = peek()) !== undefined && !stop(t)) {
      if (t === '}') fail('a } too many');
      if (t === '&') fail('a & outside a matrix or an aligned formula');
      if (/^\\(display|text|script|scriptscript)style$/.test(t)) {
        at++;
        const s = t.slice(1, -5), rest = wrap(row(stop));
        items.push({
          kind: 'ord',
          html: `<mstyle displaystyle="${s === 'display'}" scriptlevel="${{ script: 1, scriptscript: 2 }[s] || 0}">${rest}</mstyle>`
        });
        break;
      }
      if (t === '\\color') {
        at++;
        const c = braces();
        if (peek() === '{') items.push({ kind: 'ord', html: `<mrow style="color:${esc(c)}">${argument()}</mrow>` });
        else {
          items.push({ kind: 'ord', html: `<mrow style="color:${esc(c)}">${wrap(row(stop))}</mrow>` });
          break;
        }
        continue;
      }
      if (t === '\\\\' || t === '\\newline' || t === '\\cr') { // a formula on several lines
        const lines = [join(items)];
        while (['\\\\', '\\newline', '\\cr'].includes(peek())) {
          at++;
          brackets();
          lines.push(join(row(x => stop(x) || ['\\\\', '\\newline', '\\cr'].includes(x))));
        }
        return [
          {
            kind: 'ord',
            html: `<mtable displaystyle="true">${lines.filter(Boolean).map(l => `<mtr><mtd class="l">${l}</mtd></mtr>`).join('')}</mtable>`
          }
        ];
      }
      const a = atom();
      if (a) items.push(a);
    }
    return items;
  }

  function atom() { // one thing with everything that hangs on it
    if (peek() === '^' || peek() === '_') return scripts({ kind: 'ord', html: '<mi></mi>' });
    const a = nucleus();
    return a && a.kind !== 'space' ? scripts(a) : a;
  }
  function scripts(a) {
    let sub, sup, primes = '', limits = a.limits;
    for (;;) {
      const t = peek();
      if (t === "'") {
        at++;
        primes += '′';
      } else if (t === '\\limits') { at++; limits = 'yes'; } else if (t === '\\nolimits') {
        at++;
        limits = '';
      } else if (t === '^') {
        at++;
        if (sup) fail('two exponents on one base');
        sup = argument();
      } else if (t === '_') {
        at++;
        if (sub) fail('two indices on one base');
        sub = argument();
      } else break;
    }
    if (primes) sup = sup ? `<mrow>${mo(primes)}${sup}</mrow>` : mo(primes);
    if (!sub && !sup) return a;
    const [both, low, high] = limits ? ['munderover', 'munder', 'mover'] : ['msubsup', 'msub', 'msup'],
      base = limits === 'yes' ? a.html.replace('movablelimits="true"', 'movablelimits="false"') : a.html,
      name = sub && sup ? both : sub ? low : high;
    return { kind: a.kind, html: `<${name}>${base}${sub || ''}${sup || ''}</${name}>` };
  }

  const ord = html => ({ kind: 'ord', html }), letter = ch => `<mi>${esc(ch)}</mi>`;
  function plain(t) { // a character that is no command
    if (/^\d$/.test(t)) {
      let n = t;
      while (/^[\d.]$/.test(tokens[at] || '') && !(tokens[at] === '.' && !/^\d$/.test(tokens[at + 1] || '')))
        n += tokens[at++];
      return ord(`<mn>${n}</mn>`);
    }
    if (t === '.' && /^\d$/.test(tokens[at] || '')) {
      let n = t;
      while (/^\d$/.test(tokens[at] || '')) n += tokens[at++];
      return ord(`<mn>${n}</mn>`);
    }
    if ('+-*±×÷·∘'.includes(t)) return { kind: 'bin', html: mo({ '-': '−', '*': '∗' }[t] || t) };
    if ('=<>:≤≥≠≈∈→'.includes(t)) return { kind: 'rel', html: mo(t) };
    if (OPEN.has(t)) return { kind: 'open', html: mo(t, 'stretchy="false"') };
    if (CLOSE.has(t)) return { kind: 'close', html: mo(t, 'stretchy="false"') };
    if (t === '|') return ord(mo(t, 'stretchy="false" lspace="0" rspace="0"'));
    if (t === '/') return ord(mo(t, 'lspace="0" rspace="0"'));
    if (',;'.includes(t)) return { kind: 'punct', html: mo(t, 'separator="true"') };
    if ('!?.'.includes(t)) return ord(mo(t, 'lspace="0" rspace="0"'));
    if (t === '~') return { kind: 'space', html: space(.25) };
    return ord(/\p{L}/u.test(t) ? letter(t) : `<mtext>${esc(t)}</mtext>`);
  }

  function words(text) { // \text{...}, where $...$ is a formula again
    return text.split(/((?<!\\)\$(?:\\.|[^$\\])*\$)/)
      .filter(Boolean)
      .map(p => p[0] === '$' && p.length > 1
        ? inner(p.slice(1, -1))
        : `<mtext>${esc(p.replace(/\\([^A-Za-z])/g, '$1').replace(/^ | $/g, '\u00a0'))}</mtext>`)
      .join('');
  }

  function nucleus() {
    const t = next();
    if (t === '{') {
      const r = row(x => x === '}');
      if (next() !== '}') fail('a { is never closed');
      return {
        kind: r.length === 1 && r[0].kind !== 'space' ? r[0].kind === 'op' ? 'op' : 'ord' : 'ord',
        html: wrap(r),
        limits: r.length === 1 ? r[0].limits : undefined
      };
    }
    if (t[0] !== '\\') return plain(t);
    const n = t.slice(1);

    if (Object.hasOwn(macros, n)) { // your own shorthand; #1, #2 are what follows it
      const body = macros[n],
        many = Math.max(0, ...[...body.matchAll(/#(\d)/g)].map(m => +m[1])),
        given = Array.from({ length: many }, braces);
      tokens.splice(at, 0, ...split(body.replace(/#(\d)/g, (_, i) => `{${given[i - 1]}}`)));
      return peek() === undefined ? ord('') : nucleus();
    }
    if (LETTERS[n]) return ord(letter(LETTERS[n]));
    if (Object.hasOwn(UPRIGHT, n)) return ord(`<mi mathvariant="normal">${UPRIGHT[n]}</mi>`);
    if (BINARY[n]) return { kind: 'bin', html: mo(BINARY[n]) };
    if (RELATION[n]) return { kind: 'rel', html: mo(RELATION[n]) };
    if (n === 'mid') return { kind: 'rel', html: mo('|', 'stretchy="false" lspace="0.2778em" rspace="0.2778em"') };
    if (LARGE[n]) return { kind: 'op', limits: 'large', html: mo(LARGE[n]) };
    if (INTEGRAL[n]) return { kind: 'op', html: mo(INTEGRAL[n]) };
    if (FUNCTIONS.has(n)) return { kind: 'op', html: `<mi>${n}</mi>` };
    if (Object.hasOwn(LIMITS, n))
      return { kind: 'op', limits: 'name', html: mo(LIMITS[n], 'movablelimits="true" lspace="0" rspace="0"') };
    if (n === 'operatorname' || n === 'operatorname*') {
      const name = braces().replace(/\\[,:; ]/g, ' ').replace(/\\[A-Za-z]+|[{}]/g, '');
      return n === 'operatorname'
        ? { kind: 'op', html: `<mi>${esc(name)}</mi>` }
        : { kind: 'op', limits: 'name', html: mo(name, 'movablelimits="true" lspace="0" rspace="0"') };
    }
    if (Object.hasOwn(SPACE, n)) return { kind: 'space', html: space(SPACE[n]) };
    if (Object.hasOwn(FENCE, n)) {
      const s = FENCE[n];
      return {
        kind: OPEN.has(s) || n[0] === 'l' && n.endsWith('ert') ? 'open'
          : CLOSE.has(s) || n[0] === 'r' && n.endsWith('ert') ? 'close'
          : 'ord',
        html: mo(s, 'stretchy="false" lspace="0" rspace="0"')
      };
    }

    if (n === 'frac' || n === 'cfrac') return ord(`<mfrac>${argument()}${argument()}</mfrac>`);
    if (n === 'dfrac' || n === 'tfrac')
      return ord(`<mstyle displaystyle="${n === 'dfrac'}" scriptlevel="0"><mfrac>${argument()}${argument()}</mfrac></mstyle>`);
    if (/^[dt]?binom$/.test(n))
      return ord(`<mrow>${fence('(', 'prefix')}<mfrac linethickness="0">${argument()}${argument()}</mfrac>${fence(')', 'postfix')}</mrow>`);
    if (n === 'sqrt') {
      const root = brackets(), body = argument();
      return ord(root ? `<mroot>${body}${inner(root)}</mroot>` : `<msqrt>${body}</msqrt>`);
    }
    if (Object.hasOwn(ACCENT, n)) {
      const body = argument(), wide = WIDE.has(n);
      return ord(`<mover accent="true">${body}${mo(ACCENT[n], `stretchy="${wide}"${n === 'vec' ? ' class="vec"' : ''}`)}</mover>`);
    }
    if (n === 'underline') return ord(`<munder>${argument()}${mo('_', 'stretchy="true"')}</munder>`);
    if (n === 'overbrace')
      return { kind: 'ord', limits: 'yes', html: `<mover>${argument()}${mo('⏞', 'stretchy="true"')}</mover>` };
    if (n === 'underbrace')
      return { kind: 'ord', limits: 'yes', html: `<munder>${argument()}${mo('⏟', 'stretchy="true"')}</munder>` };
    if (n === 'overset' || n === 'stackrel') {
      const top = argument(), a = atom();
      return { kind: n === 'stackrel' ? 'rel' : a.kind, html: `<mover>${a.html}${top}</mover>` };
    }
    if (n === 'underset') {
      const low = argument(), a = atom();
      return { kind: a.kind, html: `<munder>${a.html}${low}</munder>` };
    }
    if (n === 'xrightarrow' || n === 'xleftarrow') {
      const low = brackets(),
        pad = h => `<mrow>${space(.4)}${h}${space(.4)}</mrow>`,
        top = pad(argument()),
        arrow = mo(n === 'xrightarrow' ? '→' : '←', 'stretchy="true"');
      return {
        kind: 'rel',
        html: low ? `<munderover>${arrow}${pad(inner(low))}${top}</munderover>` : `<mover>${arrow}${top}</mover>`
      };
    }
    if (n === 'substack')
      return ord(`<mtable class="tight">${braces().split('\\\\').map(l => `<mtr><mtd>${inner(l)}</mtd></mtr>`).join('')}</mtable>`);

    if (Object.hasOwn(ALPHABET, n)) { // the same formula, its letters taken from another alphabet
      const html = argument().replace(/<mi( mathvariant="normal")?>(.)<\/mi>/gu, (
        _,
        upright,
        c
      ) => `<mi>${restyle(c, n)}</mi>`).replace(/<mn>([^<]*)<\/mn>/g, (
        _,
        d
      ) => `<mn>${[...d].map(c => restyle(c, n)).join('')}</mn>`);
      return ord(
        /^(boldsymbol|bm|pmb|mathbf|mathbfit|bold)$/.test(n) && /<m(o|text)[ >]/.test(html)
          ? `<mrow class="b">${html}</mrow>`
          : html
      );
    }
    if (n === 'mathrm' || n === 'rm' || n === 'mathnormal' || n === 'mathit') {
      const text = braces();
      if (n === 'mathnormal' || !/^[\p{L} ]+$/u.test(text)) return ord(inner(text));
      const one = text.replace(/ /g, '');
      return ord(
        n === 'mathit' ? `<mi class="it">${esc(one)}</mi>`
          : one.length === 1 ? `<mi mathvariant="normal">${esc(one)}</mi>`
          : `<mi>${esc(one)}</mi>`
      );
    }
    if (/^(text|textrm|textnormal|mbox|hbox|textup)$/.test(n)) return ord(`<mrow>${words(braces())}</mrow>`);
    if (n === 'textbf') return ord(`<mrow class="b">${words(braces())}</mrow>`);
    if (n === 'textit' || n === 'emph') return ord(`<mrow class="it">${words(braces())}</mrow>`);
    if (n === 'texttt') return ord(`<mrow class="tt">${words(braces())}</mrow>`);
    if (n === 'bbox') {
      const look = brackets() || '', colour = /#[\da-f]{3,8}|\b(?!px|pt|em)[a-z]{3,}\b/i.exec(look)?.[0];
      return ord(`<mrow${colour ? ` style="background:${colour}"` : ''}>${argument()}</mrow>`);
    }
    if (n === 'textcolor') { const c = braces(); return ord(`<mrow style="color:${esc(c)}">${argument()}</mrow>`); }
    if (n === 'boxed' || n === 'fbox') return ord(`<mrow class="boxed">${argument()}</mrow>`);
    if (n === 'cancel' || n === 'bcancel') return ord(`<mrow class="cancel">${argument()}</mrow>`);
    if (/^[hv]?phantom$/.test(n)) return ord(`<mphantom>${argument()}</mphantom>`);
    if (n === 'mathop') return { kind: 'op', limits: 'name', html: argument() };
    if (n === 'mathbin') return { kind: 'bin', html: argument() };
    if (n === 'mathrel') return { kind: 'rel', html: argument() };
    if (n === 'mathord' || n === 'mathinner' || n === 'mathclose' || n === 'mathopen') return ord(argument());
    if (n === 'not') {
      const a = nucleus();
      return {
        kind: 'rel',
        html: a.html.replace(/>([^<]+)</, (
          _,
          s
        ) => `>${{ '=': '≠', '∈': '∉', '⊂': '⊄', '⊆': '⊈', '≡': '≢', '∼': '≁', '≈': '≉', '∃': '∄' }[s] || s + '\u0338'}<`)
      };
    }
    if (n === 'bmod') return { kind: 'bin', html: `<mo lspace="0.2222em" rspace="0.2222em">mod</mo>` };
    if (n === 'pmod')
      return ord(`<mrow>${space(.6)}${mo('(', 'stretchy="false"')}<mi>mod</mi>${space(.25)}${argument()}${mo(')', 'stretchy="false"')}</mrow>`);
    if (n === 'mod') return ord(`<mrow>${space(.6)}<mi>mod</mi>${space(.25)}</mrow>`);
    if (/^hspace\*?$|^kern$|^mkern$|^hskip$/.test(n)) {
      const m = /(-?[\d.]+)\s*(em|ex|pt|mu|cm|mm|px)/.exec(
        n.startsWith('hspace')
          ? braces()
          : (() => {
            let s = '';
            while (/^[-\d.a-z ]$/.test(tokens[at] || '') && !/(em|ex|pt|mu|cm|mm|px)$/.test(s)) s += tokens[at++];
            return s;
          })()
      );
      return {
        kind: 'space',
        html: space(
          m ? +(m[1] * { em: 1, ex: .43, pt: .1, mu: 1 / 18, cm: 2.85, mm: .285, px: .0625 }[m[2]]).toFixed(3) : 0
        )
      };
    }

    if (n === 'left') {
      const open = delimiter(), r = row(x => x === '\\right');
      if (next() !== '\\right') fail('\\left without \\right');
      const close = delimiter();
      return { kind: 'inner', html: `<mrow>${fence(open, 'prefix')}${join(r)}${fence(close, 'postfix')}</mrow>` };
    }
    if (n === 'middle')
      return { kind: 'rel', html: mo(delimiter(), 'stretchy="true" lspace="0.2em" rspace="0.2em"') };
    const big = /^(big|Big|bigg|Bigg)([lrm]?)$/.exec(n);
    if (big)
      return {
        kind: { l: 'open', r: 'close', m: 'rel' }[big[2]] || 'ord',
        html: mo(
          delimiter(),
          `stretchy="true" symmetric="true" minsize="${BIG[big[1]]}em" maxsize="${BIG[big[1]]}em"${big[2] === 'm' ? '' : ' lspace="0" rspace="0"'}`
        )
      };
    if (n === 'begin') return environment(braces());
    if (n === 'tag') { tag = braces().replace(/^\*/, ''); return { kind: 'space', html: '' }; }
    if (n === 'label' || n === 'vspace' || n === 'vspace*') { braces(); return { kind: 'space', html: '' }; }
    if (
      ['notag', 'nonumber', 'hfill', 'allowbreak', 'nobreak', 'hline', 'strut', 'mathstrut', 'bf', 'relax'].includes(
        n
      )
    )
      return { kind: 'space', html: '' };
    fail(`I do not know ${t}`);
  }
  function delimiter() {
    const t = next();
    if (t === undefined) fail('a bracket is missing');
    if (t === '.') return '';
    if (t === '<') return '⟨';
    if (t === '>') return '⟩';
    if (t[0] !== '\\') return t;
    const n = t.slice(1);
    return FENCE[n] || fail(`${t} is no bracket`);
  }

  function environment(name) {
    const base = name.replace('*', '');
    if (!MATRIX[base] && !LINES.has(name)) fail(`I do not know the environment ${name}`);
    let spec = '';
    if (name === 'array') {
      brackets();
      spec = braces();
    } else if (/alignat|alignedat/.test(name)) braces(); else if (MATRIX[base]) brackets();
    const rows = [[]], rules = new Set(), stop = t => t === '&' || t === '\\\\' || t === '\\end' || t === '\\cr';
    for (;;) {
      while (peek() === '\\hline') { at++; rules.add(rows.length - 1); }
      const cell = join(row(stop)), t = next();
      rows.at(-1).push(cell);
      if (t === '&') continue;
      if (t === '\\\\' || t === '\\cr') {
        brackets();
        rows.push([]);
        continue;
      }
      if (t === '\\end') {
        const end = braces();
        if (end !== name) fail(`\\begin{${name}} ends with \\end{${end}}`);
        break;
      }
      fail(`\\begin{${name}} is never closed`);
    }
    if (rows.length > 1 && rows.at(-1).every(c => !c)) rows.pop();
    const columns = spec.replace(/[^lcr]/g, ''), bars = new Set();
    {
      let c = 0;
      for (const s of spec) if (s === '|') bars.add(c); else if ('lcr'.includes(s)) c++;
    }
    const pairs = /^(align|split|eqnarray)/.test(name),
      left = /cases/.test(name),
      side = c => pairs ? (name.startsWith('eqnarray') ? 'rcl'[c % 3] : 'rl'[c % 2]) : left ? 'l' : columns[c] || 'c';
    const body = rows.map((r, y) => `<mtr${rules.has(y) ? ' class="line"' : ''}>${r.map((c, x) => {
      const k = [side(x) === 'c' ? '' : side(x), pairs && x && x % 2 === 0 ? 'gap' : '', bars.has(x) ? 'bar' : ''].filter(Boolean).join(' ');
      return `<mtd${k && ` class="${k}"`}>${c}</mtd>`;
    }).join('')}</mtr>`).join('');
    const table = `<mtable${pairs || LINES.has(name)
      ? ' displaystyle="true"'
      : name === 'dcases' ? ' displaystyle="true"' : ''}${pairs ? ' class="pairs"' : left ? ' class="cases"' : name === 'smallmatrix' ? ' class="tight"' : rules.has(rows.length) ? ' class="closed"' : ''}>${body}</mtable>`;
    const [a, b] = MATRIX[base] || ['', ''];
    return {
      kind: 'inner',
      html: a || b ? `<mrow>${fence(a, 'prefix')}${table}${fence(b, 'postfix')}</mrow>` : table
    };
  }

  const items = row(() => false);
  return { html: `<math${display ? ' display="block"' : ''}><mrow>${join(items)}</mrow></math>`, tag };
}
