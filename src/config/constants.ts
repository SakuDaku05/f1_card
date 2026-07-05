export const APP_NAME = 'F1 GitHub Card Generator'
export const APP_DESCRIPTION = 'Transform your GitHub stats into a Formula 1-styled driver card'

export const GITHUB_API_BASE = process.env.NEXT_PUBLIC_GITHUB_API_URL || 'https://api.github.com'

export const API_ENDPOINTS = {
  GITHUB_STATS: '/api/github-stats',
  GITHUB_USER: '/user',
  GITHUB_REPOS: '/user/repos',
}

export const F1_TEAMS = [
  { name: 'Ferrari', color: '#E8001F' },
  { name: 'Mercedes', color: '#00D4FF' },
  { name: 'McLaren', color: '#FF8700' },
  { name: 'Red Bull', color: '#0600EF' },
  { name: 'Alpine', color: '#0082FA' },
  { name: 'Aston Martin', color: '#006C43' },
]

export const STAT_NAMES = {
  SPEED: 'SPEED',
  POWER: 'POWER',
  CONTROL: 'CONTROL',
  STRATEGY: 'STRATEGY',
  CONSISTENCY: 'CONSISTENCY',
  VERSATILITY: 'VERSATILITY',
} as const

export const STAT_DESCRIPTIONS = {
  SPEED: 'Lap pace, coding velocity',
  POWER: 'Horsepower, recognition',
  CONTROL: 'Precision, handling',
  STRATEGY: 'Team play, racecraft',
  CONSISTENCY: 'Reliability across seasons',
  VERSATILITY: 'Adaptability across tracks',
} as const

export const STAT_RANGES = {
  SPEED: { min: 0, max: 100 },
  POWER: { min: 0, max: 5000 },
  CONTROL: { min: 0, max: 500 },
  STRATEGY: { min: 0, max: 10000 },
  CONSISTENCY: { min: 0, max: 100 },
  VERSATILITY: { min: 0, max: 15 },
} as const

export const CARD_DIMENSIONS = {
  WIDTH: 800,
  HEIGHT: 1000,
} as const

export const CANVAS_COLORS = {
  BACKGROUND_START: '#15151E',
  BACKGROUND_END: '#1a1a24',
  TEXT_PRIMARY: '#FFFFFF',
  TEXT_SECONDARY: '#888888',
  TEXT_TERTIARY: '#666666',
  GRID_LIGHT: '#444444',
  GRID_DARK: 'rgba(255, 255, 255, 0.05)',
  GRID_MEDIUM: 'rgba(255, 255, 255, 0.1)',
} as const

export const ANIMATION_DURATION = {
  FAST: 200,
  NORMAL: 300,
  SLOW: 500,
} as const

export const GITHUB_RATE_LIMITS = {
  UNAUTHENTICATED: 60,
  AUTHENTICATED: 5000,
} as const

export const MAX_REPOS_TO_FETCH = 100

export const ERROR_MESSAGES = {
  USER_NOT_FOUND: 'User not found. Please check the username and try again.',
  API_ERROR: 'Failed to fetch GitHub data. Please try again later.',
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_USERNAME: 'Please enter a valid GitHub username.',
  EXPORT_ERROR: 'Failed to export card. Please try again.',
  SHARE_ERROR: 'Sharing is not supported on this browser.',
} as const

export const SUCCESS_MESSAGES = {
  CARD_GENERATED: 'Card generated successfully!',
  CARD_DOWNLOADED: 'Card downloaded successfully!',
  CARD_SHARED: 'Card shared successfully!',
} as const

export const SOCIAL_PLATFORMS = [
  { name: 'Twitter', icon: '𝕏', url: 'https://twitter.com/intent/tweet' },
  { name: 'LinkedIn', icon: 'in', url: 'https://www.linkedin.com/sharing/share-offsite/' },
  { name: 'Facebook', icon: 'f', url: 'https://www.facebook.com/sharer/sharer.php' },
  { name: 'Reddit', icon: 'r', url: 'https://reddit.com/submit' },
] as const

export const METRICS = {
  COMMIT_FREQUENCY: 'commit_frequency',
  STARS: 'stars',
  ISSUES_CLOSED: 'issues_closed',
  FOLLOWERS: 'followers',
  LANGUAGES: 'languages',
  CONSISTENCY: 'consistency',
} as const
