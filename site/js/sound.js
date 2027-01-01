/* The sound of Signal: five instruments and sixteen steps, made from oscillators and noise.
   Nothing sounds before a click: browsers want it so.

   Add a pattern by adding a line to SETS: its tempo, then 16 signs for each instrument in the order of "tracks".
   A dot is silence. For the drums any other sign is a stroke; Bass and Arp take 0 to 9, a note of the scale. The pattern
   Tonight stands nowhere: tonight() makes it from the sky.

   How each instrument is made is said twice: at the end of this file, and as numbers for the records in strokes.js. Change one,
   and change the other. What content/pages/signal.md says about the kick has to stay true as well. */
import { RAD, TAU, ZONE, clamp, mod } from './draw.js';
import { bodies } from './sky.js';

export const SETS = {
  'Trance': [138, 'x...x...x...x...', '....x.......x...', '..x...x...x...x.', '.00..00..33..22.', '0257520742574257'],
  'Techno': [134, 'x...x...x...x..x', '............x...', '..x...x...x..xx.', '...0..0....3..0.', '....5......7....'],
  'Drum and bass': [
    174, 'x.........x.....', '....x.......x..x', 'x.x.x.x.x.x.x.x.', '0..0......3...2.', '7.....5...3.....'
  ],
  // the name as a tune: how high it lies at each of sixteen steps, left to right
  'ZYTEA': [126, 'x...x...x...x...', '....x.......x...', '..x...x...x...x.', '0.......3.......', '9742566554455444'],
  'Tonight': null
};
export const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];                  // minor pentatonic, in semitones
const TILT = 23.44 * RAD;                                            // of the axis of the Earth
const CODE = /^#?(\d{2,3})((?:\/[.x0-9]{0,16}){5})$/;                // a pattern as text, for links
// out: what everything goes through. music: what Play has booked, so that Stop can turn it down. desk: where the
// stroke that is being made goes. doubt: the clock may have stopped, see rest()
let audio, out, music, desk, noise, grid = [], who = {}, timer = 0, next = 0, step = 0, queue = [], doubt = false;

/* The sky of this evening at nine as a pattern. The steps are the ring of the zodiac, once round from the Sun: first what
   shines in the evening, at the end what rises before the Sun. Everybody that one sees without a telescope sounds on the
   step where it stands; if somebody slower stands there already, on the next one that is free. The Sun is the ground note,
   Jupiter and Saturn are Bass, as in Kepler's Harmony of the World, and the others Arp: the further north, the higher.
   With the new Moon it starts at 80 beats a minute, and every day it gets one faster. "cast" says who sounds where, and
   how far round the ring they really are, in degrees from the first point of Aries */
function tonight(ms) {
  const sky = bodies((Math.floor((ms + ZONE) / 864e5) * 24 + 21) * 36e5 - ZONE), rows = [Array(16).fill('.'), Array(16).fill('.')], cast = [];
  for (const p of [sky[0], ...sky.slice(1, 7).reverse()]) {
    const low = /Sun|Jupiter|Saturn/.test(p.name), row = rows[low ? 0 : 1],
      north = Math.asin(Math.sin(p.lat) * Math.cos(TILT) + Math.cos(p.lat) * Math.sin(TILT) * Math.sin(p.lon)) / (28.6 * RAD);
    let i = Math.round(mod(p.lon - sky[0].lon, TAU) / TAU * 16) % 16;
    while (row[i] !== '.') i = (i + 1) % 16;
    row[i] = p.name === 'Sun' ? '0' : String(Math.round((clamp(north, -1, 1) + 1) / 2 * (low ? 5 : 9)));
    cast.push({ name: p.name, track: low ? 3 : 4, step: i, turn: mod(p.lon, TAU) / RAD });
  }
  return { cast, set: [80 + Math.floor(sky.phase / 360 * 34), 'x.....x...x.....', '....x.......x...', 'x.x.x.x.x.x.x.x.', ...rows] };
}

export const sound = {
  tracks: ['Kick', 'Snare', 'Hat', 'Bass', 'Arp'].map(name => ({ name })),
  sets: Object.keys(SETS),
  name: '',
  bpm: 0,
  playing: false,

  on: (track, i) => grid[track][i] !== '.',
  sign: (track, i) => grid[track][i],
  who: (track, i) => who[track * 16 + i] || '',                      // tonight: who sounds here
  cast: (ms = Date.now()) => tonight(ms).cast.sort((a, b) => a.step - b.step || a.track - b.track),
  load(name, ms = Date.now()) {
    const { cast = [], set } = SETS[name] ? { set: SETS[name] } : tonight(ms), [bpm, ...rows] = set;
    this.name = name;
    this.tempo(bpm);
    grid = rows.map(r => [...r]);
    who = Object.fromEntries(cast.map(c => [c.track * 16 + c.step, c.name]));
  },
  tempo(bpm) { this.bpm = Math.max(70, Math.min(180, bpm)); },
  // what is on goes off, and the other way round. sign: this instead, a dot or a note
  flip(track, i, sign = this.on(track, i) ? '.' : track < 3 ? 'x' : '025374'[i * 5 % 6]) {
    grid[track][i] = sign;
    delete who[track * 16 + i];
    this.name = '';
    if (this.on(track, i)) this.strike(track, sign);
  },
  // one stroke, now
  strike(track, note = 0) {
    start();
    audio.resume();
    strike(track, note, audio.currentTime + .01);
  },
  // without the silence at the end of each line, because a chat takes dots at the end of a link for its own
  code: () => [sound.bpm, ...grid.map(r => r.join('').replace(/\.+$/, ''))].join('/'),
  open(text) {
    const m = CODE.exec(text);
    if (!m) return false;
    this.name = '';
    who = {};
    this.tempo(+m[1]);
    grid = m[2].slice(1).split('/').map(r => [...r.padEnd(16, '.')]);
    return true;
  },

  // an iPhone stops all sound when somebody calls: then the next touch means "go on"
  toggle() { if (this.playing && audio.state === 'running') this.stop(); else this.play(); },
  play() {
    if (this.playing) this.stop();
    start();
    audio.resume();
    // an iPhone that is switched to silent plays it too
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
    music = audio.createGain();
    music.connect(out);
    this.playing = true;
    step = 0;
    queue = [];
    next = audio.currentTime + .06;
    timer = setInterval(plan, 25);
    plan();
  },
  stop() {
    this.playing = false;
    clearInterval(timer);
    queue = [];
    // what is booked already runs out unheard
    const last = music;
    last?.gain.setTargetAtTime(0, audio.currentTime, .03);
    setTimeout(() => last?.disconnect(), 2500);
    if (navigator.audioSession) navigator.audioSession.type = 'auto';
  },
  // an iPhone may bring a page back with a clock that stands still for good, and then nothing sounds any more
  rest() { doubt = !!navigator.audioSession; },
  position() { // where the hand stands, 0 to 16
    const now = heard(), last = queue.findLast(q => q.at <= now);
    return last ? last.step + Math.min(1, (now - last.at) / last.long) : 0;
  }
};
sound.load('Trance');

// what leaves the loudspeaker now was made a moment ago: with headphones without a wire that is a fifth of a second
const heard = () => audio.currentTime - (audio.outputLatency || 0);

// the timer is not exact, the audio clock is: every 25 ms, book whatever comes in the next 120 ms
function plan() {
  while (next < audio.currentTime + .12) {
    const long = 15 / sound.bpm;
    if (next > audio.currentTime - .03)
      for (const k of [0, 1, 2, 3, 4]) if (sound.on(k, step)) strike(k, grid[k][step], next, music);
    queue.push({ step, at: next, long });
    step = (step + 1) % 16;
    next += long;
  }
  if (queue.length > 64) queue.splice(0, queue.length - 64);
}

function start() {
  // the next touch makes a new one. While a finger is drawing it does not count as a touch, and a new clock would not run
  if (audio && !(doubt && navigator.userActivation?.isActive)) return;
  audio?.close();
  doubt = false;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  out = audio.createDynamicsCompressor();
  out.threshold.value = -14;
  out.ratio.value = 5;
  const volume = audio.createGain();
  volume.gain.value = .56;                                           // all eighty steps at once still stay below 1
  out.connect(volume).connect(audio.destination);
  noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function envelope(at, attack, decay, peak) {
  const g = audio.createGain();
  g.gain.setValueAtTime(.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + attack);
  g.gain.exponentialRampToValueAtTime(.0001, at + attack + decay);
  g.connect(desk);
  return g;
}
function filter(type, q, at, from, to, long) {
  const f = audio.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(from, at);
  if (to) f.frequency.exponentialRampToValueAtTime(to, at + long);
  return f;
}
function hiss(at, hz, decay, peak, type) {
  const s = audio.createBufferSource();
  s.buffer = noise;
  s.connect(filter(type, .8, at, hz)).connect(envelope(at, .001, decay, peak));
  s.start(at, Math.random() * .5, decay + .05);
}
function tone(type, at, long, hz, to, glide) {
  const o = audio.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(hz, at);
  if (to) o.frequency.exponentialRampToValueAtTime(to, at + glide);
  o.start(at);
  o.stop(at + long);
  return o;
}

const INSTRUMENTS = [
  (n, at) => {
    tone('sine', at, .4, 155, 43, .11).connect(envelope(at, .001, .30, 1));
    hiss(at, 2600, .012, .3, 'highpass');
  },
  (n, at) => {
    hiss(at, 1900, .16, .42, 'bandpass');
    tone('triangle', at, .2, 230, 150, .08).connect(envelope(at, .001, .10, .35));
  },
  (n, at) => hiss(at, 8200, .045, .24, 'highpass'),
  (n, at) => tone('sawtooth', at, .25, 43.65 * 2 ** (SCALE[n] / 12)).connect(filter(
    'lowpass', 9, at, 900, 130, .16
  )).connect(envelope(at, .004, .17, .55)),
  (n, at) => {
    for (const cents of [0, 7]) {
      const o = tone('sawtooth', at, .3, 349.2 * 2 ** (SCALE[n] / 12)),
        g = envelope(at, .003, .20, .10),
        echo = audio.createDelay(1),
        soft = audio.createGain();
      o.detune.value = cents;
      o.connect(filter('lowpass', 1, at, 4200, 700, .2)).connect(g);
      echo.delayTime.value = 45 / sound.bpm;
      soft.gain.value = .32;
      g.connect(echo).connect(soft).connect(desk);
    }
  }
];
const strike = (track, sign, at, to = out) => { desk = to; INSTRUMENTS[track](+sign || 0, at); };
