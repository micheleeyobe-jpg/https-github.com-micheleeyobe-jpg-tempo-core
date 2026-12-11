/**
 * Single source of truth for the promo: copy, assets, scene durations.
 * Everything a producer may want to change lives here.
 */

export type Layout = 'left' | 'right' | 'center'

export interface VideoAsset {
  /** Base name in public/assets/video: needs <name>.mp4 + <name>.webm (+ <name>.jpg poster). Made by `npm run cut`. */
  name: string
  /** Seconds of the cut file to play (loops inside this window). */
  start: number
  end: number
  /** Stop on the last frame instead of looping (for footage that is meant to be seen once). */
  hold?: boolean
}

export const brand = {
  name: 'Kiko Portfolio',
  site: 'kiko-portfolio.com',
  /** Path to the official logo (svg/png). Empty = typographic placeholder wordmark. */
  logoSrc: '/assets/brand/kiko-logo.png' as string,
  /** WhatsApp ordering number, shown on the final scene, e.g. '+256 700 000 000'. Empty = button only. */
  whatsappNumber: '0747 959 777' as string,
  ctaLabel: 'Order on WhatsApp',
}

/**
 * The photography studio's own card (Crown Studio): the whole raw recording, start to end, edited by
 * scripts/cut-footage.sh into one 42.4 s walk-through. Scene 03 shows it full-screen and uncropped.
 */
export const walkthrough: VideoAsset = { name: 'walkthrough', start: 0, end: 42.4, hold: true }
/** Gallery stretch of the same footage, used as the arch accent in Scene 05. */
export const accentClip: VideoAsset = { name: 'walkthrough', start: 13, end: 19.5 }

/** Live caption over the footage. Times are seconds of the CUT file (see cut-footage.sh). */
export const walkthroughCaptions = [
  { from: 0, to: 2.8, text: 'Professional profile' },
  { from: 2.8, to: 6, text: 'Social media' },
  { from: 6, to: 7.5, text: 'About the business' },
  { from: 7.5, to: 12.75, text: 'Selected work' },
  { from: 12.75, to: 20.35, text: 'Photography gallery' },
  { from: 20.35, to: 21.95, text: 'Services' },
  { from: 21.95, to: 25.55, text: 'Direct contact' },
  { from: 25.55, to: 29.79, text: 'Location' },
  { from: 29.79, to: 32.09, text: 'Contact details' },
  { from: 32.09, to: 99, text: 'Save Contact' },
]

export const defaultScenes: SceneDef[] = [
  { id: 'problem', title: 'The problem', duration: 6 },
  { id: 'solution', title: 'The solution', duration: 5 },
  { id: 'demo', title: 'Real business', duration: 46 },
  { id: 'features', title: 'Features', duration: 8 },
  { id: 'value', title: 'Customer value', duration: 5 },
  { id: 'cta', title: 'Call to action', duration: 6 },
]

export interface SceneDef { id: string; title: string; duration: number }

/** Only features that exist in Kiko Portfolio. QR/NFC are shown "where supported". */
export const features = [
  { key: 'profile', label: 'Digital business profile' },
  { key: 'social', label: 'Social media integration' },
  { key: 'services', label: 'Services and projects' },
  { key: 'gallery', label: 'Professional gallery' },
  { key: 'location', label: 'Location' },
  { key: 'contact', label: 'Direct contact' },
  { key: 'save', label: 'Save Contact' },
  { key: 'share', label: 'QR and NFC sharing', note: 'where supported' },
] as const

