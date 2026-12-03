---
title: "Minekube Games: publish your Minecraft games"
description: "Package your Minecraft game once with Akua and send one link: every server owner runs their own copy, and Minekube Connect brings the players with no open port."
---

> You create the game experience, we bring the players and infrastructure.

That is the idea behind Minekube Games, and today it works with two products together:
[Akua](https://akua.dev/?ref=minekube) runs your game for everyone who wants a copy, and Minekube Connect brings
the players to every copy.

## How it fits together <a id="games"></a>

- **Infrastructure, with Akua.** You package your server, your plugin setup or your whole network once and send one
  link. Every server owner who opens it gets their own install.
- **Players, with Minekube Connect.** With the Connect plugin in the server, every install is reachable at its own
  `<endpoint>.play.minekube.net` address with no open port, and players find it in the
  [Browser Hub](/guide/advertising#browser-hub).

<div class="mk-arch-wrap stack not-content">
<div class="mk-arch" role="img" aria-label="You publish your package once and create one link. Every server owner who opens it gets their own install, and Minekube Connect brings players to each install with no open port.">
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg><strong>Your game</strong><small>packaged once with Akua</small></div>
<div class="a-link"><span>one link</span></div>
<div class="a-zone"><p class="a-zone-label">Every server owner · their own install</p><div class="a-stack"><div class="a-node"><img src="/images/logos/paper-96.webp" alt="" width="28" height="28"><strong>Your server</strong><small>on their server</small><em class="a-chip">Connect plugin</em></div></div></div>
<div class="a-link a-tunnel"><span>tunnel</span></div>
<div class="a-node a-edge"><img src="/images/logos/minekube-96.webp" alt="" width="28" height="28"><strong>Connect edge</strong><small>&lt;endpoint&gt;.play.minekube.net</small><em class="a-chip">Browser Hub</em></div>
<div class="a-link"><span>browse · join</span></div>
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg><strong>Players</strong></div>
</div>
</div>

## Package your game once

An Akua Package describes everything your game needs to run: the server, its plugins, and the settings
an owner may change. You can write it yourself or let your coding agent build it with you, and an existing Helm chart
works too. See [Packages](https://docs.akua.dev/packages) in the Akua docs.

Then you publish it and create a link. Whoever opens the link signs in, picks where their copy runs, on their own
Linux server joined with one command or on a free Akua trial server, fills in the settings and clicks
**Install app**. See [Share your app with a customer](https://docs.akua.dev/guides/share-with-a-customer).

Each install stays with its owner. You cannot sign in to their Workspace or change their copy, and when you publish a
new version, they update when they choose.

## Bring the players with Connect

Add the [Connect plugin](/guide/connectors/plugin) to the server in your package, the same jar you would drop into
any `plugins` folder ([Downloads](/guide/downloads)). When an install starts, the plugin connects it to the
[Connect Network](/guide/#the-connect-network):

- Players join it at its `<endpoint>.play.minekube.net` address. The server needs no open port and never shows its
  IP address ([how tunnels work](/guide/tunnels)).
- Players discover it in the Connect Browser Hub, which they open in-game with `/browser` or by joining
  `minekube.net` ([advertise your server](/guide/advertising)).
- An owner can put the install on their own domain ([use a custom domain](/guide/domains)).

## Choose how far your game goes

Every install runs on Kubernetes, so your package decides how big your game gets:

- **One Paper server** for a single game or a minigame.
- **A network** with a proxy such as [Gate](/guide/connectors/gate) in front of its servers
  ([forwarding and topologies](/guide/topologies)).
- **Your own operators and custom resources.** That is how [Agones](https://agones.dev/site/) is built, an
  open-source platform for hosting and scaling dedicated game servers with fleets and autoscaling.

## Get started

1. **Set up Akua.** The [Akua Quickstart](https://docs.akua.dev/quickstart) starts with one prompt for your coding
   agent, or with the `akua` CLI.
2. **Package your server with the Connect plugin.** Start from your server and add the plugin jar from
   [Downloads](/guide/downloads).
3. **Publish and share one link.** Follow [Deploy an app](https://docs.akua.dev/guides/deploy-an-app) and
   [Share your app with a customer](https://docs.akua.dev/guides/share-with-a-customer).
4. **Let the players in.** Each install is online at its `<endpoint>.play.minekube.net` address and in the
   Browser Hub. See [Join your server](/guide/joining) for what players need.

Tell us what you would package first in the [Akua Discord](https://akua.dev/discord?ref=minekube) or the
[Minekube Discord](https://minekube.com/discord).
