---
title: "Geyserite as a plugin"
description: "Let Bedrock players join a Paper, Folia, Velocity or Fabric server: put one jar into the folder, start the server and open port 19132."
---

Put one jar into the folder of your server, and Bedrock players can join. The plugin runs Geyserite for you and connects it to the server, so there is nothing to set up.

## Install it

1. Download the jar for your server and put it into the folder:

<!--@include: ./includes/_plugins.md-->

2. Start the server. The log says when Bedrock players can join.
3. Open port 19132 for **TCP and UDP**. Bedrock players add the server by its address.

Some servers need one thing more:

- **Fabric** needs [Fabric API](https://modrinth.com/mod/fabric-api). The mod is for dedicated servers.
- **On a network**, install it on Velocity and not on the servers behind it.
- **Servers older than 26.4.1** need [ViaVersion](https://github.com/ViaVersion/ViaVersion), and newer ones ViaBackwards as well.
- **Gate** needs no plugin, it has [Geyserite built in](https://gate.minekube.com/guide/bedrock).
- **Spigot and BungeeCord** have no plugin. Start [the program](/geyserite/standalone) next to them.

:::tip[Do you use the plugin of Geyser?]
Remove its jar, and your config comes along. See [from Geyser](/geyserite/from-geyser).
:::

## What the plugin does

The jar has only about 50 KB. It starts Geyserite as a program next to your server and connects the two:

- It tells the program the address of your server, and finds [Floodgate](/geyserite/accounts).
- It writes the lines of the program into the log of your server.
- It starts the program again if it crashes, with longer and longer pauses. After ten crashes in a row it gives up and says so.
- It says in that log after the start if there is a newer version, from version 0.5.0 on.
- It stops the program with your server. Nothing stays behind and keeps the port, even if the server is killed.

**The program is downloaded at the first start**, about 35 MB, from the release of the same version on GitHub. The jar has the SHA-256 checksum of that file in it and starts no other. It stays in the folder `bin` for the next starts. If you update the jar, it downloads the new program and removes the old one.

There are programs for Linux and Alpine with amd64 or arm64, Windows with amd64, and macOS with Apple processors. The host has to allow that a server starts programs.

### Without a connection to GitHub

The plugin tries again until it works. You can also download the file yourself and put it into `bin` with the name that it has on GitHub, such as `geyserite-linux-amd64`. The log has the exact address and folder. `/geyserite restart` starts it at once.

Behind a proxy for the web, give Java `-Dhttps.proxyHost` and `-Dhttps.proxyPort`.

## Change settings

| Server | Folder |
| --- | --- |
| Paper and Folia | `plugins/Geyserite` |
| Velocity | `plugins/geyserite` |
| Fabric | `config/geyserite` |

`config.yml` in it is [the one of Geyser](/geyserite/configuration). The address and the port of the Java server in it do nothing here, and with Floodgate `auth-type` doesn't either, as the plugin knows them. After a change, type `/geyserite restart`. Bedrock players have to join again then.

A file `plugin.properties` in the same folder is only needed for two special cases:

```properties
# Another program than the one of this version, such as one that you have built. With / also on Windows
program=/opt/geyserite/geyserite
# Bedrock players join on the port of the Java server, see below
clone-remote-port=true
```

### If your host gives you only one port

With `clone-remote-port=true`, Bedrock players join on the port of the Java server. TCP is taken there, so they find your server through an external signaling service, agent.warden.cloud, which your server then registers with. Without this setting, Geyserite never contacts it.

Some hosts set properties of Geyser for the port. `geyserUdpPort` and `geyserUdpAddress`, or `pluginUdpPort` and `pluginUdpAddress`, work here too.

## The command

`/geyserite` works in the console and in the game:

| Command | What it does |
| --- | --- |
| `/geyserite` | Whether Bedrock players can join, since when, and how much memory it uses (on Linux) |
| `/geyserite restart` | Starts it again with the config as it is now |
| `/geyserite stop`, `/geyserite start` | Until the next start of the server |
| `/geyserite list` and [all other commands](/geyserite/commands) | Those of Geyserite itself |

Players need the permission `geyserite.command`. Operators have it on Paper and Folia, and those of level 3 and higher on Fabric, where it is called `geyserite:command`. On Velocity nobody has it without a plugin for permissions. Over RCON, only `status` and `help` answer, the rest is in the log.
