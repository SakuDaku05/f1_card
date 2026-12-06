import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * The five-light start gantry. Lights come on one by one, hold, then go out — "lights out and away we go".
 * Click to replay. Respects prefers-reduced-motion (shows the lights out immediately).
 */
export default function StartLights({ onGo }: { onGo?: () => void }) {
  const [lit, setLit] = useState(0)
  const [gone, setGone] = useState(false)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])

  const run = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setGone(false)
    setLit(0)
    for (let i = 1; i <= 5; i++) timers.current.push(setTimeout(() => setLit(i), 450 * i))
    timers.current.push(
      setTimeout(() => {
        setLit(0)
        setGone(true)
        onGo?.()
      }, 450 * 5 + 900 + Math.random() * 900), // the real hold is randomised
    )
  }, [onGo])

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setGone(true)
      return
    }
    run()
    const t = timers.current
    return () => t.forEach(clearTimeout)
  }, [run])

  return (
    <button
      type="button"
      onClick={run}
      className="group inline-flex flex-col items-start gap-1.5 text-left"
      aria-label="Replay the race start"
      title="Replay the start"
    >
      <span className="flex gap-1.5 rounded-xl border border-white/10 bg-black/70 p-2 shadow-[0_0_30px_rgba(0,0,0,0.6)]">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="flex flex-col gap-1.5 rounded-md bg-[#15151c] p-1.5 short:gap-1 short:p-1">
            {[0, 1].map((r) => (
              <i
                key={r}
                className="block h-4 w-4 rounded-full transition-all duration-100 sm:h-5 sm:w-5 short:h-3.5 short:w-3.5 short:sm:h-3.5 short:sm:w-3.5"
                style={{
                  background: lit >= n ? '#ff1a0f' : '#2a1412',
                  boxShadow: lit >= n ? '0 0 14px 3px rgba(255,26,15,0.75), inset 0 0 4px #ff9c96' : 'inset 0 1px 2px #000',
                }}
              />
            ))}
          </span>
        ))}
      </span>
      <span className="display text-xs tracking-[0.3em] text-white/40 transition group-hover:text-white/70">
        {gone ? 'Lights out · and away we go' : lit ? `${lit} / 5` : 'Get ready'}
      </span>
    </button>
  )
}
