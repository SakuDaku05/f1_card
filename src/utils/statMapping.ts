import { F1Stats, GitHubRepo, GitHubUser } from '@/types/github'

const F1_TEAMS = [
  { name: 'Ferrari', color: '#E8001F' },
  { name: 'Mercedes', color: '#00D4FF' },
  { name: 'McLaren', color: '#FF8700' },
  { name: 'Red Bull', color: '#0600EF' },
  { name: 'Alpine', color: '#0082FA' },
  { name: 'Aston Martin', color: '#006C43' },
]

function normalizeValue(value: number, min: number, max: number): number {
  if (max === min) return 50
  const normalized = ((value - min) / (max - min)) * 99
  return Math.min(99, Math.max(0, Math.round(normalized)))
}

function calculateCommitFrequency(repos: GitHubRepo[]): number {
  if (repos.length === 0) return 0
  const now = new Date()
  let totalScore = 0
  repos.forEach((repo) => {
    const lastPush = new Date(repo.pushed_at)
    const daysSinceLastPush = (now.getTime() - lastPush.getTime()) / (1000 * 3600 * 24)
    const recencyScore = Math.max(0, 100 - daysSinceLastPush)
    totalScore += recencyScore
  })
  return Math.round(totalScore / repos.length)
}

function calculateStars(repos: GitHubRepo[]): number {
  const totalStars = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0)
  return normalizeValue(totalStars, 0, 5000)
}

function calculateControl(repos: GitHubRepo[]): number {
  let totalIssuesClosed = 0
  repos.forEach((repo) => {
    totalIssuesClosed += repo.open_issues_count
  })
  return normalizeValue(totalIssuesClosed, 0, 500)
}

function calculateVersatility(repos: GitHubRepo[]): number {
  const languages = new Set<string>()
  repos.forEach((repo) => {
    if (repo.language) {
      languages.add(repo.language)
    }
  })
  const languageCount = languages.size
  return normalizeValue(languageCount, 0, 15)
}

function calculateConsistency(user: GitHubUser): number {
  const createdDate = new Date(user.created_at)
  const now = new Date()
  const daysSinceCreation = (now.getTime() - createdDate.getTime()) / (1000 * 3600 * 24)
  const updatedDate = new Date(user.updated_at)
  const daysSinceUpdate = (now.getTime() - updatedDate.getTime()) / (1000 * 3600 * 24)
  const updateFrequency = daysSinceCreation > 0 ? daysSinceUpdate / daysSinceCreation : 1
  return Math.round((1 - Math.min(1, updateFrequency)) * 99)
}

export function mapGitHubToF1Stats(user: GitHubUser, repos: GitHubRepo[]): F1Stats {
  const speed = calculateCommitFrequency(repos)
  const power = calculateStars(repos)
  const control = calculateControl(repos)
  const strategy = normalizeValue(user.followers, 0, 10000)
  const versatility = calculateVersatility(repos)
  const consistency = calculateConsistency(user)

  return {
    speed: Math.min(99, speed),
    power,
    control,
    strategy,
    consistency,
    versatility,
  }
}

export function getTeamForUser(username: string): { name: string; color: string } {
  const hash = username
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0)
  const teamIndex = hash % F1_TEAMS.length
  return F1_TEAMS[teamIndex]
}

export function getRandomRacingNumber(): number {
  return Math.floor(Math.random() * 99) + 1
}
