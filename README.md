# zytea.github.io

One ring, seven scenes, no server. Plain files, built by a small script with nothing to install except [Node](https://nodejs.org) 20 or newer.

## Every day

| I want to | I do this |
|:--|:--|
| see the site while I work | `npm run dev`, then open http://localhost:4173. Every change shows as soon as it is saved |
| write a post | `npm run new "A title"`, then write in the file it names |
| publish it | take the line `draft: true` out of the file and push |
| publish it later | give it a date in the future. It comes out on that day by itself |
| show a new repo | nothing. The tree asks GitHub every night, and again when somebody visits |
| give a repo a short title | add a line to `names` in `content/settings.mjs` |
| change what I am into | edit `content/now.md` |
| change the sentence, the couplet, the address | edit `content/settings.mjs` |

After a push the site is online in a minute or two. If something is wrong, the old site stays up and GitHub sends a mail that names the file and the mistake.

## Posts

A post is one Markdown file in `content/posts`. The file name is its address. With pictures it is a folder: `content/posts/my-post/index.md`, and the pictures next to it.

`content/posts/how-to-write-here.md` shows everything a post can do: formulas, code, tables, boxes, notes, captions, covers. It is a draft, so only the preview shows it.

As long as no post is published, the site has no Writing scene. It appears with the first one.

## Repos

A repo finds its own branch in the tree:

- named like `CSC4120-Fall-26`: under Course notes and its term
- with a topic on GitHub: under that topic
- anything else: under Projects

Forks, archived repos and private repos stay out.

## The portrait

`private/` is never uploaded. What lies there is only visible in the preview: my own drafts, and for now the portrait. Visitors see the Moon in her place. To show her to everyone, move `her.webp` and `her-wind.png` from `private/` to `site/img/` and push. A picture that somebody else has drawn needs their permission first.

## Where things are

```
content/          what I write: settings, now, posts
private/          only on this computer: drafts and pictures that are not public
site/js/          the stage. layout.js says where everything stands in each scene: start there
site/css/         base.css has the colours and typefaces, stage.css the scenes, post.css the pages for reading
site/img/         pictures of the stage
tools/            the builder: Markdown, formulas, code colours, pages
test/             npm test, GitHub runs it before every publish
```

`npm run dev public` shows exactly what visitors get.

A domain of my own: set it in the repo under Settings, Pages, and write it into `address` in `content/settings.mjs`.
