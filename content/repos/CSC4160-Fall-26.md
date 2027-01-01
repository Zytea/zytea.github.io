---
repo: CSC4160-Fall-26
plate: ring
caption: Every star is a key, the name of a piece of data, and belongs to the next server clockwise. When a server moves or drops out, only the white keys change hands.
drawn: straggler | recipe
score: 1 / 3 2 4
live: left
summary: How thousands of computers, some of which fail every day, are made to work like a single one that does not.
topics: Cloud computing fundamentals > lec/2_fundamentals.md | Service models and challenges > lec/3_service.md | Virtualization > lec/4_virtualization.md | Containers and Kubernetes > lec/5_container.md | Serverless computing > lec/6_serverless.md | Cloud storage systems > lec/7_gfs.md | Consistent hashing > lec/7_gfs.md#81-adding-or-removing-nodes | MapReduce > lec/8_MapReduce.md | MapReduce to Spark > lec/9_MapReduceToSpark.md | RDD and Spark APIs > lec/10_SparkI.md | Spark internals and DataFrames > lec/11_SparkII.md | Cluster management > lec/12_ResourceManagement.md | GPUs and machine learning systems > lec/13_GPU.md | AI cloud > lec/14_AICloud.md
also: cloud, serverless, 云计算
---
## Ten broken machines a day

A good server may run for three years without a fault. Put ten thousand of them in one hall, and about ten fail every day. My notes are about building something dependable on such ground: machines divided into virtual ones, files that survive in several copies, one question answered by a thousand computers at once. Fourteen lectures in English open with the bare facts and then explain them concept by concept, with short programs and questions answered on the spot. A long review and worked exercises go with them.

## A ring instead of a remainder

Every piece of data needs a home among the servers. The obvious rule turns its name into a number, divides by the number of servers and takes the remainder. It works until a server is added: then most remainders change, and most of the data has to move. The better idea puts servers and data on one ring and lets every piece belong to the next server clockwise. If a server drops out, only its own pieces move on. The red number in the drawing counts what would have moved without the ring. With a single place each, some servers end up with far more work than others, so in practice each gets several.

## The slowest one decides

Say a task takes one second, but one time in ten it gets stuck and takes a hundred. A job made of ten such tasks ends when the last one ends, so it is done in one second only with a chance of about one in three. With a hundred tasks that practically never happens. The cure is almost cheeky: when most of the work is done, whatever is still missing is started a second time elsewhere, and the first copy to finish wins.

## Remembering the recipe

Whatever needs the same data again and again runs many times faster from memory, but memory is lost when a machine dies. Spark needs no second copy: it remembers how each piece was made and makes the lost ones again. As long as nothing breaks, that costs next to nothing.
