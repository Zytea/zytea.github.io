/* The deep sky on the page about me, as a great telescope sees it: every spot of light is a galaxy. It is drawn once, on canvases that then
   only move.

     await sky(layers)         layers: [{ canvas, all, one, fine }], from the farthest to the nearest. all: the list that field() or galaxy()
                               gives, one: pixels in a unit, fine: how many pixels are drawn for each of the page
     field(w, h, which, free)  what stands in a layer that is w by h units: 'far' many points, 'mid' small ones, 'near' a few large ones.
                               free: where words stand, one [x, y, right, bottom] after the other: nothing large is there
     galaxy(x, y, r, {...})    one of them: r is its radius, angle how it is turned, tilt how flat one sees it (1 from above),
                               kind 0 a spiral, 1 one seen from its edge, 2 a round smooth one, 3 a point, 4 a star of our own galaxy
                               wind how tightly its arms are wound, arms how many, warm 0 to 1, bright

   Without WebGL it gives false, and there is only the dark. */
import { chance } from './draw.js';
import { engine } from './shade.js';

export const galaxy = (x, y, r, { kind = 0, angle = 0, tilt = .6, seed = 1, bright = 1, warm = .3, arms = 2, wind = 3.2 } = {}) => [x, y, r, angle, kind, tilt, seed, bright, warm, arms, wind];

const SEEN = `#version 300 es
  layout(location = 0) in vec4 place;                    // x, y, radius, angle
  layout(location = 1) in vec4 looks;                    // kind, tilt, seed, how bright
  layout(location = 2) in vec3 more;                     // warm, arms, wind
  uniform vec2 field;
  uniform float fine;
  out vec2 at;
  flat out vec4 own;
  flat out vec3 also;
  flat out float size;
  void main() {
    at = (vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.) * 1.15;
    float c = cos(place.w), s = sin(place.w);
    vec2 p = place.xy + vec2(at.x * c - at.y * s, at.x * s + at.y * c) * place.z;
    own = looks;
    also = more;
    size = place.z * fine;
    gl_Position = vec4(p.x / field.x * 2. - 1., 1. - p.y / field.y * 2., 0, 1);
  }`;
const LIGHT = `#version 300 es
  precision highp float;
  in vec2 at;
  flat in vec4 own;
  flat in vec3 also;
  flat in float size;
  out vec4 colour;
  const vec3 IVORY = vec3(1., .86, .68), STEEL = vec3(.60, .74, .96), OLD = vec3(1., .68, .46);
  float toss(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float noise(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * f * (f * (f * 6. - 15.) + 10.);
    vec2 e = vec2(0., 1.);
    return mix(mix(mix(toss(i), toss(i + e.yxx), f.x), mix(toss(i + e.xyx), toss(i + e.yyx), f.x), f.y), mix(mix(toss(i + e.xxy), toss(i + e.yxy), f.x), mix(toss(i + e.xyy), toss(i + e.yyy), f.x), f.y), f.z);
  }
  // clouds within clouds, as fine as the picture is large
  float clouds(vec3 p) { float s = 0., a = .5; for (int i = 0; i < 6; i++) { if (float(1 << i) * 9. > size) break; s += a * (noise(p) - .5); p = p * 2.03 + 17.3; a *= .55; } return s + .5; }

  /* a spiral. Its plane is tilted, so what one sees is stretched again first. The arms are logarithmic spirals: turn is the angle that stays
     the same all along one of them, and clouds are drawn out along it. Where the gas runs into an arm lies dust, on the inner side */
  vec3 spiral(vec2 u, float q, float seed, float warm, float arms, float wind) {
    vec2 p = vec2(u.x, u.y / q);
    float r = length(p), lr = log(max(r, .012)), turn = atan(p.y, p.x) - wind * lr;
    // a small one is only a few pixels wide: there one guesses the arms more than one sees them
    float crisp = smoothstep(6., 90., size);
    vec3 along = vec3(cos(turn), sin(turn), 0.);
    float drawn = clouds(along * 2.3 + vec3(0., 0., lr * 5. + seed * 7.1)), fine = clouds(along * 7. + vec3(seed * 3.3, 0., lr * 17.)), knots = clouds(vec3(p * 21., seed * 5.7)), web = 1. - abs(2. * clouds(along * 11. + vec3(0., seed * 2.1, lr * 24.)) - 1.),
      phase = arms * turn + seed * 6. + (drawn - .5) * 4.4 * crisp, arm = mix(.42, pow(.5 + .5 * cos(phase), 1.7), .45 + .55 * crisp), lane = pow(.5 + .5 * cos(phase + 1.2 + (fine - .5) * 2.6), 2.8),
      edge = 1. - smoothstep(.5, 1.02, r + (drawn - .5) * .6), disc = exp(-r * 3.6) * edge, inner = smoothstep(.03, .2, r),
      glow = disc * (.42 + 2.3 * arm * (.12 + 1.7 * fine * fine * 1.6) * inner) + disc * 6.5 * pow(max(0., knots - .47) * 2.4, 2.2) * (.18 + arm) * inner,
      dust = clamp(inner * crisp * (lane * (.3 + 1.5 * fine) + .75 * pow(web, 7.) * smoothstep(.75, .3, r)), 0., .9),
      // the core is a ball: tilted, it stays rounder than the disc
      b = length(vec2(u.x, u.y / mix(q, 1., .62))), core = 2.6 * exp(-b * 24.) + .8 * exp(-b * 8.5);
    // on the near side the dust of the disc lies in front of the core
    float before = smoothstep(.0, .05, u.y) * (1. - smoothstep(.05, .3, u.y / q)) * (1. - q) * (.5 + fine) * crisp;
    vec3 tone = mix(mix(IVORY, OLD, warm * .7), mix(STEEL, IVORY, warm), smoothstep(.05, .42, r)), pink = vec3(1., .62, .66);
    vec3 light = tone * glow * 1.5 + pink * disc * 5. * pow(max(0., knots - .56) * 3.2, 3.) * arm * inner * crisp;
    light *= mix(vec3(1.), vec3(.34, .22, .16), dust);
    return light + mix(IVORY, OLD, warm * .6) * core * (1. - .7 * before);
  }
  // one that is seen from its edge: a spindle with a ball in the middle, and all along it a lane of dust
  vec3 edgeon(vec2 u, float seed, float warm) {
    float x = abs(u.x), ragged = clouds(vec3(u.x * 9., u.y * 40., seed * 9.)), y = u.y - .014 * sin(u.x * 3. + seed * 6.), high = .034 + .03 * exp(-x * 4.),
      disc = exp(-x * 2.7) * exp(-abs(y) / high) * (1. - smoothstep(.6, 1., x)) * (.75 + .6 * ragged), core = 1.7 * exp(-length(vec2(u.x, y * 1.55)) * 13.),
      off = (y + .004) / (.009 + .012 * ragged), lane = exp(-off * off) * (1. - smoothstep(.55, .92, x)) * (.55 + .8 * ragged);
    return (mix(mix(IVORY, OLD, warm), mix(STEEL, IVORY, warm), smoothstep(.1, .7, x)) * disc * 1.7 + mix(IVORY, OLD, warm * .7) * core) * mix(vec3(1.), vec3(.2, .12, .08), clamp(lane, 0., .92));
  }
  // a star that is much nearer than all of this: the mirror of the telescope gives it six long rays and two short ones
  vec3 star(vec2 u) {
    float l = length(u), s = 0.;
    for (int i = 0; i < 3; i++) { float a = 1.5708 + float(i) * 1.0472; vec2 d = vec2(cos(a), sin(a)); float far = abs(dot(u, d)), off = abs(dot(u, vec2(-d.y, d.x))); s += exp(-off * size * .9) * pow(max(0., 1. - far), 3.) / (1. + far * 9.); }
    s += .5 * exp(-abs(u.y) * size * .9) * pow(max(0., 1. - abs(u.x) * 2.6), 3.);
    return vec3(.93, .96, 1.) * (s * 1.5 + 1.6 * exp(-l * l * size * size * .06) + .1 * exp(-l * 9.));
  }
  void main() {
    int kind = int(own.x + .5);
    float r = length(at), warm = also.x;
    vec3 c;
    if (kind == 0) c = spiral(at, own.y, own.z, warm, also.y, also.z);
    else if (kind == 1) c = edgeon(at, own.z, warm);
    else if (kind == 2) { float e = length(vec2(at.x, at.y / own.y)); c = mix(IVORY, OLD, warm) * (1.5 * exp(-e * 16.) + .75 * exp(-e * 6.)) * (1. - smoothstep(.6, 1., e)); }
    else if (kind == 3) c = mix(STEEL, warm > .8 ? OLD : IVORY, warm) * exp(-dot(vec2(at.x, at.y / own.y), vec2(at.x, at.y / own.y)) * 5.);
    else c = star(at);
    c = (1. - exp(-c * own.w * 1.25)) * (1. - smoothstep(.98, 1.12, kind == 1 ? abs(at.x) : r));
    float a = max(c.r, max(c.g, c.b));
    colour = vec4(c, a);
  }`;

/* where they are. Chance puts them down, but the same every time; what is large stands where the picture wants it (about.js) */
export function field(w, h, which, free = []) {
  const dice = chance({ far: 21, mid: 26, near: 7 }[which]), out = [], taken = (x, y, r) => free.some(([left, top, right, bottom]) => x + r > left && x - r < right && y + r > top && y - r < bottom), turn = () => dice() * Math.PI;
  const many = Math.round(w * h / 1376000 * { far: 640, mid: 92, near: 9 }[which]);
  for (let i = 0; i < many; i++) {
    const x = dice() * w, y = dice() * h, kind = dice(), warm = dice() < .24 ? .7 + .3 * dice() : dice() * .45;
    if (which === 'far') out.push(galaxy(x, y, 1.4 + 5 * dice() ** 4, { kind: 3, angle: turn(), tilt: .35 + .65 * dice(), warm, bright: .2 + .8 * dice() ** 2.4 }));
    else {
      // one is made even where there is no room for it, so the others stay where they are
      const r = which === 'mid' ? 5 + 22 * dice() ** 3 : 26 + 34 * dice() ** 1.6, one = galaxy(x, y, kind < .3 && kind > .16 ? r * 1.25 : r, { kind: kind < .16 ? 2 : kind < .3 ? 1 : 0, angle: turn(), tilt: kind < .16 ? .6 + .4 * dice() : .24 + .72 * dice(), warm: kind < .16 ? .5 + .5 * warm : warm, seed: 1 + dice() * 9, bright: .55 + .5 * dice(), arms: dice() < .7 ? 2 : 3, wind: (dice() < .5 ? -1 : 1) * (2.2 + 1.6 * dice()) });
      if (!taken(x, y, r)) out.push(one);
    }
  }
  return out;
}

export async function sky(layers) {
  const sheet = document.createElement('canvas'), e = engine(sheet);
  if (!e) return false;
  const { gl } = e, light = e.program(SEEN, LIGHT);
  await e.ready();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const [i, n, from] of [[0, 4, 0], [1, 4, 16], [2, 3, 32]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, from); gl.vertexAttribDivisor(i, 1); }
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  for (const { canvas, all, one, fine = 1 } of layers) {
    const w = Math.round(canvas.clientWidth * fine), h = Math.round(canvas.clientHeight * fine);
    if (!w || !h) continue;
    // one layer to a picture, so that the page can go on scrolling in between
    await new Promise(requestAnimationFrame);
    Object.assign(sheet, { width: w, height: h });
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    light({ field: [w / fine / one, h / fine / one], fine: one * fine });
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(all.flat()), gl.STREAM_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, all.length);
    Object.assign(canvas, { width: w, height: h });
    canvas.getContext('2d').drawImage(sheet, 0, 0);
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}
