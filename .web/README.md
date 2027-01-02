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
- `games-switch.mjs` - the switch for Minekube Games and the pages it hides (see [Minekube Games](#minekube-games)).
- `moved.mjs` - every address that changed, and the old hosts of the site (see [Addresses](#addresses)).
- `src/gate-files/` - copies of files of the [Gate repository](https://github.com/minekube/gate) that the pages in
  `gate/` show. `bun run sync:gate <checkout of Gate>` updates them, and the workflow `docs-sync-gate` opens a pull
  request when they changed. Never edit them here.
- `src/components/` - Starlight overrides (`Header`, `Head`, `PageTitle`,
  `MarkdownContent`, `Footer`, `Search`, `ThemeSwitch`), the landings (`home/`, see [Landings](#landings)), changelog
  shell, blog list, team and the Vue components for plans, positions and the globe (`vue/`).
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

### Landings

The home page, `/products`, `/connect/`, `/gate/`, `/geyserite/`, `/vivianite/` and `/cloud/` are one family. Their
components are in `src/components/home/`, and `base.css` there has what they share: type, buttons, colours and spacing.
The words of Gate, Geyserite and Vivianite are in `src/<product>-landing.ts`, which their `.md` versions read as well.

The 3D scenes are built in code with three.js (`src/home/kit/`, the one of each product in `kit/heroes/`). A page
shows a picture first and loads its scene when it is idle. The picture comes from the same code, so after a change there
run `bun scripts/home-art.ts [part of a name]`. It also renders the loops of the home page. `bun scripts/share-images.ts`
renders the pictures for shared links (`public/share/`). Both need Chrome, and the loops need ffmpeg.

Every page without a sidebar ends with the night footer (`src/components/NightFooter.astro`, `src/home/night.ts`): the
links of the site and the name in blocks, with guests who wake up when somebody comes near. Docs pages keep the slim bar
of `Footer.astro`. Its pictures are `letter-*` and `*-asleep` in `src/home/art/`, from `home-art.ts` as well.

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
$ bun run check:games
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

### Minekube Games

Minekube Games isn't ready yet, so the site is built without it. `MINEKUBE_GAMES` is the switch, `on` or `off`, and `off`
without it. Like `CONNECT_OLD_HOSTS` it is a repository variable that is built into the site and the Worker: a new value does
nothing until the production deployment runs again.

- **Off** hides Minekube Games and everything that only works with it, the `mk` CLI and the Minekube plugin. The list is
  `gamesPages` in `games-switch.mjs`. These pages are not built and nothing on the site names or links them: not the home
  page, the menus, the sitemap, the feeds, `llms.txt` or the `.md` pages. Their addresses, old ones included, lead to the
  page named in that list with a 302 that no browser keeps.
- **On** brings all of it back. The content stays in the repository.
- `/install` and `/install.ps1`, the installers of the CLI, are served in both positions. Off, nothing links them.

Text on other pages that only fits one position stands between markers, on lines of their own. In MDX a marker is
`{/* games: on */}`. In frontmatter it is `# games: on`, and the lines for `off` are comments:

```md
<!-- games: on -->
Read more about [Minekube Games](/games/).
<!-- games: off -->
Read more about [Gate](/gate/).
<!-- games: end -->
```

`bun run check:games` checks a build in the position it was built in: off, that no page, feed or script still names or links
any of it. The other checks follow the position of the build as well, and CI builds and checks both:

```sh
$ MINEKUBE_GAMES=on bun run build && bun run check:games
```

To turn it on:

1. Set the variable and deploy production:
   ```sh
   $ gh variable set MINEKUBE_GAMES -R minekube/connect --body on
   $ gh workflow run docs-deploy.yml -R minekube/connect --ref main -f target=production
   ```
   Wait for the run. Check: `MINEKUBE_GAMES=on node scripts/check-old-urls.mjs live`.
2. Set `games` to `true` in `algolia-crawler.config.js`, paste it into the Algolia dashboard and recrawl.

Back: the same with `--body off` and `false`.

### Addresses

The site was two sites, connect.minekube.com and minekube.com. `worker.mjs` answers every old address:

- a page with one redirect to its address on minekube.com today, with the query kept;
- a file that programs read (feeds, `llms.txt`, `.md` pages, pictures) with the file itself, on the old host too. The
  feeds on connect.minekube.com keep the item ids they had there, so no reader gets old items again;
- `/.well-known/minekube-connect/*`, which the edge and the connectors read on connect.minekube.com, from the Connect
  service, never with a redirect.

When a page moves, add its old path to `moved.mjs` and a line to `scripts/fixtures/old-urls.txt`.
`bun run check:old-urls` walks that list against the build in every stage of the move below,
`node scripts/check-old-urls.mjs http://127.0.0.1:8787` against a running preview, and
`node scripts/check-old-urls.mjs live` against the real addresses. Links in the content that still use an old address are
rewritten during the build.

### The server list

`/servers/` shows the servers on Connect, and `/servers/<name>` one of them. The pages are built like all others
(`src/content/docs/servers/`), and the Worker fills in the servers (`servers/`). The list is a public API of the
dashboard, `https://app.minekube.com/api/servers`; each data center keeps it for a minute, and for an hour when the API
does not answer. When the API answers 404, the list is switched off, and `/servers/` leads to the page about the Browser Hub.

To see the pages with made-up servers, without the API:

```sh
$ bun run build && bun run preview:servers
```

Then open http://localhost:8794/servers/.

### The move to minekube.com

Three things decide who answers what: the Worker that is deployed, the routes in the Cloudflare dashboard, and the
repository variable `CONNECT_OLD_HOSTS`. The variable is built into the Worker: **a new value does nothing until the
production deployment runs again.** Without it the stage is `serve`.

| Stage | connect.minekube.com | Redirects |
| --- | --- | --- |
| `serve` | shows the pages itself | 302, `no-store` |
| `try` | sends its pages to minekube.com | 302, `no-store` |
| `redirect` | sends its pages to minekube.com | 301, kept for an hour |

www.minekube.com, minekube.dev and www.minekube.dev send their pages to minekube.com in every stage.

"Deploy production" below is always this command. Without `target=production` it deploys only the canary:

```sh
$ gh workflow run docs-deploy.yml -R minekube/connect --ref main -f target=production
# wait for this run to succeed before the next check
$ gh run watch -R minekube/connect --exit-status
```

Two things that must not happen:

- **Never leave `serve` before step 4 is done.** The site that was on minekube.com before sends pages such as `/gate/` to
  connect.minekube.com, so the two would send them back and forth without end. Any deployment after the variable was set
  would start that, also one a bot triggers. `scripts/check-switch.mjs` stops such a deployment when it can see it.
- **Never deploy and never remove the site before**, the stack `minekube-website` of the repository minekube/minekube,
  until www.minekube.com, minekube.dev, www.minekube.dev and developers.minekube.com have all moved elsewhere. It holds
  the custom domains of these four names. The DNS records that the routes of steps 3 and 5 need come from them, and older
  Connect plugins download through developers.minekube.com. It also declares the route `minekube.com/*`: deploying it
  takes that route back, which starts the loop in the stages `try` and `redirect`.

Each step can be taken back, in the reverse order. Routes win over custom domains of the same name, so no DNS record and
no custom domain changes, and the Worker of the site before stays as it is.

1. **Make the Worker public.** Make sure that `connect-minekube-worker` is public at Worker level, not only for its
   hostname; www.minekube.com and the minekube.dev names need it.
   Back: undo it, after everything below.
2. **Merge.** The merge deploys production by itself: the whole site is on connect.minekube.com, in the stage `serve`.
   Check: `node scripts/check-old-urls.mjs live serve`.
   Back: revert the merge, which deploys the site before. `/` and `/guide/*` work again at once, as no browser keeps a
   redirect of this stage. The new addresses on connect.minekube.com, such as `/connect/quick-start`, are a 404 then.
3. **Try one name.** Cloudflare dashboard, zone minekube.com, Workers Routes: add `www.minekube.com/*` with
   `connect-minekube-worker`.
   Check in a private window that `https://www.minekube.com/plans` leads to `https://minekube.com/plans` without a login
   page, and that `curl -sI https://www.minekube.com/plans` answers 302 with `cache-control: no-store`.
   Back: delete the route. The custom domain answers again.
4. **Point minekube.com to this Worker.** In the same list, write down which Worker the route `minekube.com/*` has, then
   edit it and choose `connect-minekube-worker`.
   Check `/`, `/gate/`, `/install` and `/feed.rss` on minekube.com, in a private window, and that `/games/` leads to `/`.
   Back: choose the Worker written down.
5. **Point minekube.dev to this Worker.** In the zone minekube.dev add `minekube.dev/*` and `www.minekube.dev/*` with
   `connect-minekube-worker`. Check `/plans` on both, as in step 3.
   Back: delete the two routes.
6. **Try the redirects.** Set the variable, then deploy production:
   ```sh
   $ gh variable set CONNECT_OLD_HOSTS -R minekube/connect --body try
   $ gh workflow run docs-deploy.yml -R minekube/connect --ref main -f target=production
   ```
   Wait for the run. Check: `node scripts/check-old-urls.mjs live try`.
   Back: the same with `--body serve`, wait for the run, and `node scripts/check-old-urls.mjs live serve` has to pass.
7. **Accept the move.** Set the variable, then deploy production:
   ```sh
   $ gh variable set CONNECT_OLD_HOSTS -R minekube/connect --body redirect
   $ gh workflow run docs-deploy.yml -R minekube/connect --ref main -f target=production
   ```
   Wait for the run. Check: `node scripts/check-old-urls.mjs live`.
   Back, in this order:
   1. `gh variable set CONNECT_OLD_HOSTS -R minekube/connect --body serve`
   2. `gh workflow run docs-deploy.yml -R minekube/connect --ref main -f target=production`, and wait for the run.
   3. `node scripts/check-old-urls.mjs live serve` has to pass. Until it does, browsers still get new 301s.
   4. **Only now the hour starts.** Wait for it, until browsers have dropped the 301s.
   5. Only then take back steps 5, 4 and 3, or visitors with a kept redirect go in circles.
8. **Gate.** Only after the check of step 7 has passed: merge the change that sends gate.minekube.com to minekube.com
   directly (`docs` in `.web/redirects.mjs` of the Gate repository).
   Back: revert it. Browsers keep these redirects for an hour.
9. **Search.** Save the configuration that the Algolia dashboard has, paste `algolia-crawler.config.js` and recrawl.
   Back: paste the saved one and recrawl.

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
`public/_headers`, run
`bunx wrangler dev --var OLD_HOSTS:redirect` after `bun run build`. Without `--var` the old hosts behave as in the
stage `serve`.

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

`bun run deploy:worker:canary` and `bun run deploy:worker` do the same from a
logged-in machine. There `CONNECT_OLD_HOSTS` and `MINEKUBE_GAMES` are variables of the shell: once the
site has left the stage `serve`, or has Minekube Games, set them to the values of the repository variables, or the
deployment puts connect.minekube.com back to `serve` and hides Minekube Games.

Search results come from Algolia's crawler, which reads the live production
site. Its configuration is kept in `algolia-crawler.config.js` and applied by
hand in the Algolia Crawler dashboard, which also holds the crawler's API key.
When the page markup changes, update the selectors in that file, paste it into
the dashboard, recrawl right after the production deploy, and check a few
queries.
