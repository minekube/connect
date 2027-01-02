// The switch for Minekube Games, MINEKUBE_GAMES=on or off at build time. Off is the default, as long as the product isn't
// ready. Off hides Minekube Games and everything that only works with it, the `mk` CLI and the Minekube plugin: the pages
// below are not built, nothing on the site names or links them, and their addresses lead to another page with a 302. The
// content stays in the repository, and "on" brings all of it back. README.md, "Minekube Games", says how to turn it on.
// Plain data and functions: this file runs in the Worker, in the build, in the browser and in the checks.

/** Whether Minekube Games is on. */
export function gamesOn(value = globalThis.process?.env?.MINEKUBE_GAMES) {
  const position = value || 'off'
  if (position !== 'on' && position !== 'off') throw new Error(`MINEKUBE_GAMES must be on or off, got "${position}"`)
  return position === 'on'
}

/** The pages that belong to Minekube Games, each with everything under it, and the page that is next best without them. */
export const gamesPages = {
  '/games': '/',
  '/clients': '/',
  '/deployments': '/',
  '/cli': '/',
  '/api': '/',
  '/philosophy': '/',
  '/fundamentals': '/products',
  '/networks': '/connect/',
  '/relays': '/connect/tunnels',
  '/identity': '/connect/',
  '/accounts': '/connect/',
  '/cloud/hosts': '/cloud/',
  '/cloud/design': '/cloud/',
  '/cloud/limits': '/cloud/',
  '/cloud/troubleshooting': '/cloud/',
}

/** The page to show instead of a page of Minekube Games while it is off, or undefined for a page that is always there. */
export function withoutGames(path) {
  const page = path.replace(/[?#].*$/, '').replace(/(\/index)?\.(html|md)$/, '').replace(/\/+$/, '')
  for (const [games, instead] of Object.entries(gamesPages)) if (page === games || page.startsWith(`${games}/`)) return instead
}

const marker = /^\s*(<!--|\{\/\*|#) games: (on|off|end) ?(?:-->|\*\/\})?\s*$/

// Markdown as it reads in one position of the switch. The lines after <!-- games: on --> are only there when it is on, the
// lines after <!-- games: off --> only when it is off, until <!-- games: end -->. In MDX a marker is {/* games: on */}, in
// frontmatter # games: on. Lines for "off" are comments in frontmatter, so that it stays valid YAML with each key once.
export function forGames(source, on = gamesOn()) {
  if (!source.includes('games: end')) return source
  let only, comment
  const lines = source.split('\n').flatMap((line) => {
    const [, style, mark] = line.match(marker) ?? []
    if (mark) [only, comment] = mark === 'end' ? [] : [mark, style === '#']
    if (mark || (only && only !== (on ? 'on' : 'off'))) return []
    return only === 'off' && comment ? line.replace(/^(\s*)# /, '$1') : line
  })
  if (only) throw new Error(`"games: ${only}" has no "games: end"`)
  return lines.join('\n')
}
