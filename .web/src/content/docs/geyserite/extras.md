---
title: "Extras"
description: "Popular extensions for Geyser are built into Geyserite: actions for emotes and buttons, a menu, capes and ears, no jitter far away from 0/0 and tall worlds. How to turn them on."
---

Many servers add the same few things to Geyser with extensions. Those need Java, so the most popular ones are built into Geyserite, from version 0.4.0 on. **All of them are off until you turn them on**, and until then nothing is different from Geyser.

| Extra | What it does | Option |
| --- | --- | --- |
| [Actions](#actions) | An emote or another button swaps the hands, opens a menu and more | `actions` |
| [Menu](#menu) | `/geyser menu` with the off hand, statistics, the player list and more | `menu` |
| [Capes and ears](#capes-and-ears) | Bedrock players see capes from OptiFine, MinecraftCapes and LabyMod | `cosmetics` |
| [No jitter far away](#no-jitter-far-away) | At 100,000 blocks from 0/0, the world is as smooth as at the spawn | `fix-distance-jitter` |
| [Tall worlds](#tall-worlds) | Bedrock players see and build at every height, for example at y = 1950. From version 0.5.0 on | `show-tall-worlds` |

They are in the section `extras` of [`config.yml`](/geyserite/configuration). If your file doesn't have it, add it yourself. Restart Geyserite after a change.

This turns on everything, with the off hand on emotes and the menu on a double press of the inventory. For capes and ears, Geyserite [asks other websites](#capes-and-ears) about your players:

```yaml
extras:
  actions:
    emote: swap-offhand
    double-inventory: menu
  menu: true
  cosmetics:
    capes: true
    ears: true
  fix-distance-jitter: true
  show-tall-worlds: true
```

## Actions

Java Edition has keys that phones and controllers don't have, such as the one for the off hand. With actions, a button that Bedrock players do have can do it:

```yaml
extras:
  actions:
    emote: swap-offhand
```

These buttons can do something else:

| Option | When | Good to know |
| --- | --- | --- |
| `emote` | The player picks any emote | Works on every device. Others still see the emote, unless it is `disabled` |
| `double-inventory` | They open the inventory twice quickly | A single press opens it a fifth of a second later |
| `sneak-inventory` | They open the inventory while sneaking | |
| `pick-block` | They pick a block or an entity | Most phones have no button for it |
| `sneak-drop` | They drop an item from the hotbar while sneaking | The item stays |

And this is what they can do:

| Action | What happens |
| --- | --- |
| `default` | What the button always does |
| `disabled` | Nothing |
| `swap-offhand` | The items of both hands change places |
| `open-inventory` | The inventory opens |
| `menu` | The [menu](#menu) opens. This needs `menu: true` |
| `player-list` | The player list of Java Edition opens |
| `advancements` | The advancements open |
| `statistics` | The statistics open |
| `toggle-tooltips` | Advanced tooltips go on or off, as with F3 and H in Java |
| `reconnect` | The player leaves and joins again. It does nothing for players who joined through a friend |

## Menu

One place for everything that is hard to reach on Bedrock:

```yaml
extras:
  menu: true
```

Players open it with `/geyser menu`, or with a button that has the action `menu`. It has the off hand, a reconnect, the settings, advancements, statistics, the player list, and the links of the server if there are any.

The player list shows what Java players see with Tab: the names as the server writes them, the texts above and below, and the pings.

The command has the permission `geyser.command.menu`, which everybody has by default.

## Capes and ears

Many Java players have a cape or ears from another website than Mojang's. With this, Bedrock players see them too:

```yaml
extras:
  cosmetics:
    capes: true
    ears: true
```

:::caution
This tells other websites who plays on your server. Geyserite asks OptiFine with the name of each Java player, and MinecraftCapes and LabyMod with the UUID. Bedrock players who play with a Java account are looked up as well. If your server has a privacy policy, say so there.
:::

A cape shows up shortly after the player, so nobody waits for these websites. Capes don't move, and large ones are scaled down to 64x32 pixels, as Bedrock needs that. To change the order, remove a website or add your own, see [the list of addresses](https://github.com/minekube/geyserite/blob/main/docs/extras.md#capes-and-ears).

## No jitter far away

Far away from 0/0, blocks, entities and the own movement shake on Bedrock, from some 10,000 blocks on and worse the farther you go ([MCPE-101723](https://bugs.mojang.com/browse/MCPE-101723)). Bedrock calculates positions with less precision than Java. With this it doesn't happen:

```yaml
extras:
  fix-distance-jitter: true
```

The game of each player then thinks that it is near 0/0, and Geyserite translates every position. Your Java server and its plugins don't notice.

What players notice:

- **The coordinates are above the hotbar.** The game itself can only show where it thinks it is. While that is wrong, its display is hidden, and Geyserite shows the right coordinates in the action bar. The same settings as always decide who sees them.
- **Now and then the world loads again**, once every 16,384 blocks. The chunks around the player come at once, and the others within about a second.

If a player joins, teleports or changes the world within 8,192 blocks of 0/0, everything is as without the option. [Details for owners of servers](https://github.com/minekube/geyserite/blob/main/docs/extras.md#no-jitter-far-away), such as for resource packs that use positions.

## Tall worlds

A data pack can make a world up to 4,064 blocks high, but Bedrock shows at most those from -512 to 512, and in the nether 128. Bedrock players who go higher see nothing around them. With this they see and build everywhere:

```yaml
extras:
  show-tall-worlds: true
```

The game of each player still has only a part of the world from top to bottom, but that part follows them up and down. Your Java server and its plugins don't notice. It also shows what is above the roof of the nether.

What players notice:

- **They see a part of the world.** From high up, the ground is missing if it is more than some 200 to 500 blocks below.
- **Now and then the world loads again**, about once every 224 blocks up or down in a tall overworld. Nobody falls or leaves their vehicle.
- **The coordinates are above the hotbar** while the game shows another height than the real one.
- **Some caves are too bright** if their roof is far above, as the game calculates the light itself.

In a world of a usual height, the overworld looks the same as without the option. [Details for owners of servers](https://github.com/minekube/geyserite/blob/main/docs/extras.md#tall-worlds), such as for a proxy with usual and tall worlds.

## Is something missing?

Some extensions for Geyser aren't needed at all, as [resource packs, mapping files or a plugin](/geyserite/custom-content#extensions) do the same. If your server needs another one, [tell us](https://github.com/minekube/geyserite/issues) which.

The actions and the menu are ported from [GeyserPlus](https://github.com/leemwood/GeyserPlus), which continues GeyserExtras by LetsGoAway, and capes and ears from [ThirdPartyCosmetics](https://github.com/GeyserMC/ThirdPartyCosmetics) by GeyserMC. The idea for the tall worlds is from [Hauteur](https://github.com/MaxLananas/MyHauteur) by MaxLananas. Thank you! If one of them doesn't work in Geyserite, please tell us and not them.
