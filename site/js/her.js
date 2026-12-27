/* The portrait, with wind in the hair. It needs two pictures: the cut-out painting, and a small grey map of what the wind may move
   (black stays still, white moves freely). Without WebGL the still picture is shown.

   edge    where she ends, 0..1 across the picture. The line that hangs from the signature draws her and takes her away
   smear   how wide a strip next to that edge is pulled out into threads
   gust    how hard the wind blows: it follows the scrolling */
import { shader, picture } from './gl.js';

const HAIR = `
uniform sampler2D p0, p1; uniform vec2 size, push; uniform float time, gust, edge, smear; out vec4 colour;
void main() {
  vec2 v = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / size;
  float from = edge - smear; if (smear > .001 && v.x > from) v.x = from + (v.x - from) * .045;
  float w = texture(p1, v).r, back = smoothstep(.42, .66, v.x);                        // in front of the face the hair falls, behind it streams
  vec2 way = mix(vec2(1., .12), vec2(-.42, .9), back); float wave = mix(v.y * 8.5, (v.x * .8 + v.y) * 7.5, back);
  v += way * w * ((.0085 + gust * .012) * sin(wave - time * 1.55) + (.0034 + gust * .006) * sin(wave * 2.35 - time * 2.7 + 1.3)) + vec2(-.05, -.022) * w * w * gust + push * w * .012;
  colour = v.x < 0. || v.y < 0. || v.x > 1. || v.y > 1. ? vec4(0) : texture(p0, v);
}`;

export function portrait(canvas, src, wind) {
  const sheet = shader(canvas, HAIR, [src, wind]), her = { ready: false, draw() {} };
  her.loaded = sheet.ready.then(async moving => {
    if (moving) her.draw = values => sheet.draw({ size: [canvas.width, canvas.height], ...values });
    else { const still = await picture(src), c = canvas.getContext('2d'); if (c) her.draw = () => c.drawImage(still, 0, 0, canvas.width, canvas.height); }
    her.ready = true;
  }).catch(() => {});
  return her;
}
