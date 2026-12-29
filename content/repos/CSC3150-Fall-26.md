---
repo: CSC3150-Fall-26
plate: turns
caption: One processor, twelve programs: each climbs from the hub to the rim one short turn at a time. Long turns mean more waiting, in red, short ones more switching, in brass.
summary: How one computer runs many programs at once, and what it takes to share a processor, a memory and a disk in peace.
topics: Four fundamental concepts | Threads and processes | Files, sockets and pipes | Concurrency and its problems | Locks, semaphores and monitors | Training and serving LLMs | Scheduling policies | Fair sharing, lottery, EEVDF | Priority inversion and deadlock | Virtual memory and page tables | Caching and paging | Page replacement | File systems and reliability | Distributed systems
---
## Every program believes it is alone

An operating system is partly an illusionist: each program seems to have a processor and a memory to itself. These notes take the trick apart in twenty-four lectures, in English. Each opens with the facts to know by heart and then goes concept by concept, with short C programs, tables that follow a machine step by step, and questions answered where they come up. Beside them lie a cheat sheet, worked exercises and kernel functions to write from memory.

## How long a turn should be

One processor serves many programs by giving each a short turn, a slice of its time. Long turns make every newcomer wait. Short ones serve everybody soon, but each change costs time in which nothing useful happens. If a turn lasts $q$ and a change $c$, the share lost is $c/(q+c)$. The classic turn lasts 10 to 100 milliseconds, in today's Linux about 3, and a percent or less is lost. In the drawing a change costs a full millisecond, to make the loss visible.

## Too much milk

Two people share a fridge. Both see that the milk is gone, both go shopping, and now there is too much. A note on the door seems to help, but the first versions fail: sometimes two shoppers, sometimes none. Two threads, parts of a program that run at the same time, have the same trouble with a number they share. Each reads it, adds one and writes it back, and whoever writes late wipes out what the other did in between. After a thousand rounds each, the number can be anything from 2 to 2000. A lock makes it simple again: whoever holds it goes, the other waits.

## The Mars lander that kept restarting

On board Pathfinder, a humble task held a lock that an urgent one needed, and work of middling importance kept the humble task from finishing. A watchdog saw the urgent task standing still and restarted everything, again and again. The cure is that whoever holds the lock borrows the rank of whoever waits for it. It had been there all along, switched off to save time.
