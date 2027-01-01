/* The cover of every repo. Together they are one series, like the records of one label: always the same format, never the same
   colours. On each of them Astesia lives another life, and behind her moves a picture of what the repo is about.

     art        that picture, one of those in tools/art.mjs
     her        which of her lives: a cut-out in site/img, see content/figures.mjs. Then where it lies, [x, y, width]: first on
                the cover, which is 460 wide and 640 high, then at the top of the page of the repo, 1600 by 860
     ground     the colours from the upper left to the lower right
     lit        the colour of the light that this cover throws on the front page and on the wall of all repos: the first of the ground,
                if nothing is said
     foot       the colour in which she stands
     ink        words, and number the large number of the course, on that ground
     spark      the one thing that keeps its full colour on the page of the repo. Everything else there is a grey that leans towards
                the cover, worked out in tools/covers.mjs
     air        two hues, 0 to 360, for these greys: that of the light and that of the shadows
     night      the page begins in the dark

   A repo that is not in this list gets one of FREE by itself, so nothing has to be done for a new one. To give it one of its own, add it here. */
export default {
  'CSC4120-Fall-26': {
    art: 'network', her: ['research', [104, 61, 341], [690, 178, 558]],
    ground: ['#ff4410', '#ff7a1a', '#ffae30', '#ffd257'], foot: '#ff9d2c', ink: '#1c1147', number: '#fff',
    spark: '#ff5212', air: [62, 305]
  },
  'GED3308-Fall-26': {
    art: 'rings', her: ['diver', [25.8, 60.8, 363.5], [667.6, 175.6, 593.8]],
    ground: ['#fff9c4', '#ffeb7a', '#ffd23f', '#ffb21f'], foot: '#ffc02e', ink: '#101a3a', number: '#101a3a', lit: '#fff35c',
    spark: '#ff6a00', air: [88, 262]
  },
  'CSC3150-Fall-26': {
    art: 'slices', her: ['conductor', [29, 91.8, 393], [702, 199.6, 642]],
    ground: ['#ff4238', '#e8203a', '#c90f31', '#960c2b'], foot: '#a30e2b', ink: '#fff', number: '#fff',
    spark: '#ff4238', air: [30, 350], night: true
  },
  'STA4001-Fall-26': {
    art: 'walks', her: ['wind', [-69.3, 52.3, 444.3], [780.6, 142.4, 701.4]],
    ground: ['#ff84b0', '#ff9fc2', '#ffbdd2', '#ffe2df'], foot: '#ffd0d9', ink: '#5a0f3c', number: '#fff',
    spark: '#e8005f', air: [12, 325]
  },
  'CSC3160-Fall-26': {
    art: 'voice', her: ['hello', [105.7, 77.7, 247.7], [794.6, 221.6, 390.6]],
    ground: ['#6a1bff', '#9a26f7', '#b82be2', '#f043a8'], foot: '#b52fd0', ink: '#fff', number: '#fff',
    spark: '#ffe600', air: [325, 295], night: true
  },
  'CSC4160-Fall-26': {
    art: 'cloud', her: ['lookout', [-25.3, 55, 478.5], [639.6, 168, 754.8]],
    ground: ['#0a94ff', '#2ab4ff', '#5fcdff', '#bdf0ff'], foot: '#7fdcff', ink: '#08245c', number: '#fff',
    spark: '#ff2e4d', air: [225, 262]
  },
  'CSC4303-Spring-26': {
    art: 'packets', her: ['courier', [88, 65.7, 247.3], [786, 205.6, 391.4]],
    ground: ['#00a57c', '#10c794', '#3fe0a8', '#b4f7d4'], foot: '#5fe6b4', ink: '#003029', number: '#fff',
    spark: '#eaff5c', air: [170, 215], night: true
  },
  'STA2001-Spring-26': {
    art: 'bell', her: ['baker', [-52.2, 49.8, 397.2], [769.2, 157.6, 650.8]],
    ground: ['#ebf1f8', '#d6e1ed', '#bcc9d9', '#9eaabd'], foot: '#b2bfd0', ink: '#1a2438', number: '#ff3326', lit: '#ffffff',
    spark: '#ff3326', air: [250, 272]
  },
  'DDA3020-Spring-26': {
    art: 'fit', her: ['medal', [-68.5, 55, 438.7], [702.4, 135, 693]],
    ground: ['#e2ff6a', '#c9fa3c', '#aef01e', '#8fe000'], foot: '#b4f02c', ink: '#17330a', number: '#5b16d6',
    spark: '#5b16d6', air: [118, 285]
  },
  'CSC3060-Spring-26': {
    art: 'bits', her: ['mechanic', [99, 69.2, 314.2], [787, 189.4, 514.4]],
    ground: ['#00a6bd', '#12c3d0', '#48dbdc', '#b5f5ef'], foot: '#5cdfdf', ink: '#00323a', number: '#fff',
    spark: '#f4ff5e', air: [195, 225], night: true
  },
  'CSC3200-Fall-25': {
    art: 'balance', her: ['white-swan', [36, 104.8, 357.5], [900, 248.6, 585.2]],
    ground: ['#231a86', '#372fc4', '#5553ea', '#a6a8ff'], foot: '#5d5ae6', ink: '#fff', number: '#fff', lit: '#1424f0',
    spark: '#ffe94a', air: [290, 268], night: true
  }
};
/* These wait for the next repos. Their pictures fit whatever a repo is about (tools/spare.mjs), and she is not on them. They are given out in the
   order in which the repos are made: so no two neighbours look the same, and a new repo changes nothing on the others. After the last one
   they begin anew in other colours. again: by how many degrees all hues are turned then, and which spark goes with it, if it is another one */
export const FREE = [
  {
    art: 'tracks', ground: ['#06363f', '#0b5f63', '#239180', '#a5dca2'], foot: '#2f9a86', ink: '#fff', number: '#fff',
    spark: '#ff5a3c', air: [165, 200], night: true, again: [[120], [60]]
  },
  {
    art: 'print', ground: ['#f6f3ff', '#e2e6ff', '#bccdff', '#93b2ff'], foot: '#b3c6ff', ink: '#10206b', number: '#10206b',
    spark: '#ff4b2e', air: [265, 268], again: [[120, '#2b5bff'], [300]]
  },
  {
    art: 'threads', ground: ['#2b0a40', '#6a1254', '#c42a52', '#ff8a5c'], foot: '#b8284f', ink: '#fff', number: '#fff',
    spark: '#ffe35c', air: [15, 345], night: true, again: [[240], [180]]
  },
  {
    art: 'seeds', ground: ['#d4fbe6', '#b5e9f2', '#bcbcff', '#f3c9ff'], foot: '#d9c6ff', ink: '#231f5e', number: '#231f5e',
    spark: '#ff3d7f', air: [190, 285], again: [[120], [240]]
  },
  {
    art: 'moons', ground: ['#141c5c', '#3b2f94', '#8b4fb8', '#ff8f9e'], foot: '#d96fa0', ink: '#fff', number: '#fff',
    spark: '#ffd84a', air: [320, 278], night: true, again: [[300], [60]]
  },
  {
    art: 'towers', ground: ['#ffe2d6', '#ffb8a8', '#f28a96', '#a05a94'], foot: '#c26d94', ink: '#3b0f3a', number: '#3b0f3a',
    spark: '#2b5bff', air: [30, 335], again: [[240, '#ff5a3c'], [180, '#ff5a3c']]
  },
  {
    art: 'comb', ground: ['#34460f', '#6b8518', '#b3c435', '#f0eaa0'], foot: '#c3cf55', ink: '#1f2a06', number: '#fff',
    spark: '#ff7a1a', air: [110, 135], night: true, again: [[120], [240, '#ffe23d']]
  },
  {
    art: 'lake', ground: ['#ffb46e', '#ff7f66', '#d9447c', '#6c2a86'], foot: '#8a3488', ink: '#fff', number: '#fff',
    spark: '#ffe45c', air: [40, 335], night: true, again: [[240], [180]]
  }
];
