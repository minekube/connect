---
title: "How it stays the same as Geyser"
description: "Geyserite is a port, not a rewrite from guesses. How each packet is compared with the original Geyser, and how new versions of Geyser get in."
---

Geyserite stands between the two games. To the phone it looks like a Bedrock server, to your server it looks like a Java player, and it translates every packet in both directions. The rules for that are the work of GeyserMC. We ported them from the Java source of Geyser, file by file.

A port is only worth something if it behaves like the original. So we check that in more than one way.

## Side by side with the original

The original Geyser and Geyserite run next to each other, on the same Paper server. Simulated players join through both and do the same things. Then every packet that they got is compared, field by field.

<video class="mk-video not-content" src="/blog/geyserite/same.mp4" poster="/blog/geyserite/same.jpeg" controls playsinline preload="none"></video>

What is random or has no order, such as the pitch of thunder, is in a [short list](https://github.com/minekube/geyserite/blob/main/crates/geyserite-test-harness/tests/compare/known.rs) with a reason next to each. Everything else counts as a bug.

## All checks

| Check | What it does |
| --- | --- |
| Every file | A tool goes through all Java files of Geyser, and says which one has no counterpart and why |
| The same bytes | Packets that the Java libraries wrote are read and written again, and have to be the same bytes |
| The same answers | Classes of Geyser were asked hundreds of thousands of random questions, and Geyserite has to give the same answers |
| The same game | The comparison above |
| Whole evenings | Simulated players build, trade, enchant, ride and fight on a real Paper server, and on a network behind Velocity |
| Attacks | Floods, garbage and connections that vanish, while somebody else keeps playing |

More than 3,500 tests run before every release. [More about them](https://github.com/minekube/geyserite/blob/main/docs/how-it-works.md#the-same-as-geyser-how-we-check)

## Staying up to date

We watch the main branch of Geyser. When it changes, we port the difference between the old and the new Java source, run all checks and make a release. The [releases](https://github.com/minekube/geyserite/releases) say what came in.

## Thank you, GeyserMC

Finding out how two games that were never meant to talk can share a world was the hard part, and the people behind [Geyser](https://github.com/GeyserMC/Geyser) did it. If Geyserite is useful to you, please [support them](https://opencollective.com/geysermc).
