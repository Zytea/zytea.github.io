---
repo: CSC4303-Spring-26
plate: window
caption: Lights go out through an iris, and the clock around them writes down how many may be under way at once. A red star is a loss: the number falls to half and climbs again.
drawn: carcable | clocks
score: 1 4 3 / 2
live: middle
summary: How machines that cannot see each other get a message across, share a crowded line and agree on what came first.
topics: Packet delay > review.md#0-network-02 | Sockets > examples/1_Socket/ | TCP > review.md#12-tcp | Sliding window ARQ > review.md#132-sliding-window-arq | TCP congestion control > review.md#14-tcp-congestion-control | Internet Protocol (IP) > review.md#21-internet-protocol-ip | Routing and forwarding > review.md#25-routing-and-forwarding | Peer to peer > review.md#31-peer-to-peer | Domain Name System (DNS) > review.md#332-domain-name-system-dns | Remote procedure call (RPC) > review.md#34-remote-prcedure-call-rpc | Time in distributed systems > review.md#36-time-in-distributed-systems | Collective communication > review.md#37-parallelism-basics-and-collective-communication | Distributed ML and LLM systems > review.md#38-distributed-ml-and-llm-systems | Data centre networking (DCN) > review.md#39-data-center-networking-dcn
also: sockets, tcp, 网络编程, 计算机网络
---
## One long climb from a cable to a data centre

My notes are one long text. It begins with the time a packet needs and climbs from there: sockets, TCP, addresses and routes, files shared among strangers, calls to a distant machine, clocks that disagree, and finally how data centres train and serve large models. Headers are drawn in plain letters, small examples worked out in numbers, and between the English lines there are remarks in Chinese. A little client and server in C come along. A second, much longer text collects practice questions with answers, and a Chinese companion goes through many of them. All of it builds on someone else's notes, and the repo says whose.

## Nobody tells the sender how much fits

When too much is on the way, something gets lost, and nobody announces the limit. So TCP feels for it. The classic rule starts with one message under way and doubles that every round. After a loss it goes back to half and then adds only one a round, until the next loss. If nothing at all comes back, it begins with one again. It climbs slowly and gives way fast for a reason: too little only wastes time, too much can jam the line for everybody. The drawing plays this message by message, and its rim keeps the last minute: a slow climb, a red star, a step down.

## A car with one disc can beat a cable

One question pits a cable that carries 800,000 bits a second against a car with 200 kilometres to drive at 100 kilometres an hour. From 720 million bytes on, roughly one compact disc, the car wins. Its first bit takes two hours, but all the others arrive with it. How soon and how much are two different things, and a good part of the course turns on that difference.

## Order without a clock

No two machines agree exactly on the time. Yet each can count its own events and send the count along with every message. Whoever gets one takes the larger of the two counts and adds one, so a cause always has a smaller number than its effect. The reverse proves nothing: a smaller number does not make a cause.
