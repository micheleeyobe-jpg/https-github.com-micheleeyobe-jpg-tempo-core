import { MessageCircle } from 'lucide-react'
import { Headline } from '../components/Headline'
import { Logo } from '../components/Logo'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import { brand } from '../config'
import type { SceneCtx } from '../player/types'

export function Scene06Cta({ ctx }: { ctx: SceneCtx }) {
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      revealHeadline(tl, root, 0.6)
      tl.from('.logo-wrap', { opacity: 0, y: 30, duration: 1.1 }, 1.8)
      tl.from('.rule', { scaleX: 0, duration: 1, ease: 'power2.inOut' }, 2.3)
      tl.from('.url', { opacity: 0, y: 20, duration: 0.9 }, 2.6)
      tl.from('.cta-btn', { opacity: 0, y: 40, scale: 0.95, duration: 1, ease: 'back.out(1.4)' }, 3.2)
      tl.from('.wa', { opacity: 0, duration: 0.8 }, 3.8)
      tl.fromTo('.pulse', { scale: 1, opacity: 0.6 }, { scale: 1.12, opacity: 0, duration: 1.6, repeat: 3, ease: 'power1.out' }, 4.4)
    }}>
      <Headline lines={['YOUR DIGITAL', 'BUSINESS CARD', 'STARTS HERE.']} gold={[2]} small />
      <div className="col" style={{ top: 640 }}>
        <div className="logo-wrap" style={{ display: 'grid', placeItems: 'center' }}><Logo size={340} /></div>
        <div className="rule" style={{ margin: '24px 0 36px' }} />
        <div className="url" style={{ fontSize: 40, fontWeight: 800, letterSpacing: '0.01em' }}>{brand.site}</div>
        <div style={{ position: 'relative', marginTop: 56 }}>
          <div className="pulse" style={{ position: 'absolute', inset: 0, borderRadius: 100, border: '2px solid var(--champagne)' }} />
          <button className="cta-btn" tabIndex={-1}><MessageCircle size={34} strokeWidth={2} />{brand.ctaLabel}</button>
        </div>
        {brand.whatsappNumber && <div className="wa" style={{ marginTop: 28, fontSize: 36, fontWeight: 700, textAlign: 'center' }}>{brand.whatsappNumber}</div>}
      </div>
    </SceneShell>
  )
}
