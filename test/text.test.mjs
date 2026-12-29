// Markdown, formulas and code: what goes in, what must come out
import assert from 'node:assert/strict';
import test from 'node:test';
import { highlight } from '../tools/code.mjs';
import { markdown } from '../tools/markdown.mjs';
import { maths } from '../tools/maths.mjs';

const html = (text, more) => markdown(text, { warn: w => assert.fail(w), ...more }).html,
  has = (text, ...parts) => {
    const out = html(text);
    for (const p of parts)
      assert.ok(
        p instanceof RegExp ? p.test(out) : out.includes(p),
        `${JSON.stringify(text)}\n  gives ${out}\n  without ${p}`
      );
  };

test('paragraphs, emphasis, links', () => {
  has(
    'One *two* **three** ~~four~~ ==five== `six`',
    '<em>two</em>',
    '<strong>three</strong>',
    '<del>four</del>',
    '<mark>five</mark>',
    '<code>six</code>'
  );
  has(
    '[here](https://a.b/c "t") and https://d.e/f.',
    'href="https://a.b/c"',
    'href="https://d.e/f"',
    /d\.e\/f<\/a>\./
  );
  has('中文和**强调。**也没有问题', '<strong>强调。</strong>也');
  has('a_b_c and \\*no\\*', 'a_b_c', '*no*');
  has('2 < 3 & 4', '2 &lt; 3 &amp; 4');
});
test('blocks', () => {
  has('# One\n\n## Two words', /<h2 id="one"/, /<h3 id="two-words"/);
  has('## One', /<h2 id="one"/);
  has('- a\n- b\n  1. c', /<ul>\s*<li>/, '<ol>');
  has('- [x] done\n- [ ] not', 'checked', 'class="task"');
  has('| a | b |\n|:--|--:|\n| 1 | $x|y$ |', '<table>', '<math');
  has('> [!NOTE]\n> Text', 'class="box note"', 'Note');
  has('> [!TIP] Own title\n> Text', 'Own title');
  has('Text[^1]\n\n[^1]: The note', 'class="fn"', 'class="footnotes"', 'The note');
  has('Text[^1]\n\n[^1]: See also[^2]\n\n[^2]: The other', '<li id="fn-1">', '<li id="fn-2">', 'The other');
  has('| tea | tax |\n|--|--|\n| $5 | $1 |', '<td>$5</td><td>$1</td>');
  has('It is "fine", said "he": 5" wide', 'It is “fine”, said “he”: 5” wide');
  has('他说"你好"，然后走了。她答:"再见"。', '他说“你好”，然后走了。她答:“再见”。');
  has('<b>"now"</b> and *"then"*', '<b>“now”</b>', '<em>“then”</em>');
  has('He said "**yes**" to *John*\'s dog', '“<strong>yes</strong>”', '<em>John</em>’s');
  has('![What](a.png "Caption")', '<figure>', 'alt="What"', '<figcaption>Caption</figcaption>');
  has('---', '<hr');
  has('```js title="a.js"\nlet a = 1;\n```', 'class="code"', 'a.js');
  assert.equal(
    new Set(markdown('## Same\n\n## Same').headings.map(h => h.id)).size,
    2,
    'two headings with one name need two addresses'
  );
});
test('formulas', () => {
  for (const tex of [
    'e^{i\\pi} + 1 = 0',
    '\\frac83',
    '\\sqrt[3]{x}',
    '\\sum_{i=1}^n x_i',
    '\\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}',
    '\\begin{cases} 1 & x > 0 \\\\ 0 & \\text{else} \\end{cases}',
    '\\left( \\frac{a}{b} \\right]',
    '\\mathbb{E}[X]',
    '\\operatorname*{arg\\,max}_\\theta',
    '\\text{reach \\$10}',
    '\\hat{\\beta} \\in \\mathbb{R}^{p}',
    '\\underbrace{a+b}_{c}',
    '\\lim_{n \\to \\infty}',
    '\\boldsymbol{\\mu}'
  ])
    for (const display of [true, false]) {
      const out = maths(tex, { display }).html;
      assert.match(out, /^<math[^]*<\/math>$/, tex);
      for (const t of ['mrow', 'mi', 'mo', 'mtable', 'mtr', 'mtd', 'msub', 'msup', 'mfrac'])
        assert.equal(
          out.match(new RegExp(`<${t}[ >]`, 'g'))?.length,
          out.match(new RegExp(`</${t}>`, 'g'))?.length,
          `${t} in ${tex}`
        );
    }
  assert.equal(maths('x \\tag{7}', { display: true }).tag, '7');
  assert.match(maths('\\E X', { macros: { E: '\\mathbb{E}' } }).html, /𝔼/);
  assert.throws(() => maths('\\nosuchthing x', {}));
  let said = 0;
  assert.match(markdown('$\\nosuchthing$', { warn: () => said++ }).html, /class="wrong"/);
  assert.equal(said, 1, 'a formula it cannot read is reported and shown as it is');
});
test('code', () => {
  const out = highlight('def f(x):  # note\n    return "a" + 1', 'python');
  for (const p of ['class="k"', 'class="c"', 'class="s"', 'class="n"']) assert.ok(out.includes(p), p);
  assert.equal(highlight('<b>&', 'none'), '&lt;b&gt;&amp;');
});
