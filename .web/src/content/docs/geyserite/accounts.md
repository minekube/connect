---
title: "Accounts and Floodgate"
description: "How Bedrock players log in: with Floodgate and no Java account, with their Java account, or on an offline server. With what it means for bans, whitelists and plugins."
---

`auth-type` says who Bedrock players are on your Java server:

| `auth-type` | Players need | Your server sees |
| --- | --- | --- |
| `floodgate` | Only their Xbox account | A name with a prefix, such as `.Steve`, and their real address |
| `online` | A Java account. They log in once in the browser | Their Java name and UUID, and the address of Geyserite |
| `offline` | Only their Xbox account | Their Bedrock name without a prefix, and the address of Geyserite. Only for a Java server in offline mode |

## Floodgate, for players without a Java account

[Floodgate](https://geysermc.org/wiki/floodgate/) is a plugin by GeyserMC for your Java server. Most servers want it.

**With the plugin of Geyserite:** [download Floodgate](https://geysermc.org/download?project=floodgate), put it into the same folder, and restart the server. Geyserite finds it, and there is nothing to set.

**With the program:**

1. Install Floodgate on your Java server, or on the proxy in front of it, and start that once.
2. Copy `key.pem` from the folder of Floodgate into the folder of Geyserite.
3. Set the type in `config.yml`, and restart Geyserite:

   ```yaml
   java:
     auth-type: floodgate
   ```

:::caution
Whoever has `key.pem` can join your server as anybody. Never send it to somebody, also not for support.
:::

## Without Floodgate

Players log in with a Java account, and all of them have the address of Geyserite, usually `127.0.0.1`. That has two effects:

- **Don't ban Bedrock players by address.** It would ban all of them.
- **Two players who join at once can be refused.** Velocity lets one player with the same address join every 3 seconds (`login-ratelimit`). Paper waits 4 seconds (`connection-throttle` in `bukkit.yml`), unless Geyserite connects from `127.0.0.1`, as the plugin usually does.

Floodgate solves both.

To keep the login of somebody, add their Bedrock name to `saved-user-logins`. The file with the tokens is as secret as a password.

## Whitelist

Servers of Minecraft 26.4 start with a whitelist, so a new one lets nobody in at first.

- **With Floodgate on the Java server**, add Bedrock players with `/fwhitelist add <name>`. The command of Minecraft can't find their names.
- **With Floodgate on Velocity**, that command doesn't exist. Use a whitelist plugin for the proxy, or turn off the whitelist of the servers behind it.
- **With `auth-type: online`**, use the normal `/whitelist add` with the Java name.

## Forms and other plugins

Plugins that use the API of Floodgate work, for example to ask whether a player is from Bedrock, or to show them forms. Plugins that use the Java API of Geyser [don't](/geyserite/custom-content#extensions).
