import {fileURLToPath} from 'node:url'
import {existsSync, readdirSync, readFileSync} from 'node:fs'
import {join, resolve} from 'node:path'

const root = new URL('..', import.meta.url)
const dist = resolve(fileURLToPath(root), 'dist')

function read(path) {
  const file = resolve(dist, path)
  if (!existsSync(file)) throw new Error(`Missing generated LLM route: ${path}`)
  return readFileSync(file, 'utf8')
}

function assertIncludes(content, expected, file) {
  if (!content.includes(expected)) {
    throw new Error(`${file} is missing generated LLM content: ${expected}`)
  }
}

function assertNotIncludes(content, unexpected, file) {
  if (content.includes(unexpected)) {
    throw new Error(`${file} contains unexpected generated LLM content: ${unexpected}`)
  }
}

const index = read('llms.txt')
const full = read('llms-full.txt')
const joining = read('guide/joining.md')
const bedrock = read('guide/bedrock.md')
const offline = read('guide/offline-mode.md')

for (const [file, content, required] of [
  ['llms.txt', index, ['# Minekube', '## Minekube Connect', '## Minekube Games', 'https://minekube.com/guide/joining.md', 'https://minekube.com/games/quick-start.md']],
  ['llms-full.txt', full, ['## Who Can Join', '## Allowing Offline Java on an Endpoint']],
  ['guide/joining.md', joining, ['Stable native Bedrock/XUID-derived profile', 'Bedrock client without valid Microsoft/Xbox authentication']],
  ['guide/bedrock.md', bedrock, ['without owning or linking Java Edition', 'stable profile derived from the verified Bedrock XUID']],
  ['guide/offline-mode.md', offline, ['cracked.minekube.com', 'allowOfflineModePlayers: true']],
  ['games.md', read('games.md'), ['# Minekube Games: Change your game while you play', '## Start in three commands', 'bun add -g https://github.com/minekube/minekube/releases/latest/download/minekube-cli.tgz', 'mk init my-game', '## How it works']],
  ['games/overview.md', read('games/overview.md'), ['# Minekube Games overview', '> Diagram: You or your coding agent save src/game.ts', '[Quick start](https://minekube.com/games/quick-start)']],
  ['games/hosting/network.md', read('games/hosting/network.md'), ['# Host your network', 'akua clusters get-credentials']],
]) {
  for (const expected of required) assertIncludes(content, expected, file)
  assertNotIncludes(content, '<!--@include:', file)
}

for (const excluded of [
  '/changelog/2026-',
  '/guide/downloads.md',
  '/guide/includes/',
]) {
  assertNotIncludes(index, excluded, 'llms.txt')
}

for (const match of index.matchAll(/\(https:\/\/connect\.minekube\.com(\/[^)#?]+\.md)/g)) {
  const output = match[1].slice(1)
  if (!existsSync(resolve(dist, output))) {
    throw new Error(`llms.txt points to a missing generated Markdown route: ${match[1]}`)
  }
}

// Every generated Markdown file: a heading keeps the space after its hashes (outside code fences), and no
// `data-icon` placeholder survives into any page or Markdown file (the icon fill in src/plugins/markdown.mjs missed it).
const outputs = readdirSync(dist, {recursive: true}).map(String).filter((file) => /\.(md|html)$/.test(file) || file === 'llms-full.txt')
for (const file of outputs) {
  const content = readFileSync(join(dist, file), 'utf8')
  if (content.includes('data-icon=')) throw new Error(`${file} contains an unfilled data-icon placeholder`)
  if (file.endsWith('.html')) continue
  let fence = null
  for (const [i, line] of content.split('\n').entries()) {
    const marker = line.match(/^\s*(`{3,}|~{3,})/)?.[1]
    if (marker && (!fence || marker[0] === fence[0] && marker.length >= fence.length)) fence = fence ? null : marker
    else if (!fence && /^#{1,6}[^#\s]/.test(line)) throw new Error(`${file}:${i + 1} has a heading without a space after its hashes: ${line}`)
  }
}

console.log('Generated LLM routes passed.')
