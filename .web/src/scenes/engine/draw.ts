// Drawing helpers that run when the page is built, so a scene ships as plain markup: an isometric box for the
// world's blocks and people, and a small highlighter for the code in an editor window.

/** Half a block's width and height on screen, and its height, in SVG units. */
const A = 15
const B = 7.5
const H = 15

export type Point = readonly [number, number]

/** Where a point of the world (x right, y towards you, z up, in blocks) lands on screen, from `origin`. */
export function iso([ox, oy]: Point, x: number, y: number, z: number): Point {
  return [ox + (x - y) * A, oy + (x + y) * B - z * H]
}

const points = (list: ReadonlyArray<Point>) => list.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')

/** The three visible faces of a box at (x, y, z) of size w by d by h: top, the side facing you (left) and the right. */
export function box(origin: Point, x: number, y: number, z: number, w = 1, d = 1, h = 1) {
  const p = (dx: number, dy: number, dz: number) => iso(origin, x + dx, y + dy, z + dz)
  return {
    top: points([p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)]),
    left: points([p(0, d, h), p(w, d, h), p(w, d, 0), p(0, d, 0)]),
    right: points([p(w, 0, h), p(w, d, h), p(w, d, 0), p(w, 0, 0)]),
  }
}

/** The floor's outline and its grid lines, `size` blocks square. */
export function floor(origin: Point, size: number) {
  const p = (x: number, y: number) => iso(origin, x, y, 0)
  const lines: string[] = []
  for (let i = 1; i < size; i++) {
    lines.push(points([p(i, 0), p(i, size)]), points([p(0, i), p(size, i)]))
  }
  return {outline: points([p(0, 0), p(size, 0), p(size, size), p(0, size)]), lines}
}

/** The order to paint things in: far before near, low before high. */
export const depth = (x: number, y: number, z: number) => (x + y) * 10 + z

const KEYWORDS = new Set(['const', 'return', 'function', 'yield', 'export', 'default', 'import', 'from', 'new'])

/** One line of TypeScript as tokens with a class each: k keyword, s string, f function call, n name, p punctuation. */
/** A regular expression group that matched something. */
const filled = (group: string | undefined): group is string => group !== undefined && group !== ''

export function highlight(line: string): ReadonlyArray<{readonly text: string; readonly kind: string}> {
  const tokens: Array<{text: string; kind: string}> = []
  const pattern = /(`[^`]*`|"[^"]*")|([A-Za-z_$][\w$]*)(\s*\()?|(\s+)|(.)/g
  for (const match of line.matchAll(pattern)) {
    const [, string, word, call, space, other]: ReadonlyArray<string | undefined> = match
    if (filled(string)) tokens.push({text: string, kind: 's'})
    else if (filled(word)) {
      tokens.push({text: word, kind: KEYWORDS.has(word) ? 'k' : filled(call) ? 'f' : /^[A-Z]/.test(word) ? 't' : 'n'})
      if (filled(call)) tokens.push({text: call, kind: 'p'})
    } else tokens.push({text: space ?? other ?? '', kind: filled(space) ? 'w' : 'p'})
  }
  return tokens
}
