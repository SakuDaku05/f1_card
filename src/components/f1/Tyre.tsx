import type { Telemetry } from '@/lib/types'

/** Tyre compounds double as the "form" indicator: Soft = hot, Medium = steady, Hard = cold. */
export const COMPOUNDS = {
  hot: { letter: 'S', name: 'Softs', color: '#FF3B30', blurb: 'Hot form: pushing hard, fastest pace' },
  steady: { letter: 'M', name: 'Mediums', color: '#FFD12E', blurb: 'Steady form: balanced, consistent' },
  cold: { letter: 'H', name: 'Hards', color: '#F2F2F5', blurb: 'Cold form: pace has dropped off' },
} as const

export default function Tyre({ form, size = 22 }: { form: Telemetry['form']; size?: number }) {
  const c = COMPOUNDS[form]
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label={c.blurb}>
      <title>{c.blurb}</title>
      <circle cx="16" cy="16" r="15" fill="#0b0b0f" />
      <circle cx="16" cy="16" r="11.5" fill="none" stroke={c.color} strokeWidth="3.4" />
      <circle cx="16" cy="16" r="8" fill="#14141a" />
      <text x="16" y="20.2" textAnchor="middle" fontFamily="Barlow Condensed, Arial, sans-serif" fontWeight="800" fontSize="11" fill={c.color}>
        {c.letter}
      </text>
    </svg>
  )
}
