export interface GitHubUser {
  login: string
  name: string | null
  avatar_url: string
  public_repos: number
  followers: number
  following: number
  created_at: string
  updated_at: string
}

export interface GitHubRepo {
  name: string
  stargazers_count: number
  language: string | null
  forks_count: number
  open_issues_count: number
  pushed_at: string
}

export interface F1Stats {
  speed: number
  power: number
  control: number
  strategy: number
  consistency: number
  versatility: number
}

export interface DriverCard {
  username: string
  name: string
  avatar: string
  stats: F1Stats
  racingNumber: number
  team: string
  teamColor: string
  totalContributions: number
  followers: number
}
