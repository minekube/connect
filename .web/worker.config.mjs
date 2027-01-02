// Cloudflare Worker configuration for the docs site. astro.config.mjs passes it inline to
// @cloudflare/vite-plugin, which writes dist/<worker>/wrangler.json during `astro build`;
// `wrangler deploy` then deploys that build. There is no wrangler.jsonc.
//
// CONNECT_DOCS_TARGET picks the Worker: unset or "production" builds connect.minekube.com,
// "canary" builds the isolated connect-docs-canary.minekube.com Worker.
//
// These custom domains are set up in the Cloudflare dashboard and not here: the token of the deployment may only change
// the two Workers, and wrangler leaves domains as they are that the configuration doesn't name.

const targets = {
  production: 'connect-minekube-worker',
  canary: 'connect-minekube-worker-canary',
}

// Paths the Worker handles before Static Assets: canonical .html redirects, the
// docs and changelog trees (Markdown content type), the interim /browser redirect,
// /discord and the Bedrock metadata proxy.
const runWorkerFirst = [
  '/*.html',
  '/guide/*',
  '/games/*',
  '/gate/*',
  '/geyserite/*',
  '/vivianite/*',
  '/changelog/*',
  '/browser',
  '/browser/*',
  '/discord',
  '/discord/',
  '/.well-known/minekube-connect/*',
]

export function docsTarget(target = process.env.CONNECT_DOCS_TARGET || 'production') {
  if (!Object.hasOwn(targets, target)) throw new Error(`CONNECT_DOCS_TARGET must be one of ${Object.keys(targets).join(', ')}, got "${target}"`)
  return target
}

export function workerConfig(target) {
  return {
    name: targets[docsTarget(target)],
    main: './worker.mjs',
    compatibility_date: '2026-08-07',
    workers_dev: false,
    preview_urls: false,
    assets: {binding: 'ASSETS', run_worker_first: runWorkerFirst},
    // the plugin bundles worker.mjs into one file; nothing else in dist/worker/ is a Worker module
    find_additional_modules: false,
  }
}
