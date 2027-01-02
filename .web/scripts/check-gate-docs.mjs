// Facts about Gate that its pages must go on saying. Each one answers a question that came up in support, or keeps
// people from a setting that Geyser or Gate silently ignores. Came with the docs from the Gate repository, which
// still checks that its config templates and its code fit to them.
import {readFileSync} from 'node:fs'
import {join, resolve} from 'node:path'

const pages = resolve(import.meta.dirname, '../src/content/docs/gate')
const problems = []
const read = (page) => readFileSync(join(pages, page), 'utf8')
const says = (page, facts) => {
  const text = read(page)
  for (const fact of facts) if (!text.includes(fact)) problems.push(`gate/${page} no longer says: ${fact}`)
}

// the keys of the config, with what an operator has to know about them
says('config/index.md', [
  '## Server List Appearance', 'versionName:', '**`versionName`** (v0.77.0 and newer)',
  "Empty (the default) advertises Gate's supported version range",
  'The advertised `protocol` and the set of client versions',
  '## Server Brand (Debug Screen)', 'brandSuffix: " (My Network)"', 'brandSuffix: ""', 'Left unset it keeps',
  '` (Gate by Minekube)`', 'so an existing `config.yml` emits exactly the same bytes it always has',
  'Setting it to `""`', 'disables the rewrite', 'Only the brand the *backend* reports is rewritten',
  'In [Lite mode](/gate/lite) Gate does not decode packets', '`ServerBrandRewriteEvent`',
])
says('builtin-commands.md', [
  '### Customize the refusal message', 'builtinCommandRefusedMessage:', 'configurable since v0.78.0',
  '{node}` is replaced with the permission node', 'The default is unchanged and needs no config',
  // people search for the text that they saw in the game
  '§cYou don\'t have permission to use this command (requires "{node}").',
])
says('modded-servers.md', [
  "The backend's own mod data survives Gate's server-list answer", '`forgeData`', '`neoforgeData`', 'Since v0.77.1',
  'A command tree Gate cannot decode no longer ends the session', 'Before v0.76.3', '`Internal server connection error`',
  'proxy commands are not injected', '`PlayerAvailableCommandsEvent` is not fired for it',
])
says('geyserlite.md', [
  'GeyserLite is retired', '/geyserite/', '/geyserite/from-geyserlite', 'engine: geyserite', 'Gate can still choose GeyserLite',
])
says('vialite.md', ['ViaLite is retired', '/vivianite/', 'engine: vivianite', 'engine: vialite', 'older than 1.8'])
says('multi-version.md', ['`engine`', '`version`', '`binaryPath`', '`mirror`', '`offline`', '`bind`', '`maxDynamicBackends`', '`dynamicBackendMemoryMB`'])
// what "captures are written" doesn't mean: that they are still there after a restart
says('troubleshooting.md', [
  '## Memory-pressure heap profile captures', '`GATE_MEMPROFILE_DIR`', 'os.TempDir()', '`GATE_MEMPROFILE_HEAP_BYTES`',
  '536870912', '`GATE_MEMPROFILE_INTERVAL`', '`GATE_MEMPROFILE_MIN_INTERVAL`', '`GATE_MEMPROFILE_MAX_DUMPS`',
  'gate-memprofile-<unix>', '`heap.pprof`', '`goroutine.pprof`', '`memstats.txt`',
  'watching Go heap for memory pressure profiles', 'captured memory pressure profiles',
  'failed to capture memory pressure profiles', '### `/tmp` captures are lost on restart, replacement and OOM',
  'ephemeral', 'export the directory from the live instance', 'persistent volume', "Go's `go_memstats_heap_alloc_bytes`",
])

// The config of Geyser. Since 2.0 it has sections, and from config-version 5 on it drops the old keys without a
// warning. So every example to copy must have the keys in the right place; the old ones only stand in the text.
const bedrock = read('bedrock.md')
says('bedrock.md', [
  'advanced.java.use-haproxy-protocol', 'remote.use-proxy-protocol', 'config-version',
  'remote.address', 'remote.port', 'remote.auth-type',
  // both ports of NetherNet, not only 19132/UDP, and for which engine Gate looks at them before it starts
  'transport: both', 'webrtc-port', 'NetherNet', 'built-in signaling', '`java` engine',
])
/** every key of a YAML block with its value, as `a.b.c`; comments don't count */
const keys = (block) => {
  const stack = []
  return block.split('\n').flatMap((line) => {
    const [, indent, key, value] = line.match(/^(\s*)([^\s#:]+):(.*)$/) ?? []
    if (key === undefined) return []
    while (stack.length && stack.at(-1).indent >= indent.length) stack.pop()
    stack.push({indent: indent.length, key})
    return [[stack.map((s) => s.key).join('.'), value.trim()]]
  })
}
const examples = [...bedrock.matchAll(/^ *```yaml.*\n([\s\S]*?)^ *```$/gm)].map((m) => keys(m[1]))
/** at least `count` examples set this key, and all of them to this value */
const sets = (path, value, count) => {
  const found = examples.flat().filter(([key]) => key === path).map(([, v]) => v)
  if (found.length < count) problems.push(`gate/bedrock.md: ${path} stands in ${found.length} examples, not in ${count}`)
  for (const other of found) if (value && other.replace(/\s+#.*/, '') !== value) problems.push(`gate/bedrock.md: an example sets ${path} to ${other}, not to ${value}`)
}
sets('advanced.java.use-haproxy-protocol', 'true', 2)
sets('java.address', undefined, 2)
sets('java.port', '25567', 2)
sets('java.auth-type', 'floodgate', 2)
sets('bedrock.managed.configOverrides.bedrock.transport', 'both', 1)
for (const [key, value] of examples.flat()) {
  if (/(^|\.)use-proxy-protocol$|^remote\.(address|port|auth-type)$/.test(key)) problems.push(`gate/bedrock.md: an example still has the old key ${key}`)
  if (/bedrock\.transport$/.test(key) && value.startsWith('raknet')) problems.push('gate/bedrock.md: an example sets transport: raknet, which Geyser removed')
}
const probes = bedrock.split('\n\n').filter((p) => p.includes('refuses to start with a named error'))
if (!probes.length || probes.some((p) => !p.includes('GeyserLite'))) problems.push('gate/bedrock.md: must say that GeyserLite is the engine that refuses to start with a named error')

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log('Gate docs assertions passed.')
