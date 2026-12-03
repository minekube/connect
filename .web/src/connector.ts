// The Connect plugin downloads, shared by the home hero, the docs overview and every other download button.
// The latest release is read once per build (visitors' browsers make no GitHub request). If GitHub cannot be
// reached during the build, the version and the file sizes are simply left out.
export const releaseUrl = 'https://github.com/minekube/connect-java/releases/download/latest'

let version = ''
const sizes: Record<string, number> = {}
try {
  const r = await fetch('https://api.github.com/repos/minekube/connect-java/releases/latest', {headers: {accept: 'application/vnd.github+json'}})
  if (r.ok) {
    const d = (await r.json()) as {tag_name?: string; assets?: {name: string; size: number}[]}
    version = String(d.tag_name ?? '').replace(/^v/, '')
    for (const a of d.assets ?? []) sizes[a.name] = a.size
  }
} catch {}

// "59 MB", as GitHub lists release assets (1 MB = 1024 KB); empty when the size is unknown.
export const fileSize = (file: string) => (sizes[file] ? `${Math.round(sizes[file] / 1048576)} MB` : '')

export type Platform = {name: string; icon: string; file: string; links: [string, string][]}
export const platforms: Platform[] = [
  {name: 'Paper / Spigot', icon: '/images/logos/paper-96.webp', file: 'connect-spigot.jar', links: [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]},
  {name: 'Velocity', icon: '/images/logos/velocity-96.webp', file: 'connect-velocity.jar', links: [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]},
  {name: 'BungeeCord', icon: '/images/logos/spigot-96.webp', file: 'connect-bungee.jar', links: [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]},
  {name: 'Gate', icon: '/images/logos/minekube-96.webp', file: '', links: [['Gate connector', '/guide/connectors/gate'], ['Forwarding and topologies', '/guide/topologies'], ['Join your server', '/guide/joining']]},
]

// "v0.16.0 · 59 MB" for a release file; empty parts are left out.
export const fileMeta = (file: string) => [version && `v${version}`, fileSize(file)].filter(Boolean).join(' · ')
