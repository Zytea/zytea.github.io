// Every live drawing, without a browser: a canvas that draws nothing, but does not put up with a place that is no
// number
import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { kit } from '../site/js/plates/kit.js';

const COLOUR = /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%/e+-]+\)|hsla?\([^)]+\)|[a-z]+)$/i;
function canvas() {
  let name = '', calls = 0;
  const sound = (what, list) => {
      for (const v of list)
        if (typeof v === 'number') assert.ok(Number.isFinite(v), `${what} got a place that is no number: ${list}`);
    },
    own = { globalAlpha: 1 },
    light = what => (...a) => {
      sound(what, a);
      return {
        addColorStop(at, colour) {
          assert.ok(at >= 0 && at <= 1, `a colour stop at ${at}`);
          assert.match(String(colour), COLOUR);
        }
      };
    };
  const has = {
    measureText: t => ({ width: String(t).length * 7, actualBoundingBoxAscent: 9, actualBoundingBoxDescent: 3 }),
    createLinearGradient: light('a gradient'),
    createRadialGradient: (...a) => {
      assert.ok(a[2] >= 0 && a[5] >= 0, `a light with a negative size: ${a}`);
      return light('a light')(...a);
    },
    createConicGradient: light('a gradient'),
    createPattern: () => ({ setTransform() {} }),
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }),
    getLineDash: () => [],
    isPointInPath: () => false,
    isPointInStroke: () => false,
    canvas: { width: 800, height: 600 }
  };
  has.arc = (...a) => {
    sound('arc', a);
    assert.ok(a[2] >= 0, `a circle with a negative size: ${a[2]}`);
    calls++;
  };
  has.ellipse = (...a) => {
    sound('ellipse', a);
    assert.ok(a[2] >= 0 && a[3] >= 0, 'an ellipse with a negative size');
    calls++;
  };
  return {
    get calls() { return calls; },
    c: new Proxy(own, {
      get: (o, k) => {
        name = String(k);
        return k in has ? has[k] : k in o ? o[k] : (...a) => { calls++; sound(String(k), a.flat ? a.flat() : a); };
      },
      set: (o, k, v) => {
        if (k === 'fillStyle' || k === 'strokeStyle') {
          if (typeof v === 'string') assert.match(v, COLOUR, `${String(k)} = ${v}`);
        }
        if (typeof v === 'number') assert.ok(Number.isFinite(v), `${String(k)} = ${v}`);
        o[k] = v;
        return true;
      }
    })
  };
}
globalThis.Path2D = class {
  constructor() {
    return new Proxy({}, {
      get: () => (...a) => {
        for (const v of a)
          if (typeof v === 'number') assert.ok(Number.isFinite(v), 'a path got a place that is no number');
      }
    });
  }
};
globalThis.DOMMatrix ||= class {
  constructor(m = []) {
    for (const v of [m].flat()) if (typeof v === 'number') assert.ok(Number.isFinite(v), 'a turn that is no number');
    return new Proxy(this, { get: (o, k) => typeof k === 'string' && /^[a-z]$/.test(k) ? 1 : () => new DOMMatrix() });
  }
};
globalThis.OffscreenCanvas = class {
  constructor(w, h) {
    assert.ok(w > 0 && h > 0, `a hidden canvas of ${w} by ${h}`);
    this.width = w;
    this.height = h;
    this.own = canvas();
  }
  getContext() { return this.own.c; }
};
globalThis.ImageData ||= class {
  constructor(...a) {
    const own = typeof a[0] === 'object', [w, h] = own ? [a[1], a[2] ?? a[0].length / 4 / a[1]] : a;
    this.data = own ? a[0] : new Uint8ClampedArray(w * h * 4);
    this.width = w;
    this.height = h;
  }
};
globalThis.document ||= { createElement: () => new OffscreenCanvas(300, 150), fonts: { ready: Promise.resolve() } };

for (const file of fs.readdirSync('site/js/plates').filter(f => f !== 'kit.js'))
  test('the drawing ' + file.slice(0, -3), async () => {
    const { default: plate } = await import('../site/js/plates/' + file);
    assert.ok(plate.ratio > .4 && plate.ratio < 4, 'ratio');
    assert.ok(plate.label?.length > 20, 'it says in words what it shows');
    assert.equal(typeof plate.hint, 'string');
    // wide, usual, half, phone, narrow phone
    for (const [w, often] of [[1100, 8], [860, 64], [480, 24], [350, 64], [240, 16]]) {
      const h = w / plate.ratio,
        sheet = canvas(),
        k = kit(sheet.c),
        state = plate.start(),
        base = { w, h, still: false, small: w < 480, tap: false, pointer: null, drag: [0, 0], go() {} },
        show = more => plate.draw(k, state, { ...base, ...more });
      for (let n = 0; n < often; n++) show({ time: n * 40 / often, dt: .016 });
      for (let n = 0; n < 21; n++)
        show({
          time: 40 + n / 30,
          dt: 1 / 30,
          pointer: [w * (.5 + .45 * Math.cos(n * 1.7)), h * (.5 + .45 * Math.sin(n * 1.1))],
          drag: n % 3 ? [2 * n - 20, 12 - n] : [0, 0],
          tap: n % 7 === 0
        });
      for (const time of [90, 600, 7200]) show({ time, dt: .016 });
      assert.ok(sheet.calls > 100, 'it draws something');
      const calm = plate.start(), once = canvas(), kk = kit(once.c);
      for (let n = 0; n < 3; n++) plate.draw(kk, calm, { ...base, time: 0, dt: 0, still: true });
      assert.ok(once.calls > 30, 'it can be seen when nothing may move');
    }
  });
