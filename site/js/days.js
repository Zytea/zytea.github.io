/* What is too rich for lines in the worlds of the Atlas: the Earth by night, the comet, and the stars as they turn round the
   Pole Star. Each is drawn once, piece by piece, on the frame of the paintings (1600 by 860, --f); the style sheet moves it. */
import { RAD, TAU, chance, density } from './draw.js';
import { constellations } from './sky.js';

const sized = (canvas, w, h, most = 1.6) => {
  const much = Math.min(density(most), 3400 / Math.max(canvas.offsetWidth, 1)), k = canvas.offsetWidth / w;
  canvas.width = Math.round(w * k * much);
  canvas.height = Math.round(h * k * much);
  const c = canvas.getContext('2d');
  c.scale(k * much, k * much);
  return c;
};
/* the work is cut into pieces. While the page rests, up to four of them are done before the window gets a new picture. While somebody scrolls it is one, and then
   two pictures without any, so that the page goes on smoothly in between. (The clock alone is not enough: what a script draws in a moment, the graphics card may
   need far longer for.) When the same canvas is drawn anew, what was still to do for the old one is dropped. The answer: whether it is finished */
const picture = () => new Promise(on => requestAnimationFrame(() => setTimeout(on)));
const inPieces = async (canvas, ...pieces) => {
  const own = canvas.now = {};
  let y = scrollY, since = performance.now(), done = 0;
  for (const piece of pieces) {
    if (canvas.now !== own) return false;
    piece();
    const moves = scrollY !== y;
    if (!moves && ++done < 4 && performance.now() - since < 12) continue;
    await picture();
    if (moves) await picture();
    y = scrollY;
    since = performance.now();
    done = 0;
  }
  return canvas.now === own;
};
// n times something, in so many pieces
const parted = (n, many, one) => Array.from({ length: many }, (_, k) => () => { for (let i = Math.round(n * k / many); i < Math.round(n * (k + 1) / many); i++) one(i); });
const glow = (c, x, y, r, ...stops) => {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
};

/* Halley in the evening: the Sun has just set below it, and out of its head stream two tails, away from the Sun. The one of gas is straight and blue, the
   one of dust stays behind a little, bends, grows wide and falls into fine streaks. Its head stands at 960, 500 on the frame, and the canvas is larger than
   that, because the comet moves. The light is worked out for every point, from how far it is from the head and how far aside, a few lines at a time */
export function comet(canvas) {
  const c = sized(canvas, 2048, 1290), any = chance(61), T = Float32Array.from({ length: 1024 }, any), { exp, sqrt, min, max } = Math,
    [X0, Y0, W, H] = [-170, -758, 1034, 930], q = min(1.1, canvas.width / 2048), w = Math.round(W * q), h = Math.round(H * q), o = Object.assign(document.createElement('canvas'), { width: w, height: h }).getContext('2d'), all = o.createImageData(w, h), d = all.data,
    n = x => { const i = Math.floor(x), t = x - i, a = T[i & 1023]; return a + (T[i + 1 & 1023] - a) * t * t * (3 - 2 * t); },
    WHITE = [246, 249, 253], NEAR = [252, 238, 216], FAR = [226, 204, 188], GAS = [158, 190, 232], A = -57 * RAD,
    // what only depends on how far it is from the head is worked out once
    by = f => Float32Array.from({ length: 1400 }, (_, r) => f(r)),
    head = by(r => min(1, 1.25 / (1 + (r / 8.5) ** 2) + .4 * exp(-r / 34) + .1 * exp(-r / 120)) * max(0, 1 - (r / 168) ** 2) ** 1.5), bend = by(r => .09 + .5 * (r / 960) ** 1.15), wide = by(r => .13 + 9 / max(r, 1) + .13 * r / 960),
    dusty = by(r => min(.97, 1.04 * exp(-((r / 480) ** .95)))), blue = by(r => .74 * exp(-((r / 520) ** 1.3)) * min(1, r / 40)), sway = by(r => .1 + .012 * (n(r / 130 + 500) - .5) * r / 300);
  const lines = (from, to) => {
    for (let j = from; j < to; j++) for (let i = 0; i < w; i++) {
      const x = X0 + i / q, y = Y0 + j / q, far = sqrt(x * x + y * y), r = far | 0, turn = y > 90 ? 9 : Math.atan2(y, x) - A, light = head[r];
      let dust = 0, gas = 0;
      if (turn > -1.2 && turn < 1.5) {
        // s: how far aside. On one side of the tail its edge is sharper than on the other
        const s = (turn - bend[r]) / wide[r], p = (turn + sway[r]) * far / (3.4 + far * .024);
        if (s > -1.6 && s < 2.8) {
          const fine = min(1, far / 260), g = s < 0 ? exp(-s * s * 2.6) : exp(-s * sqrt(s) * 1.1 * (1 + .1 * s));
          dust = dusty[r] * g * (1 + fine * (.85 * (n(s * 7 + far / 900 + 20) - .5) + .9 * (n(s * 19 + far / 500 + 90) - .5) + .6 * (n(s * 53 + 300) - .5)) + .16 * fine * (n(far / 60 + s * 4 + 8) - .5));
        }
        if (p > -3.4 && p < 3.4) gas = blue[r] * exp(-p * p / 2) * (.55 + .9 * n(p * 3.1 + far / 700 + 40));
      }
      const a = (1 - (1 - light) * (1 - max(0, dust)) * (1 - gas)) * 255 + any() - .5;
      if (a < .5) continue;
      const sum = light + dust + gas + 1e-6, much = min(1, far / 520), at = (j * w + i) * 4;
      for (let k = 0; k < 3; k++) d[at + k] = (WHITE[k] * light + (NEAR[k] + (FAR[k] - NEAR[k]) * much) * dust + GAS[k] * gas) / sum;
      d[at + 3] = a;
    }
  };
  return inPieces(canvas, ...Array.from({ length: 36 }, (_, k) => () => lines(Math.round(h * k / 36), Math.round(h * (k + 1) / 36))), () => {
    o.putImageData(all, 0, 0);
    c.drawImage(o.canvas, 224 + 960 + X0, 258 + 500 + Y0, W, H);
  });
}

/* An evening of the real stars within reach of the Pole Star, and between them as many small ones as the eye would see there.
   Every trail is as long as six hours: a quarter of a turn. The canvas is a square with the pole in its middle, and turns. The Pole Star itself is not in it,
   because it stands still (polar() in tools/days.mjs) */
export function trails(canvas) {
  const W = 2000, c = sized(canvas, W, W), luck = chance(88), colours = ['#ffffff', '#d5dfe6', '#a9bcc6', '#e9dcc4', '#8fa3ae', '#d9c0a2'];
  c.translate(W / 2, W / 2);
  c.lineCap = 'round';
  const all = constellations.flatMap(k => k.stars).map(s => ({ far: 90 - s.dec / RAD, turn: -s.ra, mag: s.mag })).filter(s => s.far > 2 && s.far < 86);
  for (let i = 0; i < 620; i++) all.push({ far: 3 + luck() ** .62 * 84, turn: luck() * TAU, mag: 3.6 + luck() * 2.6 });
  return inPieces(canvas, ...parted(all.length, 30, i => {
    const s = all[i], r = s.far * 11.4, long = 90 * RAD, colour = colours[Math.floor(luck() * colours.length)], g = c.createConicGradient(s.turn, 0, 0), much = Math.min(1, Math.max(.16, 1.15 - s.mag * .17));
    g.addColorStop(0, colour + '00');
    g.addColorStop(.25, colour);
    g.addColorStop(.2501, colour + '00');
    c.globalAlpha = much; c.strokeStyle = g; c.lineWidth = Math.max(1.1, 5.4 - s.mag * .95);
    c.beginPath(); c.arc(0, 0, r, s.turn, s.turn + long); c.stroke();
    if (s.mag < 3) glow(c, Math.cos(s.turn + long) * r, Math.sin(s.turn + long) * r, 26 - s.mag * 5, [0, '#fff'], [.3, colour + 'b0'], [1, colour + '00']);
  }));
}

const LAND = [
  // Europe and Asia, from Gibraltar along the Mediterranean to Suez, round Arabia and India, and back along the north
  '-5.4 36.1,-4.4 36.7,-2.2 36.7,-.7 37.6,-.5 38.3,.2 38.7,-.3 39.5,.9 40.7,2.2 41.4,3.3 42.3,3 43,4.6 43.4,5.9 43.1,7.3 43.7,8.9 44.4,10.2 43.8,10.5 42.9,12.2 41.8,13.5 41.2,14.3 40.8,15.3 40,16 39.3,15.7 38,16.1 37.9,17.1 39,16.5 39.7,17.2 40.4,18.3 39.8,18.5 40.2,16.9 41.1,15.9 41.6,16.2 41.9,14.2 42.5,13.5 43.6,12.3 44.4,12.4 45.4,13.7 45.6,13.9 44.8,14.4 45.3,15.2 44.1,16.4 43.5,18.6 42.3,19.5 41.5,19.4 40.4,20.7 38.9,21.4 38.2,21.7 36.8,22.5 36.4,23.2 36.5,22.8 37.5,23.1 37.9,24 37.7,24 38.2,23 39.2,22.7 40.3,23.4 40,24.3 40.1,24.4 40.9,26 40.8,26.2 40,26.1 39.5,26.8 39.1,26.3 38.3,27.2 37.7,27.4 37,28.2 36.7,29.6 36.2,30.6 36.8,32 36.5,32.8 36.1,34.6 36.8,36.1 36.6,35.8 35.5,35.6 34,34.9 32.7,34.4 31.5,33.8 31.1,32.4 31.2,32.5 30,34.3 27.8,35 29.5,35.7 27.3,38 24.1,39.1 21.5,42.5 16.9,43.2 13.3,45 12.8,54 17,59.8 22.5,56.7 24.4,56.3 26.2,55.2 25.2,53.5 24.2,51.6 24.7,51.2 26.1,50.2 25.7,50 26.8,48 29.4,49 30.3,50.8 28.9,54 26.6,56.8 27.1,58 25.6,66.6 25.2,68.3 23.4,72.8 19,77 8,87 21,98 15,105 10,122 31,135 48,143 59,180 66,180 72,113 76,80 73,68 69,54 68.6,44 68,40 64.6,35 64.5,33 66.7,41 66.8,36 69,26 71,15 68.5,11 64,5.2 62,5.2 59,7 58,10.6 59.3,11.8 57.7,12.9 55.5,14.6 56,16.5 56.8,18.9 59.7,17.3 61,18.5 63,22.2 65.7,25.3 65,21.4 62.6,21.4 60.8,25 60.1,30 60,24.7 59.5,24.3 57.2,21.6 57.5,21 55.4,19 54.4,16.5 54.5,14.3 53.9,12 54.2,10 54.8,10.6 57.6,8.2 56.9,8.6 54.6,8.5 53.6,5 53.3,3.4 51.4,1.6 50.9,.2 49.6,-1.8 49.7,-1.6 48.7,-4.7 48.4,-2.2 47.2,-1.2 45.8,-1.6 43.4,-8.2 43.7,-9.2 43,-8.8 41,-9.5 38.7,-8.9 37.1,-6.4 36.8',
  // Africa
  '-5.9 35.8,-5.3 35.8,-2.9 35.2,-.7 35.7,3 36.8,7.8 36.9,9.8 37.3,11 37,10.6 35.8,10.8 34.7,10.1 33.9,12.1 32.9,15.2 32.4,16.6 31.2,19.1 30.3,20.1 32.1,21.7 32.9,24 32,27.2 31.3,29.2 30.9,30.4 31.4,31.8 31.5,32.3 31.2,32.5 30,33.8 27.3,35.5 24,37.3 19.6,39.5 15.6,43.2 11.6,51.2 11.9,45.4 2,40 -5,40 -15,32 -29,18 -34,12 -17,9 -1,9 4,4 6.3,-7.5 4.4,-16.7 12.5,-17 21,-9.8 29.5,-9.7 31.5,-6.8 34.1',
  // the islands: Britain, Ireland, Iceland, Denmark, Sicily, Sardinia, Corsica, Crete, Cyprus, Mallorca
  '-5.7 50.1,-3.6 50.2,-2.4 50.6,.2 50.7,1.4 51.2,.6 51.5,1.7 52.5,.3 52.9,.1 53.6,-1.4 55,-2 55.8,-3.1 56,-2.1 57.2,-4.1 57.6,-3.1 58.6,-5 58.6,-5.9 57,-5.7 55.4,-4.9 55.9,-5 54.7,-3.4 54.9,-3.1 53.4,-4.6 53.3,-4.1 52.4,-5.3 51.9,-3 51.4,-4.5 51',
  '-7.4 55.3,-5.6 54.6,-6.1 53.3,-6.4 52.2,-9.8 51.5,-10.2 53.4,-10 54.2,-8.6 54.3', '-24 65.5,-22 66.4,-15 66.3,-13.6 65,-18.7 63.4,-22.6 63.9', '11.1 55.7,12.6 56.1,12.6 55.5,12 54.8,11.1 55.2',
  '12.5 38,15.6 38.2,15.1 36.7,13 37.5', '8.2 40.9,9.2 41.2,9.8 40.5,9.6 39.2,8.6 38.9', '8.6 42.4,9.4 43,9.4 41.6,8.8 41.6', '23.5 35.5,26.3 35.2,24.7 34.9', '32.3 35,34.5 35.7,33 34.6', '2.4 39.6,3.1 39.9,3.4 39.6,3 39.3'
], WATER = [
  // the Black Sea with that of Azov, the Sea of Marmara, the Caspian Sea
  '29.1 41.2,27.6 42.5,28.7 44.2,29.7 45.2,30.8 46.5,32.4 46.1,33.6 45.8,32.6 45.3,33.6 44.4,35.4 45,35 46.2,39.2 47.1,37.6 45.6,36.6 45.1,38 44.4,41.5 42.4,41.5 41.5,39.7 41,36.4 41.4,35 42,31.4 41.3', '27.4 40.6,29.2 40.9,29 40.5', '47.2 45.6,51.5 47,53 45.3,50.5 44.5,53 41.8,53.8 37.2,50.5 37.3,49 38.5,50.2 40.3,47.7 43'
], NILE = '32.9 24.1,32.7 25.3,32.6 25.7,32.75 26.15,31.8 26.5,31.2 27.2,30.8 28.1,31.1 29.1,31.25 30.05', DELTA = ['31.25 30.05,30.9 30.6,30.4 31.35', '31.25 30.05,31.4 30.7,31.8 31.4', '31.25 30.05,31 30.8,31.1 31.4', '31.25 30.05,31.9 30.6,32.3 31.1'];

/* the cities, each with its people in hundred thousands, everybody included who lives around it */
const CITIES = 'London -.1 51.5 95,Birmingham -1.9 52.5 26,Manchester -2.2 53.5 27,Leeds -1.6 53.8 18,Liverpool -2.9 53.4 9,Newcastle -1.6 55 8,Glasgow -4.2 55.9 11,Edinburgh -3.2 55.9 5,Bristol -2.6 51.4 7,Southampton -1.3 50.9 9,Nottingham -1.1 53 9,Belfast -5.9 54.6 5,Dublin -6.3 53.3 13,'
  + 'Paris 2.3 48.9 110,Lyon 4.8 45.8 18,Marseille 5.4 43.3 16,Toulouse 1.4 43.6 11,Bordeaux -.6 44.8 10,Lille 3.1 50.6 12,Nantes -1.5 47.2 8,Strasbourg 7.7 48.6 6,Nice 7.2 43.7 10,Rennes -1.7 48.1 5,Montpellier 3.9 43.6 5,Rouen 1.1 49.4 6,Dijon 5 47.3 3,Clermont 3.1 45.8 3,Brest -4.5 48.4 3,'
  + 'Madrid -3.7 40.4 65,Barcelona 2.2 41.4 50,Valencia -.4 39.5 16,Seville -6 37.4 13,Zaragoza -.9 41.6 7,Malaga -4.4 36.7 9,Bilbao -2.9 43.3 9,Murcia -1.1 38 7,Alicante -.5 38.3 6,Granada -3.6 37.2 5,Valladolid -4.7 41.6 4,Coruna -8.4 43.3 5,Lisbon -9.1 38.7 28,Porto -8.6 41.1 17,Palma 2.7 39.6 5,'
  + 'Amsterdam 4.9 52.4 15,Rotterdam 4.4 51.9 22,Brussels 4.4 50.8 21,Antwerp 4.4 51.2 11,Eindhoven 5.5 51.4 7,Liege 5.6 50.6 7,Essen 7 51.5 50,Cologne 7 50.9 22,Berlin 13.4 52.5 45,Hamburg 10 53.6 26,Munich 11.6 48.1 24,Frankfurt 8.7 50.1 25,Stuttgart 9.2 48.8 22,Nuremberg 11.1 49.4 9,Leipzig 12.4 51.3 8,Dresden 13.7 51 8,Hannover 9.7 52.4 9,Bremen 8.8 53.1 7,'
  + 'Zurich 8.5 47.4 14,Geneva 6.1 46.2 7,Vienna 16.4 48.2 23,Linz 14.3 48.3 4,Graz 15.4 47.1 4,Milan 9.2 45.5 55,Turin 7.7 45.1 17,Venice 12.1 45.5 11,Bologna 11.3 44.5 9,Florence 11.2 43.8 9,Rome 12.5 41.9 38,Naples 14.3 40.9 36,Bari 16.8 41 7,Palermo 13.4 38.1 9,Catania 15.1 37.5 8,Cagliari 9.1 39.3 4,Verona 11 45.4 5,Genoa 8.9 44.5 7,Pescara 14.1 42.4 4,'
  + 'Copenhagen 12.5 55.7 16,Aarhus 10.1 56.2 4,Stockholm 18 59.3 19,Gothenburg 12 57.7 8,Malmo 13.1 55.6 5,Oslo 10.8 59.9 13,Bergen 5.5 60.4 3,Trondheim 10.4 63.4 3,Helsinki 25 60.3 14,Tampere 23.8 61.5 4,Tallinn 24.8 59.4 5,Riga 24.1 56.9 7,Vilnius 25.3 54.7 7,Minsk 27.6 53.9 21,Petersburg 30.4 59.9 56,Moscow 37.6 55.8 170,Nizhny 44 56.3 14,Kazan 49.1 55.8 13,Samara 50.2 53.2 13,Voronezh 39.2 51.7 11,Rostov 39.7 47.3 13,Volgograd 44.5 48.7 11,Krasnodar 39 45 10,'
  + 'Kyiv 30.5 50.4 32,Kharkiv 36.2 50 13,Odesa 30.6 46.6 10,Dnipro 35 48.4 10,Lviv 24 49.8 8,Warsaw 21 52.2 30,Katowice 19 50.3 26,Krakow 20 50 11,Lodz 19.5 51.8 10,Wroclaw 17 51.1 9,Poznan 16.9 52.4 9,Gdansk 18.5 54.3 9,Prague 14.4 50.1 19,Brno 16.6 49.2 6,Bratislava 17.1 48.2 6,Budapest 19 47.5 28,'
  + 'Zagreb 16 45.8 9,Belgrade 20.5 44.8 16,Sarajevo 18.4 43.9 5,Sofia 23.3 42.7 15,Bucharest 26.1 44.4 22,Cluj 23.6 46.8 5,Chisinau 28.9 47 6,Skopje 21.4 42 6,Tirana 19.8 41.3 7,Salonica 23 40.7 11,Athens 23.7 38 37,Varna 27.8 43.2 4,Heraklion 25.1 35.2 3,'
  + 'Istanbul 28.9 41.1 158,Ankara 32.9 39.9 56,Izmir 27.2 38.4 31,Bursa 29 40.2 21,Antalya 30.7 37 14,Adana 35.3 37 20,Gaziantep 37.4 37.1 22,Konya 32.5 37.9 14,Kayseri 35.5 38.7 11,Samsun 36.3 41.2 6,Diyarbakir 40.2 37.9 11,Trabzon 39.7 40.9 4,Tbilisi 44.8 41.7 13,Yerevan 44.5 40.2 12,Baku 49.7 40.4 26,Nicosia 33.3 35.2 5,'
  + 'Damascus 36.3 33.5 24,Aleppo 37.2 36.2 18,Beirut 35.6 33.9 24,Tel Aviv 34.9 32.1 42,Jerusalem 35.2 31.8 14,Amman 35.9 31.9 44,Baghdad 44.4 33.3 80,Mosul 43.1 36.3 17,Erbil 44 36.2 12,Basra 47.8 30.6 15,Kuwait 47.9 29.3 32,Riyadh 46.7 24.7 78,Medina 39.6 24.5 15,Dammam 49.9 26.4 21,Tehran 51.4 35.7 150,Isfahan 51.7 32.7 21,Tabriz 46.3 38.1 17,Shiraz 52.5 29.6 17,Mashhad 59.6 36.3 33,'
  + 'Cairo 31.25 30.05 225,Alexandria 30 31.1 58,Tanta 31 30.8 14,Mansoura 31.4 31 13,Suez 32.4 30.1 8,Minya 30.8 28.1 7,Asyut 31.2 27.2 8,Sohag 31.7 26.55 7,Luxor 32.6 25.7 7,Aswan 32.9 24.1 5,Khartoum 32.5 15.6 55,Jeddah 39.2 21.5 40,Dubai 55.3 25.2 35,Doha 51.5 25.3 15,Muscat 58.4 23.6 10,Tashkent 69.3 41.3 26,Almaty 76.9 43.2 19,Astana 71.4 51.2 11,Yekaterinburg 60.6 56.8 15,Chelyabinsk 61.4 55.2 12,Ufa 56 54.7 11,Omsk 73.4 55 11,Ashgabat 58.4 37.9 9,Kabul 69.2 34.5 45,Karachi 67 24.9 160,Lahore 74.3 31.5 120,Peshawar 71.5 34 22,Benghazi 20.2 32 9,Tripoli 13.2 32.8 14,Misrata 15 32.3 5,Tunis 10.2 36.8 27,Sfax 10.7 34.8 7,Sousse 10.5 35.8 7,Algiers 3 36.7 40,Oran -.6 35.6 14,Constantine 6.6 36.4 9,Annaba 7.7 36.8 6,Setif 5.4 36.2 7,'
  + 'Casablanca -7.5 33.5 40,Rabat -6.8 34 21,Fes -5 34 14,Marrakesh -8 31.6 11,Tangier -5.7 35.7 12,Agadir -9.4 30.4 9';

/* ---------- the Earth. The frame has 1600 by 860 units; the middle of the disc lies below it (GLOBE in tools/days.mjs). FROM: the place on the ground
   right under the eye. TOP: where the canvas begins */
const DISC = { x: 930, y: 1716, r: 1108 }, FROM = { lon: 27, lat: -21 }, TOP = 470, [S, C] = [Math.sin(FROM.lat * RAD), Math.cos(FROM.lat * RAD)];
function place(lon, lat) {
  const l = (lon - FROM.lon) * RAD, b = lat * RAD, z = S * Math.sin(b) + C * Math.cos(b) * Math.cos(l);
  return [DISC.x + DISC.r * Math.cos(b) * Math.sin(l), DISC.y - DISC.r * (C * Math.sin(b) - S * Math.cos(b) * Math.cos(l)), z];
}
const read = list => list.split(',').map(p => p.trim().split(' ').map(Number));

export function earth(canvas) {
  const c = sized(canvas, 1600, 860 - TOP), W = canvas.width, H = canvas.height, k = W / 1600, any = chance(413), lands = LAND.map(read), waters = WATER.map(read), { x, y, r } = DISC;
  c.translate(0, -TOP);
  const again = c.getTransform(), another = () => Object.assign(document.createElement('canvas'), { width: W, height: H }).getContext('2d'),
    // something that was drawn beside it, laid over it as light
    laid = o => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.drawImage(o.canvas, 0, 0); c.restore(); },
    // everything on the ground stays inside the disc
    ground = paint => { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); paint(); c.restore(); },
    // a coast as a closed line. What lies behind the edge is drawn on to the edge
    outline = P => { P.forEach(([lon, lat], i) => { const [u, v, z] = place(lon, lat), out = z < 0 ? r / (Math.hypot(u - x, v - y) || 1) : 1; c[i ? 'lineTo' : 'moveTo'](x + (u - x) * out, y + (v - y) * out); }); c.closePath(); };

  // the disc, the sea, and the land a trace lighter
  const land = () => ground(() => {
    const g = c.createLinearGradient(200, 860, 1300, 520);
    g.addColorStop(0, '#1b1d28'); g.addColorStop(.5, '#10151e'); g.addColorStop(1, '#0c1017');
    c.fillStyle = g; c.fillRect(0, TOP, 1600, 860);
    c.filter = 'blur(1.6px)';
    c.fillStyle = '#212a37'; c.beginPath(); lands.forEach(outline); c.fill();
    c.fillStyle = '#10151e'; c.beginPath(); waters.forEach(outline); c.fill();
  });

  /* the lights: of every city its own, those of the towns round it, and lines of them along the roads to the next cities. A light that would lie
     in the sea is left out: so one sees the coasts. For that there is a map, FINE points to a degree, in which every place is looked up.
     There are some 40,000 of them, so they are added up by hand, a few cities at a time */
  const cities = CITIES.split(',').map(line => { const [, lon, lat, many] = /^\D+ (-?[\d.]+) (-?[\d.]+) (\d+)$/.exec(line).map(Number); return { lon, lat, many, wide: 1 / Math.cos(lat * RAD) }; }),
    FINE = 16, [west, north, far, deep] = [-26, 74, 110 * FINE, 68 * FINE], warm = [[255, 201, 143], [255, 220, 180], [247, 176, 106], [255, 240, 216]], bell = () => (any() + any() + any() - 1.5) / 1.5;
  let map, sum;
  const onLand = (lon, lat) => map[(Math.floor((north - lat) * FINE) * far + Math.floor((lon - west) * FINE)) * 4 + 3] > 127,
    dot = (lon, lat, size, colour, a) => {
      const [u, v, z] = place(lon, lat), x0 = (u - size / 2) * k, y0 = (v - TOP - size / 2) * k, x1 = x0 + size * k, y1 = y0 + size * k;
      if (z < .02) return;
      for (let j = Math.max(0, Math.floor(y0)); j < Math.min(H, y1); j++) for (let i = Math.max(0, Math.floor(x0)); i < Math.min(W, x1); i++) {
        const much = a * (Math.min(j + 1, y1) - Math.max(j, y0)) * (Math.min(i + 1, x1) - Math.max(i, x0)), at = (j * W + i) * 3;
        for (let n = 0; n < 3; n++) sum[at + n] += colour[n] * much;
      }
    },
    mapped = () => {
      const m = Object.assign(document.createElement('canvas'), { width: far, height: deep }).getContext('2d', { willReadFrequently: true });
      m.setTransform(FINE, 0, 0, -FINE, -west * FINE, north * FINE);
      for (const [list, how] of [[lands, 'source-over'], [waters, 'destination-out']]) { m.globalCompositeOperation = how; for (const P of list) { m.beginPath(); P.forEach(p => m.lineTo(...p)); m.fill(); } }
      map = m.getImageData(0, 0, far, deep).data;
      sum = new Float32Array(W * H * 3);
    },
    city = ({ lon, lat, many, wide }) => {
      const big = Math.sqrt(many);
      for (let i = 0; i < 9 + many * 1.5; i++) {
        const s = .035 * big, p = lon + bell() * s * 1.5 * wide, q = lat + bell() * s * 1.5;
        if (onLand(p, q)) dot(p, q, .8 + any() * .9, warm[Math.floor(any() * 4)], .5 + any() * .5);
      }
      for (let i = 0; i < 26 + big * 13; i++) {                       // the towns around it
        const d = (.12 + .1 * big) * (.4 + 2.4 * any() ** 1.7), a = any() * TAU, p = lon + Math.cos(a) * d * wide, q = lat + Math.sin(a) * d;
        if (onLand(p, q)) dot(p, q, .7 + any() ** 3 * 1.2, warm[Math.floor(any() * 3)], .2 + any() * .5);
      }
    },
    roads = () => {
      cities.forEach((a, i) => cities.slice(i + 1).forEach(b => {
        const d = Math.hypot((a.lon - b.lon) / a.wide, a.lat - b.lat);
        if (d > 4 || Math.min(a.many, b.many) < 6 || any() < .55) return;
        const bend = bell() * .2 * d, n = d * 13;
        for (let j = 0; j < n; j++) { const t = any(), p = a.lon + (b.lon - a.lon) * t + Math.sin(t * Math.PI) * bend, q = a.lat + (b.lat - a.lat) * t + Math.sin(t * Math.PI * 2) * bend * .4; if (onLand(p, q)) dot(p + bell() * .09, q + bell() * .07, .7 + any() * .5, warm[0], .14 + any() * .34); }
      }));
      // the Nile: nearly everybody in Egypt lives beside it
      for (const [line, much, broad] of [[NILE, 460, .12], ...DELTA.map(d => [d, 130, .24])]) {
        const P = read(line);
        for (let j = 0; j < much; j++) { const t = any() * (P.length - 1), i = Math.floor(t), f = t - i, p = P[i][0] + (P[i + 1][0] - P[i][0]) * f + bell() * broad, q = P[i][1] + (P[i + 1][1] - P[i][1]) * f + bell() * broad * .5; if (onLand(p, q)) dot(p, q, .8 + any() * .8, warm[Math.floor(any() * 3)], .35 + any() * .5); }
      }
    },
    shine = () => {
      const o = another(), all = o.createImageData(W, H), d = all.data;
      for (let i = 0, j = 0; i < sum.length; i += 3, j += 4) {
        const a = Math.min(255, Math.max(sum[i], sum[i + 1], sum[i + 2]));
        if (a) { d[j] = sum[i] / a * 255; d[j + 1] = sum[i + 1] / a * 255; d[j + 2] = sum[i + 2] / a * 255; d[j + 3] = a; }
      }
      o.putImageData(all, 0, 0);
      laid(o);
    };
  // the glow of a city on the air above it, flat as the ground is that one sees from the side
  const glows = () => ground(() => {
    c.globalCompositeOperation = 'lighter';
    for (const { lon, lat, many } of cities) {
      const [u, v, z] = place(lon, lat), big = Math.sqrt(many), far = 3 + big * 2.5, h = c.createRadialGradient(0, 0, 0, 0, 0, far);
      if (z < .02) continue;
      h.addColorStop(0, `rgb(255 206 150 / ${Math.min(.75, .16 + big * .045)})`); h.addColorStop(.35, `rgb(236 176 120 / ${Math.min(.3, .06 + big * .016)})`); h.addColorStop(1, 'rgb(230 170 120 / 0)');
      c.save(); c.translate(u, v); c.rotate(Math.atan2(v - y, u - x) + Math.PI / 2); c.scale(1, Math.max(.24, z)); c.fillStyle = h; c.fillRect(-far, -far, 2 * far, 2 * far); c.restore();
    }
  });

  /* the air on the edge: a thin line of blue, over it a faint green one, which is the glow of the air itself, and at the left, where the Sun has
     just gone down, the last red. Between two colours the light goes on along the edge, from left to right.
     stops: how strong it is from left to right, list: how far from the edge there is which colour */
  const air = (stops, from, to, list) => () => {
    const o = another(), ring = o.createRadialGradient(x, y, r + from, x, y, r + to), l = o.createLinearGradient(0, 0, 1600, 0);
    for (const [at, colour] of list) ring.addColorStop((at - from) / (to - from), colour);
    for (const [at, a] of stops) l.addColorStop(at, `rgb(0 0 0 / ${a})`);
    o.setTransform(again);
    o.fillStyle = ring; o.fillRect(0, TOP, 1600, 860);
    o.globalCompositeOperation = 'destination-in'; o.fillStyle = l; o.fillRect(0, TOP, 1600, 860);
    laid(o);
  };
  return inPieces(canvas, land,
    air([[0, .5], [.3, .8], [.6, 1], [1, .8]], -70, 90, [[-70, '#6f88a800'], [-16, '#7189a82e'], [-2, '#93abc870'], [0, '#e6eef6'], [2.2, '#f2f6fa'], [5, '#b3c6dacc'], [16, '#8099b866'], [40, '#6c83a02a'], [90, '#6c83a000']]),
    air([[0, .2], [.5, .9], [1, .7]], 10, 24, [[10, '#cfe2d800'], [16, '#cfe2d83a'], [18, '#cfe2d82a'], [24, '#cfe2d800']]),
    air([[.06, 1], [.2, .95], [.36, .5], [.56, .12], [.72, 0]], -60, 120, [[-60, '#ff5a3c00'], [-14, '#ff5a3c2c'], [-1, '#ff6446b0'], [2, '#ff7a56'], [9, '#ffa27c'], [18, '#f3c8a8cc'], [30, '#ecd9c67a'], [46, '#b9c8d83c'], [84, '#8ea3bd14'], [120, '#8ea3bd00']]),
    glows, mapped, ...parted(cities.length, 12, i => city(cities[i])), roads, shine);
}
