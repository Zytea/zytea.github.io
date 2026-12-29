/* The cabin, on the page /about/: the things in it, what is said about them, and where they lead. One entry for each
   thing, in the order of the tour.

     at      where it is in the painting (site/img/cabin.avif), in parts of its width and of its height
     size    how large the place is that can be clicked, in the same measure
     say     one or two sentences. {repos} {courses} {term} {models} become the true numbers, {moon} becomes the Moon
             of this very moment
     to      where it leads, and what is written there. A thing that leads to the page of a repo which does not exist
             is left out
     does    what a click on the thing itself does, instead of leading there
               keys   plays the next note of the name
               tape   starts and stops the pattern of Signal
               lamp   makes it evening, or day again */
export default [
  {
    name: 'The window',
    at: [.205, .205],
    size: [.31, .43],
    say: 'Outside is everything there is to see, from the planets to the oldest light, and each thing is where it '
      + 'really is. {moon}',
    to: ['/sky/', 'Sky']
  },
  {
    name: 'The monitor',
    at: [.118, .535],
    size: [.145, .19],
    say: '{repos} repos, {courses} of them from the latest term. Every one has a page that says what is inside.',
    to: ['/repos/', 'Repos']
  },
  {
    name: 'The model',
    at: [.355, .512],
    size: [.13, .125],
    say: 'This website as a starship, with a note on every part. I play the space game Stellaris, and it shows.',
    to: ['/ship/', 'Ship']
  },
  {
    name: 'The headphones',
    at: [.146, .71],
    size: [.10, .10],
    say: 'A tap on them, and the pattern from Signal plays. Another tap, and it is quiet again.',
    to: ['/signal/', 'Signal'],
    does: 'tape'
  },
  {
    name: 'The globe',
    at: [.4465, .568],
    size: [.062, .115],
    say: '{models} ways in which people have pictured the universe, from a lid over the earth to a sky that flies '
      + 'apart.',
    to: ['/models/', 'Models']
  },
  {
    name: 'The keys',
    at: [.262, .632],
    size: [.15, .12],
    say: 'Every tap is the next note of a tune. The tune is the name on this ship, read from left to right: high '
      + 'strokes are high notes.',
    to: ['/about/#how-the-name-is-made', 'How the name is made'],
    does: 'keys'
  },
  {
    name: 'The records',
    at: [.512, .50],
    size: [.095, .17],
    say: 'Diverse System, on repeat. The covers deserve as much time as the music.',
    to: ['https://diverse.jp/', 'Diverse System']
  },
  {
    name: 'The shelf',
    at: [.578, .235],
    size: [.10, .20],
    say: 'Frankenstein, Brave New World, and what Chinese writers made of the same questions.',
    to: ['/repos/ged3308-fall-26/', 'Notes on science fiction']
  },
  {
    name: 'The jacket',
    at: [.527, .79],
    size: [.12, .37],
    say: 'That one is hers. Astesia is somewhere on deck, looking up.',
    to: ['/astesia/', 'Astesia']
  },
  {
    name: 'The lamp',
    at: [.578, .375],
    size: [.075, .11],
    say: 'It goes on by itself at six in the evening, UTC+8, and off again at six in the morning. A tap does it at '
      + 'any hour.',
    to: ['/now/', 'What time it is'],
    does: 'lamp'
  }
];
