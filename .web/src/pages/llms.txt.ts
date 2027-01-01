import type {APIRoute} from 'astro'
import {llmsPages, mdPath, site} from '../plugins/llms'
import {plans} from '../components/vue/plans/settings'

// llms.txt (https://llmstxt.org): what Connect is and the facts people ask about most, then every page grouped
// the way the docs sidebar groups them, each linking to its Markdown twin.
export const GET: APIRoute = async () => {
  const pages = await llmsPages()
  const line = (e: (typeof pages)[number]) =>
    `- [${e.data.title}](${site}${mdPath(e.id)})${e.data.description ? `: ${e.data.description.replace(/\s+/g, ' ')}` : ''}`
  const sections: [string, (id: string) => boolean][] = [
    ['Docs', (id) => id === 'guide' || id.startsWith('guide/')],
    ['Minekube Games', (id) => id === 'games' || id.startsWith('games/')],
    ['Gate (the Minecraft proxy, for your own network)', (id) => id === 'gate' || id.startsWith('gate/')],
    ['Geyserite (Bedrock players on any Java server, without Connect)', (id) => id === 'geyserite' || id.startsWith('geyserite/')],
    ['Vivianite (Java players and servers of different Minecraft versions together)', (id) => id === 'vivianite' || id.startsWith('vivianite/')],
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
  const intro = `# Minekube Connect

> Minekube Connect gives any Minecraft server or proxy a public address and DDoS protection without port forwarding. A small Connector (the Connect plugin for Paper, Spigot, Velocity or BungeeCord, or the Gate proxy with Connect switched on) opens an outbound tunnel to the Connect edge network, and Java and Bedrock players join by name, for example \`live-beru.play.minekube.net\`.

Key facts:

- Pricing: Free forever (${plans.free.price}): unlimited endpoints and players, the DDoS-protected global edge, unlimited organization members and custom domains. Plus: ${plans.plus.price} per month per organization, adding branding opt-outs (Browser Hub fallback, default tablist, fallback MOTD), a custom fallback MOTD, priority support and automated chat moderation. See ${site}/plans
- Bedrock: Microsoft/Xbox-authenticated Bedrock players join on the same address (port 19132); the edge translates Bedrock, so servers need no Geyser or Floodgate.
- Get started: ${site}/guide/quick-start.md
- Dashboard: https://app.minekube.com
- Gate proxy (Connect built in): ${site}/gate.md
- Every docs page as Markdown: append \`.md\` to its URL. All docs in one file: ${site}/llms-full.txt
`
  return new Response(`${intro}\n${body}\n`, {headers: {'content-type': 'text/plain; charset=utf-8'}})
}
