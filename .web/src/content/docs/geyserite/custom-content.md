---
title: "Packs, items and extensions"
description: "Resource packs, custom items, blocks and skulls work with the files of Geyser. Extensions for Geyser don't run, and this is what works instead."
---

## Resource packs

Put packs for Bedrock, `.mcpack` or `.zip`, into the folder `packs`, and restart Geyserite. Players download them when they join. Packs of your Java server are not translated, as the two games have different formats.

Players have to load them to join. To let them choose, set both `gameplay.force-resource-packs` and `gameplay.enable-integrated-pack` to `false`. To send packs from a web server instead, list them in `advanced.resource-pack-urls`.

## Custom items, blocks and skulls

The mapping files of Geyser work as they are. Put them into `custom_mappings`, or `custom-skulls.yml` next to it for skulls. The wiki of Geyser explains the format:

- [Custom items](https://geysermc.org/wiki/geyser/custom-items/)
- [Custom blocks](https://geysermc.org/wiki/geyser/custom-blocks/)
- [Custom skulls](https://geysermc.org/wiki/geyser/custom-skulls/)

Custom biomes work as well, with a [known problem](/geyserite/troubleshooting#known-problems) in Bedrock 26.45.

## Extensions

**Extensions that were written for Geyser don't run.** They are `.jar` files and need Java, which Geyserite doesn't have. If there are some in the folder `extensions`, players can still join, and the log has a warning for each.

The most popular ones are [built in as extras](/geyserite/extras), and much of what others are used for needs none:

| You want | Use |
| --- | --- |
| An action for emotes, a menu, or capes, as with GeyserExtras, GeyserPlus or ThirdPartyCosmetics | [Extras](/geyserite/extras) |
| No shaking far away from 0/0, as with GeyserFloatingPoints | [The extra for it](/geyserite/extras#no-jitter-far-away) |
| Custom items, blocks, skulls, biomes and waypoint styles | Mapping files, as above |
| Textures, models and sounds | Resource packs of Bedrock |
| Forms for Bedrock players | A plugin on the Java server that uses the API of [Floodgate](/geyserite/accounts) |
| Your server in the Friends tab, as with MCXboxBroadcast | [Its standalone program](/geyserite/friends) next to Geyserite |
| Anything about the game itself | A plugin on the Java server. It doesn't notice which of the two is in front of it |

Only an extension can add custom entities, add commands to Geyserite itself, or move the camera of a player, for example. If your server depends on one, stay with Geyser until there is another way.

### Write one in Rust

An extension of Geyserite is compiled into the program, so it means building your own. There is nothing to download and put into a folder. The [example and the steps](https://github.com/minekube/geyserite/blob/main/docs/extensions.md#writing-one-in-rust) are in the repository.
