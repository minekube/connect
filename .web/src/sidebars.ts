// The Minekube docs sidebars, one per product, laid out like the Cloudflare developer docs: a product is the first
// segment of its URLs and has a sidebar of its own (src/directory.ts lists the products and their groups). A larger
// product has one group per section folder, each opening on its own index page, in the order a reader needs them.
// astro.config.mjs makes each sidebar a topic, and the DirectoryListing component lists a section's pages from them, so
// sidebars and listings never drift. A sidebar links only its own product's pages: the topic of a page is the first
// sidebar that has it. A page that is designed but not built carries a Planned badge here and a status note on the page.
// Each product with concepts has them on pages of their own, in the Cloudflare sense: one term per page, what it is and
// why, no steps. The groups come in the order of the Cloudflare docs, where a product has them: overview, get started,
// concepts, design decisions, how-to guides, configuration, platform (limits, plans, changelog), reference,
// troubleshooting and FAQ.

import {gamesOn, withoutGames} from '../games-switch.mjs'

const planned = {text: 'Planned', variant: 'caution'}
const preview = {text: 'Preview', variant: 'note'}
const external = {target: '_blank', rel: 'noopener noreferrer'}

// Connect: today's Connect plugin and Gate, in production. Its next generation, in the Minekube plugin, is the
// Networks and Relays products. Its landing is /connect/; its docs start at /connect/overview.
const connect = [
  // get started, then set up a Connector, then concepts, task guides, reference, and background. New pages go in
  // the group that matches what the reader does.
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/connect/overview'},
      {label: 'Quick start', link: '/connect/quick-start'},
      {label: 'Downloads', link: '/connect/downloads'},
      {label: 'Join your server', link: '/connect/joining'},
    ],
  },
  {
    label: 'Connectors',
    items: [
      {label: 'Overview', link: '/connect/connectors/'},
      {label: 'Gate connector', link: '/connect/connectors/gate'},
      {label: 'Java plugin connector', link: '/connect/connectors/plugin'},
    ],
  },
  {
    label: 'Concepts',
    items: [
      {label: 'How tunnels work', link: '/connect/tunnels'},
      {label: 'Edge locations', link: '/connect/locations'},
      {label: 'DDoS and bot protection', link: '/connect/protections'},
    ],
  },
  // Design decisions: a group of Connect's own goes here, after Concepts, as in every product below.
  {
    label: 'How-to guides',
    items: [
      {label: 'Host from your own PC', link: '/connect/localhost'},
      {label: 'Use a custom domain', link: '/connect/domains'},
      {label: 'Bedrock players', link: '/connect/bedrock'},
      {label: 'Forwarding and topologies', link: '/connect/topologies'},
      {label: 'Login and auth plugins', link: '/connect/login-plugins'},
      {label: 'Offline mode', link: '/connect/offline-mode'},
      {label: 'Advertise your server', link: '/connect/advertising'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Compatibility matrix', link: '/connect/compatibility'},
      {label: 'Supported client versions', link: '/connect/supported-versions'},
      {label: 'Login plugin integration', link: '/connect/login-plugin-integration'},
      {label: 'AuthSession API', link: '/connect/auth-api', badge: planned},
    ],
  },
  {
    label: 'Platform',
    items: [
      {label: 'Plans', link: '/plans'},
      {label: 'Changelog', link: '/changelog/'},
      {label: 'Roadmap', link: '/connect/roadmap'},
    ],
  },
  {
    label: 'About Connect',
    collapsed: true,
    items: [
      {label: 'Why Connect', link: '/connect/why'},
      {label: 'Use cases', link: '/connect/use-cases'},
      {label: 'Adoption plan', link: '/connect/adoption-plan'},
    ],
  },
  {
    label: 'Resources',
    items: [
      {label: 'Connect dashboard', link: 'https://app.minekube.com', attrs: external},
      {label: 'Gate Proxy', link: '/gate/'},
      {label: 'Blog', link: '/blog/'},
      {label: 'Team', link: '/team'},
    ],
  },
]

// Gate: get it running, then what it does, then its settings, then extending it, then running it for real.
const gate = [
  {
    label: 'Get started',
    items: [
      {label: 'Introduction', link: '/gate/overview'},
      {label: 'Quick start', link: '/gate/quick-start'},
      {label: 'Why Gate', link: '/gate/why'},
    ],
  },
  {
    label: 'Install',
    items: [
      {label: 'All ways to install', link: '/gate/install/'},
      {label: 'Binaries', link: '/gate/install/binaries'},
      {label: 'Go', link: '/gate/install/go'},
      {label: 'Docker', link: '/gate/install/docker'},
      {label: 'Kubernetes', link: '/gate/install/kubernetes'},
    ],
  },
  {
    label: 'Features',
    items: [
      {label: 'Bedrock players', link: '/gate/bedrock'},
      {label: 'Multi-version support', link: '/gate/multi-version'},
      {label: 'Lite mode', link: '/gate/lite'},
      {label: 'Modded servers', link: '/gate/modded-servers'},
      {label: 'Server compatibility', link: '/gate/compatibility'},
      {label: 'Enable Connect', link: '/gate/connect'},
    ],
  },
  {
    label: 'Configuration',
    items: [
      {label: 'Configuration and templates', link: '/gate/config/'},
      {label: 'Auto reload', link: '/gate/config/reload'},
      {label: 'Builtin commands', link: '/gate/builtin-commands'},
      {label: 'Rate limiting', link: '/gate/rate-limiting'},
      {label: 'Forced hosts', link: '/gate/forced-hosts'},
    ],
  },
  {
    label: 'Extend Gate',
    items: [
      {label: 'Developers guide', link: '/gate/developers/'},
      {label: 'Events', link: '/gate/developers/events'},
      {label: 'Commands', link: '/gate/developers/commands'},
      {label: 'Sounds', link: '/gate/developers/sound'},
      {label: 'Example: Simple Proxy', link: '/gate/developers/examples/simple-proxy'},
      {label: 'Extensions', link: '/gate/extensions'},
    ],
  },
  {
    label: 'HTTP API',
    collapsed: true,
    items: [
      {label: 'Overview', link: '/gate/developers/api/'},
      {label: 'SDKs', link: '/gate/developers/api/sdks'},
      {label: 'TypeScript', link: '/gate/developers/api/typescript/'},
      {label: 'TypeScript with Bun', link: '/gate/developers/api/typescript/bun/'},
      {label: 'TypeScript with Node.js', link: '/gate/developers/api/typescript/node/'},
      {label: 'TypeScript in the browser', link: '/gate/developers/api/typescript/web/'},
      {label: 'Python', link: '/gate/developers/api/python/'},
      {label: 'Go', link: '/gate/developers/api/go/'},
      {label: 'Go: plugin or API client', link: '/gate/developers/api/go/integration-options'},
      {label: 'Rust', link: '/gate/developers/api/rust/'},
      {label: 'Kotlin', link: '/gate/developers/api/kotlin/'},
      {label: 'Java', link: '/gate/developers/api/java/'},
      {label: 'Definition', link: '/gate/developers/api/definition'},
      {label: 'OpenAPI', link: '/gate/developers/api/openapi'},
      {label: 'Glossary', link: '/gate/developers/api/glossary'},
    ],
  },
  {
    label: 'OpenTelemetry',
    collapsed: true,
    items: [
      {label: 'Overview', link: '/gate/otel/'},
      {label: 'Grafana Cloud', link: '/gate/otel/grafana-cloud/'},
      {label: 'Self-hosted Grafana', link: '/gate/otel/self-hosted/grafana-stack'},
      {label: 'Grafana dashboard', link: '/gate/otel/self-hosted/dashboard'},
      {label: 'Honeycomb', link: '/gate/otel/honeycomb/'},
      {label: 'Self-hosted Jaeger', link: '/gate/otel/self-hosted/jaeger'},
      {label: 'FAQ', link: '/gate/otel/faq'},
    ],
  },
  {
    label: 'Security and help',
    items: [
      {label: 'Security', link: '/gate/security/'},
      {label: 'DDoS protection', link: '/gate/security/ddos'},
      {label: 'Troubleshooting', link: '/gate/troubleshooting'},
    ],
  },
  {
    label: 'About Gate',
    items: [
      {label: 'GeyserLite (retired)', link: '/gate/geyserlite'},
      {label: 'ViaLite (retired)', link: '/gate/vialite'},
      {label: 'Feedback', link: '/gate/feedback'},
      {label: 'Source code', link: 'https://github.com/minekube/gate', attrs: external},
    ],
  },
]

const geyserite = [
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/geyserite/overview'},
      {label: 'Downloads', link: '/geyserite/downloads'},
      {label: 'Plugin', link: '/geyserite/plugin'},
      {label: 'Standalone', link: '/geyserite/standalone'},
      {label: 'Docker and Kubernetes', link: '/geyserite/containers'},
      {label: 'With Gate', link: '/gate/bedrock'},
    ],
  },
  {
    label: 'Switch to Geyserite',
    items: [
      {label: 'From Geyser', link: '/geyserite/from-geyser'},
      {label: 'From geyserlite', link: '/geyserite/from-geyserlite'},
    ],
  },
  {
    label: 'Guides',
    items: [
      {label: 'Ports and addresses', link: '/geyserite/network'},
      {label: 'Accounts and Floodgate', link: '/geyserite/accounts'},
      {label: 'Join from the Friends tab', link: '/geyserite/friends'},
      {label: 'Extras', link: '/geyserite/extras'},
      {label: 'Packs, items and extensions', link: '/geyserite/custom-content'},
      {label: 'Memory', link: '/geyserite/memory'},
      {label: 'Monitoring', link: '/geyserite/monitoring'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Configuration', link: '/geyserite/configuration'},
      {label: 'Commands', link: '/geyserite/commands'},
      {label: 'Supported versions', link: '/geyserite/versions'},
      {label: 'Troubleshooting', link: '/geyserite/troubleshooting'},
    ],
  },
  {
    label: 'About Geyserite',
    items: [
      {label: 'How it stays the same as Geyser', link: '/geyserite/how-it-works'},
      {label: 'The story of the port', link: '/blog/geyserite'},
      {label: 'Benchmarks', link: 'https://github.com/minekube/geyserite/blob/main/benchmarks/RESULTS.md', attrs: external},
      {label: 'Source code', link: 'https://github.com/minekube/geyserite', attrs: external},
    ],
  },
]

// Vivianite: get it, then switch from vialite, then its settings and what to do when something is off.
const vivianite = [
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/vivianite/overview'},
      {label: 'Downloads', link: '/vivianite/downloads'},
      {label: 'With Gate', link: '/vivianite/gate'},
      {label: 'Standalone', link: '/vivianite/standalone'},
      {label: 'Docker and Kubernetes', link: '/vivianite/containers'},
      {label: 'Switch from vialite', link: '/vivianite/from-vialite'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Supported versions', link: '/vivianite/versions'},
      {label: 'Configuration', link: '/vivianite/configuration'},
      {label: 'Memory', link: '/vivianite/memory'},
      {label: 'Monitoring', link: '/vivianite/monitoring'},
      {label: 'Troubleshooting', link: '/vivianite/troubleshooting'},
    ],
  },
  {
    label: 'About Vivianite',
    items: [
      {label: 'How it stays the same as Via', link: '/vivianite/how-it-works'},
      {label: 'The story of the port', link: '/blog/vivianite'},
      {label: 'Source code', link: 'https://github.com/minekube/vivianite', attrs: external},
    ],
  },
]

// Networks in the Minekube plugin: the next generation of Connect. The product is in preview as a whole (its entry
// in src/directory.ts and a note on each page), so its pages carry no badge of their own.
const networks = [
  {label: 'Overview', link: '/networks/'},
  {label: 'Get started', link: '/networks/get-started'},
  {
    label: 'Concepts',
    items: [
      {label: 'Overview', link: '/networks/concepts/'},
      {label: 'Network', link: '/networks/concepts/network'},
      {label: 'Entry and routing', link: '/networks/concepts/entry-and-routing'},
      {label: 'Labels and selectors', link: '/networks/labels'},
      {label: 'Joining with consent', link: '/networks/concepts/joining'},
      {label: 'Connector', link: '/networks/concepts/connector'},
      {label: 'Network model', link: '/networks/network-model'},
    ],
  },
  {
    label: 'Design decisions',
    items: [
      {label: 'Networks and the relay', link: '/networks/design/relay'},
    ],
  },
  {
    label: 'How-to guides',
    items: [
      {label: 'Create a network', link: '/networks/create-a-network'},
      {label: 'Let servers in', link: '/networks/let-servers-in'},
    ],
  },
  {label: 'Configuration', items: [{label: 'connector.json', link: '/networks/connector-json'}]},
  {
    label: 'Platform',
    items: [
      {label: 'Limits', link: '/networks/limits'},
      {label: 'Changelog', link: '/changelog/'},
    ],
  },
  {label: 'Troubleshooting', link: '/networks/troubleshooting'},
]

const relays = [
  {label: 'Overview', link: '/relays/'},
  {label: 'Connector, relay and API', link: '/relays/connectivity'},
  // Design decisions: the Relays group goes here.
  {label: 'Self-host the Minekube API and relay', link: '/relays/self-host'},
  {label: 'Configuration', link: '/relays/configuration'},
  {label: 'Limits', link: '/relays/limits'},
]

const identity = [
  {label: 'Overview', link: '/identity/'},
  {label: 'Instances and identity', link: '/identity/instances'},
  {
    label: 'Design decisions',
    items: [
      {label: 'Keys and joining', link: '/identity/design/keys-and-joining'},
    ],
  },
  {label: 'Authenticate servers to your backend', link: '/identity/instance-tokens'},
]

const accounts = [{label: 'Minekube accounts', link: '/accounts/'}]

const games = [
  {label: 'Overview', link: '/games/overview'},
  {label: 'Why Minekube Games', link: '/games/why'},
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/games/get-started/'},
      {label: 'Quick start', link: '/games/quick-start'},
      {label: 'Build your first game', link: '/games/get-started/first-game'},
      {label: 'Build with a coding agent', link: '/games/get-started/coding-agent'},
    ],
  },
  {
    label: 'Concepts',
    items: [
      {label: 'Overview', link: '/games/concepts/'},
      {label: 'Bundle', link: '/games/concepts/bundle'},
      {label: 'Game', link: '/games/concepts/game'},
      {label: 'Runtime and live swap', link: '/games/concepts/runtime'},
      {label: 'Recording and replay', link: '/games/concepts/recording'},
      {label: 'Platform version', link: '/games/concepts/platform-version'},
    ],
  },
  {
    label: 'Design decisions',
    items: [
      {label: 'Runtimes', link: '/games/design/runtimes'},
    ],
  },
  {
    label: 'Write games',
    items: [
      {label: 'Overview', link: '/games/write/'},
      {label: 'Game structure', link: '/games/write/game-structure'},
      {label: 'Games as Effect components', link: '/games/write/effect-model'},
      {label: 'Paper from TypeScript', link: '/games/write/paper-api'},
      {label: 'Games on Minestom', link: '/games/write/minestom', badge: preview},
      {label: 'Proxy bundles', link: '/games/write/proxy-bundles'},
      {label: 'Start servers from code', link: '/games/write/instances', badge: preview},
      {label: 'Sleep when empty', link: '/games/write/sleep', badge: preview},
    ],
  },
  {
    label: 'Local development',
    items: [
      {label: 'Overview', link: '/games/local-development/'},
      {label: 'Develop on the dev server', link: '/games/local-development/dev-server'},
      {label: 'Live swap', link: '/games/local-development/live-swap'},
      {label: 'Run the dev network', link: '/games/local-development/dev-network'},
    ],
  },
  {
    label: 'Testing',
    items: [
      {label: 'Overview', link: '/games/testing/'},
      {label: 'Test rules with Stories', link: '/games/testing/rules'},
      {label: 'Recordings and replay', link: '/games/testing/recordings'},
      {label: 'The agent loop', link: '/games/testing/agent-loop'},
      {label: 'Devtools and message logs', link: '/games/testing/devtools'},
    ],
  },
  {
    label: 'Configuration',
    items: [
      {label: 'Overview', link: '/games/configuration/'},
      {label: 'Vite plugin and configuration', link: '/games/configuration/vite-plugin'},
      {label: 'Change the platform version', link: '/games/configuration/platform-version'},
    ],
  },
  {
    label: 'Platform',
    items: [
      {label: 'Overview', link: '/games/platform/'},
      {label: 'Limits', link: '/games/platform/limits'},
      {label: 'Supported platforms', link: '/games/platform/supported-platforms'},
      {label: 'Architecture', link: '/games/platform/architecture'},
      {label: 'The real API', link: '/games/platform/real-api'},
      {label: 'Changelog', link: '/changelog/'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Overview', link: '/games/reference/'},
      {label: 'Runtime messages', link: '/games/reference/runtime-messages'},
      {label: 'SDK packages', link: '/games/reference/sdk'},
    ],
  },
  {
    label: 'Examples',
    items: [
      {label: 'Overview', link: '/games/examples/'},
      {label: 'Launcher', link: '/games/examples/launcher'},
      {label: 'Browser wall', link: '/games/examples/browser-wall'},
      {label: 'Lobby', link: '/games/examples/lobby'},
      {label: 'Friends', link: '/games/examples/friends'},
    ],
  },
  {label: 'Troubleshooting', link: '/games/troubleshooting'},
  {label: 'FAQ', link: '/games/faq'},
]

// Deployments serves every kind of bundle, games and proxy bundles alike, so it is a product of its own.
const deployments = [
  {label: 'Overview', link: '/deployments/'},
  {
    label: 'Concepts',
    items: [
      {label: 'Versions and deployments', link: '/deployments/concepts'},
      {label: 'How servers get their bundles', link: '/deployments/bundle-delivery'},
      {label: 'Hostnames and custom domains', link: '/deployments/hostnames'},
      {label: 'Controlled updates', link: '/deployments/controlled-updates', badge: planned},
    ],
  },
  // Design decisions: the Deployments group goes here.
  {
    label: 'How-to guides',
    items: [
      {label: 'Deploy a version', link: '/deployments/deploy'},
      {label: 'Roll back and undeploy', link: '/deployments/rollback'},
    ],
  },
  {
    label: 'Platform',
    items: [
      {label: 'Limits', link: '/deployments/limits'},
      {label: 'Changelog', link: '/changelog/'},
    ],
  },
]

const clients = [
  {label: 'Overview', link: '/clients/'},
  {label: 'Test with bot clients', link: '/clients/bots'},
  {label: 'Live view', link: '/clients/live-view', badge: preview},
  {label: 'Watch and share a world', link: '/clients/watch-and-share', badge: preview},
]

// Minekube Cloud: where servers run. Managed instances run on a host a network was granted (Cloud Games, the process
// host, a host of your own); Minecraft servers also run on the Akua platform, on your machines or ours. One product for
// now; its sections are at /cloud/servers/, /cloud/clusters/, /cloud/packages/ and /cloud/hosts/, so each can become a
// product of its own without moving.
const cloud = [
  {label: 'Overview', link: '/cloud/'},
  {label: 'Servers and clusters', link: '/cloud/concepts'},
  {
    label: 'Hosts',
    items: [
      {label: 'Overview', link: '/cloud/hosts/'},
      {label: 'Cloud Games', link: '/cloud/hosts/cloud-games', badge: preview},
      {label: 'Write a host', link: '/cloud/hosts/write-a-host'},
    ],
  },
  {
    label: 'Design decisions',
    items: [
      {label: 'Managed instances', link: '/cloud/design/instances'},
      {label: 'Sleep and wake', link: '/cloud/design/sleep-and-wake'},
      {label: 'Hosts', link: '/cloud/design/hosts'},
      {label: 'Cloud Games isolation', link: '/cloud/design/isolation'},
    ],
  },
  {
    label: 'Servers',
    items: [
      {label: 'Overview', link: '/cloud/servers/'},
      {label: 'Paper quick start', link: '/cloud/servers/paper-quickstart'},
      {label: 'Get players', link: '/cloud/servers/get-players'},
    ],
  },
  {
    label: 'Clusters',
    items: [
      {label: 'Overview', link: '/cloud/clusters/'},
      {label: 'Host on a cluster', link: '/cloud/clusters/network'},
      {label: 'Run on your own Kubernetes', link: '/cloud/clusters/kubernetes'},
    ],
  },
  {
    label: 'Packages',
    items: [
      {label: 'Overview', link: '/cloud/packages/'},
      {label: 'Package your game', link: '/cloud/packages/packaging'},
      {label: 'Share your game', link: '/cloud/packages/share'},
    ],
  },
  {
    label: 'Platform',
    items: [
      {label: 'Limits', link: '/cloud/limits'},
      {label: 'Plans', link: '/plans'},
      {label: 'Changelog', link: '/changelog/'},
    ],
  },
  {label: 'Troubleshooting', link: '/cloud/troubleshooting'},
]

const fundamentals = [
  {label: 'Overview', link: '/fundamentals/'},
  {
    label: "Who it's for",
    items: [
      {label: 'Overview', link: '/fundamentals/paths/'},
      {label: 'Players', link: '/fundamentals/paths/players'},
      {label: 'Game developers', link: '/fundamentals/paths/game-developers'},
      {label: 'Server and network owners', link: '/fundamentals/paths/server-owners'},
      {label: 'Hosting companies', link: '/fundamentals/paths/hosting'},
      {label: 'Plugin and SDK authors', link: '/fundamentals/paths/sdk-authors'},
      {label: 'Self-hosters and forkers', link: '/fundamentals/paths/self-hosting'},
      {label: 'AI agents and tools', link: '/fundamentals/paths/agents'},
    ],
  },
  {label: 'Concepts', link: '/fundamentals/concepts'},
  {
    label: 'Why it works this way',
    items: [
      {label: 'Overview', link: '/fundamentals/design/'},
      {label: 'Local works like remote', link: '/fundamentals/design/local-and-remote'},
      {label: 'Domains and self-hosting', link: '/fundamentals/design/domains-and-self-hosting'},
    ],
  },
  {label: 'Glossary', link: '/fundamentals/glossary'},
  {label: 'Limits', link: '/fundamentals/limits'},
  {label: 'Performance', link: '/fundamentals/performance'},
  {label: 'Open source', link: '/fundamentals/open-source'},
  {label: 'Platform updates', link: '/fundamentals/platform-updates', badge: planned},
]

// The Minekube API is a reference, not a product of its own capability. Its reference generated from the HttpApi
// definitions, by product, is to come.
const api = [
  {label: 'The Minekube API', link: '/api/'},
  {label: 'Limits and errors', link: '/api/limits'},
]

const cli = [{label: 'CLI reference', link: '/cli/'}]

export type SidebarItem = {
  label: string
  link?: string
  badge?: {text: string; variant?: string}
  attrs?: Record<string, string>
  collapsed?: boolean
  items?: SidebarItem[]
}

const allSidebars: Record<string, SidebarItem[]> = {
  connect, networks, relays, gate, geyserite, vivianite, games, clients, deployments, cloud, identity, accounts, fundamentals, api, cli,
}

/** A sidebar without the pages that are switched off with Minekube Games, and without the groups that leaves empty. */
const shown = (items: SidebarItem[]): SidebarItem[] => items.flatMap((item) => {
  if (!item.items) return item.link && withoutGames(item.link) ? [] : [item]
  const rest = shown(item.items)
  return rest.length ? [{...item, items: rest}] : []
})

/** Each product's sidebar, by its id in the directory (src/directory.ts). */
export const sidebars: Record<string, SidebarItem[]> = gamesOn() ? allSidebars
  : Object.fromEntries(Object.entries(allSidebars).filter(([id]) => !withoutGames(`/${id}`)).map(([id, items]) => [id, shown(items)]))

/** A page's link as a page id: no leading or trailing slash. */
export const pageId = (link: string) => link.replace(/^\/|\/$/g, '')

/** Every group of every sidebar that has pages, nested groups after their parent; each product's sidebar is one too. */
const groupsOf = (items: SidebarItem[]): SidebarItem[] => items.flatMap((item) => (item.items ? [item, ...groupsOf(item.items)] : []))
const groups = groupsOf(Object.entries(sidebars).map(([label, items]) => ({label, items})))

/**
 * What a DirectoryListing lists, like Cloudflare's: the pages of the section whose Overview is `of`, in sidebar order.
 * A nested group is one entry, linking to its Overview, or its own pages when it has none. When `of` is a page of its
 * own, the listing is that page. Undefined when no sidebar has the page.
 */
export function directoryListing(of: string): SidebarItem[] | undefined {
  const isPage = (item: SidebarItem) => item.link !== undefined && pageId(item.link) === pageId(of)
  const items = groups.find((group) => group.items?.some(isPage))?.items
  if (!items) return
  const own = items.filter(isPage)
  if (own.some((item) => item.label !== 'Overview')) return own
  return items.flatMap((item) => {
    if (item.items) {
      const overview = item.items.find((page) => page.label === 'Overview' && page.link)
      // a group without an Overview of its own, such as Platform, lists its pages here
      return overview ? [{...overview, label: item.label}] : item.items.filter((page) => page.link?.startsWith('/'))
    }
    return item.link === undefined || isPage(item) || item.label === 'Overview' ? [] : [item]
  })
}
