/* The alphabet of the titles. It comes from the signature: one line of even weight, level runs and one slope, 3
   across to 4 down. Every letter is a few bent lines, 4 units high. How far two letters stand apart is worked out
   from their shapes, so any word can be written.

     lettering('SCIENCE FICTION', 60)    -> { lines, w, h }     the points of every line, in units; 60: start a new
                                         row before a row gets wider than that
   type.js makes solid letters of these lines. The browser and the build both use it. */
const LETTERS = {
  A: [[[0, 4], [3, 0], [6, 4]], [[2.5, 2], [4, 4]]],
  a: [[[0, 4], [3, 0], [6, 4]], [[2.15, 2.95], [3.85, 2.95]]],             // within a word of a longer title, where the A of the signature reads like an N
  B: [[[1.5, 2], [7, 2], [5.5, 4], [0, 4], [3, 0], [8.5, 0], [7, 2]]],
  C: [[[9, 0], [3, 0], [0, 4], [6, 4]]],
  D: [[[0, 4], [3, 0], [7, 0], [8.5, 2], [7, 4], [0, 4]]],
  E: [[[9, 0], [3, 0], [0, 4], [6.5, 4]], [[1.5, 2], [4.6, 2]]],
  F: [[[9, 0], [3, 0], [0, 4]], [[1.5, 2], [6, 2]]],
  G: [[[9, 0], [3, 0], [0, 4], [6, 4], [7.5, 2], [4.6, 2]]],
  H: [[[0, 4], [3, 0]], [[6, 4], [9, 0]], [[1.5, 2], [7.5, 2]]],
  I: [[[0, 4], [3, 0]]],
  J: [[[8, 0], [5, 4], [0, 4], [.9, 2.8]]],
  K: [[[0, 4], [3, 0]], [[7.5, 0], [5.25, 2], [6.75, 4]], [[1.5, 2], [5.25, 2]]],
  L: [[[3, 0], [0, 4], [6, 4]]],
  M: [[[0, 4], [3, 0], [4.5, 2], [6, 0], [9, 4]]],
  N: [[[0, 4], [3, 0], [6, 4], [9, 0]]],
  O: [[[1.2, 4], [6, 4], [9, 0], [3, 0], [0, 4]]],
  P: [[[0, 4], [3, 0], [9, 0], [7.5, 2], [1.5, 2]]],
  Q: [[[1.2, 4], [6, 4], [9, 0], [3, 0], [0, 4]], [[4.6, 2.8], [6.5, 5.3]]],
  R: [[[0, 4], [3, 0], [9, 0], [7.5, 2], [1.5, 2]], [[4.5, 2], [6, 4]]],
  S: [[[9, 0], [3, 0], [1.5, 2], [7.5, 2], [6, 4], [0, 4]]],
  T: [[[0, 0], [7.4, 0]], [[3.6, 0], [.6, 4]]],
  U: [[[3, 0], [0, 4], [6, 4], [9, 0]]],
  V: [[[0, 0], [3, 4], [6, 0]]],
  W: [[[0, 0], [3, 4], [4.5, 2], [6, 4], [9, 0]]],
  X: [[[0, 0], [1.5, 2], [0, 4]], [[6.4, 0], [4.9, 2], [6.4, 4]], [[1.5, 2], [4.9, 2]]],
  Y: [[[.6, 0], [3.27, 2], [4.77, 0]], [[3.27, 2], [3.27, 4]]],
  Z: [[[2, 0], [9, 0], [0, 4], [6.5, 4]]],
  0: [[[0, 4], [3, 0], [8, 0], [5, 4], [0, 4]]],
  1: [[[1, 0], [3.6, 0], [.6, 4]]],
  2: [[[3, 0], [8, 0], [6.5, 2], [1.5, 2], [0, 4], [5, 4]]],
  3: [[[3, 0], [8, 0], [5, 4], [0, 4]], [[2.9, 2], [6.5, 2]]],
  4: [[[3, 0], [1.5, 2], [6.5, 2]], [[8, 0], [5, 4]]],
  5: [[[8, 0], [3, 0], [1.5, 2], [6.5, 2], [5, 4], [0, 4]]],
  6: [[[8, 0], [3, 0], [0, 4], [5, 4], [6.5, 2], [1.5, 2]]],
  7: [[[2.4, 0], [8, 0], [5, 4]]],
  8: [[[1.5, 2], [6.5, 2], [5, 4], [0, 4], [3, 0], [8, 0], [6.5, 2]]],
  9: [[[6.5, 2], [1.5, 2], [3, 0], [8, 0], [5, 4], [0, 4]]],
  '+': [[[0, 2], [4, 2]], [[2.9, .8], [1.1, 3.2]]],
  '-': [[[0, 2], [3, 2]]],
  '.': [[[0, 4], [.5, 3.4]]],
  ':': [[[.9, .9], [.4, 1.55]], [[-.4, 2.6], [-.9, 3.25]]],
  '/': [[[0, 4], [3, 0]]],
  '\'': [[[0, 1], [.7, 0]]]
};
// where the shapes are compared; how far letters stand apart on average, and at least
const ROWS = 17, APART = 1.95, LEAST = .95,
  // under the bar of a T these two would leave a hole. So they join it, like the Y in the name
  JOINED = new Set(['TY', 'TW', 'YT']);

export const strokes = ch => LETTERS[ch];

// how far a letter reaches to the left and to the right at each of a few heights
const edges = new Map();
function edgesOf(ch) {
  let e = edges.get(ch);
  if (e) return e;
  const left = Array(ROWS).fill(Infinity), right = Array(ROWS).fill(-Infinity);
  for (const L of LETTERS[ch])
    for (let i = 1; i < L.length; i++)
      for (let j = 0; j <= 24; j++) {
        const t = j / 24,
          x = L[i - 1][0] + (L[i][0] - L[i - 1][0]) * t,
          y = L[i - 1][1] + (L[i][1] - L[i - 1][1]) * t;
        for (let r = 0; r < ROWS; r++)
          if (Math.abs(y - r / (ROWS - 1) * 4) < .62) {
            left[r] = Math.min(left[r], x);
            right[r] = Math.max(right[r], x);
          }
      }
  edges.set(ch, e = { left, right, from: Math.min(...left), to: Math.max(...right) });
  return e;
}
function apart(a, b) { // how far b must start from the start of a
  const A = edgesOf(a),
    B = edgesOf(b),
    free = A.right.map((x, r) => B.left[r] - x),
    at = s => {
      let sum = 0, least = Infinity;
      for (const f of free) {
        const d = f + s;
        sum += Math.min(Number.isFinite(d) ? d : 4, 4);
        least = Math.min(least, d);
      }
      return [sum / ROWS, least];
    };
  const most = JOINED.has(a + b) ? 0 : LEAST;
  let lo = 0, hi = 16;
  for (let i = 0; i < 24; i++) {
    const s = (lo + hi) / 2, [mean, least] = at(s);
    if (mean >= APART && least >= most) hi = s; else lo = s;
  }
  return hi;
}

const plain = text => text.toUpperCase()
  .replace(/&/g, '+')
  .replace(/[’‘]/g, "'")
  .replace(/[–—]/g, '-')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '');
// can all of it be written in this alphabet? A name in Han cannot; it is set in type instead
export const writable = text => /[A-Z0-9]/.test(plain(text)) && !/[^A-Z0-9+\-.:/' ]/.test(plain(text));

// a new row begins at a space, and also at a \u200b, which cannot be seen: in a long name there is one behind every hyphen, and between the
// letters and the number of a course
const NEAR = 2.2;
export function lettering(text, most = Infinity, gap = 0) {
  const parts = plain(text).replace(/[^A-Z0-9+\-.:/' \u200b]/g, '').split(/(?=\u200b)|[^\S\u200b]+/).filter(Boolean), words = parts.map(part => {
    const lines = [], near = part[0] === '\u200b', word = near ? part.slice(1) : part, all = parts.length > 1 ? word.replace(/\BA/g, 'a') : word;
    let x = -edgesOf(all[0]).from, w = 0, before = '';
    for (const ch of all) {
      if (before) x += apart(before, ch) + (JOINED.has(before + ch) ? 0 : gap.call ? gap(before.toUpperCase(), ch.toUpperCase()) : gap);
      lines.push(...LETTERS[ch].map(L => L.map(([a, b]) => [a + x, b])));
      w = Math.max(w, x + edgesOf(ch).to);
      before = ch;
    }
    return { lines, w, near, first: all[0], last: before, at: x };
  });
  const lines = [];
  let x = 0, y = 0, w = 0;
  for (const [i, word] of words.entries()) {
    // behind a space a word begins 4 after the farthest point of the last one. Without one it follows like a letter, only NEAR later
    const was = words[i - 1], space = !i ? 0 : word.near ? was.at - was.w + apart(was.last, word.first) + edgesOf(word.first).from + NEAR : 4;
    if (i && x + space + word.w > most) { x = 0; y += 7; } else x += space;
    lines.push(...word.lines.map(L => L.map(([a, b]) => [a + x, b + y])));
    x += word.w;
    w = Math.max(w, x);
  }
  return { lines, w, h: words.length ? y + 4 : 0 };
}
