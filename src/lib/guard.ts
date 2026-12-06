import type { IncomingMessage } from 'http'

/*
 * Protects the shared GitHub token. Edge-safe (no Node APIs).
 *
 * The token's real constraint is GitHub's hourly quota (5,000 GraphQL points/hour), shared by
 * every visitor. Three layers keep it from being drained:
 *   1. Cache: profiles are cached (here, in the CDN via s-maxage, and stale data is served on errors).
 *   2. Per-visitor limits on *uncached* lookups, so one person or bot can't burn the budget.
 *   3. A budget guard that reads GitHub's own remaining-quota headers and stops starting new
 *      lookups before the quota hits zero, leaving headroom for cached traffic.
 *
 * State is per server instance (in-memory). On serverless that is "best effort"; for hard global
 * limits back it with Redis/KV (see README → "Deploying publicly").
 */

export class GitHubError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

/* ----------------------------- quota budget ------------------------------ */

const budget = { remaining: Number.POSITIVE_INFINITY, resetAt: 0 }

/** Call with every GitHub API response so we always know how much quota is left. */
export function noteQuota(headers: Headers): void {
  const remaining = headers.get('x-ratelimit-remaining')
  const reset = headers.get('x-ratelimit-reset')
  if (remaining !== null) budget.remaining = Number(remaining)
  if (reset !== null) budget.resetAt = Number(reset) * 1000
}

export function quotaStatus() {
  const live = Date.now() < budget.resetAt
  return { remaining: live ? budget.remaining : Number.POSITIVE_INFINITY, resetAt: budget.resetAt }
}

/** Throws if fewer than `reserve` points remain in the current window. */
export function ensureQuota(reserve: number): void {
  const { remaining, resetAt } = quotaStatus()
  if (remaining < reserve) {
    const when = new Date(resetAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZoneName: 'short' })
    throw new GitHubError(429, `We’ve used up this hour’s GitHub quota. New lookups resume around ${when}; profiles seen recently still work.`)
  }
}

/* ------------------------- per-visitor rate limits ------------------------- */

export type Bucket = 'page' | 'image' | 'grid'

/** Uncached lookups allowed per visitor per window. Images are looser: GitHub's image proxy shares IPs. */
const LIMITS: Record<Bucket, number> = { page: 20, image: 150, grid: 4 }
const WINDOW_MS = 10 * 60 * 1000

const hits = new Map<string, { n: number; resetAt: number }>()

export function checkLimit(client: string | undefined, bucket: Bucket): void {
  // Don't throttle yourself while developing.
  if (!client || process.env.NODE_ENV !== 'production') return
  const key = `${bucket}:${client}`
  const now = Date.now()
  const entry = hits.get(key)
  if (!entry || entry.resetAt < now) {
    if (hits.size > 5000) for (const [k, v] of hits) if (v.resetAt < now) hits.delete(k)
    hits.set(key, { n: 1, resetAt: now + WINDOW_MS })
    return
  }
  entry.n++
  if (entry.n > LIMITS[bucket]) {
    const mins = Math.max(1, Math.ceil((entry.resetAt - now) / 60000))
    throw new GitHubError(429, `You’re going fast! Fresh lookups are limited — try again in about ${mins} min. Cards you’ve already opened still load instantly.`)
  }
}

/* ------------------------------ client identity ------------------------------ */

export function ipFromHeaders(h: Headers): string | undefined {
  return h.get('x-forwarded-for')?.split(',')[0].trim() || h.get('x-real-ip') || undefined
}

export function ipFromNode(req: IncomingMessage): string | undefined {
  const xf = req.headers['x-forwarded-for']
  const first = (Array.isArray(xf) ? xf[0] : xf)?.split(',')[0].trim()
  return first || (req.headers['x-real-ip'] as string | undefined) || req.socket?.remoteAddress
}

export interface LookupOpts {
  client?: string
  bucket?: Bucket
}
