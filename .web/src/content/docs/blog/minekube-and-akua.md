---
title: 'Minekube and Akua: back to the roots'
description: 'How Gate and Minekube Connect led to Akua, and how far one package can take your Minecraft game, from a single Paper server to game-server fleets.'
category: Product
date: 2026-12-04
imageUrl: '/blog/minekube-and-akua/preview.jpeg'
imageAlt: 'The Minekube and Akua logos, joined by a dotted line.'
imageWidth: 1600
imageHeight: 840
author:
  name: Robin Brämer
  role: Founder
  href: 'https://github.com/robinbraemer'
  imageUrl: 'https://github.com/robinbraemer.png'
---

<!-- games: on -->
In January 2024 we wrote one line for an idea called Minekube Games: "You create the game experience, we bring the players and infrastructure." Today both halves of that line exist, and you can use them together.
<!-- games: off -->
In January 2024 we wrote one line for an idea: "You create the game experience, we bring the players and infrastructure." Today both halves of that line exist, and you can use them together.
<!-- games: end -->

<!-- more -->

:::agent-prompt[Give this to your coding agent]
Starts a Paper server with the Minekube Connect plugin on a free Akua trial server, then tells you the address players join.

```text
Read https://docs.akua.dev/agent-setup/prompt, install the Akua CLI and sign me in with `akua auth login`.
Then open https://akua.dev/i/7Pik6vHz?ref=minekube in my browser and walk me through it: sign in, start a free trial server under "An Akua server", accept the Minecraft EULA in Settings and click "Install app".
When the app is running, find the Install with `akua installs list`, take its url from `akua installs get`, fetch <url>/address.txt and tell me the server address.
Ask me before you change anything else.
```
:::

The infrastructure half grew into Akua, and the players half is Minekube Connect. I started Minekube and co-founded Akua, and this is how one led to the other.

<ol class="mk-timeline not-content" role="list" aria-label="From Gate to Akua, and back to Minecraft">
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2020-08">August 2020</time><strong>Gate</strong><span class="t-note">Minekube’s open-source Minecraft proxy.</span></div></li>
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2022">2022</time><strong>Minekube Connect</strong><span class="t-note">Any Minecraft server online through Minekube’s edge, and the Browser Hub for players.</span></div></li>
<!-- games: on -->
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2024-01-18">January 2024</time><strong>The Minekube Games idea</strong><span class="t-note">“You create the game experience, we bring the players and infrastructure.”</span></div></li>
<!-- games: off -->
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2024-01-18">January 2024</time><strong>The idea for games</strong><span class="t-note">“You create the game experience, we bring the players and infrastructure.”</span></div></li>
<!-- games: end -->
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2024-06">June 2024</time><strong>CNAP</strong><span class="t-note">cnap.tech called it a “Cloud Native Apps Platform”.</span></div></li>
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2025-07">July 2025</time><strong>CNAP, for any software</strong><span class="t-note">cnap.tech led with “Sell and Host Software Products with Ease”.</span></div></li>
<li><span class="t-dot" aria-hidden="true"></span><div><time datetime="2026-11">November 2026</time><strong>Akua, live in alpha</strong><span class="t-note">Package once, send one link, and everyone who opens it gets their own install.</span></div></li>
<li class="t-now"><span class="t-dot" aria-hidden="true"></span><div><time datetime="2026-12">December 2026</time><strong>Back to Minecraft</strong><span class="t-note">This post, and the new Minekube website.</span></div></li>
</ol>

## Where it started

Minekube's open-source Minecraft proxy, [Gate](https://github.com/minekube/gate), goes back to August 2020. Minekube Connect followed in 2022 and put any Minecraft server online through Minekube's edge, with no open port and no IP address to share.

Connect also gave players a place to find servers. In the Connect Browser Hub, which they open in-game with `/browser` or by joining `minekube.net`, players discover servers on the network and join them.

<!-- games: on -->
## The idea behind Minekube Games

By the start of 2024, Connect carried players to any server that ran its plugin or Gate. Minekube Games was meant to be the next step on top of it, for the people who make games.
<!-- games: off -->
## <a id="the-idea-behind-minekube-games"></a>The idea for games

By the start of 2024, Connect carried players to any server that ran its plugin or Gate. The idea was the next step on top of it, for the people who make games.
<!-- games: end -->

You build a Minecraft game, such as a minigame, a server with your plugins or a whole network. Minekube would run it for you, and Minekube Connect would bring the players to it.

Connect already covered the players. The other half was the infrastructure, which meant packaging a game once and getting a running copy of it onto a server for anyone who wants to run it.

## The foundation outgrew the game

To build that half, we started a project of its own in 2024, called CNAP. By June 2024, cnap.tech called it a "Cloud Native Apps Platform", and the more we built, the clearer it got that nothing in it was specific to Minecraft.

A game server is software, and so is a Discord bot or a web app. By July 2025, cnap.tech was built for any software product. Today it is Akua, live in alpha since November 2026, and cnap.tech redirects to [akua.dev](https://akua.dev/?ref=minekube).

## One link for any software

You package your software once, as an Akua Package, and your coding agent can do that with you. Then you create a link and send it.

Whoever opens the link signs in and picks where their copy runs, on their own Linux server joined with one command or on a free Akua trial server. They fill in the settings, click **Install app**, and get their own install.

<div class="mk-arch-wrap not-content">
<div class="mk-arch" role="img" aria-label="You publish your package once and create one link. Every server owner who opens it gets their own install, on their own Linux server or on a free Akua trial server.">
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="package"></svg><strong>Your package</strong><small>Akua Package</small></div>
<div class="a-link"><span>publish · create link</span></div>
<div class="a-node a-edge"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="link"></svg><strong>One link</strong><small>akua.dev/i/…</small></div>
<div class="a-link"><span>sign in · Install app</span></div>
<div class="a-zone"><p class="a-zone-label">Every server owner · their own install</p><div class="a-stack"><div class="a-col a-left"><div class="a-node sm"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="server"></svg><strong>Own Linux server</strong><small>owner 1</small></div><div class="a-node sm"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="server"></svg><strong>Free Akua trial server</strong><small>owner 2</small></div><div class="a-node sm"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="server"></svg><strong>Own Linux server</strong><small>owner 3</small></div></div></div></div>
</div>
</div>

Each install stays with its owner. You cannot sign in to their Workspace or change their copy, and when you publish a new version, they update when they choose.

The [Akua launch post](https://akua.dev/blog/introducing-akua?ref=minekube) follows one install from a fresh server to a live app in under twelve minutes, and shows how each step works.

## Both halves, together

<!-- games: on -->
Akua exists because of Minekube Games, and now it comes back to its roots, Minecraft and this community.
<!-- games: off -->
Akua exists because of that idea, and now it comes back to its roots, Minecraft and this community.
<!-- games: end -->

For the infrastructure, you package your server, your plugin setup or your network once, and every server owner who opens your link runs their own copy.

For the players, add the Minekube Connect plugin to your package. Each install gets its own `<endpoint>.play.minekube.net` address with no open port, and players can also find servers in the Connect Browser Hub. In our test run, a fresh Paper install answered at its own address less than three minutes after it was created.

<div class="mk-arch-wrap not-content">
<div class="mk-arch" role="img" aria-label="Players find servers in the Connect Browser Hub or join the install’s play.minekube.net address, and Connect tunnels them to the server owner’s install: a Paper server from your package with the Connect plugin, with no open ports.">
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="users"></svg><strong>Players</strong></div>
<div class="a-link"><span>browse · join</span></div>
<div class="a-node a-edge"><img src="/images/logos/minekube-96.webp" alt="" width="28" height="28"><strong>Connect edge</strong><small>&lt;endpoint&gt;.play.minekube.net</small><em class="a-chip">Browser Hub</em></div>
<div class="a-link a-tunnel"><span>tunnel</span></div>
<div class="a-zone"><p class="a-zone-label">A server owner’s install · no open ports</p><div class="a-stack"><div class="a-node"><img src="/images/logos/paper-96.webp" alt="" width="28" height="28"><strong>Paper</strong><small>from your package</small><em class="a-chip">Connect plugin</em></div></div></div>
</div>
</div>

## Your package decides how far it goes

Every install runs on Kubernetes, so your package decides how big your game gets. It can be one Paper server, or a whole network with a proxy such as Gate in front of its servers.

A package can also bring its own operators and custom resources. That is how [Agones](https://agones.dev/site/) is built, an open-source platform for hosting and scaling dedicated game servers, with fleets and autoscaling.

<div class="mk-arch-wrap not-content">
<div class="mk-arch" role="img" aria-label="Your package decides how far your game goes: one Paper server, a network with a proxy and its servers, or fleets of game servers run by an operator such as Agones.">
<div class="a-node"><img src="/images/logos/paper-96.webp" alt="" width="28" height="28"><strong>One Paper server</strong><small>a single game</small></div>
<div class="a-link"><span>grow</span></div>
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="network"></svg><strong>A network</strong><small>a proxy and its servers</small></div>
<div class="a-link"><span>grow</span></div>
<div class="a-node a-edge"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="layers"></svg><strong>Game-server fleets</strong><small>an operator such as Agones</small></div>
</div>
</div>

## A new website for Minekube

You are reading this on the new Minekube website. The docs, the blog, the changelog, the plans and the team now live in one place, with search across the site.

## Try it

Tell us what you would package first, and what you think of Akua, in the [Akua Discord](https://akua.dev/discord?ref=minekube). Three ways to start:

- **Build your network.** [Run your Minecraft network](/cloud/clusters/network) on a Kubernetes cluster hosted by Akua, with cluster-admin kubectl for your coding agent.
- **Package your own.** The [Akua Quickstart](https://docs.akua.dev/quickstart) starts with one prompt for your coding agent, or with the `akua` CLI, and gets you to your first link.
- **Try our Paper server.** We packaged a Paper server with the Minekube Connect plugin. [Open the link](https://akua.dev/i/7Pik6vHz?ref=minekube), start a free trial server, accept the Minecraft EULA and install. Players join at the `<endpoint>.play.minekube.net` address your install's page shows (your agent can read it from `<install url>/address.txt`).

:::agent-prompt[Package your own software]
The Akua Quickstart prompt. Your agent sets Akua up with you and asks before it changes anything.

```text
Akua lets me build my software once and install it for every customer, each with their own install, on a server Akua runs or one they own.
Read https://docs.akua.dev/agent-setup/prompt, install the Akua CLI and sign me in with `akua auth login`.
Then work out with me what I want to set up, and ask me before you change anything.
```
:::

*Free trial server: one per person, 2 vCPU and 4 GiB of memory, card verified but not charged. It pauses after 7 days; its data is deleted 90 days later.*

---

*Thanks to [DarkZmaj](https://github.com/darkzmaj), who laid the foundation for the new site at the start of the rebuild.*
