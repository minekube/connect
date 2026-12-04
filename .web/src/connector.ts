// The Connect plugin downloads, shared by the home page downloads, the docs overview and every other download button.
// The latest release is read once per build (visitors' browsers make no GitHub request). If GitHub cannot be
// reached during the build, the version and the file sizes are simply left out.
export const releaseUrl = 'https://github.com/minekube/connect-java/releases/download/latest'

export type Platform = {name: string; icon: string; file: string; links: [string, string][]}
export const platforms: Platform[] = [
  {name: 'Paper / Spigot', icon: '/images/logos/paper-96.webp', file: 'connect-spigot.jar', links: [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]},
  {name: 'Velocity', icon: '/images/logos/velocity-96.webp', file: 'connect-velocity.jar', links: [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]},
  {name: 'BungeeCord', icon: '/images/logos/spigot-96.webp', file: 'connect-bungee.jar', links: [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]},
  {name: 'Gate', icon: '/images/logos/minekube-96.webp', file: '', links: [['Gate connector', '/guide/connectors/gate'], ['Forwarding and topologies', '/guide/topologies'], ['Join your server', '/guide/joining']]},
]

export let version = ''
const sizes: Record<string, number> = {}
// Read from the public release pages rather than the GitHub API, which allows only 60 requests an hour per address:
// the latest release redirects to its tag, and each file's download answers with its size.
try {
  const r = await fetch('https://github.com/minekube/connect-java/releases/latest', {method: 'HEAD', redirect: 'manual'})
  version = (r.headers.get('location') ?? '').match(/\/tag\/v?([^/]+)$/)?.[1] ?? ''
} catch {}
await Promise.all(
  platforms.filter((p) => p.file).map(async ({file}) => {
    try {
      const r = await fetch(`${releaseUrl}/${file}`, {method: 'HEAD'})
      const n = Number(r.headers.get('content-length'))
      if (r.ok && n > 0) sizes[file] = n
    } catch {}
  }),
)

// Say so in the build log when a lookup failed, so a button without its version or size never ships unnoticed.
const missing = [!version && 'version', ...platforms.filter((p) => p.file && !sizes[p.file]).map((p) => `size of ${p.file}`)].filter(Boolean)
if (missing.length) console.warn(`[connector] could not read the latest release (${missing.join(', ')}); the download buttons leave it out`)

// "59 MB", as GitHub lists release assets (1 MB = 1024 KB); empty when the size is unknown.
export const fileSize = (file: string) => (sizes[file] ? `${Math.round(sizes[file] / 1048576)} MB` : '')

// "v0.16.0 · 59 MB" for a release file (or with another separator, e.g. for a screen-reader label); empty parts are left out.
export const fileMeta = (file: string, sep = ' · ') => [version && `v${version}`, fileSize(file)].filter(Boolean).join(sep)
