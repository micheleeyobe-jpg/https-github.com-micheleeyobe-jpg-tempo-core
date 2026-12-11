import { useState } from 'react'
import { Headline } from '../components/Headline'
import { SyncVideo } from '../components/SyncVideo'
import { SceneShell, revealHeadline } from '../components/SceneShell'
import { demoShots as D, gallery, stillUrl } from '../config'
import type { SceneCtx } from '../player/types'

const W = 450
/** frame heights follow each cut's aspect ratio (see scripts/cut-footage.sh) */
const h = (w: number, hh: number) => Math.round((W * hh) / w)
const H = { profile: h(720, 894), gallery: h(720, 1250), work: h(676, 600), services: h(676, 350), location: h(672, 730), contact: h(676, 710) }
const TOP = 20

/**
 * Scene 03 is an edit, not a screen replay: five shots of the studio's real card, each in its own crop,
 * entering with a mask wipe and leaving as the next arrives. Only the gallery moves; it starts when its shot lands.
 */
export function Scene03Demo({ ctx }: { ctx: SceneCtx }) {
  const [galleryOn, setGalleryOn] = useState(false)
  return (
    <SceneShell ctx={ctx} build={(tl, root) => {
      revealHeadline(tl, root, 0.6)
      const wipe = (sel: string, at: number, dur = 1.1) => {
        tl.fromTo(sel, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 }, { clipPath: 'inset(0% 0% 0% 0%)', duration: dur, ease: 'power3.inOut' }, at)
        tl.fromTo(`${sel} img, ${sel} video`, { scale: 1.18 }, { scale: 1, duration: dur + 1.6, ease: 'power2.out' }, at)
      }
      const leave = (sel: string, at: number) => tl.to(sel, { opacity: 0, y: -40, duration: 0.7, ease: 'power2.in' }, at)
      const cap = (sel: string, at: number, out?: number) => {
        tl.fromTo(sel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, at + 0.5)
        if (out !== undefined) tl.to(sel, { opacity: 0, duration: 0.35 }, out)
      }
      // 1 profile
      wipe('.s-profile', D.profile.at); cap('.c-profile', D.profile.at, D.gallery.at)
      leave('.s-profile', D.gallery.at + 0.35)
      // 2 gallery (the only moving footage)
      wipe('.s-gallery', D.gallery.at); tl.call(() => setGalleryOn(true), [], D.gallery.at + 0.2)
      cap('.c-gallery', D.gallery.at, D.work.at)
      leave('.s-gallery', D.work.at + 0.35)
      // 3 work + services stack
      wipe('.s-work', D.work.at); wipe('.s-services', D.work.at + 1.1, 0.9)
      cap('.c-work', D.work.at, D.location.at)
      leave('.s-work', D.location.at + 0.35); leave('.s-services', D.location.at + 0.35)
      // 4 location
      wipe('.s-location', D.location.at); cap('.c-location', D.location.at, D.contact.at)
      leave('.s-location', D.contact.at + 0.35)
      // 5 contact
      wipe('.s-contact', D.contact.at); cap('.c-contact', D.contact.at)
    }}>
      <Headline lines={['EVERYTHING', 'ABOUT YOUR', 'BUSINESS.', 'ONE LINK.']} gold={[3]} small />
      <div className="col" style={{ top: 600 }}>
        <div className="shot s-profile arch-top" style={{ top: TOP, height: H.profile, clipPath: 'inset(100% 0 0 0)' }}><img src={stillUrl('profile')} alt="Studio profile" /></div>
        <div className="shot s-gallery" style={{ top: TOP, height: H.gallery, clipPath: 'inset(100% 0 0 0)' }}>
          <SyncVideo asset={gallery} playing={ctx.playing} active={galleryOn} />
        </div>
        <div className="shot s-work" style={{ top: TOP, height: H.work, clipPath: 'inset(100% 0 0 0)' }}><img src={stillUrl('work')} alt="Selected work" /></div>
        <div className="shot s-services" style={{ top: TOP + H.work + 24, height: H.services, clipPath: 'inset(100% 0 0 0)' }}><img src={stillUrl('services')} alt="Services" /></div>
        <div className="shot s-location" style={{ top: TOP, height: H.location, clipPath: 'inset(100% 0 0 0)' }}><img src={stillUrl('location')} alt="Studio location" /></div>
        <div className="shot s-contact" style={{ top: TOP, height: H.contact, clipPath: 'inset(100% 0 0 0)' }}><img src={stillUrl('contact')} alt="Contact details" /></div>
        <div className="cap-stack" style={{ top: TOP + H.gallery + 40, height: 44 }}>
          {Object.entries(D).map(([k, v]) => (
            <div className={`caption c-${k}`} key={k}><span className="dot" /><span>{v.caption}</span></div>
          ))}
        </div>
      </div>
    </SceneShell>
  )
}
