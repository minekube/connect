// Cloudflare Worker configuration for the docs site. astro.config.mjs passes it inline to
// @cloudflare/vite-plugin, which writes dist/<worker>/wrangler.json during `astro build`;
// `wrangler deploy` then deploys that build. There is no wrangler.jsonc.
//
// CONNECT_DOCS_TARGET picks the Worker: unset or "production" builds minekube.com,
// "canary" builds the isolated connect-docs-canary.minekube.com Worker.
//
// CONNECT_OLD_HOSTS says what the addresses the site had before (moved.mjs) do with a page: unset or "redirect" sends it to
// minekube.com, "serve" answers it there, for the time in which minekube.com is not this Worker's yet. The deployment
// (.github/workflows/docs-deploy.yml) takes it from the repository variable of that name, and "serve" without one.
//
// The custom domains and the route of minekube.com/* are set up in the Cloudflare dashboard and not here: the token of
// the deployment may only change the two Workers, and wrangler leaves domains as they are that the configuration
// doesn't name.

const targets = {
  production: 'connect-minekube-worker',
  canary: 'connect-minekube-worker-canary',
}

// The Worker answers every path, because every page redirects on the old hosts, and sends the rest on to Static Assets.
// Files that are the same on every host go to Static Assets without it.
const runWorkerFirst = ['/*', '!/_astro/*', '!/images/*', '!/films/*']

/** Whether a path reaches worker.mjs before Static Assets. */
export const isWorkerFirst = (path) => !runWorkerFirst.some((pattern) => pattern.startsWith('!') && path.startsWith(pattern.slice(1, -1)))

function oldHosts(mode = process.env.CONNECT_OLD_HOSTS || 'redirect') {
  if (!['redirect', 'serve'].includes(mode)) throw new Error(`CONNECT_OLD_HOSTS must be redirect or serve, got "${mode}"`)
  return mode
}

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
    vars: {OLD_HOSTS: oldHosts()},
    assets: {binding: 'ASSETS', run_worker_first: runWorkerFirst},
    // the plugin bundles worker.mjs into one file; nothing else in dist/worker/ is a Worker module
    find_additional_modules: false,
  }
}
