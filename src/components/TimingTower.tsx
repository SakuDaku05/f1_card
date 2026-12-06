import Link from 'next/link'
import type { ConstructorStanding, Standing } from '@/lib/compare'
import Tyre from '@/components/f1/Tyre'

/** Broadcast-style timing tower: position, team colour bar, 3-letter code, gap to the car ahead. */
export function TimingTower({ standings, meLogin }: { standings: Standing[]; meLogin: string }) {
  return (
    <ol className="overflow-hidden rounded-2xl border border-white/10 bg-black/40">
      {standings.map((s) => {
        const d = s.driver
        const isMe = d.login.toLowerCase() === meLogin.toLowerCase()
        return (
          <li
            key={d.login}
            className={`group flex items-center gap-3 border-b border-white/5 px-3 py-2 last:border-b-0 sm:gap-4 sm:px-4 ${
              isMe ? 'bg-f1-red/15' : 'hover:bg-white/[0.04]'
            }`}
          >
            <span className={`display flex h-8 w-9 shrink-0 items-center justify-center rounded text-lg ${isMe ? 'bg-f1-red' : 'bg-white/10'}`}>
              {s.position}
            </span>
            <span className="h-8 w-1 shrink-0 rounded-full" style={{ background: d.team.color }} aria-hidden />
            <span className="display w-12 shrink-0 text-2xl tracking-wider">{d.code}</span>
            <Link href={`/driver/${d.login}`} className="min-w-0 flex-1 hover:underline">
              <span className="block truncate font-semibold">{d.name}</span>
              <span className="block truncate text-xs text-white/45">
                @{d.login} · {d.team.name}
              </span>
            </Link>
            <span className="hidden w-24 text-right text-xs uppercase tracking-wider text-white/45 md:block">{d.tier.short}</span>
            <span className="flex w-6 justify-center"><Tyre form={d.telemetry.form} size={20} /></span>
            <span className="display w-10 text-right text-2xl tabular-nums">{d.overall}</span>
            <span className="display w-14 text-right text-lg tabular-nums text-white/55">
              {s.position === 1 ? 'LEADER' : `+${s.interval}`}
            </span>
            {!isMe && (
              <Link
                href={`/vs/${meLogin}/${d.login}`}
                className="hidden rounded border border-white/15 px-2 py-1 text-xs font-bold uppercase tracking-wider text-white/60 transition hover:border-f1-red hover:text-white sm:block"
              >
                Race
              </Link>
            )}
            {isMe && <span className="hidden w-[52px] text-xs font-bold uppercase tracking-wider text-f1-red sm:block">You</span>}
          </li>
        )
      })}
    </ol>
  )
}

export function Constructors({ standings }: { standings: ConstructorStanding[] }) {
  const top = standings[0]?.points || 1
  return (
    <ol className="space-y-2">
      {standings.map((c, i) => (
        <li key={c.team.id} className="rounded-xl border border-white/10 bg-black/30 p-3">
          <div className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              <span className="display w-5 text-lg text-white/40">{i + 1}</span>
              <i className="h-5 w-1.5 rounded-full" style={{ background: c.team.color }} />
              <span className="display text-xl">{c.team.name}</span>
            </span>
            <span className="display text-xl tabular-nums">{c.points}</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="growx h-full rounded-full" style={{ width: `${(c.points / top) * 100}%`, background: c.team.color }} />
          </div>
          <p className="mt-1.5 truncate text-xs text-white/45">{c.drivers.slice(0, 2).map((d) => d.code).join(' · ')}{c.drivers.length > 2 ? ` +${c.drivers.length - 2}` : ''}</p>
        </li>
      ))}
    </ol>
  )
}
