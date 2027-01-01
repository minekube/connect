---
title: "Configuration"
description: "All options of Vivianite: the command line for one server, and the JSON file for several servers with fixed versions, ports and deadlines."
---

For one server, the command line is enough. A file is for more than one, and for the deadlines. [Gate](/vivianite/gate) writes it by itself.

## Options

| Option | What it does |
| --- | --- |
| `--server <address>` | Your Minecraft server, such as `127.0.0.1:25565` |
| `--listen <address>` | Where the proxy connects. `127.0.0.1:25566` if you don't say it |
| `--server-version <version>` | The version of the server, such as `1.21.4`. Without it, Vivianite asks the server |
| `--config <file>` | Takes everything from a file. It stands alone, without the options above |
| `--version` | Shows the version of Vivianite |
| `--versions` | The same with the newest Minecraft version it knows, as JSON for other programs |
| `--help` | Shows the options |

## More than one server

Each server gets a port of its own. Your proxy then has one address for each of them:

```json title="vivianite.json"
{
  "backends": [
    { "name": "lobby", "address": "127.0.0.1:25565", "bind": "127.0.0.1:4001" },
    { "name": "pvp", "address": "10.0.0.5:25565", "bind": "127.0.0.1:4002", "version": "1.8.9" }
  ]
}
```

```bash
vivianite --config vivianite.json
```

| For each server | Default | What it does |
| --- | --- | --- |
| `name` | needed | Stands in the log. Two servers can't have the same one |
| `address` | needed | Where the server is. Without a port it is 25565. IPv6 is written as `[::1]:25565` |
| `bind` | that of the file | Where the proxy connects for this server |
| `version` | `auto` | Its version, or `auto` to ask the server |
| `detect` | `false` | `true` asks the server, even if there is a `version` |
| `forwarding` | empty | `none`, `legacy` or `velocity`. It changes nothing, as Vivianite passes on all of them. It is there for files of vialite |

| For all | What it does |
| --- | --- |
| `bind` | For servers without one. `127.0.0.1:0` if you don't say it. Port 0 takes any that is free, and the log says which |
| `handshake_deadline_ms` | How long a client may take for its first packet. 10000 if you don't say it, and `0` is forever |
| `dial_deadline_ms` | How long the way to the server may take. 25000 if you don't say it, and `0` is forever |
| `record` | A folder in which each connection is written down, to find mistakes. Off if you don't say it |

After a change, restart Vivianite.

:::caution[`record` is only for finding mistakes]
Everything that players write and do is in these files. Only turn it on for a test, and delete them afterwards.
:::

## When to set the version

If Vivianite asks, it remembers the answer for 30 seconds. That works for most servers, and when one comes back with another version after an update. Set the version if the server doesn't answer to the server list (`enable-status=false`), or if it says another version than it has.

## The translation has no options

ViaVersion has many settings. Vivianite uses those of ViaProxy, as vialite did, and they can't be changed.
