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

If you run [Gate](https://gate.minekube.com/guide/bedrock), you need none of these: Gate downloads Geyserite itself.

## Check a download

Every release has a file with the SHA-256 checksums. On Linux:

```bash
url=https://github.com/minekube/geyserite/releases/latest/download
curl -fLO "$url/SHA256SUMS"
sha256sum --check --ignore-missing SHA256SUMS
```

Keep the names of the files for that. Older versions and the changes in each one are on the [releases page](https://github.com/minekube/geyserite/releases).
