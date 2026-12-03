---
title: "Quick start"
description: Connect a Minecraft server and let authenticated Java and Bedrock players join through one public address.
# Page-only styles: the numbered rail for the fastest-path steps below.
head:
  - tag: style
    content: |
      .mk-qs-steps { --qs-dot: 1.875rem; --qs-gap: 2.75rem; counter-reset: qs; position: relative; margin-top: 2rem; padding-inline-start: var(--qs-gap); }
      .mk-qs-steps::before { content: ''; position: absolute; inset-block: 0.5rem 0.25rem; inset-inline-start: calc(var(--qs-dot) / 2 - 0.5px); width: 1px; background: linear-gradient(var(--sl-color-hairline-light) 85%, transparent); }
      .sl-markdown-content .mk-qs-steps h2 { counter-increment: qs; position: relative; margin-top: 2.75rem; font-size: var(--sl-text-h3); }
      .sl-markdown-content .mk-qs-steps > :first-child h2, .sl-markdown-content .mk-qs-steps > h2:first-child { margin-top: 0; }
      .mk-qs-steps h2::before { content: counter(qs); content: counter(qs) / ""; position: absolute; inset-inline-start: calc(-1 * var(--qs-gap)); top: 50%; translate: 0 -50%; display: grid; place-items: center; width: var(--qs-dot); height: var(--qs-dot); border-radius: 999px; font-family: var(--sl-font-mono); font-size: 0.875rem; font-weight: 600; color: var(--sl-color-white); background: var(--sl-color-black); box-shadow: inset 0 0 0 1px var(--sl-color-hairline-light); }
      .mk-qs-steps .sl-heading-wrapper:first-child h2::before, .mk-qs-steps > h2:first-child::before { color: #160a01; background: var(--mk-orange); box-shadow: none; }
      .mk-qs-steps .mk-dl-cards { margin-block: 1rem 0; }
      @media (max-width: 30rem) { .mk-qs-steps { --qs-dot: 1.5rem; --qs-gap: 2rem; } .mk-qs-steps h2::before { font-size: 0.8rem; } }
---

Install one plugin on your Paper, Spigot, Velocity or BungeeCord server, wherever it runs, and players join through a free public address.

<div class="mk-qs-steps">

## Download the Connect plugin <a id="step-1-choose-a-connector"></a>

Pick your platform: the plugin cards download the latest stable release, and Gate has Connect built in.

<div class="mk-dl-cards not-content">
<a class="mk-dl-card" href="https://github.com/minekube/connect-java/releases/download/latest/connect-spigot.jar" download><img src="/images/logos/paper-96.webp" alt="" width="32" height="32"><span class="t"><strong>Paper / Spigot</strong><small>connect-spigot.jar</small></span><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="mk-dl-card" href="https://github.com/minekube/connect-java/releases/download/latest/connect-velocity.jar" download><img src="/images/logos/velocity-96.webp" alt="" width="32" height="32"><span class="t"><strong>Velocity</strong><small>connect-velocity.jar</small></span><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="mk-dl-card" href="https://github.com/minekube/connect-java/releases/download/latest/connect-bungee.jar" download><img src="/images/logos/spigot-96.webp" alt="" width="32" height="32"><span class="t"><strong>BungeeCord</strong><small>connect-bungee.jar</small></span><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
<a class="mk-dl-card" href="https://gate.minekube.com/guide/connect" target="_blank" rel="noreferrer"><img src="/images/logos/minekube-96.webp" alt="" width="32" height="32"><span class="t"><strong>Gate</strong><small>Built in, no download</small></span><span class="i"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
</div>

The same jars are on [Modrinth](https://modrinth.com/plugin/minekube-connect) and [GitHub](https://github.com/minekube/connect-java/releases).

## Drop it into `plugins/` <a id="step-2-install-and-start-your-connector"></a><a id="step-2-launch-your-connector"></a>

Upload the jar to your server's `plugins` folder or fetch it with one command; on Gate, enable Connect in `config.yml` instead.

:::code-group

```sh wrap title="Paper / Spigot"
curl -L --create-dirs -o plugins/connect-spigot.jar \
  https://github.com/minekube/connect-java/releases/download/latest/connect-spigot.jar
```

```sh wrap title="Velocity"
curl -L --create-dirs -o plugins/connect-velocity.jar \
  https://github.com/minekube/connect-java/releases/download/latest/connect-velocity.jar
```

```sh wrap title="BungeeCord"
curl -L --create-dirs -o plugins/connect-bungee.jar \
  https://github.com/minekube/connect-java/releases/download/latest/connect-bungee.jar
```

```yaml title="Gate config.yml"
connect:
  enabled: true
  name: your-server-name
```

:::

## Start the server

On Minecraft 1.19 and newer, turn off secure profiles first, or players cannot join through Connect ([why this is required](/guide/downloads#disabling-enforce-secure-player-profiles-required)):

:::code-group

```properties title="Paper / Spigot"
# server.properties
enforce-secure-profile=false
```

```toml title="Velocity"
# velocity.toml
force-key-authentication = false
```

```yaml title="BungeeCord"
# config.yml
enforce_secure_profile: false
```

:::

Start the server, and the console prints your public address:

```shell wrap title="Server console" "live-beru.play.minekube.net"
[connect] Endpoint name: live-beru
[connect] Your public address: live-beru.play.minekube.net
```

## Join your server <a id="done"></a>

Add that address in Minecraft; Java and Bedrock players use the same one.

- **Java Edition:** `<endpoint>.play.minekube.net`, port `25565` (normally omitted)
- **Bedrock Edition:** `<endpoint>.play.minekube.net`, port `19132`

</div>

:::details[Choose your own address]

- Set the endpoint name in `plugins/connect/config.yml` (`endpoint: your-server-name`) or in Gate's `connect.name`.
- Without a name, Connect picks one from the [Random Name Service](https://randomname.minekube.net/), such as `live-beru`.
- The `CONNECT_ENDPOINT` environment variable takes precedence over the configuration file.
- On first start the Connector protects the endpoint with a token, which you can reset in the dashboard at any time.
- To use your own domain, see [Custom domains](/guide/domains).

:::

:::details[Who can join, including Bedrock players]

- Java and Bedrock players use the same endpoint address.
- The Connect edge translates Connect-routed Bedrock players, so you need no Geyser on a plugin server and no `bedrock: true` in Gate.
- Authenticated Java players can join.
- Microsoft/Xbox-authenticated Bedrock players can join with or without a linked Java account.
- Offline/cracked Java players require the endpoint owner to opt in.
- Bedrock players without valid Microsoft/Xbox authentication cannot join the managed Bedrock path.
- The complete address, port, identity, and configuration matrix is in [Join your server](/guide/joining#who-can-join).

:::

:::details[Running Gate, a proxy network or another setup?]

- [Connectors](/guide/connectors/#available-connectors) compares Gate and the Java plugin.
- The [Java plugin guide](/guide/connectors/plugin#example-setups) shows Velocity and Paper setups.
- The [Gate connector guide](/guide/connectors/gate) covers Gate and Gate Lite.

:::

## Manage it in the dashboard <Badge type="tip">Optional</Badge> <a id="start-from-the-connect-dashboard-optional"></a><a id="go-to-the-connect-dashboard-optional"></a>

Import your endpoint into the [Connect Dashboard](https://app.minekube.com) later to manage it, or start there with its own guided setup.

## Getting help

Post a support request in the **#support** forum of the [Minekube Community Discord](https://minekube.com/discord).

:::details[Authentication error from the Watch service?]

- Check that the token your Connector uses still matches the token stored for this endpoint in the Dashboard.
- Resetting the token in the Dashboard invalidates the previous token immediately, so place the new token and restart the Connector.
- The token belongs in the Connector's **token file**, never in the Connector config that holds the endpoint *name*.
- The [Gate connector](/guide/connectors/gate) reads `connect.json` next to its config, and the [Java plugin](/guide/connectors/plugin#endpoint-token) reads `token.json` in its data directory.
- Both accept the `CONNECT_TOKEN` environment variable, which takes precedence over the file.
- Copy the token byte-for-byte: a trailing space or newline is a different token.
- If the endpoint name belongs to an organization, the token must have been created for this endpoint name inside that organization; otherwise choose a different endpoint name.

:::
