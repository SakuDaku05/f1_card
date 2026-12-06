/** Raw, source-agnostic facts about a GitHub account. Scoring only ever sees this. */
export interface RawRepo {
  name: string
  stars: number
  forks: number
  language: string | null
  pushedAt: string
}

export interface RawProfile {
  login: string
  name: string | null
  avatarUrl: string
  createdAt: string
  bio: string | null
  followers: number
  following: number
  orgs: number
  /** Public, non-fork repos owned by the user (most-starred first). */
  repos: RawRepo[]
  /** Lifetime authored pull requests. */
  mergedPRs: number
  closedPRs: number
  /** Trailing-window activity. */
  contrib: {
    commits: number
    issues: number
    prs: number
    reviews: number
    /** Includes private work when the user enabled it on their profile. */
    total: number
  }
  /** Pull requests opened against repos the user does not own, and how many distinct repos. */
  externalPRs: number
  externalRepos: number
  /** Chronological daily counts. */
  calendar: { date: string; count: number }[]
  /** How many days the calendar actually covers (365 for GraphQL, ~90 for REST fallback). */
  spanDays: number
  source: 'graphql' | 'rest' | 'mock'
  /** True when numbers are extrapolated from partial data. */
  approximate: boolean
}

export type StatKey = 'pace' | 'power' | 'control' | 'strategy' | 'consistency' | 'versatility'

export const STAT_KEYS: StatKey[] = ['pace', 'power', 'control', 'strategy', 'consistency', 'versatility']

export type Stats = Record<StatKey, number>

export interface TierInfo {
  id: string
  name: string
  /** Compact label for the card face. */
  short: string
  min: number
  /** Primary metallic colour for the card frame. */
  color: string
  /** Secondary colour for gradients. */
  color2: string
  blurb: string
}

export interface Team {
  id: string
  name: string
  color: string
  tagline: string
  languages: string[]
}

export interface Persona {
  code: string
  name: string
  number: number
  tagline: string
}

export interface Badge {
  id: string
  name: string
  description: string
}

export interface Tip {
  stat: StatKey
  text: string
}

export interface WeekPoint {
  /** ISO date of the first day of the week. */
  start: string
  total: number
}

export interface Telemetry {
  weeks: WeekPoint[]
  /** Daily contribution counts, oldest first, starting at `startDate` (powers the calendar grid). */
  days: number[]
  startDate: string
  bestDay: { date: string; count: number }
  longestStreak: { days: number; startWeek: number; endWeek: number }
  activeWeeks: number
  /** Index ranges (inclusive) of 3+ consecutive empty weeks. */
  pitStops: { from: number; to: number }[]
  form: 'hot' | 'steady' | 'cold'
}

/** Human-readable raw metric behind each rating, for the breakdown panel. */
export interface StatDetail {
  key: StatKey
  label: string
  short: string
  rating: number
  headline: string
  sub: string
  description: string
}

export interface Driver {
  login: string
  name: string
  avatarUrl: string
  number: number
  code: string
  stats: Stats
  overall: number
  tier: TierInfo
  team: Team
  persona: Persona
  badges: Badge[]
  tips: Tip[]
  details: StatDetail[]
  telemetry: Telemetry
  followers: number
  following: number
  accountAgeYears: number
  season: number
  source: RawProfile['source']
  approximate: boolean
}
