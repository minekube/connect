---
title: "Download Geyserite"
description: "Download Geyserite as a plugin for Paper, Folia, Velocity and Fabric, or as a program for Linux, Alpine, Windows, macOS and Docker."
---

Each button downloads the latest release. With a plugin, there is nothing else to download by hand.

## Plugins

<!--@include: ./includes/_plugins.md-->

Fabric also needs [Fabric API](https://modrinth.com/mod/fabric-api). The [plugin guide](/geyserite/plugin) has the next steps.

## Programs

For all other servers, or on a machine of its own. The [guide](/geyserite/standalone) has the next steps.

<!--@include: ./includes/_programs.md-->

**After a download in the browser**, Linux and macOS don't start the file yet. Allow it once, or use the [commands of the guide](/geyserite/standalone#start-it) instead:

:::code-group

```bash title="Linux"
chmod +x geyserite-linux-*
```

```bash title="macOS"
chmod +x geyserite-darwin-arm64
xattr -d com.apple.quarantine geyserite-darwin-arm64
```

:::

The files for Linux need Debian 12, Ubuntu 24.04 or something as new. Those for Alpine run on every Linux, also on older ones.

If you run [Gate](https://gate.minekube.com/guide/bedrock), you need none of these: Gate downloads Geyserite itself.

## Check a download

Every release has a file with the SHA-256 checksums. On Linux:

```bash
url=https://github.com/minekube/geyserite/releases/latest/download
curl -fLO "$url/SHA256SUMS"
sha256sum --check --ignore-missing SHA256SUMS
```

Keep the names of the files for that. Older versions and the changes in each one are on the [releases page](https://github.com/minekube/geyserite/releases).
