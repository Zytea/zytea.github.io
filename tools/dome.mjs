/* The observatory on the way to the Sky (tools/ends.mjs), worked out as a solid and seen from a little below. Its shutters are parts of their
   own, so they can slide open. All numbers are in units of the drawing: the dome has a radius of 84, and 0, 0 is the ground in the middle. */
const RAD = Math.PI / 180, sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD), n1 = v => +v.toFixed(1);
const LOW = 6;                                            // how much we look up to it, in degrees
const R = 84, WALL = 79, HIGH = 46, MID = HIGH + 5;       // the dome, the round wall under it, and where the middle of the dome is
const SLIT = -50, UP = 44;                         // the way the slit faces, and the height at which the telescope points: 3 across, 4 up

// from space (x to the right, y away from us, z up) to the paper
const put = ([x, y, z]) => [x, -(z * cos(LOW) - y * sin(LOW))];
const faces = ([x, y, z]) => -y * cos(LOW) - z * sin(LOW) > 0;
const round = (r, a, z) => [r * sin(a), -r * cos(a), z];  // a = 0 is towards us
const ball = (a, h, r = R) => [r * cos(h) * sin(a), -r * cos(h) * cos(a), MID + r * sin(h)];
const path = (points, close) => 'M' + points.map(p => put(p).map(n1).join(' ')).join('L') + (close ? 'Z' : '');
const steps = (from, to, n) => Array.from({ length: n + 1 }, (_, i) => from + (to - from) * i / n);

// light from the Milky Way at the right and behind, a little from the open sky, and none from us
const unit = v => { const l = Math.hypot(...v); return v.map(x => x / l); }, dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const SKY = unit([.80, -.05, .60]), BACK = unit([-.86, .30, .42]);
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
let seed = 5; const chance = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const shade = (normal, more = 0) => {
  const k = Math.min(1, .06 + .74 * Math.max(0, dot(normal, SKY)) ** 1.25 + .30 * Math.max(0, dot(normal, BACK)) ** 2 + (chance() - .5) * .045 + more);
  return k < .5 ? mix('#141c2a', '#56667f', k * 2) : mix('#56667f', '#d3dce8', k * 2 - 1);
};

export function dome() {
  const out = [];
  /* the wall: plates, a row of windows, a door with a lamp, a stair that winds up to the walk */
  for (const [a, b] of steps(-90, 90, 24).slice(1).map((v, i, all) => [i ? all[i - 1] : -90, v])) {
    const m = (a + b) / 2, side = unit([sin(m), -cos(m), 0]);
    out.push(`<path fill="${shade(side)}" d="${path([round(WALL, a, 0), round(WALL, b, 0), round(WALL, b, HIGH), round(WALL, a, HIGH)], true)}"/>`);
    if (Math.abs(m) < 80 && Math.round(m / 7.5) % 2 === 0) out.push(`<path fill="#0d131d" d="${path([round(WALL, a + 1.6, 27), round(WALL, b - 1.6, 27), round(WALL, b - 1.6, 34), round(WALL, a + 1.6, 34)], true)}"/>`);
  }
  out.push(`<path class="s" d="${steps(-90, 90, 24).map(a => path([round(WALL, a, 0), round(WALL, a, HIGH)])).join('')}${[12, 24, 37].map(z => path(steps(-90, 90, 30).map(a => round(WALL, a, z)))).join('')}"/>`);
  out.push(`<path class="w" d="${path([round(WALL, 9, 0), round(WALL, 15, 0), round(WALL, 15, 20), round(WALL, 9, 20)], true)}"/><path class="s" d="${path([round(WALL + 4, 6, 22), round(WALL + 4, 18, 22)])}"/>`);
  const turn = steps(-78, -14, 26);
  out.push(`<path class="l" d="${turn.map((a, i) => path([round(WALL, a, i * 1.72), round(WALL + 7, a, i * 1.72)])).join('')}${path(turn.map((a, i) => round(WALL + 7, a, i * 1.72)))}${path(turn.map((a, i) => round(WALL + 7, a, i * 1.72 + 8)))}${turn.filter((_, i) => i % 3 === 0).map((a, i) => path([round(WALL + 7, a, i * 3 * 1.72), round(WALL + 7, a, i * 3 * 1.72 + 8)])).join('')}"/>`);

  /* the dome: plates between ribs, each a little different */
  const rows = [0, 13, 27, 42, 58, 75, 90], ribs = steps(-90, 90, 20), r0 = steps(-90, 90, 36);
  for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < ribs.length - 1; i++) {
    const [a, b, h, k] = [ribs[i], ribs[i + 1], rows[j], rows[j + 1]], m = ball((a + b) / 2, (h + k) / 2), normal = unit([m[0], m[1], m[2] - MID]);
    if (!faces([m[0], m[1], m[2] - MID])) continue;
    const plate = [...steps(a, b, 2).map(v => ball(v, h)), ...steps(h, k, 2).slice(1).map(v => ball(b, v)), ...steps(b, a, 2).slice(1).map(v => ball(v, k)), ...steps(k, h, 2).slice(1, -1).map(v => ball(a, v))];
    const c = shade(normal); out.push(`<path fill="${c}" stroke="${c}" stroke-width=".5" d="${path(plate, true)}"/>`);
  }
  // a rim that closes the outline: from below the top of the dome is a little farther than its highest plates reach
  const limb = steps(0, 180, 60).map(v => [-R * cos(v), -(MID * cos(LOW) + R * sin(v))]);
  out.push(`<path class="s" d="${ribs.map(a => path(steps(0, 86, 14).map(h => ball(a, h)).filter(p => faces([p[0], p[1], p[2] - MID])))).join('')}${rows.slice(1, -1).map(h => path(steps(-90, 90, 40).map(a => ball(a, h)).filter(p => faces([p[0], p[1], p[2] - MID])))).join('')}"/>`);

  /* the slit: its sides are parallel, so it is not a piece between two ribs. What is behind it is lit */
  const D = [sin(SLIT), -cos(SLIT), 0], E = [cos(SLIT), sin(SLIT), 0], at = (s, h, r) => { const q = Math.sqrt(r * r - s * s); return [s * E[0] + q * cos(h) * D[0], s * E[1] + q * cos(h) * D[1], MID + q * sin(h)]; };
  const seen = (s, r, from = 1) => steps(from, 104, 40).map(h => at(s, h, r)).filter(p => faces([p[0], p[1], p[2] - MID])), W = 21;
  // where both sides have come to the outline of the dome, the edge follows it
  const ends = [seen(-W, R).at(-1), seen(W, R).at(-1)].map(p => { const [x, y] = put(p); return Math.atan2(-y - MID * cos(LOW), x) / RAD; });
  const flat = pts => pts.map(p => put(p).map(n1).join(' ')), brow = steps(ends[0], ends[1], 6).map(v => [n1(R * cos(v)), n1(-(MID * cos(LOW) + R * sin(v)))].join(' '));
  const hole = 'M' + [...flat(seen(-W, R)), ...brow, ...flat(seen(W, R).reverse())].join('L') + 'Z';
  out.push(`<clipPath id="slit"><path d="${hole}"/></clipPath><path class="in" d="${hole}"/><g clip-path="url(#slit)">`);
  out.push(`<path class="r" d="${steps(8, 88, 8).map(h => path([at(-W - 6, h, R * .86), at(W + 6, h, R * .86)])).join('')}${[-9, 0, 9].map(s => path(seen(s, R * .86))).join('')}"/>`);
  /* the telescope: a middle piece, eight struts, the ring in front and the small mirror in it */
  const A = [cos(UP) * D[0], cos(UP) * D[1], sin(UP)], N = [-sin(UP) * D[0], -sin(UP) * D[1], cos(UP)];
  const ring = (far, r, n = 36) => steps(0, 360, n).map(v => [0, 1, 2].map(i => A[i] * far + r * (cos(v) * E[i] + sin(v) * N[i]) + (i === 2 ? MID - 6 : 0)));
  const [low, top] = [ring(26, 17, 8), ring(80, 15, 8)];
  out.push(`<path class="t" d="${path(ring(0, 18), true)}${path(ring(26, 18), true)}"/><path class="t o" d="${path(ring(80, 15))}${path(ring(76, 15))}${path(ring(52, 16))}${low.slice(0, 8).map((p, i) => path([p, top[i]]) + path([p, top[(i + 1) % 8]])).join('')}${path([ring(80, 15, 4)[0], ring(80, 15, 4)[2]])}${path([ring(80, 15, 4)[1], ring(80, 15, 4)[3]])}"/><path class="t" d="${path(ring(80, 4, 14), true)}"/></g>`);
  out.push(`<path class="k" d="${hole}"/>`);
  /* the two shutters. To close they slide along E, which is a straight way on the paper too */
  const way = put(E), one = side => {
    const near = side * W, far = side * (W + 23), r = R * 1.035, parts = [];
    for (const [h, k] of steps(0, 96, 12).slice(1).map((v, i, all) => [i ? all[i - 1] : 0, v])) {
      const m = at((near + far) / 2, (h + k) / 2, r); if (!faces([m[0], m[1], m[2] - MID])) continue;
      const c = shade(unit([m[0], m[1], m[2] - MID]), .05); parts.push(`<path fill="${c}" stroke="${c}" stroke-width=".5" d="${path([at(near, h, r), at(far, h, r), at(far, k, r), at(near, k, r)], true)}"/>`);
    }
    const lines = steps(0, 96, 24).map(h => [at(near, h, r), at(far, h, r)]).filter(([p]) => faces([p[0], p[1], p[2] - MID]));
    parts.push(`<path class="s" d="${lines.map(l => path(l)).join('')}"/><path class="e" d="${path(seen(near, r, 0))}"/><path class="s" d="${path(seen(far, r, 0))}${path(seen((near + far) / 2, r, 0))}"/>`);
    return `<g class="shut" style="--by:${n1(-side * W * way[0])}px ${n1(-side * W * way[1])}px">${parts.join('')}</g>`;
  };
  out.push(`<g clip-path="url(#ball)">${one(-1)}${one(1)}</g>`);

  /* the walk round the dome, with a railing, and what carries it */
  const walk = steps(-96, 96, 48), z = HIGH - 1, far = WALL + 12;
  out.push(`<path class="b" d="${steps(-84, 84, 14).map(a => path([round(WALL, a, z - 9), round(far - 2, a, z)])).join('')}"/>`);
  out.push(`<path fill="#1d2738" d="${path([...walk.map(a => round(far, a, z)), ...walk.slice().reverse().map(a => round(far, a, z + 2.4))], true)}"/><path class="l" d="${path(walk.map(a => round(far, a, z + 2.4)))}${[6.4, 10.4].map(h => path(walk.map(a => round(far, a, z + h)))).join('')}${steps(-90, 90, 30).map(a => path([round(far, a, z + 2), round(far, a, z + 10.4)])).join('')}"/>`);

  /* the houses beside it: a low one with two lit windows, a mast with a wind wheel, and a small dome that is shut */
  const box = (x, w, h, d = 0) => `<path fill="${mix('#141c2a', '#56667f', .5 + d)}" d="M${x} 1v${-h}h${w}v${h}z"/><path class="s" d="M${x} ${-h / 2}h${w}"/><path class="l" d="M${x - 2} ${1 - h}h${w + 4}"/>`;
  const small = 27, sx = -146, sz = -17, plates = steps(-90, 90, 12);
  const houses = box(140, 46, 19, .16) + box(74, 70, 28)
    + `<path fill="#0d131d" d="${[90, 101, 130, 152].map(x => `M${x} ${x > 144 ? -14 : -21}h7v6h-7z`).join('')}"/><path class="w" d="M112 -21h7v6h-7zM163 -14h7v6h-7z"/>`
    + `<path class="l" d="M136 -27v-36M133 -50h6M131 -60h10M131 -60v-3M141 -60v-3M96 -27v-6h10v6M113 -27v-4h5v4M168 -18v-12M165 -30h6"/>`
    + `<path fill="${mix('#141c2a', '#56667f', .3)}" d="M${sx - 25} 1v${sz - 1}h50v${-sz + 1}z"/>`
    + plates.slice(1).map((b, i) => { const m = (plates[i] + b) / 2, c = shade(unit([sin(m), -cos(m), .5]), .03), arc = a => steps(0, 90, 8).map(h => [sx + small * cos(h) * sin(a), sz - small * sin(h)].map(n1).join(' ')); return `<path fill="${c}" stroke="${c}" stroke-width=".4" d="M${arc(plates[i]).join('L')}L${arc(b).reverse().join('L')}Z"/>`; }).join('')
    + `<path class="s" d="${plates.map(a => 'M' + steps(0, 90, 8).map(h => [sx + small * cos(h) * sin(a), sz - small * sin(h)].map(n1).join(' ')).join('L')).join('')}M${sx - 28} ${sz}h56"/>`;
  const start = [0, 1, 2].map(i => A[i] * 86 + (i === 2 ? MID - 6 : 0)), from = put(start).map(n1);
  return {
    from,                                                 // where the light of the laser leaves it
    svg: `<svg class="far-dome" viewBox="-190 -150 380 160" aria-hidden="true"><defs><linearGradient id="lit" x1="0" y1="1" x2=".3" y2="0"><stop stop-color="#ffd7a3"/><stop offset=".45" stop-color="#ff9a5c"/><stop offset="1" stop-color="#8f3f2b"/></linearGradient><clipPath id="ball"><path d="M${limb.map(p => p.map(n1).join(' ')).join('L')}L${n1(R + 6)} ${n1(-MID + 8)}L${n1(R + 6)} ${n1(-HIGH + 6)}H${n1(-R - 6)}V${n1(-MID + 8)}Z"/></clipPath></defs>${houses}${out.join('')}<path class="rim" d="M${limb.map(p => p.map(n1).join(' ')).join('L')}"/></svg>`
  };
}
