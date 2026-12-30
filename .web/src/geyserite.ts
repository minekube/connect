// The Geyserite downloads: the plugins, and the programs for servers without one.
import {readRelease, type Platform, type Product} from './release'

export const releaseUrl = 'https://github.com/minekube/geyserite/releases/latest/download'

const links: [string, string][] = [['Plugin guide', '/geyserite/plugin'], ['Coming from Geyser', '/geyserite/from-geyser'], ['If it doesn\'t work', '/geyserite/troubleshooting']]
const pluginHint = 'Put it in <code>plugins/</code>, start the server and open port 19132 for TCP and UDP.'
export const platforms: Platform[] = [
  {name: 'Paper / Folia', icon: '/images/logos/paper-96.webp', file: 'geyserite-paper.jar', hint: pluginHint, links},
  {name: 'Velocity', icon: '/images/logos/velocity-96.webp', file: 'geyserite-velocity.jar', hint: pluginHint, links},
  {name: 'Fabric', icon: '/images/logos/fabric.png', file: 'geyserite-fabric.jar', hint: 'Put it in <code>mods/</code> next to <a href="https://modrinth.com/mod/fabric-api">Fabric API</a>, start the server and open port 19132 for TCP and UDP.', links},
  {
    name: 'Standalone', icon: '/images/logos/terminal.svg', file: '',
    action: {text: 'Choose your system', meta: 'Linux, Windows, macOS, Docker', href: '/geyserite/downloads#programs'},
    hint: 'One file that needs no Java, for any Java server, on the same machine or another one.',
    links: [['Standalone guide', '/geyserite/standalone'], ['Docker and Kubernetes', '/geyserite/containers'], ['Coming from Geyser', '/geyserite/from-geyser']],
  },
]

const programs = ['linux-amd64', 'linux-arm64', 'linux-amd64-musl', 'linux-arm64-musl', 'windows-amd64.exe', 'darwin-arm64'].map((s) => `geyserite-${s}`)
export const {version, fileSize, fileMeta} = await readRelease('geyserite', 'minekube/geyserite', releaseUrl, [...platforms.flatMap((p) => p.file || []), ...programs])

export const geyserite: Product = {platforms, releaseUrl, fileMeta, next: {text: 'Read the plugin guide', href: '/geyserite/plugin'}}
