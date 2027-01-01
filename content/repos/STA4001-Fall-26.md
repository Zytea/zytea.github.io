---
repo: STA4001-Fall-26
plate: chain
caption: A red light wanders between five planets by pure chance, and every visit leaves a fine ring. The black and white rings, computed beforehand, show where the visits settle in the long run, and the number at the bottom right how many of a hundred are still out of place.
drawn: family | stream
score: 1 3 / 2 4
live: left
summary: What can be said about things that move by chance: Markov chains, random arrivals and waiting lines.
topics: Computing by conditioning > lec/chap 1 Review of probability tools.md#7-computing-expectations-by-conditioning | The ballot problem > lec/chap 1 Review of probability tools.md#10-matches-and-the-ballot-problem | Transition matrix > lec/chap 2 DTMC.md#1-definition-and-transition-matrix | Classification of states > lec/chap 2 DTMC.md#3-classification-of-states | Basic limit theorem > lec/chap 2 DTMC.md#45-basic-limit-theorem | Time reversible chains > lec/chap 2 DTMC.md#6-time-reversible-markov-chains | Gambler's ruin > lec/chap 2 DTMC.md#71-gamblers-ruin | PageRank > lec/chap 2 DTMC.md#72-pagerank | Branching processes > lec/chap 2 DTMC.md#73-branching-processes | Poisson processes > lec/chap 3 Poisson Processes.md#2-poisson-process | Thinning and superposition > lec/chap 3 Poisson Processes.md#5-thinning-and-superposition | Continuous-time Markov chains > lec/chap 4 CTMC.md | Queueing models > lec/chap 4 CTMC.md#6-queueing-models | Jackson networks > lec/chap 4 CTMC.md#65-tandem-queues-and-jackson-networks
also: Markov chains, 随机过程
---
## Four chapters with the questions built in

The first chapter collects the tools of probability, above all one trick: pretend to know the unknown, then average over it. The second is about chains that move step by step and forget how they got here, the third about arrivals nobody has planned, and the fourth lets chains move at any moment, which leads to waiting lines. Each opens with a sheet of facts for the exam. Then come short points in English and, after every idea, the questions that need it: more than two hundred, solved line by line.

## A walk that ranks the web

A surfer clicks through five pages at random, always following a link. In the long run every page gets a fixed share of the clicks, wherever the walk began. That is its PageRank. The drawing here runs this very example, with planets for pages. The share also says how long a page waits: one with a fifth of the clicks sees the surfer again after five clicks on average.

## When a family line dies out

Everybody has a random number of children. If the average is at most one, the line ends for certain, unless everybody has exactly one child. Above one, the chance of ending can still be worked out from the chances of having no child, one, two or more. Take bacteria that die or stay as they are, a quarter of the time each, and split otherwise: the line of a single cell dies out in half of all cases. For a hundred cells the chance is one in a number with 31 digits.

## What leaves a queue looks like what came in

People arrive at random, wait, are served and go. Once the simplest kind of queue has settled, those who leave form a stream just as random as those who arrive, at the same rate. That is Burke's theorem, so a second counter behind the first can be worked out as if it stood alone. The notes end with open networks of counters, where this works even if some are sent back to wait again.
