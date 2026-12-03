// node tools/render.mjs            -> build/frames/*.jpg + build/times.json
// node tools/render.mjs 1.5 6 ...  -> build/still_*.jpg
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
const ROOT = path.resolve(import.meta.dirname, '..'), npx = path.join(process.env.LOCALAPPDATA, 'npm-cache', '_npx')
const pw = process.env.PLAYWRIGHT || fs.readdirSync(npx).map(d => path.join(npx, d, 'node_modules', 'playwright-core')).find(p => fs.existsSync(p))
const { chromium } = createRequire(import.meta.url)(pw)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg' }
const srv = http.createServer((q, r) => {
  fs.readFile(path.join(ROOT, decodeURIComponent(q.url.split('?')[0])), (e, d) => {
    if (e) { r.writeHead(404); return r.end() }
    r.writeHead(200, { 'content-type': MIME[path.extname(q.url)] || 'application/octet-stream' }); r.end(d)
  })
}).listen(0, '127.0.0.1')
await new Promise(r => srv.on('listening', r))
const url = `http://127.0.0.1:${srv.address().port}/film.html`
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] })
const open = async () => {
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } })
  p.on('pageerror', e => console.error('ERR', e.message)); p.on('console', m => m.type() === 'error' && console.error(m.text()))
  await p.goto(url); await p.waitForFunction(() => window.ready, null, { timeout: 90000 }); await p.evaluate(() => window.ready); return p
}
const st = process.argv.slice(2).map(Number), p0 = await open()
const times = await p0.evaluate(() => window.TIMES)
fs.writeFileSync(path.join(ROOT, 'build/times.json'), JSON.stringify(times, null, 1))
if (st.length) {
  for (const t of st) { await p0.evaluate(t => window.seek(t), t); await p0.screenshot({ path: path.join(ROOT, `build/still_${t.toFixed(2).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 }) }
} else {
  const dir = path.join(ROOT, 'build/frames'); if (!process.env.FROM) fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true })
  const SUB = +process.env.SUB || 6 // sub-frames over a 180° shutter, averaged into motion blur by finish.sh
  const N = (+process.env.TOF || Math.round(times.DURATION * times.FPS)) * SUB; let done = 0
  const pages = [p0, await open(), await open()]
  await Promise.all(pages.map(async (p, i) => {
    for (let n = i + +(process.env.FROM || 0) * SUB; n < N; n += pages.length) { // FROM / TOF: real frame range
      await p.evaluate(t => window.seek(t), (Math.floor(n / SUB) + (n % SUB) / SUB * .5) / times.FPS + 1e-4)
      await p.screenshot({ path: path.join(dir, String(n).padStart(5, '0') + '.jpg'), type: 'jpeg', quality: 92 })
      if (++done % 1000 === 0) console.log(done, '/', N)
    }
  }))
}
await b.close(); srv.close()
