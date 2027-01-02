import {gamesOn} from '../games-switch.mjs'

export const discordLink = 'https://minekube.com/discord'
export const gitHubLink = 'https://github.com/minekube'

/** What a page without a description of its own says to search engines. */
export const description = `Minekube Connect puts any Minecraft server online with a public address and DDoS protection. ${gamesOn()
  ? 'Minekube Games lets you write Minecraft games and networks in TypeScript and change them while you play.'
  : 'Gate is the lightweight Minecraft proxy for your own network, with Geyserite for Bedrock players and Vivianite for other Java versions.'}`
