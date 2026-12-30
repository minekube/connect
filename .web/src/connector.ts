// The Connect plugin downloads, shared by the home page downloads, the docs overview and every other download button.
import {readRelease, type Platform, type Product} from './release'

export type {Platform}
export const releaseUrl = 'https://github.com/minekube/connect-java/releases/download/latest'

const pluginLinks: [string, string][] = [['Java plugin connector', '/guide/connectors/plugin'], ['All downloads', '/guide/downloads'], ['Join your server', '/guide/joining']]
const pluginHint = 'Put it in <code>plugins/</code> and start the server. The console prints your public address.'
export const platforms: Platform[] = [
  {name: 'Paper / Spigot', icon: '/images/logos/paper-96.webp', file: 'connect-spigot.jar', hint: pluginHint, links: pluginLinks},
  {name: 'Velocity', icon: '/images/logos/velocity-96.webp', file: 'connect-velocity.jar', hint: pluginHint, links: pluginLinks},
  {name: 'BungeeCord', icon: '/images/logos/spigot-96.webp', file: 'connect-bungee.jar', hint: pluginHint, links: pluginLinks},
  {
    name: 'Gate', icon: '/images/logos/minekube-96.webp', file: '', tag: 'Built in',
    action: {text: 'Enable Connect in Gate', meta: 'Opens the Gate guide', href: 'https://gate.minekube.com/guide/connect', external: true},
    hint: "Set <code>connect.enabled: true</code> in Gate's <code>config.yml</code>. Gate prints your public address.",
    links: [['Gate connector', '/guide/connectors/gate'], ['Forwarding and topologies', '/guide/topologies'], ['Join your server', '/guide/joining']],
  },
]

export const {version, fileSize, fileMeta} = await readRelease('connector', 'minekube/connect-java', releaseUrl, platforms.flatMap((p) => p.file || []))

export const connector: Product = {platforms, releaseUrl, fileMeta, next: {text: 'Follow the quick start', href: '/guide/quick-start'}}
