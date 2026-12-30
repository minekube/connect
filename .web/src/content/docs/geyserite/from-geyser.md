---
title: "Switch from Geyser"
description: "Replace the plugin of Geyser or Geyser Standalone with Geyserite. The config, Floodgate key, packs, mappings and saved logins come along."
---

Your settings come along, and your Geyser folder stays as it is, so you can go back at any time.

## Before you switch

Two things need Geyser itself, because they run inside its Java:

- **Extensions for Geyser**, the `.jar` files in its folder `extensions`. The most popular ones are [built in](/geyserite/extras), and much of what others do has [another way](/geyserite/custom-content#extensions).
- **Plugins that use the Java API of Geyser.** Those that use the API of Floodgate work, also for forms.

If you depend on one of these, stay with Geyser.

## From the plugin

1. Stop the server.
2. Remove the jar of Geyser, and add the one of Geyserite:

<!--@include: ./includes/_plugins.md-->

3. Start the server. Keep Floodgate, and all plugins that use it.

At its first start, Geyserite copies from the folder of Geyser: `config.yml`, `packs`, `custom_mappings`, `custom-skulls.yml`, the saved logins, and the key that players trust. If both plugins are installed, Geyserite doesn't start and says so.

**To go back**, swap the jars again.

## From Geyser Standalone

1. Stop Geyser, and make a copy of its folder.
2. Put [the program](/geyserite/downloads#programs) into the copy, and start it there.

It takes over the config, the `key.pem` of Floodgate, `packs`, `custom_mappings` and the saved logins. A config of an older Geyser is updated. Scripts can keep their arguments for Geyser, and those for Java, such as `-Xmx512m`, do nothing.

**To go back**, start Geyser in its old folder.

:::note
With `auth-type: online`, whoever joined with Geyserite has to log in once more after you go back.
:::

## What is different

| | Geyser | Geyserite |
| --- | --- | --- |
| Needs Java | 21 or newer | No |
| As a plugin | Runs inside your server | Runs next to your server |
| The command | `/geyser` | `/geyserite` as a plugin, `geyser` in the console of the program |
| Extensions (`.jar`) | Yes | No, but the most popular ones are [built in](/geyserite/extras) |
| Spigot, BungeeCord, NeoForge | Has plugins | [The program](/geyserite/standalone) next to the server |
| [Monitoring](/geyserite/monitoring) with OpenTelemetry | No | Yes |

The game itself has to be the same. If something isn't, that is a bug in Geyserite. Please [tell us](https://github.com/minekube/geyserite/issues) and not GeyserMC.
