import type { Driver } from '@/lib/types'

const FORM = {
  hot: { label: 'Hot form', arrow: '▲', color: '#B26BFF', text: 'Recent pace is well above your yearly average.' },
  steady: { label: 'Steady', arrow: '▶', color: '#F5C518', text: 'Pace is in line with the rest of the season.' },
  cold: { label: 'Cold form', arrow: '▼', color: '#FF5A4F', text: 'Recent pace has dropped off compared with earlier.' },
} as const

/** A "speed trace": weekly contributions drawn like an F1 telemetry channel, with DRS zones and pit stops. */
export default function Telemetry({ driver }: { driver: Driver }) {
  const { telemetry: t, team } = driver
  const W = 880
  const H = 180
  const pad = { l: 8, r: 8, t: 14, b: 22 }
  const n = Math.max(1, t.weeks.length)
  const max = Math.max(4, ...t.weeks.map((w) => w.total))
  const x = (i: number) => pad.l + (i / Math.max(1, n - 1)) * (W - pad.l - pad.r)
  const y = (v: number) => H - pad.b - (v / max) * (H - pad.t - pad.b)

  const line = t.weeks.map((w, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(w.total).toFixed(1)}`).join(' ')
  const area = `${line} L${x(n - 1).toFixed(1)},${H - pad.b} L${x(0).toFixed(1)},${H - pad.b} Z`
  const form = FORM[t.form]
  const streak = t.longestStreak
  // Three timing sectors across the year, coloured like a live timing screen.
  const third = Math.ceil(n / 3)
  const sectors = [0, 1, 2].map((k) => t.weeks.slice(k * third, (k + 1) * third).reduce((s, w) => s + w.total, 0))
  const bestSector = Math.max(...sectors)
  const avgSector = sectors.reduce((a, b) => a + b, 0) / 3
  const sectorColor = (v: number) => (v === bestSector && bestSector > 0 ? '#B26BFF' : v >= avgSector ? '#2DD36F' : '#FFD12E')
  const monthTicks = t.weeks
    .map((w, i) => ({ i, d: new Date(w.start + 'T00:00:00Z') }))
    .filter(({ d }, idx, arr) => idx === 0 || d.getUTCMonth() !== arr[idx - 1].d.getUTCMonth())
    // Drop a label that would be clipped by the right edge.
    .filter(({ i }) => x(i) < W - 28)

  return (
    <div>
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[560px] w-full" role="img" aria-label="Weekly contribution trace for the last year">
          <defs>
            <linearGradient id="trace-fill" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor={team.color} stopOpacity="0.55" />
              <stop offset="100%" stopColor={team.color} stopOpacity="0" />
            </linearGradient>
          </defs>

          {[0.25, 0.5, 0.75].map((f) => (
            <line key={f} x1={pad.l} x2={W - pad.r} y1={H - pad.b - f * (H - pad.t - pad.b)} y2={H - pad.b - f * (H - pad.t - pad.b)} stroke="rgba(255,255,255,0.07)" />
          ))}

          {t.pitStops.map((p, i) => (
            <rect key={i} x={x(p.from) - 3} width={x(p.to) - x(p.from) + 6} y={pad.t} height={H - pad.t - pad.b} fill="rgba(255,255,255,0.06)">
              <title>{`Pit stop · ${p.to - p.from + 1} quiet weeks`}</title>
            </rect>
          ))}

          {streak.days >= 7 && (
            <rect x={x(streak.startWeek) - 3} width={x(streak.endWeek) - x(streak.startWeek) + 6} y={pad.t} height={H - pad.t - pad.b} fill="rgba(45,211,111,0.14)">
              <title>{`DRS zone · ${streak.days}-day streak`}</title>
            </rect>
          )}

          <path d={area} fill="url(#trace-fill)" />
          <path d={line} fill="none" stroke={team.color} strokeWidth="2.5" strokeLinejoin="round" />

          {monthTicks.map(({ i, d }) => (
            <text key={i} x={x(i)} y={H - 6} fontSize="11" fill="rgba(255,255,255,0.4)" fontFamily="Barlow Condensed, sans-serif" fontWeight="700">
              {d.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase()}
            </text>
          ))}
        </svg>
      </div>

      <div className="mt-2 grid grid-cols-3 gap-1.5" aria-label="Timing sectors">
        {sectors.map((v, k) => (
          <div key={k} className="rounded-sm bg-black/40 px-3 py-1.5" style={{ borderTop: `3px solid ${sectorColor(v)}` }}>
            <span className="display text-sm tracking-[0.25em] text-white/50">S{k + 1}</span>
            <span className="display ml-3 text-lg tabular-nums" style={{ color: sectorColor(v) }}>{v.toLocaleString()}</span>
          </div>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/55">
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[#2DD36F]/50" /> DRS zone: longest streak</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-white/20" /> Pit stop: 3+ quiet weeks</span>
        <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[#B26BFF]" /> Purple: best sector · green: above average · yellow: below</span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Form" value={`${form.arrow} ${form.label}`} color={form.color} hint={form.text} />
        <Stat label="Fastest lap" value={`${t.bestDay.count}`} hint={t.bestDay.count ? `contributions on ${t.bestDay.date}` : 'no activity yet'} />
        <Stat label="DRS streak" value={`${streak.days} days`} hint="longest unbroken run" />
        <Stat label="Active weeks" value={`${t.activeWeeks} / ${t.weeks.length}`} hint="weeks with any activity" />
      </dl>
    </div>
  )
}

function Stat({ label, value, hint, color }: { label: string; value: string; hint: string; color?: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/30 p-3">
      <dt className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/40">{label}</dt>
      <dd className="display mt-1 text-2xl tabular-nums" style={{ color }}>{value}</dd>
      <p className="mt-0.5 text-xs text-white/45">{hint}</p>
    </div>
  )
}
