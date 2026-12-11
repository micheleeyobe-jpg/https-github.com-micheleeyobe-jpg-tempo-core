import { brand } from '../config'

/** Official logo if `brand.logoSrc` is set, otherwise a typographic placeholder wordmark. */
export function Logo({ size = 96, tagline = true }: { size?: number; tagline?: boolean }) {
  if (brand.logoSrc) return <img className="logo-img" src={brand.logoSrc} alt={brand.name} style={{ height: size * 1.1, width: 'auto' }} />
  return (
    <div className="wordmark" style={{ fontSize: size }} aria-label={brand.name}>
      KIKO{tagline && <small>Portfolio</small>}
    </div>
  )
}
