---
title: "Vivianite with Gate"
description: "Turn on Vivianite in Gate with one line, choose the engine, pin a version, and use it without a connection to GitHub."
---

[Gate](https://gate.minekube.com) has Vivianite built in. Turn it on in the `config.yml` of Gate and restart it:

```yaml
config:
  via:
    enabled: true
```

Gate downloads Vivianite, starts it, and sends players through it to all of your servers, also to those that are added through the API. Nothing changes on the servers and nothing has to be opened in a firewall: Vivianite only listens on the machine of Gate.

## What it needs

- **Gate in its classic mode.** Gate Lite passes connections on without reading them, so there is nothing to translate.
- **Servers that trust Gate**, with online mode off and [forwarding](https://gate.minekube.com/guide/config/) set up, as without Vivianite.
- **Servers from 1.8 on.** For older ones, choose vialite below.

## Choose what translates

```yaml
config:
  via:
    enabled: true
    engine: vivianite
```

| `engine` | What runs |
| --- | --- |
| `auto` | Vivianite |
| `vivianite` | Always Vivianite |
| `vialite` | Always [vialite](/vivianite/from-vialite). It is retired, but can also speak to servers older than 1.8 |

Without this line, Gate takes Vivianite too. Only a config that already says which vialite to run, with `version`, `binaryPath`, `libraryPath`, `mirror`, `offline` or `mode: embedded`, keeps vialite.

## Pin a version, or start without a download

Gate takes the latest release at each start. To decide yourself, name the engine as well, as these options alone mean vialite:

```yaml
config:
  via:
    enabled: true
    engine: vivianite
    version: v1.2.3                      # one exact release
    # binaryPath: /usr/local/bin/vivianite  # your own file, no download
    # offline: true                       # never download
```

All options are in the [guide of Gate](https://gate.minekube.com/guide/multi-version).

## Bedrock players too

With [`bedrock: true`](https://gate.minekube.com/guide/bedrock), Bedrock players come through [Geyserite](/geyserite/) to Gate, and from there through Vivianite to a server of any supported version.
