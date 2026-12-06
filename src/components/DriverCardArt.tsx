/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react'
import type { Driver } from '@/lib/types'
import { STAT_META } from '@/lib/scoring'
import { STAT_KEYS } from '@/lib/types'

/**
 * The card artwork. Written with the CSS subset that both browsers and Satori (next/og) understand
 * — flexbox only, no grid, no clip-path, no blend modes — so the card on the page and the PNG
 * you download or embed are pixel-identical.
 */

export const CARD_W = 360
export const CARD_H = 520

const flex = (extra: CSSProperties = {}): CSSProperties => ({ display: 'flex', ...extra })

export default function DriverCardArt({ driver }: { driver: Driver }) {
  const { tier, team } = driver
  const luminous = tier.id === 'legend' || tier.id === 'champion'

  return (
    <div
      style={flex({
        position: 'relative',
        width: CARD_W,
        height: CARD_H,
        borderRadius: 28,
        overflow: 'hidden',
        fontFamily: 'Barlow Condensed',
        color: '#fff',
        background: `linear-gradient(160deg, ${tier.color2} 0%, #101018 48%, #05050a 100%)`,
        border: `3px solid ${tier.color}`,
      })}
    >
      {/* team livery sweep: one gradient, so renderers can't mis-clip rotated shapes */}
      <div
        style={flex({
          position: 'absolute',
          top: 0,
          left: 0,
          width: CARD_W,
          height: CARD_H,
          background: `linear-gradient(212deg, ${team.color} 0%, ${team.color} 17%, ${tier.color} 17%, ${tier.color} 20%, #ffffff 20%, #ffffff 21.2%, rgba(0,0,0,0) 21.2%)`,
          opacity: 0.92,
        })}
      />

      {/* number watermark */}
      <div
        style={flex({
          position: 'absolute',
          right: 8,
          top: 150,
          fontSize: 190,
          fontWeight: 800,
          color: 'rgba(255,255,255,0.07)',
          lineHeight: 1,
        })}
      >
        {String(driver.number)}
      </div>

      {/* sheen */}
      <div
        style={flex({
          position: 'absolute',
          inset: 0,
          background: luminous
            ? 'linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.14) 48%, rgba(255,255,255,0) 62%)'
            : 'linear-gradient(115deg, rgba(255,255,255,0) 40%, rgba(255,255,255,0.07) 50%, rgba(255,255,255,0) 60%)',
        })}
      />

      {/* inner hairline */}
      <div
        style={flex({
          position: 'absolute',
          top: 6,
          left: 6,
          right: 6,
          bottom: 6,
          borderRadius: 22,
          border: '1px solid rgba(255,255,255,0.25)',
        })}
      />

      {/* overall + tier */}
      <div style={flex({ position: 'absolute', top: 26, left: 24, flexDirection: 'column', alignItems: 'flex-start' })}>
        <div style={flex({ fontSize: 76, fontWeight: 800, lineHeight: 0.9, letterSpacing: -2, color: '#fff' })}>
          {String(driver.overall)}
        </div>
        <div style={flex({ fontSize: 18, fontWeight: 700, letterSpacing: 2, color: tier.color, marginTop: 6, textTransform: 'uppercase' })}>
          {tier.short}
        </div>
        <div style={flex({ width: 38, height: 4, background: team.color, marginTop: 10 })} />
        <div style={flex({ fontSize: 26, fontWeight: 800, letterSpacing: 3, marginTop: 8 })}>{driver.code}</div>
      </div>

      {/* portrait */}
      <div
        style={flex({
          position: 'absolute',
          top: 74,
          left: 112,
          width: 196,
          height: 196,
          borderRadius: 9999,
          border: `5px solid ${team.color}`,
          background: '#0b0b10',
          overflow: 'hidden',
        })}
      >
        <img src={driver.avatarUrl} alt="" width={186} height={186} style={{ width: 186, height: 186, objectFit: 'cover' }} />
      </div>

      {/* name */}
      <div style={flex({ position: 'absolute', left: 0, right: 0, top: 288, justifyContent: 'center', padding: '0 20px' })}>
        <div
          style={flex({
            fontSize: driver.name.length > 16 ? 28 : 36,
            fontWeight: 800,
            letterSpacing: 1.5,
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          })}
        >
          {driver.name.length > 22 ? driver.name.slice(0, 21) + '…' : driver.name}
        </div>
      </div>
      <div style={flex({ position: 'absolute', left: 0, right: 0, top: 330, justifyContent: 'center' })}>
        <div style={flex({ fontSize: 14, fontWeight: 500, letterSpacing: 2.5, color: 'rgba(255,255,255,0.65)', textTransform: 'uppercase' })}>
          {`Plays like ${driver.persona.name}`}
        </div>
      </div>

      {/* divider */}
      <div style={flex({ position: 'absolute', left: 28, right: 28, top: 356, height: 1, background: 'rgba(255,255,255,0.35)' })} />

      {/* stats */}
      <div
        style={flex({
          position: 'absolute',
          left: 28,
          right: 28,
          top: 368,
          flexWrap: 'wrap',
        })}
      >
        {STAT_KEYS.map((k) => (
          <div
            key={k}
            style={flex({
              width: '33.33%',
              alignItems: 'baseline',
              justifyContent: 'center',
              marginBottom: 8,
            })}
          >
            <div style={flex({ fontSize: 34, fontWeight: 800, lineHeight: 1, color: '#fff' })}>{String(driver.stats[k])}</div>
            <div style={flex({ fontSize: 15, fontWeight: 700, letterSpacing: 1.5, marginLeft: 6, color: 'rgba(255,255,255,0.6)' })}>
              {STAT_META[k].short}
            </div>
          </div>
        ))}
      </div>

      {/* footer */}
      <div style={flex({ position: 'absolute', left: 28, right: 28, top: 454, height: 1, background: 'rgba(255,255,255,0.35)' })} />
      <div style={flex({ position: 'absolute', left: 28, right: 28, top: 464, alignItems: 'center', justifyContent: 'space-between' })}>
        <div style={flex({ alignItems: 'center' })}>
          <div style={flex({ width: 10, height: 10, borderRadius: 9999, background: team.color, marginRight: 8 })} />
          <div style={flex({ fontSize: 17, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase' })}>{team.name}</div>
        </div>
        <div style={flex({ fontSize: 17, fontWeight: 700, letterSpacing: 2, color: 'rgba(255,255,255,0.8)' })}>
          {`#${driver.number}  ·  S${driver.season}`}
        </div>
      </div>
    </div>
  )
}
