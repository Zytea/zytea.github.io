/* Astesia, in every scene that has a painting of her. The pen in front paints her, so the lines can run before her
   and behind her. What the paintings are and how the wind moves them is written in content/figures.mjs.

     show     how much of her is there, 0..1. She comes out of the light, darkest parts first
     hole     the opening between two rooms, see rooms.js. through: she belongs to the room that opens, and is seen
              only there
     gust     how hard the wind blows: it follows the scrolling
     hem      from where to where on the stage she dissolves, above the lower edge of the painting. Nothing: that
              edge lies outside the window
     light    the colour of the light in the room. It glows round her and falls on her edges, so that she stands in
              the room and not before it
     shade    how dark she is at a place on the stage: the lines that run in front of her turn white there

   Without WebGL the same paintings are drawn on an ordinary canvas and stand still. */
import { make, mix, picture, smooth } from './draw.js';
import { INSIDE, PAUSE } from './rooms.js';

// room for the light round her, in widths of the picture
const SPARE = .07;

const VERTEX = `#version 300 es
  uniform vec4 box;
  uniform vec2 stage;
  uniform float spare;
  out vec2 at, place;
  void main() {
    at = vec2(gl_VertexID & 1, gl_VertexID >> 1);
    at.y *= box.w / box.z;
    at += (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * spare;
    place = box.xy + at * box.z;
    vec2 p = place / stage;
    gl_Position = vec4(p.x * 2. - 1., 1. - p.y * 2., 0, 1);
  }
`;
const FRAGMENT = `#version 300 es
  precision highp float;
  uniform sampler2D picture, wind;
  uniform float high, spare, time, gust, alpha, burn, glow, rim, through, sharp;
  uniform vec2 push, hem, side;
  uniform vec3 light, tint;
  in vec2 at, place;
  out vec4 colour;
  const vec3 GREY = vec3(.3, .59, .11), WHITE = vec3(.972, .982, .996);
  ${INSIDE}
  void main() {
    vec2 p = at;
    float k = alpha * mix(1., smoothstep(-34., 34., inside(place, sharp)), through);
    vec4 m = texture(wind, vec2(p.x, p.y / high));
    vec2 d = m.ba * 2. - 1.;
    float n = length(d);
    d = n > .05 ? d / n : vec2(1, 0);
    vec2 aside = vec2(-d.y, d.x);
    // waves run down every strand, from the root to the tip
    float free = m.r, along = m.g * 8.5, wave = dot(p, aside) * 11.;
    p += aside * free
      * (
         (.0068 + gust * .012) * sin(along - time * 1.5 + wave) + (.0026 + gust * .005) * sin(
           along * 2.4 - time * 2.6 + wave * 2.3 + 1.3
        )
      )
      - d * free * free * gust * .03 + push * free * .012;
    vec2 uv = vec2(p.x, p.y / high);
    vec4 c = p.x < 0. || p.y < 0. || p.x > 1. || p.y > high ? vec4(0) : texture(picture, uv);
    float fine = log2(float(textureSize(picture, 0).x));
    c.rgb *= tint;
    // light creeps round her edges
    c.rgb = mix(c.rgb, light * c.a, rim * (1. - textureLod(picture, uv, fine - 7.2).a));
    // she goes into the light like the room: what is bright first, and a dark dress keeps its folds to the last
    float own = dot(c.rgb, GREY), round = dot(textureLod(picture, uv, fine - 5.5).rgb, GREY);
    c.rgb = mix(c.rgb, WHITE * c.a, 1. - pow(1. - burn, max(.35, 1. + 1.6 * own + 7. * (own - round))));
    c *= k * (1. - smoothstep(.7, 1., burn)) * smoothstep(0., .03, p.x) * smoothstep(1., .97, p.x);
    float near = (textureLod(picture, uv, fine - 6.6).a + textureLod(picture, uv, fine - 5.2).a) * .5
      * (1. - smoothstep(0., spare * .7, length(max(max(-at, at - vec2(1., high)), 0.)))), g = glow * k * (1. - burn)
      * smoothstep(0., .8, near) * (1. - c.a);
    colour = (c + vec4(light * g, g)) * (hem.y > 0. ? 1. - smoothstep(hem.x, hem.y - .01, at.y) : 1.)
      * (side.y > 0. ? 1. - smoothstep(side.x, side.y, at.x) : 1.);
  }
`;

const numbers = text => text.trim().split(/[\s,]+/).map(Number);

// what the wind may move, worked out from the strands: for each place how freely it moves, how far down its strand it
// is, and which way the strand runs
function windMap(strands, high) {
  const wide = 96, tall = Math.round(wide * high), out = new Uint8Array(wide * tall * 4), marks = [];
  for (const text of strands.trim().split('\n')) {
    const [root, tip, ...q] = numbers(text), P = [];
    for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]);
    const legs = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])),
      whole = legs.reduce((a, b) => a + b, 0) || 1;
    let gone = 0;
    legs.forEach((leg, i) => {
      const n = Math.max(1, Math.round(leg / .022)),
        dx = (P[i + 1][0] - P[i][0]) / (leg || 1),
        dy = (P[i + 1][1] - P[i][1]) / (leg || 1);
      for (let j = 0; j < n; j++) {
        const t = (j + .5) / n, s = (gone + leg * t) / whole;
        marks.push([
          mix(P[i][0], P[i + 1][0], t), mix(P[i][1], P[i + 1][1], t), mix(root, tip, s ** 1.35), s, dx, dy,
          tip ? 1 : .001
        ]);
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
        sum += w;
        free += w * m[2];
        run += r;
        s += r * m[3];
        dx += r * m[4];
        dy += r * m[5];
      }
      out[k] = free / sum * 255;
      out[k + 1] = s / run * 255;
      out[k + 2] = (dx / run * .5 + .5) * 255;
      out[k + 3] = (dy / run * .5 + .5) * 255;
    }
  return { wide, tall, out };
}

export function cast(pen, figures, folder, changed = () => {}) {
  const all = {}, waiting = new Set();
  let places, shown = [];
  for (const [name, f] of Object.entries(figures))
    all[name] = { ...f, name, high: f.size[1] / f.size[0], glints: f.stars ? numbers(f.stars) : [] };

  const paint = pen.host({
    build(gl, make) {
      make(VERTEX, FRAGMENT, (program, at) => {
        places = { ...at, program, none: gl.createVertexArray() };
        gl.uniform1i(places.wind, 1);
      });
      for (const f of Object.values(all)) { f.picture = f.wind = null; if (f.image) waiting.add(f); }
    },
    draw(gl, { f, box, w, h, d, hole, ...rest }) {
      if (waiting.delete(f)) upload(gl, f);
      if (!f.picture) return;
      gl.bindVertexArray(places.none);
      gl.useProgram(places.program);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, f.wind);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, f.picture);
      for (const [k, v] of Object.entries({ box, stage: [w, h], sharp: d, high: f.high, spare: SPARE, ...hole, ...rest }))
        if (places[k]) { const a = [v].flat(); gl[`uniform${a.length}f`](places[k], ...a); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    flat(c, { f, box: [x, y, w, h], alpha, show, through, far, hem: [from, to] }) {
      c.globalAlpha = alpha * show * (through ? far : 1);
      c.drawImage(f.image, x, y, w, h);
      if (!to) return;
      const g = c.createLinearGradient(0, y + from * w, 0, y + to * w);
      g.addColorStop(0, 'rgba(0, 0, 0, 0)');
      g.addColorStop(1, '#000');
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = g;
      c.fillRect(x, y + from * w, w, h - from * w + 1);
      c.globalCompositeOperation = 'source-over';
    }
  });
  const sheet = gl => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR']])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    return t;
  };
  function upload(gl, f) {
    gl.activeTexture(gl.TEXTURE0);
    if (f.picture) gl.deleteTexture(f.picture);
    f.picture = sheet(gl);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.image);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    f.map ||= windMap(f.strands, f.high);
    if (f.wind) return;
    f.wind = sheet(gl);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, f.map.wide, f.map.tall, 0, gl.RGBA, gl.UNSIGNED_BYTE, f.map.out);
  }

  async function load(f, file) {
    f.asked = file;
    const i = await picture(folder + file + '.avif', file === f.file);
    f.done = file;
    f.since ??= performance.now();
    if (!i || f.asked !== file) return;
    if (!f.dark) {
      const w = 80, h = Math.round(w * f.high), c = make('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(i, 0, 0, w, h);
      const d = x.getImageData(0, 0, w, h).data;
      f.dark = Float32Array.from(
        { length: w * h },
        (_, n) => { n *= 4; return d[n + 3] / 255 * (1 - (d[n] * .3 + d[n + 1] * .59 + d[n + 2] * .11) / 255); }
      );
      f.solid = Float32Array.from({ length: w * h }, (_, n) => d[n * 4 + 3] / 255);
      f.cells = [w, h];
    }
    // takes a while on a phone, so not in the middle of a change of scene
    f.map ||= windMap(f.strands, f.high);
    f.image = i;
    f.ready = true;
    waiting.add(f);
    changed(f.name);
  }
  // looks up one of the small maps at a place on the stage
  const look = (map, x, y, least) => {
    for (const { f, x: X, y: Y, w, burn, through, hole, hem } of shown) {
      const u = (x - X) / w, v = (y - Y) / w;
      if (u < 0 || v < 0 || u >= 1 || v >= f.high || through && !hole.covers(x, y)) continue;
      const [W, H] = f.cells,
        k = (1 - burn) * (hem ? smooth(hem[1], hem[0], y) : 1)
          * f[map][Math.min(H - 1, Math.floor(v * W)) * W + Math.floor(u * W)];
      if (k > least) return k;
    }
    return 0;
  };

  return {
    all,
    // px: how many real pixels wide she will be. The small picture comes first, the large one only where it is needed,
    // and not before everything else has been asked for. Says whether all is there
    want(name, px) {
      const f = all[name];
      if (!f) return true;
      const file = f.file + (px > f.size[0] * .62 ? '' : '-small');
      if (!f.asked) load(f, f.file + '-small');
      else if (f.ready && f.asked !== file && file === f.file && performance.now() - f.since > PAUSE) load(f, file);
      return f.done === file || f.done === f.file;
    },
    ready: name => !!all[name]?.ready,
    there: name => all[name]?.ready && all[name].there || 0,
    begin() { shown = []; },
    draw(
      name,
      { x, y, w, show = 1, alpha = 1, through = false, hole, far = 1 },
      { dt = 0, time = 0, gust = 0, push = [0, 0], light = [1, 1, 1], tint = [1, 1, 1], glow = .5, rim = .3, hem, side }
    ) {
      const f = all[name];
      if (!f?.ready || show <= .002) return;
      // when her picture has only just come, she comes out of the light
      f.there = Math.min(1, (f.there || 0) + dt / .7);
      show = Math.min(show, f.there);
      const h = w * f.high, burn = smooth(.72, .06, show);
      shown.unshift({ f, x, y, w, burn, show, through, hole, hem });
      paint({
        f,
        box: [x, y, w, h],
        show,
        time,
        gust,
        alpha,
        burn,
        through: +through,
        hole,
        far,
        push,
        light,
        tint,
        glow,
        rim,
        hem: hem ? hem.map(v => (v - y) / w) : [0, 0],
        side: side ? side.map(v => (v - x) / w) : [0, 0]
      });
    },
    // 0 where she is not or where she is light, 1 where she is black
    shade: (x, y) => look('dark', x, y, .02),
    covers: (x, y) => look('solid', x, y, .3),                       // how much of her is there at all
    glints(name) {
      const s = shown.find(s => s.f.name === name);
      return s ? { ...s, points: s.f.glints } : null;
    }
  };
}
