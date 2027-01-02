// The world of the home page, from left to right along x: where players come from, the gate of Connect, the house with the
// server, the portal of Gate with its servers, and the cloud.
import {Blocks, hash, Mesher, shade, type Geometry} from './mesh'
import * as P from './props'

export const places = {
  bedrock: [-50, 12] as const, versions: [-50, -11] as const, connect: [-27, 0] as const, home: [2, 0] as const,
  hub: [27, 0] as const, survival: [27, -19] as const, lobby: [45, -9] as const, creative: [45, 9] as const, cloud: [27, 24] as const,
}

const path = ['#d8cfc0', '#cfc6b7', '#e0d8ca']
function trail(b: Blocks, x0: number, x1: number, z: number, wide = 1) {
  for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) for (let w = -wide; w <= wide; w++) if (b.has(x, -1, z + w)) b.set(x, -1, z + w, P.pick(path, x, 1, z + w))
}
function trailZ(b: Blocks, x: number, z0: number, z1: number, wide = 1) {
  for (let z = Math.min(z0, z1); z <= Math.max(z0, z1); z++) for (let w = -wide; w <= wide; w++) if (b.has(x + w, -1, z)) b.set(x + w, -1, z, P.pick(path, x + w, 1, z))
}
const tuft = (m: Mesher, x: number, z: number, color: string, y = 0) => { m.box(x, y, z, 0.12, 0.4, 0.12, '#3f8a3a', {r: 0.02}); m.box(x, y + 0.34, z, 0.3, 0.26, 0.3, color, {r: 0.05}) }

export function buildWorld(): Geometry[] {
  const b = new Blocks(), m = new Mesher()

  // ---- where Bedrock players come from: a blue island, with a phone as big as a house ----
  {
    const [x, z] = places.bedrock
    P.island(b, x, z, 7.5, 6.5, P.slate, {spots: '#6fa4cf', under: ['#3a5674', '#345070'], below: ['#2b4059', '#263a52'], seed: 2})
    trail(b, x - 1, x + 8, z)
    m.at(x - 3.6, 0, z - 3.1, 0.35)
    m.box(0, 0, 0, 3.1, 5.7, 0.7, '#1c2036', {r: 0.14}); m.box(0, 0.32, 0.3, 2.66, 5.05, 0.12, '#7fd3ff', {r: 0.05, glow: 0.55})
    for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) if (hash(i, j, 5) > 0.45) m.box(-1 + i * 0.66, 0.6 + j * 0.66, 0.37, 0.58, 0.58, 0.07, P.pick(['#4bb4ee', '#a9e4ff', '#5cc2f5', '#d8f4ff'], i, j), {r: 0.03, glow: 0.6})
    m.at(x - 1.5, 0, z + 4.1, -0.2)
    m.box(0, 0, 0, 2.7, 0.9, 1.5, '#f1eee8', {r: 0.16}); m.box(-0.75, 0.88, 0, 0.6, 0.1, 0.2, '#22263c', {r: 0.03}); m.box(-0.75, 0.88, 0, 0.2, 0.1, 0.6, '#22263c', {r: 0.03})
    ;[['#f0605a', 0.95, 0.2], ['#2fa873', 0.65, -0.1], ['#4bb4ee', 0.95, -0.4], ['#f6c945', 1.25, -0.1]].forEach(([c, px, pz]) => m.box(px as number, 0.86, pz as number, 0.25, 0.14, 0.25, c as string, {r: 0.05}))
    m.at(0, 0, 0)
  }
  // ---- where players of other Java versions come from ----
  {
    const [x, z] = places.versions
    P.island(b, x, z, 7.5, 6.5, P.olive, {spots: '#c3cf73', seed: 3})
    trail(b, x - 1, x + 8, z)
    P.tree(m, x - 4, 0, z + 3.2, 0.95, ['#6f8f3a', '#7a9b42', '#658434'])
    P.sign(m, '1.8', x - 1.6, 0, z - 3.6, {turn: 0.25, cell: 0.42, post: 1.7})
    P.sign(m, '26.4', x + 4.2, 0, z - 4, {turn: 0.1, cell: 0.3, post: 1.3})
    m.box(x - 5.2, 0, z - 1, 1, 0.8, 1, '#8b8d9c', {r: 0.06}); m.box(x - 4.5, 0, z - 2, 0.8, 0.5, 0.8, '#9698a6', {r: 0.06})
  }
  // ---- the gate of Connect ----
  {
    const [x, z] = places.connect
    P.island(b, x, z, 9.5, 11.5, P.grass, {spots: '#a8d763', deep: 5, seed: 4})
    trailZ(b, x - 6, -11, 12); trail(b, x - 6, x + 10, 0)
    trail(b, x - 12, x - 6, 12); trail(b, x - 12, x - 6, -11)
    P.connectGate(m, x + 0.5, 0, 0)
    P.tree(m, x + 3.6, 0, -7, 1); P.tree(m, x + 6, 0, 6.2, 0.75); P.tree(m, x - 0.4, 0, 9.2, 0.6)
    ;[[3, 4.5, '#f0605a'], [1, 5.6, '#f6c945'], [6.5, 3.2, '#f29ad2'], [5, -3.4, '#f6c945'], [0, -5.6, '#f29ad2'], [-2.5, -7.5, '#f0605a'], [-3.4, 4.4, '#ffffff']].forEach(([dx, dz, c]) => tuft(m, x + (dx as number), dz as number, c as string))
    m.box(x + 2, 0, -5.2, 0.9, 0.6, 0.8, '#9698a6', {r: 0.06})
  }
  const [cx0] = places.connect, cx = cx0
  // the tunnel to the house: a bridge with frames in the orange of Connect
  P.planks(m, cx0 + 9.2, -7.4, 0, 0, {wide: 3, colors: ['#ffd27a', '#ffc65c', '#ffdc96'], sag: 0.3})
  for (let i = 0; i < 4; i++) {
    const tx = cx0 + 10.6 + i * 2.55, ty = -0.55
    for (const s2 of [-1, 1]) m.box(tx, ty, s2 * 1.75, 0.34, 3.5, 0.34, '#ff9a10', {r: 0.05})
    m.box(tx, ty + 3.4, 0, 0.36, 0.36, 3.9, '#ffab2e', {r: 0.05, glow: 0.15})
    m.lamps.push([tx, 1.6, 0, 4])
  }
  // bridges of both: an orange arch for Geyserite, crystals for Vivianite
  P.planks(m, -42.6, cx - 7.4, 12, 0, {wide: 3, rail: '#d9a441'})
  P.arch(m, -38.2, -0.5, 12)
  P.planks(m, -42.6, cx - 7.4, -11, 0, {wide: 3, colors: ['#6fe0cd', '#58d0bd', '#8aeadb'], rail: '#2fc2ae'})
  ;[[-38.6, -14, 6.8, 1.55], [-37.1, -14.3, 4.4, 1.1], [-40, -14.4, 3.6, 1], [-38, -8, 3.2, 1.1], [-39.4, -7.7, 2.1, 0.85], [-36.7, -8.2, 1.6, 0.7]].forEach(([x, z, h, w], i) => P.crystal(m, x, -2.2, z, h + 1.8, w, 0.4 + i * 0.5))
  P.island(b, -38, -11, 3.2, 5.4, ['#2c6f70', '#276466', '#327b7a'], {y: -2, deep: 2, under: ['#24494f', '#203f46'], below: ['#1b343b'], seed: 7})

  // ---- the house: the server at home ----
  {
    const [x, z] = places.home
    P.island(b, x, z, 10, 9, P.grass, {spots: '#a8d763', deep: 6, seed: 1})
    trail(b, x - 11, x + 11, 0, 1)
    for (const [dx, dz] of [[5, 4], [6, 4], [4, 5], [5, 5], [6, 5], [7, 4], [5, 6], [4, 4]]) if (b.has(x + dx, -1, z + dz)) b.set(x + dx, -1, z + dz, P.pick(['#4b9be8', '#57a6ef', '#3f8edc'], dx, dz))
    P.house(m, x + 1.2, 0, -4.6); P.beacon(m, x + 1.2, 5.9, -4.6)
    P.tree(m, x - 5.8, 0, -3.6, 1.05); P.tree(m, x + 7, 0, -2.9, 0.8); P.tree(m, x - 7, 0, 5.2, 0.62)
    for (let i = 0; i < 6; i++) { m.box(x - 7.4 + i * 1, 0, 3.3, 0.22, 0.8, 0.22, '#8a5f43', {r: 0.03}); if (i < 5) { m.box(x - 6.9 + i, 0.5, 3.3, 1, 0.14, 0.12, '#9c6d4d', {r: 0.02}); m.box(x - 6.9 + i, 0.24, 3.3, 1, 0.14, 0.12, '#9c6d4d', {r: 0.02}) } }
    ;[[-2.4, 3.2, '#f0605a'], [-1, 5.4, '#f29ad2'], [0.6, 6.5, '#f6c945'], [-3.6, 7, '#ffffff'], [2.6, 2.6, '#f6c945'], [8, 2.4, '#f29ad2'], [-7.8, -1.9, '#f6c945']].forEach(([dx, dz, c]) => tuft(m, x + (dx as number), dz as number, c as string))
  }
  // ---- the hub: one entrance, several servers ----
  {
    const [x, z] = places.hub
    P.island(b, x, z, 9.2, 8.2, P.violet, {spots: '#8f74c4', under: ['#54407a', '#4b396f'], below: ['#382b55', '#31264b'], deep: 6, seed: 5})
    P.portal(m, x, 0, -1)
    for (const [dx, dz] of [[-6.6, 4], [6.6, 4], [-6.6, -4.6], [6.6, -4.6]]) { m.box(x + dx, 0, z + dz, 0.3, 2, 0.3, '#3a3350', {r: 0.04}); m.box(x + dx, 1.9, z + dz, 0.66, 0.66, 0.66, '#ffe19a', {r: 0.08, glow: 1}); m.lamps.push([x + dx, 2, z + dz, 4.5]) }
    m.lamps.push([x, 3, 2, 8])
    const [sx, sz] = places.survival
    P.island(b, sx, sz, 6.4, 5.4, P.grass, {spots: '#a8d763', seed: 8})
    P.tree(m, sx - 3.9, 0, sz - 2.2, 0.85); P.tree(m, sx + 4.2, 0, sz - 2.4, 0.8); P.sign(m, 'survival', sx + 0.2, 0, sz + 0.6, {cell: 0.25, post: 2.1})
    const [lx, lz] = places.lobby
    P.island(b, lx, lz, 6, 5.2, P.snow, {under: ['#b9a58f', '#ad9a85'], below: ['#8c7c6d', '#807163'], spots: '#ffd98a', seed: 9})
    P.sign(m, 'lobby', lx, 0, lz - 2.4, {cell: 0.3, post: 2})
    m.box(lx - 3, 0, lz + 0.5, 1.1, 1.1, 1.1, '#f0605a', {r: 0.08}); m.box(lx - 3, 1.1, lz + 0.5, 0.9, 0.9, 0.9, '#f6c945', {r: 0.08}); m.box(lx - 3, 2, lz + 0.5, 0.7, 0.7, 0.7, '#2ba7e6', {r: 0.07})
    const [gx, gz] = places.creative
    P.island(b, gx, gz, 6.2, 5.2, P.teal, {under: ['#1f5552', '#1b4b49'], below: ['#173c3c'], spots: '#47a59c', seed: 10})
    P.sign(m, 'creative', gx - 0.2, 0, gz - 2.6, {cell: 0.25, post: 2})
    ;[['#f0605a', 2.6, 1.2, 0.5], ['#f6c945', 3.6, 0.2, 1.3], ['#2ba7e6', 2.5, -0.8, 2.1]].forEach(([c, dx, dz, h]) => m.box(gx + (dx as number), h as number, gz + (dz as number), 1.3, 0.3, 1.3, c as string, {r: 0.06}))
    P.planks(m, 12, 18, 0, 0, {rail: '#d9a441', wide: 3})
    P.planks(m, sz + 5, -7.6, x, 0, {along: 'z', wide: 2.6, colors: ['#c6b2ff', '#b7a0f5', '#d6c6ff'], rail: '#8f74c4'})
    P.planks(m, 35.6, 39.6, -6, 0, {wide: 2.4, colors: ['#c6b2ff', '#b7a0f5', '#d6c6ff'], rail: '#8f74c4', sag: 0.2})
    P.planks(m, 35.6, 39.6, 6, 0, {wide: 2.4, colors: ['#c6b2ff', '#b7a0f5', '#d6c6ff'], rail: '#8f74c4', sag: 0.2})
  }
  // ---- the cloud: servers that run somewhere else ----
  {
    const [x, z] = places.cloud
    P.island(b, x, z, 7.4, 5.8, P.cloud, {under: ['#e6f0fb', '#dfeaf7'], below: ['#cfdff0', '#c6d7ea'], deep: 3, seed: 11})
    for (const [dx, dz, s, k] of [[-6.4, 3, 0.8, 2], [6.4, 2.2, 0.75, 3], [-5.4, -3.6, 0.7, 4], [5.2, -3.8, 0.7, 5]]) P.puff(m, x + dx, -1.3, z + dz, s, k)
    P.rack(m, x - 2.6, 0, z - 2, 3.9, 0.06); P.rack(m, x - 0.2, 0, z - 2.3, 4.8); P.rack(m, x + 2.2, 0, z - 2, 3.4, -0.06)
    P.planks(m, 7.8, z - 5.2, x, 0, {along: 'z', wide: 2.6, rail: '#d9a441'})
  }
  b.into(m)
  return [shade(m).build()]
}

/** the clouds that drift through the sky, a mesh of their own because they move */
export function buildClouds(): Geometry[] {
  return [1, 2, 3].map((i) => { const m = new Mesher(); P.puff(m, 0, 0, 0, 1, i * 7); return shade(m, 0.5).build() })
}
