import type { Driver } from '@/lib/types'
import { hashString } from '@/lib/teams'

const QUOTES = {
  rookie: [
    'Welcome to the paddock. Learn the car, enjoy the ride — the pace will come.',
    'Copy, no pressure. Just bring it home and we’ll build from here.',
  ],
  hot: [
    'Purple sector, purple sector. Gap is growing — keep pushing.',
    'That’s a fastest lap. The tyres are in the window, go and get it.',
    'We’re P1 on the road. Don’t lift now.',
  ],
  steady: [
    'Copy. Tyres are holding. Keep it clean and stay out.',
    'Plan A is working. Same pace, same lines, we’re fine.',
    'Gap is stable. Nothing to do but execute.',
  ],
  cold: [
    'We’re seeing some degradation. Box, box — fresh tyres, fresh start.',
    'Pace has dropped. Let’s reset and come back with something new.',
    'Copy. We’ll look at the data. The season’s long — stay in the fight.',
  ],
} as const

/** Hand-written radio calls for a few special accounts (case-insensitive). */
const SPECIAL: Record<string, string> = {
  octocat: 'Safety car, safety car. The Octocat is leading the field — everybody hold position and enjoy the view.',
  ghost: 'We’ve lost radio contact with this driver. Last seen leaving the pits… some time ago.',
  torvalds: 'Leave me alone, I know what I’m doing.',
  github: 'Race control to all cars: track is clear, it’s a green flag. Keep it tidy out there.',
  defunkt: 'Founder of the paddock. Pole position is yours, we just built the track around it.',
  mojombo: 'Tom on the radio: everything here started with a commit. Box when ready.',
  sakudaku05: 'Team principal speaking: this is the person who built the paddock. Box, box — and say thanks.',
}

/** A little "team radio" message — flavour text picked from your form, stable per driver. */
export default function TeamRadio({ driver }: { driver: Driver }) {
  const pool = driver.tier.id === 'rookie' ? QUOTES.rookie : QUOTES[driver.telemetry.form]
  const special = SPECIAL[driver.login.toLowerCase()]
  const quote = special ?? pool[hashString(driver.login) % pool.length]
  const bars = Array.from({ length: 28 }, (_, i) => 6 + ((hashString(driver.login + i) % 100) / 100) * 18)

  return (
    <figure className="panel flex items-start gap-4 p-4" style={{ borderLeft: `4px solid ${driver.team.color}` }}>
      <div className="flex shrink-0 flex-col items-center gap-1">
        <span className="display flex h-11 w-11 items-center justify-center rounded-full bg-f1-red text-lg">{driver.code[0]}</span>
        <span className="flex h-6 items-end gap-[2px]" aria-hidden>
          {bars.slice(0, 7).map((h, i) => (
            <i key={i} className="wave block w-[2px] rounded bg-f1-red/80" style={{ height: h, animationDelay: `${i * 90}ms` }} />
          ))}
        </span>
      </div>
      <div className="min-w-0">
        <figcaption className="display text-xs tracking-[0.3em] text-f1-red">{special ? 'Special radio call' : 'Team radio'} · race engineer to {driver.code}</figcaption>
        <blockquote className="mt-1 text-base italic text-white/85">“{quote}”</blockquote>
      </div>
    </figure>
  )
}
