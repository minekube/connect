// A scene's timeline, written in the order things happen. Each beat starts where the last one ended, typing takes
// as long as its text does in a human rhythm, and the result is a Plan: every moment, every key, every sound and
// which window has the focus, in seconds of the scene's own clock. Nothing is hand-timed in milliseconds, so a
// longer line moves everything after it.
import type {CueKind, Side} from './sound'
import {cadence} from './typing'

export type Cue = {readonly at: number; readonly kind: CueKind; readonly side: Side; readonly level: number}

export interface Plan {
  /** When the scene ends; the clock stops there. */
  readonly end: number
  /** The moment shown under the play button before the reader starts the scene. */
  readonly poster: number
  /** Named moments, referred to by the markup's `data-at="from..until"`. */
  readonly at: Readonly<Record<string, number>>
  /** For each typed text (`data-typed`), when each of its characters appears. */
  readonly keys: Readonly<Record<string, ReadonlyArray<number>>>
  /** For each streamed answer (`data-words`), when it starts and how many words a second it shows. */
  readonly words: Readonly<Record<string, {readonly at: number; readonly rate: number}>>
  readonly cues: ReadonlyArray<Cue>
  /** Which window is in front, from when: the scene root's `data-focus`. */
  readonly focus: ReadonlyArray<{readonly at: number; readonly on: string}>
}

type TypeOptions = {readonly pace?: number; readonly side?: Side; readonly level?: number; readonly sound?: boolean}

export class Script {
  /** The scene's clock as the script is written: where the next beat starts. */
  t = 0
  readonly #at: Record<string, number> = {}
  readonly #keys: Record<string, ReadonlyArray<number>> = {}
  readonly #words: Record<string, {at: number; rate: number}> = {}
  readonly #cues: Cue[] = []
  readonly #focus: Array<{at: number; on: string}> = []

  /** Lets `seconds` pass. */
  wait(seconds: number): this {
    this.t += seconds
    return this
  }

  /** Names this moment. */
  mark(name: string): this {
    this.#at[name] = this.t
    return this
  }

  /** When a named moment is; fails loudly on a typo, so a scene never silently skips a beat. */
  at(name: string): number {
    const at = this.#at[name]
    if (at === undefined) throw new Error(`no moment ${name}`)
    return at
  }

  /** Types `text` into the element `data-typed={id}`, key by key; the clock moves to the last key. */
  type(id: string, text: string, {pace = 0.7, side = 'centre', level = 0.4, sound = true}: TypeOptions = {}): this {
    this.#at[id] = this.t
    const keys = cadence(text, this.t, pace)
    this.#keys[id] = keys
    if (sound) keys.forEach((at, i) => this.#cues.push({at, kind: text[i] === ' ' ? 'space' : 'key', side, level}))
    this.t = keys.at(-1) ?? this.t
    this.#at[`${id}:end`] = this.t
    return this
  }

  /** Streams the answer in `data-words={id}` word by word, `rate` words a second; the clock moves to its end. */
  stream(id: string, text: string, rate = 14): this {
    this.#at[id] = this.t
    this.#words[id] = {at: this.t, rate}
    this.t += text.split(' ').length / rate
    this.#at[`${id}:end`] = this.t
    return this
  }

  /** A sound now, or at `at`. */
  cue(kind: CueKind, side: Side = 'centre', level = 1, at = this.t): this {
    this.#cues.push({at, kind, side, level})
    return this
  }

  /** Brings a window to the front from now. */
  focus(on: string): this {
    this.#focus.push({at: this.t, on})
    return this
  }

  /** The finished plan; the clock runs `tail` seconds past the last beat so the end can be read. */
  plan({poster, tail = 2.5}: {poster: string; tail?: number}): Plan {
    return {
      end: this.t + tail,
      poster: this.at(poster),
      at: {...this.#at, end: this.t + tail},
      keys: {...this.#keys},
      words: {...this.#words},
      cues: [...this.#cues].sort((a, b) => a.at - b.at),
      focus: [...this.#focus],
    }
  }
}

/** Whether a `data-at` range ("a", "a..b", "..b") holds at `time`. */
export function holds(plan: Plan, range: string, time: number): boolean {
  const [from, until] = range.includes('..') ? range.split('..') : [range, undefined]
  const start = from !== undefined && from !== '' ? plan.at[from] : -Infinity
  const stop = until !== undefined && until !== '' ? plan.at[until] : Infinity
  if (start === undefined || stop === undefined) throw new Error(`no moment in ${range}`)
  return time >= start && time < stop
}

/**
 * The attributes for an element that shows during `range`, as the page is first drawn: at the scene's end, which is
 * also what readers who prefer less motion see. The player takes over from there.
 */
export function shown(plan: Plan, range: string): Record<string, string | undefined> {
  return {'data-at': range, 'data-on': holds(plan, range, plan.end) ? '' : undefined}
}

/** The window in front at `time`, for drawing the page at the scene's end. */
export function focusAt(plan: Plan, time: number = plan.end): string | undefined {
  return plan.focus.findLast((f) => time >= f.at)?.on
}
