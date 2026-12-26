---
title: 'Geyserite: we ported Geyser to Rust'
description: "Geyserite is our Rust port of GeyserMC's Geyser Standalone. It lets Bedrock players join Java servers. How we ported it, how we check it, and where the memory went."
category: Engineering
date: 2026-12-26
imageUrl: '/blog/geyserite/preview.jpeg'
imageAlt: 'Two islands of blocks, a blue one with a phone and a purple one with servers. A player crosses the orange bridge between them.'
imageWidth: 1600
imageHeight: 840
author:
  name: Minekube
  role: Engineering
  href: 'https://github.com/minekube'
  imageUrl: 'https://github.com/minekube.png'
---

Somebody on your server has a friend who plays on a phone. It is the same game with the same blocks, but the friend can't join, because the phone runs Bedrock Edition and your server speaks Java Edition. [Geyser](https://geysermc.org/), made by the people of GeyserMC, is the program that solves this.

Geyserite is our port of Geyser Standalone to Rust. It reads the same configuration, aims for the same behavior, and is one program that needs no Java. This post is about what a port means to us, how we check it, and what we found when we looked at where the memory goes.

<!-- more -->

<div class="mk-video-missing not-content"><strong>VIDEO NOT PUBLISHED YET</strong><span>The launch video goes here.</span></div>

## Two games that were never meant to talk

Java and Bedrock look alike and share almost nothing below the surface. They have different network protocols, different numbers for every block, different inventories, and different ideas of when a jump lands.

Geyser stands in between. To the phone it looks like a Bedrock server, to your server it looks like a Java player, and it translates every packet in both directions while people play. All the odd cases in there, from beds to boats, were found by GeyserMC over years of work in the open.

## Why port it?

For most servers there is no reason to. Geyser runs well as a plugin inside a server that already runs Java, and that is the easiest way to use it.

We care about the other case: Geyser Standalone as a process of its own, next to a proxy, in a container where memory is what you pay for. In June we wrote about [geyserlite](/blog/managed-bedrock-support), which compiles the original Geyser into a native binary. That removes the JVM. What Geyser remembers about the world is still decided by its code, and we wanted to work on exactly that.

So we wrote the standalone program again, in a language where we decide how each byte is laid out, and tried to stay so close to the original that every step can be checked against it.

## What we mean by a port

Geyserite is not "a proxy inspired by Geyser". The Java source is the truth. Whoever ports a class reads the whole class first, and not a wiki or what they remember of a packet. The files keep their names, so `JavaLoginTranslator.java` is `login.rs`, and each Rust file says at the top which Java file it comes from.

A tool lists every Java file of Geyser that has no counterpart yet. That tells us what is missing. It can't tell us what is wrong, so there are two more checks.

**The same bytes.** Geyser builds on two libraries that read and write the packets, CloudburstMC's Protocol and MCProtocolLib. We take packets that those libraries wrote, read them, write them again, and expect the same bytes.

**The same game.** We start the original Geyser and Geyserite next to each other, on the same Paper server. Simulated players join through both and do the same things: they look at every block there is, meet every entity, get every item, open containers, hear every sound.

![Diagram: the same players join one Paper server through Geyser and through Geyserite. Every packet they get is compared field by field, and the Java source decides who is right](/blog/geyserite/side-by-side.svg)

Then every packet they got is compared, field by field. This finds things that nobody would think of writing a test for. Our warden had a calm heartbeat where Java sends 0. Our crafter sent its grid after the player's inventory instead of before it. Our spectators had a flying speed in a place where Java sends none.

Not every difference is a mistake. The pitch of thunder is random, for example. Those few are in a list with a reason next to each, and everything else counts as a bug until it is gone.

## Where the memory went

The first version worked, and it needed far too much memory. So we asked it where the memory was. These are three of the answers.

### Every player had their own copy of the world

A proxy can't forget a chunk after translating it. It has to know later whether there is a floor under a player, how long a block takes to break, or what somebody just clicked on.

Geyser Standalone keeps each chunk for each player, the way it arrived. That is simple and robust, and our first version did the same. Then we looked at a heap profile of ten simulated players: about 97% of what a player cost was chunks.

Two things helped. Nobody ever reads a whole chunk, only single blocks, and nearly always those around a player. And neighbors on a server look at the same chunks.

So a chunk is packed when it arrives. Most blocks are the same as the one next to them, which means that most of what we store is the answer to "is it the same?", in much less than a bit per block. On ordinary land that took a chunk from about 19 KB to about 2.4 KB. Equal chunks always become equal bytes, so all players share one copy. A player only holds a 4-byte number for each chunk, and a short list of blocks that changed since.

![Diagram: first, every player had an unpacked copy of each chunk. Now each chunk is in memory once, packed and shared, and chunks that nobody has read lately are in a file](/blog/geyserite/chunks.svg)

That leaves players who are far apart and share nothing. Our first idea was to pack even harder, so we worked out the limit with chunks of a real Paper world: at best about 30% less, and slow to read. It wasn't worth building.

The better idea was that most chunks are hardly ever read again. If the container has a memory limit, packed chunks that nobody has read for a while move to a temporary file as soon as they need more than a sixteenth of that limit. A block that is needed after all is one small read away. Without a limit, there is no file.

### Memory that belonged to nobody

Next we let 100 simulated players walk around in a Linux container on ARM, and compared two numbers: what our program had asked for, and what the container was charged. Nearly half of the memory wasn't ours. After everybody had left, it was more than half.

It was the allocator, the part that hands out memory. It gets memory from the system in pages, and it can only give a page back when nothing on it is in use. We use jemalloc. When it is built for ARM Linux it doesn't know how large the pages of the machine will be, so it plans for the largest, 64 KB. One small object that stays is enough to hold on to all of it.

The pages are 4 KB now, as on x86. We also told it to make two pools instead of four for each processor of the machine, because a container often may use only a few of them.

This has a price. A system with larger pages, such as a Raspberry Pi 5 with its default kernel, needs its own build. And it has nothing to do with Minecraft: if you ship jemalloc on ARM, look at your page size.

### Rooms for 32, with nobody inside

For the connections we were sure that the many small tasks were to blame. We put 40 connections into a program of their own and counted every byte they asked for. We were wrong. Almost half of it was empty queues.

A connection has several of them, for example for packets that wait for the server. The usual queue of tokio, the library that runs our tasks, has room for 32 messages from the start. After a rush, such as the one when somebody joins, it keeps up to four times that. This is a sensible choice for a few busy queues. We have several for each player, and most of the time they are empty.

So we wrote a small queue that only keeps room for what waits, plus four. It has the same functions, so most of the change was replacing a name.

## The numbers

We compare with the original in the same container, with the same simulated players and real chunks. Geyser runs twice: with the command from its documentation, and with the settings that were best for it in our tries. The second one is the fairer comparison.

<!--@benchmark: ./geyserite-results.json-->

What this can't tell you: the players are simulated and only walk, the servers are simulated as well, and everything runs on one machine. And a JVM takes the memory it is given before it cleans up, so the smallest limit says more than the memory in use.

## What works, and what doesn't yet

You can join, build, fight, trade, craft, ride and chat. Skins, maps, scoreboards, resource packs, [Floodgate](https://geysermc.org/wiki/floodgate/), and custom items and blocks with Geyser's mapping files are ported too. It speaks to Java 26.4 servers and takes Bedrock 26.40 to 26.71. For other Java versions, put [ViaVersion](https://github.com/ViaVersion/ViaVersion) or ViaBackwards on the server.

And this is what you should know before you try it:

- **It is new.** Geyser has been played by a great many people for years. Geyserite has not. Start with a test server.
- **We haven't tried every device.** We played with the real game on Android. Consoles, iOS and Windows are still to come.
- **We haven't tried every corner of the game.** The comparison covers what a server sends, and much less of what players do. As far as we know, nobody has fought the ender dragon through Geyserite yet.
- **Extensions of Geyser don't run.** They are Java programs. Extensions for Geyserite are written in Rust and compiled in.
- **It is only the standalone program.** There is no plugin for Paper, Velocity or Fabric. If you want one, use Geyser.

## Try it

<p><span class="mk-badge mk-badge-caution">REPOSITORY NOT PUBLIC YET</span></p>

There is no release yet, so you build it with [Rust](https://rustup.rs):

```bash
git clone https://example.com/geyserite-not-public-yet geyserite
cd geyserite
cargo build --release
./target/release/geyserite
```

The first start writes a `config.yml`. Set `java.address` to your server, open port 19132 for both TCP and UDP, and add the server in Bedrock by its address.

If you already run Geyser Standalone, start Geyserite in the same folder. It reads your `config.yml`, your Floodgate key, your packs and your custom mappings. Keep a copy of the folder first, because an older config gets updated.

If something behaves differently than it does with Geyser, that is a bug in Geyserite. Please tell [us](https://example.com/geyserite-not-public-yet) and not GeyserMC.

## Thank you, GeyserMC

We translated a program into another language. The hard part, finding out how two games that were never meant to talk can share a world, was done by the people behind [Geyser](https://github.com/GeyserMC/Geyser), and they gave it to everyone under the MIT license. If Geyserite is useful to you, please [support them](https://opencollective.com/geysermc).

Our thanks also go to [CloudburstMC](https://github.com/CloudburstMC) for the Bedrock protocol, and to everybody who worked on [MCProtocolLib](https://github.com/GeyserMC/MCProtocolLib).

Geyserite is made by Minekube. It is not affiliated with or endorsed by GeyserMC, Mojang or Microsoft.

The code is on [GitHub](https://example.com/geyserite-not-public-yet), and we are on [Discord](https://minekube.com/discord) if you have questions.
