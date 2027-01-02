---
title: "Run Vivianite on its own"
description: "Put Vivianite between Velocity, BungeeCord or another proxy and a Minecraft server of another version: the command, the forwarding, the firewall and a systemd service."
---

Vivianite is one file and needs no Java. It stands between a proxy that logs players in and a server of another version. In [Gate](/vivianite/gate) it is built in, so you don't need this page for it.

## Start it

Run it on the machine of your proxy, with the address of your server:

:::code-group

```bash title="Linux"
curl -fLo vivianite https://github.com/minekube/vivianite/releases/latest/download/vivianite-linux-amd64-musl
chmod +x vivianite
./vivianite --listen 127.0.0.1:25566 --server 127.0.0.1:25565
```

```bash title="macOS"
curl -fLo vivianite https://github.com/minekube/vivianite/releases/latest/download/vivianite-darwin-arm64
chmod +x vivianite
./vivianite --listen 127.0.0.1:25566 --server 127.0.0.1:25565
```

```powershell title="Windows"
curl.exe -fLo vivianite.exe https://github.com/minekube/vivianite/releases/latest/download/vivianite-windows-amd64.exe
.\vivianite.exe --listen 127.0.0.1:25566 --server 127.0.0.1:25565
```

:::

This program runs on every Linux, also on Alpine and on old ones. On ARM machines, take `vivianite-linux-arm64-musl`. There is none for Macs with an Intel processor, use [Docker](/vivianite/containers) there. All files are on the [downloads page](/vivianite/downloads#programs).

It is ready as soon as this line is there:

```text
INFO backend "server": 127.0.0.1:25566
```

Vivianite asks the server for its version by itself. If ViaVersion is installed there, it answers that it knows the version of the player, and translates as before. Remove it, and ViaBackwards and ViaRewind with it, to let Vivianite do the work. For more than one server, use [a file](/vivianite/configuration#more-than-one-server).

## Send your proxy through it

Give the proxy the address of Vivianite in place of that of the server:

:::code-group

```toml title="Velocity (velocity.toml)"
[servers]
lobby = "127.0.0.1:25566"
```

```yaml title="BungeeCord (config.yml)"
servers:
  lobby:
    address: 127.0.0.1:25566
```

:::

The proxy itself has to know the version of a player too, or it sends them away before Vivianite sees them. So keep it up to date.

## The server has to trust your proxy

**Vivianite doesn't log players in with Mojang.** Your proxy does that, and then tells the server who they are. Set this up between the proxy and the server as if Vivianite weren't there:

- `online-mode=false` in the `server.properties` of the server.
- The forwarding of your proxy. Vivianite passes on what the proxy says, so the secret only stands in the proxy and on the server, as always.

| Your server is | Forwarding in Velocity |
| --- | --- |
| 1.13 or newer, and so are all players | `modern` |
| Older, or some players are | `legacy`, or `bungeeguard` |

:::caution[A server in online mode can't be behind Vivianite]
It encrypts the connection with the account of the player, and only the game of the player has that. Somebody of another version is sent away with a message that says so.
:::

## Keep the door closed

Whoever can reach the port of Vivianite reaches your server without the login of the proxy. That is the same as with the port of the server itself:

- Listen on `127.0.0.1` if the proxy is on the same machine.
- On another machine, allow only the proxy in the firewall.

The way from the proxy to Vivianite isn't compressed, so the best place for it is on the machine of the proxy.

## Keep it running on Linux

Put this into `/etc/systemd/system/vivianite.service`, with your addresses:

```ini
[Unit]
Description=Vivianite
After=network-online.target
Wants=network-online.target

[Service]
DynamicUser=yes
ExecStart=/usr/local/bin/vivianite --listen 127.0.0.1:25566 --server 127.0.0.1:25565
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Then type `sudo systemctl enable --now vivianite`. `journalctl -u vivianite -f` shows the log.

## Update it

Stop it, replace the file with that of the [latest release](/vivianite/downloads#programs), and start it again. `vivianite --version` shows what you have.
