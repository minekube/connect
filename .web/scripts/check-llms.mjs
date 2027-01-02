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

// the build knows whether it has Minekube Games (games-switch.mjs)
const games = JSON.parse(read('worker/wrangler.json')).vars.MINEKUBE_GAMES === 'on'
const index = read('llms.txt')
const full = read('llms-full.txt')
const joining = read('connect/joining.md')
const bedrock = read('connect/bedrock.md')
const offline = read('connect/offline-mode.md')

for (const [file, content, required] of [
  ['llms.txt', index, ['# Minekube', 'https://minekube.com/connect/joining.md', 'https://minekube.com/gate/quick-start.md', ...(games ? ['https://minekube.com/games/quick-start.md'] : [])]],
  ['llms-full.txt', full, ['## Who Can Join', '## Allowing Offline Java on an Endpoint']],
  ['connect/joining.md', joining, ['Stable native Bedrock/XUID-derived profile', 'Bedrock client without valid Microsoft/Xbox authentication']],
  ['connect/bedrock.md', bedrock, ['without owning or linking Java Edition', 'stable profile derived from the verified Bedrock XUID']],
  ['connect/offline-mode.md', offline, ['cracked.minekube.com', 'allowOfflineModePlayers: true']],
  ['gate.md', read('gate.md'), ['# Gate', 'curl -fsSL https://gate.minekube.com/install | bash', 'https://minekube.com/gate/overview', '## Many networks behind one port', '> Diagram: ']],
  ['gate/quick-start.md', read('gate/quick-start.md'), ['gate config -t simple -w', 'https://minekube.com/gate/install/binaries']],
  ['gate/config.md', read('gate/config.md'), ['versionName:', 'builtinCommandRefusedMessage:', 'brandSuffix:']],
  ['geyserite.md', read('geyserite.md'), ['# Geyserite', 'https://github.com/minekube/geyserite/releases/latest/download/geyserite-paper.jar', 'https://minekube.com/geyserite/downloads']],
  ['geyserite/overview.md', read('geyserite/overview.md'), ['# Geyserite overview', 'https://github.com/minekube/geyserite/releases/latest/download/geyserite-paper.jar', '## Which one do I need?']],
  ['geyserite/downloads.md', read('geyserite/downloads.md'), ['geyserite-windows-amd64.exe)', 'geyserite-fabric.jar)']],
  ['vivianite.md', read('vivianite.md'), ['# Vivianite', 'https://github.com/minekube/vivianite/releases/latest/download/vivianite-linux-amd64-musl', 'https://minekube.com/vivianite/downloads']],
  ['vivianite/overview.md', read('vivianite/overview.md'), ['# Vivianite overview', '## Which one do I need?']],
  ['vivianite/downloads.md', read('vivianite/downloads.md'), ['vivianite-windows-amd64.exe)', 'vivianite-linux-arm64-musl)']],
  ...(games ? [
    ['games.md', read('games.md'), ['# Minekube Games: ', '> Diagram: ', 'mk init']],
    ['games/quick-start.md', read('games/quick-start.md'), ['https://minekube.com/install']],
    ['games/get-started.md', read('games/get-started.md'), ['- [Quick start](https://minekube.com/games/quick-start)']],
  ] : []),
  ['cloud/concepts.md', read('cloud/concepts.md'), ['# ']],
  ['products.md', read('products.md'), ['## Proxy', '- [Geyserite](https://minekube.com/geyserite/)', ...(games ? ['(Preview)'] : [])]],
  ['install', read('install'), ['#!/usr/bin/env bash', 'https://github.com/minekube/minekube/releases']],
  ['install.ps1', read('install.ps1'), ['https://github.com/minekube/minekube/releases']],
]) {
  for (const expected of required) assertIncludes(content, expected, file)
  assertNotIncludes(content, '<!--@include:', file)
}

for (const excluded of [
  '/changelog/2026-',
  '/changelog/post/',
  '/connect/downloads.md',
  '/connect/includes/',
  '/guide/',
]) {
  assertNotIncludes(index, excluded, 'llms.txt')
}

for (const match of index.matchAll(/\(https:\/\/minekube\.com(\/[^)#?]+\.md)/g)) {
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
  // Astro may have kept a page from a draft build (src/draft.mjs)
  if (process.env.CONNECT_DOCS_DRAFT !== '1' && /mk-placeholder not-content|Draft: not released yet/.test(content)) throw new Error(`${file} is from a draft. Build again with: bunx astro build --force`)
  if (content.includes('<!--@number')) throw new Error(`${file} contains an unfilled @number`)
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
