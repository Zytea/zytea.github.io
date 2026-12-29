/* Astesia, one painting for each scene. All of them are by Immeasurable, who lets everybody share and adapt them
   under CC BY-NC-SA 4.0: say whose they are, do not make money with them, and pass on what you make under the same
   licence. Every page does the first of these for you.

   To put another painting into a scene: cut it out, save it in site/img twice, about 2000 and 1000 pixels wide
   (name.avif, name-small.avif), and change its entry here. What you say about it stands in content/pages/astesia.md,
   under a heading with the name of the file.

     file, title, work    its name in site/img, what it is called, and its number on pixiv
     means                the title in English
     changed              what was done to it. The licence asks for this
     size                 how large name.avif is, in pixels
     head                 the middle of her head, and how wide it is
     strands              what the wind may move. One line for each strand, from the root to the tip: how freely it
                          moves at the root, how freely at the tip, then its points x,y
                          A strand that begins with 0 0 holds still, and so does everything close to it
     stars                stars in her hair that glint, as x,y

   All places are measured in widths of the picture, from its upper left corner. */
export default {
  artist: 'Immeasurable', profile: 'https://www.pixiv.net/users/27457584',
  licence: 'CC BY-NC-SA 4.0', terms: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',

  scenes: {
    home: {
      file: 'autumn',
      title: '在秋末的荒原上和星极一起等待日落',
      means: 'Waiting for the sunset with Astesia, on the moor at the end of autumn',
      changed: 'cut out, mirrored, colours adjusted',
      work: 113592722,
      size: [2200, 1936],
      head: [.2815, .235, .383],
      strands: `
        0 .55  .42,.36 .50,.405 .59,.44
        0 .9   .42,.38 .52,.45 .64,.50 .745,.535
        0 1    .42,.41 .54,.49 .68,.56 .80,.585 .90,.585
        0 1    .42,.44 .52,.53 .66,.62 .80,.68 .90,.735 .955,.795
        0 1    .41,.47 .50,.58 .62,.68 .73,.75 .82,.82
        0 1    .41,.50 .46,.61 .55,.73 .67,.82 .83,.875
        0 .9   .405,.54 .43,.66 .48,.77 .54,.88
        0 .6   .405,.60 .415,.72 .43,.88
        .05 .5 .11,.20 .10,.28 .125,.35 .14,.42 .115,.48
        .05 .5 .145,.40 .15,.48 .165,.51 .15,.57
        .05 .4 .19,.40 .20,.47 .18,.57
        0 .45  .29,.34 .30,.42 .26,.50 .19,.58 .155,.635
        0 .3   .27,.30 .26,.35 .262,.385
        0 .6   .345,.055 .345,.03 .36,.018
        0 .5   .445,.13 .462,.10
        0 .5   .45,.25 .48,.275 .51,.29
        0 0    .13,.27 .20,.33 .25,.38
        0 0    .22,.24 .27,.29
        0 0    .25,.45 .30,.48 .37,.50
        0 0    .35,.56 .38,.66 .35,.80
        0 0    .22,.66 .26,.80
        0 0    .10,.72 .12,.85
        0 0    .15,.16 .25,.10 .36,.10 .44,.18 .44,.26 .42,.32`,
      stars: '.275,.146 .345,.148 .408,.183 .437,.207 .433,.46 .42,.51 .535,.556 .551,.58 .61,.635 .568,.609 .647,.539 .669,.59 .774,.763 .806,.666 .934,.735 .893,.723 .455,.671 .483,.647 .58,.687 .656,.674 .515,.623'
    },
    ship: {
      file: 'violin',
      title: '演奏小提琴的星极-Astésia Jouer du Violon',
      means: 'Astesia playing the violin',
      changed: 'cut out, colours adjusted',
      work: 123855738,
      size: [2430, 1164],
      head: [.262, .06, .085],
      strands: `
        .1 .9  .39,.135 .50,.115 .62,.09 .70,.11 .80,.115 .86,.12 .90,.155 .97,.175
        .1 .7  .39,.15 .48,.155 .57,.17
        0 .4   .29,.06 .31,.10 .34,.14 .355,.18
        0 .35  .28,.09 .30,.14 .33,.18
        0 .2   .235,.05 .225,.08
        0 .6   .16,.27 .12,.31 .06,.35 .02,.39
        0 .5   .155,.29 .165,.34 .178,.38
        0 .3   .19,.20 .12,.23 .05,.258
        0 .35  .33,.17 .38,.185 .415,.182
        0 .3   .33,.22 .375,.24
        0 .3   .28,.26 .30,.31
        0 .4   .262,.27 .275,.32 .285,.36
        0 0    .125,.035 .16,.045 .21,.075 .24,.10
        0 0    .135,.155 .16,.12 .20,.11 .25,.095
        0 0    .25,.04 .26,.07
        0 0    .22,.13 .23,.17
        0 0    .22,.32 .25,.38 .28,.46
        0 0    .22,.22 .23,.28
        0 0    .19,.16 .16,.13`
    },
    signal: {
      file: 'viola',
      title: '演奏中提琴的星极-Astésia Jouer du Viola',
      means: 'Astesia playing the viola',
      changed: 'cut out, colours adjusted',
      work: 153593354,
      size: [1790, 1562],
      head: [.37, .10, .19],
      strands: `
        0 .7   .47,.15 .56,.18 .66,.20 .76,.205 .87,.235
        0 1    .48,.20 .60,.24 .72,.285 .82,.30 .84,.33
        0 .8   .52,.33 .60,.36 .66,.385
        0 .3   .29,.14 .275,.23 .27,.32
        0 .2   .33,.20 .30,.30
        0 .35  .58,.46 .70,.45 .80,.44 .90,.44
        0 .45  .60,.55 .75,.58 .90,.60 .97,.61
        0 .4   .65,.65 .78,.72 .91,.78
        0 .3   .30,.47 .18,.55 .03,.63
        0 .35  .25,.62 .12,.72 .09,.80
        0 0    .36,.12 .42,.17
        0 0    .34,.04 .42,.06
        0 0    .39,.22 .50,.26 .62,.30 .78,.355
        0 0    .62,.03 .50,.24 .39,.43
        0 0    .26,.26 .20,.40 .33,.37 .42,.37
        0 0    .46,.31 .52,.39 .62,.35 .68,.30
        0 0    .35,.28 .37,.45 .38,.60
        0 0    .32,.80 .45,.82`
    },
    now: {
      file: 'new-year',
      title: '迎乙巳新年',
      means: 'Welcoming the year of the Snake',
      changed: 'cut out, the signature moved into her hair, colours adjusted',
      work: 126658791,
      size: [1713, 1963],
      head: [.385, .255, .43],
      strands: `
        0 .5   .60,.33 .62,.50 .66,.62 .70,.72 .75,.80 .80,.88 .80,.97
        0 .7   .60,.40 .62,.56 .66,.74 .72,.90 .80,1 .87,1.08 .89,1.146
        0 .6   .58,.45 .60,.66 .63,.86 .70,1.03 .78,1.146
        0 .5   .56,.50 .58,.72 .60,.92 .64,1.146
        .05 .45 .20,.15 .17,.27 .18,.36 .18,.40
        .05 .5 .22,.34 .235,.46 .215,.55 .22,.63 .26,.67
        .05 .4 .30,.45 .32,.55 .335,.60
        0 .35  .44,.32 .465,.44 .48,.52 .47,.60 .42,.66
        .1 1   .676,.21 .677,.30 .677,.38
        .1 1   .71,.21 .71,.28 .71,.37
        .05 .5 .52,.33 .52,.42 .525,.515
        .05 .4 .298,.42 .302,.52
        0 0    .28,.36 .34,.44 .38,.40
        0 0    .36,.30 .42,.36
        0 0    .20,.70 .15,.85 .20,1
        0 0    .35,.72 .45,.66 .55,.64 .55,.80
        0 0    .30,.95 .50,.90
        0 0    .10,1.05 .30,1.1
        0 0    .50,1.05 .55,1.146
        0 0    .25,.12 .35,.08 .50,.10 .58,.15 .62,.18 .72,.183
        0 0    .65,.45 .73,.45`
    },
    sky: {
      file: 'winter',
      title: '星极-初冬',
      means: 'Astesia, early winter',
      changed: 'cut out, colours adjusted',
      work: 125746914,
      size: [1820, 1532],
      head: [.385, .2, .36],
      palm: [.943, .722],
      strands: `
        0 .3   .22,.22 .225,.30 .25,.40
        0 .25  .30,.25 .31,.38
        0 .5   .40,.20 .43,.26 .455,.30 .44,.36 .42,.38
        0 .35  .39,.24 .41,.33 .42,.39
        0 .4   .51,.35 .50,.40 .53,.45
        0 .12  .50,.10 .53,.14 .55,.15
        0 0    .45,.17 .53,.20 .54,.30 .45,.32
        0 0    .22,.12 .30,.06 .42,.04 .54,.10
        0 0    .05,.48 .20,.42 .35,.44 .44,.58
        0 0    .50,.45 .58,.55 .56,.70
        0 0    .15,.70 .30,.65 .40,.75
        0 0    .55,.78 .70,.76 .80,.75 .93,.73`
    }
  }
};
