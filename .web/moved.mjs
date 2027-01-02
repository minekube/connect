// Where pages of the site used to be. worker.mjs answers the old addresses with a permanent redirect, and links in the
// content that still use an old address get the new one during the build (src/plugins/markdown.mjs, src/plugins/llms.ts),
// so a bot or an old habit that writes /guide/... keeps working.
// Plain data and functions: this file runs in the Worker, in the build and in the checks.

export const siteOrigin = 'https://minekube.com'

// Docs pages by their old path, without a trailing slash, to their address today: no chains, never another old path.
// The docs of Connect were at /guide/ and keep their names at /connect/, so they need no entry (see movedPath).
const pages = {
  '/games/network': '/cloud/clusters/network',
  '/games/kubernetes': '/cloud/clusters/kubernetes',
  '/games/packaging': '/cloud/packages/packaging',
  '/games/share': '/cloud/packages/share',
  '/games/get-players': '/cloud/servers/get-players',
  '/games/paper-quickstart': '/cloud/servers/paper-quickstart',
  '/games/hosting': '/cloud/',
  '/games/hosting/network': '/cloud/clusters/network',
  '/games/hosting/kubernetes': '/cloud/clusters/kubernetes',
  '/games/hosting/packaging': '/cloud/packages/packaging',
  '/games/hosting/share': '/cloud/packages/share',
  '/games/hosting/get-players': '/cloud/servers/get-players',
  '/games/hosting/paper-quickstart': '/cloud/servers/paper-quickstart',
  '/games/game-structure': '/games/write/game-structure',
  '/games/paper-api': '/games/write/paper-api',
  '/games/network-bundles': '/games/write/proxy-bundles',
  '/games/write/network-bundles': '/games/write/proxy-bundles',
  '/games/examples/lobby-network': '/games/examples/lobby',
  '/games/devtools': '/games/testing/devtools',
  '/games/labels': '/networks/labels',
  '/games/deploy': '/deployments/',
  '/games/versions-and-deployments/publish': '/deployments/deploy',
  '/games/cli': '/cli/',
  '/games/platforms': '/games/platform/supported-platforms',
  '/games/how-it-works': '/games/platform/',
  '/games/how-it-works/architecture': '/games/platform/architecture',
  '/games/how-it-works/real-api': '/games/platform/real-api',
  '/games/how-it-works/typescript-and-effect': '/games/write/effect-model',
  '/games/how-it-works/live-swap': '/games/local-development/live-swap',
  '/games/how-it-works/networks': '/networks/network-model',
  '/games/how-it-works/connectivity': '/relays/connectivity',
  '/games/how-it-works/decisions': '/games/design/runtimes',
  '/guide/networks/concepts/registry': '/api/',
  '/guide/networks': '/networks/',
  '/guide/networks/get-started': '/networks/get-started',
  '/guide/networks/concepts': '/networks/concepts/',
  '/guide/networks/concepts/network': '/networks/concepts/network',
  '/guide/networks/concepts/entry-and-routing': '/networks/concepts/entry-and-routing',
  '/guide/networks/concepts/joining': '/networks/concepts/joining',
  '/guide/networks/concepts/connector': '/networks/concepts/connector',
  '/guide/networks/labels': '/networks/labels',
  '/guide/networks/network-model': '/networks/network-model',
  '/guide/networks/create-a-network': '/networks/create-a-network',
  '/guide/networks/let-servers-in': '/networks/let-servers-in',
  '/guide/networks/connector-json': '/networks/connector-json',
  '/guide/networks/concepts/relay': '/relays/',
  '/guide/networks/connectivity': '/relays/connectivity',
  '/guide/networks/self-host': '/relays/self-host',
  '/guide/networks/concepts/instance': '/identity/instances',
  '/guide/networks/instance-tokens': '/identity/instance-tokens',
  '/guide/networks/concepts/account': '/accounts/',
  '/guide/networks/concepts/api': '/api/',
  '/games/versions-and-deployments': '/deployments/',
  '/games/concepts/versions-and-deployments': '/deployments/concepts',
  '/games/versions-and-deployments/deploy': '/deployments/deploy',
  '/games/versions-and-deployments/rollback': '/deployments/rollback',
  '/games/versions-and-deployments/bundle-delivery': '/deployments/bundle-delivery',
  '/games/versions-and-deployments/controlled-updates': '/deployments/controlled-updates',
  '/games/versions-and-deployments/hostnames': '/deployments/hostnames',
  '/games/versions-and-deployments/platform-updates': '/fundamentals/platform-updates',
  '/games/versions-and-deployments/vite-plugin': '/games/configuration/vite-plugin',
  '/games/versions-and-deployments/platform-version': '/games/configuration/platform-version',
  '/games/testing/bots': '/clients/bots',
  '/games/local-development/live-view': '/clients/live-view',
  '/games/local-development/watch-and-share': '/clients/watch-and-share',
  '/games/reference/cli': '/cli/',
  '/games/glossary': '/fundamentals/glossary',
  '/games/platform/performance': '/fundamentals/performance',
  '/games/platform/open-source': '/fundamentals/open-source',
  '/games/platform/decisions': '/games/design/runtimes',
  '/cloud/paper-quickstart': '/cloud/servers/paper-quickstart',
  '/cloud/get-players': '/cloud/servers/get-players',
  '/cloud/network': '/cloud/clusters/network',
  '/cloud/kubernetes': '/cloud/clusters/kubernetes',
  '/cloud/packaging': '/cloud/packages/packaging',
  '/cloud/share': '/cloud/packages/share',
  '/overview': '/fundamentals/',
  '/concepts': '/fundamentals/concepts',
}

// The start of Connect's docs, and pages that were under /guide/ and did not go to /connect/.
const guide = {
  '/guide': '/connect/overview',
  '/guide/games': '/games/',
  '/guide/changelog': '/changelog/',
  // include fragments that were public pages until they became _-prefixed
  '/guide/includes/downloads': '/connect/downloads',
  '/guide/includes/joining': '/connect/joining',
}

// Other addresses people use that are no page of their own.
const others = {
  '/credits': '/blog/minekube-and-akua',
  '/pricing': '/plans',
  '/docs': '/products',
  '/.well-known/llms.txt': '/llms.txt',
  '/.well-known/llms-full.txt': '/llms-full.txt',
  '/sitemap.xml': '/sitemap-index.xml',
}

// Hosts the site had before, with the pages that were something else there than they are on minekube.com today.
export const oldHosts = {
  'connect.minekube.com': {pages: {'/': '/connect/', '/games': '/cloud/', '/guide/games': '/cloud/', '/games/overview': '/cloud/concepts'}},
  'www.minekube.com': {pages: {}},
  'minekube.dev': {pages: {}},
  'www.minekube.dev': {pages: {}},
}

const moved = new Map(Object.entries({...pages, ...guide, ...others}))

/** The address today of a page that was at `path` (no trailing slash, no .html or .md), or undefined when it did not move. */
export function movedPath(path) {
  const to = moved.get(path)
  if (to) return to
  if (/^\/browser(\/|$)/.test(path)) return '/connect/advertising#browser-hub'
  return path.startsWith('/guide/') ? path.replace('/guide/', '/connect/') : undefined
}

const oldOrigin = /^https?:\/\/connect\.minekube\.com(?=[/?#]|$)/

/**
 * A link in the content as it should be today: an address of the site itself without its origin, and a page that moved at
 * its new place. Everything else stays as it is.
 */
export function currentHref(href) {
  let link = href
  if (oldOrigin.test(link)) {
    // the home page there was the landing page of Connect, and the Games pages were about hosting
    const [, path, rest] = link.replace(oldOrigin, '').match(/^([^?#]*)(.*)$/)
    link = (oldHosts['connect.minekube.com'].pages[path.replace(/(.)\/+$/, '$1') || '/'] ?? path) + rest
  } else if (link.startsWith(siteOrigin + '/')) link = link.slice(siteOrigin.length)
  if (!/^\/(?!\/)/.test(link) || link.startsWith('/.well-known/')) return href
  const [, path, rest] = link.match(/^([^?#]*)(.*)$/)
  const md = path.endsWith('.md')
  const page = path.replace(/(\/index)?\.html$|\.md$/, '').replace(/(.)\/+$/, '$1')
  const to = movedPath(page)
  if (!to) return link
  return (md ? to.replace(/\/$/, '') + '.md' : to) + rest
}
