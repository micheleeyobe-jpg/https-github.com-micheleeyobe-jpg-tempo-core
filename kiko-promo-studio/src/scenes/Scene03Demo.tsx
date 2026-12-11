import { useRef, useState } from 'react'
import { Headline } from '../components/Headline'
import { SyncVideo } from '../components/SyncVideo'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import { walkthrough, walkthroughCaptions as CAPS } from '../config'
import type { SceneCtx } from '../player/types'

const W = 450
const H = Math.round((W * 1206) / 590) // follows the footage's own aspect ratio
const VIDEO_AT = 1.6 // scene second at which the footage starts

/**
 * Scene 03 plays the studio's real recording continuously (the cut from scripts/cut-footage.sh) in a clean frame.
 * The caption and the gold progress rail follow the footage's own clock, so they stay in sync through pause/resume.
 */
export function Scene03Demo({ ctx }: { ctx: SceneCtx }) {
  const [on, setOn] = useState(false)
  const [cap, setCap] = useState(0)
  const capRef = useRef(0)
  const fill = useRef<HTMLElement>(null)
  const onTime = (t: number) => {
    const i = Math.max(0, CAPS.findIndex((c) => t >= c.from && t < c.to))
    if (i !== capRef.current) { capRef.current = i; setCap(i) }
    if (fill.current) fill.current.style.height = `${Math.min(1, t / walkthrough.end) * 100}%`
  }
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      revealHeadline(tl, root, 0.6)
      tl.fromTo('.panel', { clipPath: 'inset(100% 0% 0% 0% round 30px)', y: 60 }, { clipPath: 'inset(0% 0% 0% 0% round 30px)', y: 0, duration: 1.3, ease: 'power3.inOut' }, 0.9)
      tl.fromTo('.panel video', { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'power2.out' }, 0.9)
      tl.call(() => setOn(true), [], VIDEO_AT)
      tl.from('.caption', { opacity: 0, y: 14, duration: 0.7 }, 2.2)
      tl.from('.rail', { opacity: 0, duration: 0.8 }, 2.2)
    }}>
      <Headline lines={['EVERYTHING', 'ABOUT YOUR', 'BUSINESS.', 'ONE LINK.']} gold={[3]} small />
      <div className="col" style={{ top: 590 }}>
        <div className="panel" style={{ height: H, clipPath: 'inset(100% 0% 0% 0%)' }}>
          <SyncVideo asset={walkthrough} playing={ctx.playing} active={on} onTime={onTime} />
          <div className="glass" />
        </div>
        <div className="rail" style={{ left: -22, top: 30, height: H - 60 }}><i ref={fill} style={{ height: 0 }} /></div>
        <div className="caption" key={cap} style={{ marginTop: 26 }}>
          <span className="dot" /><span className="cap-text">{CAPS[cap]?.text}</span>
        </div>
      </div>
    </SceneShell>
  )
}
