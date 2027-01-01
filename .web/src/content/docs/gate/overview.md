---
title: "Introduction"
description: "Complete guide to Gate Minecraft proxy. Learn how to set up, configure, and deploy Gate as a modern replacement for BungeeCord and Velocity with Bedrock cross-play support."
head:
  - tag: title
    content: "Gate Minecraft Proxy Guide - Introduction & Setup"
---

_Gate is a modern cloud-native, open source, fast, batteries-included and secure proxy for Minecraft servers
that focuses on scalability, flexibility, multi-version support, **cross-platform compatibility**, and developer friendliness._

---

<video class="mk-film not-content" src="/films/gate.mp4" poster="/films/gate.jpeg" aria-label="The film about Gate, 42 seconds long" width="1600" height="900" controls playsinline preload="none"></video>

<!--@include: ./includes/_badges.md-->

## What is Gate?

Gate is a lightweight yet powerful Minecraft proxy that can run anywhere - from your local machine to large-scale cloud deployments:

- Run locally as a simple [binary](/gate/install/binaries)
- Deploy with [Docker](/gate/install/docker) containers
- Scale infinitely in [Kubernetes](/gate/install/kubernetes) clusters

It's designed as a modern replacement for legacy proxies like BungeeCord, while maintaining compatibility to run alongside them. Built entirely in Go and inspired by the Velocity project, Gate brings enterprise-grade performance to Minecraft server networks.

:::tip[Why Go?]
Gate is written in [Go](https://go.dev/) - a modern, fast, and reliable programming language designed by Google.

Go powers the world's largest platforms and is used by companies like:
Google, Microsoft, Meta, Amazon, Twitter, PayPal, Twitch, Netflix, Dropbox, Uber, Cloudflare, Docker, and many more.
:::

## Quick Start

Ready to jump in? Choose your path:

<div class="mk-cards two not-content">
<a href="/gate/quick-start"><img class="c-img" src="/images/gate/choose-path-server-owner.webp" alt="Minecraft server worlds connected through Gate proxy" width="1200" height="675" loading="lazy"><strong>Server Owners</strong><span>Set up Gate and connect your Minecraft network.</span></a>
<a href="/gate/developers/"><img class="c-img" src="/images/gate/choose-path-developer.webp" alt="Gate developer API modules connected to a proxy core" width="1200" height="675" loading="lazy"><strong>Developers</strong><span>Build integrations, events, commands, and API clients.</span></a>
</div>

## Why Use a Minecraft Proxy?

<div class="mk-cards two wide-last not-content">
<div><strong>Seamless Player Experience</strong><ul><li>Move players between servers instantly</li><li>No disconnects during server switches</li><li>Smooth transitions between game modes</li><li>Single point of entry for your network</li></ul></div>
<div><strong>Network-Wide Features</strong><ul><li>Cross-server chat systems</li><li>Global command handling</li><li>Network-wide player management</li><li>Unified permission systems</li></ul></div>
<a href="/gate/bedrock"><strong>Cross-Platform Support</strong><ul><li>Java Edition (PC) players</li><li>Bedrock Edition (Mobile, Console, Win)</li><li>Built-in Geyser &amp; Floodgate integration</li><li>Zero backend plugins required</li></ul></a>
<div><strong>Advanced Monitoring</strong><ul><li>Real-time packet inspection</li><li>Network traffic analysis</li><li>Performance monitoring</li><li>Security audit capabilities</li></ul></div>
<a href="/gate/why"><strong>Why Gate?</strong><ul><li>Minimal resource footprint (10MB RAM)</li><li>Minecraft 1.7.2 to 26.4.1</li><li>Built-in Bedrock cross-play</li><li>Modern Go-based architecture</li><li>Clean, documented APIs</li></ul></a>
</div>

### How It Works

Gate acts as an intelligent middleware between players and your Minecraft servers:

1. Players connect to Gate like a normal Minecraft server
2. Gate forwards connections to your actual game servers (vanilla, Paper, Spigot, etc.)
3. Players can move between servers while maintaining their connection
4. Gate monitors all network traffic and emits events for:
   - Login/Logout
   - Server Connections
   - Chat Messages
   - Player Kicks
   - [And more!](https://github.com/minekube/gate/blob/master/pkg/edition/java/proxy/events.go)

This architecture enables powerful features like load balancing, server maintenance without disconnects, and network-wide plugins.
