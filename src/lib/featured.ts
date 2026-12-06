import { dataSourceMode, getDriver } from './github'
import type { Driver } from './types'

/**
 * Well-known open-source developers shown on the home page as real, live example cards.
 * Public data only, rated by the same rules as everyone else. Edit freely — and if someone asks to
 * be removed, just delete their login.
 */
export const FEATURED = ['torvalds', 'sindresorhus', 'gaearon', 'ThePrimeagen', 't3dotgg', 'yyx990803', 'tj', 'antirez']

/**
 * Called from getStaticProps with a 24h revalidate, so the whole featured row costs ~8 GitHub
 * lookups per day regardless of traffic. Returns [] when there is no token (or mock mode) so the
 * page falls back to illustrative cards instead of burning the unauthenticated 60/hour budget.
 */
export async function getFeatured(): Promise<Driver[]> {
  if (dataSourceMode() !== 'graphql') return []
  const results = await Promise.allSettled(FEATURED.map((login) => getDriver(login)))
  return results
    .flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))
    .sort((a, b) => b.overall - a.overall)
}
