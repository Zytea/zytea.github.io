/* Everything you may want to change without touching code. */
export default {
  name: 'Zytea',
  address: 'https://zytea.github.io',             // where the site lives, without a slash at the end
  description: 'Things I write, push and keep on repeat, under a sky that is really there.',      // for search engines and link previews

  // The sentence on the first screen. The second one is used as long as no post is published.
  lead: 'Things I [write](/writing/), [push](/repos/) and [keep on repeat](/signal/).',
  leadWithoutPosts: 'Things I [push](/repos/) and [keep on repeat](/signal/).',

  // The repo tree. It reads your public repos from GitHub every night and again when somebody visits.
  // A repo named like CSC4120-Fall-26 goes under its term. Any other goes under its first topic on GitHub, or under "Projects".
  repos: {
    user: 'Zytea',
    names: {                                      // short titles. Without one, the first part of the description on GitHub is used
      'CSC4120-Fall-26': 'Algorithms',
      'GED3308-Fall-26': 'Science Fiction',
      'CSC3150-Fall-26': 'Operating Systems',
      'STA4001-Fall-26': 'Stochastic Processes',
      'CSC3160-Fall-26': 'Speech & Language',
      'CSC4160-Fall-26': 'Cloud Computing',
      'CSC4303-Spring-26': 'Network Programming',
      'STA2001-Spring-26': 'Probability & Statistics',
      'DDA3020-Spring-26': 'Machine Learning',
      'CSC3060-Spring-26': 'Computer Systems',
      'CSC3200-Fall-25': 'Data Structures'
    },
    hide: [],                                     // repos to leave out, by name. Forks, archived repos and the profile repo stay out by themselves
    groups: {},                                   // what a topic is called in the tree, for example { cli: 'Tools' }
    next: 'Whatever’s next'                       // the branch that stays open
  },

  // The portrait inside the ring. The build looks for these two files in site/img. If they are only in private/, which is never
  // uploaded, you see her in the preview and visitors see the Moon in her place.
  portrait: { picture: 'her.webp', wind: 'her-wind.png', centre: [.47, .615] },       // centre: the point of the picture the ring goes round

  // The couplet in the last scene, one string for each line, and what it means
  epigraph: {
    lines: ['穷诸玄辩，若一毫置于太虚', '竭世枢机，似一滴投于巨壑'],
    meaning: 'Exhaust every subtle argument: a single hair placed in the great void. Master every working of the world: one drop let fall into a vast ravine.',
    source: 'Deshan Xuanjian, 9th century'
  },

  // Your own shorthand for formulas: { E: '\\mathbb{E}', norm: '\\lVert #1 \\rVert' } lets you write \E and \norm{x}
  macros: { R: '\\mathbb{R}', N: '\\mathbb{N}', Z: '\\mathbb{Z}', E: '\\mathbb{E}' }
};
