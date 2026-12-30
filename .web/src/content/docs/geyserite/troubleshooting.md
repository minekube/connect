---
title: "Troubleshooting"
description: "Bedrock players can't connect, the port is in use, or the host doesn't let the plugin start: the reasons and what to do."
---

Look into the log first. If something keeps Geyserite from starting, the reason is there, and Java players can still join.

## Bedrock players can't connect

Go through these in order:

1. **Is it running?** The log has a line with `Done (`. With the plugin, `/geyserite` tells you.
2. **Is port 19132 open for TCP and UDP?** Only UDP is not enough anymore. Open `http://<address>:19132/v1/join` in a browser outside of your network: if anything answers, TCP is open. UDP can't be tested that way, so look at the rule in your firewall.
3. **Does Geyserite tell players the right address?** In Docker, and wherever the machine doesn't know its public address, [set it](/geyserite/network#the-address-that-players-use).
4. **Is the client older than 26.60?** Then it needs [`transport: both` and a `webrtc-port`](/geyserite/network#older-clients). Without that port, newer clients can't join anymore.

To see what NetherNet does, start with the environment variable `GEYSER_NETHERNET_LOG_LEVEL=DEBUG`.

## Players connect and are sent away again

| What they see | What to do |
| --- | --- |
| The server or the client is outdated | Look at the [supported versions](/geyserite/versions). A Java server of another version needs ViaVersion |
| They are not on the whitelist | Servers of Minecraft 26.4 start with one. [How to add them](/geyserite/accounts#whitelist) |
| They have to log in | That is `auth-type: online`. With [Floodgate](/geyserite/accounts) they don't have to |
| Joined too fast, or throttled | Without Floodgate, [all have the same address](/geyserite/accounts#without-floodgate) |

## "Address already in use"

Something else has the port, such as another server on the machine or a Geyser that still runs. Stop it, or choose another `port` under `bedrock` in `config.yml`.

## "This machine does not let the server start ..."

The host forbids that a server starts programs, or the disk doesn't allow it (`noexec`). Ask the host. If programs may run in another folder, put the file there and set `program` in [`plugin.properties`](/geyserite/plugin#change-settings). If they may not run at all, use [the program](/geyserite/standalone) on another machine, or the plugin of Geyser.

## The plugin can't download the program

It tries again by itself. Or [download it yourself](/geyserite/plugin#without-a-connection-to-github).

## After `/reload` on Paper

Geyserite works, but Floodgate itself lets nobody join until the server is restarted.

## The program doesn't start on Linux

If it says something about `GLIBC`, your system is older than the file for Linux needs. Take the [file for Alpine](/geyserite/downloads#programs), which runs on every Linux. The plugin does that by itself.

## "Unsupported system page size"

Your ARM system has larger memory pages than usual, such as a Raspberry Pi 5. It needs [a build of its own](https://github.com/minekube/geyserite/blob/main/docs/running.md#in-a-container).

## Consoles

PlayStation, Xbox and Switch can't add a server by its address in the game. Players can [join from the Friends tab](/geyserite/friends) instead. The [wiki of Geyser](https://geysermc.org/wiki/geyser/using-geyser-with-consoles/) shows more ways, and they work for Geyserite too.

## Known problems

- With custom biomes from a mapping, clients of Bedrock 26.45 leave about 10 seconds after they joined, with the word "Block" as the error code. Geyser has the same problem.

## Still stuck?

Ask on [Discord](https://minekube.com/discord), or [open an issue](https://github.com/minekube/geyserite/issues) with the log and what you did. If something is different than it is with Geyser, that is a bug in Geyserite. Please don't ask GeyserMC for help with it.
