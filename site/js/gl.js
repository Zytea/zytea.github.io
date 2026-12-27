/* The little WebGL that the portrait and the Moon share: one shader, drawn over a whole canvas.

     const sheet = shader(canvas, source, [picture, ...], options)
     await sheet.ready            false when this browser cannot do it
     sheet.draw({ name: number or [2, 3 or 4 numbers], ... })          sets the uniforms and draws

   The pictures arrive in the shader as sampler2D p0, p1, ... A lost graphics context comes back by itself. */
const VERTEX = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}';

export async function picture(src) { const i = new Image(); i.src = src; await i.decode(); return i; }

export function shader(canvas, source, pictures, { raw = false } = {}) {
  let gl, places, images, last;
  function build() {
    const program = gl.createProgram();
    for (const [type, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;\n' + source]]) {
      const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); gl.attachShader(program, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(program); gl.useProgram(program); gl.bindVertexArray(gl.createVertexArray());
    places = {}; const n = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const { name } = gl.getActiveUniform(program, i); places[name] = gl.getUniformLocation(program, name); }
    images.forEach((image, i) => {
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !raw); if (raw) gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);      // raw: the picture holds numbers, not colours
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image); gl.generateMipmap(gl.TEXTURE_2D);
      for (const [k, v] of [['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE'], ['MIN_FILTER', 'LINEAR_MIPMAP_LINEAR']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
      gl.uniform1i(places['p' + i], i);
    });
  }
  function draw(values) {
    last = values; if (!places || gl.isContextLost()) return;
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const [name, v] of Object.entries(values)) { const a = [v].flat(); gl[`uniform${a.length}f`](places[name] ?? null, ...a); }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const ready = (async () => {
    try {
      images = await Promise.all(pictures.map(picture));
      gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, preserveDrawingBuffer: true }); if (!gl) return false;
      build();
      canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { build(); if (last) draw(last); });
      return true;
    } catch (e) { console.warn('No WebGL picture here:', e.message || e); return false; }
  })();
  return { ready, draw };
}
