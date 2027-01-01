/* The light under a tree.

   A shadow is made of layers. What hangs near the wall is nearly sharp, what hangs higher is softer, because the Sun is a disc and
   not a point: every layer is drawn once, as black leaves on twigs, and then smeared by a disc of its own size. High above lies
   the crown, and every small gap in it is a pinhole that throws a picture of the Sun on the wall. When the Moon goes before the
   Sun, all of these pictures show it.

     const light = await wall(canvas, letters)       letters(c) draws what stands on the wall, for light on dark paint is weaker
     light.draw(seconds, { one, moon, leaves, … })
         one      pixels in a unit of the leaves
         moon     how far it stands from the middle of the Sun, in radii: from 2 on it is away
         leaves   how much of the shadow of leaves there is, 0 to 1
         silver   how thin the light has got, 0 to 1
         more     how bright the small suns are that come later, 0 to 1
         big      large ones: [x, y, radius, how bright], in pixels. What the Moon covers of them is dark
         paint    how much of the letters is there, 0 to 1
         words    where words stand, up to five: [x, y, half their width, half their height, 0 to 1], in pixels. The crown is open there
     const light = await hers(canvas, picture)       the same light on her: suns and the shadow of leaves, but not on her face
     light(seconds)
     const light = await ride(canvas, body)          the same light on a car that drives by under it
     light(way)                                      way: how far it has come
     cast(canvas, { one, colour, layers, seed })     the shadow of a few boughs, on a canvas that is drawn once. layers: each [how soft,
                                                     its boughs, how dark]

   Without WebGL wall(), hers() and ride() give null, and the page has its colours alone. */
import { TAU, chance, clamp, density } from './draw.js';

/* ---------- leaves. One of them: ovate, with a drawn out tip. From x, y in the direction a, l long, w wide (in lengths), bent by b, and
   its lower half k times as wide as the upper one */
function leaf(path, x, y, a, l, w, b, k) {
  const c = Math.cos(a), s = Math.sin(a), at = (t, n) => { n = n * w + b * t * t; return [x + (t * c - n * s) * l, y + (t * s + n * c) * l]; };
  path.moveTo(...at(0, 0));
  path.bezierCurveTo(...at(.04, .2), ...at(.19, .46), ...at(.41, .48));
  path.bezierCurveTo(...at(.62, .5), ...at(.76, .31), ...at(.86, .14));
  path.bezierCurveTo(...at(.9, .07), ...at(.95, .025), ...at(1.02, 0));
  path.bezierCurveTo(...at(.95, -.03 * k), ...at(.9, -.08 * k), ...at(.85, -.15 * k));
  path.bezierCurveTo(...at(.75, -.33 * k), ...at(.62, -.5 * k), ...at(.41, -.48 * k));
  // it ends where it began. closePath() is not needed for that, and in a path of thousands of leaves it takes a second
  path.bezierCurveTo(...at(.19, -.46 * k), ...at(.04, -.2 * k), ...at(0, 0));
}
// something that grows: N pieces from x, y on, l long, bent by c in all and by chance in each. Then a place on it, 0 to 1, with its direction
const grown = (dice, x, y, a, l, c, N, wild) => {
  const all = [[x, y, a]];
  for (let i = 1; i <= N; i++) { const [px, py, pa] = all[i - 1], q = pa + c / N + (dice() - .5) * wild; all.push([px + Math.cos(q) * l / N, py + Math.sin(q) * l / N, q]); }
  return all;
};
const on = (all, t) => { const f = clamp(t, 0, .9999) * (all.length - 1), i = Math.floor(f), g = f - i; return [0, 1, 2].map(k => all[i][k] + (all[i + 1][k] - all[i][k]) * g); },
  along = (path, all) => { all.forEach((p, i) => path[i ? 'lineTo' : 'moveTo'](p[0], p[1])); };
// a twig with n leaves of the size s, left and right by turns. Some are seen from the side
function twig(out, dice, x, y, a, l, c, n, s) {
  const all = grown(dice, x, y, a, l, c, 12, .12);
  along(out.twigs, all);
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, t = last ? 1 : .06 + .9 * i / (n - 1) + (dice() - .5) * .05, [px, py, pa] = on(all, t), side = i % 2 ? 1 : -1,
      size = s * (.5 + .62 * Math.sin(Math.PI * (.14 + .66 * t))) * (.72 + .5 * dice()), half = dice() < .3 ? .22 + dice() * .34 : .66 + dice() * .34,
      turn = last ? pa + (dice() - .5) * .4 : pa + side * (.92 - .34 * t + (dice() - .5) * .62), stalk = size * (.08 + .08 * dice()), sx = px + Math.cos(turn) * stalk, sy = py + Math.sin(turn) * stalk;
    out.stalks.moveTo(px, py);
    out.stalks.lineTo(sx, sy);
    leaf(out.leaves, sx, sy, turn + (dice() - .5) * .3, size * (.8 + .2 * dice()), .56 * half, (dice() - .5) * .3 + side * .07, .8 + dice() * .3);
  }
}
// a bough: [x, y, direction, length, bend, how many twigs, how many leaves on each, how long a leaf is, how thick the bough is]
function bough(out, dice, [x, y, a, l, c, twigs, n, s, wide = 6]) {
  const all = grown(dice, x, y, a, l, c, 16, .16), main = new Path2D();
  along(main, all);
  out.boughs.push([main, wide]);
  for (let i = 0; i < twigs; i++) {
    const last = i === twigs - 1, t = last ? 1 : .1 + .84 * i / (twigs - 1) + (dice() - .5) * .05, p = on(all, t), side = i % 2 ? 1 : -1, size = s * (.8 + .4 * dice());
    twig(out, dice, p[0], p[1], last ? p[2] : p[2] + side * (.72 + (dice() - .5) * .5), size * 3.2 * (.7 + .6 * dice()) * (last ? 1 : 1.1 - .35 * t), (dice() - .5) * 1.1 - side * .3, Math.round(n * (.75 + dice() * .5)), size);
  }
}
function paint(c, boughs, seed) {
  const out = { leaves: new Path2D(), twigs: new Path2D(), stalks: new Path2D(), boughs: [] }, dice = chance(seed);
  for (const b of boughs) bough(out, dice, b);
  c.lineCap = c.lineJoin = 'round';
  c.fill(out.leaves);
  c.lineWidth = 3;
  c.stroke(out.twigs);
  c.lineWidth = 2;
  c.stroke(out.stalks);
  for (const [path, wide] of out.boughs) { c.lineWidth = wide; c.stroke(path); }
}
const sheet = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.round(w)), height: Math.max(1, Math.round(h)) });

export function cast(canvas, { one, colour, layers, seed = 5 }) {
  const w = canvas.clientWidth, h = canvas.clientHeight, to = canvas.getContext('2d');
  Object.assign(canvas, { width: Math.round(w), height: Math.round(h) });
  // the same picture on every place of a small disc, each time a little of it, on a sheet of its own, so that the parts add up
  const smeared = (from, r, many) => {
    const all = sheet(from.width, from.height), x = all.getContext('2d');
    x.globalCompositeOperation = 'lighter';
    x.globalAlpha = 1 / many;
    for (let k = 0; k < many; k++) { const far = r * Math.sqrt((k + .5) / many), a = k * 2.399963; x.drawImage(from, Math.cos(a) * far, Math.sin(a) * far); }
    return all;
  };
  layers.forEach(([soft, boughs, much = 1], i) => {
    // what is very soft may be small, and is smeared twice, or one would see each of the pictures that it is made of
    const q = Math.min(1, 9 / (soft * one)), sharp = sheet(w * q, h * q), c = sharp.getContext('2d'), r = soft * one * q;
    c.scale(one * q, one * q);
    c.fillStyle = c.strokeStyle = colour;
    paint(c, boughs, seed + i);
    to.globalAlpha = much;
    to.drawImage(smeared(smeared(sharp, r * .9, 25), r * .36, 13), 0, 0, w, h);
  });
}

/* ---------- the crown over a wall that is W by H units: its boughs come in from both upper corners, and where the wall is higher than wide,
   from the right as well, further down. Three layers, from the wall upwards */
function crown(W, H) {
  const high = H > W * 1.2, all = Math.ceil(W / 190);
  return {
    near: [[-70, 60, .42, 520, .1, 6, 11, 112], [W * .475, -90, 1.2, 300, .6, 4, 10, 100, 4], [W + 90, 60, 2.9, 420, -.2, 5, 11, 104], ...high ? [[W + 70, H * .74, 2.75, 460, .3, 6, 11, 106]] : []],
    mid: [[-80, -40, .5, 700, -.3, 8, 12, 108], [W * .26, -120, .6, 460, .3, 6, 12, 104], [W + 100, -80, 2.5, 640, .3, 8, 12, 108], [W * .69, -120, 2, 320, .3, 5, 12, 100], ...high ? [[W + 90, H * .8, 2.9, 560, -.2, 7, 12, 106]] : []],
    far: [...Array.from({ length: all + 1 }, (_, i) => [-80 + i * (W + 160) / all, -140 + (i * 37) % 60, 1.57 + ((i * 53) % 100 / 100 - .5) * 1.5, 300 + 280 * Math.abs(2 * i / all - 1) + (i * 71) % 110, (i * 29) % 100 / 100 - .5, 8, 12, 112]),
      ...high ? [[W + 110, H * .7, 2.6, 520, .3, 8, 12, 112], [W + 100, H * .92, 3.2, 560, .2, 8, 12, 112]] : []]
  };
}
/* the pictures of the Sun lie in clouds, because the gaps lie along the boughs. There are three sizes: a gap near the wall throws a small
   hot one, one high up a large pale one, for the same light is spread there. Each: x, y, radius, how bright, its own time, how soft its
   edge is, and whether it is one of those that come later */
const SIZES = [[.7, 19, 1.35], [.945, 43, .62], [1, 88, .3]];
function suns(W, H) {
  const dice = chance(11), all = [], clouds = Math.round(W * H / 52000);
  for (let i = 0; i < clouds * 1.4; i++) {
    const late = +(i >= clouds), x = dice() * W, y = late ? dice() * H : dice() ** 1.5 * H * .86, a = dice() * 3.14;
    for (let k = 0, n = 4 + dice() * 8; k < n; k++) {
      const far = (dice() - .5) * 340, off = (dice() - .5) * 110, kind = dice(), [, r, bright] = SIZES.find(([to]) => kind <= to);
      all.push([x + Math.cos(a) * far - Math.sin(a) * off, y + Math.sin(a) * far + Math.cos(a) * off, r * (.86 + .3 * dice()), bright * (.24 + .9 * dice() ** 2), dice(), .05 + .2 * dice() ** 2, late]);
    }
  }
  return all;
}

/* ---------- WebGL */
const FULL = `#version 300 es
  out vec2 at;
  void main() { at = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(at * 2. - 1., 0, 1); }`;
// a picture, smeared by a disc
const SMEAR = `#version 300 es
  precision highp float;
  uniform sampler2D from;
  uniform vec2 far;
  in vec2 at;
  out vec4 colour;
  void main() {
    float s = 0.;
    for (int i = 0; i < 72; i++) { float a = float(i) * 2.399963, r = sqrt((float(i) + .5) / 72.); s += texture(from, at + vec2(cos(a), sin(a)) * r * far).r; }
    colour = vec4(s / 72.);
  }`;
// the pictures of the Sun, added to each other: the small ones in red, the large ones in green, and in blue what the Moon covers of those
const SUN = [`#version 300 es
  layout(location = 0) in vec4 disc;                     // x, y, radius, how bright
  layout(location = 1) in vec3 more;                     // its own time (below 0: it is a large one and stands still), how soft, whether it comes later
  uniform vec2 field;
  uniform float time, late, much;
  out vec2 at;
  out float soft, bright, large;
  void main() {
    vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
    float t = time * .5 + more.x * 40., moves = step(0., more.x);
    soft = more.y;
    large = 1. - moves;
    // the leaves above it move: now and then the gap is nearly closed
    bright = disc.w * much * mix(1., late, more.z) * mix(1., mix(.35, 1., smoothstep(-.8, .2, sin(t * .9 + more.x * 9.) + .5 * sin(t * 1.9 + more.x * 23.))), moves);
    at = q * (1. + soft);
    vec2 p = disc.xy + moves * vec2(sin(t), cos(t * .8)) * 5. + at * disc.z * vec2(mix(1., 1.06, moves), 1.);
    gl_Position = vec4(p.x / field.x * 2. - 1., 1. - p.y / field.y * 2., 0, 1);
  }`, `#version 300 es
  precision highp float;
  uniform float moon;
  in vec2 at;
  in float soft, bright, large;
  out vec4 colour;
  void main() {
    float d = length(at), m = length(at - vec2(moon, moon * -.34)), s = soft * .8, disc = 1. - smoothstep(1. - soft, 1. + soft, d), free = smoothstep(.94 - s, .94 + s, m),
      light = disc * free * (.86 + .14 * sqrt(max(0., 1. - d * d))) * bright * .4;
    colour = vec4(light * (1. - large), light * large, disc * (1. - free) * large * min(bright, 1.), 1);
  }`];
// the wind takes a branch at its end: it hangs from the corner on its side
const LEAVES = `
  uniform vec2 field, room;
  vec2 sway(vec2 p, float k, float t) {
    float right = smoothstep(.3, .7, p.x / field.x), d = mix(length(p), length(p - vec2(field.x, 0.)), right) / 900., g = sin(t * .7 + right * 2.) * .6 + sin(t * 1.13 + p.x * .002) * .4;
    return vec2(g * 9., g * 13. * (1. - 2. * right)) * k * d + vec2(sin(t * 2.1 + p.y * .021), cos(t * 1.7 + p.x * .018)) * 1.3 * k;
  }
  float seen(sampler2D layer, vec2 p, float k, float t) { return texture(layer, (p + sway(p, k, t) + 80.) / room).r; }`;
const WALL = `#version 300 es
  precision highp float;
  uniform sampler2D far, mid, near, sun, letters;
  uniform float time, leaves, silver, paint;
  uniform vec4 words[5];
  uniform float said[5];
  in vec2 at;
  out vec4 colour;${LEAVES}
  void main() {
    vec2 q = vec2(at.x, 1. - at.y) * field, c = field * vec2(.66, 1.4), away = (q - c) / length(c);
    float open = 1.;
    for (int i = 0; i < 5; i++) { vec2 d = (q - words[i].xy) / words[i].zw; d *= d; open *= 1. - .86 * said[i] * (1. - smoothstep(.5, 2.6, sqrt(dot(d, d)))); }
    // the wall is a dome, so whatever falls on it bends
    vec2 p = c + (q - c) * (.88 + .12 * dot(away, away));
    vec3 l = texture(sun, at).rgb;
    float all = leaves * open, f = seen(far, p, .5, time * .8) * all, m = seen(mid, p, .9, time) * all, n = seen(near, p, 1.3, time + 2.) * all,
      // where the crown is thick it is dark, and only there one sees the pictures of the Sun. Of the large ones the leaves take less
      deep = max(f, silver), small = (1. - exp(-4.6 * l.r)) * open * (1. - l.b) * smoothstep(.3, .75, deep) * (1. - .82 * m) * (1. - .9 * n), big = (1. - exp(-4.6 * l.g)) * (1. - .3 * m) * (1. - .42 * n),
      shade = 1. - (1. - mix(.36, .1, silver) * deep * (1. - small)) * (1. - .28 * m) * (1. - .36 * n), dull = 1. - .62 * paint * texture(letters, vec2(at.x, 1. - at.y)).r,
      shine = max(small * .94, big) * dull, grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
    shade = mix(shade, .6 + .12 * shade, l.b) + grain * .012;
    colour = vec4(mix(vec3(.118, .196, .262), vec3(.15, .2, .275), silver) * shade * (1. - shine) + mix(vec3(1., .974, .895), vec3(.935, .963, 1.), silver) * shine, shade * (1. - shine) + shine);
  }`;
/* she stands in the same light. Where a picture of the Sun lies on her, her own colours get lighter, dark hair a little more than a white
   sleeve, which has less room to the top. A colour without any cover (its alpha is 0) is added to what lies below */
const HERS = `#version 300 es
  precision highp float;
  uniform sampler2D her, near, far, sun;
  uniform float time;
  in vec2 at;
  out vec4 colour;${LEAVES}
  void main() {
    vec2 p = vec2(at.x, 1. - at.y) * field, eye = p - vec2(418., 556.);
    vec4 h = texture(her, vec2(p.x / 740., p.y / 1480.));
    // her eyes, her nose and her mouth keep the light in which they were painted
    float face = 1. - smoothstep(.74, 1.3, length(vec2(eye.x * .977 - eye.y * .212, eye.x * .212 + eye.y * .977) / vec2(132., 112.))),
      n = seen(near, p, .8, time + 1.) * (1. - face), f = seen(far, p, .5, time * .8) * (1. - face), s = (1. - exp(-3.4 * texture(sun, at).r)) * (1. - .85 * n) * (1. - face),
      shade = (1. - (1. - .5 * n) * (1. - .3 * f * (1. - s))) * h.a;
    colour = vec4(vec3(.09, .135, .205) * shade + (h.rgb * .62 + .09 * h.a) * (1.06 - h.rgb) * vec3(1.06, 1., .84) * s, shade);
  }`;

// what all of them need. The driver takes up to a second to translate a program. It does that beside the page, as long as nobody asks for
// the result: so first come all programs, then ready(), and only then the pictures
export function engine(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const made = [], beside = gl.getExtension('KHR_parallel_shader_compile');
  const ready = async () => {
    while (beside && !gl.isContextLost() && made.some(([p]) => !gl.getProgramParameter(p, beside.COMPLETION_STATUS_KHR))) await new Promise(ok => { setTimeout(ok, 30); });
    for (const [p, parts] of made) if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(p), ...parts.map(s => gl.getShaderInfoLog(s)));
  };
  const program = (...texts) => {
    const p = gl.createProgram(), known = {};
    made.push([p, texts.map((text, i) => {
      const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
      return s;
    })]);
    gl.linkProgram(p);
    const place = name => known[name] ??= gl.getUniformLocation(p, name);
    // values: a number, a list of two, or [how many numbers belong together, all of them]. pictures: textures by their names
    return (values, pictures = {}) => {
      gl.useProgram(p);
      for (const [k, v] of Object.entries(values)) !Array.isArray(v) ? gl.uniform1f(place(k), v) : Array.isArray(v[1]) ? gl[`uniform${v[0]}fv`](place(k), v[1]) : gl.uniform2f(place(k), ...v);
      Object.entries(pictures).forEach(([k, t], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(place(k), i); });
    };
  };
  // a texture of one channel, empty or from a canvas. round: it goes on at the left where it ends at the right; coloured: with all channels
  const texture = (w, h, from, { round, coloured } = {}) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (!from) coloured ? gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null) : gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, null);
    else if (coloured) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, from);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, from);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, round ? gl.REPEAT : gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const target = t => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return f;
  };
  const none = gl.createVertexArray(), all = () => { gl.bindVertexArray(none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }, smear = program(FULL, SMEAR);
  // a drawing in white on black, smeared by a disc of r pixels, or by one that is `wide` pixels wide
  const layer = (w, h, r, draw, { wide = r, round } = {}) => {
    const c = sheet(w, h), x = c.getContext('2d');
    x.fillStyle = '#000';
    x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = x.strokeStyle = '#fff';
    draw(x);
    const raw = texture(0, 0, c, { round });
    if (!r) return raw;
    const soft = texture(c.width, c.height, null, { round }), to = target(soft);
    gl.viewport(0, 0, c.width, c.height);
    gl.disable(gl.BLEND);
    smear({ far: [wide / c.width, r / c.height] }, { from: raw });
    all();
    gl.deleteTexture(raw);
    gl.deleteFramebuffer(to);
    return soft;
  };
  // boughs, on a field with 80 units more on every side, so that the wind can move them. q: pixels in a unit, r: how soft
  const leaves = ([w, h], boughs, seed, q, r) => layer(w * q, h * q, r * q, x => { x.scale(q, q); x.translate(80, 80); paint(x, boughs, seed); });
  // discs in a buffer: seven numbers for each
  const discs = () => {
    const vao = gl.createVertexArray(), buffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    for (const [i, n, from] of [[0, 4, 0], [1, 3, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 28, from); gl.vertexAttribDivisor(i, 1); }
    let many = 0;
    return { put(rows, how = gl.STATIC_DRAW) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rows.flat()), how); many = rows.length; }, draw() { if (many) { gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many); } } };
  };
  // into a texture (or null: on the canvas itself), with everything added up or not
  const begin = (to, add, w = canvas.width, h = canvas.height) => {
    gl.viewport(0, 0, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, to);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl[add ? 'enable' : 'disable'](gl.BLEND);
  };
  return { gl, program, ready, texture, target, layer, leaves, discs, begin, all };
}

export async function wall(canvas, letters) {
  const e = engine(canvas);
  if (!e) return null;
  const { gl, program, texture, target, layer, leaves: boughs, discs, begin, all } = e, sun = program(...SUN), end = program(FULL, WALL);
  await e.ready();
  const few = discs(), large = discs();
  let own = null, was = '';
  // everything that depends on how large the window is
  function measure(one) {
    const w = canvas.clientWidth, h = canvas.clientHeight, fine = density(w * h > 5e5 ? 1 : 1.5), [W, H] = [w / one, h / one], room = [W + 160, H + 160], c = crown(W, H), k = Math.min(1.2, one * fine);
    if (own) for (const t of [own.far, own.mid, own.near, own.sun, own.letters]) gl.deleteTexture(t);
    canvas.width = Math.round(w * fine);
    canvas.height = Math.round(h * fine);
    own = { field: [W, H], room, far: boughs(room, c.far, 31, .4, 34), mid: boughs(room, c.mid, 23, .75 * k, 11), near: boughs(room, c.near, 5, k, 2.4), sun: texture(canvas.width, canvas.height, null, { coloured: true }), letters: layer(w / 2, h / 2, 0, x => { x.scale(.5, .5); letters(x); }) };
    own.to = target(own.sun);
    few.put(suns(W, H));
    was = `${w} ${h} ${one}`;
  }
  return {
    draw(time, { one, moon = 9, leaves = 1, silver = 0, more = 0, big = [], paint = 1, words = [] } = {}) {
      if (gl.isContextLost() || !canvas.clientWidth) return;
      if (was !== `${canvas.clientWidth} ${canvas.clientHeight} ${one}`) measure(one);
      const { field, room } = own;
      begin(own.to, true);
      sun({ field, time, moon, late: more, much: 1 });
      few.draw();
      if (big.length) { sun({ much: 1 }); large.put(big.map(([x, y, r, bright]) => [x / one, y / one, r / one, bright, -1, clamp(5 * one / r, .01, .06), 0]), gl.STREAM_DRAW); large.draw(); }
      begin(null);
      const spots = Array.from({ length: 5 }, (_, i) => words[i] || [0, 0, one, one, 0]);
      end({ field, room, time, leaves, silver, paint, words: [4, spots.flatMap(w => w.slice(0, 4).map(v => v / one))], said: [1, spots.map(w => w[4])] }, { far: own.far, mid: own.mid, near: own.near, sun: own.sun, letters: own.letters });
      all();
    }
  };
}

/* ---------- on her. Everything is measured on her picture, 740 wide and 1480 high; the canvas lies on it, but ends where she fades. The suns
   lie where a gap would be: a few soft ones on the crown of her hair, sharper ones on her shoulders and her sleeve, and on two of the flowers */
const ON_HER = [
    [360, 232, 30, .8], [262, 322, 24, .6], [528, 240, 46, .42], [606, 356, 27, .7], [590, 640, 34, .8], [636, 748, 21, .9],
    [286, 846, 36, .95], [348, 884, 19, 1], [232, 906, 24, .9], [640, 884, 40, .8], [706, 950, 24, .9], [590, 962, 20, 1], [522, 1010, 30, .7], [262, 1000, 17, 1], [170, 958, 26, 1], [676, 1056, 32, .8], [420, 1074, 24, .8]
  ],
  OVER_HER = { near: [[830, 60, 2.35, 560, -.25, 5, 9, 104, 5], [-70, 900, .1, 420, .4, 4, 9, 100, 5], [820, 1010, 2.9, 420, .3, 4, 9, 104, 5]], far: [[380, -120, 1.5, 420, .5, 8, 12, 112], [820, 300, 2.7, 480, .3, 8, 12, 112], [-90, 1040, -.2, 560, .3, 8, 12, 112]] };
export async function hers(canvas, picture) {
  const e = engine(canvas);
  if (!e) return null;
  const { gl, program, texture, target, leaves, discs, begin, all } = e, sun = program(...SUN), end = program(FULL, HERS);
  await e.ready();
  const dice = chance(3), spots = discs();
  spots.put(ON_HER.map(([x, y, r, bright]) => [x, y, r, bright * 1.5, dice(), (y < 760 ? .26 : .07) + .12 * dice(), 0]));
  // its colours stay as strong at its edge as they are inside
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const her = texture(0, 0, picture, { coloured: true });
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  let own = null, was = '';
  function measure(w, h) {
    const one = w / 740, field = [740, h / one], room = [900, field[1] + 160], k = Math.min(1.2, one * density(1));
    if (own) for (const t of [own.near, own.far, own.sun]) gl.deleteTexture(t);
    // she is as sharp as the screen, the light on her is soft and does with less
    canvas.width = Math.round(w * density(2));
    canvas.height = Math.round(h * density(2));
    own = { field, room, near: leaves(room, OVER_HER.near, 9, k, 3), far: leaves(room, OVER_HER.far, 14, .4, 26), sun: texture(w, h, null, { coloured: true }) };
    own.to = target(own.sun);
    was = `${w} ${h}`;
  }
  return time => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (gl.isContextLost() || !w) return;
    if (was !== `${w} ${h}`) measure(w, h);
    const { field, room, near, far } = own;
    begin(own.to, true, w, h);
    sun({ field, time, moon: 9, late: 0, much: 1 });
    spots.draw();
    begin(null);
    end({ field, room, time }, { her, near, far, sun: own.sun });
    all();
  };
}

/* ---------- the same light on a car that drives under trees. Its bodywork is a field of 1400 by 800; what runs over it is a strip of shadow
   that goes round, STRIP units long. body: a picture of the car that says for every place
     red      how level it is: on the flank the shadow stands upright, on the bonnet and the boot it lies, pressed together
     green    how much shade it takes: nothing outside of the car and on her face
     blue     how far it bulges: there the shadow runs ahead (light) or behind (dark) */
const STRIP = 3600, RIDE = `#version 300 es
  precision highp float;
  uniform sampler2D far, near, sun, body;
  uniform float way, strip;
  in vec2 at;
  out vec4 colour;
  float seen(sampler2D layer, vec2 p) { return texture(layer, vec2(p.x / strip, p.y / 600.)).r; }
  void main() {
    vec2 p = vec2(at.x, 1. - at.y) * vec2(1400., 800.);
    vec4 b = texture(body, vec2(at.x, 1. - at.y));
    // on what lies the shadow leans the way the light falls, and is shorter
    vec2 q = vec2(p.x + (b.b - .5) * 190. - b.r * (p.y - 300.) * .8, mix(p.y, 300. + (p.y - 300.) * 1.7, b.r));
    q.y = 600. - abs(600. - mod(q.y, 1200.));
    vec2 a = q - vec2(way, 0.), c = q * vec2(1., .92) - vec2(way * .93, -20.);
    // the trees stand in groups, and between them is the full sun
    float group = .5 + .5 * sin(a.x * 6.2832 / strip * 3. + 1.3 * sin(a.x * 6.2832 / strip * 2. + 1.)), wood = smoothstep(.08, .46, group),
      s = 1. - exp(-3. * seen(sun, a)), f = seen(far, c) * wood, n = seen(near, a) * smoothstep(.0, .3, group);
    float shade = 1. - (1. - .5 * f * (1. - s)) * (1. - .46 * n * (1. - .5 * s)), light = s * f * (1. - n) * .62;
    float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5;
    shade = (shade + grain * .01) * b.g;
    light *= b.g;
    colour = vec4(vec3(.17, .235, .33) * shade * (1. - light) + vec3(1., .985, .92) * light, shade * (1. - light) + light);
  }`;
export async function ride(canvas, body) {
  const e = engine(canvas);
  if (!e) return null;
  const { gl, program, texture, layer, begin, all } = e, end = program(FULL, RIDE);
  await e.ready();
  const dice = chance(17), q = .5,
    // it goes round: what hangs over one end comes in again at the other. Each strip has a frame of its own, so that the page can move in between
    strip = async (r, wide, draw) => {
      const over = 700, all = sheet((STRIP + 2 * over) * q, 600 * q), x = all.getContext('2d');
      x.scale(q, q);
      x.translate(over, 0);
      x.fillStyle = x.strokeStyle = '#fff';
      draw(x);
      await new Promise(requestAnimationFrame);
      return layer(STRIP * q, 600 * q, r * q, y => { for (const by of [-STRIP, 0, STRIP]) y.drawImage(all, (by - over) * q, 0); }, { wide: wide * q, round: true });
    },
    trees = (n, l, twigs, leaves, size) => Array.from({ length: n }, (_, i) => [(i + dice() * .7) * STRIP / n, -40 + dice() * 560, (dice() < .5 ? .5 : 2.6) + (dice() - .5) * 1.1, l * (.8 + .5 * dice()), (dice() - .5) * .8, twigs, leaves, size, 5]),
    boughs = trees(11, 460, 5, 10, 104), crown = trees(26, 420, 8, 12, 118), many = [];
  for (let i = 0; i < 46; i++) { const x = dice() * STRIP, y = dice() * 600, a = dice() * 3.14; for (let k = 0, n = 5 + dice() * 7; k < n; k++) { const far = (dice() - .5) * 280, off = (dice() - .5) * 80; many.push([x + Math.cos(a) * far - Math.sin(a) * off, y + Math.sin(a) * far + Math.cos(a) * off, 13 + 20 * dice(), .3 + .7 * dice()]); } }
  const pictures = {
    // it runs by, so it is smeared along its way
    near: await strip(2.4, 6, x => paint(x, boughs, 41)), far: await strip(26, 38, x => paint(x, crown, 43)),
    sun: await strip(2, 6, x => { for (const [cx, cy, r, bright] of many) { x.globalAlpha = bright * .6; x.beginPath(); x.ellipse(cx, cy, r * 1.05, r, 0, 0, TAU); x.fill(); } x.globalAlpha = 1; }),
    body: texture(0, 0, body, { coloured: true })
  };
  return way => {
    const w = Math.round(canvas.clientWidth * density(1)), h = Math.round(canvas.clientHeight * density(1));
    if (gl.isContextLost() || !w) return;
    if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
    begin(null);
    // the crown runs a little slower, and after a hundred rounds both begin again together
    end({ way: way % (100 * STRIP), strip: STRIP }, pictures);
    all();
  };
}
