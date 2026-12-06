/**
 * An original, stylised side-on single-seater drawn in the driver's team colour.
 * Plain SVG (no filters) so it also renders inside the next/og share images.
 */
export default function RaceCar({
  color,
  accent = '#ffffff',
  number,
  width = 400,
  className,
}: {
  color: string
  accent?: string
  number?: number
  width?: number
  className?: string
}) {
  const height = (width * 110) / 440
  return (
    <svg width={width} height={height} viewBox="0 0 440 110" className={className} role="img" aria-label="Race car">
      {/* floor shadow */}
      <ellipse cx="225" cy="100" rx="190" ry="5" fill="#000" opacity="0.45" />

      {/* rear wing */}
      <rect x="14" y="14" width="46" height="6" rx="1.5" fill="#15151c" />
      <rect x="14" y="24" width="46" height="4" rx="1.5" fill={color} />
      <rect x="40" y="14" width="4" height="40" fill="#0d0d12" />
      <rect x="46" y="28" width="8" height="30" fill="#1b1b24" />

      {/* floor + diffuser */}
      <path d="M62 80 L400 82 L412 78 L62 74 Z" fill="#101016" />

      {/* sidepod / main body */}
      <path d="M58 70 L84 52 L170 46 L214 38 L262 42 L338 58 L398 64 L408 72 L392 78 L70 78 Z" fill={color} />
      {/* engine cover + airbox */}
      <path d="M84 52 L150 40 L214 36 L206 46 L96 56 Z" fill={color} />
      <path d="M150 40 L168 24 L196 22 L208 34 L172 40 Z" fill="#0d0d12" />
      <path d="M168 24 L196 22 L198 28 L172 31 Z" fill={accent} opacity="0.9" />
      {/* livery stripe */}
      <path d="M120 58 L336 62 L338 66 L116 64 Z" fill={accent} opacity="0.92" />
      {/* cockpit + halo */}
      <path d="M232 40 Q250 20 276 38 L270 44 Q252 34 238 46 Z" fill="#0d0d12" />
      <path d="M236 40 Q252 28 270 40" fill="none" stroke="#2b2b36" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="254" cy="38" r="7" fill="#d8d8e0" />
      <path d="M248 36 Q254 31 260 36 L259 40 L249 40 Z" fill={accent} />
      {/* nose + front wing */}
      <path d="M338 58 L408 66 L414 72 L400 72 L338 66 Z" fill={color} />
      <rect x="378" y="78" width="54" height="5" rx="1.5" fill="#15151c" />
      <rect x="378" y="84" width="54" height="3" rx="1" fill={color} />
      <rect x="424" y="72" width="4" height="16" fill="#0d0d12" />

      {/* number */}
      {number !== undefined && (
        <text x="128" y="54" fontFamily="Barlow Condensed, Arial, sans-serif" fontWeight="800" fontSize="15" fill="#fff" opacity="0.95">
          {String(number)}
        </text>
      )}

      {/* wheels */}
      {[
        [96, 74, 24],
        [348, 74, 22],
      ].map(([cx, cy, r]) => (
        <g key={cx}>
          <circle cx={cx} cy={cy} r={r} fill="#0b0b0f" />
          <circle cx={cx} cy={cy} r={r - 4} fill="#17171d" />
          <circle cx={cx} cy={cy} r={r - 5} fill="none" stroke={accent} strokeWidth="1.6" opacity="0.9" />
          <circle cx={cx} cy={cy} r={r * 0.46} fill="#2a2a33" />
          <circle cx={cx} cy={cy} r={r * 0.16} fill="#8b8b96" />
          {[0, 72, 144, 216, 288].map((a) => (
            <rect key={a} x={cx - 1} y={cy - r * 0.44} width="2" height={r * 0.28} fill="#8b8b96" transform={`rotate(${a} ${cx} ${cy})`} />
          ))}
        </g>
      ))}
    </svg>
  )
}
