// A draft build (`bun run build:draft`) shows pages of a product that isn't released yet: placeholder numbers and
// downloads that don't exist are marked on the page. Every other build fails on them, so they can't be published.
export const isDraft = process.env.CONNECT_DOCS_DRAFT === '1'

/** Stops the build, or only says so in a draft */
export function notReady(reason) {
  if (!isDraft) throw new Error(`${reason}\nTo look at the pages before that: bun run build:draft`)
  console.warn(`[draft] ${reason}`)
}
