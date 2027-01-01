---
title: 'Vivianite: every Minecraft version on one server'
description: "Vivianite is ViaVersion, ViaBackwards and ViaRewind, ported to Rust. Players from 1.7.2 to 26.4.1 join the same server, through one small program that needs no Java. How a program translated most of the code, why every byte was compared anyway, and what real Minecraft clients found in the end."
category: Engineering
date: 2027-01-02
imageUrl: '/blog/vivianite/preview.jpeg'
imageAlt: 'Blue-green crystals on an island of blocks. Paths lead to it from five smaller islands, each with a player of another Minecraft version.'
imageWidth: 1600
imageHeight: 840
video:
  src: '/blog/vivianite/launch.mp4'
  poster: '/blog/vivianite/launch.jpeg'
  label: 'Film: Vivianite in one minute'
author:
  name: Minekube
  role: Engineering
  href: 'https://github.com/minekube'
  imageUrl: 'https://github.com/minekube.png'
---

Three friends want to play together. One still has 1.8.9, because that is how fighting has to feel. One has 1.20.1, because of a mod. The third one clicked on Play this morning and has 26.4.1. It is the same game with the same blocks, and none of them can join the other.

People solved this long ago. [ViaVersion](https://github.com/ViaVersion/ViaVersion), ViaBackwards and ViaRewind translate between the versions while you play, and many servers would be much emptier without them.

**Vivianite is these three, ported to Rust.** Players from 1.7.2 to 26.4.1 join servers from 1.8 to 26.4.1, through one program of <!--@number: ./vivianite-results.json program vivianite--> that needs no Java. In our benchmark, a container with <!--@number: ./vivianite-results.json smallest_limit vivianite 100--> of memory is enough for 100 players. It is free, it is open source, and you can [start it today](/vivianite/).

<!-- more -->

<div class="mk-dl-bar not-content">
<a class="mk-dlb" href="https://github.com/minekube/vivianite/releases/latest/download/vivianite-linux-amd64" download><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true" data-icon="download"></svg></span><span class="t"><strong>Linux</strong><small data-vivianite-meta="vivianite-linux-amd64"></small></span></a>
<a class="mk-dlb" href="https://github.com/minekube/vivianite/releases/latest/download/vivianite-windows-amd64.exe" download><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true" data-icon="download"></svg></span><span class="t"><strong>Windows</strong><small data-vivianite-meta="vivianite-windows-amd64.exe"></small></span></a>
<a class="mk-dlb" href="https://github.com/minekube/vivianite/releases/latest/download/vivianite-darwin-arm64" download><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true" data-icon="download"></svg></span><span class="t"><strong>macOS</strong><small data-vivianite-meta="vivianite-darwin-arm64"></small></span></a>
</div>

In [Gate](/vivianite/gate) it is built in: set `via.enabled: true`. For every other proxy, there is one file for [Linux, Windows, macOS and Docker](/vivianite/downloads).

## A whisper down fifty people

While you play, your game and the server send each other small messages, called packets. "This sheep turned its head." "I put a stone there." With nearly every version, Mojang changes some of them. Blocks get other numbers, items are described in another way, and things appear that the older game has no word for.

Nobody could write a translator from every version to every other one. So the people of ViaVersion did something smarter: they write one from each version to the *next*. To get further, you put them in a row.

Between 1.8 and 26.4.1 there are 50 of these steps. You know the game where a sentence is whispered from ear to ear until the last one says something else. This is that game with fifty people in the row, many times a second, and at the end every word has to be right.

What makes Via so good are thousands of small decisions. What does a player with 1.8 see in place of a copper golem? What happens when they block with a sword that can't block anymore? Somebody thought about each of these, over ten years, in the open.

## Why port it?

Via is a wonderful thing in a server that runs Java anyway. But our proxy [Gate](https://gate.minekube.com) is written in Go. To bring several versions together, it had to start Via next to it, and with it came the memory of Java: <!--@number: ./vivianite-results.json memory_idle viaproxy-tuned--> before anybody plays. And when servers are added while Gate runs, each of them gets a program of its own.

For one large server that doesn't matter. For a network that starts and stops small servers all day, the translators add up.

So we wanted the same translation, in a language where we decide what is kept for how long. [Geyserite](/blog/geyserite), our port of Geyser, had shown us that this is possible. But there we had ported the files by hand.

## A program that translates programs

The 102 steps in both directions are 777 Java files with about 105,000 lines. We ported the first four by hand. They worked, and it was clear that we would make a mistake somewhere in the other 98: not in the hard places, where one pays attention, but in line 40 of a list of 200 numbers.

And ViaVersion doesn't stand still. In the eight days after the version that we ported, there were 21 commits. Who ports by hand, ports forever.

So we wrote a program that does it, and let it write the first four again.

![Diagram: the Java compiler reads the source of Via. Our program writes Rust from it, or refuses. What it refuses is written by hand and tied to its Java. Both parts are compared with the running Java](/blog/vivianite/transpiler.svg)

It lets the real Java compiler read the source, so it knows the type of every name. Then it writes Rust. This is a head that turns, in the original:

```java
protocol.registerClientbound(ClientboundPackets26_3.ROTATE_HEAD, wrapper -> {
    final int entityId = wrapper.passthrough(Types.VAR_INT);
    final byte headYaw = wrapper.passthrough(Types.BYTE);
    storeHeadYaw(wrapper, entityId, headYaw);
});
```

And this is what comes out:

```rust
registry.register(packets::clientbound_play_26_3::ROTATE_HEAD, |wrapper, context| {
    let entity_id = *wrapper.passthrough(VAR_INT)?;
    let head_yaw = *wrapper.passthrough(BYTE)?;
    store_head_yaw(context, entity_id, head_yaw)?;
    Ok(())
});
```

Today 859 files with 100,663 lines of Rust are made like this, and nobody edits them.

**The most important thing about it is that it can say no.** Java and Rust don't think alike. In Java, two places can hold the same object, and who changes one changes both. In Rust, somebody has to own it. When the program meets a shape that it doesn't know, it doesn't guess and doesn't leave the line out. It stops and names the place.

Then a person decides: if the shape will come again, the program learns it. If not, somebody writes this one function by hand. Above it stands a fingerprint of the Java that it replaces. When ViaVersion changes that Java, the fingerprint doesn't fit anymore, and the program refuses until somebody has looked at it.

The layer below the steps, which reads and writes the packets and remembers the world, is written by hand as well. That is where speed and memory are decided.

## Why compare every byte, if a program wrote it?

Because the program is written by us.

If it misunderstands one thing about Java, it makes the same mistake in a hundred files, very neatly. So we never asked "does this look right?" but "what does Java say?". We start the real Via, give both the same packets, and compare each byte that comes out.

![Diagram: the same packets go through the Via that runs in Java and through Vivianite. What comes out has to be the same, byte by byte](/blog/vivianite/compared.svg)

Where do the packets come from? We let Java ask for them. The input is a buffer that makes up a value whenever Via wants to read one. So each handler gets a packet that fits, and nobody has to describe the packets of 50 versions.

A comparison that is always green is suspicious, though. So before a step counted as done, we broke our own code on purpose and looked whether it turned red. Once it didn't: in all those sessions, not one list of numbers had ever been valid. After that was repaired, it found three real mistakes.

It also taught us how deep "the same" goes:

- **The last bit of a sine.** From 1.21 to 1.21.2, a step calculates where a player looks. We used the usual library for sine and cosine, a descendant of the same old code that Java has. Now and then, its very last bit was another one, because somebody had changed the order of an addition. Ours now adds in the order of Java.
- **Not a number, but which one?** Computers have a value for "this is not a number", and there are many different ones. If you add two of them, which one is left? The compiler decides, in Java and in Rust. That was the one time we gave up: our packets have at most one of them now.
- **Maps without an order have one.** Java's `HashMap` promises no order of its entries, but there is one, and sometimes a player can see it. Where that is so, we rebuilt it.

Where Java makes a mistake that one can see, we make it too. Who wants to be the same can't choose.

## Then we let the real game in

Packets that somebody made up have a weakness: nobody makes up what they don't think of. So in the end, the real game had to play.

We start it with [HeadlessMc](https://github.com/headlesshq/headlessmc): the unchanged Minecraft client, only without a picture. It joins a real server through Vivianite, and the server shows it everything it has, each block, item, entity, particle and sound. Vivianite writes down what comes in, and afterwards Java has to answer for the same session.

19 versions of the game did this on a 26.4.1 server, from 1.7.10 to 26.4.1, and others on older servers down to 1.8.8. Then they played, with a mod that presses the keys: they walked, dug, built, opened chests, crafted, hit a chicken, ate, shot with a bow, wrote on a sign, rode a boat, died and came back. After each thing we asked the server whether it had understood.

In the end, every recorded session was the same as with Java, byte by byte. But not at the start. The real clients found four things that made-up packets had never shown:

### The door that was closed for nearly everybody

The first 1.21.4 client couldn't join a 26.4.1 server at all. A server tells its players in the login that packets will be compressed from now on, and nearly every server does that. The client then confirms the login, and on the way through the steps this confirmation changed its meaning: the connection was already one room further, so the next step looked the number up in the wrong list, and read "I'm done with the settings".

We had carried this over faithfully. The same client failed at the same place with ViaProxy 3.5.1. Our comparison couldn't see it, since both were wrong in the same way. Here, being the same wasn't what we wanted: in Vivianite, a packet remembers in which room it was sent.

### The order within a twentieth of a second

Minecraft counts in ticks, 20 per second. Some steps do something in each tick. For a player with 1.8, ViaRewind draws the bar that shows when you can hit again, which that version doesn't have. Another step makes sure that the server gets a sign of life from a player who stands still.

Our made-up sessions tested each of them alone, and each was right. Then a real 1.8.9 client *hit something*, both happened in the same tick, and our packets were the same as those of Java in another order. Now they follow the order in which the three parts of Via start their work.

### Sixteen seconds for recipes that nobody gets

A recorded session of 1.8.9 on 26.4.1 took 17.2 seconds to play again. 16.6 of them were recipes. Each new recipe made one step send all of them again, and a later step threw them all away, since a client before 1.13 is never sent any. Now they aren't built for such a client. What the player gets is the same, without a byte of difference.

### A very small armor stand

A 1.7 client doesn't know armor stands, so they are replaced. But one of the small ones was already made by another step further up, and ours didn't recognise it. It takes two steps that don't know of each other, and a server that has one standing around.

Each of these sessions was cut down to the few packets that matter. They now run with all other tests.

## Where the memory went

With a translator, memory is what it has to remember. To change a packet about entity 4711, a step has to know that 4711 is a sheep.

In Via, each step remembers that for itself. This keeps the steps independent, which is a good idea if you write 102 of them. But with 50 in a row, the same sheep is written down up to 50 times, for each player. Vivianite has one list for each player, and each step only adds what is different in its version: two bytes.

The second part are the tables: which number has a block in 1.16, and which in 1.17? Java reads them from files at the start and spreads them out in memory. Ours lie in the program in the form in which they are needed, and are read where they are. What nobody asks for doesn't have to be in memory at all.

And most of the work isn't done. Of the 50 steps, 11 have something to do with a packet on average. Java asks at each one. Vivianite works out once, for the two versions, which step is the next that cares, and goes straight there.

![Diagram: from 26.4.1 to 1.8 there are 50 steps. Vivianite only visits those that have something to do with a packet, 11 on average](/blog/vivianite/steps.svg)

The values travel too: a packet is read once at the start and written once at the end, however many steps change something in between. For an entity that moves, nothing is allocated on the way. A test counts that.

## The numbers

Vivianite and the original in Java run in the same container, with the same simulated players, on a server of another version. The original is ViaProxy 3.5.1, with the heap size that turned out best for it.

<!--@benchmark: ./vivianite-results.json-->

Real players on your server will give other numbers, so here are [all results, and how to measure it yourself](https://github.com/minekube/vivianite/tree/main/benchmarks).

## What it doesn't do

- **Servers older than 1.8.** Players with 1.7 can join newer servers, but not the other way round. For these servers, [vialite stays](/vivianite/from-vialite#servers-older-than-1-8).
- **Log players in.** That is the job of your proxy. The server behind Vivianite has to trust it, [as behind any proxy](/vivianite/standalone#the-server-has-to-trust-your-proxy).
- **Replace the plugin.** If you have one server without a proxy, put ViaVersion on it. It is the original, and made for this.

And one thing that our real clients haven't tested: a login with an account of Mojang from end to end. Their servers ran in offline mode. Most were vanilla, one was Paper with six well-known plugins: LuckPerms, EssentialsX, TAB, FastAsyncWorldEdit, Simple Voice Chat and Chunky.

## Try it

**Do you run [Gate](https://gate.minekube.com/guide/multi-version)?** Then it is one line. Gate downloads Vivianite and starts it:

```yaml
config:
  via:
    enabled: true
```

**Do you run Velocity, BungeeCord or another proxy?** Start Vivianite between the proxy and your server:

:::code-group
```bash title="Linux"
curl -fLo vivianite https://github.com/minekube/vivianite/releases/latest/download/vivianite-linux-amd64
chmod +x vivianite
./vivianite --listen 127.0.0.1:25566 --server 127.0.0.1:25565
```

```bash title="Alpine"
curl -fLo vivianite https://github.com/minekube/vivianite/releases/latest/download/vivianite-linux-amd64-musl
chmod +x vivianite
./vivianite --listen 127.0.0.1:25566 --server 127.0.0.1:25565
```

```bash title="macOS"
curl -fLo vivianite https://github.com/minekube/vivianite/releases/latest/download/vivianite-darwin-arm64
chmod +x vivianite
./vivianite --listen 127.0.0.1:25566 --server 127.0.0.1:25565
```

```bash title="Docker"
docker run -d --name vivianite --network minecraft \
  ghcr.io/minekube/vivianite --listen 0.0.0.0:25566 --server paper:25565
```
:::

Then give the proxy port 25566 as the address of that server. The [guide](/vivianite/standalone) has the rest.

**Do you run vialite?** It is retired, and Vivianite takes its place, with the same arguments and the same file. [How to switch](/vivianite/from-vialite)

If something is different than it is with Via, that is a bug in Vivianite. Please [tell us](https://github.com/minekube/vivianite/issues) and not them.

## Thank you

A program translated most of this code. It could only do that because the code was there, and because it is so regular that a program can read it. The hard part was done by the people who sit down after each Minecraft release and find out what has changed:

- **[ViaVersion](https://github.com/ViaVersion/ViaVersion) and [ViaBackwards](https://github.com/ViaVersion/ViaBackwards)**, which have kept players and servers together for ten years,
- **[ViaRewind](https://github.com/ViaVersion/ViaRewind)**, thanks to which people with 1.7 and 1.8 can still join,
- **[ViaProxy](https://github.com/ViaVersion/ViaProxy)** by RK_01, which vialite was built on and which we asked again and again what is right,
- **[MCStructs](https://github.com/Lenni0451/MCStructs)** by Lenni0451, which knows how each version writes its texts,
- and **[HeadlessMc](https://github.com/headlesshq/headlessmc)**, without which no real client would have joined us.

They gave all of it to everyone, most of it under the GPL. Vivianite has the same licence. If it is useful to you, please support them.

Vivianite is made by Minekube. It is not affiliated with or endorsed by the ViaVersion team, Mojang or Microsoft.

The name is that of a mineral. Vivianite comes out of the ground nearly without a colour and turns blue and green in the light. The code is on [GitHub](https://github.com/minekube/vivianite), and we are on [Discord](https://minekube.com/discord) if you have questions.
