// Boxes with soft edges, the one shape the voxel art of the home page is made of. No dependency on three.js: the world is
// built in a worker with this file, and the page only uploads the result.

export type Geometry = {position: Float32Array; normal: Int8Array; color: Uint8Array; lamp?: Uint8Array; index: Uint32Array}
/** the faces of a box: -x +x -y +y -z +z, as bits */
export const faces = {left: 1, right: 2, bottom: 4, top: 8, back: 16, front: 32}

const hexes = new Map<string, [number, number, number]>()
export const rgb = (hex: string): [number, number, number] => {
  let c = hexes.get(hex)
  if (!c) hexes.set(hex, (c = [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)]))
  return c
}
/** a repeatable random number for a place */
export const hash = (x: number, y = 0, z = 0) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453
  return s - Math.floor(s)
}

export type BoxOptions = {
  /** radius of the edges */
  r?: number
  /** how much it shines by itself, 0 to 1 */
  glow?: number
  /** turned around the vertical axis, in radians */
  turn?: number
  /** faces nobody can see */
  hide?: number
}

export class Mesher {
  position: number[] = []
  normal: number[] = []
  /** red, green, blue, glow */
  color: number[] = []
  index: number[] = []
  /** what the boxes fill, for the soft shadows in corners */
  solids: [number, number, number, number, number, number][] = []
  /** warm light at night: place and reach */
  lamps: [number, number, number, number][] = []
  lamp?: Uint8Array
  private ox = 0; private oy = 0; private oz = 0; private cos = 1; private sin = 0; private scale = 1

  /** round edges instead of flat ones, for what is seen from close up */
  constructor(readonly fine = false) {}

  /** draw what follows at another place */
  at(x: number, y: number, z: number, turn = 0, scale = 1) {
    this.ox = x; this.oy = y; this.oz = z; this.cos = Math.cos(turn); this.sin = Math.sin(turn); this.scale = scale
    return this
  }

  /** a box that stands on y, with its middle at x and z */
  box(x: number, y: number, z: number, w: number, h: number, d: number, color: string, {r = 0.06, glow = 0, turn = 0, hide = 0}: BoxOptions = {}) {
    const first = this.position.length / 3
    const [cr, cg, cb] = rgb(color)
    const half = [w / 2, h / 2, d / 2]
    r = Math.min(r, half[0], half[1], half[2])
    if (this.fine && r > 0.012) return this.smooth(x, y, z, half, color, r, glow)
    const ct = Math.cos(turn), st = Math.sin(turn), k = this.scale
    for (let i = 0; i < 8; i++) {
      const s = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]
      for (let axis = 0; axis < 3; axis++) {
        const p = s.map((v, a) => v * (half[a] - (a === axis ? 0 : r)))
        const n = [0, 0, 0]; n[axis] = s[axis]
        const lx = p[0] * ct + p[2] * st + x, lz = -p[0] * st + p[2] * ct + z, ly = p[1] + half[1] + y
        const nx = n[0] * ct + n[2] * st, nz = -n[0] * st + n[2] * ct
        this.position.push((lx * this.cos + lz * this.sin) * k + this.ox, ly * k + this.oy, (-lx * this.sin + lz * this.cos) * k + this.oz)
        this.normal.push((nx * this.cos + nz * this.sin) * 127, n[1] * 127, (-nx * this.sin + nz * this.cos) * 127)
        this.color.push(cr, cg, cb, glow * 255)
      }
    }
    const v = (corner: number, axis: number) => first + corner * 3 + axis
    const shown = (axis: number, positive: number) => !(hide & (1 << (axis * 2 + positive)))
    const quad = (a: number, b: number, c: number, d: number, flip: boolean) => flip ? this.index.push(a, c, b, b, c, d) : this.index.push(a, b, c, b, d, c)
    for (let axis = 0; axis < 3; axis++) {
      const u = 1 << ((axis + 1) % 3), w2 = 1 << ((axis + 2) % 3), me = 1 << axis
      for (let p = 0; p < 2; p++) {
        if (shown(axis, p)) { const o = p ? me : 0; quad(v(o, axis), v(o | u, axis), v(o | w2, axis), v(o | u | w2, axis), !p) }
      }
      // the four edges along this axis, between the faces of the two other axes
      const a1 = (axis + 1) % 3, a2 = (axis + 2) % 3
      for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) {
        if (r === 0 || !(shown(a1, p) || shown(a2, q))) continue
        const o = (p ? u : 0) | (q ? w2 : 0)
        quad(v(o, a1), v(o, a2), v(o | me, a1), v(o | me, a2), p !== q)
      }
    }
    if (r > 0) for (let i = 0; i < 8; i++) {
      if (!(shown(0, i & 1) || shown(1, (i >> 1) & 1) || shown(2, (i >> 2) & 1))) continue
      const odd = ((i & 1) + ((i >> 1) & 1) + ((i >> 2) & 1)) % 2
      if (odd) this.index.push(v(i, 0), v(i, 1), v(i, 2)); else this.index.push(v(i, 0), v(i, 2), v(i, 1))
    }
    const wx = (x * this.cos + z * this.sin) * k + this.ox, wz = (-x * this.sin + z * this.cos) * k + this.oz
    const c2 = Math.abs(Math.cos(Math.atan2(this.sin, this.cos) + turn)), s2 = Math.abs(Math.sin(Math.atan2(this.sin, this.cos) + turn))
    const ex = (half[0] * c2 + half[2] * s2) * k, ez = (half[0] * s2 + half[2] * c2) * k
    this.solids.push([wx - ex, y * k + this.oy, wz - ez, wx + ex, (y + h) * k + this.oy, wz + ez])
    return this
  }

  private smooth(x: number, y: number, z: number, half: number[], color: string, r: number, glow: number) {
    const steps = 6, [cr, cg, cb] = rgb(color), line: [number, number][] = []
    for (const s of [-1, 1]) for (let i = 0; i <= steps; i++) { const a = (s < 0 ? i - steps : i) / steps; line.push([s, Math.tan((a * Math.PI) / 4)]) }
    for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
      const u = (axis + 1) % 3, v = (axis + 2) % 3, first = this.position.length / 3, n = line.length
      for (const [sv, dv] of line) for (const [su, du] of line) {
        const d = [0, 0, 0]; d[axis] = side; d[u] = du; d[v] = dv
        const l = Math.hypot(...d), p = d.map((c) => (c / l) * r)
        p[axis] += side * (half[axis] - r); p[u] += su * (half[u] - r); p[v] += sv * (half[v] - r)
        this.position.push(p[0] + x, p[1] + y + half[1], p[2] + z); this.normal.push(...d.map((c) => (c / l) * 127)); this.color.push(cr, cg, cb, glow * 255)
      }
      for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
        const a = first + j * n + i, b = a + 1, c = a + n, e = c + 1
        if (side > 0) this.index.push(a, b, c, b, e, c); else this.index.push(a, c, b, b, c, e)
      }
    }
    return this
  }

  /** a crystal: a leaning column with flat sides and a point, standing on y */
  spike(x: number, y: number, z: number, r: number, h: number, colors: string[], {sides = 6, lean = [0, 0], turn = 0, glow = 0.2, tip = 0.32} = {}) {
    const ring = (at: number, wide: number) => Array.from({length: sides}, (_, i) => {
      const a = turn + (i / sides) * Math.PI * 2, stretch = i % 2 ? 1 : 0.86
      return [x + lean[0] * at * h + Math.cos(a) * r * wide * stretch, y + at * h, z + lean[1] * at * h + Math.sin(a) * r * wide * stretch]
    })
    const rings = [ring(0, 0.78), ring(1 - tip, 1)], top = [x + lean[0] * h, y + h, z + lean[1] * h]
    const side = (points: number[][], color: string, shine: number) => {
      const [a, b, c] = points, u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i])
      const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = -Math.hypot(...n)
      const first = this.position.length / 3
      for (const p of points) { this.position.push(...p); this.normal.push(...n.map((v) => (v / l) * 127)); this.color.push(...rgb(color), shine * 255) }
      this.index.push(first, first + 2, first + 1); if (points.length === 4) this.index.push(first, first + 3, first + 2)
    }
    for (let i = 0; i < sides; i++) {
      const j = (i + 1) % sides
      side([rings[0][i], rings[0][j], rings[1][j], rings[1][i]], colors[i % colors.length], glow)
      side([rings[1][i], rings[1][j], top], colors[(i + 2) % colors.length], glow * 1.8)
    }
    this.solids.push([x - r * 0.6, y, z - r * 0.6, x + r * 0.6, y + h * 0.8, z + r * 0.6])
    return this
  }

  build(): Geometry {
    return {position: new Float32Array(this.position), normal: new Int8Array(this.normal), color: new Uint8Array(this.color), lamp: this.lamp, index: new Uint32Array(this.index)}
  }
}

/** Blocks on a grid. Faces between two blocks are left out. */
export class Blocks {
  cells = new Map<string, [number, number, number, string, number]>()
  set(x: number, y: number, z: number, color: string, glow = 0) { this.cells.set(`${x},${y},${z}`, [x, y, z, color, glow]); return this }
  has(x: number, y: number, z: number) { return this.cells.has(`${x},${y},${z}`) }
  drop(x: number, y: number, z: number) { this.cells.delete(`${x},${y},${z}`); return this }
  /** the y of the highest block */
  top(x: number, z: number) { for (let y = 12; y > -12; y--) if (this.has(x, y, z)) return y + 1; return 0 }
  into(mesher: Mesher, r = 0.045) {
    for (const [x, y, z, color, glow] of this.cells.values()) {
      let hide = faces.bottom
      if (this.has(x - 1, y, z)) hide |= faces.left
      if (this.has(x + 1, y, z)) hide |= faces.right
      if (this.has(x, y + 1, z)) hide |= faces.top
      if (this.has(x, y, z - 1)) hide |= faces.back
      if (this.has(x, y, z + 1)) hide |= faces.front
      if (hide === 63) { mesher.solids.push([x - 0.5, y, z - 0.5, x + 0.5, y + 1, z + 0.5]); continue }
      mesher.box(x, y, z, 1, 1, 1, color, {r, glow, hide})
    }
    return mesher
  }
}

/** Darkens corners and everything close to something else, by looking around from every vertex. */
export function shade(mesher: Mesher, strength = 0.85) {
  const size = 0.5, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]
  for (const s of mesher.solids) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], s[a] - 1); hi[a] = Math.max(hi[a], s[a + 3] + 1) }
  const n = lo.map((l, a) => Math.ceil((hi[a] - l) / size) + 1)
  const grid = new Uint8Array(n[0] * n[1] * n[2])
  for (const s of mesher.solids) {
    const from = [0, 1, 2].map((a) => Math.max(0, Math.ceil((s[a] - lo[a]) / size - 0.5)))
    const to = [0, 1, 2].map((a) => Math.floor((s[a + 3] - lo[a]) / size - 0.5))
    for (let y = from[1]; y <= to[1]; y++) for (let z = from[2]; z <= to[2]; z++) for (let x = from[0]; x <= to[0]; x++) grid[x + n[0] * (z + n[2] * y)] = 1
  }
  const rays: number[][] = []
  for (let i = 0; i < 26; i++) { // even directions on a ball
    const y = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - y * y), a = i * 2.39996
    rays.push([Math.cos(a) * r, y, Math.sin(a) * r])
  }
  const {position: p, normal, color} = mesher
  const lamp = mesher.lamp = new Uint8Array(p.length / 3)
  for (let i = 0; i < p.length; i += 3) {
    const nx = normal[i] / 127, ny = normal[i + 1] / 127, nz = normal[i + 2] / 127
    let dark = 0, all = 0
    for (const [dx, dy, dz] of rays) {
      const facing = dx * nx + dy * ny + dz * nz
      if (facing < 0.15) continue
      all += facing
      for (let t = 0.3; t < 3.6; t += 0.45) {
        const x = Math.floor((p[i] + nx * 0.14 + dx * t - lo[0]) / size), y = Math.floor((p[i + 1] + ny * 0.14 + dy * t - lo[1]) / size), z = Math.floor((p[i + 2] + nz * 0.14 + dz * t - lo[2]) / size)
        if (x < 0 || y < 0 || z < 0 || x >= n[0] || y >= n[1] || z >= n[2]) break
        if (grid[x + n[0] * (z + n[2] * y)]) { dark += facing * (1 - t / 4.2); break }
      }
    }
    const k = 1 - strength * Math.min(1, dark / all), c = (i / 3) * 4
    let warm = 0
    for (const [lx, ly, lz, reach] of mesher.lamps) {
      const dx = lx - p[i], dy = ly - p[i + 1], dz = lz - p[i + 2], far = Math.hypot(dx, dy, dz)
      if (far < reach) warm += (1 - far / reach) ** 2 * (0.35 + 0.65 * Math.max(0, (dx * nx + dy * ny + dz * nz) / (far || 1)))
    }
    lamp[i / 3] = 255 * Math.min(1, warm * k)
    if (color[c + 3] > 120) continue
    // the shade keeps some of the colour and turns a little to blue
    color[c] *= k; color[c + 1] *= k * 0.96 + 0.04; color[c + 2] *= k * 0.86 + 0.14
  }
  return mesher
}
