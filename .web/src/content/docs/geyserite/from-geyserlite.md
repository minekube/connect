---
title: "Switch from geyserlite"
description: "geyserlite is retired and Geyserite takes its place. How to switch the program, the container, Gate, and the Go and Rust libraries."
---

:::caution[geyserlite is retired]
geyserlite gets no new features and no fixes anymore. Geyserite takes its place. The releases of geyserlite stay online, so nothing that runs today stops.
:::

geyserlite was our build of the original Geyser as a native program. That removed Java, but not the memory that Geyser needs. [Geyserite](/geyserite/) is the same Geyser ported to Rust. In [our benchmark](/blog/geyserite#the-numbers), 100 players fit into a container with 40 MB, while geyserlite lost players in every run with 100 of them, even with 2,048 MB.

## Gate

With `bedrock: true`, Gate 0.87.0 and newer takes Geyserite by itself. It only takes geyserlite if that supports a newer Bedrock at the time, or if your config sets a geyserlite option such as `binaryPath` or `version`. To always use Geyserite:

```yaml
bedrock:
  managed:
    enabled: true
    engine: geyserite
```

`configOverrides` and the Floodgate key work the same. The [guide of Gate](https://gate.minekube.com/guide/bedrock#the-geyserite-engine) has all options.

## Minekube Connect

There is nothing to do. The Connect network runs on Geyserite since December 29, 2026.

## The program

Stop geyserlite, put [the program of Geyserite](/geyserite/downloads#programs) into the same folder, and start it there. The config, the key of Floodgate and the packs are the same.

## The container

```bash
docker run -d --name geyserite \
  -p 19132:19132/tcp -p 19132:19132/udp \
  -v geyserite:/data \
  -v "$PWD/config.yml:/data/config.yml" \
  -v "$PWD/key.pem:/data/key.pem:ro" \
  -e GEYSER_BEDROCK_SIGNALING_ADVERTISE_ADDRESSES=203.0.113.7 \
  ghcr.io/minekube/geyserite
```

- The files are in `/data` now, and not in `/`. The user is 65532 and has to be able to read what you mount.
- Mount the key of Floodgate under the name that `floodgate-key-file` has in your config, and your `packs` too.
- If your config has `transport: both`, also publish the UDP port of `webrtc-port`, as before.
- Replace `203.0.113.7` with [the public address that players use](/geyserite/containers#docker).

## The Go and Rust libraries

There is no library of Geyserite to load into your process. Start the program as a child process instead, as Gate does. It takes the same config, key and arguments, says when players can join, and stops with its parent. The contract is in [Started by another program](https://github.com/minekube/geyserite/blob/main/docs/embedding.md).

If you use `libgeyserlite.so` for something that this doesn't cover, [tell us](https://github.com/minekube/geyserite/issues).
