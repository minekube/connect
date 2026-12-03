// Cloudflare Worker configuration for the docs site. astro.config.mjs passes it inline to
// @cloudflare/vite-plugin, which writes dist/<worker>/wrangler.json during `astro build`;
// `wrangler deploy` then deploys that build. There is no wrangler.jsonc.
//
// CONNECT_DOCS_TARGET picks the Worker: unset or "production" builds connect.minekube.com,
// "canary" builds the isolated connect-docs-canary.minekube.com Worker.

const targets = {
  production: {name: 'connect-minekube-worker', hostname: 'connect.minekube.com'},
  canary: {name: 'connect-minekube-worker-canary', hostname: 'connect-docs-canary.minekube.com'},
}

// Paths the Worker handles before Static Assets: canonical .html redirects, the
// guide/changelog trees (Markdown content type), /discord and the Bedrock metadata proxy.
export const runWorkerFirst = [
  '/*.html',
  '/guide/*',
  '/changelog/*',
  '/discord',
  '/discord/',
  '/.well-known/minekube-connect/*',
]

export function workerConfig(target = process.env.CONNECT_DOCS_TARGET || 'production') {
  const {name, hostname} = targets[target] ?? {}
  if (!name) throw new Error(`CONNECT_DOCS_TARGET must be one of ${Object.keys(targets).join(', ')}, got "${target}"`)
  return {
    name,
    main: './worker.mjs',
    compatibility_date: '2026-08-07',
    workers_dev: false,
    preview_urls: false,
    routes: [{pattern: hostname, custom_domain: true}],
    assets: {binding: 'ASSETS', run_worker_first: runWorkerFirst},
  }
}
