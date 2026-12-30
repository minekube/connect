---
title: "Memory"
description: "How much memory Geyserite needs, how it keeps to the limit of a container, and which settings there are."
---

There is no heap size to choose. Geyserite takes what it needs, and gives back what it doesn't need anymore.

## How much it needs

| Players | The smallest container in our benchmark |
| ---: | ---: |
| 20 | 32 MB |
| 100 | 40 MB |

These are simulated players over RakNet who walk through real chunks, with 40 mobs around each of them. Give a real server some room on top: 128 MB is a good start for a small server, and 256 MB for a hundred players. [All results](https://github.com/minekube/geyserite/blob/main/benchmarks/RESULTS.md) also show Geyser and geyserlite.

As a plugin, it adds 36 MiB to a Paper server without players. The plugin of Geyser adds 127 MiB. [How we measured](https://github.com/minekube/geyserite/blob/main/docs/plugins.md#memory)

## In a container

Geyserite reads the memory limit of its container and keeps to it. If memory gets short, it gives everything that is free back to the system. Nobody has to leave because of it, and nobody is kept from joining. The log says when this starts and ends.

Blocks of chunks that nobody has read for a while move to a temporary file. It is at most 4 times as large as the limit, so 2 GB with the plugin, and it is gone when Geyserite ends. `GEYSER_MEMORY_FILE=false` turns it off.

## Settings

These are environment variables, and you rarely need them:

| Variable | What it does |
| --- | --- |
| `GEYSER_MEMORY_LIMIT` | A limit in place of that of the container, such as `64m` or `1g`, or `none`. Set it if something else runs in the same container |
| `GEYSER_MEMORY_FILE` | How large the temporary file may get, such as `1g`, or `false` for no file |
| `GEYSER_OOM_SCORE_ADJ` | Which program Linux ends first if it runs out of memory, from -1000 (never) to 1000 (first) |

The plugin counts with 512 MB, however much the container of your server has. If Linux runs out of memory, it ends Geyserite before your server.

## Look inside

Type `geyser profile stats` into the console, or `/geyserite profile stats` with the plugin. It shows the memory, the processor time, the players and what waits for them. [Profiling](https://github.com/minekube/geyserite/blob/main/docs/profiling.md) goes deeper.
