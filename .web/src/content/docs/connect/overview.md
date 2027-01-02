---
title: "Minekube Connect docs"
description: "What Minekube Connect is: a DDoS-protected edge network for Minecraft with free public domains, Connectors, the Connect Dashboard and the Browser Hub."
head:
  - tag: title
    content: "Minekube Connect docs: what Connect is and how to start"
---

## What is Minekube Connect?

Minekube Connect gives any Minecraft server or proxy a public address and DDoS protection, without port forwarding.
You run a small **Connector** next to your server. Players join through the Connect edge network, which carries them to you.

It works the same for a server on your own PC, a VPS, or a whole network behind Gate, Velocity or BungeeCord.
The core features are free and will stay free.

**Start here:** [Quick start](/connect/quick-start) · [Open the dashboard](https://app.minekube.com/)

<video class="mk-film not-content" src="/films/connect.mp4" poster="/films/connect.jpeg" aria-label="The film about Connect, 50 seconds long" width="1600" height="900" controls playsinline preload="none"></video>

<!-- games: on -->
:::tip[Preview: the next generation of Connect]
Connect is also built into the Minekube plugin, where servers join networks by their key and players reach them through relays. It is in preview, and everything on this page stays as it is. See [Networks in the Minekube plugin](/networks/).
:::

<!-- games: end -->
## How it works

1. **Install a Connector.** The Connect plugin for Paper, Spigot, Velocity or BungeeCord, or Gate with Connect switched on.
2. **Your server links to the edge.** The Connector opens an outbound tunnel to the nearest Connect edge and gets a name, for example `live-beru`.
3. **Players join by name.** They type <code class="mk-nowrap">live-beru.play.minekube.net</code> or your own domain. Connect filters attacks and routes them through the tunnel to your server.

The tunnel is outbound, so no ports need to be opened and your server's IP address is never published.

## The Connect Platform

| Part | What it does |
| --- | --- |
| [Connect Network](#the-connect-network) | Global edge proxies that accept players and run the tunnels |
| [Connectors](/connect/connectors/) | The plugin or Gate integration that links your server to the network |
| [Connect Dashboard](#the-connect-dashboard) | The web app for your endpoints, connectors, domains and statistics |
| [Connect Browser](#the-connect-browser) | The in-game server list where players discover servers |

## The Connect Network

The Connect Network is a set of highly available edge proxies in [locations around the world](/connect/locations).
Every running Connector keeps a tunnel open to it, so players can reach your server from anywhere with little overhead.

The network is responsible for:

- Running the [tunnels](/connect/tunnels) between players and your servers
- Giving every server a free public [domain](/connect/domains), including servers on [localhost](/connect/localhost)
- Filtering [attacks and bots](/connect/protections) before they reach you
- [Advertising](/connect/advertising) your server to players, for example in the [Browser Hub](/connect/advertising#browser-hub)

## The Connect Dashboard

The [Connect Dashboard](https://app.minekube.com/) is where you manage your endpoints, connectors and custom domains,
and see statistics about your network.

## The Connect Browser

The Connect Browser is how players discover servers on the network.
On the web it is the [server list](/servers/), where players join with a click. In the game it is the Browser Hub: players open it
with the global `/browser` command or by joining `minekube.net`. The [advertising guide](/connect/advertising) says how you get listed.

## Connect endpoints

An endpoint is a Minecraft server or proxy linked to the Connect Network through a [Connector](/connect/connectors/).
Each endpoint has a globally unique, human-readable name, and the docs often just call it a _server_.

If you do not set a name in the Connector's configuration, it picks one from the [Random Name Service](https://randomname.minekube.net/).

## Connect tunnels

As soon as your server starts, its Connector links with the Connect Network and players can join,
even when the server runs [on your own PC](/connect/localhost).
[How tunnels work](/connect/tunnels) explains the connection in detail.

## Connect sessions

Connect uses two kinds of sessions:

- **Endpoint sessions** run from your Connector to the Connect edge and wait for incoming players.
- **Player sessions** run from the Connect edge to an endpoint with an active Connector, one per joining player.

## <a id="let-s-speedrun-the-quick-start"></a><a id="the-connect-plugin"></a>Next steps

- [Quick start](/connect/quick-start): link your first server in a few minutes
- [Connectors](/connect/connectors/): choose between the Java plugin and Gate
- [Host from your own PC](/connect/localhost): let friends join a server running at home
- [Use a custom domain](/connect/domains): put `play.yourserver.com` in front of your endpoint
- [Bedrock players](/connect/bedrock): let Bedrock players join on the same address
