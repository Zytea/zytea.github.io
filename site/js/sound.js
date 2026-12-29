/* The sound of Signal: five instruments and sixteen steps, made from oscillators and noise.
   Nothing sounds before a click: browsers want it so.

   Add a pattern by adding a line to SETS: its tempo, then 16 signs for each instrument in the order of "tracks".
   A dot is silence. For the drums any other sign is a stroke; Bass and Arp take 0 to 9, a note of the scale.

   How each instrument is made is said three times: at the end of this file, in the drawing plates/record.js and in
   the text content/pages/signal.md. Change one, and change the other two. */
const SETS = {
  'Trance': [138, 'x...x...x...x...', '....x.......x...', '..x...x...x...x.', '.00..00..33..22.', '0257520742574257'],
  'Techno': [134, 'x...x...x...x..x', '............x...', '..x...x...x..xx.', '...0..0....3..0.', '....5......7....'],
  'Drum and bass': [
    174, 'x.........x.....', '....x.......x..x', 'x.x.x.x.x.x.x.x.', '0..0......3...2.', '7.....5...3.....'
  ],
  // the name as a tune: how high it lies at each of sixteen steps, left to right
  'ZYTEA': [126, 'x...x...x...x...', '....x.......x...', '..x...x...x...x.', '0.......3.......', '9742566554455444']
};
const SCALE = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22];                  // minor pentatonic, in semitones
const CODE = /^#?(\d{2,3})((?:\/[.x0-9]{0,16}){5})$/;                // a pattern as text, for links
// out: what everything goes through. music: what Play has booked, so that Stop can turn it down. desk: where the
// stroke that is being made goes
let audio, out, music, desk, noise, grid = [], timer = 0, next = 0, step = 0, queue = [];

export const sound = {
  tracks: [
    { name: 'Kick', ink: 'ink' }, { name: 'Snare', ink: 'red' }, { name: 'Hat', ink: 'paper' },
    { name: 'Bass', ink: 'ink' }, { name: 'Arp', ink: 'blue' }
  ],
  sets: Object.keys(SETS),
  name: '',
  bpm: 0,
  playing: false,

  on: (track, i) => grid[track][i] !== '.',
  load(name) {
    const [bpm, ...rows] = SETS[name];
    this.name = name;
    this.tempo(bpm);
    grid = rows.map(r => [...r]);
  },
  tempo(bpm) { this.bpm = Math.max(70, Math.min(180, bpm)); },
  flip(track, i) {
    grid[track][i] = this.on(track, i) ? '.' : track < 3 ? 'x' : '025374'[i * 5 % 6];
    this.name = '';
    if (this.on(track, i)) this.strike(track, grid[track][i]);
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
    this.tempo(+m[1]);
    grid = m[2].slice(1).split('/').map(r => [...r.padEnd(16, '.')]);
    return true;
  },

  // an iPhone stops all sound when one looks at something else: then the next touch means "go on"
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
    music?.gain.setTargetAtTime(0, audio.currentTime, .03);
    if (navigator.audioSession) navigator.audioSession.type = 'auto';
  },
  position() { // where the hand stands, 0 to 16
    const now = audio.currentTime, last = queue.findLast(q => q.at <= now);
    return last ? last.step + Math.min(1, (now - last.at) / last.long) : 0;
  },
  struck(lit) { // sets lit[track * 16 + step] to 1 for everything that has just sounded
    for (const q of queue)
      if (!q.seen && q.at <= audio.currentTime) {
        q.seen = true;
        for (const k of q.tracks) lit[k * 16 + q.step] = 1;
      }
  }
};
sound.load('Trance');

// the timer is not exact, the audio clock is: every 25 ms, book whatever comes in the next 120 ms. Behind another tab
// Safari runs the timer once a second, so there it books more
function plan() {
  while (next < audio.currentTime + (document.hidden ? 1.6 : .12)) {
    const long = 15 / sound.bpm, tracks = [0, 1, 2, 3, 4].filter(k => sound.on(k, step));
    if (next > audio.currentTime - .03) for (const k of tracks) strike(k, grid[k][step], next, music);
    queue.push({ step, at: next, long, tracks });
    step = (step + 1) % 16;
    next += long;
  }
  if (queue.length > 64) queue.splice(0, queue.length - 64);
}

function start() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  out = audio.createDynamicsCompressor();
  out.threshold.value = -14;
  out.ratio.value = 5;
  const volume = audio.createGain();
  volume.gain.value = .62;
  out.connect(volume).connect(audio.destination);
  noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const d = noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  document.addEventListener('visibilitychange', () => {
    if (!sound.playing) return;
    if (!document.hidden) audio.resume();
    plan();
  });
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
