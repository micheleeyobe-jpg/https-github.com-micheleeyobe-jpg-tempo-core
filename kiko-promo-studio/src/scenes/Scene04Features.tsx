import { UserRound, Share2, Briefcase, Images, MapPin, Phone, UserPlus, QrCode } from 'lucide-react'
import { Headline } from '../components/Headline'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import { features } from '../config'
import type { SceneCtx } from '../player/types'

const icons = { profile: UserRound, social: Share2, services: Briefcase, gallery: Images, location: MapPin, contact: Phone, save: UserPlus, share: QrCode }

export function Scene04Features({ ctx }: { ctx: SceneCtx }) {
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      revealHeadline(tl, root, 0.6)
      tl.from('.feat', { opacity: 0, x: 50, duration: 0.9, stagger: 1.05 }, 1.8)
      tl.from('.feat .ico', { scale: 0.4, duration: 0.7, ease: 'back.out(2)', stagger: 1.05 }, 1.8)
      tl.from('.feat-rule', { scaleX: 0, duration: 0.9, stagger: 1.05, transformOrigin: 'left' }, 1.9)
    }}>
      <Headline lines={['ONE CARD.', 'EVERY WAY TO', 'CONNECT.']} gold={[0]} />
      <ul className="col rows" style={{ top: 600 }}>
        {features.map((f) => {
          const I = icons[f.key]
          return (
            <li className="feat" key={f.key} style={{ position: 'relative' }}>
              <span className="ico"><I size={26} strokeWidth={1.6} /></span>
              <span><div className="t">{f.label}</div>{'note' in f && <div className="n">{f.note}</div>}</span>
              <span className="feat-rule" style={{ position: 'absolute', left: 0, bottom: -1, height: 2, width: '100%', background: 'var(--gold-metal)' }} />
            </li>
          )
        })}
      </ul>
    </SceneShell>
  )
}
