// Cloudflare Worker configuration for the docs site. astro.config.mjs passes it inline to
// @cloudflare/vite-plugin, which writes dist/<worker>/wrangler.json during `astro build`;
// `wrangler deploy` then deploys that build. There is no wrangler.jsonc.
//
// CONNECT_DOCS_TARGET picks the Worker: unset or "production" builds minekube.com,
// "canary" builds the isolated connect-docs-canary.minekube.com Worker.
//
// CONNECT_OLD_HOSTS is the stage of the move to minekube.com (README.md, "The move to minekube.com"):
//   serve     connect.minekube.com shows the site itself. The default, for the time in which minekube.com is not this
//             Worker's yet: that site and this one would send each other the same pages in a loop.
//   try       connect.minekube.com sends its pages to minekube.com with a 302 that nobody keeps.
//   redirect  the move is accepted: every redirect is a 301, kept for an hour.
// It is built into the Worker, so a new value does nothing until the next deployment.
//
// The custom domains and the route of minekube.com/* are set up in the Cloudflare dashboard and not here: the token of
// the deployment may only change the two Workers, and wrangler leaves domains as they are that the configuration
// doesn't name.

// MINEKUBE_GAMES is the switch for Minekube Games, off or on (games-switch.mjs), and built into the Worker as well.

import {gamesOn} from './games-switch.mjs'

const targets = {
  production: 'connect-minekube-worker',
  canary: 'connect-minekube-worker-canary',
}

// The Worker answers every path, because every page redirects on the old hosts, and sends the rest on to Static Assets.
// Files that are the same on every host go to Static Assets without it.
const runWorkerFirst = ['/*', '!/_astro/*', '!/images/*', '!/films/*']

/** Whether a path reaches worker.mjs before Static Assets. */
export const isWorkerFirst = (path) => !runWorkerFirst.some((pattern) => pattern.startsWith('!') && path.startsWith(pattern.slice(1, -1)))

function oldHosts(mode = process.env.CONNECT_OLD_HOSTS || 'serve') {
  if (!['serve', 'try', 'redirect'].includes(mode)) throw new Error(`CONNECT_OLD_HOSTS must be serve, try or redirect, got "${mode}"`)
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
    vars: {OLD_HOSTS: oldHosts(), MINEKUBE_GAMES: gamesOn() ? 'on' : 'off'},
    assets: {binding: 'ASSETS', run_worker_first: runWorkerFirst},
    // the plugin bundles worker.mjs into one file; nothing else in dist/worker/ is a Worker module
    find_additional_modules: false,
  }
}
