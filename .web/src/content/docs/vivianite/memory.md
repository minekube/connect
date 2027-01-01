---
title: "Memory"
description: "How much memory Vivianite needs with and without players, next to Via in Java, and why it is so little."
---

There is no heap size to choose. Vivianite takes what it needs for the players who are there, and that is little:

| | Vivianite | Via in Java |
| --- | ---: | ---: |
| Nobody plays | <!--@number: ../blog/vivianite-results.json memory_idle vivianite--> | <!--@number: ../blog/vivianite-results.json memory_idle viaproxy-tuned--> |
| 20 players | <!--@number: ../blog/vivianite-results.json memory_playing vivianite 20--> | <!--@number: ../blog/vivianite-results.json memory_playing viaproxy-tuned 20--> |
| 100 players | <!--@number: ../blog/vivianite-results.json memory_playing vivianite 100--> | <!--@number: ../blog/vivianite-results.json memory_playing viaproxy-tuned 100--> |

These are simulated players on a server of another version. Via in Java is ViaProxy 3.5.1 with a heap that was tuned for it. As Java fills the heap that it gets, the smallest container says more than its memory:

<!--@memory: ../blog/vivianite-results.json-->

[All numbers and how they were measured](/blog/vivianite#the-numbers)

Real players need more or less than that. It depends on how far apart the versions are, and on what is around them. In a container, leave some room on top.

## What it is used for

- **Nobody is there.** The tables for all versions are a part of the program and are read where they lie. Linux can drop them from memory and read them again.
- **The same version on both sides.** The bytes go through unread, so there is next to nothing to remember.
- **Another version.** For each player, Vivianite remembers what it needs to translate the next packet: the entities around them, their world, and for some old versions light or blocks. It is gone when they leave.

What a server or a player can fill has a limit for each connection, also where Java has none.

## With Gate

One Vivianite serves all servers in your config. Servers that are added through the API get one each. In the config of Gate, `maxDynamicBackends` limits how many of these there can be. `dynamicBackendMemoryMB` limits the memory of each of them, on Linux.
