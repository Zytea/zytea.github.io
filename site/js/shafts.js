/* Light that falls through letters. A star stands above them, and behind every stroke a shaft of its light goes on: sharp where it leaves the letter,
   softer the farther it comes, for the star is a small disc and not a point. It is drawn once, and again when the window has changed.

     shafts(canvas, star, titles)      star: an element that stands where the star is; titles: the letters (.title), the weakest first
   The outline of every line of a letter goes along one side of it and back along the other (solid() in type.js), so its strokes are found in there */
const SOFT = 13, POINTS = 14, PER_POINT = 3 / 255;                               // the radius of the star in pixels, how many of its points shine, and how brightly
const strokes = svg => [...svg.querySelector('path').getAttribute('d').matchAll(/M([^Z]+)Z/g)].flatMap(([, d]) => {
  const v = d.match(/-?[\d.]+/g).map(Number), P = Array.from({ length: v.length / 2 }, (_, i) => [v[2 * i], v[2 * i + 1]]), n = P.length;
  return Array.from({ length: n / 2 - 1 }, (_, i) => [P[i], P[i + 1], P[n - 2 - i], P[n - 1 - i]]);
});

function draw(canvas, star, titles) {
  const box = canvas.getBoundingClientRect(), s = star.getBoundingClientRect(), w = canvas.width = Math.round(box.width / 2), h = canvas.height = Math.round(box.height / 2), c = canvas.getContext('2d');
  if (!w || !h) return;
  c.setTransform(.5, 0, 0, .5, 0, 0);
  c.globalCompositeOperation = 'lighter';
  const X = s.left - box.left, Y = s.top - box.top;
  titles.forEach((svg, k) => {
    const b = svg.getBoundingClientRect(), v = svg.viewBox.baseVal, one = b.width / v.width, corners = strokes(svg).map(S => S.map(([x, y]) => [b.left - box.left + (x - v.x) * one, b.top - box.top + (y - v.y) * one]));
    c.fillStyle = `rgb(255 255 255 / ${PER_POINT * (k + 1.2)})`;
    for (let i = 0; i < POINTS; i++) {
      const r = SOFT * Math.sqrt((i + .5) / POINTS), a = i * 2.4, x = X + r * Math.cos(a), y = Y + r * Math.sin(a);
      for (const S of corners) {
        // of the four corners of a stroke the two between which it hides the most of the sky, seen from the star
        let p = S[0], q = S[0];
        for (const e of S) {
          if ((e[0] - x) * (p[1] - y) - (e[1] - y) * (p[0] - x) > 0) p = e;
          if ((e[0] - x) * (q[1] - y) - (e[1] - y) * (q[0] - x) < 0) q = e;
        }
        const far = (box.height + 60 - y) / (Math.min(p[1], q[1]) - y), on = e => [x + (e[0] - x) * far, y + (e[1] - y) * far];
        c.beginPath();
        for (const [i, e] of [p, q, on(q), on(p)].entries()) i ? c.lineTo(...e) : c.moveTo(...e);
        c.fill();
      }
    }
  });
  // weaker on the way down, and the farther from the star the cooler
  const down = c.createLinearGradient(0, 0, 0, box.height), out = c.createRadialGradient(X, Y, 260, X, Y, 1500);
  for (const [at, k] of [[0, 1], [.1, .92], [.22, .6], [.38, .32], [.56, .14], [.78, .04], [1, 0]]) down.addColorStop(at, `rgb(0 0 0 / ${k})`);
  for (const [at, colour] of [[0, '#fffdf6'], [.35, '#dbe6f6'], [1, '#9db1cd']]) out.addColorStop(at, colour);
  for (const [how, fill] of [['destination-in', down], ['source-in', out]]) { c.globalCompositeOperation = how; c.fillStyle = fill; c.fillRect(0, 0, box.width, box.height); }
}
export function shafts(canvas, star, titles) {
  let due = 0;
  const see = new ResizeObserver(() => { due ||= requestAnimationFrame(() => { due = 0; draw(canvas, star, titles); }); });
  for (const e of [canvas, ...titles]) see.observe(e);
}
