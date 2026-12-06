const ITEMS = [
  'Lights out',
  'DRS enabled',
  'Purple sector',
  'Box, box',
  'Undercut attempt',
  'Fastest lap',
  'Green flag',
  'Safety car',
  'Pole position',
  'Parc fermé',
  'Overtake made',
  'Gap to leader',
]

/** Decorative broadcast-style ticker. */
export default function Ticker() {
  const row = (
    <div className="flex shrink-0 items-center" aria-hidden>
      {ITEMS.map((t, i) => (
        <span key={i} className="flex items-center">
          <span className="display px-5 text-sm tracking-[0.25em] text-white/45">{t}</span>
          <i className="block h-2 w-2 rotate-45 bg-f1-red" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="overflow-hidden border-b border-white/10 bg-black/60 py-1.5" role="presentation">
      <div className="marquee flex w-max">
        {row}
        {row}
      </div>
    </div>
  )
}
