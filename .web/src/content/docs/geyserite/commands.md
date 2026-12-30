---
title: "Commands"
description: "The commands of Geyserite in the console of the program and with the plugin."
---

In the console of the program, commands start with `geyser`. With the plugin, they start with `/geyserite`, in the console of the server and in the game.

| Command | What it does |
| --- | --- |
| `geyser help` | Shows all commands |
| `geyser list` | Shows the Bedrock players who are online |
| `geyser version` | Shows the version, and which Java and Bedrock versions it supports |
| `geyser connectiontest <address>` | Asks a service of GeyserMC to ping your server. It doesn't test the [UDP connection](/geyserite/network) |
| `geyser reload` | Reads the config again. Bedrock players have to join again |
| `geyser dump offline` | Writes what is needed to find a problem into `dump.json`. Read it before you share it. Without `offline`, it is uploaded to dump.geysermc.org at once |
| `geyser nethernet` | Shows how signaling and NetherNet are doing |
| `geyser profile stats` | Shows memory, processor time and what waits for players |
| `geyser stop` | Tells the players, and stops |

The plugin has four of its own: `/geyserite status`, `restart`, `stop` and `start`. [Who may use them](/geyserite/plugin#the-command)

## For players

Bedrock players can use these in the game, as with Geyser:

| Command | What it does |
| --- | --- |
| `/geyser settings` | Opens the settings, such as whether coordinates are shown |
| `/geyser statistics` | Shows their statistics |
| `/geyser advancements` | Shows their advancements |
| `/geyser offhand` | Puts the item in their hand into the other hand |
| `/geyser tooltips` | Shows more about items, as F3 and H do in Java |
| `/geyser ping` | Shows their ping |
| `/geyser menu` | Opens a menu with most of this and more, if you [turned it on](/geyserite/extras#menu) |
