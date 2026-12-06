/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from 'react'
import type { Driver } from './types'
import { STAT_KEYS } from './types'
import { STAT_META } from './scoring'
import DriverCardArt from '@/components/DriverCardArt'
import LogoMark from '@/components/f1/Logo'
import RaceCar from '@/components/f1/RaceCar'
import type { HeadToHead } from './compare'

/* Shared helpers for the next/og (Satori) image routes. */

type FontSpec = { name: string; data: ArrayBuffer; weight: 400 | 500 | 600 | 700 | 800; style: 'normal' }

const FONT_FILES: { name: string; file: string; weight: FontSpec['weight'] }[] = [
  { name: 'Barlow Condensed', file: 'BarlowCondensed-Medium.ttf', weight: 500 },
  { name: 'Barlow Condensed', file: 'BarlowCondensed-Bold.ttf', weight: 700 },
  { name: 'Barlow Condensed', file: 'BarlowCondensed-ExtraBold.ttf', weight: 800 },
  { name: 'Barlow', file: 'Barlow-Regular.ttf', weight: 400 },
  { name: 'Barlow', file: 'Barlow-SemiBold.ttf', weight: 600 },
]

let fontPromise: Promise<FontSpec[]> | null = null

export function loadFonts(origin: string): Promise<FontSpec[]> {
  fontPromise ??= Promise.all(
    FONT_FILES.map(async (f) => ({
      name: f.name,
      weight: f.weight,
      style: 'normal' as const,
      data: await fetch(`${origin}/fonts/${f.file}`).then((r) => {
        if (!r.ok) throw new Error(`font ${f.file} ${r.status}`)
        return r.arrayBuffer()
      }),
    })),
  ).catch((e) => {
    fontPromise = null // retry next request
    throw e
  })
  return fontPromise
}

export const CACHE_HEADERS = {
  'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
}

const flex = (extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', ...extra })

function Backdrop({ color, children }: { color: string; children: ReactNode }) {
  return (
    <div
      style={flex({
        width: '100%',
        height: '100%',
        position: 'relative',
        fontFamily: 'Barlow Condensed',
        color: '#fff',
        background: '#08080c',
      })}
    >
      <div
        style={flex({
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(circle at 20% 50%, ${color}55 0%, rgba(8,8,12,0) 55%)`,
        })}
      />
      {/* chequered strip */}
      <div style={flex({ position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'column', opacity: 0.9 })}>
        {[0, 1].map((row) => (
          <div key={row} style={flex({})}>
            {Array.from({ length: 80 }, (_, i) => (
              <div key={i} style={flex({ width: 15, height: 8, background: (i + row) % 2 ? '#111' : '#fff' })} />
            ))}
          </div>
        ))}
      </div>
      <div style={flex({ position: 'absolute', bottom: 0, left: 0, right: 0, height: 10, background: '#E10600' })} />
      {children}
    </div>
  )
}

export function DriverBanner({ driver }: { driver: Driver }) {
  const { team, tier } = driver
  return (
    <Backdrop color={team.color}>
      <div style={flex({ position: 'absolute', left: 90, top: 55 })}>
        <DriverCardArt driver={driver} />
      </div>

      <div style={flex({ position: 'absolute', left: 520, top: 58, right: 60, bottom: 40, flexDirection: 'column' })}>
        <div style={flex({ alignItems: 'center' })}>
          <LogoMark height={34} />
          <div style={flex({ fontSize: 22, fontWeight: 700, letterSpacing: 6, color: '#E10600', textTransform: 'uppercase', marginLeft: 16 })}>
            {`GitHub Grand Prix · Season ${driver.season}`}
          </div>
        </div>
        <div style={flex({ fontSize: 76, fontWeight: 800, lineHeight: 1, marginTop: 10, textTransform: 'uppercase', letterSpacing: 1 })}>
          {driver.name.length > 20 ? driver.name.slice(0, 19) + '…' : driver.name}
        </div>
        <div style={flex({ alignItems: 'center', marginTop: 14 })}>
          <div style={flex({ fontSize: 30, fontWeight: 800, padding: '2px 16px', background: tier.color, color: '#0b0b10', textTransform: 'uppercase', letterSpacing: 2 })}>
            {tier.name}
          </div>
          <div style={flex({ fontSize: 30, fontWeight: 700, marginLeft: 18, color: team.color, textTransform: 'uppercase', letterSpacing: 2 })}>
            {team.name}
          </div>
        </div>

        <div style={flex({ flexDirection: 'column', marginTop: 34 })}>
          {STAT_KEYS.map((k) => (
            <div key={k} style={flex({ alignItems: 'center', marginBottom: 12 })}>
              <div style={flex({ width: 70, fontSize: 24, fontWeight: 700, letterSpacing: 2, color: 'rgba(255,255,255,0.7)' })}>
                {STAT_META[k].short}
              </div>
              <div style={flex({ width: 380, height: 14, background: 'rgba(255,255,255,0.12)', borderRadius: 7 })}>
                <div style={flex({ width: `${driver.stats[k]}%`, height: 14, borderRadius: 7, background: `linear-gradient(90deg, ${team.color}, #fff)` })} />
              </div>
              <div style={flex({ width: 60, marginLeft: 14, fontSize: 28, fontWeight: 800 })}>{String(driver.stats[k])}</div>
            </div>
          ))}
        </div>

        <div style={flex({ position: 'absolute', right: 20, bottom: 12 })}>
          <RaceCar color={team.color} accent={tier.color} width={250} />
        </div>
        <div style={flex({ marginTop: 'auto', fontSize: 22, fontWeight: 500, letterSpacing: 3, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase' })}>
          {`Plays like ${driver.persona.name}  ·  #${driver.number}`}
        </div>
      </div>
    </Backdrop>
  )
}

export function VsBanner({ a, b, result }: { a: Driver; b: Driver; result: HeadToHead }) {
  const winnerSide = result.winner
  return (
    <Backdrop color="#E10600">
      <div style={flex({ position: 'absolute', left: 60, top: 80, opacity: winnerSide === 'b' ? 0.55 : 1 })}>
        <DriverCardArt driver={a} />
      </div>
      <div style={flex({ position: 'absolute', right: 60, top: 80, opacity: winnerSide === 'a' ? 0.55 : 1 })}>
        <DriverCardArt driver={b} />
      </div>

      <div style={flex({ position: 'absolute', left: 0, right: 0, top: 36, justifyContent: 'center', fontSize: 28, fontWeight: 700, letterSpacing: 8, color: '#E10600', textTransform: 'uppercase' })}>
        Head to head
      </div>

      <div style={flex({ position: 'absolute', left: 420, right: 420, top: 110, bottom: 60, flexDirection: 'column', alignItems: 'center', justifyContent: 'center' })}>
        <div style={flex({ fontSize: 120, fontWeight: 800, lineHeight: 1 })}>{`${result.aWins}–${result.bWins}`}</div>
        <div style={flex({ fontSize: 20, fontWeight: 700, letterSpacing: 3, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', marginTop: 4 })}>
          stat duels won
        </div>
        <div style={flex({ fontSize: 32, fontWeight: 800, marginTop: 28, textTransform: 'uppercase', textAlign: 'center', letterSpacing: 1 })}>
          {result.winner === 'draw' ? 'Dead heat' : `${(result.winner === 'a' ? a : b).code} wins`}
        </div>
        <div style={flex({ fontSize: 22, fontWeight: 500, marginTop: 6, color: 'rgba(255,255,255,0.7)' })}>
          {`${a.overall} vs ${b.overall} overall`}
        </div>
      </div>
    </Backdrop>
  )
}

export function ErrorBanner({ message }: { message: string }) {
  return (
    <Backdrop color="#E10600">
      <div style={flex({ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' })}>
        <div style={flex({ fontSize: 96, fontWeight: 800, textTransform: 'uppercase' })}>Red flag</div>
        <div style={flex({ fontSize: 34, fontWeight: 500, color: 'rgba(255,255,255,0.7)', marginTop: 8 })}>{message}</div>
      </div>
    </Backdrop>
  )
}

/** Generic site card, used when a page has no image of its own (home, rulebook, ...). */
export function BrandBanner() {
  return (
    <Backdrop color="#E10600">
      <div style={flex({ width: '100%', height: '100%', flexDirection: 'column', justifyContent: 'center', padding: '0 80px' })}>
        <div style={flex({ alignItems: 'center' })}>
          <LogoMark height={64} />
          <div style={flex({ flexDirection: 'column', marginLeft: 22 })}>
            <div style={flex({ fontSize: 24, fontWeight: 700, letterSpacing: 12, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase' })}>GitHub</div>
            <div style={flex({ fontSize: 52, fontWeight: 800, textTransform: 'uppercase', lineHeight: 1 })}>
              Grand<span style={{ color: '#E10600', marginLeft: 12 }}>Prix</span>
            </div>
          </div>
        </div>
        <div style={flex({ flexDirection: 'column', marginTop: 44, fontSize: 112, fontWeight: 800, textTransform: 'uppercase', lineHeight: 0.92 })}>
          <div style={flex({})}>Your GitHub,</div>
          <div style={flex({})}>graded like a</div>
          <div style={flex({ color: '#E10600' })}>Grand Prix.</div>
        </div>
        <div style={flex({ marginTop: 30, fontSize: 32, fontWeight: 500, letterSpacing: 4, textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' })}>
          Get your F1 driver card · stats · tier · team
        </div>
      </div>
      <div style={flex({ position: 'absolute', right: 24, bottom: 70 })}>
        <RaceCar color="#E10600" accent="#ffffff" width={370} />
      </div>
    </Backdrop>
  )
}
