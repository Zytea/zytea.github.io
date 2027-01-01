/* The Atlas: a chart of days that have not come yet, from tonight outward. Three kinds of days stand on it: those that the
   sky keeps, those that people have promised, and those for which something is on its way already. Every date and number was
   checked on 30 December 2026. Please look at them again once a year: plans slip, and some days come.

     id, name, year    its address, what it is about, and what stands on it in large letters
     short             the same name for the stem at the left, where there is little room
     when              the day, as exactly as one can say it. at: the same for a countdown, in UTC
     age               what stands there instead of how old one will be, for days on which nobody will be any age
     kind              'sky' the sky keeps it, 'people' somebody promised it, 'light' it is on its way
     text              what will happen
     live              what is counted or measured there while one looks, see site/js/atlas.js
     picture           a painting that fills the window, [x, y, width] on a frame of 1600 by 860. draw: a live drawing, instead of it or behind it
     shows             what one sees on that painting, for people who cannot see it
     light             where its light stands in the painting on the front page
     ground, ink       the colours of its world, from the top to the bottom
     ends              the colour in which its picture ends, if that is another one: where the worlds stand below each other, the next one begins with it
     land              in a world that is bright, or bright for a while: from which height of the frame on the ground is so dark that the stem is white on it,
                       in a wide window and, if that is another height, in an upright one, where the stem meets another part of the picture
     from              where the facts come from */
export default [
  {
    id: 'tonight', name: 'Voyager 1', short: 'Voyager 1', year: 'Tonight', when: 'tonight', kind: 'people', live: 'voyager', draw: 'signal',
    text: 'The farthest thing we have ever sent out is a little more than one light-day away. It left on 5&nbsp;September&nbsp;1977.',
    ground: ['#1e2930', '#33454f', '#657b88', '#93a6af'], ends: '#3c4f5a',
    from: [['NASA, where Voyager is', 'https://science.nasa.gov/mission/voyager/where-are-voyager-1-and-voyager-2-now/'], ['NASA, one light-day', 'https://www.nasa.gov/news-release/nasas-voyager-1-makes-history-reaching-one-light-day-from-earth/'], ['JPL Horizons', 'https://ssd.jpl.nasa.gov/horizons/']]
  },
  {
    id: 'eclipse', name: 'The long eclipse', short: 'The eclipse', year: '2027', when: '2 August 2027', at: '2027-08-02T10:06:38Z', kind: 'sky', live: 'days', draw: 'eclipse',
    text: 'The shadow of the Moon runs from southern Spain over North Africa to Arabia. Near Luxor it stays dark for more than six minutes. No total eclipse in the rest of this century lasts longer.',
    ground: ['#171b27', '#2c3042', '#625b6e', '#22212d'], land: 712,
    from: [['NASA, path of the eclipse', 'https://eclipse.gsfc.nasa.gov/SEpath/SEpath2001/SE2027Aug02Tpath.html'], ['NASA, all eclipses to 2100', 'https://eclipse.gsfc.nasa.gov/SEcat5/SE2001-2100.html']]
  },
  {
    id: 'apophis', name: 'Apophis', short: 'Apophis', year: '2029', when: '13 April 2029', at: '2029-04-13T21:45:00Z', kind: 'sky', live: 'days', draw: 'flyby',
    text: 'A rock about 340 metres across passes 31,600 kilometres above the Atlantic, closer than the satellites that carry television. It will not hit us. In Europe and Africa you can watch it with the naked eye.',
    ground: ['#0f141d', '#182030', '#263146', '#10151e'],
    from: [['NASA, Apophis', 'https://science.nasa.gov/solar-system/asteroids/apophis-facts/'], ['JPL, close approaches', 'https://cneos.jpl.nasa.gov/ca/']]
  },
  {
    id: 'luyten', name: 'Music for Luyten’s Star', short: 'Luyten’s Star', year: '2030', when: 'February 2030', at: '2030-02-21T00:00:00Z', sent: '2017-10-16T04:32:15Z', kind: 'light', live: 'way', draw: 'melody',
    text: 'In October 2017 a festival in Barcelona sent short pieces by Autechre, Jean-Michel Jarre and others to a planet 12 light-years away. They arrive in late February. If somebody answers at once, we hear it in the summer of 2042.',
    ground: ['#a4b0c0', '#c3cad5', '#dcdee5', '#ece8ea'], ink: '#1a2230',
    from: [['Sónar Calling', 'https://www.sonarcalling.com/'], ['Universe Today', 'https://www.universetoday.com/articles/language-cosmos-hello-gj273b']]
  },
  {
    id: 'europa', name: 'Europa', short: 'Europa', year: '2030', when: 'April 2030', at: '2030-04-11T00:00:00Z', kind: 'people', live: 'days', picture: ['europa', [-204, 0, 2007]], shows: 'Astesia walks barefoot along a beach, feathers in the wind', light: [1262, 440],
    text: 'Europa Clipper reaches Jupiter. From 2031 it passes the moon Europa 49 times, to find out whether the ocean that is thought to lie under its ice could support life. On board is the word for water in more than 100 languages.',
    ground: ['#a3b8c8', '#b7c9d5', '#dde5ea', '#eef1f2'], ink: '#1b2a3a',
    from: [['NASA, the timeline', 'https://science.nasa.gov/mission/europa-clipper/mission-timeline'], ['JPL, press kit', 'https://www.jpl.nasa.gov/press-kits/europa-clipper/mission']]
  },
  {
    id: 'mars', name: 'A piece of Mars', short: 'Mars', year: '2031', when: 'around 2031', kind: 'people', draw: 'sunset',
    text: 'Two rockets are to leave for Mars around 2028. China’s mission <span class="whole">Tianwen-3</span>, questions to heaven, hopes to bring home at least 500 grams of rock and soil, the first ever carried back from there.',
    ground: ['#8b8488', '#aea19c', '#cdbdb1', '#262127'], ink: '#19141a', land: [378, 424],
    from: [['People’s Daily', 'http://en.people.cn/n3/2026/0313/c90000-20435643.html'], ['The State Council of China', 'https://english.www.gov.cn/news/202507/23/content_WS68803af3c6d0868f4e8f45d3.html']]
  },
  {
    id: 'titan', name: 'Titan', short: 'Titan', year: '2034', when: 'late 2034', kind: 'people', picture: ['titan', [-204, 0, 2007]], shows: 'Astesia looks back over her shoulder under evening clouds',
    text: 'Dragonfly, a flying robot as big as a small car, is to land on Saturn’s moon Titan. The air there is thick and gravity is a seventh of ours, so flying is easier than here. It will visit 20 to 30 places.',
    ground: ['#222631', '#474b57', '#7f6b68', '#1f232d'],
    from: [['NASA, Dragonfly', 'https://science.nasa.gov/mission/dragonfly/']]
  },
  {
    id: 'lisa', name: 'LISA', short: 'LISA', year: '2035', when: 'planned for 2035', kind: 'people', live: 'laser', picture: ['station', [-204, 0, 2007]], shows: 'Astesia plays the violin on a spacecraft', light: [1446, 548],
    text: 'Three spacecraft leave, to fly in a triangle 2.5 million kilometres wide and listen by laser for black holes merging far away. Here Astesia plays the violin on one of them.',
    ground: ['#14171d', '#24282f', '#24282f', '#14171d'],
    from: [['ESA, LISA', 'https://www.esa.int/Science_Exploration/Space_Science/LISA/LISA_factsheet'], ['The painting', 'https://www.pixiv.net/artworks/123855738']]
  },
  {
    id: 'halley', name: 'Halley’s Comet', short: 'Halley', year: '2061', when: '28 July 2061', at: '2061-07-28T17:17:00Z', kind: 'sky', live: 'halley', draw: 'dusk', light: [690, 132],
    text: 'It turned round in December 2023 and is falling back towards the Sun. The last time it was here, in 1986, it was a faint sight. This time it should be far brighter, and the northern half of the Earth has the better view.',
    ground: ['#1b2331', '#33405a', '#6b7488', '#c9b8ae'], ends: '#1d2331',
    from: [['JPL Horizons, object 1P', 'https://ssd.jpl.nasa.gov/horizons/'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Halley%27s_Comet']]
  },
  {
    id: 'pole', name: 'A song for the Pole Star', short: 'Pole Star', year: '2455', when: 'around 2455', age: 'No need to wait up.', sent: '2008-02-05T00:00:00Z', far: 446, kind: 'light', live: 'song', draw: 'polar',
    text: 'In 2008 NASA sent the Beatles song Across the Universe towards Polaris, the star round which the sky turns. It is about 446 light-years away, so the song should arrive around 2455. Astesia’s Chinese name, <span lang="zh">星极</span>, means pole of the stars.',
    ground: ['#131c21', '#22323a', '#3f545c', '#131c21'],
    from: [['Science Daily, 2008', 'https://www.sciencedaily.com/releases/2008/02/080204125042.htm'], ['How far Polaris is, 2024', 'https://arxiv.org/html/2407.09641']]
  },
  {
    id: 'record', name: 'The golden record', short: 'The record', year: '46000', when: 'around the year 46,000', age: 'Still no need.', kind: 'sky', picture: ['record', [860, 90, 680]], cut: true, draw: 'passing',
    text: 'Voyager 1 carries a golden record with music, 115 pictures and greetings in 55 languages. In about 44,000 years it passes within two light-years of a small red star in the Giraffe. The craft will be silent by then, but still moving.',
    ground: ['#1d1a19', '#322d2a', '#5c5045', '#1d1a19'], ends: '#1a1f26',
    from: [['NASA, the golden record', 'https://science.nasa.gov/mission/voyager/golden-record-contents/'], ['Which stars it passes, 2019', 'https://arxiv.org/abs/1912.03503']]
  },
  {
    id: 'open', name: 'The days without a date', short: 'No date yet', year: 'Someday', when: '', kind: 'open', picture: ['beams', [-204, 0, 2007]], shows: 'Astesia dives head first along a beam of light',
    text: 'The first person on Mars. The first child born away from the Earth. The first answer to one of our messages. The first craft that arrives at another star. Nobody can say when, or whether. Most of these are up to us.',
    ground: ['#232b39', '#1f2734', '#1b222e', '#1b222e'],
    from: [['NASA, what comes next', 'https://www.nasa.gov/humans-in-space/artemis/']]
  }
];
