# zytea.github.io

A ship with eight rooms, no server. Plain files, built by a small script with nothing to install except [Node](https://nodejs.org) 20 or newer.

## Every day

| I want to | I do this |
|:--|:--|
| see the site while I work | `npm run dev`, then open http://localhost:4173. Every change shows as soon as it is saved |
| write a post | `npm run new "A title"`, then write in the file it names. It lies in `private/drafts`: only this computer has it, and only the preview shows it |
| publish it | move the file to `content/posts` and push |
| publish it later | give it a date in the future. It comes out on that day by itself. Whoever looks into this repo can read it before |
| show a new repo | nothing. The tree asks GitHub every night, and again when somebody visits |
| say what a repo is about | add a file to `content/repos`, like the one shown under Pages. Without it the page says that nobody has written about it yet |
| give a repo a short title | add a line to `names` in `content/settings.mjs` |
| change what I am into | edit `content/now.md` |
| change the things in the cabin | edit `content/cabin.mjs` |
| change the sentence, the couplet, the address | edit `content/settings.mjs` |

After a push the site is online in a minute or two. If something is wrong, the old site stays up and GitHub sends a mail. Its link leads to the log, and the last lines there name the file and the mistake. Small things, like a dead link in a post, only stand in the log: the site goes online with them.

When nothing is pushed here for 60 days, GitHub may stop the nightly run. The site stays online; a push, or "Enable workflow" under Actions, Site, starts the nights again.

## Posts

A post is one Markdown file in `content/posts`. The file name is its address. With pictures it is a folder: `content/posts/my-post/index.md`, and the pictures next to it.

`content/posts/how-to-write-here.md` shows everything a post can do: formulas, code, tables, boxes, notes, captions, live drawings. It says `draft: true`, so only the preview shows it. The file can still be read in this repo: what nobody may see yet belongs in `private/drafts`.

`summary:` is the sentence in lists and under shared links. Left empty, the first sentences of the post stand in for it.

As long as no post is published, the site has no Writing scene. It appears with the first one.

## Repos

A repo finds its own branch in the tree:

- named like `CSC4120-Fall-26`: under its term
- with a topic on GitHub: under that topic
- anything else: under Projects

Forks, archived repos and private repos stay out. When there are more names than a window has room for, the oldest terms fold into one line each, and long branches keep their newest names.

## Pages

Every scene of the front page has a page behind it with more to read. The words are Markdown files:

```
content/repos/     one file for each repo
content/models/    one for each picture of the universe
content/sky/       one for each of the seven steps, and in ways/ what lies between two of them
content/pages/     everything else: the cabin, the ship, the signal, now, the gallery, the credits
```

They all begin with a few lines between two rows of dashes. For a repo:

```
---
repo: CSC4120-Fall-26
summary: What is in it, in one sentence.
plate: paths
---
And then the words, as many as you like.
```

`plate: paths` puts the live drawing `site/js/plates/paths.js` beside the text and may be left out. The top of `site/js/plates/kit.js` explains how a drawing is made. The top of `tools/content.mjs` says which lines each folder knows. When one is missing, the build names it.

A new picture on the wall, a painting among the credits, a part of the ship: the tables `FRAMES`, `TOGETHER`, `DECKS` and `KIT` in `tools/pages.mjs` say where each one hangs.

## Whose pictures these are

Astesia is a character of the game Arknights, © Hypergryph. The five paintings of her in `site/img` (`autumn`, `violin`, `viola`, `new-year`, `winter`) are by [Immeasurable](https://www.pixiv.net/users/27457584), changed as `content/figures.mjs` says, and stay under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/): name the painter, make no money with them, share what you make under the same terms. The same goes for `site/root/card.jpg`, which shows one of them. The rooms, the starship, the cabin, the instruments and the three deep nights behind Sky (`deep-stars`, `deep-islands`, `deep-web`) were painted by an image model from OpenAI for this site. The code, the texts and the live drawings were made by Claude, an AI model from Anthropic.

For the code, the texts and the name nothing is said yet, and without a word nobody else may use them. To allow it, add a `LICENSE` file, and write into it that it does not cover the pictures of Astesia.

A picture by somebody else needs their permission before it goes into `site/img`.

## Where things are

```
content/          the words: settings, now, posts, pages
private/          only on this computer: drafts. Git leaves it out, so keep a copy of what matters to you
site/js/          the stage. layout.js says where everything stands in each scene: start there
site/js/plates/   the live drawings
site/css/         base.css has the colours and typefaces, stage.css the scenes, page.css the pages for reading
site/img/         the painted rooms, the instruments, and her
tools/            the builder: Markdown, formulas, code colours, pages
test/             npm test, GitHub runs it before every publish
```

Sky goes from the planets to the edge of all we can see. The top of `site/js/universe.js` says which file draws which step and which way between two steps. Every star and galaxy in it comes from a catalogue; the words about them are in `content/sky/`.

`npm run dev public` shows exactly what visitors get.

A domain of my own: set it in the repo under Settings, Pages, and write it into `address` in `content/settings.mjs`.
