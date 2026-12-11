import type { Layout } from '../config'

/** Preview-only overlay: where the presenter should stand and what stays clear for the graphics. Never shown in record mode. */
export function Guide({ layout }: { layout: Layout }) {
  const box = layout === 'left' ? { x: 0, w: 575 } : layout === 'right' ? { x: 505, w: 575 } : { x: 250, w: 580 }
  return (
    <svg className="guide" viewBox="0 0 1080 1920" aria-hidden>
      <rect x={box.x + 12} y={560} width={box.w - 24} height={1340} rx={40} fill="rgba(80,160,255,0.08)" stroke="rgba(120,190,255,0.8)" strokeWidth={3} strokeDasharray="14 10" />
      <ellipse cx={box.x + box.w / 2} cy={760} rx={130} ry={165} fill="none" stroke="rgba(120,190,255,0.6)" strokeWidth={3} strokeDasharray="8 8" />
      <text x={box.x + box.w / 2} y={1300} textAnchor="middle" fill="rgba(160,210,255,0.9)" fontSize={34} fontFamily="Manrope Variable, sans-serif" fontWeight={700}>Presenter zone</text>
      <rect x={30} y={30} width={1020} height={1860} fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={2} strokeDasharray="6 8" />
    </svg>
  )
}
