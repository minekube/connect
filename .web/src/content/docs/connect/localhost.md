---
title: "Host from your own PC"
description: "Host a Minecraft server on your own PC and let friends join it publicly through Minekube Connect, without port forwarding or exposing your IP."
---

Host a Minecraft server on your own PC and let friends anywhere join it, without port forwarding.

## Use cases

Running a localhost Minecraft server is awesome because it's free and quickly set up.

- **Local Development** - Run your Minecraft server locally on your PC and test with friends.
- **Local Multiplayer** - Play with friends beyond your local network without port forwarding.
- **Local Hosting** - Host a Minecraft server on your local PC and make it publicly joinable.
- **Local Testing** - Test your Minecraft server with players from all over the world.

## <a id="why-connect-for-public-localhost-servers"></a>Why Connect for a localhost server?

- You want to host a free Minecraft server without paying a provider.
- You don't want to mess with your router settings and configure port forwarding.
- Or, might not even have the admin password to your router.
- You want to let players join from anywhere through the Internet.

## <a id="how-does-it-work"></a>How it works

Without help, only players on your local network can join a server running on your PC.
Connect makes it publicly joinable: as soon as the server starts, the Connect plugin opens an outbound tunnel to the
Connect Network, and players anywhere join through it. Your router stays as it is.

<div class="mk-arch-wrap not-content">
<div class="mk-arch" role="img" aria-label="Friends anywhere join the Connect edge, which tunnels them to the Minecraft server on your PC; your router needs no port forwarding.">
<div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="users"></svg><strong>Friends</strong><small>anywhere online</small></div>
<div class="a-link"><span>join</span></div>
<div class="a-node a-edge"><img src="/images/logos/minekube-96.webp" alt="" width="28" height="28"><strong>Connect edge</strong><small>name.play.minekube.net</small></div>
<div class="a-link a-tunnel"><span>tunnel</span></div>
<div class="a-zone"><p class="a-zone-label">Your PC · behind your router, no port forwarding</p><div class="a-stack"><div class="a-node"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" data-icon="monitor"></svg><strong>Your server</strong><small>localhost:25565</small><em class="a-chip">Connect plugin</em></div></div></div>
</div>
</div>

[How tunnels work](/connect/tunnels) explains the connection in detail.

## <a id="getting-started"></a>Get started

Check out the [Quick Start guide](/connect/quick-start) to learn how to get started with Connect.
