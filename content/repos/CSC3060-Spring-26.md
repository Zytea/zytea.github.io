---
repo: CSC3060-Spring-26
plate: bits
caption: Thirty-two lights write one number, here a distance in kilometres. The brass hand shows how large it is, the blue needle how wide the gap to the next number is, and the two grow together.
summary: What a computer really does with a program, from single bits and instructions to pipelines, caches and linking.
topics: Information is bits + context | Data representation | Floating-point representation | RISC-V ISA | Calling convention | Processors and logic designs | Pipelined implementation | Pipeline hazards | Code scheduling | The memory hierarchy | Optimizing program performance | Linking
---
## Every chapter twice, and the quizzes choice by choice

Each chapter has a long version and a condensed one for looking things up. The path leads from bits to RISC-V instructions, through a processor built step by step, and on to caches, faster programs and the linker. Most of the long versions mix English with Chinese explanations, the condensed ones are almost entirely in English. More than two hundred quiz questions are taken apart, largely in Chinese: why this answer is right, and what is wrong with the others.

## Between two numbers there is a gap

A computer often has just 32 bits for a number: one for the sign, eight for its size, 23 for the exact place. Every doubling gets the same supply of numbers, so they lie ever farther apart. Up to $2^{24}$, which is 16,777,216, every whole number can be written. After that the odd ones are missing, and past twice that number everything that is not a multiple of four. The notes follow 123,456,789, which is stored as 123,456,792. Add 3.14 to ten billion, take the ten billion away again, and nothing is left. The small number fell into a gap.

## A good guess gives in only after two mistakes

A processor works like an assembly line and starts the next instructions before the last one is finished. Where a program can go two ways, it has to guess, and after a wrong guess the work begun is thrown away. A simple rule is to expect what happened last time. In a loop inside a loop it fails twice per round: when the inner loop ends, and when it starts again. A memory that gives in only after two misses in a row avoids one of the two.

## Along the rows, not down the columns

Memory is far away, so it sends whole lines, sixteen numbers a trip. Add up a table of a million numbers row by row, and fifteen out of sixteen are already there when needed. Go down the columns, and each line is usually gone before its next number is wanted: the same sum, up to sixteen times as many trips.
