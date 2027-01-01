// The Vivianite downloads: Gate, which starts it by itself, and the programs for all other proxies.
import {existsSync} from 'node:fs'
import {notReady} from './draft.mjs'
import {readRelease, type Platform, type Product} from './release'

export const releaseUrl = 'https://github.com/minekube/vivianite/releases/latest/download'

const links: [string, string][] = [['Standalone guide', '/vivianite/standalone'], ['Other files', '/vivianite/downloads#programs'], ['If it doesn\'t work', '/vivianite/troubleshooting']]
const hint = (command: string) => `Start it between your proxy and your server: <code>${command} --server 127.0.0.1:25565</code>. Then send the proxy to port 25566.`
export const platforms: Platform[] = [
  {
    name: 'Gate', icon: '/images/logos/minekube-96.webp', file: '', tag: 'Built in', guide: true,
    action: {text: 'Turn it on in Gate', meta: 'Opens the Gate guide', href: 'https://gate.minekube.com/guide/multi-version', external: true},
    hint: "Set <code>via.enabled: true</code> in Gate's <code>config.yml</code>. Gate downloads Vivianite, starts it, and leads your players through it.",
    links: [['With Gate', '/vivianite/gate'], ['Coming from vialite', '/vivianite/from-vialite'], ['Install Gate', 'https://gate.minekube.com/guide/install/']],
  },
  {name: 'Linux', icon: '/images/logos/linux.svg', file: 'vivianite-linux-amd64', hint: hint('./vivianite-linux-amd64'), links},
  {name: 'Windows', icon: '/images/logos/windows.svg', file: 'vivianite-windows-amd64.exe', hint: hint('vivianite-windows-amd64.exe'), links},
  {name: 'macOS', icon: '/images/logos/apple.svg', file: 'vivianite-darwin-arm64', hint: hint('./vivianite-darwin-arm64'), links},
  {
    name: 'Docker', icon: '/images/logos/docker.svg', file: '', guide: true,
    action: {text: 'Run it in a container', meta: 'ghcr.io/minekube/vivianite', href: '/vivianite/containers'},
    hint: 'A small image for Intel, AMD and ARM, without a shell and without Java.',
    links: [['Docker and Kubernetes', '/vivianite/containers'], ['Standalone guide', '/vivianite/standalone']],
  },
]

const programs = ['linux-amd64', 'linux-arm64', 'linux-amd64-musl', 'linux-arm64-musl', 'windows-amd64.exe', 'darwin-arm64'].map((s) => `vivianite-${s}`)
export const {version, fileSize, fileMeta} = await readRelease('vivianite', 'minekube/vivianite', releaseUrl, [...programs, 'SHA256SUMS'], {required: true})

export const vivianite: Product = {platforms, releaseUrl, fileMeta, next: {text: 'Read the guide', href: '/vivianite/standalone'}}

export const film = '/blog/vivianite/launch.mp4'
if (!existsSync(`public${film}`)) notReady(`public${film} is missing: the landing page and the post start with this film`)
