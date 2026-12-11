import { useRef, useState } from 'react'
import { Headline } from '../components/Headline'
import { SyncVideo } from '../components/SyncVideo'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import { walkthrough, walkthroughCaptions as CAPS } from '../config'
import type { SceneCtx } from '../player/types'

/** Picture area of the cut file (590×1206), scaled to the full 1920 px stage height: nothing is cropped. */
const VID_W = Math.round((1920 * 590) / 1206)
const START = 2.6 // scene second at which the footage starts playing (after the headline)

/**
 * Scene 03: the studio's whole recording, full-screen. The footage is shown complete (letterboxed to the stage
 * height); a blurred, dimmed copy fills the side bands so the entire frame is alive. The headline opens the scene
 * over a dimmed first frame, then lifts as the footage starts. Caption and progress follow the footage's clock.
 */
export function Scene03Demo({ ctx }: { ctx: SceneCtx }) {
  const [on, setOn] = useState(false)
  const [cap, setCap] = useState(0)
  const capRef = useRef(0)
  const bar = useRef<HTMLDivElement>(null)
  const onTime = (t: number) => {
    const i = Math.max(0, CAPS.findIndex((c) => t >= c.from && t < c.to))
    if (i !== capRef.current) { capRef.current = i; setCap(i) }
    if (bar.current) bar.current.style.transform = `scaleX(${Math.min(1, t / walkthrough.end)})`
  }
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      tl.fromTo('.fullvid', { opacity: 0 }, { opacity: 1, duration: 0.9 }, 0)
      tl.fromTo('.fullvid .main', { scale: 1.06 }, { scale: 1, duration: 3, ease: 'power2.out' }, 0)
      revealHeadline(tl, root, 0.5)
      tl.to('.headline .ln > span', { yPercent: -120, duration: 0.7, stagger: 0.07, ease: 'power3.in' }, START - 0.5)
      tl.to('.dim', { opacity: 0, duration: 0.9, ease: 'power1.inOut' }, START - 0.3)
      tl.call(() => setOn(true), [], START)
      tl.from('.cap-pill', { opacity: 0, y: 16, duration: 0.7 }, START + 0.3)
      tl.from('.progress', { opacity: 0, duration: 0.7 }, START + 0.3)
    }}>
      <div className="fullvid" style={{ position: 'absolute', inset: 0, opacity: 0 }}>
        <div className="bgv"><SyncVideo asset={walkthrough} playing={ctx.playing} active={on} /></div>
        <div className="main" style={{ width: VID_W }}><SyncVideo asset={walkthrough} playing={ctx.playing} active={on} onTime={onTime} /></div>
        <div className="dim" />
      </div>
      <Headline lines={['EVERYTHING', 'ABOUT YOUR', 'BUSINESS.', 'ONE LINK.']} gold={[3]} />
      <div className="cap-pill" key={cap}><span className="dot" /><span className="cap-text">{CAPS[cap]?.text}</span></div>
      <div className="progress"><div ref={bar} style={{ transform: 'scaleX(0)' }} /></div>
    </SceneShell>
  )
}
