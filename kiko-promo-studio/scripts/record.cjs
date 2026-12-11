/* Record the presentation to MP4:  node scripts/record.cjs [--layout=left|right|center] [--url=http://localhost:5173] [--out=recordings/kiko-promo.mp4]
 * Plays record mode (no controls) at 1080×1920, captures it with Playwright and trims the loading lead-in with ffmpeg.
 * For editing-grade quality, screen-record the page in a real browser instead (see README). */
const { chromium } = require('playwright')
const { execFileSync } = require('child_process')
const fs = require('fs'), path = require('path')
const arg = (k, d) => (process.argv.find((a) => a.startsWith(`--${k}=`)) || '').split('=')[1] || d
const url = arg('url', 'http://localhost:5173'), layout = arg('layout', 'left')
const out = path.resolve(arg('out', `recordings/kiko-promo-${layout}.mp4`)), dir = path.dirname(out)
fs.mkdirSync(dir, { recursive: true })
;(async () => {
  const browser = await chromium.launch()
  const t0 = Date.now()
  const ctx = await browser.newContext({ viewport: { width: 1080, height: 1920 }, recordVideo: { dir, size: { width: 1080, height: 1920 } } })
  const page = await ctx.newPage()
  await page.goto(`${url}/?record=1&autoplay=0&layout=${layout}${arg('d', '') ? '&d=' + arg('d', '') : ''}`)
  await page.waitForFunction(() => window.__kikoReady === true, null, { timeout: 30000 })
  await page.waitForTimeout(600)
  const lead = (Date.now() - t0) / 1000
  await page.evaluate(() => window.__kiko.play())
  await page.waitForFunction(() => window.__kikoDone === true, null, { timeout: 600000 })
  await page.waitForTimeout(500)
  const vid = await page.video().path()
  await ctx.close(); await browser.close()
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', lead.toFixed(2), '-i', vid, '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', '30', out])
  fs.unlinkSync(vid)
  console.log('Saved', out)
})()
