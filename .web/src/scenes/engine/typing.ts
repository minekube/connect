// How people type in a scene: mostly quick keys, sometimes slower, now and then a hesitation, with a breath after
// words and sentences. Seeded by the text, so a line types the same way on every replay.

/** One key's delay in seconds, from two uniform rolls in [0, 1). */
function stepDelay(roll: number, jitter: number): number {
  if (roll < 0.05) return 0.15 + jitter * 0.1
  if (roll < 0.15) return 0.08 + jitter * 0.06
  return 0.03 + jitter * 0.05
}

/** A small random source seeded by the text. */
function seeded(text: string): () => number {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return () => {
    hash = Math.imul(hash ^ (hash >>> 15), 2246822507)
    hash = Math.imul(hash ^ (hash >>> 13), 3266489909)
    hash ^= hash >>> 16
    return (hash >>> 0) / 4294967296
  }
}

/** When each character of `text` appears, from `start`, at `pace` (1 is a quick typist, higher is slower). */
export function cadence(text: string, start: number, pace: number): ReadonlyArray<number> {
  const random = seeded(text)
  let at = start
  return text.split('').map((_, index) => {
    const previous = text[index - 1] ?? ''
    at += stepDelay(random(), random()) * pace
    if (previous === ' ') at += 0.04 * pace
    if (previous !== '' && '.,?!'.includes(previous)) at += 0.12 * pace
    return at
  })
}

/** How much of `text` shows at `time`, given when each character appears. */
export function typedAt(text: string, keys: ReadonlyArray<number>, time: number): string {
  let count = 0
  while (count < keys.length && (keys[count] ?? Infinity) <= time) count++
  return text.slice(0, count)
}
