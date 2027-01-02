import {defineCollection} from 'astro:content'
import {z} from 'astro/zod'
import {docsLoader} from '@astrojs/starlight/loaders'
import {docsSchema} from '@astrojs/starlight/schema'

const author = z.union([
  z.string(),
  z.object({name: z.string(), role: z.string().optional(), href: z.string().optional(), imageUrl: z.string().optional()}),
])

export const collections = {
  docs: defineCollection({
    // The page of supported client versions is written by a bot into the old folder of these docs (guide/), where its
    // workflow also checks it, and is published with Connect's other pages. Every other page's address is its path.
    loader: docsLoader({
      generateId: ({entry}) => entry.replace(/^guide\/(?=supported-versions\.md$)/, 'connect/').replace(/\.mdx?$/, '').replace(/\/index$/, ''),
    }),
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
