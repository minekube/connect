// The measured numbers of a blog post, from a results file next to it: `<!--@benchmark: ./geyserite-results.json-->`.
// A single one in a sentence: `<!--@number: ./vivianite-results.json memory_idle vivianite-->`, behind it the number of
// players if it has one.
// The file is benchmarks/results/<date>-<machine>.json of the product's repository without its `runs`, so new numbers
// are one file: jq '{schema,status,date,machine,systems,summary,notes}'.
// Only a file whose status is "final" can be published. Other builds than a draft (src/draft.mjs) stop at any other.
// Astro keeps rendered pages: after a change of only that file, build locally with `bunx astro build --force`.
import fs from 'node:fs'
import path from 'node:path'
import {notReady} from '../draft.mjs'

/** What is compared in which file, ours is the first. Those of Java run with the settings that were best for them, which is the harder comparison. */
const reports = {
  'geyserite-results.json': {
    players: 100,
    systems: [
      {id: 'geyserite', name: 'Geyserite'},
      // the only one that may lack numbers, it lost the players
      {id: 'geyserlite-tuned', name: 'geyserlite', isPartial: true},
      {id: 'java-tuned', name: 'Geyser'},
    ],
    squares: {metric: 'smallest_limit', title: 'The smallest container that keeps 100 players', players: 100},
    bars: [
      ['Memory with 100 players', 'memory_playing', {players: 100}],
      ['The slowest 1% of the round trips', 'round_trip_p99', {players: 100}],
      ['From a restart until somebody plays', 'first_player', {start: 'later'}],
    ],
    rows: [
      ['Smallest container for 20 players', 'smallest_limit', {players: 20}],
      ['Smallest container for 100 players', 'smallest_limit', {players: 100}, 'not with 2,048\u00a0MB'],
      ['Memory before anybody plays', 'memory_idle'],
      ['Memory with 100 players', 'memory_playing', {players: 100}],
      ['Processor time per player and second, 100 players', 'cpu_per_player_second', {players: 100}],
      ['Round trip through the proxy, 100 players', 'round_trip_median', {players: 100}],
      ['The slowest 1% of them', 'round_trip_p99', {players: 100}],
      ['From a restart until somebody plays', 'first_player', {start: 'later'}],
      ['Size of the program', 'program'],
    ],
  },
  'vivianite-results.json': {
    players: 100,
    systems: [
      {id: 'vivianite', name: 'Vivianite'},
      // the original, ViaProxy 3.5.1 on a JVM
      {id: 'viaproxy-tuned', name: 'Via in Java'},
    ],
    squares: {metric: 'smallest_limit', title: 'The smallest container that keeps 100 players', players: 100},
    bars: [
      ['Memory before anybody plays', 'memory_idle'],
      ['Processor time per player and second', 'cpu_per_player_second', {players: 100}],
      ['The slowest 1% of the round trips', 'round_trip_p99', {players: 100}],
    ],
    rows: [
      ['Smallest container for 20 players', 'smallest_limit', {players: 20}],
      ['Smallest container for 100 players', 'smallest_limit', {players: 100}],
      ['Memory before anybody plays', 'memory_idle'],
      ['Memory with 20 players', 'memory_playing', {players: 20}],
      ['Memory with 100 players', 'memory_playing', {players: 100}],
      ['Processor time per player and second, 100 players', 'cpu_per_player_second', {players: 100}],
      ['Round trip through the program, 100 players', 'round_trip_median', {players: 100}],
      ['The slowest 1% of them', 'round_trip_p99', {players: 100}],
      ['Until a player stands in the world, 100 players', 'join_median', {players: 100}],
      ['From the start until somebody plays', 'first_player'],
    ],
  },
}

const number = (value) => new Intl.NumberFormat('en-US', {maximumFractionDigits: value < 10 ? 1 : 0}).format(value)
/** "12 MB" with a space that doesn't break, and seconds from 1,000 ms */
const show = ({median, unit}) => (unit === 'ms' && median >= 995 ? `${number(median / 1000)}\u00a0s` : `${number(median)}\u00a0${unit}`)

function open(file) {
  const report = reports[path.basename(file)]
  if (!report) throw new Error(`benchmark: nobody has said what to show of ${file} (reports in src/plugins/benchmark.mjs)`)
  const {status, systems = [], summary: measured} = JSON.parse(fs.readFileSync(file, 'utf8'))
  // Newer files have the size of a program with the system and not with what was measured
  const sizes = systems.filter((it) => it.program_mb).map((it) => ({metric: 'program', unit: 'MB', system: it.id, median: it.program_mb}))
  const summary = [...measured, ...sizes]
  const isFinal = status === 'final'
  if (!isFinal) notReady(`benchmark: ${file} has the status "${status}" and not "final", so its numbers aren't measured`)
  const find = (metric, {id, name, isPartial}, more = {}) => {
    const found = summary.find((it) => it.metric === metric && it.system === id && Object.entries(more).every(([key, value]) => it[key] === value))
    // A post must not lose a number without anybody noticing
    if (!found && !isPartial) throw new Error(`benchmark: ${file} has no ${metric} of ${name}${Object.entries(more).map(([key, value]) => `, ${key} ${value}`).join('')}`)
    if (isFinal && found?.runs < 3 && metric !== 'program') throw new Error(`benchmark: ${metric} of ${name} was measured ${found.runs} times, 3 are needed`)
    return found
  }
  return {...report, isFinal, find, read: (metric, more) => report.systems.map((system) => find(metric, system, more))}
}

/** Stops the build at its start, before a page that Astro has kept could hide it */
export function checkResults(folder) {
  for (const file of Object.keys(reports)) open(path.join(folder, file))
}

const warning = ({isFinal}) => (isFinal ? '' : '<p class="mk-placeholder not-content"><strong>Placeholder numbers.</strong> Nobody has measured them.</p>')

/** Two squares, true to scale: as many times as much memory is as many times the area */
function squares(report) {
  const {systems, squares: {metric, title, players}} = report
  const values = report.read(metric, {players})
  const [ours, original] = [systems[0], systems.at(-1)]
  const [mine, theirs] = [values[0], values.at(-1)]
  const square = (system, value, width) =>
    `<div class="s-one"><i class="s-${system.id}${system === ours ? ' s-ours' : ''}" style="--of:${width.toFixed(4)}"></i><p><strong>${show(value)}</strong><span>${system.name}</span></p></div>`
  return `<figure class="mk-scale not-content"><figcaption>${title}<small>The areas are true to scale</small></figcaption><div class="s-both">${square(original, theirs, 1)}${square(ours, mine, Math.sqrt(mine.median / theirs.median))}<p class="s-fact"><strong>${Math.floor(theirs.median / mine.median)}x</strong><span>less memory for the same ${players} players</span></p></div></figure>`
}

/** Only the squares, for a page that is no Markdown (the landing of a product) */
export function memoryFigure(file) {
  const report = open(file)
  return warning(report) + squares(report)
}

/** One number of one system, as it stands in a sentence */
export function oneNumber(file, metric, system, players) {
  const report = open(file)
  const known = report.systems.find((it) => it.id === system)
  if (!known) throw new Error(`benchmark: ${file} isn't shown with a system ${system}`)
  return show(report.find(metric, known, players === undefined ? {} : {players: Number(players)}))
}

/** `<!--@number: file metric system [players]-->` */
export const numberRe = /<!--\s*@number:\s*(\S+)\s+(\w+)\s+([\w-]+?)(?:\s+(\d+))?\s*-->/g

/** One bar for each system, true to scale */
function bars({systems, read}, [title, metric, more]) {
  const values = read(metric, more)
  const largest = Math.max(...values.map((it) => it?.median ?? 0))
  const rows = systems.map(({id, name}, i) => {
    const value = values[i]
    return `<div class="b-row b-${id}${i ? '' : ' b-ours'}"><span class="b-name">${name}</span><strong>${value ? show(value) : 'lost players'}</strong><span class="b-bar">${value ? `<i style="width:${(value.median / largest) * 100}%"></i>` : ''}</span></div>`
  })
  return `<div class="b-chart"><p>${title}</p>${rows.join('')}</div>`
}

/** The section as Markdown. `withChart` is for pages, plain Markdown has the same numbers in its table. */
export function benchmarkMarkdown(file, {withChart}) {
  const report = open(file)
  const {systems, rows, read} = report
  const table = [
    `| | ${systems.map((it) => it.name).join(' | ')} |`,
    `| --- |${' ---: |'.repeat(systems.length)}`,
    ...rows.map(([title, metric, more, without = 'lost players']) => `| ${title} | ${read(metric, more).map((it, i) => (it ? (i ? show(it) : `**${show(it)}**`) : without)).join(' | ')} |`),
  ].join('\n')
  const charts = [squares(report), `<div class="mk-bench not-content">${report.bars.map((it) => bars(report, it)).join('')}</div>`]
  return [warning(report), ...(withChart ? charts : []), table].filter(Boolean).join('\n\n')
}
