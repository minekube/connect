# Documentation Website

This website is built with [Astro Starlight](https://starlight.astro.build/),
a documentation framework on top of [Astro](https://astro.build/).

## Setup

Use [Bun](https://bun.sh/) for dependencies and scripts, and Node.js 24 to run
Astro (`bun run` starts the Astro CLI on Node; do not pass `--bun`):

```sh
$ bun install --frozen-lockfile
```

### Local Development

```sh
$ bun run dev
```

This starts a local development server at http://localhost:4321. Most changes
are reflected live without having to restart the server.

### Where things live

- `src/content/docs/` - every page: `guide/` (Connect docs), `games/` (Games
  landing and docs), `blog/`, `changelog/`, plus the Minekube home page
  (`index.mdx`), the Connect landing (`connect/index.mdx`), `plans.mdx` and
  `team.mdx`. Paths map 1:1 to URLs.
- `src/components/` - Starlight overrides (`Header`, `Head`, `PageTitle`,
  `MarkdownContent`, `Footer`, `Search`, `ThemeSwitch`), the landing pages
  (`MinekubeHome.astro` for `/`, `Home.astro` for `/connect/`, `GamesHome.astro`
  for `/games/`), changelog shell, blog list, team and the Vue components for
  plans, positions and the globe (`vue/`).
- `src/plugins/markdown.mjs` - the markdown features kept from the VitePress
  site: `<!--@include: ./file.md-->`, `:::code-group`, `:::details[Title]`,
  `<Badge type="tip|note|caution|danger">` and VitePress-compatible heading ids.
- `src/pages/` - `feed.rss`, `changelog.rss`, `llms.txt`, `llms-full.txt`, the
  per-page `.md` routes.
- `public/` - static files served as-is (`_headers`, images). Redirects live in
  `worker.mjs`.

Search is [Algolia DocSearch](https://docsearch.algolia.com/) (index
`connect-minekube`), opened from `src/components/Search.astro` or with Ctrl/⌘ K
or `/`. Its script loads on first use. Algolia's crawler indexes the live site,
so search results show production content in every environment.

Asides use Starlight syntax: `:::note`, `:::tip`, `:::caution`, `:::danger`,
with an optional title in brackets (`:::tip[Title]`).

### Docs structure

The sidebar (`astro.config.mjs`) follows the order a reader needs things, the same split
Cloudflare Docs and VitePress use:

- **Get started** - overview, quick start, downloads, joining. Enough to go from zero to a
  running server.
- **Connectors** - one page per Connector (Gate, Java plugin) plus an overview to choose.
- **Concepts** - how Connect works: tunnels, edge locations, protection. Explains, no steps.
- **Guides** - one task per page, titled by what the reader wants to do ("Use a custom
  domain"). Steps first, background after.
- **Reference** - lookup material: compatibility matrix, integration and API details.
- **About Connect** - background and plans (why, use cases, roadmap).

Page titles are short and in sentence case. URLs never change when a page moves group; if
a page must be renamed, keep the old URL working.

### Build

```sh
$ bun run check:docs
$ bun run build
$ bun run test:worker
$ bun run check:changelog-layout
```

The build generates the site into `dist/` with `/llms.txt`, `/llms-full.txt`,
and a Markdown `.md` route for every included documentation page. It then
validates that the LLM index only links to generated files. The changelog
layout check uses an installed Chrome browser to
verify Cloudflare-style entry-by-entry rail continuity, exact rail/node/date
geometry, sticky entry-date boundaries, product filtering, and the rail-free
mobile layout against the built site.

### Deployment

Our docs are deployed as [Cloudflare Workers Static
Assets](https://developers.cloudflare.com/workers/static-assets/). There is no
`wrangler.jsonc`: the Worker configuration lives in `worker.config.mjs`, and
`astro.config.mjs` passes it to the [Cloudflare Vite
plugin](https://developers.cloudflare.com/workers/vite-plugin/). `astro build`
bundles `worker.mjs` into `dist/worker/` with a generated `wrangler.json`, and
`wrangler deploy` deploys that build. `CONNECT_DOCS_TARGET=canary` at build
time selects the canary Worker (`connect-docs-canary.minekube.com`) instead of
production (`minekube.com`). Production also answers on the site's old host,
`connect.minekube.com`, and redirects every path there to the same page on
`minekube.com` (its `/` to the Connect landing, `/connect/`); only the Bedrock
verifier metadata under `/.well-known/minekube-connect/` stays served there,
because the Connect plugin pins that origin. The Worker runs first for every
request, so it owns every redirect (there is no `public/_redirects`).
`bun run dev` runs the Worker's own routes (redirects, canonical `.html`
redirects, `.md` content type); to test the build exactly as Cloudflare serves
it, including `public/_headers`, run `bunx wrangler dev` after `bun run build`.

GitHub Actions deploys it (`.github/workflows/docs-deploy.yml`): a push to
`main` that touches `.web/**` deploys production, and a push to the
`docs-canary` branch deploys the canary. Validate a change on the canary first
by pushing it to `docs-canary`, then merge it to `main`:

```sh
$ git push origin HEAD:docs-canary
# validate https://connect-docs-canary.minekube.com
```

The workflow authenticates with the `CLOUDFLARE_API_TOKEN` secret (an account
token with only Workers Scripts Edit) and the `CLOUDFLARE_ACCOUNT_ID` variable.
`bun run deploy:worker:canary` and `bun run deploy:worker` do the same from a
logged-in machine.

Search results come from Algolia's crawler, which reads the live production
site. Its configuration is kept in `algolia-crawler.config.js` and applied by
hand in the Algolia Crawler dashboard, which also holds the crawler's API key.
When the page markup changes, update the selectors in that file, paste it into
the dashboard, recrawl right after the production deploy, and check a few
queries.
