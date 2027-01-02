import {defineConfig} from 'astro/config'
import starlight from '@astrojs/starlight'
import sidebarTopics from 'starlight-sidebar-topics'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'
import {cloudflare} from '@cloudflare/vite-plugin'
import {siteOrigin} from './moved.mjs'
import {forGames, gamesOn} from './games-switch.mjs'
import {docsTarget, workerConfig} from './worker.config.mjs'
import {remarkCompat} from './src/plugins/markdown.mjs'
import {remarkConnectorMeta} from './src/plugins/connector-meta'
import {indexPages} from './src/plugins/index-pages.mjs'
import {checkResults} from './src/plugins/benchmark.mjs'
import {changelogPosts} from './src/plugins/changelog-posts.mjs'
import {rehypeInlineCode} from './src/plugins/inline-code'
import {products, urlOf} from './src/directory'
import {description} from './src/shared'
import {sidebars} from './src/sidebars'
import sitemap from '@astrojs/sitemap'
import {readFileSync, readdirSync} from 'node:fs'

// Directories that hold an index page are served with a trailing slash (/games/, /blog/).
const indexDirs = new Set(
  readdirSync('./src/content/docs', {recursive: true})
    .map(String).map((f) => f.split('\\').join('/'))
    .filter((f) => /(^|\/)index\.mdx?$/.test(f) && f.includes('/'))
    .map((f) => '/' + f.replace(/\/index\.mdx?$/, '')),
)

checkResults('./src/content/docs/blog')

export const site = siteOrigin
// PostHog only on the production site: `astro build` for the production target. Canary builds
// and `astro dev` send nothing to Minekube's analytics. Astro sets NODE_ENV before loading this file.
const analytics = process.env.NODE_ENV === 'production' && docsTarget() === 'production'
const discordLink = 'https://minekube.com/discord'

// One sidebar topic per product of the directory (src/directory.ts), with its sidebar from src/sidebars.ts. A page
// belongs to the first sidebar that links it; a page no sidebar links (a product's landing, such as /gate/) to the
// product whose URL it is under. Products and sidebars must match one to one.
for (const id of Object.keys(sidebars)) if (!products.some((p) => p.id === id)) throw new Error(`src/directory.ts has no product ${id} for its sidebar in src/sidebars.ts`)
const topics = products.map((p) => {
  if (!sidebars[p.id]) throw new Error(`src/sidebars.ts has no sidebar for the product ${p.id}`)
  return {id: p.id, label: p.name, link: p.docs ?? urlOf(p), items: sidebars[p.id]}
})
const topicPages = Object.fromEntries(products.map((p) => [p.id, [urlOf(p), `${urlOf(p)}**`]]))

// An MDX page is compiled from its file, so it gets the text for the position of the switch here; for the other pages and
// all frontmatter src/content.config.ts does it.
const mdxForGames = {name: 'mdx-for-games', enforce: 'pre', load: (id) => (id.endsWith('.mdx') ? forGames(readFileSync(id, 'utf8')) : undefined)}

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  // Load pages on hover/focus so moving through the docs feels instant.
  prefetch: {prefetchAll: true, defaultStrategy: 'hover'},
  // connect/quick-start.md -> connect/quick-start.html, games/index.mdx -> games/index.html,
  // the same file layout VitePress produced, so every existing URL keeps resolving.
  build: {format: 'preserve'},
  markdown: {
    remarkPlugins: [remarkCompat, remarkConnectorMeta],
    rehypePlugins: [rehypeInlineCode],
  },
  // The Cloudflare plugin bundles worker.mjs into dist/worker/ (kept out of the public assets by
  // public/.assetsignore) and runs it in `astro dev`. Its config lives in worker.config.mjs;
  // CONNECT_DOCS_TARGET=canary selects the canary Worker.
  vite: {plugins: [mdxForGames, tailwindcss(), cloudflare({viteEnvironment: {name: 'worker'}, config: workerConfig()})]},
  integrations: [
    // moves connect/connectors.html back to connect/connectors/index.html (the VitePress layout)
    indexPages(),
    // per-entry changelog pages: /changelog/post/<date>-<slug>.html -> .../index.html
    // (and fails the build when the page count or slugs disagree with the entries)
    changelogPosts(),
    // Own sitemap (Starlight skips its built-in one when this is present): no include
    // fragments or dated changelog partials, and index pages keep their trailing slash.
    sitemap({
      filter: (page) => !/\/changelog\/20\d\d-/.test(page) && !page.endsWith('/404') && !/\/servers\/./.test(page),
      serialize: (item) => {
        const path = new URL(item.url).pathname.replace(/\/$/, '')
        if (indexDirs.has(path) || path.startsWith('/changelog/post/')) item.url = site + path + '/'
        return item
      },
    }),
    starlight({
      title: 'Minekube',
      // Search is Algolia DocSearch (src/components/Search.astro), so no Pagefind index is built.
      pagefind: false,
      description,
      logo: {src: './src/assets/minekube-logo.png', replacesTitle: false},
      favicon: '/favicon.png',
      editLink: {baseUrl: 'https://github.com/minekube/connect/edit/main/.web/'},
      lastUpdated: false,
      social: [
        {icon: 'discord', label: 'Discord', href: discordLink},
        {icon: 'github', label: 'GitHub', href: 'https://github.com/minekube'},
        {icon: 'x.com', label: 'X', href: 'https://x.com/minekube'},
      ],
      customCss: ['./src/styles/global.css'],
      routeMiddleware: './src/routeData.ts',
      components: {
        Head: './src/components/Head.astro',
        Header: './src/components/Header.astro',
        PageTitle: './src/components/PageTitle.astro',
        MarkdownContent: './src/components/MarkdownContent.astro',
        Footer: './src/components/Footer.astro',
        ThemeSelect: './src/components/ThemeSwitch.astro',
        Search: './src/components/Search.astro',
        Sidebar: './src/components/Sidebar.astro',
        PageSidebar: './src/components/PageSidebar.astro',
      },
      head: [
        {tag: 'link', attrs: {rel: 'alternate', type: 'application/rss+xml', title: 'The Minekube Blog RSS Feed', href: `${site}/feed.rss`}},
        {tag: 'link', attrs: {rel: 'alternate', type: 'application/rss+xml', title: 'Minekube Changelog RSS Feed', href: `${site}/changelog.rss`}},
        {tag: 'meta', attrs: {name: 'theme-color', content: '#ff9800'}},
        ...(analytics ? [{
          tag: 'script',
          content: `!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.async=!0,p.src=s.api_host+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
// a page Chrome prerenders on hover only counts once it is actually shown
const mkPh=()=>posthog.init('phc_h17apkvCV2aUlSQA4BB7WP7AmZHaU14AKnAe9f3ij5S',{api_host:'https://ph.minekube.com'});const mkIdle=()=>setTimeout(()=>('requestIdleCallback' in window?requestIdleCallback(mkPh,{timeout:6000}):mkPh()),3500);const mkStart=()=>document.readyState==='complete'?mkIdle():addEventListener('load',mkIdle,{once:true});document.prerendering?document.addEventListener('prerenderingchange',mkStart,{once:true}):mkStart()`,
        }] : []),
        {
          // agent prompts (rendered by remarkCompat): Show all/Less opens the prompt; Copy puts it on the clipboard, or selects it where the clipboard is blocked
          tag: 'script',
          content: `(()=>{if(window.mkAgentPrompt)return;window.mkAgentPrompt=1;document.addEventListener('click',async e=>{const t=e.target;if(!t||!t.closest)return;const m=t.closest('[data-agent-prompt-more]');if(m){const f=m.closest('.agent-prompt'),o=!f.hasAttribute('data-open');f.toggleAttribute('data-open',o);m.setAttribute('aria-expanded',String(o));return}const b=t.closest('[data-agent-prompt-copy]');if(!b)return;const f=b.closest('.agent-prompt'),pre=f.querySelector('.ap-text'),s=f.querySelector('.ap-status');let ok=true;try{await navigator.clipboard.writeText(pre.textContent)}catch{ok=false;const r=document.createRange();r.selectNodeContents(pre);const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}if(ok)b.dataset.copied='';s.textContent=ok?'Prompt copied':'Prompt selected, press Ctrl+C or Command+C to copy';clearTimeout(b.mkT);b.mkT=setTimeout(()=>{delete b.dataset.copied;s.textContent=''},1800)})})()`,
        },
        {
          // code-group tabs (rendered by remarkCompat)
          tag: 'script',
          content: `(()=>{const pick=b=>{const g=b.closest('.code-group');g.querySelectorAll('.code-group-tabs button').forEach(x=>{const on=x===b;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1});g.querySelectorAll(':scope>.code-group-panel').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab)};document.addEventListener('click',e=>{const b=e.target.closest('.code-group-tabs button');if(b)pick(b)});document.addEventListener('keydown',e=>{const b=e.target.closest&&e.target.closest('.code-group-tabs button');if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const all=[...b.parentElement.querySelectorAll('button')],i=all.indexOf(b);const n=e.key==='Home'?all[0]:e.key==='End'?all[all.length-1]:all[(i+(e.key==='ArrowRight'?1:-1)+all.length)%all.length];e.preventDefault();n.focus();pick(n)})})()`,
        },
      ],
      // Shared pages (the home pages, /products, the blog, the changelog, the plans, the team) have no product sidebar.
      plugins: [sidebarTopics(topics, {topics: topicPages, exclude: ['/', '/connect/', '/products', '/philosophy', '/blog/**', '/changelog/**', '/404', '/team', '/plans', '/servers/**']})],
    }),
    vue(),
  ],
})
