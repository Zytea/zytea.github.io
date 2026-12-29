---
title: From a click to a kick
summary: The browser builds every drum and every note here from tones and noise, a moment before it sounds.
plate: record
caption: Every wave on this record is the real sound of one instrument. A turn is one stroke, 0.4 seconds slowed down fifty times.
---
Browsers usually keep pages [silent until somebody clicks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices). The first click on Play, an empty step or the record wakes the sound engine, and every stroke is put together anew, heard once and thrown away. Nothing is a recording.

## A kick is a tone that falls

A kick is a 12-millisecond click of noise and a tone that slides from 155 hertz down to 43 in 0.11 seconds. In the outermost groove of the record you can see its waves grow wider.

The snare is noise around 1,900 hertz and a short falling tone. The hat is noise alone: random numbers, filtered until little below 8,200 hertz is left, and gone after 45 milliseconds.

## The page has two clocks

At 138 beats a minute a step lasts 109 milliseconds, and the timer of a web page can come [tens of milliseconds late](https://web.dev/articles/audio-scheduling). No drummer would get away with that. So the timer plays nothing. Every 25 milliseconds it looks 120 milliseconds ahead and books what is due there with the sound engine, whose clock is exact to about 0.02 milliseconds.

## Five notes, like the black keys

Switch on a step of Bass or Arp: its place in the row decides the note, and the note fits whatever else is playing. Both know only F, A flat, B flat, C and E flat, a minor pentatonic scale, spaced like the black keys of a piano. [Played at random](https://arxiv.org/pdf/2309.10719v4#page=9), those already sound like a melody, because no two of them are a semitone apart, the distance that clashes.

## A pattern is eighty signs long

Each instrument has sixteen: a dot for silence, an x for a stroke, a digit for a note. A pattern travels inside its link, behind a # and the tempo, and that part [never reaches the server](https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment).

The pattern ZYTEA is the name on the front page as a tune: sixteen steps from left to right, high strokes as high notes. Its Arp plays 9742566554455444. The 9 is the top bar of the Z, the 2 the stem of the Y.
