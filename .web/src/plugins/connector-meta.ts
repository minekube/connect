// Fills the version and size into the download buttons that Markdown pages write by hand (the Downloads page):
// <small data-connector-meta="connect-spigot.jar"></small> becomes <small>v0.16.0 · 59 MB</small>, from the same
// build-time release data as the ConnectorDownload component. When GitHub was unreachable, the line is left out.
import {fileMeta} from '../connector'

type Node = {type: string; value?: string; children?: Node[]}
const slot = /<small data-connector-meta="([^"]+)"><\/small>/g

export function remarkConnectorMeta() {
  const walk = (n: Node) => {
    if (n.type === 'html' && n.value?.includes('data-connector-meta')) {
      n.value = n.value.replace(slot, (_, file: string) => (fileMeta(file) ? `<small>${fileMeta(file)}</small>` : ''))
    }
    n.children?.forEach(walk)
  }
  return (tree: Node) => walk(tree)
}
