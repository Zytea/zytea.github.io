/* The rooms. Every scene is a place on board, painted once and lit here: a room breathes with its daylight and moves
   a little with the pointer. When you leave it, the next one opens inside the line that travels with you, like a
   porthole, and its edge is light.

   To give a scene another room, put the picture into site/img twice (name.avif about 2200 wide, name-small.avif half
   of that) and change its line here.
     file       its name in site/img
     at, phone  which part of the picture stays when the window has another shape: 0 left or top, 1 right or bottom.
                phone: the same for tall windows
     colour     how much of its colour it keeps
     air        how much light lies over all of it
     mist       the colour of the light on the floor, and of the haze behind the text
     haze       where that haze lies: a direction (right, down), where it begins and where it is full, both in parts
                of the window, and how thick it is
     tall       the same for tall windows
     narrow     the same for windows in which the words reach into what one looks at. How far they do (reach, 0..1)
                is for main.js to say
     walk       the same on the page of her paintings, where the words stand beside her
     dusk       1 when the lines and letters in front of it must be light
     deep       what one sees when one leaves the room upwards, as in Sky: one night after the other, and from which
                step to which each of them lasts. Then: inside of the line, where the real stars are, painted ones go
                that are smaller than such a part of the width. While you move away the old night shrinks into the
                line, and the next one is all round it */
import { clamp, mix, picture, smooth } from './draw.js';

export const ROOMS = {
  home: {
    file: 'hall',
    at: [.3, .2],
    phone: [.17, .1],
    colour: .74,
    air: .13,
    mist: [247, 250, 254],
    haze: [1, 0, .5, .84, .34],
    tall: [0, 1, .34, .6, .92],
    walk: [1, 0, .44, .74, .8],
    dusk: 0
  },
  repos: {
    file: 'archive',
    at: [.2, .55],
    phone: [.12, .5],
    colour: 1,
    air: 0,
    mist: [247, 250, 254],
    haze: [1, 0, .2, .56, .42],
    tall: [0, 1, -.3, .1, .74],
    dusk: 0
  },
  writing: {
    file: 'reading',
    at: [.2, .5],
    phone: [.18, .4],
    colour: .85,
    air: 0,
    mist: [247, 250, 254],
    haze: [1, 0, .38, .57, .74],
    tall: [0, 1, .1, .4, .8],
    dusk: 0
  },
  ship: {
    file: 'air',
    at: [.5, .7],
    phone: [.72, .7],
    colour: 1,
    air: 0,
    mist: [244, 249, 255],
    haze: [0, 1, 0, 1, 0],
    walk: [1, 0, .46, .82, .5],
    dusk: 0
  },
  signal: {
    file: 'music',
    at: [.45, .5],
    phone: [.42, .5],
    colour: .86,
    air: 0,
    mist: [253, 249, 241],
    haze: [1, 0, .6, .82, .5],
    tall: [0, 1, .5, .74, .84],
    walk: [-1, 0, -.56, -.26, .84],
    dusk: 0
  },
  now: {
    file: 'clock',
    at: [1, .32],
    phone: [.715, .3],
    colour: .96,
    air: 0,
    mist: [84, 56, 58],
    haze: [-1, 0, -.47, -.17, .74],
    tall: [0, 1, .46, .7, .86],
    narrow: [-1, 0, -.6, -.3, .94],
    walk: [-1, 0, -.52, -.2, .72],
    dusk: 1
  },
  models: {
    file: 'museum',
    at: [.45, .4],
    phone: [.36, .3],
    colour: .9,
    air: .06,
    mist: [247, 250, 254],
    haze: [-.8, -.6, -.5, -.1, .62],
    tall: [0, -1, -.44, -.2, .84],
    dusk: 0
  },
  sky: {
    file: 'dusk',
    at: [.8, .9],
    phone: [.98, 1],
    colour: 1,
    air: 0,
    mist: [20, 34, 82],
    haze: [-1, 0, -.4, 0, .25],
    tall: [0, -1, -.4, 0, .3],
    walk: [1, 0, .5, .9, .4],
    dusk: 1,
    deep: [['deep-stars', 0, 2.7, 280], ['deep-islands', 2.7, 4.65, 64], ['deep-web', 4.65, 6]]
  },
  // cabin.js turns the light down in the evening
  cabin: {
    file: 'cabin',
    at: [.4, .42],
    phone: [0, 0],
    colour: 1,
    air: 0,
    mist: [247, 250, 254],
    haze: [1, 0, .5, .92, .3],
    tall: [0, 1, .5, .64, 1],
    dusk: 0
  }
};
// In a tall window the words of some scenes stand over the upper part of the painting. So much of a light, or of a
// shade, lies behind them: most at the top, nothing at the depth given
export function veil(pen, L, colour, most, depth) {
  const to = [0, .2, .47, .73, 1], left = [1, .94, .76, .33, 0];
  if (L.phone)
    pen.ribbon(to.map(y => [L.w / 2, y * depth * L.h]), L.w + 4, i => [...colour, left[i] * most]);
}
// the shape of the pictures; how much larger than the window they are, so that they can move
const RATIO = 1672 / 941, SPARE = 1.05;

/* The opening between two rooms, for the shaders and for the page. It has the shape of the line, and half way (f =
   .5) it is the line. A ring that lies on the floor opens a little rounder */
export function porthole({ cx, cy, r, inc, roll }, f) {
  const cr = Math.cos(roll),
    sr = Math.sin(roll),
    si = Math.max(.34, Math.sin(inc)),
    open = Math.tan(Math.min(.9999, smooth(.03, .97, f)) * Math.PI / 2);
  return {
    ring: [cx, cy, r],
    lean: [cr, sr, si],
    open,
    covers(x, y) {
      const a = (x - cx) / r, b = (cy - y) / r;
      return Math.hypot(a * cr + b * sr, (b * cr - a * sr) / si) < open;
    }
  };
}
// so long, in ms, a small picture has been there before the large one is asked for: everything small comes first
export const PAUSE = 400;

// the same in a shader. rings: how far a place is from the middle of the line, 1 is the line itself. inside: how far
// it lies inside of the opening, in px. d: real pixels in one px
export const INSIDE = `
  uniform vec3 ring, lean;
  uniform float open;
  float rings(vec2 p) {
    vec2 q = (p - ring.xy) / ring.z * vec2(1, -1);
    return length(vec2(q.x * lean.x + q.y * lean.y, (q.y * lean.x - q.x * lean.y) / lean.z));
  }
  float inside(vec2 p, float d) {
    float far = rings(p);
    return (open - far) / max(fwidth(far) * d, 1e-5);
  }
`;

// where a room lies on a stage of w by h: { x, y, w, h }. A thing painted at u, v (0..1) is at x + u * w, y + v * h
export function roomAt(name, w, h, phone) {
  const [u, v] = ROOMS[name][phone ? 'phone' : 'at'],
    W = Math.max(w, h * RATIO) * SPARE * (phone && name === 'cabin' ? .66 : 1),
    H = W / RATIO;
  return { x: (w - W) * u, y: (h - H) * v, w: W, h: H };
}

const VERTEX = `#version 300 es
  void main() {
    gl_Position = vec4(gl_VertexID == 1 ? 3 : -1, gl_VertexID == 2 ? 3 : -1, 0, 1);
  }
`;
const FRAGMENT = `#version 300 es
  precision highp float;
  uniform sampler2D one, two, old, young;
  uniform vec4 boxOne, boxTwo, hazeOne, hazeTwo, boxOld, boxYoung;
  uniform vec3 gate;
  uniform vec3 size, mistOne, mistTwo;
  uniform vec2 keep, there, air, thick, dusk, sinks, calm;
  uniform float f, time;
  ${INSIDE} out vec4 colour;
  const vec3 GREY = vec3(.3, .59, .11), LIGHT = vec3(.972, .982, .996), NIGHT = vec3(.055, .105, .285);
  float chance(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float cloud(vec2 p) {
    vec2 i = floor(p), g = fract(p);
    g = g * g * (3. - 2. * g);
    return mix(mix(chance(i), chance(i + vec2(1, 0)), g.x), mix(chance(i + vec2(0, 1)), chance(i + 1.), g.x), g.y);
  }
  // a painted night. The line is a lens: inside of it only the colour of the night stays, and what shines in
  // the painting goes, if it is smaller than one of so many parts of its width. What shines in there has been measured
  vec3 painted(sampler2D t, vec2 u, float parts, float lens) {
    vec3 c = texture(t, u).rgb;
    if (parts < 1. || lens <= 0.) return c;
    float level = max(0., log2(float(textureSize(t, 0).x) / parts));
    vec2 s = vec2(.6, 1.) / parts;
    vec3 soft = .25 * (
      textureLod(t, u + s, level).rgb + textureLod(t, u - s, level).rgb
      + textureLod(t, u + vec2(s.x, -s.y), level).rgb + textureLod(t, u + vec2(-s.x, s.y), level).rgb
    );
    return mix(c, min(c, soft), lens);
  }
  // the night above a room that sinks. gate: how far the old night has shrunk, and how much of each picture has come
  vec3 night(vec2 p) {
    float far = rings(p), next = gate.x > 90. ? 0. : smoothstep(gate.x * .45, gate.x * 1.25 + .02, far);
    float lens = smoothstep(1.01, .95, far);
    vec3 a = mix(NIGHT, painted(old, (p - boxOld.xy) / boxOld.zw, calm.x, lens), gate.y),
      b = mix(NIGHT, painted(young, (p - boxYoung.xy) / boxYoung.zw, calm.y, lens), gate.z);
    // darker inside of the line, where the drawing is
    return mix(a, b, next) * mix(.76, .94, smoothstep(.5, 1.6, far));
  }
  vec3 room(sampler2D t, vec4 box, vec2 p, float k, float lit, vec4 haze, vec3 mist, float much, float sinks) {
    vec2 u = (p - box.xy) / box.zw;
    vec3 c = texture(t, vec2(u.x, abs(u.y))).rgb;  // over its upper edge it goes on as in a mirror
    c = mix(vec3(dot(c, GREY)), c, k);
    c = mix(c, LIGHT, lit);
    if (sinks * box.y > 0.) c = mix( c, night(p), smoothstep(.34, .02, u.y) * smoothstep(0., 90., box.y) );
    float high = size.y / size.z;
    c = mix(c, mist, much * smoothstep(haze.z, haze.w, dot(p, haze.xy)));
    return mix(c, mist, .74 * smoothstep(high - 150., high + 10., p.y));
  }
  vec3 burn(vec3 c, float k) {
    return LIGHT - (LIGHT - c) * pow(1. - k, 1. + 1.2 * dot(c, GREY));
  }  // too much light: what is bright goes first
  // a room whose picture is still on its way is light, or dark at dusk
  vec3 come(vec3 c, float k, float there, vec3 mist, float dusk) {
    return dusk > .5 ? burn(mix(mist, c, there), k) : burn(c, max(k, 1. - there));
  }
  void main() {
    vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size.z;
    float gone = inside(p, size.z), next = f <= 0. ? 0. : f >= 1. ? 1. : smoothstep(-34., 34., gone);
    vec3 c = vec3(0);
    if (next < 1.) c += (1. - next)
      * come(
         room(one, boxOne, p, keep.x, air.x, hazeOne, mistOne, thick.x, sinks.x),
        smoothstep(.1, 1., f) * .5,
        there.x,
        mistOne,
        dusk.x
      );
    if (next > 0.) c += next
      * come(
         room(two, boxTwo, p, keep.y, air.y, hazeTwo, mistTwo, thick.y, sinks.y),
        (1. - smoothstep(0., .9, f)) * .5,
        there.y,
        mistTwo,
        dusk.y
      );
    float edge = smoothstep(0., .1, f) * smoothstep(1., .9, f);
    c = mix(c, LIGHT, edge * (exp(-abs(gone) / 26.) * .8));
    c *= 1. + (cloud(p * .0021 + vec2(time * .031, time * .017)) - .5) * .05;  // clouds pass outside
    c += (chance(gl_FragCoord.xy * .017) - .5) * .022;  // the grain of the paper
    colour = vec4(c, 1);
  }
`;

export function rooms(pen, folder, changed = () => {}) {
  const all = {};
  let places, empty;
  for (const [name, r] of Object.entries(ROOMS)) all[name] = { ...r, name, there: 0 };
  const blank = { there: 0, dusk: 0, colour: 1, air: 0, mist: [247, 250, 254], haze: [1, 0, 2, 3, 0] };
  const paper = [247, 250, 254],
    number = v => [v].flat(),
    TALL = [0, 1, 0, 1, 0],
    // the haze in this window, and the same in its pixels
    hazeIn = (r, o) => o.phone ? r.tall || TALL
      : r.narrow && r.reach ? r.haze.map((v, i) => mix(v, r.narrow[i], r.reach))
      : r.haze,
    hazeOf = (r, o) => {
      const [x, y, from, to] = hazeIn(r, o), s = Math.abs(x) * o.w + Math.abs(y) * o.h;
      return [x, y, from * s, to * s];
    };

  // the nights of the room one leaves upwards: two of them at most, and how far the first one has shrunk
  const nights = (all.sky?.deep || []).map(([file, from, to, calm = 0]) => ({ file, from, to, calm, there: 0 }));
  function nightOf({ z = 0, w, h, dt = 1 }) {
    const i = Math.max(0, nights.findIndex(n => z < n.to || n === nights.at(-1))),
      n = nights[i],
      // the next one opens half a step before its time
      late = i && z < n.from + .42,
      early = nights[i + 1] && z > n.to - .3,
      [a, b] = late ? [nights[i - 1], n] : [n, early ? nights[i + 1] : n],
      k = a === b ? 0 : smooth(a.to - .3, a.to + .42, z);
    // one moves away: every night is large when it comes and smaller when it goes
    const box = ({ from, to }) => {
      const s = mix(1.5, 1.02, clamp((z - from + .3) / (to - from + .72), 0, 1)),
        W = Math.max(w, h * RATIO) * s,
        H = W / RATIO;
      return [(w - W) * .62, (h - H) * .5, W, H];
    };
    for (const n of new Set([a, b])) if (n.image) n.there = Math.min(1, n.there + dt / 1.2);
    return { a, b, boxA: box(a), boxB: box(b), gate: [a === b ? 99 : 5 * (1 - k) ** 2.2, a.there, b.there] };
  }

  const paint = pen.host({
    build(gl, make) {
      make(VERTEX, FRAGMENT, (program, at) => {
        places = { ...at, program, none: gl.createVertexArray() };
        gl.uniform1i(places.one, 0);
        gl.uniform1i(places.two, 1);
        gl.uniform1i(places.old, 2);
        gl.uniform1i(places.young, 3);
        empty = sheet(gl, null);
      });
      for (const r of [...Object.values(all), ...nights]) r.sheet = r.old = null;
    },
    draw(gl, o) {
      gl.bindVertexArray(places.none);
      gl.useProgram(places.program);
      gl.disable(gl.BLEND);
      const { a, b, gate, boxA, boxB } = nightOf(o);
      [o.one, o.two, a, b].forEach((r, i) => {
        gl.activeTexture(gl.TEXTURE0 + i);               // first, because a new picture takes this place at once
        if (r.image && !r.sheet) {
          r.sheet = sheet(gl, r.image, !!r.calm);
          if (r.old) gl.deleteTexture(r.old);            // the small picture has done its work
          r.old = null;
        }
        gl.bindTexture(gl.TEXTURE_2D, r.sheet || empty);
      });
      const u = {
        boxOne: o.boxOne,
        boxTwo: o.boxTwo,
        size: [gl.drawingBufferWidth, gl.drawingBufferHeight, o.d],
        keep: [o.one.colour, o.two.colour],
        there: [o.one.there, o.two.there],
        air: [o.one.air, o.two.air],
        dusk: [o.one.dusk, o.two.dusk],
        sinks: [o.one, o.two].map(r => +!!r.deep),               // on its page every other room stands still
        f: o.f,
        time: o.time,
        ring: o.hole.ring,
        lean: o.hole.lean,
        open: o.hole.open,
        gate,
        calm: [a.calm, b.calm],
        boxOld: boxA,
        boxYoung: boxB,
        hazeOne: hazeOf(o.one, o),
        hazeTwo: hazeOf(o.two, o),
        thick: [o.one, o.two].map(r => hazeIn(r, o)[4]),
        mistOne: o.one.mist.map(v => v / 255),
        mistTwo: o.two.mist.map(v => v / 255)
      };
      for (const [k, v] of Object.entries(u)) {
        const a = number(v);
        gl[`uniform${a.length}f`](places[k] ?? null, ...a);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.enable(gl.BLEND);
    },
    flat(c, o) {
      const r = o.f < .5 ? o.one : o.two, b = o.f < .5 ? o.boxOne : o.boxTwo;
      c.fillStyle = `rgb(${paper})`;
      c.fillRect(0, 0, o.w, o.h);
      const clear = Math.abs(o.f - .5) * 2;
      if (r.dusk) {
        c.globalAlpha = clear;
        c.fillStyle = `rgb(${r.mist})`;
        c.fillRect(0, 0, o.w, o.h);
        c.globalAlpha = 1;
      }
      if (!r.image) return;
      c.globalAlpha = r.there * clear;
      c.drawImage(r.image, ...b);
      c.globalAlpha = 1;
      const fade = (y, h, from, to) => {
        const g = c.createLinearGradient(0, y, 0, y + h);
        g.addColorStop(0, `rgba(${r.mist},${from})`);
        g.addColorStop(1, `rgba(${r.mist},${to})`);
        c.fillStyle = g;
        c.fillRect(0, y, o.w, h);
      };
      fade(o.h - 150, 150, 0, .74);
      // the haze behind the words, as in the shader
      const [x, y, from, to] = hazeOf(r, o), l = x * x + y * y, much = hazeIn(r, o)[4] * clear,
        g = c.createLinearGradient(x * from / l, y * from / l, x * to / l, y * to / l);
      for (let i = 0; i < 5; i++) g.addColorStop(i / 4, `rgba(${r.mist},${much * smooth(0, 1, i / 4)})`);
      c.fillStyle = g;
      c.fillRect(0, 0, o.w, o.h);
      if (r.deep && b[1] > 0) fade(b[1] - 1, b[3] * .4, 1, 0);    // it has sunk: its upper edge melts into the night
    }
  });
  // sizes: whether it is needed in smaller sizes, too
  function sheet(gl, image, sizes) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [
      ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR']
    ])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (image) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array(paper.concat(0)));
    if (sizes) {
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    return t;
  }
  async function load(r, file) {
    r.asked = file;
    const i = await picture(folder + file + '.avif', file === r.file);
    r.done = file;
    r.since ??= performance.now();
    if (!i || r.asked !== file) return;
    r.image = i;
    if (r.sheet) { r.old = r.sheet; r.sheet = null; }
    changed(r.name);
  }

  return {
    all,
    at: roomAt,
    // px: how many real pixels wide it will be. The small picture comes first, so that nobody waits long. Says
    // whether all is there
    want(name, px) {
      const r = all[name];
      if (!r) return true;
      if (!r.asked) load(r, r.file + '-small');
      else if (px > 1300 && r.image && r.asked !== r.file && performance.now() - r.since > PAUSE) load(r, r.file);
      return r.done === r.file || px <= 1300 && r.done === r.asked;
    },
    // the nights: the one at step z, and the next
    wantNight(z, px) {
      nights.forEach((n, i) => {
        if (z < (nights[i - 1]?.from ?? -1) || z > n.to + 1) return;
        if (!n.asked) load(n, n.file + '-small');
        else if (px > 1300 && n.image && n.asked !== n.file) load(n, n.file);
      });
    },
    ready: name => !!all[name]?.image,
    // o = { from, to, f, boxFrom, boxTo, hole: the opening, z: the step of Sky, time, dt, phone }. Without "from" the
    // next room opens in the light
    draw(o) {
      const one = all[o.from] || blank, two = all[o.to];
      for (const r of new Set([one, two])) if (r.image) r.there = Math.min(1, r.there + (o.dt || 1) / .9);
      const b = ({ x, y, w, h }) => [x, y, w, h];
      paint({ ...o, one, two, boxOne: b(o.boxFrom), boxTwo: b(o.boxTo) });
    },
    dusk: (from, to, f) => mix(all[from].dusk, all[to].dusk, smooth(.42, .58, f))
  };
}
