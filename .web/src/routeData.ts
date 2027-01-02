import {defineRouteMiddleware} from '@astrojs/starlight/route-data'

// Blog posts are articles, not docs: one centred reading column, no docs sidebar and no outline.
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute
  // Shared pages have no product sidebar. The topics plugin otherwise leaves
  // its internal, numbered topic groups on excluded routes (changelog batches).
  if (!context.locals.starlightSidebarTopics.isPageWithTopic) route.hasSidebar = false
  if (route.id.startsWith('blog/') && route.id !== 'blog/index') {
    route.hasSidebar = false
    route.toc = undefined
  }
  // The docs overview uses a wide layout like a docs home page, without the outline.
  if (route.id === 'connect/overview') route.toc = undefined
  // Headings may carry a <Badge> ("Required", "Optional", ...); the outline shows only the heading text.
  if (route.toc) {
    const badges = [...(route.entry.body ?? '').matchAll(/^#{2,4} .*?<(?:Badge[^>]*|span class="mk-badge[^"]*")>([^<]+)<\/(?:Badge|span)>/gm)].map((m) => m[1].trim())
    if (badges.length) {
      const strip = (items: typeof route.toc.items) => items.forEach((it) => {
        for (const b of badges) if (it.text.trimEnd().endsWith(' ' + b)) it.text = it.text.trimEnd().slice(0, -b.length - 1)
        strip(it.children)
      })
      strip(route.toc.items)
    }
  }
})
