// Cloudflare Worker configuration for the docs site. astro.config.mjs passes it inline to
// @cloudflare/vite-plugin, which writes dist/<worker>/wrangler.json during `astro build`;
// `wrangler deploy` then deploys that build. There is no wrangler.jsonc.
//
// CONNECT_DOCS_TARGET picks the Worker: unset or "production" builds minekube.com, which also answers on the
// old connect.minekube.com and redirects it there; "canary" builds the isolated connect-docs-canary.minekube.com Worker.

const targets = {
  production: {name: 'connect-minekube-worker', hostnames: ['minekube.com', 'connect.minekube.com']},
  canary: {name: 'connect-minekube-worker-canary', hostnames: ['connect-docs-canary.minekube.com']},
}

// Every request reaches worker.mjs before Static Assets: it redirects the old connect.minekube.com host
// path for path, owns every redirect of the site (so there is no public/_redirects), makes .html URLs
// canonical, gives the .md routes their content type and serves the branded 404.
const runWorkerFirst = true

export function docsTarget(target = process.env.CONNECT_DOCS_TARGET || 'production') {
  if (!Object.hasOwn(targets, target)) throw new Error(`CONNECT_DOCS_TARGET must be one of ${Object.keys(targets).join(', ')}, got "${target}"`)
  return target
}

export function workerConfig(target) {
  const {name, hostnames} = targets[docsTarget(target)]
  return {
    name,
    main: './worker.mjs',
    compatibility_date: '2026-08-07',
    workers_dev: false,
    preview_urls: false,
    routes: hostnames.map((pattern) => ({pattern, custom_domain: true})),
    assets: {binding: 'ASSETS', run_worker_first: runWorkerFirst},
    // the plugin bundles worker.mjs into one file; nothing else in dist/worker/ is a Worker module
    find_additional_modules: false,
  }
}
