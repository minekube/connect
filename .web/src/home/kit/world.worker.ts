import {buildClouds, buildWorld} from './world-build'
const world = buildWorld(), clouds = buildClouds()
const buffers = [...world, ...clouds].flatMap((g) => [g.position.buffer, g.normal.buffer, g.color.buffer, g.lamp!.buffer, g.index.buffer]) as Transferable[]
postMessage({world, clouds}, {transfer: buffers})
