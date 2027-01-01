---
repo: CSC3200-Fall-25
plate: balance
caption: Star names leave the ring around the Moon one by one and look for their place in a search tree, earlier letters to the left, later ones to the right. When one side of a beam hangs two levels deeper than the other, that part is hung anew.
drawn: full | swaps
score: 1 4 3 / 2
live: middle
summary: How to keep things so that they are found again quickly: lists, queues, hash maps, trees and graphs, built by hand.
topics: Compilation > Review.md#0-compilation | Pointers and arrays > Review.md#5-pointers--arrays | Classes > Review.md#6-classes | Templates and iterators > Review.md#7-template-and-iterator | Linked lists > Review.md#11-linked-lists | Stack (LIFO) > Review.md#12-stack-lifo | Queue (FIFO) > Review.md#14-queue-fifo | Map and hash map > Review.md#16-map-extended-set | Binary search trees > Review.md#175-bst | AVL trees > Review.md#18-avl-trees | Red-black trees > Review.md#19-rbt | Heap > Review.md#20-heap | Graph > Review.md#22-graph | Sorting > Review.md#25-sorting
also: dsa, 数据结构
---
## From the first pointer to the red-black tree in one text

My notes are a single long review. They begin with the language itself, C++, and with what a compiler does. Then nearly every structure is written out by hand, down to the parts that are easily forgotten: how it is copied, how it cleans up, how one walks through it. Graphs, running times and sorting follow, and exercises close the review. Headings, terms and code are in English, many of the explanations in Chinese.

## Fifteen names, four questions

A search tree finds a name by asking the same thing at every stop: earlier in the alphabet, or later. That is quick only while the tree is spread out. If the names arrive in alphabetical order, each one hangs below the last, the tree is a list again, and the fifteenth name takes fifteen questions. An AVL tree therefore compares the depth of both sides at every name, and as soon as they differ by two levels, it rehangs that part. In the drawing four questions are then enough for every name. Only the names between the new one and the top have to be checked, because nothing has changed anywhere else.

## A full ring looks exactly like an empty one

A waiting line can live in a ring of places. Newcomers join at the back, others leave at the front, and both ends keep walking around. When the last place is taken, the back has caught up with the front, and that is also what an empty ring looks like. The notes put three ways out side by side: keep a count, remember a flag, or add one place that always stays free.

## Swapping neighbours can never be fast

Suppose a shelf of books may be sorted only by exchanging two neighbours. An exchange repairs at most one pair that is the wrong way round, and on a shuffled shelf half of all pairs are, on average: about a quarter of a million for a thousand books. No clever choice of swaps gets around that. A quicker method has to move a book farther than one place at a time.
