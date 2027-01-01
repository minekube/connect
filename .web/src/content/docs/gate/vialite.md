---
title: "ViaLite"
description: "ViaLite translated between Minecraft versions for Gate. It is retired, and Vivianite takes its place. What changes for your Gate."
head:
  - tag: title
    content: "ViaLite is retired - Vivianite takes its place"
---

:::caution[ViaLite is retired]
ViaLite gets no new features and no fixes anymore. [Vivianite](/vivianite/)
takes its place. The releases of ViaLite stay online, so a Gate that runs it today keeps working.
:::

ViaLite is Minekube's build of [ViaProxy](https://github.com/ViaVersion/ViaProxy) as a native
program. Vivianite has the same ViaVersion, ViaBackwards and ViaRewind, ported to Rust. It needs a
fraction of the memory: 1.4 MiB instead of 182 MiB while nobody plays, and about 10 MiB instead of
237 MiB with one player. It also runs on Alpine Linux and macOS.

## What changes for you <a id="topology"></a><a id="not-lite-mode"></a><a id="which-runtime-runs"></a>

| Your config | What to do |
| --- | --- |
| `via: {enabled: true}`, or also `mode: subprocess` | Update Gate. It takes Vivianite by itself |
| A pinned `version`, `binaryPath`, `libraryPath`, `mirror`, `offline` or `mode: embedded` | Remove it. Gate keeps ViaLite as long as it is there and no `engine` is set |
| `dynamicBackendMemoryMB` | It can stay. On Linux it limits Vivianite too, and an old value such as `128` is plenty for it |
| A server older than 1.8 | Set `engine: vialite`. Vivianite can't translate to it |

```yaml
config:
  via:
    enabled: true
    engine: vivianite
```

Forwarding, servers and everything else stay as they are. The
[multi-version guide](/gate/multi-version) has all options.

## Keep ViaLite <a id="runtime-configuration"></a><a id="bounding-dynamic-translation-processes"></a><a id="download-cache"></a><a id="mirrors"></a>

```yaml
config:
  via:
    enabled: true
    engine: vialite
```

It runs on Linux with glibc and on Windows, and not in the build of Gate for Alpine Linux. The first
two options are only for ViaLite, and the third works differently for it:

| Option | What it does | Default |
| --- | --- | --- |
| `mode` | `subprocess`, or `embedded` to load it into Gate as a shared library, which only translates to servers of the config | `subprocess` |
| `libraryPath` | The shared library for `embedded` | `""` |

Each server registered through the API gets a process of its own. With ViaLite, it needs about
204 MB while nobody plays, and 148 MB with `dynamicBackendMemoryMB: 128`. This option and
`maxDynamicBackends`, which limits how many there are, work [with both engines](/gate/multi-version#options).

## Links <a id="why-a-new-viaversion-needs-a-vialite-release"></a><a id="early-backend-upgrades"></a><a id="update-chain"></a>

- [Multi-version support](/gate/multi-version)
- [Switch from ViaLite](/vivianite/from-vialite), also without Gate
- [Vivianite docs](/vivianite/)
- [ViaLite repository](https://github.com/minekube/vialite)
