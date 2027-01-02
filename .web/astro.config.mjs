import {defineConfig} from 'astro/config'
import starlight from '@astrojs/starlight'
import sidebarTopics from 'starlight-sidebar-topics'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'
import {cloudflare} from '@cloudflare/vite-plugin'
import {docsTarget, workerConfig} from './worker.config.mjs'
import {remarkCompat} from './src/plugins/markdown.mjs'
import {remarkConnectorMeta} from './src/plugins/connector-meta'
import {indexPages} from './src/plugins/index-pages.mjs'
import {checkResults} from './src/plugins/benchmark.mjs'
import {changelogPosts} from './src/plugins/changelog-posts.mjs'
import sitemap from '@astrojs/sitemap'
import {readdirSync} from 'node:fs'

// Directories that hold an index page are served with a trailing slash (/guide/, /blog/).
const indexDirs = new Set(
  readdirSync('./src/content/docs', {recursive: true})
    .map(String).map((f) => f.split('\\').join('/'))
    .filter((f) => /(^|\/)index\.mdx?$/.test(f) && f.includes('/'))
    .map((f) => '/' + f.replace(/\/index\.mdx?$/, '')),
)

checkResults('./src/content/docs/blog')

export const site = 'https://connect.minekube.com'
// PostHog only on the production site: `astro build` for the production target. Canary builds
// and `astro dev` send nothing to Minekube's analytics. Astro sets NODE_ENV before loading this file.
const analytics = process.env.NODE_ENV === 'production' && docsTarget() === 'production'
const discordLink = 'https://minekube.com/discord'

const connectSidebar = [
  // Docs structure: get started, then set up a Connector, then concepts, task guides,
  // reference, and background. New pages go in the group that matches what the reader does.
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/guide/'},
      {label: 'Quick start', link: '/guide/quick-start'},
      {label: 'Downloads', link: '/guide/downloads'},
      {label: 'Join your server', link: '/guide/joining'},
    ],
  },
  {
    label: 'Connectors',
    items: [
      {label: 'Overview', link: '/guide/connectors/'},
      {label: 'Gate connector', link: '/guide/connectors/gate'},
      {label: 'Java plugin connector', link: '/guide/connectors/plugin'},
    ],
  },
  {
    label: 'Concepts',
    items: [
      {label: 'How tunnels work', link: '/guide/tunnels'},
      {label: 'Edge locations', link: '/guide/locations'},
      {label: 'DDoS and bot protection', link: '/guide/protections'},
    ],
  },
  {
    label: 'Guides',
    items: [
      {label: 'Host from your own PC', link: '/guide/localhost'},
      {label: 'Use a custom domain', link: '/guide/domains'},
      {label: 'Bedrock players', link: '/guide/bedrock'},
      {label: 'Forwarding and topologies', link: '/guide/topologies'},
      {label: 'Login and auth plugins', link: '/guide/login-plugins'},
      {label: 'Offline mode', link: '/guide/offline-mode'},
      {label: 'Advertise your server', link: '/guide/advertising'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Compatibility matrix', link: '/guide/compatibility'},
      {label: 'Supported client versions', link: '/guide/supported-versions'},
      {label: 'Login plugin integration', link: '/guide/login-plugin-integration'},
      {label: 'AuthSession API', link: '/guide/auth-api', badge: {text: 'Soon', variant: 'danger'}},
    ],
  },
  {
    label: 'About Connect',
    collapsed: true,
    items: [
      {label: 'Why Connect', link: '/guide/why'},
      {label: 'Use cases', link: '/guide/use-cases'},
      {label: 'Roadmap', link: '/guide/roadmap'},
      {label: 'Adoption plan', link: '/guide/adoption-plan'},
    ],
  },
  {
    label: 'Minekube',
    items: [
      {label: 'Plans', link: '/plans'},
      {label: 'Changelog', link: '/changelog/'},
      {label: 'Blog', link: '/blog/'},
      {label: 'Team', link: '/team'},
      {label: 'Gate Proxy', link: '/gate/'},
      {label: 'Dashboard', link: 'https://app.minekube.com', attrs: {target: '_blank', rel: 'noopener noreferrer'}},
    ],
  },
]

// Gate: get it running, then what it does, then its settings, then extending it, then running it for real.
const gateSidebar = [
  {
    label: 'Get started',
    items: [
      {label: 'Introduction', link: '/gate/overview'},
      {label: 'Quick start', link: '/gate/quick-start'},
      {label: 'Why Gate', link: '/gate/why'},
    ],
  },
  {
    label: 'Install',
    items: [
      {label: 'All ways to install', link: '/gate/install/'},
      {label: 'Binaries', link: '/gate/install/binaries'},
      {label: 'Go', link: '/gate/install/go'},
      {label: 'Docker', link: '/gate/install/docker'},
      {label: 'Kubernetes', link: '/gate/install/kubernetes'},
    ],
  },
  {
    label: 'Features',
    items: [
      {label: 'Bedrock players', link: '/gate/bedrock'},
      {label: 'Multi-version support', link: '/gate/multi-version'},
      {label: 'Lite mode', link: '/gate/lite'},
      {label: 'Modded servers', link: '/gate/modded-servers'},
      {label: 'Server compatibility', link: '/gate/compatibility'},
      {label: 'Enable Connect', link: '/gate/connect'},
    ],
  },
  {
    label: 'Configuration',
    items: [
      {label: 'Configuration and templates', link: '/gate/config/'},
      {label: 'Auto reload', link: '/gate/config/reload'},
      {label: 'Builtin commands', link: '/gate/builtin-commands'},
      {label: 'Rate limiting', link: '/gate/rate-limiting'},
      {label: 'Forced hosts', link: '/gate/forced-hosts'},
    ],
  },
  {
    label: 'Extend Gate',
    items: [
      {label: 'Developers guide', link: '/gate/developers/'},
      {label: 'Events', link: '/gate/developers/events'},
      {label: 'Commands', link: '/gate/developers/commands'},
      {label: 'Sounds', link: '/gate/developers/sound'},
      {label: 'Example: Simple Proxy', link: '/gate/developers/examples/simple-proxy'},
      {label: 'Extensions', link: '/gate/extensions'},
    ],
  },
  {
    label: 'HTTP API',
    collapsed: true,
    items: [
      {label: 'Overview', link: '/gate/developers/api/'},
      {label: 'SDKs', link: '/gate/developers/api/sdks'},
      {label: 'TypeScript', link: '/gate/developers/api/typescript/'},
      {label: 'TypeScript with Bun', link: '/gate/developers/api/typescript/bun/'},
      {label: 'TypeScript with Node.js', link: '/gate/developers/api/typescript/node/'},
      {label: 'TypeScript in the browser', link: '/gate/developers/api/typescript/web/'},
      {label: 'Python', link: '/gate/developers/api/python/'},
      {label: 'Go', link: '/gate/developers/api/go/'},
      {label: 'Go: plugin or API client', link: '/gate/developers/api/go/integration-options'},
      {label: 'Rust', link: '/gate/developers/api/rust/'},
      {label: 'Kotlin', link: '/gate/developers/api/kotlin/'},
      {label: 'Java', link: '/gate/developers/api/java/'},
      {label: 'Definition', link: '/gate/developers/api/definition'},
      {label: 'OpenAPI', link: '/gate/developers/api/openapi'},
      {label: 'Glossary', link: '/gate/developers/api/glossary'},
    ],
  },
  {
    label: 'OpenTelemetry',
    collapsed: true,
    items: [
      {label: 'Overview', link: '/gate/otel/'},
      {label: 'Grafana Cloud', link: '/gate/otel/grafana-cloud/'},
      {label: 'Self-hosted Grafana', link: '/gate/otel/self-hosted/grafana-stack'},
      {label: 'Grafana dashboard', link: '/gate/otel/self-hosted/dashboard'},
      {label: 'Honeycomb', link: '/gate/otel/honeycomb/'},
      {label: 'Self-hosted Jaeger', link: '/gate/otel/self-hosted/jaeger'},
      {label: 'FAQ', link: '/gate/otel/faq'},
    ],
  },
  {
    label: 'Security and help',
    items: [
      {label: 'Security', link: '/gate/security/'},
      {label: 'DDoS protection', link: '/gate/security/ddos'},
      {label: 'Troubleshooting', link: '/gate/troubleshooting'},
    ],
  },
  {
    label: 'About Gate',
    items: [
      {label: 'GeyserLite (retired)', link: '/gate/geyserlite'},
      {label: 'ViaLite (retired)', link: '/gate/vialite'},
      {label: 'Feedback', link: '/gate/feedback'},
      {label: 'Source code', link: 'https://github.com/minekube/gate', attrs: {target: '_blank', rel: 'noopener noreferrer'}},
    ],
  },
]

// Geyserite: get it, then switch from Geyser or geyserlite, then its settings, then what to do when something is off.
const newTab = {target: '_blank', rel: 'noopener noreferrer'}
const geyseriteSidebar = [
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/geyserite/overview'},
      {label: 'Downloads', link: '/geyserite/downloads'},
      {label: 'Plugin', link: '/geyserite/plugin'},
      {label: 'Standalone', link: '/geyserite/standalone'},
      {label: 'Docker and Kubernetes', link: '/geyserite/containers'},
      {label: 'With Gate', link: '/gate/bedrock'},
    ],
  },
  {
    label: 'Switch to Geyserite',
    items: [
      {label: 'From Geyser', link: '/geyserite/from-geyser'},
      {label: 'From geyserlite', link: '/geyserite/from-geyserlite'},
    ],
  },
  {
    label: 'Guides',
    items: [
      {label: 'Ports and addresses', link: '/geyserite/network'},
      {label: 'Accounts and Floodgate', link: '/geyserite/accounts'},
      {label: 'Join from the Friends tab', link: '/geyserite/friends'},
      {label: 'Extras', link: '/geyserite/extras'},
      {label: 'Packs, items and extensions', link: '/geyserite/custom-content'},
      {label: 'Memory', link: '/geyserite/memory'},
      {label: 'Monitoring', link: '/geyserite/monitoring'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Configuration', link: '/geyserite/configuration'},
      {label: 'Commands', link: '/geyserite/commands'},
      {label: 'Supported versions', link: '/geyserite/versions'},
      {label: 'Troubleshooting', link: '/geyserite/troubleshooting'},
    ],
  },
  {
    label: 'About Geyserite',
    items: [
      {label: 'How it stays the same as Geyser', link: '/geyserite/how-it-works'},
      {label: 'The story of the port', link: '/blog/geyserite'},
      {label: 'Benchmarks', link: 'https://github.com/minekube/geyserite/blob/main/benchmarks/RESULTS.md', attrs: newTab},
      {label: 'Source code', link: 'https://github.com/minekube/geyserite', attrs: newTab},
    ],
  },
]

// Vivianite: get it, then switch from vialite, then its settings and what to do when something is off.
const vivianiteSidebar = [
  {
    label: 'Get started',
    items: [
      {label: 'Overview', link: '/vivianite/overview'},
      {label: 'Downloads', link: '/vivianite/downloads'},
      {label: 'With Gate', link: '/vivianite/gate'},
      {label: 'Standalone', link: '/vivianite/standalone'},
      {label: 'Docker and Kubernetes', link: '/vivianite/containers'},
      {label: 'Switch from vialite', link: '/vivianite/from-vialite'},
    ],
  },
  {
    label: 'Reference',
    items: [
      {label: 'Supported versions', link: '/vivianite/versions'},
      {label: 'Configuration', link: '/vivianite/configuration'},
      {label: 'Memory', link: '/vivianite/memory'},
      {label: 'Monitoring', link: '/vivianite/monitoring'},
      {label: 'Troubleshooting', link: '/vivianite/troubleshooting'},
    ],
  },
  {
    label: 'About Vivianite',
    items: [
      {label: 'How it stays the same as Via', link: '/vivianite/how-it-works'},
      {label: 'The story of the port', link: '/blog/vivianite'},
      {label: 'Source code', link: 'https://github.com/minekube/vivianite', attrs: newTab},
    ],
  },
]

export default defineConfig({
  site,
  trailingSlash: 'ignore',
  // Load pages on hover/focus so moving through the docs feels instant.
  prefetch: {prefetchAll: true, defaultStrategy: 'hover'},
  // guide/quick-start.md -> guide/quick-start.html, guide/index.md -> guide/index.html,
  // the same file layout VitePress produced, so every existing URL keeps resolving.
  build: {format: 'preserve'},
  markdown: {
    remarkPlugins: [remarkCompat, remarkConnectorMeta],
  },
  // The Cloudflare plugin bundles worker.mjs into dist/worker/ (kept out of the public assets by
  // public/.assetsignore) and runs it in `astro dev`. Its config lives in worker.config.mjs;
  // CONNECT_DOCS_TARGET=canary selects the canary Worker.
  vite: {plugins: [tailwindcss(), cloudflare({viteEnvironment: {name: 'worker'}, config: workerConfig()})]},
  integrations: [
    // moves guide/connectors.html back to guide/connectors/index.html (the VitePress layout)
    indexPages(),
    // per-entry changelog pages: /changelog/post/<date>-<slug>.html -> .../index.html
    // (and fails the build when the page count or slugs disagree with the entries)
    changelogPosts(),
    // Own sitemap (Starlight skips its built-in one when this is present): no include
    // fragments or dated changelog partials, and index pages keep their trailing slash.
    sitemap({
      filter: (page) => !/\/changelog\/20\d\d-/.test(page) && !page.endsWith('/404'),
      serialize: (item) => {
        const path = new URL(item.url).pathname.replace(/\/$/, '')
        if (indexDirs.has(path) || path.startsWith('/changelog/post/')) item.url = site + path + '/'
        return item
      },
    }),
    starlight({
      title: 'Minekube Connect',
      // Search is Algolia DocSearch (src/components/Search.astro), so no Pagefind index is built.
      pagefind: false,
      description: 'Put any Minecraft server online: a public address and DDoS protection, with no open port and no IP to share.',
      logo: {src: './src/assets/minekube-logo.png', replacesTitle: false},
      favicon: '/favicon.png',
      editLink: {baseUrl: 'https://github.com/minekube/connect/edit/main/.web/'},
      lastUpdated: false,
      social: [
        {icon: 'discord', label: 'Discord', href: discordLink},
        {icon: 'github', label: 'GitHub', href: 'https://github.com/minekube/connect-java'},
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
      expressiveCode: {
        themes: ['github-dark-default', 'github-light-default'],
        styleOverrides: {borderRadius: '0.5rem', frames: {shadowColor: 'transparent'}},
        // Code never scrolls sideways: long lines wrap at the column edge. A wrapped shell command keeps a
        // hanging indent so its continuation reads as the same command; copy still copies the original line.
        defaultProps: {wrap: true, overridesByLang: {'bash,sh,shell,shellscript,zsh,console,powershell,ps,ps1,cmd,bat': {hangingIndent: 4}}},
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
      plugins: [sidebarTopics([
        {id: 'connect', label: 'Minekube Connect', link: '/guide/', items: connectSidebar},
        {id: 'games', label: 'Minekube Games', link: '/games/', items: [
          {label: 'Games guides', items: [{autogenerate: {directory: 'games'}}]},
        ]},
        {id: 'gate', label: 'Gate Proxy', link: '/gate/', items: gateSidebar},
        {id: 'geyserite', label: 'Geyserite', link: '/geyserite/', items: geyseriteSidebar},
        {id: 'vivianite', label: 'Vivianite', link: '/vivianite/', items: vivianiteSidebar},
      ], {topics: {connect: ['/guide/**'], games: ['/games/'], gate: ['/gate/'], geyserite: ['/geyserite/'], vivianite: ['/vivianite/']}, exclude: ['/', '/blog/**', '/changelog/**', '/404', '/team', '/plans']})],
    }),
    vue(),
  ],
})
