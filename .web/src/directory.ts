// The directory of products: each with its URL (the first segment of every page it has: its landing page, or its docs
// overview when it has no landing), where its docs start when it has a landing, its group and any further groups whose
// navigation links to it. The header's product menu, /products, the sidebars (astro.config.mjs) and llms.txt read it, so a product is
// added here and gets its sidebar in src/sidebars.ts. Groups are the product menu and /products, never a URL level.
// Only products with real content go in. Minekube Games and the products that need it are in it while its switch is on.

import {gamesOn, withoutGames} from '../games-switch.mjs'

const allGroups = [
  {name: 'Connect', lead: 'connect'},
  {name: 'Proxy', lead: 'gate'},
  {name: 'Games', lead: 'games'},
  {name: 'Cloud', lead: 'cloud'},
  {name: 'Identity', lead: 'identity'},
  {name: 'Platform', lead: 'fundamentals'},
] as const
export type Group = (typeof allGroups)[number]['name']

export type Product = {
  /** the first segment of its URLs */
  id: string
  name: string
  /** an icon of src/icons.ts */
  icon: string
  /** where its docs start, when /<id>/ is a landing page of its own */
  docs?: string
  group: Group
  /** further groups whose header navigation links to it too */
  additionalGroups?: Group[]
  /** a product that is not in production yet */
  status?: 'Preview'
  description: string
}

const allProducts: Product[] = [
  {id: 'connect', name: 'Connect', icon: 'plug', docs: '/connect/overview', group: 'Connect',
    description: 'Give any Minecraft server a public address and DDoS protection with the Connect plugin or Gate, with no open port.'},
  {id: 'networks', name: 'Networks', icon: 'network', group: 'Connect', status: 'Preview',
    description: 'Group your servers into a network players join by name, and pick its servers by labels and selectors, with the Minekube plugin.'},
  {id: 'relays', name: 'Relays', icon: 'route', group: 'Connect', status: 'Preview',
    description: "The servers players connect to. They pass bytes to a network's servers without an open port, run by Minekube or by you."},
  {id: 'gate', name: 'Gate', icon: 'door', docs: '/gate/overview', group: 'Proxy', additionalGroups: ['Connect'],
    description: 'The lightweight Minecraft proxy. It connects your servers to one network, and has Connect, Bedrock and multi-version support built in.'},
  {id: 'geyserite', name: 'Geyserite', icon: 'phone', docs: '/geyserite/overview', group: 'Proxy',
    description: 'Bedrock players on your Java server: Geyser as one native program, a plugin, or built into Gate.'},
  {id: 'vivianite', name: 'Vivianite', icon: 'gem', docs: '/vivianite/overview', group: 'Proxy',
    description: 'Players and servers of different Minecraft versions together: Via as one native program, or built into Gate.'},
  {id: 'games', name: 'Games', icon: 'box', docs: '/games/overview', group: 'Games',
    description: "Write Minecraft games and proxy bundles in TypeScript and Effect against Paper's and Velocity's real API, and change them while you play."},
  {id: 'clients', name: 'Clients', icon: 'monitor', group: 'Games',
    description: 'Real Minecraft clients that run your bundles, as bots in your tests and as a live view of their world in the browser.'},
  {id: 'deployments', name: 'Deployments', icon: 'rocket', group: 'Games', status: 'Preview',
    description: 'Deploy versions of your bundles to the servers a label selector picks, and roll them back in one command.'},
  {id: 'cloud', name: 'Cloud', icon: 'server', group: 'Cloud',
    description: 'Run your Minecraft servers on the Akua platform, on your machines or ours, from a free trial server to your own Kubernetes cluster.'},
  {id: 'identity', name: 'Identity', icon: 'key', group: 'Identity', status: 'Preview',
    description: 'A key for every server, every network an OpenID Connect issuer, and instance tokens your own backend can check.'},
  {id: 'accounts', name: 'Accounts', icon: 'user', group: 'Identity', status: 'Preview',
    description: 'A Minekube account is your Minecraft account. Log in by joining the Minekube hub, and own networks.'},
  {id: 'fundamentals', name: 'Fundamentals', icon: 'book', group: 'Platform',
    description: 'How the Minekube products fit together, the path for each audience, the terms they share, their limits, measured performance and open source code.'},
  {id: 'api', name: 'Minekube API', icon: 'braces', group: 'Platform', status: 'Preview',
    description: "One HTTP API for every network, behind the mk CLI and vite.config.ts, at api.minekube.com or on your own machine."},
  {id: 'cli', name: 'CLI', icon: 'terminal', group: 'Platform', additionalGroups: ['Games'],
    description: 'Every command and flag of mk, the Minekube CLI that creates, runs, builds and deploys your projects.'},
]

export const products = allProducts.filter((p) => gamesOn() || !withoutGames(`/${p.id}`))

/** The groups, in menu order, each with the product it leads with. */
export const groups = allGroups.filter((group) => products.some((p) => p.group === group.name))

/** Where a product opens: its landing page, or the overview of its docs. */
export const urlOf = (product: Product) => `/${product.id}/`

/** A group's products, in the order above, its lead first. A product is listed in one group. */
export const productsOf = (group: (typeof groups)[number]): Product[] =>
  products.filter((p) => p.group === group.name).sort((a, b) => Number(b.id === group.lead) - Number(a.id === group.lead))

/** The products the navigation of a group links to: its own, then those of other groups that belong there too. */
export const navigationOf = (group: (typeof groups)[number]): Product[] =>
  [...productsOf(group), ...products.filter((p) => p.additionalGroups?.includes(group.name))]

/** The product a path belongs to, by the first segment of its URL. */
export const productOf = (path: string) => products.find((p) => path === `/${p.id}` || path.startsWith(urlOf(p)))

/** The directory as Markdown: a heading per group and a link per product, for the Markdown twin of /products. */
export const directoryMarkdown = (site: string) =>
  groups.map((group) => `## ${group.name}\n\n` + productsOf(group).map((p) =>
    `- [${p.name}](${site}${urlOf(p)})${p.status ? ` (${p.status})` : ''}: ${p.description}`).join('\n')).join('\n\n')
