import type { RawProfile } from './types'
import { hashString } from './teams'

/** Deterministic PRNG so mock profiles are stable between requests. */
function rng(seed: number) {
  let s = seed || 1
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface SynthParams {
  login: string
  contribPerYear: number
  /** 0–1 share of weeks with any activity. */
  weekFraction: number
  /** Share of the *recent* 90 days relative to the average (1 = flat). */
  recentFactor?: number
  stars: number
  forks?: number
  repos?: number
  languages: string[]
  mergedPRs: number
  closedPRs: number
  externalPRs: number
  externalRepos?: number
  reviews: number
  orgs?: number
  followers?: number
  ageYears: number
}

const DAY = 86_400_000

export function synthProfile(p: SynthParams): RawProfile {
  const rand = rng(hashString(p.login))
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const recent = p.recentFactor ?? 1

  // Build 365 days. Active weeks get 2–5 active days; counts are scaled to hit the yearly total.
  const days: { date: string; count: number }[] = []
  const raw: number[] = []
  for (let w = 0; w < 53; w++) {
    const weekIsRecent = w >= 53 - 13
    const active = rand() < Math.min(1, p.weekFraction * (weekIsRecent ? Math.min(1.4, recent) : 1))
    for (let d = 0; d < 7; d++) {
      const dayActive = active && rand() < 0.65
      raw.push(dayActive ? (0.5 + rand()) * (weekIsRecent ? recent : 1) : 0)
    }
  }
  const slice = raw.slice(raw.length - 365)
  const sum = slice.reduce((a, b) => a + b, 0) || 1
  slice.forEach((v, i) => {
    const date = new Date(today.getTime() - (364 - i) * DAY).toISOString().slice(0, 10)
    days.push({ date, count: Math.round((v / sum) * p.contribPerYear) })
  })

  const repoCount = p.repos ?? Math.max(1, Math.min(60, Math.round(p.languages.length * 2 + p.stars / 80)))
  const repos = Array.from({ length: repoCount }, (_, i) => ({
    name: `repo-${i + 1}`,
    // Zipf-like split so the top repo carries most stars.
    stars: Math.round(p.stars * (i === 0 ? 0.6 : 0.4 / Math.pow(i + 1, 1.2))),
    forks: Math.round((p.forks ?? p.stars * 0.15) * (i === 0 ? 0.6 : 0.4 / Math.pow(i + 1, 1.2))),
    language: p.languages[i % Math.max(1, p.languages.length)] ?? null,
    pushedAt: new Date(today.getTime() - i * 20 * DAY).toISOString(),
  }))

  const commits = Math.round(p.contribPerYear * 0.7)
  return {
    login: p.login,
    name: p.login,
    avatarUrl: `https://github.com/${p.login}.png`,
    createdAt: new Date(today.getTime() - p.ageYears * 365.25 * DAY).toISOString(),
    bio: null,
    followers: p.followers ?? Math.round(p.stars / 4),
    following: Math.round(10 + rand() * 80),
    orgs: p.orgs ?? 0,
    repos,
    mergedPRs: p.mergedPRs,
    closedPRs: p.closedPRs,
    contrib: {
      commits,
      issues: Math.round(p.contribPerYear * 0.05),
      prs: Math.round(p.contribPerYear * 0.15),
      reviews: p.reviews,
      total: days.reduce((a, d) => a + d.count, 0),
    },
    externalPRs: p.externalPRs,
    externalRepos: p.externalRepos ?? Math.min(p.externalPRs, Math.round(p.externalPRs / 2)),
    calendar: days,
    spanDays: 365,
    source: 'mock',
    approximate: false,
  }
}

const LANG_SETS = [
  ['TypeScript', 'JavaScript'],
  ['Python'],
  ['Rust', 'C'],
  ['Go', 'Shell'],
  ['Java', 'Kotlin'],
  ['Ruby'],
  ['C#'],
  ['PHP', 'JavaScript'],
  ['Swift'],
  ['Python', 'TypeScript', 'Go', 'Rust'],
  ['Shell', 'Lua'],
  ['Elixir', 'Haskell'],
]

/**
 * Plausible-looking profile for any username. Used when GITHUB_MOCK=1 so the whole
 * app (cards, vs, grid) can be developed and demoed without hitting the GitHub API.
 */
export function mockProfile(login: string): RawProfile {
  const r = rng(hashString(login.toLowerCase()) ^ 0x9e3779b9)
  // Skewed so most people are mid-grid and a few are stars.
  const level = Math.pow(r(), 1.6)
  const lerpLog = (min: number, max: number) => Math.exp(Math.log(min) + level * (Math.log(max) - Math.log(min)))
  return synthProfile({
    login,
    contribPerYear: Math.round(lerpLog(8, 4500)),
    weekFraction: 0.1 + level * 0.85,
    recentFactor: 0.4 + r() * 1.6,
    stars: Math.round(lerpLog(1, 12000) - 1),
    languages: LANG_SETS[Math.floor(r() * LANG_SETS.length)],
    mergedPRs: Math.round(lerpLog(1, 1500)),
    closedPRs: Math.round(lerpLog(1, 1500) * (0.05 + r() * 0.35)),
    externalPRs: Math.round(lerpLog(1, 120) * r()),
    reviews: Math.round(lerpLog(1, 250) * r()),
    orgs: Math.floor(r() * 4),
    followers: Math.round(lerpLog(2, 20000)),
    ageYears: 0.3 + r() * 14,
  })
}

/** Stable fake "following" list for mock mode. */
export function mockFollowing(login: string, count = 24): string[] {
  const r = rng(hashString(login.toLowerCase()) ^ 0x51ed270b)
  const names = [
    'apex', 'redline', 'pitwall', 'slipstream', 'undercut', 'overcut', 'chicane', 'hairpin', 'parc-ferme', 'dirty-air',
    'box-box', 'lights-out', 'tifosi', 'delta', 'kerb', 'apex-hunter', 'drs-open', 'sector-3', 'late-braker', 'grid-girl',
    'paddock-club', 'gravel-trap', 'stint', 'quali-lap', 'tyre-whisperer', 'safety-car', 'marshal', 'turbo-lag',
  ]
  const picked: string[] = []
  const pool = [...names]
  while (picked.length < count && pool.length) picked.push(pool.splice(Math.floor(r() * pool.length), 1)[0])
  return picked
}
