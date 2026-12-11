import type gsap from 'gsap'
import type { Layout } from '../config'

export interface SceneCtx {
  duration: number
  playing: boolean
  layout: Layout
  preview: boolean
  record: boolean
  register: (tl: gsap.core.Timeline) => void
  done: () => void
}
