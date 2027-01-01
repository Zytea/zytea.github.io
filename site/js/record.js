/* The record of Signal. It holds the tune that plays: a turn is one bar of sixteen steps, and each of its five grooves swings as one
   instrument sounds there (strokes.js). A groove is not one line but a bundle. The middle one swings as the sound does, the others the
   less the further away they are, so that a wave stands out like a fold. They are cut once for a tune, and from then on only turned.

   BANDS   how far out the grooves are, in the order of sound.tracks; 1 is the edge of the record (tools/signal.mjs reads them, too)
   WIDE    how far a groove reaches to each side of its middle line, SWING: how far that line swings
   NEEDLE  the direction in which the light lies that reads them: up on the slope of the signature
     record(disc, played, colours)  disc: the element that holds the canvas. played(k, sign): somebody has put a finger on the
                           groove of instrument k, or turns the record by hand and one of its sounds comes by. colours(): the
                           five lights of the tune. Gives back
       look()              cuts whatever is no longer true, one groove in each picture
       ahead()             the same while nothing else is going on, so that it is there when somebody comes to it
       run(at, dt)         a moment later. at: where the tune is, 0 to 16, or null. Says whether the record still moves by itself */
import { TAU, clamp, density, mix, mod, wrap } from './draw.js';
import { sound } from './sound.js';
import { RATE, strongest, stroke } from './strokes.js';
const { abs, atan2, cos, exp, floor, hypot, max, min, round, sin } = Math;

export const BANDS = [.94, .80, .665, .535, .41];
const NEEDLE = atan2(-.8, .6), WIDE = .052, SWING = .047, SIDE = 7;

// what one instrument plays in a whole bar. Whatever is still sounding at its end goes on at its beginning
function bar(k) {
  const long = 15 / sound.bpm * RATE, all = new Float32Array(round(16 * long)),
    add = (a, at, much) => { for (let i = 0; i < a.length; i++) all[(at + i) % all.length] += a[i] * much; };
  for (let i = 0; i < 16; i++) if (sound.on(k, i)) {
    const a = stroke(k, k > 2 ? +sound.sign(k, i) : 0), at = round(i * long);
    add(a, at, 1);
    if (k === 4) add(a, at + round(3 * long), .32);                                       // the echo of the Arp
  }
  return all;
}

export function record(disc, played, colours) {
  const page = disc.querySelector('canvas'), c = page.getContext('2d'), turning = disc.querySelectorAll('.turns'), still = matchMedia('(prefers-reduced-motion: reduce)'), cut = [];
  // turn: how far it has gone round. by: how far a hand has taken it from where the tune is, fast: how fast it still runs after that.
  // going: whether something plays, hold: what a hand has got hold of, passed: the step that lay under the needle last
  let size = 0, turn = 0, by = 0, fast = 0, going = false, hold = null, passed = 0;

  // one groove, on the place of the one before
  function engrave(k) {
    const R = size / 2, r = BANDS[k] * R, n = round(TAU * r / 1.5), wave = strongest(bar(k), n);
    c.setTransform(1, 0, 0, 1, R, R);
    c.save();
    c.beginPath();
    c.arc(0, 0, r + .066 * R, 0, TAU);
    c.arc(0, 0, r - .064 * R, TAU, 0, true);
    c.clip();
    c.clearRect(-R, -R, size, size);
    c.strokeStyle = colours()[k];
    c.lineJoin = 'round';
    for (let j = -SIDE; j <= SIDE; j++) {
      const near = 1 - abs(j) / (SIDE + 1), base = r + j / SIDE * WIDE * R, much = SWING * R * near ** 1.3;
      c.globalAlpha = .5 + .5 * near ** 2;
      c.lineWidth = R / 800 * (j ? 1.35 : 2.6);
      c.beginPath();
      for (let i = 0; i < n; i++) {
        const a = NEEDLE - i / n * TAU, q = base + clamp(wave[i], -1.15, 1.15) * much;
        c.lineTo(q * cos(a), q * sin(a));
      }
      c.closePath();
      c.stroke();
    }
    c.restore();
  }
  // after a new size all, after a new step one groove, after a new tempo all of them. Five at once would hold the page up, so each has a picture of its own
  let due = 0;
  function one() {
    const now = min(2200, round(disc.offsetWidth * density(2)));
    if (!now) return false;
    if (now !== size) { page.width = page.height = size = now; cut.length = 0; }
    for (let k = 0; k < 5; k++) {
      const is = sound.bpm + sound.code().split('/')[k + 1] + colours()[k];
      if (cut[k] !== is) { cut[k] = is; engrave(k); return true; }
    }
    return false;
  }
  function look() {
    cancelAnimationFrame(due);
    if (one()) due = requestAnimationFrame(look);
  }
  const quiet = globalThis.requestIdleCallback ?? (f => setTimeout(() => f({ timeRemaining: () => 50 }), 300));
  function ahead() {
    quiet(time => {
      if (time.timeRemaining() < 30) setTimeout(ahead, 250);                             // somebody scrolls, or something plays
      else if (one()) ahead();
    });
  }
  const show = () => { for (const e of turning) e.style.transform = `rotate(${turn.toFixed(4)}rad)`; };
  function run(at, dt) {
    const tune = at == null ? 0 : at / 16 * TAU;
    if (going !== (at != null)) { going = !going; by = turn - tune; }                    // it goes on from where it lies
    if (!hold) {
      by += fast * dt;
      fast *= exp(-dt * 2.6);
      if (going) by = mix(by, TAU * round(by / TAU), 1 - exp(-dt * 3));                  // and finds back to the tune
    }
    if (tune + by !== turn) { turn = tune + by; show(); }
    return abs(fast) > .02;
  }

  /* a hand. Dragging turns it, and whatever comes by the needle sounds; a tap plays the groove that lies there */
  const spot = e => {
    const b = disc.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1;
    return { far: hypot(x, y), a: atan2(y, x) };
  };
  const step = () => mod(floor(turn / TAU * 16 + 1e-6), 16);
  disc.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('button') || spot(e).far > 1) return;
    hold = { ...spot(e), id: e.pointerId, moved: 0, t: e.timeStamp };
    fast = 0;
    passed = step();
    disc.setPointerCapture(e.pointerId);
  });
  disc.addEventListener('pointermove', e => {
    if (!hold) return;
    const to = spot(e), d = wrap(to.a - hold.a), dt = max(.001, (e.timeStamp - hold.t) / 1000);
    hold.moved += abs(d) * to.far;
    hold.a = to.a;
    hold.t = e.timeStamp;
    if (hold.moved < .012) return;
    by += d;
    turn += d;
    fast = clamp(mix(fast, d / dt, .4), -14, 14);
    show();
    if (step() !== passed) {
      passed = step();
      for (let k = 0; k < 5; k++) if (sound.on(k, passed)) played(k, sound.sign(k, passed));
    }
  });
  const drop = e => {
    if (!hold) return;
    const { moved, far, t } = hold;
    hold = null;
    // whoever holds it still before letting go does not want it to run on, and neither does whoever wants less motion
    if (e.timeStamp - t > 90 || still.matches) fast = 0;
    if (e.type !== 'pointerup' || moved >= .012) return;
    const off = BANDS.map(b => abs(b - far)), k = off.indexOf(min(...off));
    fast = 0;
    if (off[k] < .075) played(k, k > 2 ? 3 : 0);
  };
  disc.addEventListener('pointerup', drop);
  disc.addEventListener('pointercancel', drop);
  return { look, ahead, run };
}
