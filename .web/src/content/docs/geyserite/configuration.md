---
title: "Configuration"
description: "The config.yml of Geyserite is the one of Geyser. The options that matter for most servers, and how to set them with arguments or environment variables."
---

`config.yml` has the format of Geyser, and is written at the first start with an explanation above each option. A config of an older version is updated by itself.

After a change, restart Geyserite. With the plugin, type `/geyserite restart`.

## The options that matter

| Option | Default | What it does |
| --- | --- | --- |
| `java.address`, `java.port` | `127.0.0.1`, `25565` | Your Java server. The plugin knows it and ignores these |
| `java.auth-type` | `online` | `online`, `floodgate` or `offline`, see [Accounts](/geyserite/accounts) |
| `bedrock.port` | `19132` | The port for Bedrock players, for [TCP and UDP](/geyserite/network) |
| `bedrock.transport` | `nethernet` | `both` also accepts clients older than 26.60. It needs [`webrtc-port`](/geyserite/network#older-clients) as well, or newer clients can't join |
| `bedrock.signaling.advertise-addresses` | empty | The [public addresses](/geyserite/network#the-address-that-players-use), such as in Docker |
| `gameplay.server-name` | `Geyser` | The name in the menus of Bedrock |
| `motd.passthrough-motd` | `true` | Shows the text of your Java server in the server list |
| `gameplay.show-coordinates` | `true` | Whether players see their coordinates |
| `gameplay.force-resource-packs` | `true` | Whether players have to load the [packs](/geyserite/custom-content#resource-packs) |
| `gameplay.xbox-achievements-enabled` | `false` | Whether players can unlock achievements |
| `log-player-ip-addresses` | `true` | Whether addresses of players are in the log |

## Three ways to set an option

Take the path of an option with dots, such as `bedrock.port`:

| Where | How |
| --- | --- |
| In `config.yml` | `port: 19133` under `bedrock:` |
| As an argument | `./geyserite --bedrock.port=19133` |
| As an environment variable | `GEYSER_BEDROCK_PORT=19133` |

For the variable, write `GEYSER_` and the path in capital letters, with `_` in place of dots and dashes. Arguments and variables only count for that run, and the file stays as it is.

## Arguments

| Argument | What it does |
| --- | --- |
| `--config [file]`, `-c` | Another place for the config, also a read-only one |
| `--nogui` | Accepted, as in scripts for Geyser. Geyserite has no window of its own |
| `--health` | Succeeds if the Geyserite that already runs in this folder takes players |
| `--debug`, `-d` | Logs more |
| `--version`, `-V` | Shows the version |
| `--help`, `-h` | Shows all arguments |

System properties of Geyser, such as `-DgeyserUdpPort=19133`, work as there. Arguments for Java, such as `-Xmx512m`, do nothing.

## All options

The file itself explains every option. They are the ones of Geyser, so its [wiki](https://geysermc.org/wiki/geyser/) and guides for it help here too. Only Geyserite has the sections `extras`, see [Extras](/geyserite/extras), and `telemetry`, see [Monitoring](/geyserite/monitoring).
