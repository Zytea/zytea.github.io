/* Two pens that draw light with the graphics chip, on one canvas: what the back one draws lies behind what the front one
   draws, in whatever order they are used. An ordinary canvas looks nearly the same, but at the size of a whole window a
   plain laptop manages 16 pictures a second with it, and 90 with this. Everything is collected in two lists of small quads
   and drawn in one go; each quad smooths its own edge.

     const { back, front, ...sky } = pensOn(canvas)
     sky.begin(width, height, sharpness, melt)          an empty night, measured in CSS pixels. melt: [from, to, left, from, to,
                                                        left]: between the first two the picture comes out of the words on the
                                                        left, and between the other two it goes under the ruler on the right;
                                                        left says how much of it is left there
     pen.alpha = .5                                     for everything that follows
     pen.line([[x, y], ...], width, colour)             a line through points
     pen.area([[x, y], ...], colour, smooth)            an area. All of it must be visible from its middle
     pen.ribbon([[x, y], ...], width, colour, soft)     a line whose width and colour may change on the way: give a function
                                                        of the point's number. soft: only the light round it
     pen.dot(x, y, radius, colour)
     pen.glow(x, y, radius, colour)                     light round a point
     pen.haze([x, y], a, b, colour)                     the same on a plane: a and b lead from its middle to its edge
     pen.pool([x, y], a, b, colour, whole)              a round of darkness on a plane, whole as far as that, with a soft edge
     pen.light(x, y, size, colour)                      a light with eight points and a halo; size: how far its long ones reach
     pen.shade(x, y, radius, angle, towards, night)     the night side of a ball. The light comes from that angle on the
                                                        screen; towards: 1 from where we are, -1 from behind the ball
     pen.text(text, weight, at, right, down, colour, halo, align)       letters on a plane: right and down say where
                                                                        one letter height leads
     sky.end()                                          and it is on the screen
     await sky.ready()                                  once, before the first picture

   A colour is '#rrggbb', 'rgba(...)' or [red, green, blue, strength]. Where there is no WebGL, the same pens draw on an
   ordinary canvas. */
import { TAU, glint } from './draw.js';

// the halo round the letters, in letter heights; and how much of what lies behind a glow it covers: the rest shines through
const FACE = '"Mona Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif', HALO = .34, COVER = .42;
const known = new Map(),
  numbers = s => {
    if (typeof s !== 'string') return s;
    let c = known.get(s);
    if (!c)
      known.set(
        s,
        c = s[0] === '#' ? [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g).map(Number)
      );
    return c;
  };
export const pensOn = canvas => fast(canvas) || plain(canvas);

// ---------- with the graphics chip
// quads in one list; letter height, size and gaps of the sheet that holds the letters
const MOST = 12000, EM = 64, SHEET = [1024, 1536], GAP = 8;
const VERTEX = `#version 300 es
  uniform vec2 size;
  layout(location=0) in vec2 place;
  layout(location=1) in vec2 inner;
  layout(location=2) in vec3 form;
  layout(location=3) in vec4 colour;
  out vec2 at;
  out vec3 shape;
  out vec4 ink;
  void main() {
    at = inner;
    shape = form;
    ink = colour;
    gl_Position = vec4(place / size * vec2(2, -2) + vec2(-1, 1), 0, 1);
  }
`;
const FRAGMENT = `#version 300 es
  precision highp float;
  uniform sampler2D sheet;
  uniform vec4 melt;
  uniform vec2 rest;
  in vec2 at;
  in vec3 shape;
  in vec4 ink;
  out vec4 colour;
  float inside(float d) {
    return clamp(.5 - d, 0., 1.);
  }  // d: how many pixels we are outside
  float soft(float d) {
    d = max(0., 1. - d);
    return d * d;
  }  // light round a point or a line: d is 0 in the middle and 1 where it ends
  // one ray of a light: l long to both sides, w thick in its middle, both against its size; px: how many pixels that is
  float ray(vec2 p, float l, float w, float px) {
    p = abs(p);
    float thick = w * pow(max(0., 1. - p.y / l), 1.8) * px;
    return clamp(thick - p.x * px + .5, 0., 1.) * min(1., thick * 1.8);
  }
  void main() {
    int kind = int(shape.z + .5);
    float k = 1., cover = 1., even = 0.;
    vec3 c = ink.rgb;
    if (kind == 8) k = texture(sheet, at, -.6).r;
    else if (kind == 9) k = texture(sheet, at, -.6).g;  // letters, their halo
    else if (kind == 10) {  // a glow
      k = soft(length(at));
      cover = shape.x;
      even = 1.;
    } else if (kind == 6) {  // the glow of a line
      k = soft(abs(at.y) / shape.y);
      cover = shape.x;
      even = 1.;
    } else if (kind == 12) {  // darkness with a soft edge
      k = 1. - smoothstep(shape.x, 1., length(at));
      even = 1.;
    } else if (kind == 7) {  // a light with eight points
      float far = length(at), px = shape.x;
      vec2 q = vec2(at.x + at.y, at.y - at.x) * .7071;
      float rays = max(max(ray(at, 1., .05, px), ray(at.yx, .64, .05, px)), max(ray(q, .33, .046, px), ray(q.yx, .33, .046, px)));
      rays = max(rays, inside((far - .06) * px));
      float halo = soft(far / .6) * .75 * (1. - rays);
      c = mix(vec3(1), ink.rgb, smoothstep(.03, .42, far)) * rays + mix(vec3(1), ink.rgb, smoothstep(0., .22, far)) * halo;
      k = 1.;
      cover = rays + halo * .4;
    } else if (kind == 11) {  // the night side of a ball, and on its day side the thin light of the edge
      float far = length(at), z = sqrt(max(0., 1. - far * far)), side = sqrt(max(0., 1. - shape.y * shape.y));
      float day = dot(vec3(at, z), vec3(cos(shape.x) * side, sin(shape.x) * side, shape.y));
      float whole = inside((far - 1.) / max(fwidth(far), 1e-4)), night = 1. - smoothstep(-.16, .4, day);
      k = whole;
      cover = night;
      c = ink.rgb * night + vec3(1) * pow(1. - z, 2.4) * smoothstep(.1, .8, day) * .5;
    } else if (kind == 5) k = inside(length(at) - shape.x);  // a dot
    // a line from -shape.x to shape.x, 2 * shape.y wide; 2: round at its start, 3: at its end, 4: at both
    else if (kind > 0) {
      float over = abs(at.x) - shape.x;
      bool curved = at.x < 0. ? kind == 2 || kind == 4 : kind > 2;
      k = curved ? inside(length(vec2(max(over, 0.), at.y)) - shape.y) : inside(abs(at.y) - shape.y) * inside(over);
    }
    k *= ink.a * mix(rest.x, 1., smoothstep(melt.x, melt.y, gl_FragCoord.x)) * mix(1., rest.y, smoothstep(melt.z, melt.w, gl_FragCoord.x));
    // a little noise, or one would see steps in wide, faint light
    even *= (fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.067111, .0058372)))) - .5) / 255. * step(.002, k);
    colour = vec4(c * k, k * cover) + even;
  }
`;

function fast(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const sheet = document.createElement('canvas'), s = sheet.getContext('2d'), cells = new Map();
  [sheet.width, sheet.height] = SHEET;
  let program, buffer, letters, places = {}, d = 1, w = 1, h = 1, stale = true, x = GAP, y = GAP, row = 0, asked = [];

  // A program for the chip. To compile one takes a small computer up to a second, so it is only asked for here. done
  // gets it later, together with the places of everything that can be set in it
  function make(vertex, fragment, done) {
    const p = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    asked.push([p, done]);
  }
  function take() {
    for (const [p, done] of asked.splice(0)) {
      if (gl.isContextLost()) return;
      if (!gl.getProgramParameter(p, gl.LINK_STATUS))
        throw Error(gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('') || gl.getProgramInfoLog(p));
      gl.useProgram(p);
      const places = {}, count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        const { name } = gl.getActiveUniform(p, i);
        places[name] = gl.getUniformLocation(p, name);
      }
      done(p, places);
    }
    again();
  }
  // Most browsers compile on the side and say when it is done, so that the page can be used meanwhile
  async function ready() {
    const side = gl.getExtension('KHR_parallel_shader_compile'),
      busy = () => !gl.isContextLost() && asked.some(([p]) => !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR));
    while (side && busy()) await new Promise(on => setTimeout(on, 8));
    take();
  }

  function build() {
    make(VERTEX, FRAGMENT, (p, all) => { program = p; places = all; });
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer = gl.createBuffer());
    [[2, gl.FLOAT, 0], [2, gl.FLOAT, 8], [3, gl.FLOAT, 16], [4, gl.UNSIGNED_BYTE, 28]].forEach((
      [count, type, from],
      i
    ) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, count, type, type !== gl.FLOAT, 32, from);
    });
    const order = new Uint16Array(MOST * 6);
    for (let i = 0; i < MOST; i++) order.set([0, 1, 2, 2, 1, 3].map(k => i * 4 + k), i * 6);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, order, gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, letters = gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    for (const [k, v] of [
      ['WRAP_S', 'CLAMP_TO_EDGE'],
      ['WRAP_T', 'CLAMP_TO_EDGE'],
      ['MIN_FILTER', 'LINEAR_MIPMAP_LINEAR']
    ])
      gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    const slant = gl.getExtension('EXT_texture_filter_anisotropic');
    if (slant) gl.texParameteri(gl.TEXTURE_2D, slant.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    stale = true;
  }
  const again = () => {
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, letters);
  };
  build();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { build(); take(); });

  // what waits in the two lists, that of the back pen first
  const lists = [];
  function flush() {
    if (stale) {
      stale = false;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    for (const list of lists) list.flush();
  }
  function cell(key, wide, high, paint) { // a place on the sheet for letters
    let c;
    if (x + wide + GAP > SHEET[0]) {
      x = GAP;
      y += row + GAP;
      row = 0;
    }
    row = Math.max(row, high);
    // the sheet is full: what is waiting is painted, and then it begins anew
    if (y + row > SHEET[1]) {
      flush();
      cells.clear();
      s.clearRect(0, 0, ...SHEET);
      x = y = GAP;
      row = high;
    }
    s.save();
    s.translate(x + wide / 2, y + high / 2);
    paint();
    s.restore();
    stale = true;
    cells.set(
      key,
      c = {
        u: (x + wide / 2) / SHEET[0],
        v: (y + high / 2) / SHEET[1],
        U: wide / 2 / SHEET[0],
        V: high / 2 / SHEET[1],
        wide,
        high
      }
    );
    x += wide + GAP;
    return c;
  }

  function penWithList() {
    const room = new ArrayBuffer(MOST * 128), f = new Float32Array(room), u = new Uint32Array(room);
    let n = 0;
    const list = {
      flush() {
        if (n) {
          gl.bufferData(gl.ARRAY_BUFFER, f.subarray(0, n * 8), gl.DYNAMIC_DRAW);
          gl.drawElements(gl.TRIANGLES, n * 1.5, gl.UNSIGNED_SHORT, 0);
        }
        n = 0;
      },
      empty() { n = 0; }
    };
    lists.push(list);
    const full = () => { if (n >= MOST * 4) flush(); };
    const ink = colour => {
      const c = numbers(colour);
      return ((c[3] ?? 1) * pen.alpha * 255 + .5 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
    };
    const corner = (x, y, a, b, p, q, kind, c) => {
      const i = n++ * 8;
      f[i] = x;
      f[i + 1] = y;
      f[i + 2] = a;
      f[i + 3] = b;
      f[i + 4] = p;
      f[i + 5] = q;
      f[i + 6] = kind;
      u[i + 7] = c;
    };
    // a quad round x, y with half its length as a and half its width as b. Inside it counts from -U, -V to U, V round
    // u, v
    const quad = (x, y, ax, ay, bx, by, u, v, U, V, p, q, kind, c) => {
      full();
      corner(x - ax - bx, y - ay - by, u - U, v - V, p, q, kind, c);
      corner(x + ax - bx, y + ay - by, u + U, v - V, p, q, kind, c);
      corner(x - ax + bx, y - ay + by, u - U, v + V, p, q, kind, c);
      corner(x + ax + bx, y + ay + by, u + U, v + V, p, q, kind, c);
    };
    const four = (a, b, e, g, c) => {
      full();
      for (const [x, y] of [a, b, e, g]) corner(x, y, 0, 0, 0, 0, 0, c);
    };

    const pen = {
      alpha: 1,
      line(P, wide, colour) {
        const c = ink(colour), half = wide / 2, out = half + 1 / d;
        for (let i = 1; i < P.length; i++) {
          const [ax, ay] = P[i - 1], [bx, by] = P[i], dx = bx - ax, dy = by - ay, long = Math.hypot(dx, dy);
          if (long < 1e-4) continue;
          const far = (long / 2 + out) / long;
          quad(
            (ax + bx) / 2,
            (ay + by) / 2,
            dx * far,
            dy * far,
            -dy / long * out,
            dx / long * out,
            0,
            0,
            (long / 2 + out) * d,
            out * d,
            long / 2 * d,
            half * d,
            1 + (i > 1) + 2 * (i < P.length - 1),
            c
          );
        }
      },
      area(P, colour, smooth = true) {
        const c = ink(colour), N = P.length;
        if (N === 4) four(P[0], P[1], P[3], P[2], c);
        else {
          const m = [0, 0];
          for (const p of P) { m[0] += p[0] / N; m[1] += p[1] / N; }
          for (let i = 0; i < N; i += 2) four(P[i], m, P[(i + 1) % N], P[Math.min(i + 2, N) % N], c);
        }
        if (smooth) pen.line([...P, P[0]], 0, colour);
      },
      ribbon(P, wide, colour, soft) {
        const W = typeof wide === 'function' ? wide : () => wide,
          C = typeof colour === 'function' ? i => ink(colour(i)) : (c => () => c)(ink(colour)),
          N = P.length - 1, kind = soft ? 6 : 1, long = soft ? COVER : 1e5;
        let ax, ay, bx, by, o0, h0, c0;
        for (let i = 0; i <= N; i++) {
          const p = P[i > 0 ? i - 1 : 0],
            q = P[i < N ? i + 1 : N],
            dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy) || 1,
            half = W(i) / 2,
            out = soft ? half : half + 1 / d,
            nx = -dy / l * out,
            ny = dx / l * out,
            c = C(i),
            [x, y] = P[i];
          if (i) {
            full();
            corner(ax, ay, 0, -o0 * d, long, h0 * d, kind, c0);
            corner(x - nx, y - ny, 0, -out * d, long, half * d, kind, c);
            corner(bx, by, 0, o0 * d, long, h0 * d, kind, c0);
            corner(x + nx, y + ny, 0, out * d, long, half * d, kind, c);
          }
          ax = x - nx;
          ay = y - ny;
          bx = x + nx;
          by = y + ny;
          o0 = out;
          h0 = half;
          c0 = c;
        }
      },
      dot(x, y, r, colour) {
        const R = r + 1 / d;
        quad(x, y, R, 0, 0, R, 0, 0, R * d, R * d, r * d, 0, 5, ink(colour));
      },
      glow(x, y, r, colour) { quad(x, y, r, 0, 0, r, 0, 0, 1, 1, COVER, 0, 10, ink(colour)); },
      haze([x, y], [ax, ay], [bx, by], colour) { quad(x, y, ax, ay, bx, by, 0, 0, 1, 1, COVER, 0, 10, ink(colour)); },
      pool([x, y], [ax, ay], [bx, by], colour, whole = .8) { quad(x, y, ax, ay, bx, by, 0, 0, 1, 1, whole, 0, 12, ink(colour)); },
      light(x, y, size, colour) { quad(x, y, size, 0, 0, size, 0, 0, 1, 1, size * d, 0, 7, ink(colour)); },
      shade(x, y, r, angle, towards, night) {
        const k = 1 + 1 / (r * d);
        quad(x, y, r * k, 0, 0, r * k, 0, 0, k, k, angle, towards, 11, ink(night));
      },
      text(text, weight, [x, y], [ax, ay], [bx, by], colour, halo, align) {
        const key = weight + text;
        let c = cells.get(key);
        if (!c) {
          s.font = `${weight} ${EM}px ${FACE}`;
          c = cell(key, Math.ceil(s.measureText(text).width + EM * HALO) + 4, Math.ceil(EM * (1 + HALO)) + 4, () => {
            // red: the letters, green: their halo
            s.textAlign = 'center';
            s.textBaseline = 'middle';
            s.lineJoin = 'round';
            s.lineWidth = EM * HALO;
            s.globalCompositeOperation = 'lighter';
            s.strokeStyle = s.fillStyle = '#0f0';
            s.strokeText(text, 0, 0);
            s.fillStyle = '#f00';
            s.fillText(text, 0, 0);
          });
        }
        const a = c.wide / 2 / EM, b = c.high / 2 / EM, to = align === 'left' ? a - HALO / 2 - 2 / EM : 0;
        for (const [kind, colour2] of [[9, halo], [8, colour]])
          quad(x + ax * to, y + ay * to, ax * a, ay * a, bx * b, by * b, c.u, c.v, c.U, c.V, 0, 0, kind, ink(colour2));
      }
    };
    return pen;
  }
  const back = penWithList(), front = penWithList();

  return {
    back,
    front,
    ready,
    begin(wide, high, sharp, [a = -2, b = -1, left = 1, e = 1e6, g = 2e6, right = 1] = []) {
      w = wide;
      h = high;
      d = Math.min(sharp, devicePixelRatio || 1);
      const W = Math.round(w * d), H = Math.round(h * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      for (const list of lists) list.empty();
      back.alpha = front.alpha = 1;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(places.size, w, h);
      gl.uniform4f(places.melt, a * d, b * d, e * d, g * d);
      gl.uniform2f(places.rest, left, right);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    end: flush
  };
}

// ---------- without it
function plain(canvas) {
  const c = canvas.getContext('2d'),
    path = P => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); },
    css = colour => typeof colour === 'string' ? colour : `rgb(${colour})`,
    set = colour => { c.globalAlpha = back.alpha; c.fillStyle = c.strokeStyle = css(colour); },
    // a round that changes from its middle to its edge, on any plane. stops: [where, how strong]
    round = ([x, y], [ax, ay], [bx, by], colour, stops) => {
      const [r, g, b, k = 1] = numbers(colour), fill = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      for (const [at, much] of stops) fill.addColorStop(at, `rgba(${r},${g},${b},${k * much})`);
      c.save();
      c.transform(ax, ay, bx, by, x, y);
      c.globalAlpha = back.alpha;
      c.fillStyle = fill;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    },
    SOFT = [0, .25, .5, .75, 1].map(t => [t, (1 - t) ** 2]);
  const back = {
    alpha: 1,
    line(P, wide, colour) {
      if (!wide) return;
      set(colour);
      c.lineWidth = wide;
      path(P);
      c.stroke();
    },
    area(P, colour) {
      set(colour);
      path(P);
      c.closePath();
      c.fill();
    },
    ribbon(P, wide, colour, soft) {
      const at = i => css(typeof colour === 'function' ? colour(i) : colour);
      for (let i = 1; i < P.length; i++) {
        const a = at(i - 1), b = at(i);
        let to = b;
        if (a !== b) {
          to = c.createLinearGradient(...P[i - 1].slice(0, 2), ...P[i].slice(0, 2));
          to.addColorStop(0, a);
          to.addColorStop(1, b);
        }
        c.globalAlpha = back.alpha * (soft ? .3 : 1);
        c.strokeStyle = to;
        c.lineWidth = (typeof wide === 'function' ? wide(i) : wide) * (soft ? .5 : 1);
        path([P[i - 1], P[i]]);
        c.stroke();
      }
    },
    dot(x, y, r, colour) {
      set(colour);
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    },
    glow(x, y, r, colour) { round([x, y], [r, 0], [0, r], colour, SOFT); },
    haze(at, a, b, colour) { round(at, a, b, colour, SOFT); },
    pool(at, a, b, colour, whole = .8) { round(at, a, b, colour, [[0, 1], [whole, 1], [1, 0]]); },
    light(x, y, size, colour) {
      back.glow(x, y, size * .6, colour);
      set('#ffffff');
      c.beginPath();
      glint(c, x, y, size);
      c.fill();
    },
    shade(x, y, r, angle, towards, night) {
      const [R, G, B, k = 1] = numbers(night), fill = c.createLinearGradient(x + r * Math.cos(angle), y + r * Math.sin(angle), x - r * Math.cos(angle), y - r * Math.sin(angle)), at = .5 + towards * .45;
      fill.addColorStop(Math.max(0, at - .15), `rgba(${R},${G},${B},0)`);
      fill.addColorStop(Math.min(1, at + .15), `rgba(${R},${G},${B},${k})`);
      set('#000000');
      c.fillStyle = fill;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.fill();
    },
    text(text, weight, [x, y], [ax, ay], [bx, by], colour, halo, align) {
      set(halo);
      c.save();
      c.transform(ax / 100, ay / 100, bx / 100, by / 100, x, y);
      c.font = `${weight} 100px ${FACE}`;
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.lineWidth = 100 * HALO;
      c.strokeText(text, 0, 0);
      c.fillStyle = css(colour);
      c.fillText(text, 0, 0);
      c.restore();
    }
  };
  // what the front pen draws waits until the back one has finished
  const waits = [], front = { alpha: 1 };
  for (const name of Object.keys(back)) if (name !== 'alpha') front[name] = (...what) => { waits.push([name, what, front.alpha]); };
  return {
    back,
    front,
    ready() {},
    begin(w, h, sharp) {
      const d = Math.min(sharp, 1.5, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      c.lineJoin = 'round';
      waits.length = 0;
      back.alpha = front.alpha = 1;
    },
    end() {
      for (const [name, what, alpha] of waits.splice(0)) { back.alpha = alpha; back[name](...what); }
      back.alpha = 1;
    }
  };
}
