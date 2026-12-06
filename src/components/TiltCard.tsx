import { useEffect, useRef, useState } from 'react'
import type { Driver } from '@/lib/types'
import DriverCardArt, { CARD_H, CARD_W } from './DriverCardArt'

interface TiltCardProps {
  driver: Driver
  /** Visual size multiplier. The art is laid out at 360×520 and scaled with CSS. */
  scale?: number
  className?: string
  /** Disable the pointer tilt (e.g. for dimmed cards). */
  still?: boolean
}

/**
 * Wraps the shared card art in a 3D tilt + holographic glare. The glare layer sits *outside*
 * the art so the downloadable PNG stays clean.
 */
export default function TiltCard({ driver, scale: wanted = 1, className = '', still = false }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [t, setT] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, on: false })
  const [scale, setScale] = useState(wanted)

  // Never let the card be wider than the screen (32px of page padding).
  useEffect(() => {
    // innerWidth can be inflated by this very card overflowing before it shrinks, so also cap by the device width.
    const fit = () => {
      const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || Infinity, window.screen?.width || Infinity)
      setScale(Math.min(wanted, (vw - 32) / CARD_W))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [wanted])

  const onMove = (e: React.PointerEvent) => {
    if (still || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    setT({ rx: (0.5 - y) * 22, ry: (x - 0.5) * 22, gx: x * 100, gy: y * 100, on: true })
  }
  const reset = () => setT({ rx: 0, ry: 0, gx: 50, gy: 50, on: false })

  const w = CARD_W * scale
  const h = CARD_H * scale

  return (
    <div className={`tilt ${className}`} style={{ width: w, height: h }}>
      <div
        ref={ref}
        className="tilt-inner relative"
        onPointerMove={onMove}
        onPointerLeave={reset}
        onPointerCancel={reset}
        style={{
          width: w,
          height: h,
          transform: `rotateX(${t.rx}deg) rotateY(${t.ry}deg) ${t.on ? 'scale3d(1.03,1.03,1.03)' : ''}`,
          filter: t.on ? `drop-shadow(0 24px 40px ${driver.team.color}66)` : `drop-shadow(0 12px 30px ${driver.team.color}33)`,
        }}
      >
        <div style={{ width: CARD_W, height: CARD_H, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          <DriverCardArt driver={driver} />
        </div>
        <div
          className="tilt-glare"
          style={{
            borderRadius: 28 * scale,
            opacity: t.on ? 0.75 : 0,
            background: `radial-gradient(circle at ${t.gx}% ${t.gy}%, rgba(255,255,255,0.85), rgba(255,255,255,0) 55%)`,
          }}
        />
      </div>
    </div>
  )
}
