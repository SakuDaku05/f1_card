/**
 * Logo mark: a "G" drawn like a racing line through a corner — the crossbar is the exit straight —
 * with speed lines trailing behind, on a slanted red tile. Original artwork; plain shapes only so it
 * also renders inside next/og images. Keep in sync with public/favicon.svg.
 */
export default function LogoMark({ height = 36, className }: { height?: number; className?: string }) {
  const width = (height * 64) / 48
  return (
    <svg width={width} height={height} viewBox="0 0 64 48" className={className} role="img" aria-label="GitHub Grand Prix">
      <polygon points="9,0 64,0 55,48 0,48" fill="#E10600" />
      <polygon points="9,0 22,0 13,48 0,48" fill="#B80500" />
      {/* speed lines */}
      <path d="M4 15 H14 M2 24 H11 M5 33 H13" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" opacity="0.85" />
      {/* the G: open arc + exit-straight crossbar */}
      <path d="M45 13.5 A14.5 14.5 0 1 0 49 25 L35.5 25" fill="none" stroke="#fff" strokeWidth="6.4" strokeLinejoin="miter" />
      {/* chequered corner */}
      <rect x="51" y="3" width="3.5" height="3.5" fill="#111" />
      <rect x="54.5" y="6.5" width="3.5" height="3.5" fill="#111" />
      <rect x="54.5" y="3" width="3.5" height="3.5" fill="#fff" />
      <rect x="51" y="6.5" width="3.5" height="3.5" fill="#fff" />
    </svg>
  )
}
