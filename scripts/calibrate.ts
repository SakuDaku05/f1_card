/**
 * Prints the rating a range of realistic developer archetypes would receive.
 * Run: npm run calibrate
 * Use it when tuning anchors in src/lib/scoring.ts — the point is a sensible spread:
 * students/new accounts in Rookie–Reserve, working devs in Points–Podium, and
 * Winner+ reserved for people with real, sustained, visible output.
 */
import { synthProfile, type SynthParams } from '../src/lib/mock'
import { buildDriver } from '../src/lib/scoring'

const base = { forks: undefined, orgs: 0 }

const cases: [string, Omit<SynthParams, 'login'>][] = [
  ['Brand-new account, 1 repo', { ...base, contribPerYear: 6, weekFraction: 0.08, stars: 0, languages: ['Python'], mergedPRs: 0, closedPRs: 0, externalPRs: 0, reviews: 0, followers: 1, ageYears: 0.2 }],
  ['Student, some coursework', { ...base, contribPerYear: 90, weekFraction: 0.3, stars: 2, languages: ['Java', 'Python'], mergedPRs: 3, closedPRs: 1, externalPRs: 0, reviews: 0, followers: 5, ageYears: 1.5 }],
  ['Bootcamp grad, active', { ...base, contribPerYear: 450, weekFraction: 0.6, stars: 8, languages: ['JavaScript', 'TypeScript', 'CSS'], mergedPRs: 25, closedPRs: 4, externalPRs: 2, reviews: 5, followers: 20, ageYears: 2 }],
  ['Typical employed dev (mostly private)', { ...base, contribPerYear: 700, weekFraction: 0.7, stars: 6, languages: ['TypeScript', 'Python'], mergedPRs: 120, closedPRs: 15, externalPRs: 2, reviews: 60, orgs: 1, followers: 30, ageYears: 5 }],
  ['Senior eng, strong at work, no OSS fame', { ...base, contribPerYear: 1600, weekFraction: 0.9, stars: 20, languages: ['Go', 'Python', 'Shell'], mergedPRs: 500, closedPRs: 40, externalPRs: 8, reviews: 400, orgs: 2, followers: 80, ageYears: 8 }],
  ['Active OSS contributor', { ...base, contribPerYear: 1100, weekFraction: 0.85, stars: 300, languages: ['Rust', 'Python', 'TypeScript'], mergedPRs: 300, closedPRs: 40, externalPRs: 40, reviews: 150, orgs: 2, followers: 250, ageYears: 7 }],
  ['Library maintainer (1k★)', { ...base, contribPerYear: 1500, weekFraction: 0.92, stars: 1500, languages: ['TypeScript', 'JavaScript', 'Rust'], mergedPRs: 700, closedPRs: 90, externalPRs: 30, reviews: 300, orgs: 3, followers: 900, ageYears: 9 }],
  ['Famous maintainer (30k★ total)', { ...base, contribPerYear: 3200, weekFraction: 0.97, stars: 30000, languages: ['TypeScript', 'Go', 'Rust', 'Python', 'C'], mergedPRs: 2500, closedPRs: 300, externalPRs: 120, reviews: 900, orgs: 5, followers: 20000, ageYears: 12 }],
  ['Kernel-style legend, few repos, huge impact', { ...base, contribPerYear: 2600, weekFraction: 0.98, stars: 180000, languages: ['C'], repos: 6, mergedPRs: 300, closedPRs: 20, externalPRs: 10, reviews: 2000, orgs: 1, followers: 230000, ageYears: 15 }],
  ['Burnt-out ex-star, dormant', { ...base, contribPerYear: 25, weekFraction: 0.06, stars: 2500, languages: ['Python', 'JavaScript'], mergedPRs: 400, closedPRs: 50, externalPRs: 0, reviews: 0, followers: 700, ageYears: 11 }],
  ['Hackathon spike (huge burst, then nothing)', { ...base, contribPerYear: 900, weekFraction: 0.12, stars: 40, languages: ['TypeScript'], mergedPRs: 10, closedPRs: 2, externalPRs: 0, reviews: 0, followers: 15, ageYears: 2 }],
  ['Polyglot hobbyist', { ...base, contribPerYear: 350, weekFraction: 0.5, stars: 60, languages: ['Rust', 'Go', 'Haskell', 'Python', 'Zig', 'C', 'Lua'], mergedPRs: 20, closedPRs: 6, externalPRs: 5, reviews: 10, followers: 60, ageYears: 6 }],
]

const pad = (s: string | number, n: number) => String(s).padEnd(n)
console.log(pad('Archetype', 46), 'PAC PWR CTL STR CON VRS | OVR  Tier             Team          Plays like')
for (const [label, params] of cases) {
  const d = buildDriver(synthProfile({ login: label.replace(/\W/g, '').toLowerCase(), ...params }))
  const s = d.stats
  console.log(
    pad(label, 46),
    [s.pace, s.power, s.control, s.strategy, s.consistency, s.versatility].map((n) => pad(n, 3)).join(' '),
    '|',
    pad(d.overall, 4),
    pad(d.tier.name, 16),
    pad(d.team.name, 13),
    d.persona.name,
  )
}
