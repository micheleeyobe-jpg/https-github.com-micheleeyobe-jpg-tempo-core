import { brand } from '../config'

const MASK = 'radial-gradient(circle closest-side, #000 88%, transparent 100%)'

/** Official logo if `brand.logoSrc` is set, otherwise a typographic placeholder wordmark. */
export function Logo({ size = 96, tagline = true }: { size?: number; tagline?: boolean }) {
  // The supplied logo is a round badge on a pure-black square: a soft circular mask removes the square so it sits on the stage.
  if (brand.logoSrc) return <img className="logo-img" src={brand.logoSrc} alt={brand.name} style={{ width: size, height: 'auto', display: 'block', WebkitMaskImage: MASK, maskImage: MASK }} />
  return (
    <div className="wordmark" style={{ fontSize: size }} aria-label={brand.name}>
      KIKO{tagline && <small>Portfolio</small>}
    </div>
  )
}
