import { useEffect, useRef } from 'react'
import type { Driver } from '@/lib/types'

/** GitHub's own dark-theme greens, so this reads as "GitHub" at a glance. */
const LEVELS = ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']

const CELL = 15
const GAP = 4
const LEFT = 36
const TOP = 22

/**
 * The familiar GitHub contribution graph, reframed as a season: every square is a lap.
 * The single best day gets a purple "fastest lap" outline.
 */
export default function ContributionGrid({ driver }: { driver: Driver }) {
  const { days, startDate, bestDay } = driver.telemetry
  const scroller = useRef<HTMLDivElement>(null)
  // On narrow screens the graph scrolls sideways: open it on the most recent weeks.
  useEffect(() => {
    const el = scroller.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [days.length])
  if (!days.length || !startDate) return null

  const start = new Date(startDate + 'T00:00:00Z')
  const offset = start.getUTCDay() // Sunday-first like GitHub
  const cols = Math.ceil((offset + days.length) / 7)
  const max = Math.max(1, ...days)
  const total = days.reduce((a, b) => a + b, 0)
  const level = (n: number) => (n === 0 ? 0 : Math.min(4, Math.ceil((n / max) * 4)))

  const W = LEFT + cols * (CELL + GAP)
  const H = TOP + 7 * (CELL + GAP)

  const months: { col: number; label: string }[] = []
  days.forEach((_, i) => {
    const d = new Date(start.getTime() + i * 86_400_000)
    const col = Math.floor((offset + i) / 7)
    if (d.getUTCDate() <= 7 && d.getUTCDay() === 0 && (months.length === 0 || months[months.length - 1].col !== col)) {
      months.push({ col, label: d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }) })
    }
  })

  return (
    <div>
      <div ref={scroller} className="overflow-x-auto pb-1">
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${total.toLocaleString()} contributions in the last year`}>
          {months.map((m) => (
            <text key={m.col} x={LEFT + m.col * (CELL + GAP)} y={13} fontSize="11" fill="#8b949e" fontFamily="Barlow, sans-serif">
              {m.label}
            </text>
          ))}
          {[1, 3, 5].map((r) => (
            <text key={r} x={0} y={TOP + r * (CELL + GAP) + 12} fontSize="11" fill="#8b949e" fontFamily="Barlow, sans-serif">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][r]}
            </text>
          ))}
          {days.map((n, i) => {
            const slot = offset + i
            const col = Math.floor(slot / 7)
            const row = slot % 7
            const date = new Date(start.getTime() + i * 86_400_000)
            const isBest = n > 0 && date.toISOString().slice(0, 10) === bestDay.date
            return (
              <rect
                key={i}
                x={LEFT + col * (CELL + GAP)}
                y={TOP + row * (CELL + GAP)}
                width={CELL}
                height={CELL}
                rx={3.5}
                fill={LEVELS[level(n)]}
                stroke={isBest ? '#B26BFF' : 'rgba(255,255,255,0.04)'}
                strokeWidth={isBest ? 2 : 1}
              >
                <title>
                  {`${n} contribution${n === 1 ? '' : 's'} on ${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}${isBest ? ' · fastest lap' : ''}`}
                </title>
              </rect>
            )
          })}
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-white/50">
        <span>
          <strong className="text-white/80">{total.toLocaleString()}</strong> laps in the last year
          {driver.approximate ? ' (estimated)' : ''} · <span className="text-[#B26BFF]">purple outline = fastest lap</span>
        </span>
        <span className="flex items-center gap-1.5">
          Cooler
          {LEVELS.map((c) => (
            <i key={c} className="block h-[13px] w-[13px] rounded-[3px]" style={{ background: c, border: '1px solid rgba(255,255,255,0.06)' }} />
          ))}
          Hotter
        </span>
      </div>
    </div>
  )
}
