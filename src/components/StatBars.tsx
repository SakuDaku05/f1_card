import type { Driver } from '@/lib/types'
import { WEIGHTS } from '@/lib/scoring'

function ratingColor(r: number): string {
  if (r >= 90) return '#B26BFF' // purple sector
  if (r >= 75) return '#2DD36F' // green
  if (r >= 60) return '#F5C518' // yellow
  return '#8B93A1'
}

/** Per-stat breakdown: the rating *and* the real number behind it, so scores feel earned. */
export default function StatBars({ driver }: { driver: Driver }) {
  const best = Math.max(...driver.details.map((d) => d.rating))
  const bestKey = driver.details.find((d) => d.rating === best)?.key
  return (
    <ul className="divide-y divide-white/5">
      {driver.details.map((d, i) => (
        <li key={d.key} className="py-4 first:pt-0 last:pb-0">
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-3">
              <span className="display w-12 text-lg text-white/50">{d.short}</span>
              <span className="display text-xl">{d.label}</span>
              <span className="hidden text-xs text-white/35 sm:inline">{Math.round(WEIGHTS[d.key] * 100)}% of overall</span>
              {d.key === bestKey && (
                <span className="rounded bg-[#B26BFF] px-1.5 py-0.5 font-display text-xs font-bold uppercase tracking-widest text-black" title="Your strongest stat">
                  Fastest sector
                </span>
              )}
            </div>
            <span className="display text-3xl tabular-nums" style={{ color: ratingColor(d.rating) }}>
              {d.rating}
            </span>
          </div>
          <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="growx h-full rounded-full"
              style={{
                width: `${d.rating}%`,
                background: `linear-gradient(90deg, ${driver.team.color}, ${ratingColor(d.rating)})`,
                animationDelay: `${i * 70}ms`,
              }}
            />
          </div>
          <div className="mt-2 flex flex-col gap-0.5 text-sm sm:flex-row sm:items-baseline sm:justify-between">
            <span className="font-semibold text-white/90">{d.headline}</span>
            <span className="text-white/50">{d.sub}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
