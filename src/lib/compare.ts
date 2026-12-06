import type { Driver, StatKey, Team } from './types'
import { STAT_KEYS } from './types'
import { STAT_META } from './scoring'

export interface StatDuel {
  key: StatKey
  label: string
  short: string
  a: number
  b: number
  winner: 'a' | 'b' | 'draw'
}

export interface HeadToHead {
  duels: StatDuel[]
  aWins: number
  bWins: number
  draws: number
  winner: 'a' | 'b' | 'draw'
  gap: number
  verdict: string
}

export function headToHead(a: Driver, b: Driver): HeadToHead {
  const duels: StatDuel[] = STAT_KEYS.map((key) => ({
    key,
    label: STAT_META[key].label,
    short: STAT_META[key].short,
    a: a.stats[key],
    b: b.stats[key],
    winner: a.stats[key] === b.stats[key] ? 'draw' : a.stats[key] > b.stats[key] ? 'a' : 'b',
  }))
  const aWins = duels.filter((d) => d.winner === 'a').length
  const bWins = duels.filter((d) => d.winner === 'b').length
  const draws = duels.length - aWins - bWins
  const gap = Math.abs(a.overall - b.overall)

  let winner: HeadToHead['winner'] = 'draw'
  if (a.overall !== b.overall) winner = a.overall > b.overall ? 'a' : 'b'
  else if (aWins !== bWins) winner = aWins > bWins ? 'a' : 'b'

  const w = winner === 'a' ? a : b
  const l = winner === 'a' ? b : a
  let verdict: string
  if (winner === 'draw') verdict = 'Photo finish. The stewards can’t separate them.'
  else if (gap <= 1) verdict = `${w.name} takes it by a nose — a gap of just ${gap}.`
  else if (gap <= 4) verdict = `${w.name} edges ${l.name}, but it’s DRS-range.`
  else if (gap <= 10) verdict = `${w.name} controls the race and takes the win by ${gap}.`
  else verdict = `${w.name} laps ${l.name}. It was never close.`

  return { duels, aWins, bWins, draws, winner, gap, verdict }
}

export interface Standing {
  position: number
  driver: Driver
  /** Gap in overall rating to the car directly ahead (0 for P1). */
  interval: number
  /** Gap to the leader. */
  gapToLeader: number
}

export function buildStandings(drivers: Driver[]): Standing[] {
  const sorted = [...drivers].sort((x, y) => y.overall - x.overall || y.followers - x.followers)
  return sorted.map((driver, i) => ({
    position: i + 1,
    driver,
    interval: i === 0 ? 0 : sorted[i - 1].overall - driver.overall,
    gapToLeader: sorted[0].overall - driver.overall,
  }))
}

export interface ConstructorStanding {
  team: Team
  /** Points = sum of the team's two best drivers, exactly like the real thing. */
  points: number
  drivers: Driver[]
}

export function buildConstructors(drivers: Driver[]): ConstructorStanding[] {
  const byTeam = new Map<string, Driver[]>()
  for (const d of drivers) byTeam.set(d.team.id, [...(byTeam.get(d.team.id) ?? []), d])
  return [...byTeam.values()]
    .map((list) => {
      const sorted = [...list].sort((a, b) => b.overall - a.overall)
      return { team: sorted[0].team, points: sorted.slice(0, 2).reduce((s, d) => s + d.overall, 0), drivers: sorted }
    })
    .sort((a, b) => b.points - a.points)
}
