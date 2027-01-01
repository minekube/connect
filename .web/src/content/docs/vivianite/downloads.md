---
title: "Download Vivianite"
description: "Turn Vivianite on in Gate, or get the program for Linux, Alpine, Windows, macOS and Docker, with its checksums."
---

Each button downloads the latest release.

## Gate

[Gate](/vivianite/gate) has Vivianite built in, so there is nothing to download by hand. Turn it on in the `config.yml` of Gate:

```yaml
config:
  via:
    enabled: true
```

## Programs

For Velocity, BungeeCord and all other proxies. The [guide](/vivianite/standalone) has the next steps.

<!--@include: ./includes/_programs.md-->

**After a download in the browser**, Linux and macOS don't start the file yet. Allow it once, or use the [commands of the guide](/vivianite/standalone#start-it) instead:

:::code-group

```bash title="Linux"
chmod +x vivianite-linux-*
```

```bash title="macOS"
chmod +x vivianite-darwin-arm64
xattr -d com.apple.quarantine vivianite-darwin-arm64
```

:::

Does Linux say something about `GLIBC`? Then it is older than the file needs. Take the one for Alpine, which runs on every Linux.

## Check a download

Every release has a file with the SHA-256 checksums. On Linux:

```bash
url=https://github.com/minekube/vivianite/releases/latest/download
curl -fLO "$url/SHA256SUMS"
sha256sum --check --ignore-missing SHA256SUMS
```

Keep the names of the files for that. Older versions and the changes in each one are on the [releases page](https://github.com/minekube/vivianite/releases).
