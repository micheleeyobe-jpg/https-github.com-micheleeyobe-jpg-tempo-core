import { Headline } from '../components/Headline'
import { SyncVideo } from '../components/SyncVideo'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import { accentClip } from '../config'
import type { SceneCtx } from '../player/types'

const points = [
  { h: 'Look established.', p: 'A profile that presents your business clearly.' },
  { h: 'Show your work.', p: 'Services and projects, ready to browse.' },
  { h: 'Be one tap away.', p: 'Customers call, message or save you in seconds.' },
]

export function Scene05Value({ ctx }: { ctx: SceneCtx }) {
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      revealHeadline(tl, root, 0.6)
      tl.from('.arch', { clipPath: 'inset(100% 0% 0% 0% round 225px 225px 18px 18px)', duration: 1.6, ease: 'power3.inOut' }, 1.3)
      tl.fromTo('.arch video', { scale: 1.25 }, { scale: 1, duration: 8, ease: 'power1.out' }, 1.3)
      tl.from('.statement', { opacity: 0, y: 30, duration: 0.9, stagger: 1.3 }, 3)
    }}>
      <Headline lines={['MAKE YOUR', 'FIRST IMPRESSION', 'COUNT.']} gold={[2]} small />
      <div className="col arch" style={{ top: 590, height: 430, borderRadius: '225px 225px 18px 18px', overflow: 'hidden', border: '1.5px solid var(--gold)', background: '#000' }}>
        <div style={{ position: 'absolute', inset: 0 }}><SyncVideo asset={accentClip} playing={ctx.playing} /></div>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 55%, rgba(6,6,8,0.7))' }} />
      </div>
      <div className="col" style={{ top: 1060 }}>
        {points.map((x) => (
          <div className="statement" key={x.h}><h3>{x.h}</h3><p>{x.p}</p></div>
        ))}
      </div>
    </SceneShell>
  )
}
