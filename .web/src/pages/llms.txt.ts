import type {APIRoute} from 'astro'
import {llmsPages, mdPath, site} from '../plugins/llms'
import {plans} from '../components/vue/plans/settings'
import {products} from '../directory'
import {forGames} from '../../games-switch.mjs'

// llms.txt (https://llmstxt.org): what the Minekube products are and the facts people ask about most, then every page
// under its product (src/directory.ts), each linking to its Markdown twin.
export const GET: APIRoute = async () => {
  const pages = await llmsPages()
  const line = (e: (typeof pages)[number]) =>
    `- [${e.data.title}](${site}${mdPath(e.id)})${e.data.description ? `: ${e.data.description.replace(/\s+/g, ' ')}` : ''}`
  const sections: [string, (id: string) => boolean][] = [
    ...products.map((p): [string, (id: string) => boolean] => [p.name, (id) => id === p.id || id.startsWith(`${p.id}/`)]),
    ['Changelog', (id) => id === 'changelog' || id.startsWith('changelog/')],
    ['Blog', (id) => id.startsWith('blog/')],
    ['About', () => true],
  ]
  const used = new Set<string>()
  const body = sections.map(([name, test]) => {
    const list = pages.filter((e) => !used.has(e.id) && test(e.id))
    list.forEach((e) => used.add(e.id))
    return list.length ? `## ${name}\n\n${list.map(line).join('\n')}` : ''
  }).filter(Boolean).join('\n\n')
  const intro = forGames(`# Minekube

<!-- games: on -->
> Minekube puts Minecraft servers online and makes them programmable. Minekube Connect gives any Minecraft server or proxy a public address and DDoS protection without port forwarding. Gate is the lightweight Minecraft proxy for your own network, with Geyserite for Bedrock players and Vivianite for other Java versions. Minekube Games lets you write Minecraft games and networks in TypeScript and Effect against Paper's and Velocity's real API, and swaps them on save while players stay connected. Minekube Cloud runs the servers on the Akua platform, on your machines or ours.
<!-- games: off -->
> Minekube puts Minecraft servers online. Minekube Connect gives any Minecraft server or proxy a public address and DDoS protection without port forwarding. Gate is the lightweight Minecraft proxy for your own network, with Geyserite for Bedrock players and Vivianite for other Java versions. Minekube Cloud runs the servers on the Akua platform, on your machines or ours.
<!-- games: end -->

Minekube Connect: a small Connector (the Connect plugin for Paper, Spigot, Velocity or BungeeCord, or the Gate proxy with Connect switched on) opens an outbound tunnel to the Connect edge network, and Java and Bedrock players join by name, for example \`live-beru.play.minekube.net\`. Key facts:

- Pricing: Free forever (${plans.free.price}): unlimited endpoints and players, the DDoS-protected global edge, unlimited organization members and custom domains. Plus: ${plans.plus.price} per month per organization, adding branding opt-outs (Browser Hub fallback, default tablist, fallback MOTD), a custom fallback MOTD, priority support and automated chat moderation. See ${site}/plans
- Bedrock: Microsoft/Xbox-authenticated Bedrock players join on the same address (port 19132); the edge translates Bedrock, so servers need no Geyser or Floodgate.
- Get started: ${site}/connect/quick-start.md
- Dashboard: https://app.minekube.com

Open source, on your own machine: each is one program, and Gate has the other two built in.

- Gate (the Minecraft proxy, with Connect built in): ${site}/gate.md
- Geyserite (Bedrock players on any Java server, without Connect): ${site}/geyserite.md
- Vivianite (Java players and servers of different Minecraft versions together): ${site}/vivianite.md

<!-- games: on -->
Minekube Games: the Minekube plugin on Paper (and on Velocity for networks) hosts your TypeScript bundle, records every session, and serves devtools with an MCP server for coding agents. Key facts:

- Get started: ${site}/games/quick-start.md
- Install the CLI with \`curl -fsSL https://minekube.com/install | bash\` (Windows: \`powershell -c "irm https://minekube.com/install.ps1 | iex"\`), create a project with \`mk init my-game\`, start the dev server with \`mk server\` and install the game on every save with \`mk dev .\`
- Requirements: Bun 1.4.4 or newer, Java 25 and Minecraft: Java Edition 26.3
- Overview: ${site}/games/overview.md, CLI reference: ${site}/cli.md

Servers and networks:

- Networks in the Minekube plugin (preview): ${site}/networks.md
- Minekube Cloud, servers on the Akua platform: ${site}/cloud.md
- How the products fit together: ${site}/fundamentals.md. Every product: ${site}/products.md
<!-- games: off -->
Servers:

- Minekube Cloud, servers on the Akua platform: ${site}/cloud.md
- Every product: ${site}/products.md
<!-- games: end -->

Every docs page as Markdown: append \`.md\` to its URL. All docs in one file: ${site}/llms-full.txt
`)
  return new Response(`${intro}\n${body}\n`, {headers: {'content-type': 'text/plain; charset=utf-8'}})
}
