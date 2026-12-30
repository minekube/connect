---
title: "Supported versions"
description: "Which Java and Bedrock versions Geyserite supports, and what to do with an older or newer server."
---

| | Versions |
| --- | --- |
| **Bedrock players** | 26.40 to 26.71 |
| **Java server** | 26.4.1 |

`geyser version` shows the versions of the Geyserite that you run.

## Your Java server has another version

Put [ViaVersion](https://github.com/ViaVersion/ViaVersion) on it, or on the proxy in front of it:

| Your server is | Install |
| --- | --- |
| Older than 26.4.1 | ViaVersion |
| Newer than 26.4.1 | ViaVersion and ViaBackwards |

## Bedrock clients older than 26.60

They connect in another way. Set `bedrock.transport` to `both` and [open one port more](/geyserite/network#older-clients).

## A new Bedrock version came out

Bedrock updates itself on most devices, and then players need a new Geyserite. Update when there is [a release](/geyserite/downloads). Until then, players see that the server is outdated.

Geyserite follows Geyser: when GeyserMC adds a version, we port the change, test it against the original and release it. [How that works](/geyserite/how-it-works#staying-up-to-date)

## Operating systems

| System | Processors |
| --- | --- |
| Linux and Alpine Linux | amd64 and arm64 |
| Windows 10, Windows Server 2016 and newer | amd64 |
| macOS | Apple processors |

On ARM, Linux needs memory pages of 4 KiB, which nearly all systems have. The default system of a Raspberry Pi 5 has larger ones, and needs [a build of its own](https://github.com/minekube/geyserite/blob/main/docs/running.md#in-a-container).
