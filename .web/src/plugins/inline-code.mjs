// Inline code in prose never breaks inside a token: `--accept-eula` must not wrap after `--`, nor `Score: 2`
// after its colon. Short code stays on one line whole. Longer code (paths, messages, commands with flags) may
// wrap only at its spaces and after a `/`, and each piece between them stays whole. A piece too long for a
// phone's line keeps the browser's normal wrapping, so it never overflows the page.
const SHORT = 24
const LONGEST_PIECE = 40

const textOf = (node) => (node.children ?? []).map((child) => (child.type === 'text' ? child.value : textOf(child))).join('')
const onlyText = (node) => (node.children ?? []).every((child) => child.type === 'text')
const text = (value) => ({type: 'text', value})
const whole = (value) => ({type: 'element', tagName: 'span', properties: {className: ['mk-nowrap']}, children: [text(value)]})
const wbr = {type: 'element', tagName: 'wbr', properties: {}, children: []}

function wrapCode(code) {
  const value = textOf(code)
  if (value.length <= SHORT) {
    code.properties = {...code.properties, className: [...(code.properties?.className ?? []), 'mk-nowrap']}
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
  return (tree) => {
    ;(function visit(node, parent) {
      if (node.type === 'element' && node.tagName === 'code' && parent?.tagName !== 'pre' && onlyText(node)) return wrapCode(node)
      for (const child of node.children ?? []) visit(child, node)
    })(tree, undefined)
  }
}
