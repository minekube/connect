---
title: "Run Geyserite on its own"
description: "Start Geyserite as one program on Linux, Alpine, Windows or macOS, next to any Java server or on another machine."
---

Geyserite is one file and needs no Java. It works with every Java server and proxy, on the same machine or on another one. For Paper, Velocity and Fabric, the [plugin](/geyserite/plugin) does all of this for you, and [Gate](https://gate.minekube.com/guide/bedrock) has it built in.

## Start it

Give it a folder of its own:

:::code-group

```bash title="Linux"
mkdir geyserite && cd geyserite
curl -fLo geyserite https://github.com/minekube/geyserite/releases/latest/download/geyserite-linux-amd64
chmod +x geyserite
./geyserite
```

```bash title="Alpine"
mkdir geyserite && cd geyserite
curl -fLo geyserite https://github.com/minekube/geyserite/releases/latest/download/geyserite-linux-amd64-musl
chmod +x geyserite
./geyserite
```

```bash title="macOS"
mkdir geyserite && cd geyserite
curl -fLo geyserite https://github.com/minekube/geyserite/releases/latest/download/geyserite-darwin-arm64
chmod +x geyserite
./geyserite
```

```powershell title="Windows"
mkdir geyserite; cd geyserite
curl.exe -fLo geyserite.exe https://github.com/minekube/geyserite/releases/latest/download/geyserite-windows-amd64.exe
.\geyserite.exe
```

:::

On ARM machines, take `geyserite-linux-arm64` or `geyserite-linux-arm64-musl`. All files are on the [downloads page](/geyserite/downloads#programs).

:::note[Does it not start on Linux?]
The file for Linux needs Debian 12, Ubuntu 24.04 or something as new (glibc 2.36). On an older system, take the file for Alpine. It runs on every Linux.
:::

## Connect it to your server

1. The first start writes a `config.yml`. Set the address of your Java server in it:

   ```yaml
   java:
     address: 127.0.0.1
     port: 25565
   ```

2. Type `geyser stop`, or press Ctrl+C, and start Geyserite again.
3. Open port 19132 for **TCP and UDP**, and add the server in Bedrock by its address.

With an online-mode server, players log in with their Java account. To let everybody in without one, [set up Floodgate](/geyserite/accounts).

## The folder

Everything is in the folder in which you start Geyserite: the config, logs, resource packs in `packs`, mapping files in `custom_mappings`, and the key that players trust in `nethernet`. **Keep the folder when you move the server.**

## Keep it running on Linux

A service of systemd starts Geyserite with the machine, and again if it crashes. Put this into `/etc/systemd/system/geyserite.service`, with your folder and user:

```ini
[Unit]
Description=Geyserite
After=network-online.target
Wants=network-online.target

[Service]
User=minecraft
WorkingDirectory=/opt/geyserite
ExecStart=/opt/geyserite/geyserite --nogui
Restart=on-failure
RestartSec=5

[Install]
WantedBy=multi-user.target
```

Then type `sudo systemctl enable --now geyserite`. `journalctl -u geyserite -f` shows the log.

## Windows

Geyserite runs on Windows 10, Windows Server 2016 and newer, with 64 bits. A double click opens a window with the console. Ctrl+C and closing the window stop it, and players are told.

**Firewall.** At the first start Windows asks whether Geyserite may use the network. On a server where nobody sees the question, allow it as an administrator:

```powershell
New-NetFirewallRule -DisplayName Geyserite -Direction Inbound -Action Allow -Program C:\geyserite\geyserite.exe
```

**As a service.** Use [WinSW](https://github.com/winsw/winsw) or [NSSM](https://nssm.cc), as `sc.exe create` alone can't start a normal program. Set the folder of Geyserite as the working directory, and wait at least 15 seconds for it to stop.

## Update it

When there is a newer version, the console says so shortly after the start, with a link to the download. That is from version 0.5.0 on. To turn it off, set `notify-on-new-bedrock-update: false`.

Stop Geyserite, replace the file with that of the [latest release](/geyserite/downloads#programs), and start it again. Your config is updated by itself.
