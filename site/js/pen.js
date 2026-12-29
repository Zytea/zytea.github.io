/* A pen that draws with the graphics chip. An ordinary canvas looks the same, but at the size of a whole window a
   plain laptop manages 16 pictures a second with it, and 90 with this. Everything is collected in one list of small
   quads and drawn in one go; each quad smooths its own edge.

     const pen = penOn(canvas)
     pen.begin(width, height, sharpness)                an empty sheet, measured in CSS pixels
     pen.alpha = .5                                     for everything that follows
     pen.line([[x, y], ...], width, colour)             a line through points
     pen.area([[x, y], ...], colour, smooth)            an area. All of it must be visible from its middle
     pen.strip(points, others, colour)                  what lies between two lines with the same number of points
     pen.ribbon([[x, y], ...], width, colour, soft)      a line whose width and colour may change on the way: give a
                                                         function of the point's number. soft: only its glow
     pen.dot(x, y, radius, colour)                      pen.glow(x, y, radius, colour) is the soft one
     pen.text(text, weight, at, right, down, colour, halo, align)       letters on a plane: right and down say where
                                                                        one letter height leads
     pen.round(picture, x, y, radius, turn)             a round picture, turned
     pen.fade(from, to)                                 takes away what is there so far: nothing above the height
                                                        "from", everything below "to"
     pen.host(painter)                                  lets something else paint on the same canvas, see rooms.js and
                                                        her.js
     pen.end()                                          and it is on the screen
     await pen.ready()                                  once, before the first picture

   A colour is '#rrggbb', 'rgba(...)' or [red, green, blue]. Where there is no WebGL, the same pen draws on an
   ordinary canvas. */
import { TAU, mix, smooth } from './draw.js';

// the halo round the letters, in letter heights
const FACE = '"Zalando Sans Expanded", "Noto Serif SC", "Songti SC", SimSun, serif', HALO = .34;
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
// solid: nothing lies behind this canvas, which saves the computer some work
export const penOn = (canvas, solid = false) => fast(canvas, solid) || plain(canvas);

// ---------- with the graphics chip
// quads at once; letter height, size and gaps of the sheet that holds letters and pictures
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
  in vec2 at;
  in vec3 shape;
  in vec4 ink;
  out vec4 colour;
  float inside(float d) {
    return clamp(.5 - d, 0., 1.);
  }  // d: how many pixels we are outside
  void main() {
    int kind = int(shape.z + .5);
    float k = 1.;
    if (kind == 7) {
      colour = texture(sheet, at, -.6) * ink.a;
      return;
    }  // a picture
    if (kind == 8) k = texture(sheet, at, -.6).r;
    else if (kind == 9) k = texture(sheet, at, -.6).g;  // letters, their halo
    else if (kind == 10) {
      k = max(0., 1. - length(at) / shape.x);
      k *= k;
    }
    else if (kind == 6) {
      k = max(0., 1. - abs(at.y) / shape.y);
      k *= k;
    }  // a glow, the glow of a line
    else if (kind == 5) k = inside(length(at) - shape.x);  // a dot
    // a line from -shape.x to shape.x, 2 * shape.y wide; 2: round at its start, 3: at its end, 4: at both
    else if (kind > 0) {
      float over = abs(at.x) - shape.x;
      bool soft = at.x < 0. ? kind == 2 || kind == 4 : kind > 2;
      k = soft ? inside(length(vec2(max(over, 0.), at.y)) - shape.y) : inside(abs(at.y) - shape.y) * inside(over);
    }
    k *= ink.a;
    colour = vec4(ink.rgb * k, k);
  }
`;

function fast(canvas, solid) {
  const gl = canvas.getContext('webgl2', { alpha: !solid, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  // a solid canvas is black until the first picture is painted. Nobody shall see that: it gets the colour behind it
  if (solid) {
    const ground = getComputedStyle(canvas.parentElement).backgroundColor;
    gl.clearColor(...numbers(ground).slice(0, 3).map(v => v / 255), 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
  }
  const room = new ArrayBuffer(MOST * 128),
    f = new Float32Array(room),
    u = new Uint32Array(room),
    sheet = document.createElement('canvas'),
    s = sheet.getContext('2d'),
    cells = new Map();
  [sheet.width, sheet.height] = SHEET;
  let n = 0, size, program, buffer, letters, d = 1, w = 1, h = 1, stale = true, x = GAP, y = GAP, row = 0, asked = [];
  const guests = [];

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
    back();
  }
  // Most browsers compile on the side and say when it is done, so that the page can be used meanwhile
  async function ready() {
    const side = gl.getExtension('KHR_parallel_shader_compile'),
      busy = () => !gl.isContextLost() && asked.some(([p]) => !gl.getProgramParameter(p, side.COMPLETION_STATUS_KHR));
    while (side && busy()) await new Promise(on => setTimeout(on, 8));
    take();
  }

  function build() {
    make(VERTEX, FRAGMENT, (p, places) => { program = p; size = places.size; });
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
    for (const g of guests) g.build(gl, make);
  }
  // after a guest has used the canvas
  const back = () => {
    gl.bindVertexArray(null);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, letters);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  };
  build();
  canvas.addEventListener('webglcontextlost', e => e.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => { build(); take(); });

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
  function full() { if (n >= MOST * 4) flush(); }
  function flush() {
    if (stale) {
      stale = false;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    if (n) {
      gl.bufferData(gl.ARRAY_BUFFER, f.subarray(0, n * 8), gl.DYNAMIC_DRAW);
      gl.drawElements(gl.TRIANGLES, n * 1.5, gl.UNSIGNED_SHORT, 0);
    }
    n = 0;
  }
  function cell(key, wide, high, paint) { // a place on the sheet for letters or a picture
    let c;
    if (x + wide + GAP > SHEET[0]) {
      x = GAP;
      y += row + GAP;
      row = 0;
    }
    row = Math.max(row, high);
    // the sheet is full: what is waiting is painted, and then it begins anew
    if (y + row > SHEET[1]) { flush(); pen.renew(); row = high; }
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

  const pen = {
    alpha: 1,
    begin(wide, high, sharp) {
      w = wide;
      h = high;
      d = Math.min(sharp, devicePixelRatio || 1);
      const W = Math.round(w * d), H = Math.round(h * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      n = 0;
      pen.alpha = 1;
      gl.viewport(0, 0, W, H);
      gl.uniform2f(size, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return pen;
    },
    end: flush,
    ready,
    // painter = { build(gl, make), draw(gl, o), flat(c, o) }. Gives back a function that paints it now, between what
    // was drawn before and what comes after
    host(painter) {
      guests.push(painter);
      painter.build(gl, make);
      return o => {
        flush();
        if (!gl.isContextLost()) painter.draw(gl, { ...o, w, h, d });
        back();
      };
    },
    settle: back,
    fade(from, to) {
      const n = 16, P = Array.from({ length: n + 2 }, (_, i) => [w / 2, i > n ? h + 99 : mix(from, to, i / n)]);
      flush();
      gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      pen.ribbon(P, w + 4, i => [0, 0, 0, smooth(0, 1, i / n)]);
      flush();
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    },
    // the letters look different now: the typeface has arrived
    renew() {
      cells.clear();
      s.clearRect(0, 0, ...SHEET);
      x = y = GAP;
      row = 0;
      stale = true;
    },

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
    strip(P, Q, colour) {
      const c = ink(colour);
      for (let i = 1; i < P.length; i++) four(P[i - 1], Q[i - 1], P[i], Q[i], c);
      pen.line(P, 0, colour);
      pen.line(Q, 0, colour);
    },
    ribbon(P, wide, colour, soft) {
      const W = typeof wide === 'function' ? wide : () => wide,
        C = typeof colour === 'function' ? i => ink(colour(i)) : (c => () => c)(ink(colour)),
        N = P.length - 1;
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
          [x, y] = P[i],
          kind = soft ? 6 : 1;
        if (i) {
          full();
          corner(ax, ay, 0, -o0 * d, 1e5, h0 * d, kind, c0);
          corner(x - nx, y - ny, 0, -out * d, 1e5, half * d, kind, c);
          corner(bx, by, 0, o0 * d, 1e5, h0 * d, kind, c0);
          corner(x + nx, y + ny, 0, out * d, 1e5, half * d, kind, c);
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
    glow(x, y, r, colour) { quad(x, y, r, 0, 0, r, 0, 0, r * d, r * d, r * d, 0, 10, ink(colour)); },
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
    },
    round(picture, x, y, r, turn) {
      const c = cells.get(picture) || cell(picture, 320, 320, () => s.drawImage(picture, -160, -160, 320, 320)),
        a = Math.cos(turn) * r,
        b = Math.sin(turn) * r;
      quad(x, y, a, b, -b, a, c.u, c.v, c.U, c.V, 0, 0, 7, ink('#ffffff'));
    }
  };
  return pen;
}

// ---------- without it
function plain(canvas) {
  const c = canvas.getContext('2d'),
    path = P => { c.beginPath(); P.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); },
    css = colour => typeof colour === 'string' ? colour : `rgb(${colour})`,
    set = colour => { c.globalAlpha = pen.alpha; c.fillStyle = c.strokeStyle = css(colour); };
  let w = 1, h = 1;
  const pen = {
    alpha: 1,
    ready() {},
    end() {},
    renew() {},
    settle() {},
    host: painter => o => {
      c.save();
      painter.flat?.(c, { ...o, w, h });
      c.restore();
    },
    fade(from, to) {
      const g = c.createLinearGradient(0, from, 0, to);
      for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(0,0,0,${smooth(0, 1, i / 8)})`);
      c.save();
      c.globalAlpha = pen.alpha;
      c.globalCompositeOperation = 'destination-out';
      c.fillStyle = g;
      c.fillRect(0, from, w, h - from);
      c.restore();
    },
    begin(wide, high, sharp) {
      w = wide;
      h = high;
      const d = Math.min(sharp, 1.5, devicePixelRatio || 1), W = Math.round(w * d), H = Math.round(h * d);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, w, h);
      c.lineJoin = 'round';
      pen.alpha = 1;
      return pen;
    },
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
    strip(P, Q, colour) { pen.area([...P, ...[...Q].reverse()], colour); },
    ribbon(P, wide, colour, soft) {
      if (soft) return;
      const at = i => css(typeof colour === 'function' ? colour(i) : colour);
      for (let i = 1; i < P.length; i++) {
        const a = at(i - 1), b = at(i);
        let to = b;
        if (a !== b) {
          to = c.createLinearGradient(...P[i - 1].slice(0, 2), ...P[i].slice(0, 2));
          to.addColorStop(0, a);
          to.addColorStop(1, b);
        }
        c.globalAlpha = pen.alpha;
        c.strokeStyle = to;
        c.lineWidth = typeof wide === 'function' ? wide(i) : wide;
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
    glow(x, y, r, colour) {
      const [a, b, e, k = 1] = numbers(colour), g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${a},${b},${e},${k})`);
      g.addColorStop(.5, `rgba(${a},${b},${e},${k * .25})`);
      g.addColorStop(1, `rgba(${a},${b},${e},0)`);
      c.globalAlpha = pen.alpha;
      c.fillStyle = g;
      c.fillRect(x - r, y - r, r * 2, r * 2);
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
    },
    round(picture, x, y, r, turn) {
      set('#fff');
      c.save();
      c.translate(x, y);
      c.rotate(turn);
      c.drawImage(picture, -r, -r, r * 2, r * 2);
      c.restore();
    }
  };
  return pen;
}
