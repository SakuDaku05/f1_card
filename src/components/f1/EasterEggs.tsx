import { useCallback, useEffect, useRef, useState } from 'react'
import RaceCar from './RaceCar'
import Tyre from './Tyre'

/**
 * Hidden stuff for people who poke around.
 *  - Konami code (↑ ↑ ↓ ↓ ← → ← → B A): "DRS enabled" — a car blasts across the screen.
 *  - Click the GP logo five times, quickly: a pit stop, with a (suspiciously quick) timer.
 *  - Open the dev console.
 */
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

export const LOGO_EVENT = 'f1gh:logo'

export default function EasterEggs() {
  const [drs, setDrs] = useState(false)
  const [pit, setPit] = useState<null | { time: number; done: boolean }>(null)
  const progress = useRef(0)
  const clicks = useRef<number[]>([])
  const busy = useRef(false)

  const fireDrs = useCallback(() => {
    if (busy.current) return
    busy.current = true
    setDrs(true)
    document.documentElement.classList.add('drs')
    setTimeout(() => {
      setDrs(false)
      document.documentElement.classList.remove('drs')
      busy.current = false
    }, 6500)
  }, [])

  const firePit = useCallback(() => {
    if (busy.current) return
    busy.current = true
    const target = 1.8 + Math.random() * 1.2
    const t0 = performance.now()
    setPit({ time: 0, done: false })
    const tick = setInterval(() => {
      const t = Math.min(target, (performance.now() - t0) / 1000)
      if (t >= target) {
        clearInterval(tick)
        setPit({ time: target, done: true })
        setTimeout(() => {
          setPit(null)
          busy.current = false
        }, 2600)
      } else setPit({ time: t, done: false })
    }, 40)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key
      if (key === KONAMI[progress.current]) {
        progress.current++
        if (progress.current === KONAMI.length) {
          progress.current = 0
          fireDrs()
        }
      } else progress.current = key === KONAMI[0] ? 1 : 0
    }
    const onLogo = () => {
      const now = Date.now()
      clicks.current = [...clicks.current.filter((t) => now - t < 3000), now]
      if (clicks.current.length >= 5) {
        clicks.current = []
        firePit()
      }
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener(LOGO_EVENT, onLogo)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener(LOGO_EVENT, onLogo)
    }
  }, [fireDrs, firePit])

  useEffect(() => {
    console.log(
      '%c GP %c Lights out and away we go. \n%cLooking under the hood? Try ↑ ↑ ↓ ↓ ← → ← → B A — or click the logo five times fast.',
      'background:#E10600;color:#fff;font-weight:800;padding:3px 6px;border-radius:3px',
      'color:#E10600;font-weight:700',
      'color:#888',
    )
  }, [])

  return (
    <>
      {drs && (
        <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-live="polite">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(45,211,111,0.18),transparent_65%)]" />
          <p className="display absolute left-1/2 top-[18%] -translate-x-1/2 text-center text-5xl text-[#2DD36F] drop-shadow-[0_0_24px_rgba(45,211,111,0.8)] sm:text-8xl">
            DRS enabled
          </p>
          <p className="display absolute left-1/2 top-[18%] mt-16 -translate-x-1/2 text-sm tracking-[0.4em] text-white [text-shadow:0_2px_14px_#000,0_0_4px_#000] sm:mt-28 sm:text-lg">
            Cheat code accepted · detection zone 1
          </p>
          <div className="car-cross absolute bottom-[22%]">
            <RaceCar color="#B26BFF" accent="#ffffff" number={0} width={520} />
          </div>
          <i className="streak" style={{ top: '70%', animationDuration: '0.7s' }} />
          <i className="streak" style={{ top: '76%', animationDuration: '0.9s', animationDelay: '0.2s' }} />
          <i className="streak" style={{ top: '82%', animationDuration: '0.8s', animationDelay: '0.1s' }} />
        </div>
      )}

      {pit && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm" role="status">
          <div className="text-center">
            <p className="eyebrow">Box, box</p>
            <p className="display mt-2 text-7xl tabular-nums sm:text-9xl">{pit.time.toFixed(2)}s</p>
            <div className="mt-6 flex justify-center gap-5">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={pit.done ? '' : 'spin-tyre'} style={{ animationDelay: `${i * 90}ms` }}>
                  <Tyre form={pit.done ? 'hot' : 'cold'} size={64} />
                </span>
              ))}
            </div>
            <p className="display mt-6 text-lg tracking-[0.3em] text-white/60">
              {pit.done ? 'Pit stop complete · fresh softs · go go go' : 'Changing tyres…'}
            </p>
          </div>
        </div>
      )}
    </>
  )
}
