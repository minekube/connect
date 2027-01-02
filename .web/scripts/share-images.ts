// Renders the pictures that a shared link to a landing shows (1200 x 630, public/share/), from the pictures of the scenes:
//   bun scripts/share-images.ts
// It needs an installed Chrome. Run it after scripts/home-art.ts.
import {chromium} from 'playwright-core'
import sharp from 'sharp'

const here = `${import.meta.dir}/..`, data = async (file: string, type: string) => `data:${type};base64,${Buffer.from(await Bun.file(`${here}/${file}`).arrayBuffer()).toString('base64')}`
const art = (name: string) => data(`src/home/art/${name}.webp`, 'image/webp')
const [font, inter, logo] = await Promise.all([data('src/home/fonts/archivo-black.woff2', 'font/woff2'), data('node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2', 'font/woff2'), data('public/minekube-logo.png', 'image/png')])
type Share = {name: string; brand?: string; title: string; text: string; ink: string; chip?: [string, string]; ground: string; art: string; place: string; size?: number}
const shares: Share[] = [
  {name: 'home', title: 'Everybody<br>joins.', text: 'Put your Minecraft server online.', ink: '#1a0e03', ground: '#ff9800', art: 'giant', place: 'right -24px bottom -40px / 660px', size: 168},
  {name: 'products', title: 'Everything for your<br>Minecraft server.', text: 'Connect, Gate, Geyserite, Vivianite and Cloud.', ink: '#fffaf0', ground: 'radial-gradient(90% 90% at 60% 62%, #24468a 0%, #14285a 45%, #0a1432 100%)', art: 'world-night', place: '48% calc(100% + 96px) / 1500px'},
  {name: 'connect', brand: 'Connect', title: 'Name your server.<br>Everybody can join.', text: 'A free public address, with no open port.', ink: '#fff6e8', ground: '#161312', art: 'address-dark', place: '50% 100% / 1480px'},
  {name: 'gate', brand: 'Gate', title: 'One address for<br>all your servers', text: 'The Minecraft proxy with about 10 MB of memory.', ink: '#fff6ff', ground: 'radial-gradient(70% 62% at 50% 72%, #6a38d6 0%, #3f2089 48%, #27125c 100%)', art: 'scene-gate', place: '50% calc(100% + 34px) / 1480px'},
  {name: 'geyserite', brand: 'Geyserite', chip: ['#fff6e8', '#1a0e03'], title: 'Bedrock players join<br>your Java server', text: 'Phones, tablets and Windows PCs get in.', ink: '#1a0e03', ground: 'radial-gradient(70% 60% at 50% 74%, #ffe08a 0%, #ffcf52 60%, #ffc63d 100%)', art: 'scene-geyserite', place: '50% 100% / 1560px'},
  {name: 'vivianite', brand: 'Vivianite', title: 'Old and new versions<br>on one server', text: 'Java 1.7.2 to 26.4.1.', ink: '#eafff9', ground: 'radial-gradient(70% 62% at 50% 72%, #1b7f78 0%, #0f5557 48%, #093a3e 100%)', art: 'scene-vivianite', place: '50% 100% / 1560px'},
  {name: 'cloud', brand: 'Cloud', chip: ['#ffffff', '#0b2340'], title: 'Servers on your<br>machines or ours', text: 'From a free trial server to your own cluster.', ink: '#0b2340', ground: 'linear-gradient(#7cc6fa 0%, #b3dffb 55%, #e6f4fd 100%)', art: 'scene-cloud', place: '50% 100% / 1420px'},
]
const browser = await chromium.launch({channel: 'chrome'})
await Promise.all(shares.map(async (s) => {
  const page = await browser.newPage({viewport: {width: 1200, height: 630}, deviceScaleFactor: 2})
  await page.setContent(`<style>
    @font-face { font-family: Display; src: url(${font}); font-weight: 900; } @font-face { font-family: Inter; src: url(${inter}); font-weight: 100 900; }
    * { margin: 0; box-sizing: border-box; } body { position: relative; width: 1200px; height: 630px; padding: 52px 60px; overflow: hidden; font-family: Inter; color: ${s.ink}; background: ${s.ground}; }
    i { position: absolute; inset: 0; background: url(${await art(s.art)}) no-repeat; background-position: ${s.place.split(' / ')[0]}; background-size: ${s.place.split(' / ')[1]} auto; }
    .top { position: relative; display: flex; align-items: center; justify-content: space-between; height: 46px; } .logo { display: flex; align-items: center; gap: 12px; font-size: 27px; font-weight: 650; letter-spacing: -0.02em; } .logo img { width: 40px; height: 40px; }
    b { padding: 0.34em 0.55em 0.4em; border-radius: 0.38em; font: 900 27px/1 Display; letter-spacing: -0.02em; color: ${s.chip?.[0] ?? '#1b0d00'}; background: ${s.chip?.[1] ?? '#ff9800'}; }
    h1 { position: relative; margin: ${s.size ? 20 : 26}px 0 0 ${s.size ? -6 : 0}px; font: 900 ${s.size ?? 74}px/${s.size ? 0.88 : 0.97} Display; letter-spacing: -0.04em; word-spacing: 0.08em; white-space: nowrap; } p { position: ${s.size ? 'absolute; left: 60px; bottom: 56px; width: 330px' : 'relative; margin-top: 16px'}; font-size: 30px; font-weight: 550; line-height: 1.25; letter-spacing: -0.02em; opacity: 0.88; }
  </style><body><i></i><div class="top">${s.brand ? `<b>${s.brand}</b>` : '<span></span>'}<span class="logo">${s.size ? '' : `<img src="${logo}">`}Minekube</span></div><h1>${s.title}</h1><p>${s.text}</p>`)
  await page.evaluate(() => document.fonts.ready.then(() => Promise.all([...document.images].map((i) => i.decode()))))
  const {size} = await sharp(await page.screenshot()).resize(1200, 630).png({palette: true, quality: 92, effort: 9}).toFile(`${here}/public/share/${s.name}.png`)
  console.log(`${s.name}.png ${Math.round(size / 1024)} KB`)
}))
await browser.close()
