---
title: 'Geyserite: 100 Bedrock players in 40 MB'
description: "Geyserite is GeyserMC's Geyser, ported to Rust. Phones, consoles and Windows PCs join your Java server through one small program that needs no Java. How we ported it, how we prove it is the same, and where the memory went."
category: Engineering
date: 2026-12-30
imageUrl: '/blog/geyserite/preview.jpeg'
imageAlt: 'Two islands of blocks, a blue one with a phone and a purple one with servers. A player crosses the orange bridge between them.'
imageWidth: 1600
imageHeight: 840
video:
  src: '/blog/geyserite/launch.mp4'
  poster: '/blog/geyserite/launch.jpeg'
  label: 'Film: Geyserite in one minute'
author:
  name: Minekube
  role: Engineering
  href: 'https://github.com/minekube'
  imageUrl: 'https://github.com/minekube.png'
---

Somebody on your server has a friend who plays on a phone. It is the same game with the same blocks, but the friend can't join, because the phone runs Bedrock Edition and your server speaks Java Edition. [Geyser](https://geysermc.org/), made by the people of GeyserMC, is the program that solves this.

**Geyserite is Geyser, ported to Rust.** The same config and the same game, in one 36 MB file that needs no Java. A container with 40 MB of memory is enough for 100 players in our benchmark. Geyser needs 1,536 MB for them, with the best settings we found. It is free, it is open source, and you can [start it today](/geyserite/).

<!-- more -->

<div class="mk-dl-bar not-content">
<a class="mk-dlb" href="https://github.com/minekube/geyserite/releases/latest/download/geyserite-paper.jar" download><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true" data-icon="download"></svg></span><span class="t"><strong>Paper and Folia</strong><small data-geyserite-meta="geyserite-paper.jar"></small></span></a>
<a class="mk-dlb" href="https://github.com/minekube/geyserite/releases/latest/download/geyserite-velocity.jar" download><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true" data-icon="download"></svg></span><span class="t"><strong>Velocity</strong><small data-geyserite-meta="geyserite-velocity.jar"></small></span></a>
<a class="mk-dlb" href="https://github.com/minekube/geyserite/releases/latest/download/geyserite-fabric.jar" download><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true" data-icon="download"></svg></span><span class="t"><strong>Fabric</strong><small data-geyserite-meta="geyserite-fabric.jar"></small></span></a>
</div>

One jar, and nothing to set up. In [Gate](https://gate.minekube.com/guide/bedrock) it is built in: set `bedrock: true`. For everything else, there is one file for [Linux, Windows, macOS and Docker](/geyserite/downloads#programs).

## Two games that were never meant to talk

Java and Bedrock look alike and share almost nothing below the surface. They have different network protocols, different numbers for every block, different inventories, and different ideas of when a jump lands.

Geyser stands in between. To the phone it looks like a Bedrock server, to your server it looks like a Java player, and it translates every packet in both directions while people play. All the odd cases in there, from beds to boats, were found by GeyserMC over years of work in the open.

## Why port it?

Letting Bedrock players in shouldn't cost you a bigger server.

Geyser needs a Java machine of its own, with a heap that has to be large enough for the worst evening. That hurts most where you pay for memory: in a container, on a small rented server, or in our case, on every edge of a network. In June we wrote about [Bedrock support in Connect and Gate](/blog/managed-bedrock-support), which ran on geyserlite, our build of the original Geyser as a native program. That removed the Java machine. What Geyser remembers about the world is still decided by its code, and we wanted to work on exactly that.

So we wrote the standalone program again, in a language where we decide how each byte is laid out, and tried to stay so close to the original that every step can be checked against it.

## What we mean by a port

Geyserite is not "a proxy inspired by Geyser". The Java source is the truth. Whoever ports a class reads the whole class first, and not a wiki or what they remember of a packet. The files keep their names, so `JavaLoginTranslator.java` is `login.rs`, and each Rust file says at the top which Java file it comes from.

A tool goes through all 1,304 Java files of Geyser. 1,239 have a counterpart in Rust, and for the other 65 it knows the reason why not, such as a plugin platform we don't build for. That proves nothing is missing. To prove that it is right, there is more.

**The same bytes.** Geyser builds on two libraries that read and write the packets, CloudburstMC's Protocol and MCProtocolLib. We take packets that those libraries wrote, read them, write them again, and expect the same bytes. And we asked Geyser's own classes hundreds of thousands of random questions, to which Geyserite has to give the same answers.

**The same game.** We start the original Geyser and Geyserite next to each other, on the same Paper server. Simulated players join through both and do the same things: they look at every block there is, meet every entity, get every item, open containers, hear every sound.

<video class="mk-video not-content" src="/blog/geyserite/same.mp4" poster="/blog/geyserite/same.jpeg" controls playsinline preload="none"></video>

![Diagram: the same players join one Paper server through Geyser and through Geyserite. Every packet they get is compared field by field, and the Java source decides who is right](/blog/geyserite/side-by-side.svg)

Then every packet they got is compared, field by field. This finds things that nobody would think of writing a test for. Our warden had a calm heartbeat where Java sends 0. Our crafter sent its grid after the player's inventory instead of before it. Our spectators had a flying speed in a place where Java sends none.

Not every difference is a mistake. The pitch of thunder is random, for example. Those few are in a list with a reason next to each, and everything else counts as a bug until it is gone.

**Whole evenings.** Simulated players also just play: they trade, enchant, ride, craft, fall, die, read books, come home from the End and hit the dragon until it dies. Geyserite passes 116 of 116 such scenes on a real Paper server. With more than 3,500 tests next to them, they run again before every release.

## Where the memory went

The first version worked, and it needed far too much memory. So we asked it where the memory was. These are three of the answers.

<video class="mk-video not-content" src="/blog/geyserite/memory.mp4" poster="/blog/geyserite/memory.jpeg" controls playsinline preload="none"></video>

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

All three run in the same container, with the same simulated players who walk through real chunks, and 40 mobs around each of them. geyserlite and Geyser run with the settings that were best for them, because the defaults would make it too easy for us.

<!--@benchmark: ./geyserite-results.json-->

The median of at least three runs, on a Hetzner CCX43 with 4 processors for each proxy and, except in the first two rows, 2,048 MB. geyserlite lost players in every run with 100 of them. Geyser had to wait for a processor in up to 54% of the time there, which is a part of its slowest round trips. The size of Geyser is without the Java that it needs. Real players on your server will give other numbers, so here are [all results](https://github.com/minekube/geyserite/blob/main/benchmarks/RESULTS.md), and one script that [measures it on your machine](https://github.com/minekube/geyserite/blob/main/benchmarks/README.md).

## What works

You can join, build, fight, trade, craft, ride and chat, from Bedrock 26.40 to 26.71. Skins, maps, scoreboards, forms, resource packs, [Floodgate](https://geysermc.org/wiki/floodgate/), and custom items and blocks with Geyser's mapping files work as you know them. It speaks to Java 26.4 servers. For other Java versions, put [ViaVersion](https://github.com/ViaVersion/ViaVersion) or ViaBackwards on the server.

We use it ourselves: since December 29, everybody who joins a server through [Minekube Connect](https://connect.minekube.com) from Bedrock plays through Geyserite.

There is one good reason to stay with Geyser: **you use extensions**, or plugins that talk to Geyser's Java API. They need Geyser in the same Java. The most popular extensions are [built in](/geyserite/extras), and much of what others do has [another way](/geyserite/custom-content#extensions) in Geyserite.

## Try it

**Do you have a Paper, Folia, Velocity or Fabric server?** Put the plugin into its folder, start the server, and open port 19132 for both TCP and UDP. There is nothing to set up:

<!--@include: ../geyserite/includes/_plugins.md-->

The jar has 50 KB: it downloads Geyserite once and runs it next to your server, not inside its Java. Without players that is 36 MiB in total, where the plugin of Geyser takes 127 MiB. If you had that one, [your config comes along](/geyserite/from-geyser). The [plugin guide](/geyserite/plugin) has the rest.

**Or run it on its own.** It is one file for [Linux, macOS or Windows](/geyserite/downloads#programs):

:::code-group
```bash title="Linux"
curl -fLo geyserite https://github.com/minekube/geyserite/releases/latest/download/geyserite-linux-amd64
chmod +x geyserite
./geyserite
```

```bash title="Alpine"
curl -fLo geyserite https://github.com/minekube/geyserite/releases/latest/download/geyserite-linux-amd64-musl
chmod +x geyserite
./geyserite
```

```bash title="macOS"
curl -fLo geyserite https://github.com/minekube/geyserite/releases/latest/download/geyserite-darwin-arm64
chmod +x geyserite
./geyserite
```

```bash title="Docker"
docker run -d --name geyserite -p 19132:19132/tcp -p 19132:19132/udp -v geyserite:/data \
  -e GEYSER_JAVA_ADDRESS=java.example.com \
  -e GEYSER_BEDROCK_SIGNALING_ADVERTISE_ADDRESSES=203.0.113.7 ghcr.io/minekube/geyserite
```
:::

On a Linux older than Debian 12 or Ubuntu 24.04, take the file for Alpine. The first start writes a `config.yml`. Set `java.address` in it to your server, open port 19132 for both TCP and UDP, and add the server in Bedrock by its address.

**Do you run Geyser Standalone?** Make a copy of its folder and start Geyserite in it. It takes over your config, your Floodgate key, your packs, your mappings and the saved logins.

**Do you run [Gate](https://gate.minekube.com/guide/bedrock)?** Then it is one line. Gate downloads Geyserite and starts it:

```yaml
bedrock: true
```

**Do you run geyserlite?** It is retired, and Geyserite takes its place. [How to switch](/geyserite/from-geyserlite)

The [docs](/geyserite/overview) have everything else. If something is different than it is with Geyser, that is a bug in Geyserite. Please [tell us](https://github.com/minekube/geyserite/issues) and not GeyserMC.

## Thank you, GeyserMC

We translated a program into another language. The hard part, finding out how two games that were never meant to talk can share a world, was done by the people behind [Geyser](https://github.com/GeyserMC/Geyser), and they gave it to everyone under the MIT license. If Geyserite is useful to you, please [support them](https://opencollective.com/geysermc).

Our thanks also go to [CloudburstMC](https://github.com/CloudburstMC) for the Bedrock protocol, and to everybody who worked on [MCProtocolLib](https://github.com/GeyserMC/MCProtocolLib).

Geyserite is made by Minekube. It is not affiliated with or endorsed by GeyserMC, Mojang or Microsoft.

The code is on [GitHub](https://github.com/minekube/geyserite), and we are on [Discord](https://minekube.com/discord) if you have questions.
