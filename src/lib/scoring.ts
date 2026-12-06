import type {
  Badge,
  Driver,
  RawProfile,
  StatDetail,
  StatKey,
  Stats,
  Telemetry,
  Tip,
  WeekPoint,
} from './types'
import { STAT_KEYS } from './types'
import { hashString, teamForLanguage } from './teams'
import { personaForStats, tierForOverall } from './personas'

/* -------------------------------------------------------------------------- */
/*  Rating curves                                                             */
/* -------------------------------------------------------------------------- */
/*
 * The old system divided by a fixed maximum (5,000 stars, 10,000 followers…) so
 * almost everyone scored ~0 and a handful of celebrities scored 99.
 *
 * Instead, every stat maps a raw metric through a hand-tuned anchor table on a
 * logarithmic scale — the first 10 stars matter more than stars 1,000→1,010. Anchors
 * are chosen so that a typical working developer lands in the 60s and 70s, strong
 * contributors reach the 80s, and the 90s are genuinely rare. Tune them here.
 */

export type Anchor = readonly [value: number, rating: number]

export const ANCHORS = {
  /** Contributions per year (commits, PRs, issues, reviews — including private work). */
  pace: [[0, 30], [20, 42], [100, 55], [300, 66], [700, 77], [1500, 87], [3000, 94], [6000, 99]],
  /** Stars + 2×forks across your own public repos. */
  power: [[0, 30], [3, 42], [15, 54], [60, 65], [250, 76], [1000, 86], [5000, 94], [25000, 99]],
  /** Lifetime merged pull requests. */
  controlVolume: [[0, 35], [3, 46], [15, 57], [60, 68], [250, 80], [1000, 91], [3000, 99]],
  /** External PRs + 0.4×reviews + 2×repos contributed to + 3×orgs. */
  strategy: [[0, 30], [3, 42], [10, 54], [30, 65], [80, 76], [200, 87], [500, 95], [1000, 99]],
  /** Longest unbroken run of active days. */
  streak: [[0, 30], [3, 40], [7, 52], [14, 64], [30, 78], [60, 90], [120, 97], [365, 99]],
  /** Effective number of languages (exp of Shannon entropy over your repos). */
  versatility: [[0, 30], [1, 45], [1.5, 52], [2, 58], [3, 68], [4, 77], [6, 88], [9, 96], [12, 99]],
} satisfies Record<string, Anchor[]>

/** Linear anchors: fraction of weeks with any activity → rating. */
export const WEEK_ANCHORS: Anchor[] = [[0, 25], [0.15, 40], [0.35, 58], [0.55, 72], [0.75, 86], [0.9, 95], [1, 99]]

/** Control blends "how often your PRs land" with "how many land". */
export const MERGE_RATE_ANCHORS: Anchor[] = [[0.4, 30], [0.5, 40], [0.7, 60], [0.85, 78], [0.95, 92], [1, 99]]

export const WEIGHTS: Record<StatKey, number> = {
  pace: 0.22,
  power: 0.14,
  control: 0.14,
  strategy: 0.18,
  consistency: 0.2,
  versatility: 0.12,
}

function interpolate(v: number, anchors: readonly Anchor[], space: (x: number) => number): number {
  if (v <= anchors[0][0]) return anchors[0][1]
  const last = anchors[anchors.length - 1]
  if (v >= last[0]) return last[1]
  for (let i = 0; i < anchors.length - 1; i++) {
    const [v0, r0] = anchors[i]
    const [v1, r1] = anchors[i + 1]
    if (v >= v0 && v <= v1) {
      const t = (space(v) - space(v0)) / (space(v1) - space(v0))
      return r0 + t * (r1 - r0)
    }
  }
  return last[1]
}

const logSpace = (x: number) => Math.log1p(x)
const linSpace = (x: number) => x

const logCurve = (v: number, a: readonly Anchor[]) => interpolate(v, a, logSpace)
const linCurve = (v: number, a: readonly Anchor[]) => interpolate(v, a, linSpace)

/** Smallest raw value whose rating reaches `target`, or null if already there / unreachable. */
function inverseLog(target: number, anchors: readonly Anchor[]): number | null {
  for (let i = 0; i < anchors.length - 1; i++) {
    const [v0, r0] = anchors[i]
    const [v1, r1] = anchors[i + 1]
    if (target > r0 && target <= r1) {
      const t = (target - r0) / (r1 - r0)
      return Math.expm1(logSpace(v0) + t * (logSpace(v1) - logSpace(v0)))
    }
  }
  return null
}

const clampRating = (n: number) => Math.max(1, Math.min(99, Math.round(n)))

/* -------------------------------------------------------------------------- */
/*  Derived metrics                                                           */
/* -------------------------------------------------------------------------- */

const DAY = 86_400_000

function weekStart(d: Date): Date {
  // Weeks start on Sunday to match GitHub's contribution calendar.
  const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()))
  x.setUTCDate(x.getUTCDate() - x.getUTCDay())
  return x
}

export function effectiveLanguages(repos: RawProfile['repos']): number {
  const counts = new Map<string, number>()
  for (const r of repos) {
    if (r.language) counts.set(r.language, (counts.get(r.language) ?? 0) + 1)
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0)
  if (total === 0) return 0
  let entropy = 0
  for (const c of counts.values()) {
    const p = c / total
    entropy -= p * Math.log(p)
  }
  return Math.exp(entropy)
}

export function buildTelemetry(raw: RawProfile): Telemetry {
  const days = raw.calendar
  const buckets = new Map<string, WeekPoint>()
  let bestDay = { date: days[0]?.date ?? '', count: 0 }
  let run = 0
  let runStart = 0
  let longest = { days: 0, startIdx: 0, endIdx: 0 }

  days.forEach((d, i) => {
    const ws = weekStart(new Date(d.date + 'T00:00:00Z')).toISOString().slice(0, 10)
    const w = buckets.get(ws) ?? { start: ws, total: 0 }
    w.total += d.count
    buckets.set(ws, w)
    if (d.count > bestDay.count) bestDay = { date: d.date, count: d.count }
    if (d.count > 0) {
      if (run === 0) runStart = i
      run++
      if (run > longest.days) longest = { days: run, startIdx: runStart, endIdx: i }
    } else {
      run = 0
    }
  })

  const weeks = [...buckets.values()].sort((a, b) => a.start.localeCompare(b.start))
  const weekIndexOfDay = (idx: number) => {
    const ws = weekStart(new Date((days[idx]?.date ?? weeks[0]?.start) + 'T00:00:00Z')).toISOString().slice(0, 10)
    return Math.max(0, weeks.findIndex((w) => w.start === ws))
  }

  const pitStops: { from: number; to: number }[] = []
  let zeroStart = -1
  weeks.forEach((w, i) => {
    if (w.total === 0) {
      if (zeroStart < 0) zeroStart = i
    } else if (zeroStart >= 0) {
      if (i - zeroStart >= 3) pitStops.push({ from: zeroStart, to: i - 1 })
      zeroStart = -1
    }
  })
  if (zeroStart >= 0 && weeks.length - zeroStart >= 3) pitStops.push({ from: zeroStart, to: weeks.length - 1 })

  // Form: recent 90 days vs the rest of the window, as a daily rate.
  const recent = days.slice(-90)
  const earlier = days.slice(0, Math.max(0, days.length - 90))
  const rate = (arr: { count: number }[]) => (arr.length ? arr.reduce((a, b) => a + b.count, 0) / arr.length : 0)
  const recentRate = rate(recent)
  const earlierRate = rate(earlier)
  let form: Telemetry['form'] = 'steady'
  if (earlier.length >= 30) {
    if (recentRate >= 0.5 && recentRate >= earlierRate * 1.3) form = 'hot'
    else if (earlierRate >= 0.5 && recentRate <= earlierRate * 0.55) form = 'cold'
  } else if (recentRate >= 1) {
    form = 'hot'
  }

  return {
    weeks,
    days: days.map((d) => d.count),
    startDate: days[0]?.date ?? '',
    bestDay,
    longestStreak: {
      days: longest.days,
      startWeek: longest.days ? weekIndexOfDay(longest.startIdx) : 0,
      endWeek: longest.days ? weekIndexOfDay(longest.endIdx) : 0,
    },
    activeWeeks: weeks.filter((w) => w.total > 0).length,
    pitStops,
    form,
  }
}

/* -------------------------------------------------------------------------- */
/*  Rating                                                                    */
/* -------------------------------------------------------------------------- */

interface Metrics {
  annualised: number
  powerRaw: number
  stars: number
  mergedPRs: number
  mergeRate: number
  strategyRaw: number
  weekFraction: number
  streakDays: number
  languages: number
}

function computeMetrics(raw: RawProfile, tele: Telemetry): Metrics {
  const span = Math.max(7, raw.spanDays)
  // Brand-new accounts shouldn't be punished for a window longer than their life.
  const ageDays = Math.max(7, (Date.now() - new Date(raw.createdAt).getTime()) / DAY)
  const effectiveSpan = Math.min(span, ageDays)
  const annualised = raw.contrib.total * (365 / effectiveSpan)

  const stars = raw.repos.reduce((s, r) => s + r.stars, 0)
  const forks = raw.repos.reduce((s, r) => s + r.forks, 0)

  const closed = raw.closedPRs
  const mergeRate = (raw.mergedPRs + 2) / (raw.mergedPRs + closed + 3)

  const weeksInSpan = Math.max(1, Math.min(tele.weeks.length, Math.ceil(effectiveSpan / 7)))
  return {
    annualised,
    stars,
    powerRaw: stars + 2 * forks,
    mergedPRs: raw.mergedPRs,
    mergeRate,
    strategyRaw: raw.externalPRs + 0.4 * raw.contrib.reviews + 2 * raw.externalRepos + 3 * raw.orgs,
    weekFraction: Math.min(1, tele.activeWeeks / weeksInSpan),
    streakDays: tele.longestStreak.days,
    languages: effectiveLanguages(raw.repos),
  }
}

function computeStats(m: Metrics): Stats {
  const control =
    0.5 * linCurve(m.mergeRate, MERGE_RATE_ANCHORS) + 0.5 * logCurve(m.mergedPRs, ANCHORS.controlVolume)
  const consistency = 0.7 * linCurve(m.weekFraction, WEEK_ANCHORS) + 0.3 * logCurve(m.streakDays, ANCHORS.streak)
  return {
    pace: clampRating(logCurve(m.annualised, ANCHORS.pace)),
    power: clampRating(logCurve(m.powerRaw, ANCHORS.power)),
    control: clampRating(control),
    strategy: clampRating(logCurve(m.strategyRaw, ANCHORS.strategy)),
    consistency: clampRating(consistency),
    versatility: clampRating(logCurve(m.languages, ANCHORS.versatility)),
  }
}

export function overallOf(stats: Stats): number {
  let sum = 0
  for (const k of STAT_KEYS) sum += stats[k] * WEIGHTS[k]
  return clampRating(sum)
}

/* -------------------------------------------------------------------------- */
/*  Labels, badges, tips                                                      */
/* -------------------------------------------------------------------------- */

export const STAT_META: Record<StatKey, { label: string; short: string; description: string }> = {
  pace: { label: 'Pace', short: 'PAC', description: 'Contributions per year — commits, PRs, issues and reviews, including private work.' },
  power: { label: 'Power', short: 'PWR', description: 'Recognition: stars and forks on the repos you own.' },
  control: { label: 'Control', short: 'CTL', description: 'Precision: how often your pull requests get merged, and how many land.' },
  strategy: { label: 'Strategy', short: 'STR', description: 'Racecraft: contributions to other people’s repos, code reviews and org membership.' },
  consistency: { label: 'Consistency', short: 'CON', description: 'Showing up: share of weeks with activity, plus your longest daily streak.' },
  versatility: { label: 'Versatility', short: 'VRS', description: 'Range: how evenly your repos spread across languages.' },
}

const fmt = (n: number) => Math.round(n).toLocaleString('en-US')

function buildDetails(raw: RawProfile, m: Metrics, stats: Stats, tele: Telemetry): StatDetail[] {
  const heads: Record<StatKey, [string, string]> = {
    pace: [`${fmt(m.annualised)} / yr`, raw.approximate ? 'estimated from recent public events' : `${fmt(raw.contrib.total)} contributions in the last year`],
    power: [`${fmt(m.stars)} ★`, `${fmt(raw.repos.reduce((s, r) => s + r.forks, 0))} forks across ${fmt(raw.repos.length)} repos`],
    control: [`${Math.round(m.mergeRate * 100)}% merged`, `${fmt(m.mergedPRs)} merged PRs lifetime`],
    strategy: [`${fmt(raw.externalPRs)} external PRs`, `${fmt(raw.contrib.reviews)} reviews · ${fmt(raw.externalRepos)} outside repos · ${raw.orgs} orgs`],
    consistency: [`${tele.activeWeeks} active weeks`, `longest streak ${tele.longestStreak.days} days`],
    versatility: [`${m.languages.toFixed(1)} languages`, 'effective count, weighted by repo spread'],
  }
  return STAT_KEYS.map((key) => ({
    key,
    label: STAT_META[key].label,
    short: STAT_META[key].short,
    rating: stats[key],
    headline: heads[key][0],
    sub: heads[key][1],
    description: STAT_META[key].description,
  }))
}

function buildBadges(raw: RawProfile, m: Metrics, tele: Telemetry, overall: number, ageYears: number): Badge[] {
  const out: Badge[] = []
  const add = (cond: boolean, id: string, name: string, description: string) => cond && out.push({ id, name, description })
  const topRepo = raw.repos[0]?.stars ?? 0

  add(tele.bestDay.count >= 20, 'fastest-lap', 'Fastest Lap', `${tele.bestDay.count} contributions in a single day`)
  add(tele.longestStreak.days >= 14, 'drs', 'DRS Zone', `${tele.longestStreak.days}-day contribution streak`)
  add(topRepo >= 100, 'pole', 'Pole Position', `A repo with ${fmt(topRepo)}+ stars`)
  add(raw.externalPRs >= 10, 'team-player', 'Team Player', `${raw.externalPRs} PRs into other people’s repos`)
  add(raw.contrib.reviews >= 40, 'pit-crew', 'Pit Crew', `${raw.contrib.reviews} code reviews this year`)
  add(m.mergedPRs >= 10 && m.mergeRate >= 0.9, 'clean-air', 'Clean Air', `${Math.round(m.mergeRate * 100)}% of PRs merged`)
  add(m.languages >= 4, 'multi-class', 'Multi-Class', 'Competitive in four or more languages')
  add(tele.form === 'hot' && m.annualised >= 100, 'hot-streak', 'Purple Sectors', 'Recent pace is well above your yearly average')
  add(ageYears >= 8, 'veteran', 'Veteran', `${Math.floor(ageYears)} seasons on GitHub`)
  add(ageYears < 1.5 && overall >= 55, 'rookie-year', 'Rookie of the Year', 'Under 18 months on GitHub and already scoring')
  add(raw.followers >= 100, 'fan-favourite', 'Fan Favourite', `${fmt(raw.followers)} followers`)
  return out
}

function buildTips(m: Metrics, stats: Stats): Tip[] {
  const tips: { gain: number; tip: Tip }[] = []
  const step = (rating: number) => Math.min(99, Math.floor(rating / 5) * 5 + 5)

  const push = (stat: StatKey, target: number, need: number | null, current: number, phrase: (n: number) => string) => {
    if (need === null || target <= stats[stat]) return
    const delta = Math.max(1, Math.ceil(need - current))
    tips.push({ gain: (target - stats[stat]) * WEIGHTS[stat], tip: { stat, text: `${phrase(delta)} to reach ${target} ${STAT_META[stat].short}.` } })
  }

  const t = (k: StatKey) => step(stats[k])
  push('pace', t('pace'), inverseLog(t('pace'), ANCHORS.pace), m.annualised, (n) => `+${fmt(n)} contributions this year`)
  push('power', t('power'), inverseLog(t('power'), ANCHORS.power), m.powerRaw, (n) => `${fmt(n)} more stars (or ${fmt(n / 2)} forks)`)
  push('strategy', t('strategy'), inverseLog(t('strategy'), ANCHORS.strategy), m.strategyRaw, (n) => `~${fmt(n)} more PRs to other people’s repos`)
  push('versatility', t('versatility'), inverseLog(t('versatility'), ANCHORS.versatility), m.languages, () => 'Ship a project in a language you rarely use')
  if (stats.consistency < 90) {
    tips.push({
      gain: (90 - stats.consistency) * WEIGHTS.consistency * 0.8,
      tip: { stat: 'consistency', text: 'Touch GitHub at least once a week — small commits count. Weeks matter more than bursts.' },
    })
  }
  if (stats.control < 85 && m.mergeRate < 0.9) {
    tips.push({
      gain: (85 - stats.control) * WEIGHTS.control * 0.6,
      tip: { stat: 'control', text: 'Land more of the PRs you open: smaller diffs, tests, and closing abandoned ones raises your merge rate.' },
    })
  }

  return tips
    .sort((a, b) => b.gain - a.gain)
    .slice(0, 3)
    .map((x) => x.tip)
}

/* -------------------------------------------------------------------------- */
/*  Public API                                                                */
/* -------------------------------------------------------------------------- */

function topLanguage(raw: RawProfile): string | null {
  const weights = new Map<string, number>()
  for (const r of raw.repos) {
    if (r.language) weights.set(r.language, (weights.get(r.language) ?? 0) + 1 + r.stars)
  }
  let best: string | null = null
  let bestW = -1
  for (const [lang, w] of weights) {
    if (w > bestW) {
      best = lang
      bestW = w
    }
  }
  return best
}

export function racingNumberFor(login: string): number {
  return (hashString(login.toLowerCase()) % 98) + 2 // 2–99; #1 is reserved for the champion
}

/** Timing-screen style code from the surname, like HAM / VER / LEC. Single-word names use the first letters. */
export function driverCode(name: string, login: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  const surname = (words.length > 1 ? words[words.length - 1] : words[0] ?? '').replace(/[^A-Za-z]/g, '')
  const fallback = login.replace(/[^A-Za-z]/g, '')
  return (surname.length >= 3 ? surname : fallback.padEnd(3, 'X')).slice(0, 3).toUpperCase()
}

export function buildDriver(raw: RawProfile): Driver {
  const tele = buildTelemetry(raw)
  const metrics = computeMetrics(raw, tele)
  const stats = computeStats(metrics)
  const overall = overallOf(stats)
  const ageYears = (Date.now() - new Date(raw.createdAt).getTime()) / (365.25 * DAY)
  const seed = hashString(raw.login.toLowerCase())

  return {
    login: raw.login,
    name: raw.name || raw.login,
    avatarUrl: raw.avatarUrl,
    number: racingNumberFor(raw.login),
    code: driverCode(raw.name ?? '', raw.login),
    stats,
    overall,
    tier: tierForOverall(overall),
    team: teamForLanguage(topLanguage(raw), raw.login),
    persona: personaForStats(stats, seed),
    badges: buildBadges(raw, metrics, tele, overall, ageYears),
    tips: buildTips(metrics, stats),
    details: buildDetails(raw, metrics, stats, tele),
    telemetry: tele,
    followers: raw.followers,
    following: raw.following,
    accountAgeYears: ageYears,
    season: new Date().getUTCFullYear(),
    source: raw.source,
    approximate: raw.approximate,
  }
}
