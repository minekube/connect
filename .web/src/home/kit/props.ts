// The places of the world, built from blocks: islands, the house, the gates, crystals, clouds and servers.
import {Blocks, hash, Mesher} from './mesh'
import {letters} from './letters'

export const grass = ['#5fb052', '#57a84c', '#68b958', '#4f9f47', '#63b455']
export const slate = ['#4a6f94', '#43678b', '#527a9f', '#3d5f82']
export const olive = ['#93a34a', '#8a9a43', '#9dac52', '#82923d']
export const stone = ['#7c7f92', '#747789', '#85889b', '#6c6f82']
export const violet = ['#6d5597', '#65508d', '#765ea1', '#5d4983']
export const sand = ['#e9d6a4', '#e2cd98', '#efdeb0']
export const snow = ['#f2eee6', '#ebe6dd', '#f8f5ee']
export const teal = ['#2f7d78', '#2a726e', '#358883']
export const cloud = ['#ffffff', '#f6fbff', '#eef6ff']
const dirt = ['#84593f', '#7a513a', '#8d6147'], rock = ['#6a4a3b', '#5f4235']
export const pick = (list: string[], x: number, y = 0, z = 0) => list[Math.floor(hash(x, y, z) * list.length)]

/** an island that floats: round, with an uneven edge and a ragged underside */
export function island(b: Blocks, cx: number, cz: number, rx: number, rz: number, top: string[], {y = 0, deep = 4, under = dirt, below = rock, spots = '', seed = 0} = {}) {
  for (let x = -Math.ceil(rx) - 1; x <= rx + 1; x++) for (let z = -Math.ceil(rz) - 1; z <= rz + 1; z++) {
    const wobble = (hash(Math.round(Math.atan2(z, x) * 4), seed, 3) - 0.5) * 0.16 + (hash(x + cx, seed, z + cz) - 0.5) * 0.07
    const d = Math.hypot(x / rx, z / rz) + wobble
    if (d > 1) continue
    const light = spots && hash(x + cx, 5 + seed, z + cz) > 0.94
    b.set(cx + x, y - 1, cz + z, light ? spots : pick(top, cx + x, y, cz + z))
    const depth = Math.max(0, Math.round((1 - d) * deep * 1.5 + (hash(cx + x, 9, cz + z) - 0.35) * 2.2))
    for (let i = 0; i < depth; i++) b.set(cx + x, y - 2 - i, cz + z, pick(i < 2 ? under : below, x, i, z))
  }
}

export function tree(m: Mesher, x: number, y: number, z: number, size = 1, leaves = ['#4b9a43', '#57a84c', '#428c3b']) {
  m.at(x, y, z, 0, size)
  m.box(0, 0, 0, 0.9, 1.7, 0.9, '#6a4733', {r: 0.06})
  const layer = (n: number, h: number, skip: boolean) => {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const a = i - (n - 1) / 2, c = j - (n - 1) / 2
      if (skip && Math.abs(a) === (n - 1) / 2 && Math.abs(c) === (n - 1) / 2) continue
      m.box(a, h, c, 1, 1, 1, pick(leaves, i + x, h, j + z), {r: 0.06})
    }
  }
  layer(3, 1.5, false); layer(3, 2.5, true); layer(2, 3.5, false)
  m.at(0, 0, 0)
}

/** the house where the server of somebody runs */
export function house(m: Mesher, x: number, y: number, z: number) {
  m.at(x, y, z)
  const wall = '#e0bd86', beam = '#7a5138'
  m.box(0, 0, 0, 5.4, 0.3, 4.6, '#a9a7ad', {r: 0.08})
  for (let j = 0; j < 6; j++) for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) m.box(-2 + i + (j % 2 ? 0.2 : 0), 0.3 + j * 0.5, s * 1.95, 1, 0.5, 0.35, pick([wall, '#d9b57d', '#e6c590'], i, j, s), {r: 0.04})
    for (let i = 0; i < 4; i++) m.box(s * 2.45, 0.3 + j * 0.5, -1.5 + i, 0.35, 0.5, 1, pick([wall, '#d9b57d', '#e6c590'], i, j, s + 4), {r: 0.04})
  }
  for (const a of [-1, 1]) for (const c of [-1, 1]) m.box(a * 2.45, 0.2, c * 1.95, 0.5, 3.15, 0.5, beam, {r: 0.05})
  // door and windows, which shine at night
  m.box(-1.1, 0.3, 2.12, 1.05, 1.9, 0.14, '#5d3c2a', {r: 0.04}); m.box(-0.78, 1.15, 2.2, 0.12, 0.12, 0.1, '#ffd36b', {r: 0.03, glow: 0.6})
  const window = (wx: number, wz: number, turn: number) => {
    const c = Math.cos(turn), s = Math.sin(turn)
    const on = (lx: number, h: number, lz: number, w: number, hh: number, d: number, color: string, glow = 0) => m.box(wx + lx * c + lz * s, h, wz - lx * s + lz * c, w, hh, d, color, {r: 0.03, glow, turn})
    on(0, 1.15, 0, 1.35, 1.3, 0.14, beam); on(0, 1.27, 0.05, 1.1, 1.06, 0.12, '#ffe19a', 1); on(0, 1.27, 0.09, 0.09, 1.06, 0.1, beam); on(0, 1.76, 0.09, 1.1, 0.09, 0.1, beam)
  }
  m.lamps.push([x + 1.15, y + 1.2, z + 3, 5.5], [x + 3.6, y + 1.2, z - 0.2, 5.5])
  window(1.15, 2.12, 0); window(2.62, 0.55, Math.PI / 2); window(2.62, -1.05, Math.PI / 2)
  // roof: steps of blue slate
  const roof = ['#5b7396', '#53698a', '#637ca0']
  for (let j = 0; j < 5; j++) m.box(0, 3.3 + j * 0.52, 0, 6.3 - j * 1.2, 0.54, 5.5 - j * 1.1, roof[j % 3], {r: 0.07})
  m.box(-1.7, 4.0, -0.9, 0.85, 2.1, 0.85, '#b5533f', {r: 0.05}); m.box(-1.7, 6.0, -0.9, 1.02, 0.24, 1.02, '#8f3f30', {r: 0.05})
  m.at(0, 0, 0)
}

/** the orange cube on the roof, where the tunnel of Connect starts */
export function beacon(m: Mesher, x: number, y: number, z: number, s = 1.1) {
  m.box(x, y, z, s * 1.25, 0.18, s * 1.25, '#d97b06', {r: 0.05})
  m.box(x, y + 0.18, z, s, s, s, '#ff9f14', {r: 0.1, glow: 0.35})
}

/** the gate of Connect: everybody goes through it, and comes out speaking the language of the server */
export function connectGate(m: Mesher, x: number, y: number, z: number, turn = 0) {
  m.at(x, y, z, turn)
  const a = '#ff9a10', b = '#f08a05', c = '#ffb033'
  m.lamps.push([x, y + 3.2, z, 7.5])
  m.box(0, -0.06, 0, 5.2, 0.22, 4.8, b, {r: 0.07})
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) m.box(sx * 2.25, 0.16, sz * 2.05, 0.7, 3.7, 0.7, a, {r: 0.09})
  m.box(0, 3.8, 0, 5.5, 1.15, 5.1, a, {r: 0.16}); m.box(0, 4.93, 0, 4.7, 0.16, 4.3, c, {r: 0.07})
  m.box(0, 5.05, 0, 2.1, 0.2, 2.1, b, {r: 0.06}); m.box(0, 5.25, 0, 1.55, 1.5, 1.55, '#fff3d8', {r: 0.12, glow: 0.35})
  const dots = ['#f0605a', '#9a63f0', '#2fa873', '#f29ad2']
  dots.forEach((d, i) => m.box((i % 2 - 0.5) * 0.62, 6.72, (Math.floor(i / 2) - 0.5) * 0.62, 0.48, 0.1, 0.48, d, {r: 0.03, glow: 0.4}))
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) m.box(-2 + i * 0.5, 4.2, s * 2.55, 0.27, 0.3, 0.1, i % 3 ? '#ffd88c' : '#fff6e0', {r: 0.02, glow: 0.9})
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) m.box(s * 2.75, 4.2, -1.75 + i * 0.5, 0.1, 0.3, 0.27, i % 3 ? '#ffd88c' : '#fff6e0', {r: 0.02, glow: 0.9})
  m.at(0, 0, 0)
}

/** a walkway of planks along x or z */
export function planks(m: Mesher, from: number, to: number, side: number, y: number, {wide = 2.6, along = 'x' as 'x' | 'z', colors = ['#f2dca6', '#ead197', '#f7e6b8'], rail = '', sag = 0.5} = {}) {
  const length = Math.abs(to - from), n = Math.round(length / 0.72), start = Math.min(from, to)
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, p = start + t * length, h = y - 0.28 - Math.sin(t * Math.PI) * sag
    const w = wide + (hash(i, side) - 0.5) * 0.2
    if (along === 'x') m.box(p, h, side, 0.64, 0.26, w, pick(colors, i, side), {r: 0.05}); else m.box(side, h, p, w, 0.26, 0.64, pick(colors, i, side), {r: 0.05})
    if (rail && i % 3 === 1) for (const s of [-1, 1]) {
      const q = side + s * (wide / 2 - 0.12)
      if (along === 'x') m.box(p, h + 0.24, q, 0.2, 0.75, 0.2, rail, {r: 0.03}); else m.box(q, h + 0.24, p, 0.2, 0.75, 0.2, rail, {r: 0.03})
    }
  }
}
/** the height of a walkway at a place along it */
export const plankAt = (from: number, to: number, y: number, p: number, sag = 0.5) => y - Math.sin(Math.min(1, Math.max(0, (p - from) / (to - from))) * Math.PI) * sag

/** the arch of Geyserite, in orange, with steam of white cubes that the page moves */
export function arch(m: Mesher, x: number, y: number, z: number, color = ['#ff9a10', '#f58f08', '#ffa92b']) {
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) m.box(x, y + j * 0.8, z + s * 1.95, 1.1 - (j > 0 ? 0.1 : 0), 0.8, 0.95, pick(color, j, s), {r: 0.07})
  for (let i = 0; i < 5; i++) m.box(x, y + 4, z - 2 + i, 1.1, 0.95, 1, pick(color, i, 8), {r: 0.07})
  m.box(x, y + 4.9, z, 0.8, 0.7, 1.9, '#ffb84a', {r: 0.07}); m.box(x, y + 3.25, z, 0.5, 0.75, 0.5, '#fff6e0', {r: 0.06, glow: 1})
}

/** the crystals of Vivianite, in a group */
export function crystal(m: Mesher, x: number, y: number, z: number, height: number, wide = 1, turn = 0.5) {
  const colors = ['#35cbb6', '#25a998', '#6fe6d4', '#1f9486', '#48d8c4', '#2bb5a3']
  m.spike(x, y, z, wide * 0.62, height, colors, {turn, lean: [Math.cos(turn * 7) * 0.09, Math.sin(turn * 5) * 0.09]})
  m.spike(x + wide * 0.62, y, z + wide * 0.2, wide * 0.38, height * 0.56, colors, {turn: turn + 1, lean: [0.24, 0.08]})
  m.spike(x - wide * 0.5, y, z + wide * 0.45, wide * 0.3, height * 0.42, colors, {turn: turn + 2, lean: [-0.26, 0.16]})
}

/** the stone portal of Gate; the page draws the light inside it */
export function portal(m: Mesher, x: number, y: number, z: number) {
  m.at(x, y, z)
  const s = ['#80849a', '#777b91', '#898da3', '#6f7389']
  for (let j = 0; j < 3; j++) m.box(0, j * 0.34 - 0.06, 0, 9.4 - j * 1.3, 0.4, 5.4 - j * 1.1, pick(violet, j, 1), {r: 0.06})
  const ring: [number, number][] = []
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 8; j++) {
    const inside = Math.abs(i) <= 2 && j < 6 && !(Math.abs(i) === 2 && j === 5)
    const outside = Math.abs(i) === 3 && j > 6
    if (!inside && !outside) ring.push([i, j])
  }
  for (const [i, j] of ring) for (const d of [-0.5, 0.5]) m.box(i * 0.98, 0.96 + j * 0.9, d, 0.98, 0.9, 1, pick(s, i, j, d), {r: 0.07})
  m.box(0, 0.96 + 7.1, 0, 1.5, 1.5, 2.3, '#ff9f14', {r: 0.12, glow: 0.35})
  m.at(0, 0, 0)
}

export function rack(m: Mesher, x: number, y: number, z: number, h = 3.2, turn = 0) {
  m.at(x, y, z, turn)
  m.box(0, 0, 0, 1.7, h, 1.5, '#2c3350', {r: 0.07}); m.box(0, h - 0.04, 0, 1.45, 0.14, 1.25, '#3c4569', {r: 0.04})
  for (let j = 0; j < Math.floor((h - 0.5) / 0.55); j++) {
    m.box(0, 0.35 + j * 0.55, 0.74, 1.42, 0.4, 0.08, '#3c4569', {r: 0.03})
    for (let i = 0; i < 4; i++) m.box(-0.5 + i * 0.26, 0.48 + j * 0.55, 0.79, 0.14, 0.14, 0.05, hash(i, j, x) > 0.35 ? '#4ee6a4' : '#ff9f14', {r: 0.02, glow: 1})
  }
  m.at(0, 0, 0)
}

/** a sign made of blocks on two posts, readable from the front (+z) */
export function sign(m: Mesher, word: string, x: number, y: number, z: number, {cell = 0.34, turn = 0, board = '#22283f', color = '#fdf6e6', post = 1.4} = {}) {
  const {width, pixels} = letters(word)
  m.at(x, y, z, turn)
  const w = (width + 2) * cell, h = 7 * cell
  for (const s of [-1, 1]) m.box(s * w * 0.32, 0, 0, 0.26, post + 0.2, 0.26, '#6a4733', {r: 0.04})
  m.box(0, post, 0, w, h, 0.34, board, {r: 0.07})
  for (const p of pixels) m.box((p.x - (width - 1) / 2) * cell, post + (p.y + 1) * cell, 0.18, cell * 0.97, cell * 0.97, 0.16, color, {r: 0.03, glow: 0.5})
  m.at(0, 0, 0)
}

export function puff(m: Mesher, x: number, y: number, z: number, size = 1, seed = 1) {
  const parts = 7
  for (let i = 0; i < parts; i++) {
    const t = (i / (parts - 1)) * 2 - 1, w = (1.9 - Math.abs(t) * 0.8) * size
    m.box(x + t * 3.1 * size, y + (hash(i, seed) * 0.5 - Math.abs(t) * 0.15) * size, z + (hash(i, seed, 4) - 0.5) * 1.2 * size, w, w * (0.55 + hash(seed, i) * 0.35), w, pick(cloud, i, seed), {r: 0.12 * size})
  }
}
