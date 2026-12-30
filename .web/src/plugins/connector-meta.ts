// Fills the version and size into the download buttons that Markdown pages write by hand (the Downloads pages):
// <small data-connector-meta="connect-spigot.jar"></small> becomes <small>v0.16.0 · 59 MB</small>, from the same
// build-time release data as the ConnectorDownload component. When GitHub was unreachable, the line is left out.
// data-geyserite-meta does the same for a file of Geyserite.
import {fileMeta} from '../connector'
import {fileMeta as geyseriteMeta} from '../geyserite'

type Node = {type: string; value?: string; children?: Node[]}
const slot = /<small data-(connector|geyserite)-meta="([^"]+)"><\/small>/g

export function remarkConnectorMeta() {
  const walk = (n: Node) => {
    if (n.type === 'html' && n.value?.includes('-meta="')) {
      n.value = n.value.replace(slot, (_, product: string, file: string) => {
        const meta = product === 'geyserite' ? geyseriteMeta(file) : fileMeta(file)
        return meta ? `<small>${meta}</small>` : ''
      })
    }
    n.children?.forEach(walk)
  }
  return (tree: Node) => walk(tree)
}
