import { useEffect, useRef } from 'react'

/** Persistent cinematic backdrop: soft light, slow gold dust, film grain. */
export function Background() {
  const cv = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = cv.current!
    const g = c.getContext('2d')!
    c.width = 1080; c.height = 1920
    const rnd = (a: number, b: number) => a + Math.random() * (b - a)
    const dust = Array.from({ length: 70 }, () => ({ x: rnd(0, 1080), y: rnd(0, 1920), r: rnd(0.8, 2.6), v: rnd(6, 22), a: rnd(0.15, 0.6), p: rnd(0, 6.28), d: rnd(-4, 4) }))
    let raf = 0, last = performance.now()
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now
      g.clearRect(0, 0, 1080, 1920)
      for (const d of dust) {
        d.y -= d.v * dt; d.x += d.d * dt; d.p += dt * 1.2
        if (d.y < -10) { d.y = 1930; d.x = rnd(0, 1080) }
        g.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(d.p))
        g.fillStyle = '#ecd9aa'
        g.beginPath(); g.arc(d.x, d.y, d.r, 0, 6.283); g.fill()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <div className="bg" aria-hidden>
      <div className="beam" />
      <canvas ref={cv} />
      <div className="vignette" />
      <div className="grain" />
    </div>
  )
}
