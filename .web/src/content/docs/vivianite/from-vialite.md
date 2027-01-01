---
title: "Switch from vialite"
description: "vialite is retired and Vivianite takes its place. How to switch in Gate, for the program and for the Go library, and when to keep vialite."
---

:::caution[vialite is retired]
vialite gets no new features and no new Minecraft versions anymore. Vivianite takes its place. The releases of vialite stay online, so nothing that runs today stops.
:::

vialite was [ViaProxy](https://github.com/ViaVersion/ViaProxy) as a native program. That removed Java, but not the memory that its code needs. [Vivianite](/vivianite/) is the same translation, ported to Rust. Without players it needs <!--@number: ../blog/vivianite-results.json memory_idle vivianite-->, where vialite needs <!--@number: ../blog/vivianite-results.json memory_idle vialite-->.

## Gate

With `via.enabled: true`, a current Gate takes Vivianite by itself. It stays with vialite if your config says which one to run, with `version`, `binaryPath`, `libraryPath`, `mirror`, `offline` or `mode: embedded`. Remove these lines, or choose the engine:

```yaml
config:
  via:
    enabled: true
    engine: vivianite
```

[More about Vivianite in Gate](/vivianite/gate)

## The program

Replace the file. Vivianite is started with the same arguments and the same JSON file:

```bash
vivianite --config config.json
```

- Options for the memory of Java, such as `-Xmx64m`, are accepted and do nothing.
- A server whose version is older than 1.8 is the one thing that it can't do.

## The Go library

There is no library of Vivianite to load into your process. Start the program as a child process instead, as Gate does. If you use `libvialite` for something that this doesn't cover, [tell us](https://github.com/minekube/vivianite/issues).

## Servers older than 1.8

Players with 1.7 can join newer servers through Vivianite. The other way, to a **server** with 1.7 or older, needs a part of Via that we haven't ported, ViaLegacy. For such a server, keep vialite:

```yaml
config:
  via:
    enabled: true
    engine: vialite
```

Without Gate, take [ViaProxy](https://github.com/ViaVersion/ViaProxy), on which vialite is built.
