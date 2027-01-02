---
title: "Troubleshooting"
description: "What the messages of Vivianite mean: a server in online mode, a version that isn't supported, a server that doesn't answer, and what to do."
---

If Vivianite sends a player away while they join, the reason is on their screen, behind the word `Vivianite:`. The log has it too, in a line with `WARN`.

## "The server wants to check the account of the player itself"

Your server is in online mode. Behind a proxy it can't be: set `online-mode=false` and [let it trust your proxy](/vivianite/standalone#the-server-has-to-trust-your-proxy).

## Messages and what to do

| Message | What to do |
| --- | --- |
| `your version is not supported` | The player has a version that Vivianite doesn't know, such as a snapshot. [Supported versions](/vivianite/versions) |
| `there is no way from ... to the server` | The server is older than 1.8. [vialite](/vivianite/from-vialite#servers-older-than-1-8) can reach it |
| `can't connect to ...` | The server isn't running, or its address is wrong. In a container, `127.0.0.1` is the container itself |
| `it doesn't say its version` | The server doesn't answer to the server list. [Set the version](/vivianite/configuration#when-to-set-the-version), or `enable-status=true` in `server.properties` |
| `it has a version that is not supported` | The server is newer than this Vivianite or older than 1.7.2. Update Vivianite, or [set the version](/vivianite/configuration#when-to-set-the-version) if the server says a wrong one |
| `the way to the server takes longer than ...` | A firewall in between swallows the connection, or the server is overloaded |
| `can't listen on ...` | Something else has the port. Choose another one with `--listen` |
| `nobody knows the version ...` | Write it as `1.21.4`, without a `v` |

## Players are sent away, but not by Vivianite

- **Unknown or outdated version:** your proxy doesn't know the version of the player. Update the proxy.
- **Something about IP forwarding, or "please connect through the proxy":** the forwarding of the proxy and of the server don't fit together. [Which one for which version](/vivianite/standalone#the-server-has-to-trust-your-proxy)
- **Everybody has the same skin or a new inventory:** there is no forwarding at all, so the server doesn't get the real accounts.

## Something looks wrong in the game

First check whether it is different in the original: install [ViaVersion](https://github.com/ViaVersion/ViaVersion) and ViaBackwards on a copy of the server, and join it directly. If it looks the same there, the old version can't show it better. If it doesn't, that is a bug in Vivianite, and we want to know about it.

With `record` in the [file](/vivianite/configuration#more-than-one-server), Vivianite writes down what comes in, so that we can play it again. Do this on a test server: everything that is said there is in it.

## The program doesn't start on Linux

If it says something about `GLIBC`, your system is older than the file for Linux needs. Take the [file for Alpine](/vivianite/downloads#programs), which runs on every Linux.

## Still stuck?

Ask on [Discord](https://minekube.com/discord), or [open an issue](https://github.com/minekube/vivianite/issues) with the versions of the player, the proxy and the server, and the log. Please don't ask the people of ViaVersion for help with Vivianite.
