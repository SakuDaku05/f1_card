export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((word) => word[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export function getStatColor(value: number): string {
  if (value >= 85) return '#10b981' // green
  if (value >= 70) return '#3b82f6' // blue
  if (value >= 50) return '#f59e0b' // amber
  return '#ef4444' // red
}

export function getTeamLogoUrl(teamName: string): string {
  const logos: Record<string, string> = {
    Ferrari: '/logos/ferrari.svg',
    Mercedes: '/logos/mercedes.svg',
    McLaren: '/logos/mclaren.svg',
    'Red Bull': '/logos/redbull.svg',
    Alpine: '/logos/alpine.svg',
    'Aston Martin': '/logos/astonmartin.svg',
  }
  return logos[teamName] || '/logos/default.svg'
}

export function calculateAverageSpeed(speeds: number[]): number {
  if (speeds.length === 0) return 0
  return Math.round(speeds.reduce((a, b) => a + b) / speeds.length)
}

export function getDaysSince(date: string): number {
  const past = new Date(date).getTime()
  const now = new Date().getTime()
  return Math.floor((now - past) / (1000 * 3600 * 24))
}

export function isRecentActivity(date: string, days: number = 30): boolean {
  return getDaysSince(date) < days
}

export function truncateString(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3) + '...'
}

export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function getContrastColor(hexColor: string): 'white' | 'black' {
  const hex = hexColor.replace('#', '')
  const r = parseInt(hex.slice(0, 2), 16)
  const g = parseInt(hex.slice(2, 4), 16)
  const b = parseInt(hex.slice(4, 6), 16)
  const brightness = (r * 299 + g * 587 + b * 114) / 1000
  return brightness > 128 ? 'black' : 'white'
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let lastRun = 0
  return (...args: Parameters<T>) => {
    const now = Date.now()
    if (now - lastRun >= limit) {
      func(...args)
      lastRun = now
    }
  }
}
