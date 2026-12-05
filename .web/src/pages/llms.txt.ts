import type {APIRoute} from 'astro'
import {llmsPages, mdPath, site} from '../plugins/llms'
import {plans} from '../components/vue/plans/settings'

// llms.txt (https://llmstxt.org): what Minekube's two products are and the facts people ask about most, then every
// page grouped the way the docs sidebar groups them, each linking to its Markdown twin.
export const GET: APIRoute = async () => {
  const pages = await llmsPages()
  const line = (e: (typeof pages)[number]) =>
    `- [${e.data.title}](${site}${mdPath(e.id)})${e.data.description ? `: ${e.data.description.replace(/\s+/g, ' ')}` : ''}`
  const sections: [string, (id: string) => boolean][] = [
    ['Minekube Connect', (id) => id === 'guide' || id.startsWith('guide/')],
    ['Minekube Games', (id) => id === 'games' || id.startsWith('games/')],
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
  const intro = `# Minekube

> Minekube has two products. Minekube Connect gives any Minecraft server or proxy a public address and DDoS protection without port forwarding. Minekube Games lets you write Minecraft games and networks in TypeScript and Effect against Paper's and Velocity's real API, and swaps them on save while players stay connected.

Minekube Connect: a small Connector (the Connect plugin for Paper, Spigot, Velocity or BungeeCord, or the Gate proxy with Connect switched on) opens an outbound tunnel to the Connect edge network, and Java and Bedrock players join by name, for example \`live-beru.play.minekube.net\`. Key facts:

- Pricing: Free forever (${plans.free.price}): unlimited endpoints and players, the DDoS-protected global edge, unlimited organization members and custom domains. Plus: ${plans.plus.price} per month per organization, adding branding opt-outs (Browser Hub fallback, default tablist, fallback MOTD), a custom fallback MOTD, priority support and automated chat moderation. See ${site}/plans
- Bedrock: Microsoft/Xbox-authenticated Bedrock players join on the same address (port 19132); the edge translates Bedrock, so servers need no Geyser or Floodgate.
- Get started: ${site}/guide/quick-start.md
- Dashboard: https://app.minekube.com
- Gate proxy (Connect built in): https://gate.minekube.com

Minekube Games: a runtime plugin on Paper (and on Velocity for networks) hosts your TypeScript bundle, records every session, and serves devtools with an MCP server for coding agents. Key facts:

- Get started: ${site}/games/quick-start.md
- Install the CLI with \`bun add -g https://github.com/minekube/minekube/releases/latest/download/minekube-cli.tgz\`, create a project with \`mk init my-game\`, start the dev server with \`mk server\` and install the game on every save with \`mk dev .\`
- Requirements: Bun 1.4.4 or newer, Java 25 and Minecraft: Java Edition 26.3
- Overview: ${site}/games/overview.md, CLI reference: ${site}/games/cli.md

Every docs page as Markdown: append \`.md\` to its URL. All docs in one file: ${site}/llms-full.txt
`
  return new Response(`${intro}\n${body}\n`, {headers: {'content-type': 'text/plain; charset=utf-8'}})
}
