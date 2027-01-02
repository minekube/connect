// Checks the build in dist/ for the position of the switch for Minekube Games it was built in (games-switch.mjs). Off: no
// file names Minekube Games or what only works with it, and nothing links a page of it. On: every page is there again.
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { gamesOn, gamesPages, withoutGames } from '../games-switch.mjs'
import { dist, games } from './built-site.mjs'

const expected = process.env.MINEKUBE_GAMES
if (expected && gamesOn(expected) !== games) throw new Error(`dist/ was built with Minekube Games ${games ? 'on' : 'off'}, not ${expected}`)

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name).slice(dist.length))
  // the Worker knows the old addresses, and the installers of the CLI go on being served, without a link to them
  .filter((file) => !file.startsWith('/worker/') && !['/install', '/install.ps1'].includes(file))
const errors = []

if (games) {
  for (const page of Object.keys(gamesPages)) if (!files.some((file) => file === `${page}.html` || file === `${page}/index.html` || file.startsWith(`${page}/`))) errors.push(`${page} is missing`)
  for (const [file, text] of [['/index.html', 'Minekube Games'], ['/llms.txt', 'Minekube Games'], ['/sitemap-0.xml', '/games/']]) {
    if (!readFileSync(join(dist, file), 'utf8').includes(text)) errors.push(`${file} has no ${text}`)
  }
} else {
  const words = /minekube games|cloud games|minekube plugin|@minekube\/|github\.com\/minekube\/minekube\b|(?<!gate\.)minekube\.com\/install\b|(?<![\w-])mk (?:init|add|dev|build|check|deploy|server|client|daemon|login|network|instances|hosts|api)\b/gi
  const addresses = /(?:\b(?:href|src|content|link|url)=|["'(\s>])(?:https:\/\/(?:www\.|connect\.)?minekube\.com)?(\/[a-z][\w./-]*)/g
  for (const file of files) {
    if (withoutGames(file)) errors.push(`${file} is a page of Minekube Games`)
    if (!/\.(html|md|txt|xml|rss|js|css|json|svg)$/.test(file)) continue
    const text = readFileSync(join(dist, file), 'utf8')
    for (const [word] of text.matchAll(words)) errors.push(`${file} says "${word}"`)
    // the script of the search has the table of old addresses, to correct what the index still has
    if (!file.endsWith('.js')) for (const [, path] of text.matchAll(addresses)) if (withoutGames(path)) errors.push(`${file} has the address ${path}`)
  }
}

if (errors.length) {
  console.error([...new Set(errors)].join('\n'))
  process.exitCode = 1
} else console.log(`Minekube Games is ${games ? 'on, with all of its pages' : 'off, and nowhere'} in ${files.length} files.`)
