/* The photographs and old prints on this site: whose they are and where they come from. The page of credits shows them.

     what     what it shows, as a caption
     by       who made it
     year     when; for an old print, when it first came out
     from     the page it was taken from: nasa: and the number there, commons: and the name of the file there, or the address of any other
              page. A photograph of your own needs none
     also     a second scan of the same sheet, if one was used
     licence  if one has to be named, like CC BY 4.0. Most of these pictures are in the public domain
     prints   the pictures in site/img that were made from it (name.avif, name-small.avif). Where there is a picture credit-name.avif
              after the first of them, it shows the whole of it */
export default [
  {
    what: 'The world as Tycho Brahe built it, with the ring of the twelve signs',
    by: 'Andreas Cellarius, Harmonia macrocosmica',
    year: 1660,
    from: 'commons:Cellarius_Harmonia_Macrocosmica_-_Scenographia_Compagis_Mundanae_Brahea.jpg',
    prints: ['globe', 'globe-ring', 'globe-gold', 'zodiac']
  },
  {
    what: 'Two wheel-shaped colonies that spin to have weight',
    by: 'Don Davis for NASA Ames',
    year: 1976,
    from: 'nasa:ARC-1976-AC76-0525',
    prints: ['wheel', 'wheel-open']
  },
  {
    what: 'The cover of the record on board both Voyagers',
    by: 'NASA/JPL',
    year: 1977,
    from: 'commons:The_Sounds_of_Earth_Record_Cover_-_GPN-2000-001978.jpg',
    prints: ['record']
  },
  {
    what: 'The Andromeda galaxy in ultraviolet light',
    by: 'GALEX, NASA/JPL/California Institute of Technology',
    year: 2003,
    from: 'nasa:PIA04921',
    prints: ['andromeda']
  },
  {
    what: 'Saturn, put together from 126 pictures',
    by: 'Cassini, NASA/JPL/Space Science Institute',
    year: 2004,
    from: 'nasa:PIA06193',
    prints: ['saturn']
  },
  {
    what: 'The Milky Way from above, drawn after measurements',
    by: 'R. Hurt, NASA/JPL-Caltech',
    year: 2008,
    from: 'nasa:PIA10748',
    prints: ['milky-way', 'realm']
  },
  {
    what: 'The galaxy Messier 101 in infrared light',
    by: 'Spitzer, NASA/JPL-Caltech/STScI',
    year: 2009,
    from: 'nasa:PIA11796',
    prints: ['disc-hubble']
  },
  {
    what: 'The cluster of galaxies Abell 2744',
    by: 'Hubble, NASA/ESA/STScI',
    year: 2014,
    from: 'nasa:PIA17569',
    prints: ['abell']
  },
  {
    what: 'The oldest light, and how it is polarised',
    by: 'ESA/Planck Collaboration',
    year: 2015,
    from: 'nasa:PIA18916',
    prints: ['oldest-light']
  },
  {
    what: 'Alpha Centauri A and B, the nearest stars that look like the Sun',
    by: 'ESA/Hubble & NASA',
    year: 2016,
    from: 'nasa:GSFC_20171208_Archive_e000214',
    licence: 'CC BY 4.0',
    prints: ['pair']
  }
];

/* Pictures in site/img without an original, because a script of this site works them out: which one. No image generator is behind any of
   them, only the shapes and the light that the script describes */
const by = (script, ...names) => names.map(n => [n, `tools/scenes/${script}.py`]);
export const OWN = Object.fromEntries([
  ...by('sea', 'sea'), ...by('streaks', 'streaks'), ...by('limb', 'limb', 'limb-word', 'limb-tall', 'limb-tall-word', 'limb-corner'), ...by('night', 'night', 'ridge'), ...by('written', 'written', 'unwritten', 'written-tall', 'unwritten-tall'),
  ...by('disc', 'far-record'), ...by('leaves', 'boughs', 'suns'), ...by('worlds', 'world-giant', 'world-moon', 'world-ring', 'world-sea', 'world-mast', 'world-fossil'), ...by('lake', 'lake'), ...by('drift', 'drift', 'drift-tall'), ...by('hull', 'hull-day', 'hull-evening', 'hull-night'), ...by('girders', 'girders', 'girders-tall', 'girders-piece', 'girders-tall-piece'),
  ...by('rock', 'apophis'), ...by('corona', 'corona', 'dark-moon'), ...by('land', 'strait', 'strait-day', 'mars-far', 'mars-near', 'fjord'),
  ...by('craft', 'lander', 'rocket', 'smoke', 'people', 'dragonfly', 'dish'), ...by('globes', 'jupiter', 'europa-moon', 'luyten', 'gj273b')
]);
