import { FileMinus, Link2Off, Share2, EyeOff } from 'lucide-react'
import { Headline } from '../components/Headline'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import type { SceneCtx } from '../player/types'

const pains = [
  { icon: FileMinus, text: 'Paper cards get lost.' },
  { icon: Link2Off, text: 'Links are scattered.' },
  { icon: Share2, text: 'Details are hard to share.' },
  { icon: EyeOff, text: 'Your work stays hidden.' },
]
const scatter = [
  { t: 'Instagram', x: 70, y: 700, r: -8 }, { t: 'WhatsApp', x: 330, y: 1010, r: 6 }, { t: 'Facebook', x: 120, y: 1260, r: -5 },
  { t: 'TikTok', x: 640, y: 1500, r: 9 }, { t: 'YouTube', x: 90, y: 1590, r: -7 }, { t: 'Phone number', x: 300, y: 1730, r: 5 },
]

export function Scene01Problem({ ctx }: { ctx: SceneCtx }) {
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      revealHeadline(tl, root, 0.6)
      tl.from('.paper', { y: -120, rotation: -14, opacity: 0, duration: 1.3, ease: 'power3.out', stagger: 0.18 }, 1.6)
      tl.to('.paper.p1', { rotation: -4, y: 6, duration: 5, ease: 'sine.inOut' }, 3)
      tl.from('.pain', { opacity: 0, x: 40, duration: 0.8, stagger: 1.2 }, 3)
      tl.from('.pain .strike', { scaleX: 0, duration: 0.7, stagger: 1.2, ease: 'power2.inOut', transformOrigin: 'left' }, 3.7)
      tl.from('.chip', { opacity: 0, scale: 0.85, duration: 1, stagger: 0.25 }, 2.4)
      tl.to('.chip', { y: '+=18', duration: 6, ease: 'sine.inOut', stagger: 0.3, yoyo: true, repeat: 1 }, 3)
    }}>
      <Headline lines={['YOUR BUSINESS', 'DESERVES MORE', 'THAN A PAPER', 'CARD.']} small />
      {scatter.map((s) => (
        <span key={s.t} className="chip" style={{ left: s.x, top: s.y, transform: `rotate(${s.r}deg)`, opacity: 0.85 }}>{s.t}</span>
      ))}
      <div className="col" style={{ top: 640, height: 280 }}>
        <div className="paper p1" style={{ left: 20, top: 20, transform: 'rotate(-9deg)', opacity: 0.55 }}><i style={{ width: '60%' }} /><i style={{ width: '80%' }} /><i style={{ width: '40%' }} /></div>
        <div className="paper p2" style={{ left: 40, top: 56, transform: 'rotate(4deg)' }}><i style={{ width: '55%', height: 16 }} /><i style={{ width: '75%' }} /><i style={{ width: '45%' }} /><i style={{ width: '65%' }} /></div>
      </div>
      <ul className="col rows" style={{ top: 960 }}>
        {pains.map(({ icon: I, text }) => (
          <li className="pain" key={text}>
            <span className="ico"><I size={26} strokeWidth={1.6} /></span>
            <span style={{ position: 'relative' }}><span className="t">{text}</span><span className="strike" style={{ position: 'absolute', left: 0, right: 0, top: '55%', height: 2, background: 'var(--gold)' }} /></span>
          </li>
        ))}
      </ul>
    </SceneShell>
  )
}
