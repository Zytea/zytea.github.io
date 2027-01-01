/* Everything you may want to change without touching code. */
export default {
  name: 'Zytea',
  address: 'https://zytea.github.io',             // where the site lives, without a slash at the end
  // for search engines and link previews
  description: 'Course notes, one repo for each course, a chart of days to come, and a map of the real sky, from the Moon to the farthest galaxies.',

  // The sentence on the first screen. It may have links, [Astesia](/astesia/), and **bold** words
  lead: '**[I am Zytea.](/about/)** I take notes, one repo for each course, and leave them where anyone can read them.',

  // The repo tree. It reads your public repos from GitHub every night and again when somebody visits. A repo named like
  // CSC4120-Fall-26 goes under its term. Any other goes under its first topic on GitHub, or under "Projects".
  repos: {
    user: 'Zytea',
    // short titles. Without one, the first part of the description on GitHub is used
    names: {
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
    // repos to leave out, by name. Forks, archived repos and the profile repo stay out by themselves
    hide: [],
    groups: {},                                   // what a topic is called in the tree, for example { cli: 'Tools' }
    next: 'Whatever’s next'                       // the branch that stays open
  },

  // The couplet at the far end of Sky, one string for each line, and what it means
  epigraph: {
    lines: ['穷诸玄辩，若一毫置于太虚', '竭世枢机，似一滴投于巨壑'],
    meaning: 'Exhaust every subtle argument: a single hair placed in the great void. Master every working of the world: one drop let fall into a vast ravine.',
    source: 'Deshan Xuanjian, 9th century'
  },

  // Your own shorthand for formulas: { E: '\\mathbb{E}', norm: '\\lVert #1 \\rVert' } lets you write \E and \norm{x}
  macros: { R: '\\mathbb{R}', N: '\\mathbb{N}', Z: '\\mathbb{Z}', E: '\\mathbb{E}' }
};
