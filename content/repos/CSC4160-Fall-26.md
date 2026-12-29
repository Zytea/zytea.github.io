---
repo: CSC4160-Fall-26
plate: ring
caption: Every star is a key, the name of a piece of data, and belongs to the next server clockwise. When a server moves or drops out, only the golden keys change hands.
summary: How thousands of computers, some of which fail every day, are made to work like a single one that does not.
topics: Cloud computing fundamentals | Service models and challenges | Virtualization | Containers and Kubernetes | Serverless computing | Cloud storage systems | Consistent hashing | MapReduce | MapReduce to Spark | RDD and Spark APIs | Spark internals and DataFrames | Cluster management | GPUs and machine learning systems | AI cloud
---
## Ten broken machines a day

A good server may run for three years without a fault. Put ten thousand of them in one hall, and about ten fail every day. These notes are about building something dependable on such ground: machines divided into virtual ones, files that survive in several copies, one question answered by a thousand computers at once. Fourteen lectures in English open with the bare facts and then explain them concept by concept, with short programs and questions answered on the spot. A long review and worked exercises go with them.

## A ring instead of a remainder

Every piece of data needs a home among the servers. The obvious rule turns its name into a number, divides by the number of servers and takes the remainder. It works until a server is added: then most remainders change, and most of the data has to move. The better idea puts servers and data on one ring and lets every piece belong to the next server clockwise. If a server drops out, only its own pieces move on. The red number in the drawing counts what would have moved without the ring. With a single place each, one server can end up with twice the work of another, so in practice each gets several.

## The slowest one decides

Say a task takes one second, but one time in ten it gets stuck and takes a hundred. A job made of ten such tasks ends when the last one ends, so it is done in one second only with a chance of $0.9^{10}$, about one in three. With a hundred tasks that practically never happens. The cure is almost cheeky: when most of the work is done, whatever is still missing is started a second time elsewhere, and the first copy to finish wins.

## Remembering the recipe

Whatever needs the same data again and again runs many times faster from memory, but memory is lost when a machine dies. Spark needs no second copy: it remembers how each piece was made and makes the lost ones again. As long as nothing breaks, that costs next to nothing.
