# zytea.github.io

[![The top of the front page, with Astesia, painted by Immeasurable](site/root/card.jpg)](https://zytea.github.io)

My site: course notes with a cover for each repo, a chart of days to come, a map of the real sky, and Astesia, my favourite character from the game Arknights. No server, plain files. Building it needs nothing except [Node](https://nodejs.org) 20 or newer.

## Every day

| I want to | I do this |
|:--|:--|
| see the site while I work | `npm run dev`, then open http://localhost:4173. Every change shows as soon as it is saved |
| write a post | `npm run new "A title"`, then write in the file it names. It lies in `drafts`: only this computer has it, and only the preview shows it |
| publish it | move the file to `content/posts` and push |
| publish it later | give it a date in the future. It comes out on that day by itself. Whoever looks into this repo can read it before |
| show a new repo | nothing. The tree asks GitHub every night, and again when somebody visits. It gets a page and a cover by itself |
| say what a repo is about | add a file to `content/repos`, like the one shown under Pages. Without it the page says that nobody has written about it yet |
| give a repo a short title | add a line to `names` in `content/settings.mjs` |
| add a picture | `python tools/picture.py picture.png name`. It makes the two small files that the site needs, in `site/img`. A few lines in `content/pictures.mjs` put it on Credits too |
| change what I am into | edit `content/now.md`, one line for each thing, as described under Now |
| change the sentence, the couplet, the address | edit `content/settings.mjs` |

After a push the site is online in a minute or two. If something is wrong, the old site stays up and GitHub sends a mail. Its link leads to the log, and the last lines there name the file and the mistake. A link within the site that leads nowhere is a mistake too. `npm run build` says all of this before a push.

When nothing is pushed here for 60 days, GitHub may stop the nightly run. The site stays online; a push, or "Enable workflow" under Actions, Site, starts the nights again.

Once a year the days in `content/atlas.mjs` want a look: plans slip, and some days come.

## Posts

A post is one Markdown file in `content/posts`. The file name is its address. With pictures it is a folder: `content/posts/my-post/index.md`, and the pictures next to it.

`content/posts/how-to-write-here.md` shows everything a post can do: formulas, code, tables, boxes, notes, captions, live drawings. It says `draft: true`, so only the preview shows it. The file can still be read in this repo: what nobody may see yet belongs in `drafts`.

`summary:` is the sentence in lists and under shared links. Left empty, the first sentences of the post stand in for it. `kind:` is a word like Essay or Note that stands beside the date. A post of the kind Manual stays off the front page.

Every post lies under one of eight skies, in turn, and its page takes the colours of that sky. `sky: aurora` in the first lines asks for a certain one. They are in `content/skies.mjs`, two hues for each.

The page Writing is a flight away from Jupiter. Every post stands as many light days from it as the post is old, and its four large moons stand round it as they did on that evening. So the page changes a little every day without anybody writing. `site/js/flight.js` draws it.

As long as no post is published, nothing on the site leads to Writing. It appears with the first one.

## Now

`content/now.md` has a line for each thing. What stands behind its first comma says more about it:

```
After hours: Stellaris, a game with a whole galaxy to look after
```

Under `Pictures:` stand works by other painters. The site shows none of them. It links to them, and a world stands there in their colours:

```
- [MULE](https://www.pixiv.net/artworks/114248039) ああもんど {giant #1a211e #3c4a43 #8b9189 #d3d0c8 #c2311c}
```

In the braces: which world (`giant`, `moon`, `ring`, `sea`, `mast` or `fossil`), four greys from dark to light, and one loud colour, all read out of the picture itself. Without braces it gets a world in plain greys. `tools/scenes/worlds.py` works out the six.

## Repos

A repo finds its own branch in the tree:

- named like `CSC4120-Fall-26`: under its term
- with a topic on GitHub: under that topic
- anything else: under Projects

Forks, archived repos and private repos stay out.

On the front page the tree has room for sixteen rows. When there are more repos than that, the older terms fold into one row each, and the row leads to that term on Repos.

Eight covers wait for the next repos (`tools/spare.mjs`). They are given out one after the other, and after the eighth they begin anew in other colours, so 24 repos pass before two look alike. To give a repo one of its own, add an entry to `content/covers.mjs`: which picture moves on it, its colours, and the one colour that stays loud on its page. The top of that file explains it.

## Pages

The words are Markdown files:

```
content/repos/     one file for each repo
content/sky/       one for each of the seven steps, and in ways/ what lies between two of them
content/pages/     about, astesia, credits, now, signal
```

They all begin with a few lines between two rows of dashes. For a repo:

```
---
repo: CSC4120-Fall-26
summary: What is in it, in one sentence.
topics: One thing > notes/one.md | Another thing > notes/two.md#a-part-of-it | A third
plate: paths
drawn: glances | halves
score: 1 / 2 3 4
live: left
---
## A heading for every chapter

And then the words, as many as you like.
```

Behind the `>` of a topic stands where it is in the repo: a file, a folder with a stroke at its end, or one part of a file. On the page the topics hang on one large thing, and each leads to its place. Which thing that is, the picture on the cover decides (`tools/backs.mjs`).

`plate: paths` puts the live drawing `site/js/plates/paths.js` beside the second chapter, on the side that `live` names, and `drawn` gives the others a drawing from `tools/sketches.mjs`. `score` is the order of the chapters: those before the stroke are read at night, the others by day. Only `repo` has to be there. The top of `tools/content.mjs` says which lines each folder knows. When one is missing, the build names it.

What is not words but belongs to them stands beside the folders, each file with a note at its top:

```
content/covers.mjs      the covers of the repos
content/skies.mjs       the eight skies of the posts
content/atlas.mjs       the days in the Atlas, and where each date comes from
content/sky.mjs         the real things that pass on the way through Sky
content/figures.mjs     the paintings of Astesia
content/pictures.mjs    whose all the other pictures are
```

## The station, and how pages end

At the top of Repos hangs a wheel that is still being built. It has one module for every repo, with its number on it, and the next one is already on its way. It grows by itself with the list from GitHub. The wall below goes from the morning of this term into the night of the first one.

Every page ends with a picture of the place it leads to, and the name of that place is made of what is there: FIRST LIGHT stands on the horizon of the sea, ATLAS shines in the lights of cities on the night side of the Earth, WRITING is trodden into snow, REPOS is put together from girders. From one repo to the next one walks along the hull of the station, and the name is painted on it. The same small traveller is in most of them.

`tools/ends.mjs` has one such picture for each place, and `nextOf()` in `tools/parts.mjs` says which place comes after which.

## Colours

Only covers are loud. A page is one family of greys that leans to a hue: light and a little warm where its light comes from, dark and cool below, with mist between the two. On it one thing at a time keeps a full colour, and it is the thing the page is about.

Vermilion belongs to Astesia's pen. It marks what was corrected, what is new, and "you are here".

`tools/colour.mjs` works out the greys. A repo gets them from the two hues in `content/covers.mjs`, a post from its sky, and a day in the Atlas from the four colours in its entry.

## Pictures

All of them are in `site/img`, as AVIF. A painting that fills the window is 3200 pixels wide, because a large sharp screen shows no more than that. Most others are smaller. Beside nearly every file lies one that is half as wide, for smaller screens. `python tools/picture.py` makes both sizes out of any picture.

Astesia is painted by [Immeasurable](https://www.pixiv.net/users/27457584), [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). She belongs to the game Arknights, © Hypergryph. `content/figures.mjs` lists the paintings and `content/pictures.mjs` the photographs and engravings. The page Credits is made of these two lists: a new painting appears there by itself, and `SHOTS` in `tools/credits.mjs` says where in the row it hangs, how large, and which way it passes.

The code, most of the texts, the covers and the drawings were made by Claude, an AI model from Anthropic. So were the landscapes, the station, the worlds on Now and the craft in the Atlas: small scripts in `tools/scenes/` work out their shapes and the light on them. No image generator has painted anything here.

## Where things are

```
content/          the words, and what stands beside them
drafts/           texts that are not ready yet. Git leaves them out, so only this computer has them
site/js/          one file for each page, and what they share
site/js/plates/   the live drawings. The top of kit.js explains how one is made
site/css/         base.css has the colours and the typefaces; every page has its own file besides
site/img/         the pictures
tools/            the builder: Markdown, formulas, code colours, and one file for each kind of page
tools/art.mjs     what moves on the covers, and lies huge and faint behind the chapters
tools/spare.mjs   the same for repos that have no cover of their own yet
tools/pen.mjs     the one pen of all drawings on the repo pages: a camera, bodies, light and shade
tools/ends.mjs    the pictures at the ends of the pages
tools/scenes/     the scripts that work out the landscapes, the station, the worlds and the craft. Each writes its picture into site/img
tools/picture.py  makes a picture ready for site/img. The build itself needs none of the scripts in Python
test/             npm test, GitHub runs it before every publish
```

A repo or a post leads into the next one when one reads on: that page comes in below, and the address goes along. `site/js/onward.js` does it.

Sky goes from the Moon to the edge of all we can see. The top of `site/js/universe.js` says which file draws which step and which way between two steps. Every star and galaxy with a name comes from a catalogue; the words about them are in `content/sky/`. `VIEWS` in `site/js/outward.js` says from where one looks at each step.

The front page ends under the Pole Star. `site/js/shafts.js` lets its light fall through the letters of the motto, and the Big Dipper carries the pages.

Everything can be reached with the Tab key. `site/js/reach.js` goes on through the page until what has the focus can be seen.

`node tools/cards.mjs` makes the pictures for shared links anew, after a change to how the top of a page looks.

`npm run dev public` shows exactly what visitors get.

A domain of my own: set it in the repo under Settings, Pages, and write it into `address` in `content/settings.mjs`.
