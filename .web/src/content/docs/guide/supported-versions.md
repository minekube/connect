---
title: "Supported client versions"
description: "The Minecraft Java and Bedrock client versions each Connect endpoint advertises right now, and the Minecraft server versions the connector plugin declares support for — generated from live server-list pings and the plugin's published release listing."
---

> Generated 2026-12-18T13:24:56Z by `connect-supported-versions` from live server-list pings and the connector plugin's published release listing — do not edit by hand. Each endpoint row was measured on the endpoint named in it, and the connector row on the release and platform listing named in it; anything that did not answer or could not be read is listed as unmeasured instead of showing an old number.

## Can my players join?

| Player's client | Answer |
| --- | --- |
| Bedrock 26.71 or older (protocol ≤ 2259) | inside the advertised version |
| Java 26.4 or older | inside the advertised range |
| Java 26.4.1 | **not advertised yet** — newer than what Connect announces (26.4) |

## Is my server version supported?

| Your server | Answer |
| --- | --- |
| Paper/Spigot 1.13 – 26.3 | inside what connector 0.16.0 declares |
| Paper/Spigot 26.4.1 | **outside** what connector 0.16.0 declares (published 2026-11-30) — that server version needs a connector release before the plugin covers it |

## Bedrock

| Endpoint | Advertised version | Protocol | Accepted range (deployed translation layer) |
| --- | --- | --- | --- |
| `testing69.play.minekube.net:19132` | 26.71 | 2259 | 26.40 … 26.71 |

Newest Bedrock release upstream Geyser supports: **26.71** (protocol 2259).
The edge advertises 26.71, which is not behind upstream.

## Java

| Endpoint | Advertised name | Protocol | Accepted range |
| --- | --- | --- | --- |
| `testing69.play.minekube.net:25565` | Gate 1.7.2-1.7.5-26.4 | 765 | 1.7.2 … 26.4 |
| `evilsmp.play.minekube.net:25565` | Gate 1.7.2-1.7.5-26.4 | 765 | 1.7.2 … 26.4 |
| `funcrafts.play.minekube.net:25565` | Gate 1.7.2-1.7.5-26.4 | 765 | 1.7.2 … 26.4 |

Newest released Java client: **26.4.1** (piston-meta version_manifest_v2.json latest.release).
That is newer than the highest advertised Java range (26.4), so a player on the newest client is above what Connect advertises today.

## Connector plugin (on your own server)

The connector is the plugin you install on your Paper/Spigot, Velocity or BungeeCord server. It carries its own Minecraft **server**-version window, which is a different fact from the client versions above: a new Minecraft release needs a connector release, and no edge change moves that number.

| Connector release | Paper/Spigot server versions | Newest released server |
| --- | --- | --- |
| 0.16.0 (published 2026-11-30) | 1.13 … 26.3 (51 releases) | 26.4.1 |

That window is the platform listing Hangar holds for connector 0.16.0 (`platformDependencies.PAPER`), whose floor is the `api-version: 1.13` line the shipped `plugin.yml` declares.
The newest released server (26.4.1) is newer than what connector 0.16.0 declares (26.3), so that combination is outside the declared window until a connector release covers it.
The same release also declares: Velocity 3.0 … 4.3.1, Waterfall 1.11 … 1.21.

This page cannot see which connector version your server runs — check the jar you installed (its `plugin.yml` version, or the plugin list in-game) and update it when you update your server.

## What this page does not cover

- **Ingress paths other than the two protocol fronts.** Each row is one Server List Ping (Java) or one RakNet ping (Bedrock) against one endpoint. Tunnel and watch connections, the libp2p endpoint mode, and any other ingress surface a Connect deployment uses are not probed here.
- **The Bedrock transport split.** A RakNet answer shows the endpoint advertises a Bedrock version over RakNet; it does not say whether NetherNet/WebRTC transport is enabled as well (Geyser `transport: both` vs `nethernet`). A client that cannot reach the endpoint over that transport is not diagnosed here.
- **Enforcement.** Nothing here is a join test. An advertised client version is not an acceptance decision, and a declared connector window is not a promise that the plugin loads on any given server build.
- **The connector version your server actually runs.** The connector row describes the newest published release; check the jar you installed for your own.

**Which failure is which.** A **client above an advertised version** is an edge question: the endpoint refuses or accepts that client, and only a real join or the edge's kick text settles it. A **server newer than the connector's declared window** is a different problem with a different fix: it is a plugin-update question, and no Connect edge change moves that number. A report that names neither version cannot be answered from this page.

## What this does and does not mean

- **Advertised, not enforced.** These are the versions the endpoint announces in the server-list ping every client sends. A client above an advertised version has been observed completing a real join, so do not read this page as a rejection list. Only a real join — or the edge's own kick text — proves acceptance.
- **Old clients.** The Bedrock accepted range is printed only when the readable build chain is proven to be the build the edge advertises; otherwise it says so instead of guessing.
- **Staleness.** This page is regenerated from a fresh probe. If the job that produces it stops, the page refuses to render rather than showing yesterday's versions.

## Sources

- live pings at 2026-12-18T13:24:56Z: `evilsmp.play.minekube.net:25565`, `funcrafts.play.minekube.net:25565`, `testing69.play.minekube.net:19132`, `testing69.play.minekube.net:25565`
- bedrock upstream: GeyserMC/Geyser@master core/src/main/java/org/geysermc/geyser/network/bedrock/GameProtocol.java (newest registered codec)
- java upstream: piston-meta version_manifest_v2.json latest.release (newest released Java client)
- Bedrock accepted range: minekube/moxy@main go.mod go.minekube.com/geyserlite=v0.7.12 -> minekube/geyserlite@v0.7.12 build/geyser.version -> GeyserMC/Geyser@45481d2d5a43 core/src/main/java/org/geysermc/geyser/network/bedrock/GameProtocol.java
- Connector plugin server-version window: minekube/connect-java releases (newest published, non-prerelease) -> minekube/connect-java@0.16.0 spigot/src/main/resources/plugin.yml api-version=1.13 -> hangar.papermc.io minekube/Connect 0.16.0 platformDependencies.PAPER
- one endpoint on demand: the same probe measures a single `<host>[:<port>]` at the moment you ask, so that answer is never a quote of this snapshot.
