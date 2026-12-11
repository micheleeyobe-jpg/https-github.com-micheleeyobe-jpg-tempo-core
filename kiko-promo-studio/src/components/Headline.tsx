export function Headline({ lines, gold = [], small = false, top = 120 }: { lines: string[]; gold?: number[]; small?: boolean; top?: number }) {
  return (
    <h1 className={`headline${small ? ' sm' : ''}`} style={{ top }}>
      {lines.map((l, i) => (
        <span className="ln" key={i}><span className={gold.includes(i) ? 'gold' : undefined}>{l}</span></span>
      ))}
    </h1>
  )
}
