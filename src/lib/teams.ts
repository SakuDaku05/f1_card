import type { Team } from './types'

/**
 * Your constructor is decided by the language you actually ship in, not by luck.
 * That makes teams a tribe: "Ferrari = systems people", "McLaren = data people".
 */
export const TEAMS: Team[] = [
  {
    id: 'ferrari',
    name: 'Ferrari',
    color: '#E8002D',
    tagline: 'Systems & raw performance',
    languages: ['Rust', 'C', 'C++', 'Zig', 'Assembly', 'Objective-C++'],
  },
  {
    id: 'mercedes',
    name: 'Mercedes',
    color: '#27F4D2',
    tagline: 'Typed, precise, dominant',
    languages: ['TypeScript', 'Vue', 'Svelte', 'Astro', 'Elm', 'MDX'],
  },
  {
    id: 'mclaren',
    name: 'McLaren',
    color: '#FF8000',
    tagline: 'Data, science & ML',
    languages: ['Python', 'Jupyter Notebook', 'R', 'Julia', 'MATLAB'],
  },
  {
    id: 'redbull',
    name: 'Red Bull',
    color: '#3671C6',
    tagline: 'Fast, loud, ships on Friday',
    languages: ['JavaScript', 'HTML', 'CSS', 'SCSS', 'CoffeeScript', 'EJS'],
  },
  {
    id: 'astonmartin',
    name: 'Aston Martin',
    color: '#229971',
    tagline: 'Enterprise-grade craftsmanship',
    languages: ['Java', 'Kotlin', 'Scala', 'Groovy', 'Clojure'],
  },
  {
    id: 'alpine',
    name: 'Alpine',
    color: '#FF87BC',
    tagline: 'Functional artisans',
    languages: ['Ruby', 'Elixir', 'Erlang', 'Haskell', 'OCaml', 'F#', 'Crystal', 'Elm'],
  },
  {
    id: 'williams',
    name: 'Williams',
    color: '#64C4FF',
    tagline: 'Heritage & legacy-tamers',
    languages: ['PHP', 'Perl', 'Visual Basic', 'Pascal', 'Fortran', 'COBOL', 'Hack'],
  },
  {
    id: 'haas',
    name: 'Haas',
    color: '#B6BABD',
    tagline: 'Scrappy tinkerers & ops',
    languages: ['Shell', 'PowerShell', 'Lua', 'Vim Script', 'Makefile', 'Dockerfile', 'Nix', 'HCL', 'Batchfile'],
  },
  {
    id: 'audi',
    name: 'Audi',
    color: '#52E252',
    tagline: 'Engineered for the new era',
    languages: ['C#', 'Swift', 'Go', 'Dart', 'Objective-C'],
  },
]

const BY_LANGUAGE = new Map<string, Team>()
// Earlier teams win a language that appears twice (e.g. Elm).
for (const team of [...TEAMS].reverse()) {
  for (const lang of team.languages) BY_LANGUAGE.set(lang.toLowerCase(), team)
}

export function hashString(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function teamForLanguage(language: string | null, fallbackSeed: string): Team {
  if (language) {
    const t = BY_LANGUAGE.get(language.toLowerCase())
    if (t) return t
  }
  return TEAMS[hashString(fallbackSeed) % TEAMS.length]
}

export function getTeamById(id: string): Team | undefined {
  return TEAMS.find((t) => t.id === id)
}
