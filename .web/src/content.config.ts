import {defineCollection} from 'astro:content'
import {z} from 'astro/zod'
import {glob, type Loader} from 'astro/loaders'
import {docsSchema} from '@astrojs/starlight/schema'
import {forGames, gamesOn, gamesPages} from '../games-switch.mjs'

const author = z.union([
  z.string(),
  z.object({name: z.string(), role: z.string().optional(), href: z.string().optional(), imageUrl: z.string().optional()}),
])

// Every page, but the pages of Minekube Games only while it is on, and the text for that position of the switch.
function docsLoader(): Loader {
  const off = gamesOn() ? [] : Object.keys(gamesPages).flatMap((page) => [`!${page.slice(1)}/**`, `!${page.slice(1)}.{md,mdx}`])
  const pages = glob({
    base: './src/content/docs',
    pattern: ['**/[^_]*.{md,mdx}', ...off],
    // The page of supported client versions is written by a bot into the old folder of these docs (guide/), where its
    // workflow also checks it, and is published with Connect's other pages. Every other page's address is its path.
    generateId: ({entry}) => entry.replace(/^guide\/(?=supported-versions\.md$)/, 'connect/').replace(/\.mdx?$/, '').replace(/\/index$/, ''),
  })
  return {
    ...pages,
    load: (context) => pages.load({
      ...context,
      // a page is kept from the last build as long as its source is the same, in the same position
      generateDigest: (source) => context.generateDigest(`${gamesOn()} ${source}`),
      entryTypes: new Map([...context.entryTypes].map(([extension, type]) => [extension, {
        ...type,
        getEntryInfo: (entry) => type.getEntryInfo({...entry, contents: forGames(entry.contents)}),
      }])),
    }),
  }
}

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // the page's content type, as in Cloudflare's docs: every page has one shape (the Games docs set it on every page)
        type: z.enum(['overview', 'get-started', 'how-to', 'concept', 'reference', 'tutorial', 'example', 'navigation', 'troubleshooting', 'faq']).optional(),
        // shown next to the page title
        titleBadge: z.object({text: z.string(), type: z.string().default('tip')}).optional(),
        // the logo next to the title, a file of public/images/logos without .svg
        titleIcon: z.string().optional(),
        // blog posts
        date: z.coerce.date().optional(),
        category: z.string().optional(),
        author: author.optional(),
        imageUrl: z.string().optional(),
        imageAlt: z.string().optional(),
        imageWidth: z.number().optional(),
        imageHeight: z.number().optional(),
        // a film shown at the top of the post in place of the image, which stays the preview in lists and on social media
        video: z.object({src: z.string(), poster: z.string(), label: z.string()}).optional(),
        // changelog
        latestBatch: z.string().optional(),
        subtext: z.string().optional(),
      }),
    }),
  }),
}
