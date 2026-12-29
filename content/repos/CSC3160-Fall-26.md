---
repo: CSC3160-Fall-26
plate: attention
caption: Nine words in two languages, tied by threads: the more attention a word pays to another, the more of its threads go there. By meaning it looks for its translation, by grammar for its neighbours.
summary: How machines hear, read and speak: the voice, sound as numbers, words as directions, and models that answer.
topics: Source-filter model | Hearing thresholds and masking | Nyquist and aliasing | Cepstrum | Dynamic time warping | Subword tokenization and BPE | Word2vec: CBOW and skip-gram | N-gram language models | Neural machine translation | Self-attention | Automatic speech recognition | Text-to-speech synthesis | Large language models | Affect: feelings in language
---
## From a sound in the air to an answer

Six long texts follow twenty-three lectures: first the voice, the ear and sound as numbers, then words, grammar and translation, and at last the models that recognize speech, speak and chat. Each opens with a condensed list of facts and then explains one idea after another, in English with a Chinese word here and there. Questions come right after the idea they need, and with multiple choice the wrong answers get their reasons too. Two collections of solved questions and a tutorial on sound go with them.

## A voice has two halves

The vocal folds make a buzz, and how fast they do it is the pitch. Throat, tongue and lips form a tube that lets some tones pass better than others, and that makes the vowel. The two halves hardly know of each other. Whispering switches the buzz off, and the vowels are still there. Helium changes how the tube rings, so the voice turns comical although the pitch barely moves. A plain tube of 17 centimetres, about the length of the real one, rings at 500, 1500 and 2500 hertz, close to the little vowel at the start of “about”.

## Cherries point the same way as strawberries

What a word means can be counted. In one table, cherry turns up near pie 442 times, strawberry 60 times, digital 5 times. Read as directions, the two fruits point the same way and digital almost at a right angle to them, though nobody has told the machine what a fruit is.

## Words that look at each other

In a Transformer every word asks for something and offers something. Then it collects from the whole sentence, itself included, and takes most from where question and offer fit best. One such way of looking is called a head; real models have many, the drawing has two. By meaning, the words find their translations; only “the” finds nobody and keeps two threads out of three, since Latin has no word for it. By grammar the two sentences let go of each other, and every little word holds on to its noun.
