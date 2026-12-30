---
title: "Join from the Friends tab"
description: "Let Bedrock players join your server from the Friends tab, also on Xbox, PlayStation and Switch, with MCXboxBroadcast next to Geyserite."
---

[MCXboxBroadcast](https://github.com/MCXboxBroadcast/Broadcaster) signs in to an Xbox account and shows your server as a game that account is playing. Whoever is friends with the account sees the server in the Friends tab and joins with one press, without typing an address. That helps most on consoles, which have no field for one.

It is a free program by its own community, not by Minekube. It runs next to Geyserite, and Geyserite needs no setting for it.

## Set it up

You need Java 17 or newer, and an Xbox account of its own for the server.

:::caution
Don't use your own account. The program acts like a game in some ways, and its authors can't rule out that Microsoft bans the account.
:::

1. Download `MCXboxBroadcastStandalone.jar` from its [releases](https://github.com/MCXboxBroadcast/Broadcaster/releases/latest). The file with `Extension` in its name is for Geyser in Java and doesn't run in Geyserite.
2. Start it in a folder of its own:

   ```bash
   java -jar MCXboxBroadcastStandalone.jar
   ```

3. Open the link that it shows, type in the code, and sign in with the account for the server.
4. Add the account as a friend in Minecraft or in the Xbox app. It accepts requests by itself.

If both run on the same machine and Geyserite uses its default port, that is all. Otherwise set the address where the program finds Geyserite in its `config.yml`, and restart it:

```yaml
session:
  remote-address: "192.168.1.20"
  remote-port: "19132"
```

The name, the text and the number of players come from Geyserite.

## If players see the server but can't join

The program only passes on the first step. After that, the game connects to Geyserite directly, as it does without the Friends tab. So the [port for UDP has to be open](/geyserite/network), and in Docker the [public address has to be set](/geyserite/network#the-address-that-players-use).

For questions about the program itself, ask its [community](https://discord.gg/Tp3tA2kdCN).
