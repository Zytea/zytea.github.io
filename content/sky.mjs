/* What one passes on the way outward, on the page /sky/: one real thing after the other, each at its own distance. What the
   seven steps say stands in content/sky, whose the pictures are in content/pictures.mjs, and where on the window each of
   them passes in site/css/sky.css (.of-saturn and so on).

     print   the picture in site/img. Two of them are drawn by tools/sky.mjs: Orion, from the stars in site/js/sky.js, and Voyager
     name    what it is
     far     how far away it is, in words, and
     ly      in light-years: there the light on the ruler is when it passes
     words   one or two sentences about it
     more    [what it says, where it leads]: a link for whoever wants to know more
     from    where the words come from. It joins the sources of the next step */
export default [
  {
    print: 'saturn', name: 'Saturn', far: '1.4 billion kilometres', ly: 1.515e-4,
    words: 'Its rings reach 282,000 kilometres out from the planet, and the main ones are only about ten metres thick.',
    from: '[Saturn: Facts, NASA](https://science.nasa.gov/saturn/facts/): how wide and how thick the rings are'
  },
  {
    print: 'voyager', name: 'The record on Voyager 1', far: 'one light day', ly: 2.738e-3, more: ['See its cover up close', '/atlas/#record'],
    words: 'Nothing made by people is farther away. The drawings on the cover say how to play it, and where we live.',
    from: '[Voyager Golden Record Cover, NASA](https://science.nasa.gov/image-detail/voyager-record-cover-446eb9/): what the drawings on the cover are for'
  },
  {
    print: 'pair', name: 'Alpha Centauri', far: '4.3 light-years', ly: 4.34,
    words: 'The suns next door. These two circle each other once in about 80 years. The third one, Proxima, is too faint for the naked eye.',
    from: '[Best image of Alpha Centauri A and B, ESA/Hubble](https://esahubble.org/images/potw1635a/): how far they are, and their 80 years'
  },
  {
    print: 'orion', name: 'Orion', far: '548 light-years', ly: 548,
    words: 'The hunter of the winter evenings. The orange star in his shoulder is Betelgeuse, and that is how far it is. Rigel, the bright one at his foot, is 300 light-years farther.',
    from: '[StarDate, McDonald Observatory: Betelgeuse](https://stardate.org/podcast/2024-03-01) and [Rigel](https://stardate.org/podcast/2025-01-06): how far they are'
  },
  {
    print: 'milky-way', name: 'The middle of the Milky Way', far: '26,700 light-years', ly: 26700,
    words: 'Painted from above, after measurements from inside. The Sun needs about 230 million years to get round it once.',
    from: '[Sun: Facts, NASA](https://science.nasa.gov/sun/facts/): the 230 million years of the Sun'
  },
  {
    print: 'andromeda', name: 'Andromeda', far: '2.5 million light-years', ly: 2.5e6,
    words: 'In ultraviolet light. Its blue rings are full of hot young stars, and the old ones sit in the middle.',
    from: '[Andromeda, NASA’s Galaxy Evolution Explorer](https://www.jpl.nasa.gov/images/pia04921-andromeda-galaxy/): where its young and its old stars are'
  },
  {
    print: 'disc-hubble', name: 'Messier 101', far: '25 million light-years', ly: 2.5e7,
    words: 'One of the nearest spirals that turn their whole face to us, and almost twice as wide as the Milky Way.',
    from: '[Hubble and Webb survey the Pinwheel Galaxy, NASA (2026)](https://www.nasa.gov/image-article/nasas-hubble-webb-telescopes-survey-pinwheel-galaxy/), and [Messier 101, Astronomy Picture of the Day (2023)](https://science.nasa.gov/image-article/apod-2023-june-2-messier-101/): how far and how wide it is'
  },
  {
    print: 'abell', name: 'Abell 2744', far: 'about 4 billion light-years', ly: 4e9,
    words: 'At least four clusters of galaxies have run into one another here. Nearly every speck is a galaxy.',
    from: '[Pandora’s Cluster, NASA](https://science.nasa.gov/asset/hubble/pandoras-cluster-abell-2744/), and its [Frontier Field](https://science.nasa.gov/asset/hubble/abell-2744-frontier-field/): the four clusters, and how far away they are by now'
  },
  {
    print: 'oldest-light', name: 'The oldest light', far: '45 billion light-years', ly: 4.53e10,
    words: 'It set out when the universe was 380,000 years old. The fine strokes show which way its waves swing.',
    from: '[Planck: the oldest light and its polarisation, ESA and NASA](https://images.nasa.gov/details/PIA18916): what the strokes are'
  }
];

// which print stands for a step where there is only room for one, as in the search. The constellations are drawn (tools/sky.mjs)
export const PRINTS = {
  planets: 'saturn',
  nearest: 'pair',
  galaxy: 'milky-way',
  group: 'andromeda',
  clusters: 'abell',
  all: 'oldest-light'
};

// what the steps are called. Every word gets a row of its own in the title, and - breaks a long one
export const TITLES = {
  planets: 'Planets',
  nearest: 'Nearest stars',
  signs: 'Constel-lations',
  galaxy: 'Milky Way',
  group: 'Local Group',
  clusters: 'Clusters',
  all: 'Every-thing'
};
