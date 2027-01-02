// Renders the pictures of the landings from the same code the pages run, and saves them in src/home/art/:
//   bun scripts/home-art.ts [part of a name]
// It needs an installed Chrome. Run it after a change in src/home/kit/, so that the picture and the moving scene match.
import {chromium} from 'playwright-core'
import sharp from 'sharp'

type Job = {name: string; query: string; width: number; height: number; quality?: number; to?: number; trim?: boolean}
const mascots = [['hero', 'cyan'], ['phone', 'coral'], ['pad', 'pink'], ['tablet', 'yellow'], ['monitor', 'purple'], ['crt', 'green'], ['cube', 'coral'], ['cube', 'yellow'], ['cube', 'pink'], ['cube', 'purple'], ['cube', 'green']]
const jobs: Job[] = [
  ...[0, 1].flatMap((night) => {
    const time = night ? 'night' : 'day', paper = night ? 'dark' : 'light'
    return [
      {name: `world-${time}`, query: `scene=world&night=${night}`, width: 2400, height: 1030, quality: 74},
      {name: `world-${time}-tall`, query: `scene=world&night=${night}`, width: 900, height: 1600, quality: 72},
      {name: `address-${paper}`, query: `scene=address&night=${night}`, width: 3000, height: 750, quality: 76},
      {name: `address-${paper}-tall`, query: `scene=address&night=${night}`, width: 960, height: 620, quality: 76},
    ]
  }),
  {name: 'giant', query: 'scene=giant', width: 1700, height: 1300, quality: 80},
  {name: 'giant-tall', query: 'scene=giant&wide=10.4', width: 1000, height: 660, quality: 78},
  ...['gate', 'geyserite', 'vivianite', 'cloud'].flatMap((name) => [
    {name: `scene-${name}`, query: `scene=hero&name=${name}`, width: 2600, height: 650, quality: 76},
    {name: `scene-${name}-tall`, query: `scene=hero&name=${name}`, width: 960, height: 620, quality: 74},
  ]),
  // the footer: each letter on its own, and its guests with their eyes closed
  ...[...new Set('minekube')].map((sign) => ({name: `letter-${sign}`, query: `scene=letter&sign=${sign}`, width: 1000, height: 1000, to: 480, quality: 80})),
  ...[['hero', 'cyan'], ['phone', 'coral'], ['pad', 'pink'], ['crt', 'green'], ['cube', 'yellow']].map(([kind, colour]) => ({name: `${kind}-${colour}-asleep`, query: `scene=mascot&kind=${kind}&colour=${colour}&much=0&asleep`, width: 840, height: 840, to: 420, quality: 82})),
  ...mascots.map(([kind, colour]) => ({name: `${kind}-${colour}`, query: `scene=mascot&kind=${kind}&colour=${colour}`, width: 840, height: 840, to: 420, quality: 82})),
]

const made = await Bun.build({entrypoints: [`${import.meta.dir}/home-art/page.ts`], target: 'browser'})
if (!made.success) throw new Error(made.logs.join('\n'))
const script = (await made.outputs[0].text()).replace(/<\/script/g, '<\\/script')
const page = `<body style="margin:0"><canvas style="display:block;width:100vw;height:100vh"></canvas><script type="module">${script}</script>`
const server = Bun.serve({port: 0, hostname: '127.0.0.1', fetch: () => new Response(page, {headers: {'content-type': 'text/html'}})})
const browser = await chromium.launch({channel: 'chrome', args: process.platform === 'darwin' ? ['--use-angle=metal'] : []})
const wanted = jobs.filter((j) => j.name.includes(process.argv[2] ?? ''))
const one = async (job: Job) => {
  const tab = await browser.newPage({viewport: {width: job.width, height: job.height}})
  tab.on('pageerror', (e) => console.error(job.name, e.message))
  await tab.goto(`http://127.0.0.1:${server.port}/?${job.query}`)
  await tab.waitForFunction('window.done', null, {timeout: 60_000})
  let image = sharp(await tab.screenshot({omitBackground: true}))
  if (job.to) image = image.resize({width: job.to})
  const {size} = await image.webp({quality: job.quality ?? 80, alphaQuality: 85, effort: 6}).toFile(`${import.meta.dir}/../src/home/art/${job.name}.webp`)
  console.log(`${job.name}.webp ${Math.round(size / 1024)} KB`)
  await tab.close()
}

// the loops on the home page: every frame is drawn and saved, then they become one video without sound, and a picture of its start
// 60 frames a second: Chrome slows the whole page down to the rate of a video that plays
const fps = 60, seconds = 6
const loops = [
  {name: 'connect', ground: '14255c', width: 1280, height: 1000}, {name: 'geyserite', ground: 'ffd25e', width: 960, height: 1040}, {name: 'vivianite', ground: '0f4a4c', width: 960, height: 1040},
  {name: 'gate', ground: '3a1f78', width: 1280, height: 1000}, {name: 'cloud', ground: '8fd0fb', width: 1760, height: 760},
  // next to the code: a build without Minekube Games has neither of its files
  {name: 'games', ground: 'ff8a5c', width: 1280, height: 1000, to: 'src/home/art'},
].filter((l) => `loop-${l.name}`.includes(process.argv[2] ?? ''))
await Promise.all(loops.map(async (l) => {
  const tab = await browser.newPage({viewport: {width: l.width, height: l.height}}), out = `${import.meta.dir}/../${l.to ?? 'public/home'}/${l.name}`
  tab.on('pageerror', (e) => console.error(l.name, e.message))
  await tab.goto(`http://127.0.0.1:${server.port}/?scene=tile&name=${l.name}&ground=${l.ground}`)
  await tab.waitForFunction('window.done', null, {timeout: 60_000})
  const video = Bun.spawn(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '27', '-threads', '2', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', `${out}.mp4`], {stdin: 'pipe'})
  for (let i = 0; i < fps * seconds; i++) {
    await tab.evaluate((t) => (window as any).at(t), i / fps)
    const shot = await tab.screenshot({type: 'jpeg', quality: 97})
    if (!i) await sharp(shot).webp({quality: 78, effort: 6}).toFile(`${out}.webp`)
    video.stdin.write(shot); await video.stdin.flush()
  }
  video.stdin.end(); await video.exited; await tab.close()
  console.log(`${l.name}.mp4 ${Math.round(Bun.file(`${out}.mp4`).size / 1024)} KB`)
}))

// three at a time
const queue = [...wanted]
await Promise.all([1, 2, 3].map(async () => { for (let job = queue.shift(); job; job = queue.shift()) await one(job) }))
await browser.close(); server.stop(true)
