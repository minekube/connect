---
title: "Supported client versions"
description: "The Minecraft Java and Bedrock client versions each Connect endpoint advertises right now, generated from live server-list pings."
---

> Generated 2026-12-13T20:30:36Z by `connect-supported-versions` from live server-list pings — do not edit by hand. Each row was measured on the endpoint named in it; an endpoint that did not answer is listed as unmeasured instead of showing an old number.

## Can my players join?

| Player's client | Answer |
| --- | --- |
| Bedrock 26.60 or older (protocol ≤ 2225) | inside the advertised version |
| Bedrock 26.70 | **not advertised yet** — newer than what the edge announces (26.60) |
| Java 26.3 or older | inside the advertised range |
| Java 26.4 | **not advertised yet** — newer than what Connect announces (26.3) |

## Bedrock

| Endpoint | Advertised version | Protocol | Accepted range (deployed translation layer) |
| --- | --- | --- | --- |
| `testing69.play.minekube.net:19132` | 26.60 | 2225 | 26.40 … 26.60 |

Newest Bedrock release upstream Geyser supports: **26.70** (protocol 2259).
That is newer than what the edge advertises (26.60, protocol 2225), so a player on 26.70 is above the advertised version for now. This line disappears on the next run once the edge advertises it.

## Java

| Endpoint | Advertised name | Protocol | Accepted range |
| --- | --- | --- | --- |
| `testing69.play.minekube.net:25565` | Gate 1.7.2-1.7.5-26.3 | 765 | 1.7.2 … 26.3 |
| `evilsmp.play.minekube.net:25565` | Gate 1.7.2-1.7.5-26.3 | 765 | 1.7.2 … 26.3 |
| `funcrafts.play.minekube.net:25565` | Paper 26.3 | 777 | server's own advertised version (not a Connect-wide range) |

Newest released Java client: **26.4** (piston-meta version_manifest_v2.json latest.release).
That is newer than the highest advertised Java range (26.3), so a player on the newest client is above what Connect advertises today.

## What this does and does not mean

- **Advertised, not enforced.** These are the versions the endpoint announces in the server-list ping every client sends. A client above an advertised version has been observed completing a real join, so do not read this page as a rejection list. Only a real join — or the edge's own kick text — proves acceptance.
- **Old clients.** The Bedrock accepted range is printed only when the readable build chain is proven to be the build the edge advertises; otherwise it says so instead of guessing.
- **Staleness.** This page is regenerated from a fresh probe. If the job that produces it stops, the page refuses to render rather than showing yesterday's versions.

## Sources

- live pings at 2026-12-13T20:30:36Z: `evilsmp.play.minekube.net:25565`, `funcrafts.play.minekube.net:25565`, `testing69.play.minekube.net:19132`, `testing69.play.minekube.net:25565`
- bedrock upstream: GeyserMC/Geyser@master core/src/main/java/org/geysermc/geyser/network/bedrock/GameProtocol.java (newest registered codec)
- java upstream: piston-meta version_manifest_v2.json latest.release (newest released Java client)
- Bedrock accepted range: minekube/moxy@main go.mod go.minekube.com/geyserlite=v0.7.7 -> minekube/geyserlite@v0.7.7 build/geyser.version -> GeyserMC/Geyser@d515a97e3da3 core/src/main/java/org/geysermc/geyser/network/bedrock/GameProtocol.java
- one endpoint on demand: the same probe measures a single `<host>[:<port>]` at the moment you ask, so that answer is never a quote of this snapshot.
