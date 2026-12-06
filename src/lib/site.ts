import type { IncomingMessage } from 'http'

export const SITE_NAME = 'GitHub Grand Prix'

/** Absolute origin for og:image / share links. Prefers an explicit env var, else the request host. */
export function originFromReq(req: IncomingMessage): string {
  const fixed = process.env.NEXT_PUBLIC_SITE_URL
  if (fixed) return fixed.replace(/\/$/, '')
  const host = (req.headers['x-forwarded-host'] as string) || req.headers.host || 'localhost:3000'
  const proto = (req.headers['x-forwarded-proto'] as string) || (host.startsWith('localhost') ? 'http' : 'https')
  return `${proto.split(',')[0]}://${host}`
}

/** Accepts "@name", "github.com/name" or a full profile URL and returns the bare login. */
export function cleanLogin(input: string): string {
  return input
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^(www\.)?github\.com\//i, '')
    .replace(/^@/, '')
    .split(/[/?#\s]/)[0]
}

export function embedMarkdown(origin: string, login: string): string {
  return `[![${login}'s GitHub Grand Prix card](${origin}/api/banner/${login}.png)](${origin}/driver/${login})`
}

const LOGIN_RE = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i
export function isValidLogin(login: string): boolean {
  return LOGIN_RE.test(login)
}
