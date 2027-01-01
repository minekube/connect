---
title: "How it stays the same as Via"
description: "Vivianite is translated from the Java of ViaVersion, ViaBackwards and ViaRewind by a program, and compared with the running original, byte by byte, and with real Minecraft clients."
---

Every Minecraft version speaks a language of its own. ViaVersion knows how to get from each one to the next, ViaBackwards and ViaRewind know the way back. A player with 1.8 on a server with 26.4.1 goes through 50 such steps, one after the other.

Vivianite has the same steps, 102 in total. Most of their code isn't written by hand: [a program reads the Java and writes the Rust](/blog/vivianite#a-program-that-translates-programs). Where it doesn't know a shape of Java, it refuses, and a person ports that part.

![Diagram: the Java compiler reads the source of Via. Our program writes Rust from it, or refuses. What it refuses is written by hand and tied to its Java. Both parts are compared with the running Java](/blog/vivianite/transpiler.svg)

That alone proves nothing. So we compare, [as you can see below](#the-same-packets-twice).

## 50 steps, and few stops

Most steps have nothing to do with a given packet. For the two versions of a player and a server, Vivianite knows which step is the next that cares, and goes straight there.

![Diagram: from 26.4.1 to 1.8 there are 50 steps. Vivianite only visits those that have something to do with a packet, 11 on average](/blog/vivianite/steps.svg)

## The same packets, twice

![Diagram: the same packets go through the Via that runs in Java and through Vivianite. What comes out has to be the same, byte by byte](/blog/vivianite/compared.svg)

The original runs next to Vivianite, with the same packets, the same clock and the same random numbers. Each packet that comes out, and each additional one, has to have the same bytes in the same order.

| Check | What it does |
| --- | --- |
| Every step | Made-up sessions for each of the 102 steps, and for long chains through many of them |
| Every line | A tool lists which lines of the Java its packets never reached. What is left there has to have a reason |
| Every mapping | The running Java is asked for every id of every block, item and sound |
| Mistakes on purpose | We break our code in a few places. If the comparison doesn't notice, it isn't good enough |
| The real game | Real Minecraft clients join real servers, see everything there is, and the recorded session is compared as well |

## The real game

19 versions of the game, from 1.7.10 to 26.4.1, joined a server with 26.4.1. Others joined older servers, from 1.8.8 to 1.21.4. Each was shown every block, item, entity, particle and sound that the server knows. In all recorded sessions, the bytes were the same as those of Via.

Many of them played too: they walked, dug, built, used chests, crafted, fought, ate, rode a boat, died and came back. For each of these things, the server was asked whether it had understood.

These clients run without a screen, so nobody looked at the picture. Their servers were in offline mode. Most were vanilla, one was Paper with LuckPerms, EssentialsX, TAB, FastAsyncWorldEdit, Simple Voice Chat and Chunky. Not tested in this way is the login with an account of Mojang from end to end.

## Where it differs

Only in a few places, and on purpose. Each is written down in the [list of decisions](https://github.com/minekube/vivianite/blob/main/docs/decisions.md). The ones that matter to you:

- **Everything has a limit.** What Java would store without an end, such as very large menus or packets that wait, ends the connection or is forgotten at some point.
- **Packed data for 1.7.** The content is the same, but it is compressed by another library, so the packed bytes differ.
- **Joining 26.4.1 with older clients.** Servers that compress, as they do by default, can be joined. With ViaVersion 5.13.2 in ViaProxy 3.5.1, this failed.

## Thank you, Via

All the knowledge in Vivianite comes from [ViaVersion](https://github.com/ViaVersion/ViaVersion), [ViaBackwards](https://github.com/ViaVersion/ViaBackwards) and [ViaRewind](https://github.com/ViaVersion/ViaRewind). For ten years, the people behind them have found out what changed between two versions. [ViaProxy](https://github.com/ViaVersion/ViaProxy) by RK_01 showed how to put all of it in front of a server. If Vivianite is useful to you, please support them.
