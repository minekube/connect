---
title: "Connectors"
description: "What a Minekube Connect Connector is, how it tunnels players from the Connect edge to your server, and how to choose between the Gate Connector and the Java plugin."
---

This page explains what a Connector does, how it works, and which one to choose.

## What is a Connector?

A Connector is the software component that links your Minecraft server or proxy to the Connect edge network.
It opens secure outbound tunnels to the edge and receives player connections through them.

## Available Connectors

**[Gate Connector](gate.md):** <Badge type="note">Recommended</Badge>

- Enable `connect` mode in the configuration to use it as a Connector for your
  server. Gate is updated most frequently and has the most capabilities.
- Connect-routed Bedrock players are translated by the Connect edge before they reach
  your connector. Enable local Gate Bedrock only when Bedrock players should connect
  directly to your self-hosted Gate address.
- If you already run Velocity or BungeeCord, keep it: install the [Java plugin](plugin.md) on that proxy.
  [Gate Lite mode](gate.md#gate-lite-mode) is for lightweight routing; it cannot sit in front of an online-mode backend today.

-> Continue with [Gate Connector Setup Guide](gate.md)

**[Java Plugin](plugin.md):** <Badge type="note">Fast set-up</Badge>

- The Spigot/Velocity/Bungee Connect Plugin can be installed on your Minecraft server/proxy to
  use it as a Connector for your endpoints.
- Bedrock players can join these connected endpoints through the same Connect addresses.
  No Geyser plugin or extra Bedrock proxy is required for the Connect-routed path.

-> Continue with [Java Plugin Setup Guide](plugin.md)

## Advantages using a Connector

- Protect your server by hiding its public IP address from attackers.
- Host a server without a public IP address, for example on a private network or at home.

### Anycast public IP

In both cases, Connect gives your endpoints a shared public Anycast IP address reachable from
anywhere to route your player traffic through the nearest Connect Edge region to your Minecraft server.

## How does a Connector work?

As an example, imagine a player named Alex from the US who wants to join a Minecraft server running in Singapore.

1. **Initial Connection to Nearest Edge**: Alex's request to join the server first reaches the closest Connect Edge,
   located in Ashburn, for example. This step ensures Alex's connection benefits from an efficient data center network
   infrastructure, offering faster routing compared to a potentially slower ISP route. This optimized network path
   reduces latency from the outset.

2. **Session Proposal to Connector**: The Edge in Ashburn then sends a session proposal to the Connector that's
   associated with the target server endpoint in Singapore.

3. **Connector Connects to Local Edge**: Upon receiving the proposal, the Connector in Singapore connects to its own
   nearest Connect Edge in Singapore. This local Edge connection optimizes latency by ensuring server outbound
   connections use the most efficient network paths.

4. **Secure Tunnel Established Through Both Edges**: A secure tunnel is created from the Connector in Singapore to Alex
   through both the Singapore and Ashburn Edges. This tunnel ensures Alex's connection to the Minecraft server is secure
   and efficient, minimizing latency and enhancing the gaming experience.

This process, utilizing both local and player-nearby Edge servers, ensures a high-quality connection for players
globally, effectively reducing latency and securing the data path.

<div class="mk-arch-wrap not-content">
<div class="mk-arch wide" role="img" aria-label="Alex joins the Connect edge in Ashburn; the session crosses the Connect network to the edge in Singapore, where the Connector has opened a tunnel from the server.">
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a7 7 0 0 1 16 0v1"/></svg><strong>Alex</strong><small>player near Ashburn</small></div>
<div class="a-link"><span>join</span></div>
<div class="a-node a-edge"><img src="/images/logos/minekube-96.webp" alt="" width="28" height="28"><strong>Edge</strong><small>Ashburn</small></div>
<div class="a-link"><span>Connect network</span></div>
<div class="a-node a-edge"><img src="/images/logos/minekube-96.webp" alt="" width="28" height="28"><strong>Edge</strong><small>Singapore</small></div>
<div class="a-link a-tunnel"><span>tunnel</span></div>
<div class="a-zone"><p class="a-zone-label">Your server · Singapore</p><div class="a-stack"><div class="a-node"><img src="/images/logos/paper-96.webp" alt="" width="28" height="28"><strong>Server</strong><small>with the Connector</small></div></div></div>
</div>
</div>

:::note[When the player and the Connector are in the same region]
If the player and the Connector are in the same region, both are usually routed to the same edge. The Connector then
opens the tunnel directly to the edge the player is connected to, and only one edge is involved.
:::

-> [How tunnels work](/guide/tunnels) explains why Connect uses outbound tunnels.

## Load balancing multiple Connectors

You can run multiple Connectors for the same endpoint to load balance the player traffic between them.
The Connect Edge will automatically distribute the player traffic between the available endpoint's Connectors randomly.

:::tip[Regional load balancing]

The Connect edge **currently** does not take the actual load or regional latency of the Connectors into account when
distributing player connections. If you want this behavior, let us know on
our [Discord](https://minekube.com/discord).

:::
