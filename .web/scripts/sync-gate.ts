// Copies the files of the Gate repository that the pages under /gate/ show (config templates, examples, the API
// definition) into src/gate-files, under the same paths. Which files that are, the pages say themselves:
// `<!--@include: @gate/config.yml-->`. Never edit the copies, change them in the Gate repository.
//
//   bun run sync:gate ../../gate           copies them from a checkout of Gate
//   bun run sync:gate ../../gate --check   only says which ones differ, and fails if there are any
import {execFileSync} from 'node:child_process'
import {cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs'
import {dirname, join, resolve} from 'node:path'

const [checkout, flag] = process.argv.slice(2)
if (!checkout || !existsSync(join(checkout, 'gate.go'))) {
  console.error('Usage: bun run sync:gate <checkout of github.com/minekube/gate> [--check]')
  process.exit(2)
}
const web = resolve(import.meta.dirname, '..')
const pages = join(web, 'src/content/docs/gate')
const copies = join(web, 'src/gate-files')
// names the commit of Gate that the copies are from
const stamp = 'COMMIT'

const files = (dir: string) =>
  existsSync(dir) ? readdirSync(dir, {recursive: true, withFileTypes: true}).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name)) : []
const wanted = new Set(
  files(pages).filter((f) => /\.mdx?$/.test(f))
    .flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/@include:\s*@gate\/(.+?)\s*-->/g)].map((m) => m[1])),
)
const missing = [...wanted].filter((f) => !existsSync(join(checkout, f)))
if (missing.length) {
  console.error(`Gate has no longer:\n${missing.join('\n')}\nThe pages that show them have to change first.`)
  process.exit(1)
}

const same = (f: string) => existsSync(join(copies, f)) && readFileSync(join(copies, f)).equals(readFileSync(join(checkout, f)))
const changed = [...wanted].filter((f) => !same(f))
const extra = files(copies).map((f) => f.slice(copies.length + 1)).filter((f) => f !== stamp && !wanted.has(f))

if (flag === '--check') {
  const differ = [...changed, ...extra]
  console.log(differ.length ? `Different from Gate:\n${differ.join('\n')}` : `All ${wanted.size} files are the same as in Gate.`)
  process.exit(differ.length ? 1 : 0)
}
for (const f of extra) rmSync(join(copies, f))
for (const f of changed) {
  mkdirSync(dirname(join(copies, f)), {recursive: true})
  cpSync(join(checkout, f), join(copies, f))
}
// the commit stays as it was if nothing changed, so that there is no change to commit for it
if (changed.length || extra.length) writeFileSync(join(copies, stamp), execFileSync('git', ['-C', checkout, 'rev-parse', 'HEAD'], {encoding: 'utf8'}))
console.log(changed.length || extra.length ? `Copied ${changed.length}, removed ${extra.length}:\n${[...changed, ...extra].join('\n')}` : 'Nothing has changed.')
