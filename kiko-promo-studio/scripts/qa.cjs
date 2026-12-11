/* Automated QA: node scripts/qa.cjs [baseUrl]   (needs `playwright` resolvable, `npm run dev` or `npm run preview` running)
 * Covers: asset loading, every scene in every composition, video playback, geometry/overlap, controls, fullscreen,
 * responsive preview, and a full auto-advancing run. Writes qa-output/report.json + screenshots. */
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const BASE = process.argv[2] || 'http://localhost:5173'
const OUT = path.join(__dirname, '..', 'qa-output'); fs.mkdirSync(OUT, { recursive: true })
const results = []
const check = (name, ok, detail = '') => { results.push({ name, ok: !!ok, detail }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  — ' + detail : ''}`) }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const SCENES = [
  { n: 1, h: 'YOUR BUSINESS DESERVES MORE THAN A PAPER CARD.', t: 4.6 },
  { n: 2, h: 'INTRODUCING KIKO PORTFOLIO.', t: 3.6 },
  { n: 3, h: 'EVERYTHING ABOUT YOUR BUSINESS. ONE LINK.', t: 20 },
  { n: 4, h: 'ONE CARD. EVERY WAY TO CONNECT.', t: 6.6 },
  { n: 5, h: 'MAKE YOUR FIRST IMPRESSION COUNT.', t: 3.6 },
  { n: 6, h: 'YOUR DIGITAL BUSINESS CARD STARTS HERE.', t: 4.6 },
]

async function newPage(browser, viewport, url, errors) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 })
  const page = await ctx.newPage()
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`))
  page.on('pageerror', (e) => errors.push(`pageerror: ${e}`))
  // A media download the browser cancels because its <video> unmounted or the page closed is normal (net::ERR_ABORTED); anything else is a real failure.
  page.on('requestfailed', (r) => { const e = r.failure()?.errorText || ''; if (!(e.includes('ERR_ABORTED') && /\.(mp4|webm)$/.test(r.url()))) errors.push(`requestfailed: ${r.url()} ${e}`) })
  page.on('response', (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`))
  await page.goto(url)
  return page
}

/** geometry in stage px: everything visible must lie inside 1080×1920, headline must not collide with the column below it */
const geometry = () => {
  const stage = document.querySelector('[data-testid=stage]').getBoundingClientRect()
  const k = 1080 / stage.width
  const rel = (r) => ({ l: (r.left - stage.left) * k, t: (r.top - stage.top) * k, r: (r.right - stage.left) * k, b: (r.bottom - stage.top) * k })
  const scene = document.querySelector('.scene')
  const bad = []
  scene.querySelectorAll('.headline .ln > span, .col *, .chip, .paper, .phone').forEach((el) => {
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') return
    const o = rel(el.getBoundingClientRect()); if (o.r - o.l < 2) return
    if (el.classList.contains('chip') || el.closest('.chip')) { if (o.l < -2 || o.r > 1082) bad.push(`${el.className} x ${o.l | 0}..${o.r | 0}`); return }
    if (el.closest('.arch') || el.classList.contains('flash') || el.closest('.flash') || el.closest('.paper')) return
    if (o.l < -2 || o.r > 1082 || o.t < -2 || o.b > 1922) bad.push(`${(el.className && el.className.baseVal === undefined ? el.className : el.tagName) || el.tagName} out of frame ${JSON.stringify(o)}`)
  })
  const hl = document.querySelector('.headline'); const h = rel(hl.getBoundingClientRect())
  const cols = [...scene.querySelectorAll('.col')].map((c) => rel(c.getBoundingClientRect()).t)
  const colTop = Math.min(...cols)
  const headlineText = [...hl.querySelectorAll('.ln')].map((l) => l.textContent).join(' ')
  const op = parseFloat(getComputedStyle(scene).opacity)
  return { bad, headlineBottom: h.b, colTop, headlineText, headlineRight: h.r, sceneOpacity: op }
}

;(async () => {
  const browser = await chromium.launch()

  // 1. Per scene × composition (3 composition pages in parallel)
  for (const layout of ['left', 'right', 'center']) {
    const errors = []
    const page = await newPage(browser, { width: 1080, height: 1920 }, `${BASE}/?record=1&autoplay=0&layout=${layout}`, errors)
    await page.waitForFunction(() => window.__kikoReady !== undefined, null, { timeout: 20000 })
    check(`[${layout}] assets + fonts preloaded`, await page.evaluate(() => window.__kikoReady === true))
    for (const s of SCENES) {
      await page.evaluate((i) => { window.__kiko.go(i); window.__kiko.play() }, s.n - 1)
      await sleep(s.t * 1000)
      const g = await page.evaluate(geometry)
      check(`[${layout}] scene ${s.n} headline text`, g.headlineText === s.h, g.headlineText)
      check(`[${layout}] scene ${s.n} fully visible`, g.sceneOpacity > 0.95, `opacity ${g.sceneOpacity.toFixed(2)}`)
      check(`[${layout}] scene ${s.n} inside frame`, g.bad.length === 0, g.bad.slice(0, 3).join('; '))
      check(`[${layout}] scene ${s.n} headline clear of content`, g.headlineBottom < g.colTop - 20, `headline ends ${g.headlineBottom | 0}, content starts ${g.colTop | 0}`)
      check(`[${layout}] scene ${s.n} headline within safe width`, g.headlineRight <= 1040, `right edge ${g.headlineRight | 0}`)
      await page.screenshot({ path: path.join(OUT, `${layout}-scene${s.n}.png`) })
      if (s.n === 3 || s.n === 5) {
        const v = await page.evaluate(() => { const e = document.querySelector('video'); return { rs: e.readyState, w: e.videoWidth, paused: e.paused, t: e.currentTime, src: e.currentSrc } })
        check(`[${layout}] scene ${s.n} video decoded + playing`, v.rs >= 2 && v.w > 0 && !v.paused, `${v.src.split('/').pop()} ${v.w}px t=${v.t.toFixed(1)}`)
      }
    }
    check(`[${layout}] no console/network errors`, errors.length === 0, errors.slice(0, 3).join(' | '))
    await page.context().close()
  }

  // 2. Video sync: the studio walk-through starts with its frame, follows pause/resume, drives captions, holds its last frame
  {
    const errors = []
    const page = await newPage(browser, { width: 1080, height: 1920 }, `${BASE}/?record=1&autoplay=0&scene=3`, errors)
    await page.waitForFunction(() => window.__kikoReady === true)
    const vt = () => page.evaluate(() => document.querySelector('.fullvid .main video').currentTime)
    const cap = () => page.evaluate(() => document.querySelector('.cap-pill .cap-text')?.textContent)
    await page.evaluate(() => window.__kiko.play()); await sleep(1000)
    check('walk-through held at start until the frame has arrived', (await vt()) < 0.05, `t=${(await vt()).toFixed(2)} at scene 1.0s`)
    await sleep(4500)
    const t1 = await vt()
    check('walk-through advances once the frame has landed', t1 > 2, `t=${t1.toFixed(2)}`)
    check('caption follows the footage (profile/social at start)', ['Professional profile', 'Social media'].includes(await cap()), await cap())
    await page.evaluate(() => window.__kiko.pause()); await sleep(600)
    const a = await vt(); await sleep(1000); const b = await vt()
    const fit = await page.evaluate(() => { const v = document.querySelector('.fullvid .main video'); const r = v.getBoundingClientRect(); const st = document.querySelector('[data-testid=stage]').getBoundingClientRect(); return { h: r.height / st.height, ar: r.width / r.height, nat: v.videoWidth / v.videoHeight, fit: getComputedStyle(v).objectFit } })
    check('footage fills the full stage height, uncropped (object-fit: contain, native aspect)', fit.h > 0.99 && fit.fit === 'contain' && Math.abs(fit.ar / fit.nat - 1) < 0.01, `height ${(fit.h * 100).toFixed(0)}%, aspect ${fit.ar.toFixed(3)} vs native ${fit.nat.toFixed(3)}`)
    check('video freezes on pause', Math.abs(b - a) < 0.05, `${a.toFixed(2)} → ${b.toFixed(2)}`)
    await page.evaluate(() => window.__kiko.play()); await sleep(1000)
    const c = await vt()
    check('video resumes on play', c > b + 0.5, `${b.toFixed(2)} → ${c.toFixed(2)}`)
    for (const [t, want] of [[18, 'Photography gallery'], [23, 'Direct contact'], [27, 'Location'], [31, 'Contact details'], [40, 'Save Contact']]) {
      await page.evaluate((x) => { document.querySelector('.fullvid .main video').currentTime = x }, t); await sleep(500)
      check(`caption at footage ${t}s`, (await cap()) === want, await cap())
    }
    await page.evaluate(() => { document.querySelector('.fullvid .main video').currentTime = 42.3 }); await sleep(900)
    const w = await vt()
    check('walk-through holds its last frame (no restart at the end)', w > 42 && (await cap()) === 'Save Contact', `t=${w.toFixed(2)}`)
    await page.context().close()
  }

  // 3. Controls
  {
    const errors = []
    const page = await newPage(browser, { width: 900, height: 1000 }, `${BASE}/`, errors)
    await page.waitForFunction(() => window.__kikoReady === true)
    const scene = () => page.evaluate(() => document.querySelector('.app').dataset.scene)
    await page.click('[data-testid=playpause]'); check('pause button', (await page.textContent('[data-testid=playpause]')).includes('Play'))
    await page.click('[data-testid=playpause]'); check('play button', (await page.textContent('[data-testid=playpause]')).includes('Pause'))
    await page.click('[data-testid=next]'); check('next scene', (await scene()) === '2')
    await page.click('[data-testid=next]'); await page.click('[data-testid=prev]'); check('previous scene', (await scene()) === '2')
    await page.click('[data-testid=scene-5]'); check('scene selection', (await scene()) === '5')
    await page.click('[data-testid=restart]'); check('restart → scene 1', (await scene()) === '1')
    for (const l of ['right', 'center', 'left']) { await page.click(`[data-testid=layout-${l}]`); check(`composition ${l}`, await page.evaluate((x) => document.querySelector('.stage').classList.contains('layout-' + x), l)) }
    await page.click('[data-testid=preview]'); check('preview guides toggle', (await page.locator('.guide').count()) === 0)
    await page.click('[data-testid=preview]'); check('preview guides on', (await page.locator('.guide').count()) === 1)
    await page.fill('[data-testid=dur-2]', '12'); await page.click('[data-testid=scene-2]')
    check('adjustable scene duration', (await page.textContent('.durations')).includes('Total 83s'), (await page.textContent('.durations')).match(/Total \d+s/)?.[0])
    await page.reload(); await page.waitForFunction(() => window.__kikoReady === true)
    check('duration persists after reload', (await page.inputValue('[data-testid=dur-2]')) === '12')
    await page.click('.durations .btn')
    await page.click('[data-testid=fullscreen]'); await sleep(500)
    check('full-screen mode', await page.evaluate(() => !!document.fullscreenElement))
    await page.keyboard.press('Escape'); await page.evaluate(() => document.fullscreenElement && document.exitFullscreen())
    await page.click('[data-testid=hide]'); check('hide controls', (await page.locator('[data-testid=controls]').count()) === 0)
    await page.click('[data-testid=show-controls]'); check('show controls again', (await page.locator('[data-testid=controls]').count()) === 1)
    await page.keyboard.press('ArrowRight'); check('keyboard: → next', (await scene()) === '2')
    await page.keyboard.press('Space'); check('keyboard: space pauses', (await page.textContent('[data-testid=playpause]')).includes('Play'))
    check('controls: no console/network errors', errors.length === 0, errors.slice(0, 3).join(' | '))
    await page.context().close()
  }

  // 4. Responsive preview
  for (const [w, h] of [[390, 844], [768, 1024], [1280, 720], [1920, 1080], [1080, 1920]]) {
    const errors = []
    const page = await newPage(browser, { width: w, height: h }, `${BASE}/?scene=3`, errors)
    await page.waitForFunction(() => window.__kikoReady === true); await sleep(2500)
    const m = await page.evaluate(() => {
      const s = document.querySelector('[data-testid=stage]').getBoundingClientRect(); const vp = document.querySelector('.viewport').getBoundingClientRect()
      return { sw: s.width, sh: s.height, ok: s.left >= vp.left - 1 && s.right <= vp.right + 1 && s.top >= vp.top - 1 && s.bottom <= vp.bottom + 1, ratio: s.width / s.height, scrollX: document.documentElement.scrollWidth > innerWidth, scrollY: document.documentElement.scrollHeight > innerHeight }
    })
    check(`responsive ${w}×${h}: stage fits, 9:16, no scrollbars`, m.ok && Math.abs(m.ratio - 9 / 16) < 0.005 && !m.scrollX && !m.scrollY, `${m.sw | 0}×${m.sh | 0}`)
    await page.screenshot({ path: path.join(OUT, `responsive-${w}x${h}.png`) })
    await page.context().close()
  }

  // 5. Full auto-advance run (5 s scenes) – transitions fire in order and the run completes
  {
    const errors = []
    const page = await newPage(browser, { width: 540, height: 960 }, `${BASE}/?record=1&d=5,5,5,5,5,5`, errors)
    const seen = []
    const t0 = Date.now()
    while (Date.now() - t0 < 45000) {
      const s = await page.evaluate(() => document.querySelector('.app').dataset.scene); if (seen[seen.length - 1] !== s) seen.push(s)
      if (await page.evaluate(() => window.__kikoDone === true)) break
      await sleep(200)
    }
    check('auto-advance plays scenes 1→6 in order and finishes', seen.join('') === '123456' && (await page.evaluate(() => window.__kikoDone === true)), `seen ${seen.join(',')}`)
    check('full run: no errors', errors.length === 0, errors.join(' | '))
    await page.context().close()
  }

  await browser.close()
  const failed = results.filter((r) => !r.ok)
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ base: BASE, total: results.length, failed: failed.length, results }, null, 2))
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`)
  process.exit(failed.length ? 1 : 0)
})()
