// The measured numbers of a blog post, from a results file next to it: `<!--@benchmark: ./geyserite-results.json-->`.
// The file is benchmarks/results/<date>-<machine>.json of the Geyserite repository without its `runs`, so new numbers
// are one file: jq '{schema,status,date,machine,systems,summary,notes}'.
// Astro keeps rendered pages: after a change of only that file, build locally with `bunx astro build --force`.
import fs from 'node:fs'

/** Those of Java run with the settings that were best for them, which is the harder comparison */
const systems = [
  {id: 'geyserite', name: 'Geyserite'},
  {id: 'geyserlite-tuned', name: 'geyserlite'},
  {id: 'java-tuned', name: 'Geyser'},
]
const [ours, , original] = systems
const players = 100

const number = (value) => new Intl.NumberFormat('en-US', {maximumFractionDigits: value < 10 ? 1 : 0}).format(value)
/** "12 MB" with a space that doesn't break, and seconds from 1,000 ms */
const show = ({median, unit}) => (unit === 'ms' && median >= 995 ? `${number(median / 1000)}\u00a0s` : `${number(median)}\u00a0${unit}`)

function reader({status, summary}, file) {
  if (status !== 'final') throw new Error(`benchmark: ${file} is not final`)
  const find = (metric, {id, name}, more = {}) => {
    const found = summary.find((it) => it.metric === metric && it.system === id && Object.entries(more).every(([key, value]) => it[key] === value))
    // A post must not lose a number without anybody noticing. Only geyserlite may lack some, it lost the players.
    if (!found && id !== 'geyserlite-tuned') throw new Error(`benchmark: ${file} has no ${metric} of ${name}`)
    if (found?.runs < 3 && metric !== 'program') throw new Error(`benchmark: ${metric} of ${name} was measured ${found.runs} times, 3 are needed`)
    return found
  }
  return (metric, more) => systems.map((system) => find(metric, system, more))
}

/** Two squares, true to scale: as many times as much memory is as many times the area */
function squares([mine, , theirs]) {
  const side = Math.sqrt(mine.median / theirs.median)
  const square = (system, value, width) =>
    `<div class="s-one"><i class="s-${system.id}" style="--of:${width.toFixed(4)}"></i><p><strong>${show(value)}</strong><span>${system.name}</span></p></div>`
  return `<figure class="mk-scale not-content"><figcaption>The smallest container that keeps ${players} players<small>The areas are true to scale</small></figcaption><div class="s-both">${square(original, theirs, 1)}${square(ours, mine, side)}<p class="s-fact"><strong>${Math.floor(theirs.median / mine.median)}x</strong><span>less memory for the same ${players} players</span></p></div></figure>`
}

/** Only the squares, for a page that is no Markdown (the Geyserite landing) */
export function memoryFigure(file) {
  return squares(reader(JSON.parse(fs.readFileSync(file, 'utf8')), file)('smallest_limit', {players}))
}

/** One bar for each system, true to scale */
function bars(title, values) {
  const largest = Math.max(...values.map((it) => it?.median ?? 0))
  const rows = systems.map(({id, name}, i) => {
    const value = values[i]
    return `<div class="b-row b-${id}"><span class="b-name">${name}</span><strong>${value ? show(value) : 'lost players'}</strong><span class="b-bar">${value ? `<i style="width:${(value.median / largest) * 100}%"></i>` : ''}</span></div>`
  })
  return `<div class="b-chart"><p>${title}</p>${rows.join('')}</div>`
}

/** The section as Markdown. `withChart` is for pages, plain Markdown has the same numbers in its table. */
export function benchmarkMarkdown(file, {withChart}) {
  const results = JSON.parse(fs.readFileSync(file, 'utf8'))
  const read = reader(results, file)
  const limit = read('smallest_limit', {players})
  const memory = read('memory_playing', {players})
  const slowest = read('round_trip_p99', {players})
  const first = read('first_player', {start: 'later'})
  const rows = [
    ['Smallest container for 20 players', read('smallest_limit', {players: 20})],
    [`Smallest container for ${players} players`, limit, 'not with 2,048\u00a0MB'],
    ['Memory before anybody plays', read('memory_idle')],
    [`Memory with ${players} players`, memory],
    [`Processor time per player and second, ${players} players`, read('cpu_per_player_second', {players})],
    [`Round trip through the proxy, ${players} players`, read('round_trip_median', {players})],
    ['The slowest 1% of them', slowest],
    ['From a restart until somebody plays', first],
    ['Size of the program', read('program')],
  ]
  const table = [
    `| | ${systems.map((it) => it.name).join(' | ')} |`,
    `| --- |${' ---: |'.repeat(systems.length)}`,
    ...rows.map(([title, values, without = 'lost players']) => `| ${title} | ${values.map((it, i) => (it ? (i ? show(it) : `**${show(it)}**`) : without)).join(' | ')} |`),
  ].join('\n')
  const charts = [
    squares(limit),
    `<div class="mk-bench not-content">${[
      bars(`Memory with ${players} players`, memory),
      bars('The slowest 1% of the round trips', slowest),
      bars('From a restart until somebody plays', first),
    ].join('')}</div>`,
  ]
  return [...(withChart ? charts : []), table].join('\n\n')
}
