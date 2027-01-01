/* The sky over her world. A shell lies high above it and bends the light of the stars. This draws the painting that .view shows, with its
   sky seen through that shell, and a hole in the shell that opens. Without WebGL the painting simply stands there as it is.

     const sky = shell(canvas, img);  sky.draw(seconds, open, { core, words })

     open: how large the hole is, core: its middle, in widths of the painting. words: a box in the window, [x, y, w, h], where the sky
     keeps quiet, because somebody reads there */
import { density } from './draw.js';

const VERTEX = `#version 300 es
  uniform vec2 size;
  out vec2 at;
  void main() {
    vec2 p = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    at = p * size;
    gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1);
  }
`;
const FRAGMENT = `#version 300 es
  precision highp float;
  uniform sampler2D painting;
  uniform vec4 lies;                                    // where the painting lies: left, top, width, height
  uniform vec2 hole;                                    // its middle, in widths of the painting
  uniform vec4 words;                                   // where words stand: left, top, width, height
  uniform float time, open;
  in vec2 at;
  out vec4 colour;
  float dice(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float soft(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(dice(i), dice(i + vec2(1, 0)), f.x), mix(dice(i + vec2(0, 1)), dice(i + vec2(1, 1)), f.x), f.y);
  }
  float folds(vec2 p) { return soft(p) * .56 + soft(p * 2.1 + 7.3) * .29 + soft(p * 4.3 + 2.9) * .15; }
  // stars, one in some of the fields of a net, each with its own colour and its own time
  vec3 sown(vec2 p, float net, float few, float size) {
    vec2 g = p * net, i = floor(g), f = fract(g) - .5;
    float a = dice(i + 1.7), b = dice(i + 9.1), d = length(f - (vec2(a, b) - .5) * .7);
    float on = step(few, dice(i + 4.4)), blink = .72 + .28 * sin(time * (.6 + a * 1.8) + b * 40.);
    vec3 ink = mix(mix(vec3(.78, .86, 1.), vec3(1.), smoothstep(0., .5, b)), vec3(1., .86, .66), smoothstep(.72, .9, b));
    return ink * on * blink * (exp(-d * d * net * net * 3e5 * size) + .16 * exp(-d * net * 260. * size)) ;
  }
  // the Milky Way: light on both sides of a dark lane, and a few red clouds in it
  vec3 river(vec2 p) {
    vec2 q = p - hole, m = vec2(q.x * .643 - q.y * .766, q.x * .766 + q.y * .643);   // it rises where her breath rises
    m += (vec2(folds(m * 15. + 2.3), folds(m * 15. + 8.1)) - .5) * vec2(.05, .035);
    m.y += (folds(m * vec2(5., 5.) + 1.7) - .5) * .06;
    float band = exp(-m.y * m.y * 150.), core = exp(-m.y * m.y * 900.), fine = folds(m * vec2(58., 83.) + 1.3), cloud = folds(m * vec2(11., 19.) + 3.1) * .7 + fine * .3,
      lane = smoothstep(.43, .62, folds(m * vec2(13., 34.) + 11.4) * .72 + fine * .28) * exp(-(m.y - .008) * (m.y - .008) * 1500.),
      red = smoothstep(.54, .78, soft(m * vec2(26., 30.) + 5.2) * .66 + fine * .34) * band;
    vec3 light = mix(vec3(.44, .53, .72), vec3(1., .88, .74), core * (.35 + cloud)) * band * (.12 + cloud * cloud * 1.75);
    return light * (1. - lane * .82) + red * vec3(.86, .4, .34) * .34;
  }
  void main() {
    vec2 p = (at - lies.xy) / lies.z;
    float high = lies.w / lies.z, heaven = 1. - smoothstep(.62, .7, p.y / high);
    // the hole has a torn edge
    vec2 q = p - hole;
    float r = length(q), a = atan(q.y, q.x);
    vec2 round = vec2(cos(a), sin(a));
    float torn = (folds(round * 2.6 + time * .06) - .5) * .05 + (soft(round * 13. - time * .1) - .5) * .012,
      off = r - open - torn * smoothstep(0., .12, open), inside = 1. - smoothstep(-.006, .006, off);
    float bent = heaven * (1. - inside);
    // uneven glass, which moves slowly
    vec2 flow = vec2(folds(p * vec2(7., 13.) + vec2(time * .035, 0.)), folds(p * vec2(7., 13.) + vec2(3.1, 8.7 - time * .045))) - .5;
    vec2 uv = p + flow * vec2(.09, .06) * bent;
    vec3 c = texture(painting, vec2(uv.x, clamp(uv.y / high, .001, .999))).rgb;
    // the night of this site: slate, and white where it is bright
    float l = dot(c, vec3(.3, .55, .15));
    vec3 night = mix(vec3(.075, .095, .14), vec3(.5, .57, .69), smoothstep(.02, .42, l));
    night = mix(night, vec3(1.), smoothstep(.4, .95, l));
    c = mix(c * vec3(1.08, 1.1, 1.16), night, .62) * mix(1., 1.16, heaven);
    // behind the shell the sky is full
    if (heaven * inside * open > 0.) {
      vec3 full = river(p) * .95 + sown(p, 46., .7, .5) * 1.1 + sown(p + 3.3, 92., .62, .8) * .7 + sown(p * mat2(.8, .6, -.6, .8), 21., .74, .3) * 1.25;
      c += full * heaven * inside * (1. - .72 * smoothstep(.12, .5, l)) * smoothstep(0., .1, open);
    }
    // what the shell adds: a dull light in folds, and bright veins where it gathers
    float fold = folds(p * vec2(3.2, 6.5) + vec2(-time * .02, time * .016)), vein = pow(1. - abs(folds(p * vec2(5., 11.) + flow * .8 + vec2(time * .03, 0.)) * 2. - 1.), 9.);
    vec3 glass = mix(vec3(.15, .21, .26), vec3(.25, .22, .3), smoothstep(.32, .66, fold));
    c = mix(c, c * .75 + glass * (.55 + fold * .5) + vein * vec3(.72, .84, .95) * .26, bent);
    // quiet behind the words
    vec2 aside = max(max(words.xy - at, at - words.xy - words.zw), 0.);
    float hush = (1. - smoothstep(0., 60., length(aside))) * step(1., words.z);
    c = mix(c, min(c, vec3(.1, .125, .18)) + c * .2, hush * .8);
    // the edge burns
    float edge = heaven * smoothstep(.0, .03, open) * (1. - smoothstep(.75, 1.1, open));
    c += edge * (exp(-abs(off) * 210.) * vec3(1., .93, .75) * 1.1 + exp(-abs(off) * 46.) * vec3(1., .55, .28) * .55);
    colour = vec4(c, 1);
  }
`;
export function shell(canvas, img) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, text);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('No shell:', gl.getShaderInfoLog(s)); return null; }
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  gl.useProgram(program);
  const at = Object.fromEntries(['size', 'lies', 'hole', 'words', 'time', 'open'].map(n => [n, gl.getUniformLocation(program, n)]));
  let hung = false, asked = '', lost = false;
  canvas.addEventListener('webglcontextlost', () => { lost = true; canvas.remove(); });
  // the painting is unpacked beside the work of the page, so that scrolling does not wait for it
  async function hang(src) {
    asked = src;
    const picture = await createImageBitmap(await (await fetch(src)).blob());
    if (src === asked && !lost) {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      hung = true;
    }
    picture.close();
  }
  return {
    // does the painting hang? It comes in two sizes, and the glass follows the one that the browser has chosen
    ready() {
      if (lost || !img.complete || !img.naturalWidth) return false;
      if (asked !== img.currentSrc) hang(img.currentSrc).catch(e => console.warn('No shell:', e));
      return hung;
    },
    draw(time, open, { core, words = [0, 0, 0, 0] }) {
      if (!this.ready()) return false;
      const k = density(1.5), w = canvas.clientWidth, h = canvas.clientHeight, W = Math.round(w * k), H = Math.round(h * k);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H); }
      gl.uniform2f(at.size, w, h);
      const a = img.getBoundingClientRect(), b = canvas.getBoundingClientRect();
      gl.uniform4f(at.lies, a.left - b.left, a.top - b.top, a.width, a.height);
      gl.uniform2f(at.hole, ...core);
      gl.uniform4f(at.words, ...words);
      gl.uniform1f(at.time, time);
      gl.uniform1f(at.open, open);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    }
  };
}
