---
repo: CSC4120-Fall-26
plate: paths
caption: Light leaves the red star, and the quickest way to every other star stays behind in ink. Each thin line is as far as the light gets in one more hour, and the rim counts the hours.
drawn: glances | halves
score: 1 / 2 3 4
live: left
summary: How to reach an answer in far fewer steps, and how to recognize a problem for which nobody knows a shortcut.
topics: Divide and conquer > lec/1_2_Divide_and_conquer.md | Randomized algorithms > lec/2_0_Convex_hull_selection_and_randomized_algorithms.md | Fast Fourier transform > lec/2_1_FFT.md | Heaps > lec/3_1_Heaps.md | AVL trees and interval trees > lec/4_0_AVL_and_interval_trees.md | Hashing > lec/5_0_Hashing.md | Amortized analysis > lec/6_0_Amortized_analysis.md | Graph search > lec/7_0-7_3_Graph_search.md | Shortest paths > lec/8_0_Shortest_paths.md | Minimum spanning trees > lec/9_1_Minimum_spanning_trees.md | Dynamic programming > lec/10_0-10_2_Dynamic_programming.md | Network flows > lec/11_0_Network_flows.md | P, NP and reductions > lec/12_0-12_1_P_NP_and_reductions.md | Approximation algorithms > lec/13_1_Approximation_algorithms.md
also: algo, algorithms, 算法, complexity, graphs
---
## Twenty-five texts, the bare facts first

My notes follow thirteen weeks of lectures, all in English. Every text opens with a condensed sheet for the last look before an exam. Up to the eighth week the same ground is covered again slowly, with small diagrams and short Python programs. After that most of it is told in claims, each called true or false, with the reason. One of them: with coins of 1, 3 and 4, always taking the largest pays six with the fewest coins. False: that takes three coins, a 4 and two 1s, where two 3s would do.

## Light finds the quickest way because nothing overtakes it

Dijkstra's algorithm searches the way light would. It leaves the start along every road at once, and a place is settled the moment the light gets there. Whatever arrives later has been travelling for longer, so it cannot have found a quicker way. A single road of negative length can break this rule. The method is also a little blind: on a plain grid, with the goal five steps to the east, it settles forty-one crossings or more first. If every crossing also counts the steps that are still missing, five are enough.

## Two glances are much better than one

Throw a thousand balls at random into a thousand boxes, and the fullest box usually holds five or six. Let every ball look at two random boxes and take the emptier one, and the fullest holds three. To climb one layer higher, a ball now has to meet two full boxes at once. Each chance is roughly the square of the one before, and squares of small numbers vanish quickly. Hash tables can use this to keep their chains short.

## Checking can be much cheaper than doing

Multiplying two large tables of numbers is slow work. To check a result, nobody has to multiply them again: send a random pattern of zeros and ones through both sides and compare what comes out. A wrong result is caught at least half the time. After twenty patterns the chance that it slips through is less than one in a million.
