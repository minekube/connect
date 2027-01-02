---
title: "Quick Start"
description: "Get started with Gate Minecraft proxy in minutes. Step-by-step installation, configuration, and setup guide for BungeeCord/Velocity replacement with Bedrock support."
head:
  - tag: title
    content: "Gate Minecraft Proxy Quick Start Guide"
---

_This page quickly explains how to run Gate as a Minecraft proxy for your servers.
If you want to extend Gate with custom functionality, see the [Developers](/gate/developers/) section._

## Installation Methods

<!--@include: ./includes/_methods.md-->

## Running Gate

After installing the binary, you can run the Gate Minecraft proxy using the `gate` command.

```sh
$ gate
INFO	gate/root.go:173	logging verbosity	{"verbosity": 0}
INFO	gate/root.go:180	using config file	{"config": ""}
INFO	gate/root.go:182	no config file found, using built-in defaults	{"hint": "run `gate config --write` to generate one, or start Gate with --init-config"}
INFO	config	gate/gate.go:205	config validation warn	{"warn": "java: No backend servers configured."}
INFO	java	proxy/proxy.go:299	Using favicon from data uri	{"length": 3086}
INFO	java	proxy/proxy.go:472	listening for connections	{"addr": "0.0.0.0:25565"}
```

Gate runs on its built-in defaults until you give it a config file. Without one it logs the hint above and writes nothing - see [Configuration](/gate/config/) for `--init-config`, which generates a `config.yml` on start.

:::tip[Key Features]

Gate supports:

- **[Lite mode](/gate/lite)** - Lightweight reverse proxy for simple setups
- **[Bedrock support](/gate/bedrock)** - Cross-play with mobile, console, and Windows players

:::

## Configuring Backend Servers

Gate connects to your Minecraft servers and forwards client connections to them.

You can generate a simple configuration file using:

```sh
gate config -t simple -w
```

Or have Gate write a minimal one on start, which is handy the first time you run a fresh install:

```sh
gate --init-config
```

That writes `config.yml` only when Gate found no config file, and leaves an existing one untouched. The file it writes states only defaults - edit it, or regenerate it with one of the templates above and add `--force` (`gate config -t simple -w --force`), because `--write` refuses to replace an existing file without it.

Then edit the `config.yml` file to configure your backend servers:

```yaml title="config.yml"
<!--@include: @gate/config-simple.yml-->
```

The `servers` section defines the addresses of your Minecraft servers.
and the `try` section defines the order in which players fallback to connect to.

There are many more options to configure, see [Configuration](/gate/config/) for more!

## Next Steps

<div class="mk-cards two not-content">
<a href="/gate/bedrock"><strong>Bedrock Support</strong><span>Enable cross-play with mobile and console players</span></a>
<a href="/gate/lite"><strong>Lite Mode</strong><span>Lightweight reverse proxy setup</span></a>
<a href="/gate/config/"><strong>Configuration Guide</strong><span>Learn about all configuration options</span></a>
<a href="/gate/developers/"><strong>Developer Guide</strong><span>Extend Gate with custom code</span></a>
</div>
