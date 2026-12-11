import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import type { SceneCtx } from '../player/types'

const FADE = 0.7

/**
 * Wraps every scene: builds one GSAP timeline whose length equals the scene duration,
 * fades the scene in/out and sweeps a gold light across the frame as the transition.
 * `build` adds the scene's own animations to the timeline (times are scene-relative, seconds).
 */
export function SceneShell({ ctx, build, children }: {
  ctx: SceneCtx
  build: (tl: gsap.core.Timeline, root: HTMLElement) => void
  children: ReactNode
}) {
  const root = useRef<HTMLDivElement>(null)
  const ctxRef = useRef(ctx)
  ctxRef.current = ctx
  const startPlaying = useRef(ctx.playing)

  useGSAP(() => {
    const el = root.current!
    const tl = gsap.timeline({ paused: !startPlaying.current, defaults: { ease: 'power3.out' }, onComplete: () => ctxRef.current.done() })
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: FADE, ease: 'power1.out' }, 0)
    tl.fromTo(el.querySelector('.sweep'), { opacity: 1, xPercent: -60 }, { xPercent: 60, duration: 1.3, ease: 'power2.inOut' }, 0)
    tl.to(el.querySelector('.sweep'), { opacity: 0, duration: 0.2 }, 1.2)
    // Scene content lives in its own timeline; if the configured duration is shorter than the choreography,
    // the content is time-compressed to finish before the fade-out (so shortening a scene never cuts it off).
    const content = gsap.timeline({ defaults: { ease: 'power3.out' } })
    build(content, el)
    const room = ctxRef.current.duration - FADE - 0.2
    if (content.duration() > room) content.timeScale(content.duration() / room)
    tl.add(content, 0)
    tl.to(el, { opacity: 0, duration: FADE, ease: 'power1.in' }, ctxRef.current.duration - FADE)
    tl.set({}, {}, ctxRef.current.duration) // pad so the timeline is exactly `duration` long
    ctxRef.current.register(tl)
  }, { scope: root })

  return (
    <div className="scene" ref={root} style={{ opacity: 0 }}>
      {children}
      <div className="sweep" />
    </div>
  )
}

/** Standard headline reveal: each line rises out of a mask. */
export function revealHeadline(tl: gsap.core.Timeline, root: HTMLElement, at = 0.5) {
  tl.from(root.querySelectorAll('.headline .ln > span'), { yPercent: 115, duration: 1.1, stagger: 0.16, ease: 'power4.out' }, at)
}
