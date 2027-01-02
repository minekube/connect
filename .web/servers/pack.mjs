// The two files that bring a server into a launcher. Both hold no mods and no code, only the Minecraft version and the server:
//   prismPack     an instance for Prism Launcher, which joins the server when it is launched
//   modrinthPack  a modpack (.mrpack) for the Modrinth App, with the server in the list of servers
const encoder = new TextEncoder()
const text = (value) => encoder.encode(value)
const json = (value) => text(JSON.stringify(value, null, 2))

const join = (parts) => {
  const out = new Uint8Array(parts.reduce((size, part) => size + part.length, 0))
  let at = 0
  for (const part of parts) { out.set(part, at); at += part.length }
  return out
}

const table = Uint32Array.from({length: 256}, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n })
export const crc32 = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = table[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }

/** Little-endian fields, as [size in bytes, value]. */
const fields = (...list) => {
  const view = new DataView(new ArrayBuffer(list.reduce((size, [bytes]) => size + bytes, 0)))
  let at = 0
  for (const [bytes, value] of list) { if (bytes === 2) view.setUint16(at, value, true); else view.setUint32(at, value, true); at += bytes }
  return new Uint8Array(view.buffer)
}

/** A ZIP file without compression: the files are so small that it would save nothing. */
export function zip(files) {
  const parts = [], index = []
  let at = 0
  for (const [path, data] of Object.entries(files)) {
    const name = text(path)
    // version 2.0, names in UTF-8, stored, 1 January 1980
    const about = [[2, 20], [2, 0x0800], [2, 0], [2, 0], [2, 0x21], [4, crc32(data)], [4, data.length], [4, data.length], [2, name.length], [2, 0]]
    parts.push(fields([4, 0x04034b50], ...about), name, data)
    index.push(fields([4, 0x02014b50], [2, 20], ...about, [2, 0], [2, 0], [2, 0], [4, 0], [4, at]), name)
    at += 30 + name.length + data.length
  }
  const list = join(index), count = Object.keys(files).length
  return join([...parts, list, fields([4, 0x06054b50], [2, 0], [2, 0], [2, count], [2, count], [4, list.length], [4, at], [2, 0])])
}

/** Minecraft's list of servers (servers.dat): NBT without compression, {servers: [{name, ip}]}. */
export function serversDat(name, ip) {
  const word = (value) => { const bytes = text(value); return join([[bytes.length >> 8, bytes.length & 255], bytes]) }
  const string = (key, value) => join([[8], word(key), word(value)])
  return join([[10], word(''), [9], word('servers'), [10, 0, 0, 0, 1], string('name', name), string('ip', ip), [0, 0]])
}

export const prismPack = ({name, ip, version, icon}) => zip({
  'instance.cfg': text(`[General]\nConfigVersion=1.3\nInstanceType=OneSix\nname=${name}\n${icon ? `iconKey=${name}\n` : ''}JoinServerOnLaunch=true\nJoinServerOnLaunchAddress=${ip}\n`),
  'mmc-pack.json': json({formatVersion: 1, components: [{uid: 'net.minecraft', version, important: true}]}),
  ...(icon && {[`${name}.png`]: icon}),
  '.minecraft/servers.dat': serversDat(name, ip),
})

export const modrinthPack = ({name, ip, version, icon}) => zip({
  'modrinth.index.json': json({formatVersion: 1, game: 'minecraft', versionId: '1', name, files: [], dependencies: {minecraft: version}}),
  'overrides/servers.dat': serversDat(name, ip),
  ...(icon && {'overrides/icon.png': icon}),
})
