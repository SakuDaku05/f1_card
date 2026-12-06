/** A generic circuit outline with a car-dot lapping it. Original shapes, purely decorative. */
const TRACKS = [
  'M70 150 C24 130 30 66 92 56 L168 52 C206 50 214 28 250 30 C300 32 312 82 270 104 L238 118 C214 130 226 160 258 160 L330 158 C374 156 384 112 350 90 C330 76 340 56 366 54 L380 54',
  'M60 110 C60 60 120 40 170 60 C210 76 232 40 280 40 C340 40 356 96 320 120 C296 136 250 120 226 140 C200 162 120 170 84 150 C66 140 60 128 60 110 Z',
  'M50 130 L120 130 C150 130 150 80 190 80 L250 80 C290 80 296 36 336 40 C376 44 372 110 336 124 L260 154 C220 168 190 150 160 160 C120 172 70 168 50 150 Z',
]

export default function Circuit({
  variant = 0,
  color = '#E10600',
  className = '',
  dur = 9,
}: {
  variant?: number
  color?: string
  className?: string
  dur?: number
}) {
  const d = TRACKS[variant % TRACKS.length]
  return (
    <svg viewBox="0 0 420 200" className={className} aria-hidden>
      <path d={d} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 7" />
      {/* start/finish line */}
      <g transform="translate(60 120) rotate(-10)">
        <rect x="-3" y="-12" width="6" height="24" fill="#fff" opacity="0.6" />
      </g>
      <circle r="5.5" fill={color}>
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={d} />
      </circle>
      <circle r="11" fill={color} opacity="0.25">
        <animateMotion dur={`${dur}s`} repeatCount="indefinite" path={d} />
      </circle>
    </svg>
  )
}
