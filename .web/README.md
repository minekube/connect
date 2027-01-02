# minekube.com

The website of Minekube and the docs of all its products. It is built with [Astro Starlight](https://starlight.astro.build/),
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

- `src/content/docs/` - every page. A product is the first folder (`connect/`, `gate/`, `games/`, ...), next to
  `blog/`, `changelog/` and the pages of Minekube as a whole (`index.mdx`, `products.mdx`, `plans.mdx`, ...).
  Paths map 1:1 to URLs. One page is the exception: a bot writes `guide/supported-versions.md`, which is published
  as `/connect/supported-versions` (`src/content.config.ts`).
- `src/directory.ts` - the products: URL, name, group and description. The menu in the header, `/products` and
  `llms.txt` read it. `src/sidebars.ts` has the sidebar of each.
- `moved.mjs` - every address that changed, and the old hosts of the site (see [Addresses](#addresses)).
- `src/gate-files/` - copies of files of the [Gate repository](https://github.com/minekube/gate) that the pages in
  `gate/` show. `bun run sync:gate <checkout of Gate>` updates them, and the workflow `docs-sync-gate` opens a pull
  request when they changed. Never edit them here.
- `src/components/` - Starlight overrides (`Header`, `Head`, `PageTitle`,
  `MarkdownContent`, `Footer`, `Search`, `ThemeSwitch`), the home page (`MinekubeHome.astro`) and the landing pages of
  the products (`Home.astro` is the one of Connect), changelog shell, blog list, team and the Vue components for
  plans, positions and the globe (`vue/`).
- `src/plugins/markdown.mjs` - the markdown features kept from the VitePress
  site: `<!--@include: ./file.md-->`, `:::code-group`, `:::details[Title]`,
  `<Badge type="tip|note|caution|danger">` and VitePress-compatible heading ids.
- `src/pages/` - `feed.rss`, `changelog.rss`, `llms.txt`, `llms-full.txt`, the
  per-page `.md` routes.
- `public/` - static files served as-is (`_headers`, images). `install` and `install.ps1` are the installers of the
  Minekube CLI, with the releases they install from filled in; their source is in the repository of the CLI.

Search is [Algolia DocSearch](https://docsearch.algolia.com/) (index
`connect-minekube`), opened from `src/components/Search.astro` or with Ctrl/⌘ K
or `/`. Its script loads on first use. Algolia's crawler indexes the live site,
so search results show production content in every environment.

Asides use Starlight syntax: `:::note`, `:::tip`, `:::caution`, `:::danger`,
with an optional title in brackets (`:::tip[Title]`).

### Docs structure

Connect's sidebar (`src/sidebars.ts`) follows the order a reader needs things, the same split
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
$ bun run check:old-urls
$ bun run test:worker
$ bun run test:scenes
$ bun run check:changelog-layout
```

The build generates the site into `dist/` with `/llms.txt`, `/llms-full.txt`,
and a Markdown `.md` route for every included documentation page. It then
validates that the LLM index only links to generated files. The changelog
layout check uses an installed Chrome browser to
verify Cloudflare-style entry-by-entry rail continuity, exact rail/node/date
geometry, sticky entry-date boundaries, product filtering, and the rail-free
mobile layout against the built site.

### Addresses

The site was two sites, connect.minekube.com and minekube.com. `worker.mjs` answers every old address:

- a page with one permanent redirect to its address on minekube.com today, with the query kept;
- a file that programs read (feeds, `llms.txt`, `.md` pages, pictures) with the file itself, on the old host too;
- `/.well-known/minekube-connect/*`, which the edge and the connectors read on connect.minekube.com, from the Connect
  service, never with a redirect.

When a page moves, add its old path to `moved.mjs` and a line to `scripts/fixtures/old-urls.txt`.
`bun run check:old-urls` walks that list against the build, `node scripts/check-old-urls.mjs http://127.0.0.1:8787`
against a running preview, and `node scripts/check-old-urls.mjs live` against the real addresses. Links in the content
that still use an old address are rewritten during the build.

### Deployment

Our docs are deployed as [Cloudflare Workers Static
Assets](https://developers.cloudflare.com/workers/static-assets/). There is no
`wrangler.jsonc`: the Worker configuration lives in `worker.config.mjs`, and
`astro.config.mjs` passes it to the [Cloudflare Vite
plugin](https://developers.cloudflare.com/workers/vite-plugin/). `astro build`
bundles `worker.mjs` into `dist/worker/` with a generated `wrangler.json`, and
`wrangler deploy` deploys that build. `CONNECT_DOCS_TARGET=canary` at build
time selects the canary Worker (`connect-docs-canary.minekube.com`) instead of
production (`minekube.com`). `bun run dev` runs the Worker's own
routes (canonical `.html` redirects, `/discord`, `.md` content type); to test the
build exactly as Cloudflare serves it, including the redirects and
`public/_headers`, run `bunx wrangler dev` after `bun run build`.

GitHub Actions deploys it (`.github/workflows/docs-deploy.yml`): a push to
`main` that touches `.web/**` deploys production, and a push to the
`docs-canary` branch deploys the canary. Validate a change on the canary first
by pushing it to `docs-canary`, then merge it to `main`:

```sh
$ git push origin HEAD:docs-canary
# validate https://connect-docs-canary.minekube.com
```

The workflow authenticates with the `CLOUDFLARE_API_TOKEN` secret (an account
token with "Individual Workers: Editor" for only these two Workers) and the
`CLOUDFLARE_ACCOUNT_ID` variable. It can't change the custom domains, which are set
up in the Cloudflare dashboard.

The repository variable `CONNECT_OLD_HOSTS` says what the old hosts do with a page. Without it, or with `serve`, they
answer it themselves, which is for the time in which minekube.com is not served by this Worker. `redirect` sends
everybody to minekube.com. Setting it back to `serve` and running the workflow again takes the move back.

`bun run deploy:worker:canary` and `bun run deploy:worker` do the same from a
logged-in machine.

Search results come from Algolia's crawler, which reads the live production
site. Its configuration is kept in `algolia-crawler.config.js` and applied by
hand in the Algolia Crawler dashboard, which also holds the crawler's API key.
When the page markup changes, update the selectors in that file, paste it into
the dashboard, recrawl right after the production deploy, and check a few
queries.
