// Inline code in prose never breaks inside a token: `--accept-eula` must not wrap after `--`, nor `Score: 2`
// after its colon. Short code stays on one line whole. Longer code (paths, messages, commands with flags) may
// wrap only at its spaces and after a `/`, and each piece between them stays whole. A piece too long for a
// phone's line keeps the browser's normal wrapping there (`.mk-long`), and one too long for any line has it everywhere, so
// neither overflows the page.

const SHORT = 24
/** What fits into a line of a list on a phone 320px wide. */
const LONGEST_ON_PHONES = 26
const LONGEST_PIECE = 40

/** The parts of a hast node this plugin reads and writes. */
type HNode = {
  type: string
  tagName?: string
  value?: string
  properties?: Record<string, unknown>
  children?: HNode[]
}

const textOf = (node: HNode): string => (node.children ?? []).map((child) => (child.type === 'text' ? (child.value ?? '') : textOf(child))).join('')
const onlyText = (node: HNode) => (node.children ?? []).every((child) => child.type === 'text')
const text = (value: string): HNode => ({type: 'text', value})
const whole = (value: string): HNode => ({type: 'element', tagName: 'span', properties: {className: value.length > LONGEST_ON_PHONES ? ['mk-nowrap', 'mk-long'] : ['mk-nowrap']}, children: [text(value)]})
const wbr: HNode = {type: 'element', tagName: 'wbr', properties: {}, children: []}

const classNames = (properties: Record<string, unknown> | undefined): unknown[] => {
  const className = properties?.className
  return Array.isArray(className) ? className : []
}

function wrapCode(code: HNode) {
  const value = textOf(code)
  if (value.length <= SHORT) {
    code.properties = {...code.properties, className: [...classNames(code.properties), 'mk-nowrap']}
    return
  }
  // pieces: runs of spaces, words ending in slashes ("plugins/"), and words ("rejected,"). The spaces stay outside
  // the unbreakable pieces, where a line can wrap, and a <wbr> after each slash marks a wrap point there too.
  const pieces = value.match(/ +|[^ /]*\/+|[^ /]+/g) ?? []
  code.children = pieces.flatMap((piece) => {
    if (piece.startsWith(' ') || piece.length > LONGEST_PIECE) return [text(piece)]
    return piece.endsWith('/') ? [whole(piece), wbr] : [whole(piece)]
  })
}

/** Marks inline code (`code` outside `pre`) so it wraps only between tokens; see global.css `.mk-nowrap`. */
export function rehypeInlineCode() {
  const visit = (node: HNode, parent: HNode | undefined) => {
    if (node.type === 'element' && node.tagName === 'code' && parent?.tagName !== 'pre' && onlyText(node)) {
      wrapCode(node)
      return
    }
    for (const child of node.children ?? []) visit(child, node)
  }
  return (tree: HNode) => visit(tree, undefined)
}

/** Splits the text of a code block's line after each run of slashes, with a <wbr> there. */
function breakAfterSlashes(node: HNode) {
  node.children = (node.children ?? []).flatMap((child) => {
    if (child.type !== 'text') {
      breakAfterSlashes(child)
      return [child]
    }
    const pieces = (child.value ?? '').match(/[^/]*\/+|[^/]+/g) ?? []
    return pieces.flatMap((piece, i) => (piece.endsWith('/') && i < pieces.length - 1 ? [text(piece), wbr] : [text(piece)]))
  })
}

/**
 * Code blocks wrap at the column edge (ec.config.mjs). Like inline code, a long URL or path may wrap after a `/`,
 * so on a phone `https://minekube.com/install` wraps before `install`, not inside it. Copy still copies the source.
 */
export const codeBlockWrapPoints = {
  name: 'Wrap points after slashes',
  hooks: {
    postprocessRenderedLine: ({renderData}: {renderData: {lineAst: HNode}}) => breakAfterSlashes(renderData.lineAst),
  },
}
