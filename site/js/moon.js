/* The Moon, near side, lit the way it is lit tonight. moon.avif is not a photograph but a map: how bright the ground is (red)
   and how it slopes (green and blue). The shader puts the Sun in its place and lets the hills throw shadows.

     moon.draw({ phase, tilt, grain })      phase: degrees from the Sun, 0 new, 90 first quarter, 180 full.  tilt: degrees clockwise.  grain: 0..1 */
import { PI, RAD, TAU, mod } from './draw.js';
import { shader } from './gl.js';

const DUST = `
uniform sampler2D p0; uniform vec2 size, turn; uniform vec3 sun, light, dark; uniform vec4 k; out vec4 o;  // k: exposure, share of dust law, earthshine, grain
vec3 slope(vec3 p, float lod) {                                       // gradient of the ground at p, in Moon radii per radian
  vec2 s = textureLod(p0, .5 + p.xy * vec2(.49609375, -.49609375), lod).gb * 2. - 1.;
  s = sign(s) * pow(abs(s), vec2(1.35)) * .62; float d = dot(s, p.xy);
  return vec3(s - p.xy * d / (1. + p.z), -d);
}
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main() {
  float R = min(size.x, size.y) * .5 - 1., rr; vec2 q = (gl_FragCoord.xy - size * .5) / R; rr = length(q);
  float a = clamp((1. - rr) * R + .5, 0., 1.); if (a <= 0.) { o = vec4(0); return; }
  q = vec2(q.x * turn.x - q.y * turn.y, q.x * turn.y + q.y * turn.x) / max(1., rr * 1.0005);
  float lod = max(0., log2(512. / R) - .35);
  vec3 p = vec3(q, sqrt(max(1e-5, 1. - dot(q, q)))), n = normalize(p - slope(p, lod) * smoothstep(0., .16, p.z));
  float al = textureLod(p0, .5 + q * vec2(.49609375, -.49609375), lod).r, h = dot(p, sun), c = dot(n, sun), v = max(n.z, .02), lit = step(0., c) * step(-.09, h);
  al *= al;
  if (lit > 0. && h < .42 && sun.z < .995) {                               // walk towards the Sun and see whether a hill stands in the way
    float s = 0., d = .00197, up = 0.;
    for (int i = 0; i < 30; i++) {
      s += d; vec3 g = normalize(p + sun * s); if (g.z <= 0.) break;
      up += dot(slope(g, max(lod, log2(d / .00197) * .8)), sun) * d; float w = s * .015 + .00012;
      lit = min(lit, clamp((s * h + .5 * s * s * (1. - h * h) - up + w) / (2. * w), 0., 1.)); d *= 1.075; if (lit <= 0.) break;
    }
  }
  c = max(c, 0.); lit = mix(lit, 1., smoothstep(.92, .995, sun.z));
  float e = al * (mix(c, 2. * c / (c + v), k.y) * lit * k.x + k.z);      // Lommel-Seeliger for the dust, a little Lambert for the slopes
  e = pow(clamp(e * (1. + e * .10) / (1. + e * .55) * 1.42, 0., 1.), .53);
  vec2 f = gl_FragCoord.xy; float g = hash(f) + hash(f + 71.7) + hash(floor(f * .5) + 13.1) - 1.5;
  e += g * k.w * .16 * (.30 + 2.6 * e * (1. - e));
  o = vec4(mix(dark, light, clamp(e, 0., 1.)), 1.) * a;
}`;

export function moonOn(canvas, src, { light = [.933, .945, .953], dark = [.09, .094, .11] } = {}) {
  const sheet = shader(canvas, DUST, [src], { raw: true }), moon = { draw() {} };
  moon.loaded = sheet.ready.then(ok => { moon.draw = ok ? lit : plain; });

  function lit({ phase = 90, tilt = 0, grain = .5 }) {
    const p = phase * RAD, t = tilt * RAD, off = Math.abs(180 - mod(phase, 360));                                        // off: how far from full
    sheet.draw({
      size: [canvas.width, canvas.height], turn: [Math.cos(t), Math.sin(t)], sun: [Math.sin(p), 0, -Math.cos(p)], light, dark,
      k: [1 + .75 * (1 - Math.exp(-((off / 70) ** 2))), Math.exp(-off / 62), .011 * (.5 + .5 * Math.cos(p)) ** 1.4, grain]
    });
  }
  function plain({ phase = 90, tilt = 0 }) { // without WebGL: a flat disc with the right part lit
    const c = canvas.getContext('2d'), r = canvas.width / 2, p = mod(phase, 360) * RAD; if (!c) return;
    c.setTransform(1, 0, 0, 1, r, r); c.clearRect(-r, -r, 2 * r, 2 * r); c.rotate(tilt * RAD); c.fillStyle = '#2a2c33'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
    const side = p < PI ? 1 : -1; c.fillStyle = '#e4e8ea'; c.beginPath(); c.arc(0, 0, r, -PI / 2, PI / 2, side < 0); c.ellipse(0, 0, r * Math.abs(Math.cos(p)), r, 0, PI / 2, -PI / 2, (Math.cos(p) > 0) === (side > 0)); c.fill();
  }
  return moon;
}
