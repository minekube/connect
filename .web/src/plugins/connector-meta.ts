// Fills the version and size into the download buttons that Markdown pages write by hand (the Downloads pages):
// <small data-connector-meta="connect-spigot.jar"></small> becomes <small>v0.16.0 · 59 MB</small>, from the same
// build-time release data as the ConnectorDownload component. When GitHub was unreachable, the line is left out.
// data-geyserite-meta and data-vivianite-meta do the same for the files of those.
import {fileMeta} from '../connector'
import {fileMeta as geyseriteMeta} from '../geyserite'
import {fileMeta as vivianiteMeta} from '../vivianite'

type Node = {type: string; value?: string; children?: Node[]}
const slot = /<small data-(connector|geyserite|vivianite)-meta="([^"]+)"><\/small>/g

const metas: Record<string, (file: string) => string> = {connector: fileMeta, geyserite: geyseriteMeta, vivianite: vivianiteMeta}

export function remarkConnectorMeta() {
  const walk = (n: Node) => {
    if (n.type === 'html' && n.value?.includes('-meta="')) {
      n.value = n.value.replace(slot, (_, product: string, file: string) => {
        const meta = metas[product](file)
        return meta ? `<small>${meta}</small>` : ''
      })
    }
    n.children?.forEach(walk)
  }
  return (tree: Node) => walk(tree)
}
