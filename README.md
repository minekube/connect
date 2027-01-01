<p align="center">
  <a href="https://connect.minekube.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/assets/header-dark.svg">
      <img src=".github/assets/header-light.svg" alt="Connect: put any Minecraft server online. Java and Bedrock, any version, translated at the edge." width="960">
    </picture>
  </a>
</p>

# Minekube Connect

[![GitHub release (latest SemVer)](https://img.shields.io/github/v/release/minekube/connect?sort=semver)](https://github.com/minekube/connect/releases)
[![Doc](https://img.shields.io/badge/go.dev-reference-007d9c?logo=go)](https://pkg.go.dev/go.minekube.com/connect)
[![GitHub go.mod Go version](https://img.shields.io/github/go-mod/go-version/minekube/connect?logo=go)](https://golang.org/doc/devel/release.html)
[![Go Report Card](https://goreportcard.com/badge/go.minekube.com/connect)](https://goreportcard.com/report/go.minekube.com/connect)
[![test](https://github.com/minekube/connect/workflows/test/badge.svg)](https://github.com/minekube/connect/actions?query=workflow%3Atest)
[![Discord](https://img.shields.io/discord/633708750032863232?logo=discord)](https://discord.gg/6vMDqWE)

**Connect** allows you to connect any Minecraft server,
whether it's in online mode, public, behind your protected home network or anywhere else in the world,
with our highly available, performant and low latency edge proxies network nearest to you.

**Browse active servers now! Join `minekube.net` with your Minecraft client!**

> Note that the [client is open source](https://github.com/minekube/connect-java), but not the server side production service.

<p align="center">
  <a href="https://github.com/minekube/connect-java/releases/latest/download/connect-spigot.jar"><img src=".github/assets/get-paper.svg" alt="Download the plugin for Paper and Spigot" width="142"></a>
  <a href="https://github.com/minekube/connect-java/releases/latest/download/connect-velocity.jar"><img src=".github/assets/get-velocity.svg" alt="Download the plugin for Velocity" width="142"></a>
  <a href="https://github.com/minekube/connect-java/releases/latest/download/connect-bungee.jar"><img src=".github/assets/get-bungeecord.svg" alt="Download the plugin for BungeeCord" width="142"></a>
  <a href="https://connect.minekube.com/gate/connect"><img src=".github/assets/get-gate.svg" alt="Turn it on in Gate, it is built in" width="142"></a>
</p>

<p align="center">
  Put it into the <code>plugins</code> folder and start the server. The console shows your address. <a href="https://connect.minekube.com/guide/quick-start">Quick start</a> · <a href="https://github.com/minekube/connect-java/releases/latest">All files of the latest release</a>
</p>

<p align="center">
  <a href="https://connect.minekube.com/films/connect.mp4"><img src=".github/assets/film.webp" alt="A part of the film: your server gets a name, and friends join from anywhere" width="800"></a>
  <br>
  <a href="https://connect.minekube.com/films/connect.mp4"><b>Watch the film</b></a> (50 seconds, with sound)
</p>

## More than a tunnel

Connect doesn't only carry the bytes to your server, it understands them. Every edge of the network runs the translators for Bedrock and for other
Java versions, and we keep them up to date. So you don't have to run Geyser or ViaVersion for that, or look after them.

| | A tunnel that only passes bytes on | Connect |
| --- | --- | --- |
| **Bedrock players** on a Java server | You install Geyser, give it a port and a tunnel, and update it | Translated at the edge, under the same address. [How it works](https://connect.minekube.com/guide/bedrock) |
| **Players with another Java version** | You install ViaVersion and its friends, and update them | Translated at the edge. [Supported versions](https://connect.minekube.com/guide/supported-versions) |
| **A new Minecraft version comes out** | Your players wait until you have updated | We update the edges |
| **Your home network** | No port to open | No port to open |

Bedrock is translated by [Geyserite](https://github.com/minekube/geyserite). Both translators are part of [Gate](https://github.com/minekube/gate) as well, for those who run their own proxy.

## Bedrock support

Connect now lets Bedrock players join connected servers through the same endpoint names,
`play.minekube.net` subdomains, and custom domains Java players already use. If you use
the Connect plugin on Paper/Spigot, Velocity, or BungeeCord, there is no Geyser plugin
or extra Bedrock proxy to install.

If you self-host standard Gate and want Bedrock players to connect directly to that Gate
instance, enable Gate-managed Bedrock with one config line:

```yaml
bedrock: true
```

You do not need this setting just to receive Bedrock players through the Connect network.

For proxy, TCPShield, direct-backend, and login-plugin setups, see the
[forwarding and topology guide](https://connect.minekube.com/guide/topologies) and
[compatibility matrix](https://connect.minekube.com/guide/compatibility).

## Features

- [x] ProtoBuf typed
- [x] Streaming transport protocols
  - [x] WebSocket support
    - equally or more efficient than gRPC
    - better web proxy support: cloudflared, nginx, ...
  - [ ] gRPC support (improved developer experience)
    - No immediate support planned, [see](internal/grpc)
- [x] Minekube Connect plugin support for:
  - [x] [Gate](https://github.com/minekube/gate)
  - [x] [Spigot/PaperMC](https://github.com/minekube/connect-java)
  - [x] [Velocity](https://github.com/minekube/connect-java)
  - [x] [BungeeCord](https://github.com/minekube/connect-java)
  - [ ] Sponge
  - [ ] Minestom
- [x] Client side service tooling in Go
- [x] Server side service tooling in Go
- [x] Client- & service-side tests implementation in Go
- [x] Awesome [documentation website](https://connect.minekube.com/)
