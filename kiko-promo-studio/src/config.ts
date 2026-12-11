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
 * Real footage from the photography studio's own card (Crown Studio), cut by scripts/cut-footage.sh.
 * Shown as cropped editorial frames. There is deliberately no phone bezel or full-screen app scroll:
 * the presenter demonstrates the product on his own phone.
 */
export const gallery: VideoAsset = { name: 'gallery', start: 0, end: 13.8 }
/** A different slice of the same gallery footage, used as the arch accent in Scene 05. */
export const accentClip: VideoAsset = { name: 'gallery', start: 6, end: 12 }

/** Scene 03 edit: when each shot enters (seconds into the scene) and what the caption says. */
export const demoShots = {
  profile: { at: 0.9, caption: 'Professional profile' },
  gallery: { at: 3.9, caption: 'Photography gallery' },
  work: { at: 9.6, caption: 'Services and projects' },
  location: { at: 12.6, caption: 'Location' },
  contact: { at: 14.9, caption: 'Direct contact' },
}

export interface SceneDef { id: string; title: string; duration: number }

export const defaultScenes: SceneDef[] = [
  { id: 'problem', title: 'The problem', duration: 11 },
  { id: 'solution', title: 'The solution', duration: 9 },
  { id: 'demo', title: 'Real business', duration: 18 },
  { id: 'features', title: 'Features', duration: 13 },
  { id: 'value', title: 'Customer value', duration: 9 },
  { id: 'cta', title: 'Call to action', duration: 10 },
]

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

/** Stills cut from the studio recording (public/assets/shots/<name>.jpg). Preloaded before playback. */
export const stills = ['profile', 'work', 'services', 'contact', 'location'] as const
export const stillUrl = (n: string) => `/assets/shots/${n}.jpg`
