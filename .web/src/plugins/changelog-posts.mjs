// Builds the permanent page per changelog entry:
//   dist/changelog/post/<YYYY-MM-DD>-<slug>.html -> dist/changelog/post/<...>/index.html
// so the public URL is https://connect.minekube.com/changelog/post/<date>-<slug>/.
// Fail-closed guard: every entry must have exactly one page, slugs must be unique,
// and no stray page or directory may appear under /changelog/post/.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {loadChangelog} from './changelog-entries.mjs'

export function changelogPosts() {
  return {
    name: 'changelog-posts',
    hooks: {
      'astro:build:done': ({dir}) => {
        const {entries} = loadChangelog()
        const out = path.join(fileURLToPath(dir), 'changelog', 'post')
        if (!fs.existsSync(out)) {
          throw new Error('changelog-posts: astro did not generate /changelog/post output')
        }
        const expected = new Map(entries.map((entry) => [entry.slugPath, entry]))
        if (expected.size !== entries.length) {
          throw new Error(`changelog-posts: ${entries.length} entries produce ${expected.size} unique post slugs`)
        }
        const seen = new Set()
        for (const name of fs.readdirSync(out)) {
          const full = path.join(out, name)
          if (!name.endsWith('.html')) {
            throw new Error(`changelog-posts: unexpected output under /changelog/post/: ${name}`)
          }
          const slug = name.slice(0, -'.html'.length)
          if (!expected.has(slug)) {
            throw new Error(`changelog-posts: ${slug} is not a changelog entry permalink`)
          }
          if (seen.has(slug)) throw new Error(`changelog-posts: duplicate post page for ${slug}`)
          seen.add(slug)
          const target = path.join(out, slug, 'index.html')
          fs.mkdirSync(path.dirname(target), {recursive: true})
          fs.renameSync(full, target)
        }
        const missing = [...expected.keys()].filter((slug) => !seen.has(slug))
        if (missing.length) {
          throw new Error(`changelog-posts: ${entries.length} entries, ${seen.size} post pages; missing: ${missing.slice(0, 5).join(', ')}`)
        }
      },
    },
  }
}
