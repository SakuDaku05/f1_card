import type { Persona, Stats, TierInfo } from './types'
import { STAT_KEYS } from './types'

export const TIERS: TierInfo[] = [
  { id: 'legend', short: 'Legend', name: 'Legend', min: 95, color: '#F5D76E', color2: '#B8860B', blurb: 'Hall-of-fame output. Maybe a few hundred accounts on the planet.' },
  { id: 'champion', short: 'Champion', name: 'World Champion', min: 88, color: '#E8C547', color2: '#8A6D1D', blurb: 'Elite across the board — every season is a title fight.' },
  { id: 'winner', short: 'Winner', name: 'Race Winner', min: 80, color: '#FF5A4F', color2: '#8E1B14', blurb: 'Regularly on the top step. Clearly a pro at this.' },
  { id: 'podium', short: 'Podium', name: 'Podium Regular', min: 72, color: '#C9D1D9', color2: '#5B6470', blurb: 'Strong, steady, always in the mix for a trophy.' },
  { id: 'points', short: 'Points', name: 'Points Finisher', min: 63, color: '#CD7F32', color2: '#6B3F14', blurb: 'Scoring points most weekends. The solid core of the grid.' },
  { id: 'reserve', short: 'Reserve', name: 'Reserve Driver', min: 52, color: '#7D8590', color2: '#30363D', blurb: 'In the garage, learning the car. Seat time will change everything.' },
  { id: 'rookie', short: 'Rookie', name: 'Rookie', min: 0, color: '#58A6FF', color2: '#1F3A5F', blurb: 'Fresh to the paddock. Everyone starts here.' },
]

export function tierForOverall(overall: number): TierInfo {
  return TIERS.find((t) => overall >= t.min) ?? TIERS[TIERS.length - 1]
}

/**
 * Each persona has a 1–5 profile over [pace, power, control, strategy, consistency, versatility].
 * A user is matched by cosine similarity on their mean-centred rating shape, so
 * *how* you are good picks your driver, while *how good* picks your tier.
 */
interface PersonaDef extends Persona {
  profile: number[]
}

const PERSONAS: PersonaDef[] = [
  { code: 'VER', name: 'Max Verstappen', number: 1, tagline: 'Relentless volume, zero lap-time wasted.', profile: [5, 4, 5, 2, 5, 2] },
  { code: 'HAM', name: 'Lewis Hamilton', number: 44, tagline: 'Does everything, for everyone, for years.', profile: [4, 5, 4, 5, 5, 4] },
  { code: 'ALO', name: 'Fernando Alonso', number: 14, tagline: 'Veteran craft. Extracts every point from the machine.', profile: [3, 3, 5, 4, 5, 5] },
  { code: 'LEC', name: 'Charles Leclerc', number: 16, tagline: 'Blistering one-lap pace, occasional chaos.', profile: [5, 4, 2, 3, 3, 3] },
  { code: 'NOR', name: 'Lando Norris', number: 4, tagline: 'Fast, popular, and the whole garage loves him.', profile: [4, 5, 3, 4, 4, 3] },
  { code: 'PIA', name: 'Oscar Piastri', number: 81, tagline: 'Calm, clinical, rarely makes a mistake.', profile: [3, 3, 5, 3, 5, 2] },
  { code: 'RUS', name: 'George Russell', number: 63, tagline: 'The team player who reviews everyone’s work.', profile: [3, 3, 4, 5, 4, 3] },
  { code: 'SEN', name: 'Ayrton Senna', number: 12, tagline: 'Raw talent. Peaks that people still talk about.', profile: [5, 5, 3, 2, 2, 2] },
  { code: 'SCH', name: 'Michael Schumacher', number: 3, tagline: 'Obsessive consistency and a machine of a work ethic.', profile: [5, 4, 4, 4, 5, 3] },
  { code: 'PRO', name: 'Alain Prost', number: 2, tagline: 'The Professor. Wins by thinking one move ahead.', profile: [3, 3, 5, 5, 4, 3] },
  { code: 'RAI', name: 'Kimi Räikkönen', number: 7, tagline: 'Leave him alone, he knows what he’s doing.', profile: [4, 3, 3, 1, 3, 3] },
  { code: 'RIC', name: 'Daniel Ricciardo', number: 3, tagline: 'Tries everything, smiles through all of it.', profile: [3, 3, 3, 4, 3, 5] },
  { code: 'VET', name: 'Sebastian Vettel', number: 5, tagline: 'Peak dominance, then a thoughtful second act.', profile: [4, 4, 4, 3, 4, 3] },
  { code: 'WEB', name: 'Mark Webber', number: 2, tagline: 'Quiet grinder. Earned every result.', profile: [2, 2, 4, 3, 5, 3] },
  { code: 'HUL', name: 'Nico Hülkenberg', number: 27, tagline: 'Always reliable, always underrated.', profile: [2, 2, 4, 3, 5, 4] },
  { code: 'GAS', name: 'Pierre Gasly', number: 10, tagline: 'Built a career from sheer rebound.', profile: [3, 2, 3, 3, 4, 4] },
]

function centre(v: number[]): number[] {
  const m = v.reduce((a, b) => a + b, 0) / v.length
  return v.map((x) => x - m)
}

function cosine(a: number[], b: number[]): number {
  let dot = 0
  let na = 0
  let nb = 0
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]
    na += a[i] * a[i]
    nb += b[i] * b[i]
  }
  if (na === 0 || nb === 0) return 0
  return dot / Math.sqrt(na * nb)
}

export function personaForStats(stats: Stats, seed: number): Persona {
  const mine = centre(STAT_KEYS.map((k) => stats[k]))
  let best = PERSONAS[0]
  let bestScore = -2
  PERSONAS.forEach((p, i) => {
    // A tiny seeded nudge breaks exact ties without making matches feel random.
    const score = cosine(mine, centre(p.profile)) + ((seed + i * 7) % 100) / 100000
    if (score > bestScore) {
      bestScore = score
      best = p
    }
  })
  const { profile: _profile, ...persona } = best
  return persona
}
