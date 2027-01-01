---
repo: CSC3060-Spring-26
plate: bits
caption: Thirty-two lights write one number, here a distance in kilometres. The black hand shows how large it is, the red needle how wide the gap to the next number is, and the two grow together.
drawn: forgives | rows
score: 3 1 4 / 2
live: right
summary: What a computer really does with a program, from single bits and instructions to pipelines, caches and linking.
topics: Information is bits + context > notes 1/1.md | Data representation > notes 1/2.md | Floating-point representation > notes 1/2.md#24-floating-point-representation | RISC-V ISA > notes 1/3.md | Calling convention > notes 1/3_5.md | Processors and logic designs > notes 2/4.1.md | Pipelined implementation > notes 2/4.3.md | Pipeline hazards > notes 2/4.4.md | Code scheduling > notes 2/4.5.md | The memory hierarchy > notes 2/6.md | Optimizing program performance > notes 3/5.md | Linking > notes 3/7.md
also: assembly, risc-v, 计算机系统
---
## Every chapter twice, and the quizzes choice by choice

Each chapter has a long version and a condensed one for looking things up. The path leads from bits to RISC-V instructions, through a processor built step by step, and on to caches, faster programs and the linker. Most of the long versions mix English with Chinese explanations, the condensed ones are almost entirely in English. More than two hundred quiz questions are taken apart, largely in Chinese: why this answer is right, and what is wrong with the others.

## Between two numbers there is a gap

A computer often has just 32 bits for a number: one for the sign, eight for its size, 23 for the exact place. That gives as many numbers from 1 to 2 as from 64 to 128, so the gaps grow. Up to 16,777,216 every whole number can be written. After that the odd ones are missing, and past twice that number everything that is not a multiple of four. My notes follow 123,456,789, which is stored as 123,456,792. Add 3.14 to ten billion, take the ten billion away again, and nothing is left. The small number fell into a gap.

## A good guesser forgives one mistake

A processor works like an assembly line and starts the next instructions before the last one is finished. Where a program can go two ways, it has to guess, and after a wrong guess the work begun is thrown away. A simple rule is to expect what happened last time. In a loop inside a loop it fails twice per round: when the inner loop ends, and when it starts again. A rule that waits for two misses in a row avoids one of the two.

## Along the rows, not down the columns

Memory is far away, so it sends whole lines, sixteen numbers a trip. Add up a table of a million numbers row by row, and fifteen out of sixteen are already there when needed. Go down the columns, and each line is usually gone before its next number is wanted: the same sum, up to sixteen times as many trips.
