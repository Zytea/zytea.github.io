---
repo: DDA3020-Spring-26
plate: descent
caption: Small lights walk downhill on another planet, and each knows only the slope under its feet. A valley with a red star is too tight for steps of this size: there the lights leap from wall to wall.
drawn: street | clouds
score: 1 / 2 4 3
live: left
summary: How machines learn from data: regression, trees, neural networks, clustering, and the mathematics underneath.
topics: Probability and information theory > review/review_1.md#2-probability-and-information-theory | Linear algebra > review/review_1.md#dda3020-lecture-03-linear-algebra | Convexity and gradient descent > review/review_1.md#04-basic-optimization | Linear regression > review/review_2.md#05-linear-regression | Logistic regression > review/review_2.md#06-logistic-regression | Support vector machines > review/review_2.md#07-support-vector-machine | Trees and random forests > review/review_2.md#08-tree-based-methods | Neural networks > review/review_2.md#09-neural-networks | Convolutional networks > review/review_3.md#10-cnn | RNN and Transformer > review/review_3.md#1-rnn-and-transformer | Bias-variance trade-off > review/review_3.md#12-overunder-fitting-and-bias-variance-trade-off | Performance evaluation > review/review_3.md#13-performance-evaluation | K-means, GMM and EM > review/review_3.md#15-k-means-clustering | Principal component analysis > review/review_3.md#17-principal-component-analysis-pca
also: ml, 机器学习
---
## From Bayes' rule to the Transformer

My three long reviews follow the lectures. The first collects the tools: probability, entropy, matrices, and how to find a lowest point. The second covers learning from examples with known answers, from a straight line through scattered points to neural networks. The third turns to networks that read pictures and sentences, asks how far a model can be trusted, and ends with data that nobody has labelled. Proofs go line by line, and several past papers are solved in full. The language is English, with one longer passage and a few lines in Chinese.

## The shape of the valley decides

Much of the learning here is a walk downhill: change the model a little in the direction in which its error falls fastest, and look again. If the landscape is convex, like one big bowl, every bottom is the deepest one, and the notes prove it. Elsewhere the start decides. That is why logistic regression avoids the squared error, whose landscape would have many valleys, and uses the cross-entropy, a single bowl. Width matters too: if two measurements say nearly the same, the valley gets long and narrow, and the walk swings from side to side. The drawing on this page has round valleys and a narrow one, and the narrow one goes wrong first.

## Only a few points hold the border

A support vector machine lays the widest possible street between two groups of points. The points at its edge hold it in place; take all the others away, and it stays where it is. Where no straight street exists, the points are lifted into more dimensions, even endlessly many. Nobody has to go there: the method only asks how alike two points are, and that can be computed down here.

## Two guesses that take turns

To find groups that nobody has named, two guesses take turns: which point belongs to which cloud, and where the clouds lie. A short proof shows that no round makes the fit worse. The Chinese passage adds that K-means, the method of the lecture before, is the same thing with the clouds shrunk to points.
