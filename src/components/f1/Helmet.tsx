/** A generated racing helmet: team-coloured shell, tier-coloured stripe, number on the chin. */
export default function Helmet({
  color,
  stripe,
  number,
  size = 84,
}: {
  color: string
  stripe: string
  number: number
  size?: number
}) {
  const id = `h${color.replace('#', '')}${stripe.replace('#', '')}`
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Helmet number ${number}`}>
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity="0.62" />
        </linearGradient>
        <linearGradient id={`${id}-visor`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1a1a22" />
          <stop offset="0.5" stopColor="#3a3a48" />
          <stop offset="1" stopColor="#0b0b10" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d="M10 64 C10 30 32 8 58 8 C82 8 95 25 95 46 L95 62 C95 73 88 82 77 83 L28 83 C17 83 10 75 10 64 Z" />
        </clipPath>
      </defs>
      <ellipse cx="52" cy="92" rx="38" ry="4" fill="#000" opacity="0.4" />
      <path d="M10 64 C10 30 32 8 58 8 C82 8 95 25 95 46 L95 62 C95 73 88 82 77 83 L28 83 C17 83 10 75 10 64 Z" fill={`url(#${id}-shell)`} />
      <g clipPath={`url(#${id}-clip)`}>
        <path d="M-5 54 L120 22 L120 34 L-5 66 Z" fill={stripe} />
        <path d="M-5 70 L120 38 L120 42 L-5 74 Z" fill="#fff" opacity="0.9" />
        <path d="M10 8 C40 4 60 6 80 14 L70 24 C50 16 30 16 10 22 Z" fill="#fff" opacity="0.22" />
      </g>
      {/* visor */}
      <path d="M54 40 C70 36 86 38 95 44 L95 60 C84 58 70 58 60 60 C54 58 52 48 54 40 Z" fill={`url(#${id}-visor)`} />
      <path d="M58 43 C70 40 82 41 90 45" fill="none" stroke="#fff" strokeWidth="1.5" opacity="0.4" strokeLinecap="round" />
      {/* chin number */}
      <text x="42" y="76" textAnchor="middle" fontFamily="Barlow Condensed, Arial, sans-serif" fontWeight="800" fontSize="17" fill="#fff" opacity="0.95">
        {String(number)}
      </text>
    </svg>
  )
}
