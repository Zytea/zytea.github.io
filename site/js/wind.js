/* The wind in her hair. Everything on this site is made of paper; she is not.

   A picture with data-wind="home" gets a canvas in its place that draws it again and again, bent a little along the
   strands which content/figures.mjs describes. The wind begins from nothing, so nobody sees the change, and scrolling
   makes it stronger. Without WebGL, and for whoever wants less motion, the picture stays as it is. */
import { $, $$, clamp, make, mix } from './draw.js';

const VERTEX = `#version 300 es
  uniform float high;
  out vec2 at;
  void main() {
    at = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    gl_Position = vec4(at.x * 2. - 1., 1. - at.y * 2., 0, 1);
    at.y *= high;
  }
`;
const FRAGMENT = `#version 300 es
  precision highp float;
  uniform sampler2D picture, wind;
  uniform float high, time, gust, much;
  in vec2 at;
  out vec4 colour;
  void main() {
    // r: how freely this place moves, g: how far down its strand it is, ba: which way the strand runs
    vec2 p = at;
    vec4 m = texture(wind, vec2(p.x, p.y / high));
    vec2 d = m.ba * 2. - 1.;
    float n = length(d);
    d = n > .05 ? d / n : vec2(1, 0);
    vec2 aside = vec2(-d.y, d.x);
    float free = m.r * much, along = m.g * 8.5, wave = dot(p, aside) * 11.;
    p += aside * free * ((.0068 + gust * .012) * sin(along - time * 1.5 + wave)
      + (.0026 + gust * .005) * sin(along * 2.4 - time * 2.6 + wave * 2.3 + 1.3)) - d * free * free * gust * .03;
    vec2 uv = vec2(p.x, p.y / high);
    colour = uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1. ? vec4(0) : texture(picture, uv, -.6);
  }
`;
const numbers = text => text.trim().split(/[\s,]+/).map(Number);

// the strands as a small map. Each one is a line "how freely at the root, how freely at the tip, then points x,y"
function mapOf(strands, high) {
  const wide = 96, tall = Math.round(wide * high), out = new Uint8Array(wide * tall * 4), marks = [];
  for (const text of strands.trim().split('\n')) {
    const [root, tip, ...q] = numbers(text), P = [];
    for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]);
    const legs = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])), whole = legs.reduce((a, b) => a + b, 0) || 1;
    let gone = 0;
    legs.forEach((leg, i) => {
      const n = Math.max(1, Math.round(leg / .022)), dx = (P[i + 1][0] - P[i][0]) / (leg || 1), dy = (P[i + 1][1] - P[i][1]) / (leg || 1);
      for (let j = 0; j < n; j++) {
        const t = (j + .5) / n, s = (gone + leg * t) / whole;
        marks.push([mix(P[i][0], P[i + 1][0], t), mix(P[i][1], P[i + 1][1], t), mix(root, tip, s ** 1.35), s, dx, dy, tip ? 1 : .001]);
      }
      gone += leg;
    });
  }
  for (let y = 0, k = 0; y < tall; y++)
    for (let x = 0; x < wide; x++, k += 4) {
      const X = (x + .5) / wide, Y = (y + .5) / wide;
      let sum = 0, free = 0, run = 1e-9, s = 0, dx = 0, dy = 0;
      for (const m of marks) {
        const a = X - m[0], b = Y - m[1], w = 1 / (a * a + b * b + 3e-4) ** 2, r = w * m[6];
        sum += w; free += w * m[2];
        run += r; s += r * m[3]; dx += r * m[4]; dy += r * m[5];
      }
      out[k] = free / sum * 255;
      out[k + 1] = s / run * 255;
      out[k + 2] = (dx / run * .5 + .5) * 255;
      out[k + 3] = (dy / run * .5 + .5) * 255;
    }
  return { wide, tall, out };
}

// how hard it blows: scrolling fast is a gust, and it dies down again
let gust = 0, was = 0, on = false;
addEventListener('scroll', () => {
  const by = Math.abs(scrollY - was);
  was = scrollY;
  if (by < innerHeight) gust = Math.min(1, gust + by / 2600);
}, { passive: true });
const all = [];
let last = 0;
function run(now) {
  const dt = clamp((now - last) / 1000, .001, .05);
  last = now;
  gust *= Math.exp(-dt * 1.6);
  let any = false;
  for (const p of all) if (p.seen && p.draw(dt)) any = true;
  if (any && !document.hidden) requestAnimationFrame(run); else on = false;
}
function start() {
  if (on) return;
  on = true;
  last = performance.now();
  requestAnimationFrame(run);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });

// how many pixels the file that the browser has chosen is wide. Only its entry in srcset says so: naturalWidth is already divided by the density of the screen
const across = img => parseInt(img.srcset.split(',').map(s => s.trim().split(/\s+/)).find(([src]) => new URL(src, document.baseURI).href === img.currentSrc)?.[1]) || img.naturalWidth;

function blow(img, strands) {
  const high = img.height / img.width || img.naturalHeight / img.naturalWidth, canvas = make('canvas', `${img.className} is-wind`);
  let big = across(img);
  // the canvas is as sharp as the file and the screen allow
  const fit = () => {
    const w = Math.min(big, Math.round(img.offsetWidth * Math.min(2, devicePixelRatio || 1))), h = Math.round(w * high);
    if (canvas.width === w && canvas.height === h) return false;
    canvas.width = w;
    canvas.height = h;
    return true;
  };
  fit();
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = img.style.cssText;
  canvas.style.pointerEvents = 'none';
  canvas.style.animation = 'none';
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, failIfMajorPerformanceCaveat: true });
  if (!gl) return;
  const program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return void console.warn('No wind:', gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindVertexArray(gl.createVertexArray());
  const at = Object.fromEntries(['high', 'time', 'gust', 'much', 'picture', 'wind'].map(n => [n, gl.getUniformLocation(program, n)]));
  gl.uniform1f(at.high, high);
  gl.uniform1i(at.wind, 1);
  const sheet = unit => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR']])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
  };
  const map = mapOf(strands, high);
  sheet(1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, map.wide, map.tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, map.out);
  sheet(0);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  let shown = '', asked = '', lost = false;
  // the picture is unpacked beside the work of the page, so that scrolling does not wait for it
  async function hang(src) {
    asked = src;
    const picture = await createImageBitmap(await (await fetch(src)).blob(), { premultiplyAlpha: 'premultiply' });
    if (src === asked && !lost) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      gl.generateMipmap(gl.TEXTURE_2D);
      shown = src;
    }
    picture.close();
  }
  // the canvas lies exactly on the picture, also where that stands among the text
  const place = () => {
    const now = [img.offsetLeft, img.offsetTop, img.offsetWidth, img.offsetHeight].map(v => v + 'px').join(' ');
    if (now === place.was) return;
    place.was = now;
    const [left, top, width, height] = now.split(' ');
    Object.assign(canvas.style, { position: 'absolute', margin: 0, right: 'auto', bottom: 'auto', left, top, width, height });
  };
  const p = {
    seen: false, time: 0, much: 0,
    // the picture comes in two sizes, and the canvas follows the one that the browser has chosen
    ready() {
      if (!img.complete || !img.naturalWidth) return false;
      if (asked !== img.currentSrc) { big = across(img); hang(img.currentSrc).catch(e => console.warn('No wind:', e)); }
      if (!shown) return false;
      if (fit()) gl.viewport(0, 0, canvas.width, canvas.height);
      place();
      return canvas.width > 0;
    },
    draw(dt) {
      if (lost || !p.ready()) return !lost;
      p.time += dt;
      p.much = Math.min(1, p.much + dt / 2.4);
      gl.uniform1f(at.time, p.time);
      gl.uniform1f(at.gust, gust);
      gl.uniform1f(at.much, p.much * p.much * (3 - 2 * p.much));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // the picture itself is still there, for whoever listens to the page
      if (!canvas.isConnected) { img.after(canvas); img.style.opacity = 0; }
      return true;
    }
  };
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.remove(); img.style.opacity = ''; });
  all.push(p);
  new IntersectionObserver(list => {
    p.seen = list.at(-1).isIntersecting;
    if (p.seen) start(); else p.much = p.time = 0;
  }, { rootMargin: '60px' }).observe(img);
}

/* To make such a canvas takes a tenth of a second. So they are made one at a time, the nearest first, and only while nobody scrolls. Until then the
   picture itself stands there, and nobody sees a difference */
const queue = [];
let rest = 0;
function next() {
  clearTimeout(rest);
  if (!queue.length) return;
  rest = setTimeout(() => {
    const off = ({ img }) => { const b = img.getBoundingClientRect(); return Math.abs(b.top + b.bottom - innerHeight); };
    const one = queue.reduce((a, b) => off(b) < off(a) ? b : a);
    queue.splice(queue.indexOf(one), 1);
    blow(one.img, one.strands);
    next();
  }, 180);
}
addEventListener('scroll', () => { if (queue.length) next(); }, { passive: true });

export function wind() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const strands = JSON.parse($('#strands').textContent);
  for (const img of $$('[data-wind]')) {
    if (!img.getClientRects().length) continue;                      // not in a window of this size
    const go = () => { queue.push({ img, strands: strands[img.dataset.wind] }); next(); };
    // not before she has been laid down
    const soon = () => Promise.all(img.getAnimations().map(a => a.finished)).then(go, go);
    if (img.complete) soon(); else img.addEventListener('load', soon, { once: true });
  }
}
