---
title: How this ship holds together
summary: Six parts keep this site going, and all of them are plain files that anybody can open and read.
plate: route
caption: The scenes of this site are planets, the pages below them moons, and single pages are comets. The map reads the list of all pages, so a new page turns up by itself.
---
## Bridge: nobody at the helm

There is no server program behind this site, no database and no login. Every page is a finished file, written before anybody asks for it, and GitHub Pages hands it out.

The ship does not know who comes aboard. It sets no cookies, has no counter and loads no program from anywhere else. Only GitHub [logs the addresses of visitors](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) for security.

## Habitat: one file for each text

Every longer text on board is one Markdown file. A few lines at its top say what it is about and, for most, which drawing goes with it. A converter written for this site makes the page, formulas and coloured code included. The workshop, [the repo itself](https://github.com/Zytea/zytea.github.io), needs [Node](https://nodejs.org) and nothing else: the list of packages is empty.

A post dated next week comes out next week. Every build looks for links on this site that lead nowhere.

Without JavaScript the drawings and the sound are gone. The texts, the links and the index stay.

## Dish: it listens every night at 03:17

At 03:17, UTC+8, a timer at GitHub wakes the builder. It asks for the list of public repos and puts the whole site together anew, so yesterday's new repo has its page by morning. When GitHub is busy, the timer [can run late](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule). When no list comes, the one that is already online is used.

When you open a scene, your browser asks GitHub again, at most once in fifteen minutes. In between it uses a copy that it keeps, and that copy is all this site stores in your browser.

## Hold: every repo finds its place

The hold sorts itself. A repo named like a course goes under its term, any other under its first topic, and without a topic under Projects. Forks, archived repos and private ones stay ashore.

Each repo on board has a page. Its text is a Markdown file that names the repo; until there is one, the page says that nobody has written about it yet.

## Sails: light, sky and sound are made on the spot

Each room is a single painting, and Sky has three more, for the nights beyond the planets. What moves is the light, which a small program on the graphics chip works out many times a second: it brightens and dims a little, as if clouds passed outside. When you leave a room, the next one opens inside the thin line like a porthole.

The stars are where they were measured, the planets where they are right now, by [formulas from JPL](https://ssd.jpl.nasa.gov/planets/approx_pos.html) that are good from 1800 to 2050. The [music](/signal/) is made of oscillators and noise, and nothing sounds before you ask for it. All of it runs in your browser without a library.

If your system asks for less motion, time stands still in the rooms, the scenes change without gliding, and the drawings wait for your hand.

## Engines: started by a push

After a push, GitHub runs the tests, builds every page and puts the result online. If a test fails, everything stops there and the old site stays up. The nightly run is the same engine, started by the clock.
