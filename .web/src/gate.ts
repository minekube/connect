// How to install Gate: one command per platform, for its landing page.
import type {Platform, Product} from './release'

export const releaseUrl = 'https://github.com/minekube/gate/releases/latest'

const more: [string, string] = ['Quick start', '/gate/quick-start']
// the install scripts stay on gate.minekube.com, where everybody knows them from
export const platforms: Platform[] = [
  {
    name: 'Linux', icon: '/images/logos/linux.svg', file: '',
    command: 'curl -fsSL https://gate.minekube.com/install | bash',
    hint: 'Puts the program into <code>~/.local/bin</code>. Then start it with <code>gate</code>.',
    links: [more, ['What the script does', '/gate/install/binaries#what-the-installation-scripts-do'], ['Download by hand', '/gate/install/binaries#manual-download']],
  },
  {
    name: 'macOS', icon: '/images/logos/apple.svg', file: '',
    command: 'curl -fsSL https://gate.minekube.com/install | bash',
    hint: 'Puts the program into <code>~/.local/bin</code>. Then start it with <code>gate</code>.',
    links: [more, ['What the script does', '/gate/install/binaries#what-the-installation-scripts-do'], ['Download by hand', '/gate/install/binaries#manual-download']],
  },
  {
    name: 'Windows', icon: '/images/logos/windows.svg', file: '',
    command: 'powershell -c "irm https://gate.minekube.com/install.ps1 | iex"',
    hint: 'Puts the program into <code>%LOCALAPPDATA%\\Gate\\bin</code>. Then start it with <code>gate</code>.',
    links: [more, ['What the script does', '/gate/install/binaries#what-the-installation-scripts-do'], ['Download by hand', '/gate/install/binaries#manual-download']],
  },
  {
    name: 'Docker', icon: '/images/logos/docker.svg', file: '',
    command: 'docker run -it --rm ghcr.io/minekube/gate:latest',
    hint: 'A minimal image without a shell. There is another one with Java in it.',
    links: [['Gate in Docker', '/gate/install/docker'], ['Mount your config', '/gate/install/docker#mounting-a-config-file']],
  },
  {
    name: 'Go', icon: '/images/logos/go.svg', file: '',
    command: 'go install go.minekube.com/gate@latest',
    hint: 'Builds Gate from source. You need Go and Git.',
    links: [['Install with Go', '/gate/install/go'], ['Extend Gate', '/gate/developers/']],
  },
  {
    name: 'Kubernetes', icon: '/images/logos/kubernetes.svg', file: '',
    command: 'kubectl apply -f https://raw.githubusercontent.com/minekube/gate/master/.examples/kubernetes/bundle.yaml',
    hint: 'Starts an example network: Gate on port 32556 of your nodes, with two Minecraft servers behind it.',
    links: [['Gate in Kubernetes', '/gate/install/kubernetes'], ['Make it your own with Kustomize', '/gate/install/kubernetes#using-kustomize-recommended']],
  },
]

export const gate: Product = {platforms, releaseUrl, fileMeta: () => '', next: {text: 'Quick start', href: '/gate/quick-start'}}
