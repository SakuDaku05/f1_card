import { synthProfile } from './mock'
import { buildDriver } from './scoring'
import type { Driver } from './types'

/** Fictional example drivers for the landing page — never real people, never fake ratings for real accounts. */
function avatar(initials: string, a: string, b: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/><text x="100" y="125" font-family="Arial Black, Arial, sans-serif" font-size="78" font-weight="900" fill="#fff" text-anchor="middle">${initials}</text></svg>`
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}

export function sampleDrivers(): Driver[] {
  const build = (login: string, name: string, initials: string, a: string, b: string, p: Parameters<typeof synthProfile>[0]) => {
    const raw = synthProfile({ ...p, login })
    raw.name = name
    raw.avatarUrl = avatar(initials, a, b)
    return buildDriver(raw)
  }

  return [
    build('sam-rivera', 'Sam Rivera', 'SR', '#58A6FF', '#1F3A5F', {
      login: '', contribPerYear: 140, weekFraction: 0.35, stars: 3, languages: ['JavaScript', 'HTML', 'CSS'], mergedPRs: 6, closedPRs: 1, externalPRs: 1, reviews: 2, followers: 8, ageYears: 1.2,
    }),
    build('mika-lindqvist', 'Mika Lindqvist', 'ML', '#E8002D', '#4a0a14', {
      login: '', contribPerYear: 3100, weekFraction: 0.97, stars: 24000, languages: ['Rust', 'C', 'Go', 'Python', 'TypeScript'], mergedPRs: 2600, closedPRs: 260, externalPRs: 110, reviews: 900, orgs: 4, followers: 9000, ageYears: 12,
    }),
    build('priya-nair', 'Priya Nair', 'PN', '#FF8000', '#5a2a00', {
      login: '', contribPerYear: 900, weekFraction: 0.78, stars: 120, languages: ['Python', 'Jupyter Notebook', 'R'], mergedPRs: 160, closedPRs: 20, externalPRs: 18, reviews: 70, orgs: 1, followers: 140, ageYears: 5,
    }),
  ]
}
