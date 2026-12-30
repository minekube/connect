---
title: "Ports and addresses"
description: "Which ports Geyserite needs, how Bedrock players find your server over NetherNet and RakNet, and what to set behind a router, in Docker or behind a proxy."
---

Most servers need only one thing: an open port. The rest of this page is for servers in Docker, behind a router or behind a proxy.

## Open port 19132 for TCP and UDP

Bedrock 26.60 and newer connects in two steps over NetherNet, which is the default:

| Step | Port | What happens |
| --- | --- | --- |
| Signaling | TCP 19132 | The game asks your server how to reach it |
| The connection | UDP 19132 | Everything in the game |

If only UDP is open, as it was enough in the past, players **can't connect**. Open both in the firewall of the machine, in the panel of your host, and as a port forwarding in your router if the server is at home. Another port works too: set `bedrock.port`, and give players that one.

## The address that players use

After signaling, the game connects to the addresses that Geyserite tells it. Geyserite finds them by itself on a normal server, and behind a router it asks public STUN servers for the public address.

If players reach your server at an address that the machine doesn't have and can't find out, list it. That is always the case in **Docker**:

```yaml
bedrock:
  signaling:
    advertise-addresses: ["203.0.113.7"]
```

The list replaces what Geyserite finds by itself. If somebody also plays from the same home network, add the local address: `["203.0.113.7", "192.168.1.5"]`.

A name such as `play.example.com` works too, and `203.0.113.7:19133` if the UDP port outside is another one.

## Older clients

Bedrock clients older than 26.60 speak RakNet. Accept both kinds, and NetherNet gets a UDP port of its own:

```yaml
bedrock:
  port: 19132
  webrtc-port: 19133
  transport: both
```

Then open TCP 19132, UDP 19132 and UDP 19133.

## On the port of the Java server

Signaling uses TCP, and so does Java Edition. So Geyserite can't share the port 25565 with a Java server on the same address in its default mode. Keep 19132, which Bedrock fills in by itself. If your host gives you only one port, the plugin has [a setting for that](/geyserite/plugin#if-your-host-gives-you-only-one-port).

## Behind a proxy

| In front of Geyserite | Set under `advanced.bedrock` |
| --- | --- |
| A proxy that sends the PROXY protocol | `haproxy-protocol-whitelisted-ips` |
| A web server or CDN for signaling | `signaling-trusted-proxies` |
| A UDP relay that sends the PROXY protocol | `webrtc-proxy-protocol-relays`, and the relays in `advertise-addresses` |

Without the right entry, all players seem to come from one address, and only 10 of them can connect at once.

## The real address of players on your server

With [Floodgate](/geyserite/accounts), your server sees the real address of each Bedrock player. Without it, all of them have the address of Geyserite.

## The question about trust

At the first join, Bedrock asks players whether they trust the server. The key behind that is in `nethernet/identity.pem`. Keep that file when you move the server, or players are asked again. With a TLS certificate under `signaling.builtin.https`, there is no question.
