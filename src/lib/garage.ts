import { useCallback, useEffect, useState } from 'react'
import type { Driver } from './types'

/**
 * The Garage: a tiny localStorage collection of drivers you've looked up, plus "who am I".
 * No accounts, no backend — but it makes the site feel personal and powers one-click
 * "challenge me" / "my grid" shortcuts.
 */

export interface GarageEntry {
  login: string
  name: string
  overall: number
  tier: string
  teamColor: string
  teamName: string
  at: number
}

interface GarageState {
  me: string | null
  seen: GarageEntry[]
}

const KEY = 'f1gh:garage:v1'
const MAX = 24

function read(): GarageState {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      return { me: typeof parsed.me === 'string' ? parsed.me : null, seen: Array.isArray(parsed.seen) ? parsed.seen : [] }
    }
  } catch {
    /* storage unavailable or corrupt: start fresh */
  }
  return { me: null, seen: [] }
}

function write(state: GarageState) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* private mode etc. */
  }
}

export function useGarage() {
  const [state, setState] = useState<GarageState>({ me: null, seen: [] })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    setState(read())
    setReady(true)
    const onStorage = (e: StorageEvent) => e.key === KEY && setState(read())
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const update = useCallback((fn: (s: GarageState) => GarageState) => {
    const next = fn(read())
    write(next)
    setState(next)
  }, [])

  const record = useCallback(
    (d: Driver) =>
      update((s) => ({
        ...s,
        seen: [
          { login: d.login, name: d.name, overall: d.overall, tier: d.tier.short, teamColor: d.team.color, teamName: d.team.name, at: Date.now() },
          ...s.seen.filter((e) => e.login.toLowerCase() !== d.login.toLowerCase()),
        ].slice(0, MAX),
      })),
    [update],
  )

  const setMe = useCallback((login: string | null) => update((s) => ({ ...s, me: login })), [update])
  const forget = useCallback((login: string) => update((s) => ({ ...s, seen: s.seen.filter((e) => e.login !== login) })), [update])

  return { ready, me: state.me, seen: state.seen, record, setMe, forget }
}
