import { Headline } from '../components/Headline'
import { Logo } from '../components/Logo'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import type { SceneCtx } from '../player/types'

const colCenter = (l: string) => (l === 'left' ? 815 : l === 'right' ? 265 : 869)
const chips = [
  { t: 'Profile', x: 120, y: 700 }, { t: 'Social links', x: 760, y: 780 }, { t: 'Services', x: 60, y: 1130 },
  { t: 'Gallery', x: 800, y: 1250 }, { t: 'Location', x: 180, y: 1500 }, { t: 'Contact', x: 700, y: 1560 },
]

export function Scene02Solution({ ctx }: { ctx: SceneCtx }) {
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      // scattered items are drawn in to one point, then the brand opens
      tl.from('.chip', { opacity: 0, duration: 0.6, stagger: 0.1 }, 0.4)
      tl.to('.chip', { left: colCenter(ctx.layout), top: 1010, xPercent: -50, yPercent: -50, scale: 0.2, opacity: 0, duration: 1.4, ease: 'power3.in', stagger: 0.08 }, 1.2)
      tl.fromTo('.flash', { scale: 0, opacity: 0.9 }, { scale: 1, opacity: 0, duration: 1.6, ease: 'power2.out' }, 2.5)
      tl.from('.ring', { strokeDashoffset: 1000, duration: 2.4, ease: 'power2.inOut', stagger: 0.25 }, 2.4)
      tl.from('.logo-wrap', { opacity: 0, scale: 0.9, filter: 'blur(14px)', duration: 1.6, ease: 'power3.out' }, 2.8)
      revealHeadline(tl, root, 2.2)
      tl.from('.sub', { opacity: 0, y: 24, duration: 1, stagger: 0.4 }, 4.6)
    }}>
      <Headline lines={['INTRODUCING', 'KIKO', 'PORTFOLIO.']} gold={[1, 2]} />
      {chips.map((c) => (
        <span key={c.t} className="chip" style={{ left: c.x, top: c.y }}>{c.t}</span>
      ))}
      <div className="col" style={{ top: 760, height: 520 }}>
        <div className="flash" style={{ position: 'absolute', left: '50%', top: 250, width: 900, height: 900, marginLeft: -450, marginTop: -450, borderRadius: '50%', background: 'radial-gradient(circle, rgba(246,231,184,0.55), transparent 65%)' }} />
        <svg viewBox="0 0 450 500" width="450" height="500" style={{ position: 'absolute', inset: 0 }} fill="none">
          <circle className="ring" cx="225" cy="250" r="214" stroke="url(#g)" strokeWidth="2" strokeDasharray="1000" />
          <circle className="ring" cx="225" cy="250" r="190" stroke="rgba(236,217,170,0.35)" strokeWidth="1" strokeDasharray="1000" />
          <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7d5c22" /><stop offset=".5" stopColor="#f6e7b8" /><stop offset="1" stopColor="#b88f3f" /></linearGradient></defs>
        </svg>
        <div className="logo-wrap" style={{ position: 'absolute', left: 0, right: 0, top: 190, display: 'grid', placeItems: 'center', textAlign: 'center', paddingLeft: '0.32em' }}>
          <Logo size={92} />
        </div>
      </div>
      <div className="col" style={{ top: 1320 }}>
        <p className="sub" style={{ fontFamily: 'var(--display)', fontSize: 42, lineHeight: 1.1, fontWeight: 500 }}>One personalized digital business card.</p>
        <p className="sub muted body-sm" style={{ marginTop: 18 }}>Your profile, links, work and contact details, together in one place.</p>
      </div>
    </SceneShell>
  )
}
