// The measured numbers of a blog post, from a results file next to it: `<!--@benchmark: ./geyserite-results.json-->`.
// The file has the format of benchmarks/results/<date>-<machine>.json in the Geyserite repository, so new numbers
// are one copied file. Until its status is "final", every number is shown as NOT MEASURED YET.
// Astro keeps rendered pages: after a change of only that file, build locally with `bunx astro build --force`.
import fs from 'node:fs'

const systems = [
  {id: 'geyserite', name: 'Geyserite'},
  {id: 'java', name: 'Geyser'},
  {id: 'java-tuned', name: 'Geyser, tuned'},
]
const missing = 'NOT MEASURED YET'
/** What the scene ends with, for the labels as long as there are no results */
const plannedPlayers = 100

const format = (digits) => new Intl.NumberFormat('en-US', {maximumFractionDigits: digits})
const number = (value) => format(value < 10 ? 1 : 0).format(value)
/** "12 MB", and with a range "12 MB (11 to 14)". The spaces don't break, except the one before the range. */
function show({median, min, max, unit}, withRange = false) {
  const [divisor, name] = unit === 'ms' && median >= 1000 ? [1000, 's'] : [1, unit]
  const [middle, low, high] = [median, min, max].map((it) => number(it / divisor))
  return `${middle}\u00a0${name}` + (withRange && low !== high ? ` (${low}\u00a0to\u00a0${high})` : '')
}

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** The most players that every measured system played with, over the transport that has more of them */
function scene(summary) {
  const playing = summary.filter((it) => it.metric === 'memory_playing')
  const measured = systems.filter(({id}) => playing.some((it) => it.system === id))
  const most = (transport) => Math.max(0, ...playing
    .filter((it) => it.transport === transport)
    .map((it) => it.players)
    .filter((players) => measured.every(({id}) => playing.some((it) => it.system === id && it.transport === transport && it.players === players))))
  const transport = most('raknet') > most('nethernet') ? 'raknet' : 'nethernet'
  return {measured, transport, players: most(transport)}
}

/** Final results that would mislead stop the build. */
function check({summary}, {measured, transport, players}, file) {
  const problem = (text) => { throw new Error(`benchmark: ${file}: ${text}`) }
  for (const id of ['geyserite', 'java']) if (!measured.some((it) => it.id === id)) problem(`has no memory_playing of ${id}`)
  if (!players) problem('no number of players was measured with every system')
  const few = summary.find((it) => it.metric === 'memory_playing' && it.transport === transport && it.players === players && it.runs < 3)
  if (few) problem(`${few.system} was measured ${few.runs} times with ${players} players, 3 are needed`)
}

/** Bars that are true to scale. Empty ones as long as nothing is measured. */
function chart(columns, values, title) {
  const largest = Math.max(...values.map((it) => it?.median ?? 0))
  const rows = columns.map(({id, name}, i) => {
    const value = values[i]
    const bar = value ? `<i style="width:${(value.median / largest) * 100}%"></i>` : ''
    return `<div class="b-row b-${id}"><span class="b-name">${name}</span><span class="b-bar">${bar}</span><strong>${value ? show(value) : missing}</strong></div>`
  })
  return `<figure class="mk-bench not-content${largest ? '' : ' b-missing'}"><figcaption>${title}</figcaption>${rows.join('')}</figure>`
}

/** The section as Markdown. `withChart` is for pages, plain Markdown has the same numbers in its table. */
export function benchmarkMarkdown(file, {withChart}) {
  const results = JSON.parse(fs.readFileSync(file, 'utf8'))
  const isFinal = results.status === 'final'
  const summary = isFinal ? results.summary : []
  const {measured, transport, players} = isFinal ? scene(summary) : {measured: systems, transport: '', players: plannedPlayers}
  if (isFinal) check(results, {measured, transport, players}, file)

  const select = (metric, more = {}) => measured.map(({id}) => summary.find((it) =>
    it.metric === metric && it.system === id && (it.transport ?? transport) === transport &&
    Object.entries(more).every(([key, value]) => it[key] === value)))
  const memory = select('memory_playing', {players})
  const rows = [
    ['Memory before anybody plays', select('memory_idle')],
    [`Memory with ${players} players`, memory],
    [`Smallest memory limit that is enough for ${players} players`, select('smallest_limit', {players})],
    [`Processor time for one player in one second, with ${players} players`, select('cpu_per_player_second', {players})],
    ['From the start until it answers a ping', select('ready', {start: 'later'})],
    ['Image to download', select('image_download')],
  ].filter(([, values]) => !isFinal || values.some(Boolean))
  const cell = (value) => !isFinal ? `<Badge type="caution">${missing}</Badge>`
    : value ? show(value, true) : '-'
  const table = [
    `| | ${measured.map((it) => it.name).join(' | ')} |`,
    `| --- |${' --- |'.repeat(measured.length)}`,
    ...rows.map(([title, values]) => `| ${title} | ${values.map(cell).join(' | ')} |`),
  ].join('\n')

  const parts = [table]
  if (withChart) parts.unshift(chart(measured, memory, `Memory of the container with ${players} players who walk around`))
  if (isFinal) {
    const {machine} = results
    parts.push(
      `The median of all runs, with the lowest and the highest. Less is better in every row. Measured on ${results.date.slice(0, 10)} over ${transport === 'raknet' ? 'RakNet' : 'NetherNet'}, on a machine with ${machine.processor}, ${machine.cores} cores and ${machine.memory_gb} GB.`,
      [
        ':::details[What was started]',
        ...measured.map(({id, name}) => {
          const {version, command} = results.systems.find((it) => it.id === id)
          return `- ${name}: ${version}, \`${command.join(' ')}\``
        }),
        // Who lost players needed less for the wrong reason
        ...measured.flatMap(({id, name}) => {
          const scenes = results.runs.filter((run) => run.kind === 'scene' && run.system === id)
          const lost = scenes.filter((run) => !run.survived)
          return lost.length ? [`- ${name} lost players in ${lost.length} of ${scenes.length} runs`] : []
        }),
        ...results.notes.map((note) => `- ${escape(note)}`),
        ':::',
      ].join('\n'),
    )
  }
  return parts.join('\n\n')
}
