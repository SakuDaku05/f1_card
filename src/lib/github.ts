import type { Driver, RawProfile } from './types'
import { buildDriver } from './scoring'
import { mockFollowing, mockProfile } from './mock'
import { isValidLogin } from './site'
import { GitHubError, checkLimit, ensureQuota, noteQuota, type LookupOpts } from './guard'

export { GitHubError }

/*
 * Edge-safe: only uses fetch, so the same code serves API routes, getServerSideProps and
 * the image-generation routes.
 */

const TOKEN = () => process.env.GITHUB_TOKEN
const MOCK = () => process.env.GITHUB_MOCK === '1'


/* ------------------------------ tiny TTL cache ----------------------------- */

const TTL_MS = 60 * 60 * 1000
const cache = new Map<string, { at: number; value: Driver }>()
const inflight = new Map<string, Promise<Driver>>()

/**
 * Cache-first. `preflight` (rate limits / quota budget) only runs on a miss, and if it or the load
 * fails we serve the expired copy rather than an error — stale data beats a broken page.
 */
function remember(key: string, load: () => Promise<Driver>, preflight?: () => void): Promise<Driver> {
  const hit = cache.get(key)
  if (hit && Date.now() - hit.at < TTL_MS) return Promise.resolve(hit.value)
  const pending = inflight.get(key)
  if (pending) return pending
  try {
    preflight?.()
  } catch (e) {
    return hit ? Promise.resolve(hit.value) : Promise.reject(e)
  }
  const p = load()
    .catch((e) => {
      if (hit) return hit.value
      throw e
    })
    .then((value) => {
      if (cache.size > 500) cache.delete(cache.keys().next().value as string)
      cache.set(key, { at: Date.now(), value })
      return value
    })
    .finally(() => inflight.delete(key))
  inflight.set(key, p)
  return p
}

/* --------------------------------- GraphQL --------------------------------- */

const USER_FIELDS = `
  login name avatarUrl createdAt bio
  followers { totalCount }
  following { totalCount }
  organizations { totalCount }
  repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100, orderBy: { field: STARGAZERS, direction: DESC }) {
    nodes { name stargazerCount forkCount pushedAt primaryLanguage { name } }
  }
  merged: pullRequests(states: MERGED) { totalCount }
  closed: pullRequests(states: CLOSED) { totalCount }
  contributionsCollection {
    totalCommitContributions
    totalIssueContributions
    totalPullRequestContributions
    totalPullRequestReviewContributions
    contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    pullRequestContributionsByRepository(maxRepositories: 100) {
      repository { owner { login } }
      contributions { totalCount }
    }
  }
`

interface GqlUser {
  login: string
  name: string | null
  avatarUrl: string
  createdAt: string
  bio: string | null
  followers: { totalCount: number }
  following: { totalCount: number }
  organizations: { totalCount: number }
  repositories: { nodes: { name: string; stargazerCount: number; forkCount: number; pushedAt: string; primaryLanguage: { name: string } | null }[] }
  merged: { totalCount: number }
  closed: { totalCount: number }
  contributionsCollection: {
    totalCommitContributions: number
    totalIssueContributions: number
    totalPullRequestContributions: number
    totalPullRequestReviewContributions: number
    contributionCalendar: { totalContributions: number; weeks: { contributionDays: { date: string; contributionCount: number }[] }[] }
    pullRequestContributionsByRepository: { repository: { owner: { login: string } }; contributions: { totalCount: number } }[]
  }
}

async function gql<T>(query: string, variables: Record<string, unknown> = {}): Promise<{ data: T | null; errors?: { type?: string; message: string }[] }> {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { Authorization: `bearer ${TOKEN()}`, 'Content-Type': 'application/json', 'User-Agent': 'f1-github-cards' },
    body: JSON.stringify({ query, variables }),
  })
  noteQuota(res.headers)
  if (res.status === 401) throw new GitHubError(500, 'GitHub token is invalid')
  if (res.status === 403 || res.status === 429) throw new GitHubError(429, 'GitHub rate limit hit — try again shortly')
  if (!res.ok) throw new GitHubError(502, `GitHub responded with ${res.status}`)
  const json = await res.json()
  if (json.errors?.some((e: { type?: string; message: string }) => /rate limit/i.test(e.message))) {
    throw new GitHubError(429, 'GitHub rate limit hit — try again shortly')
  }
  return json
}

function fromGql(u: GqlUser): RawProfile {
  const cc = u.contributionsCollection
  const calendar = cc.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .map((d) => ({ date: d.date, count: d.contributionCount }))
  const me = u.login.toLowerCase()
  const external = cc.pullRequestContributionsByRepository.filter((r) => r.repository.owner.login.toLowerCase() !== me)
  return {
    login: u.login,
    name: u.name,
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
    bio: u.bio,
    followers: u.followers.totalCount,
    following: u.following.totalCount,
    orgs: u.organizations.totalCount,
    repos: u.repositories.nodes.map((r) => ({
      name: r.name,
      stars: r.stargazerCount,
      forks: r.forkCount,
      language: r.primaryLanguage?.name ?? null,
      pushedAt: r.pushedAt,
    })),
    mergedPRs: u.merged.totalCount,
    closedPRs: u.closed.totalCount,
    contrib: {
      commits: cc.totalCommitContributions,
      issues: cc.totalIssueContributions,
      prs: cc.totalPullRequestContributions,
      reviews: cc.totalPullRequestReviewContributions,
      total: cc.contributionCalendar.totalContributions,
    },
    externalPRs: external.reduce((s, r) => s + r.contributions.totalCount, 0),
    externalRepos: external.length,
    calendar,
    spanDays: calendar.length,
    source: 'graphql',
    approximate: false,
  }
}

async function fetchGraphql(login: string): Promise<RawProfile> {
  const { data, errors } = await gql<{ user: GqlUser | null }>(
    `query($login: String!) { user(login: $login) { ${USER_FIELDS} } }`,
    { login },
  )
  if (!data?.user) {
    if (errors?.some((e) => e.type === 'NOT_FOUND') || !errors) throw new GitHubError(404, `No GitHub user named “${login}”`)
    throw new GitHubError(502, errors[0].message)
  }
  return fromGql(data.user)
}

/* ---------------------------------- REST ----------------------------------- */

async function rest<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'f1-github-cards' }
  if (TOKEN()) headers.Authorization = `Bearer ${TOKEN()}`
  const res = await fetch(`https://api.github.com${path}`, { headers })
  noteQuota(res.headers)
  if (res.status === 404) throw new GitHubError(404, 'No such GitHub user')
  if (res.status === 403 || res.status === 429) {
    throw new GitHubError(429, 'GitHub rate limit hit. Add a GITHUB_TOKEN to the server to lift it.')
  }
  if (!res.ok) throw new GitHubError(502, `GitHub responded with ${res.status}`)
  return res.json() as Promise<T>
}

interface RestEvent {
  type: string
  created_at: string
  repo: { name: string }
  payload: { size?: number; action?: string; pull_request?: { merged?: boolean } }
}

/**
 * Degraded path for servers without a token: public profile + repos + the last ~300 public events.
 * Everything derived from events is extrapolated and flagged `approximate`.
 */
async function fetchRest(login: string): Promise<RawProfile> {
  const [user, repos, ev1, ev2, ev3, merged, closed] = await Promise.all([
    rest<{ login: string; name: string | null; avatar_url: string; created_at: string; bio: string | null; followers: number; following: number }>(`/users/${login}`),
    rest<{ name: string; stargazers_count: number; forks_count: number; language: string | null; pushed_at: string; fork: boolean }[]>(`/users/${login}/repos?per_page=100&sort=pushed`),
    rest<RestEvent[]>(`/users/${login}/events/public?per_page=100&page=1`).catch(() => []),
    rest<RestEvent[]>(`/users/${login}/events/public?per_page=100&page=2`).catch(() => []),
    rest<RestEvent[]>(`/users/${login}/events/public?per_page=100&page=3`).catch(() => []),
    rest<{ total_count: number }>(`/search/issues?q=${encodeURIComponent(`author:${login} type:pr is:merged`)}&per_page=1`).catch(() => ({ total_count: 0 })),
    rest<{ total_count: number }>(`/search/issues?q=${encodeURIComponent(`author:${login} type:pr is:closed is:unmerged`)}&per_page=1`).catch(() => ({ total_count: 0 })),
  ])

  const events = [...ev1, ...ev2, ...ev3]
  const now = Date.now()
  const oldest = events.length ? Math.min(...events.map((e) => new Date(e.created_at).getTime())) : now
  // If we hit the 300-event cap the window is shorter than 90 days.
  const spanDays = Math.max(14, Math.min(90, Math.ceil((now - oldest) / 86_400_000) + 1))

  const perDay = new Map<string, number>()
  let reviews = 0
  const externalRepos = new Set<string>()
  let externalPRs = 0
  for (const e of events) {
    const day = e.created_at.slice(0, 10)
    const weight = e.type === 'PushEvent' ? Math.min(20, e.payload.size ?? 1) : 1
    perDay.set(day, (perDay.get(day) ?? 0) + weight)
    if (e.type === 'PullRequestReviewEvent') reviews++
    if (e.type === 'PullRequestEvent' && e.payload.action === 'opened' && !e.repo.name.toLowerCase().startsWith(`${login.toLowerCase()}/`)) {
      externalPRs++
      externalRepos.add(e.repo.name)
    }
  }
  const calendar: { date: string; count: number }[] = []
  for (let i = spanDays - 1; i >= 0; i--) {
    const date = new Date(now - i * 86_400_000).toISOString().slice(0, 10)
    calendar.push({ date, count: perDay.get(date) ?? 0 })
  }
  const total = calendar.reduce((s, d) => s + d.count, 0)

  const owned = repos.filter((r) => !r.fork).sort((a, b) => b.stargazers_count - a.stargazers_count)
  return {
    login: user.login,
    name: user.name,
    avatarUrl: user.avatar_url,
    createdAt: user.created_at,
    bio: user.bio,
    followers: user.followers,
    following: user.following,
    orgs: 0,
    repos: owned.map((r) => ({ name: r.name, stars: r.stargazers_count, forks: r.forks_count, language: r.language, pushedAt: r.pushed_at })),
    mergedPRs: merged.total_count,
    closedPRs: closed.total_count,
    contrib: { commits: total, issues: 0, prs: 0, reviews, total },
    externalPRs,
    externalRepos: externalRepos.size,
    calendar,
    spanDays,
    source: 'rest',
    approximate: true,
  }
}

/* --------------------------------- Public ---------------------------------- */

export function dataSourceMode(): 'mock' | 'graphql' | 'rest' {
  if (MOCK()) return 'mock'
  return TOKEN() ? 'graphql' : 'rest'
}

export function getDriver(login: string, opts: LookupOpts = {}): Promise<Driver> {
  if (!isValidLogin(login)) return Promise.reject(new GitHubError(400, 'That doesn’t look like a GitHub username'))
  const preflight = () => {
    if (dataSourceMode() === 'mock') return
    checkLimit(opts.client, opts.bucket ?? 'page')
    ensureQuota(150) // keep a reserve so cached traffic and the Grid can still work
  }
  return remember(login.toLowerCase(), async () => {
    const mode = dataSourceMode()
    if (mode === 'mock') return buildDriver(mockProfile(login))
    if (mode === 'graphql') {
      try {
        return buildDriver(await fetchGraphql(login))
      } catch (e) {
        // A bad/expired token shouldn't take the whole site down.
        if (e instanceof GitHubError && e.status === 500) return buildDriver(await fetchRest(login))
        throw e
      }
    }
    return buildDriver(await fetchRest(login))
  }, preflight)
}

/**
 * The "Grid": a user's GitHub neighbourhood, rated with the same rules as everyone else.
 * Needs a token (or mock mode) — rating dozens of strangers over unauthenticated REST isn't feasible.
 */
export async function getGrid(login: string, size = 24, opts: LookupOpts = {}): Promise<{ me: Driver; others: Driver[] }> {
  const me = await getDriver(login, opts)
  const mode = dataSourceMode()
  if (mode === 'rest') throw new GitHubError(501, 'The Grid needs a GITHUB_TOKEN configured on the server.')

  if (mode === 'mock') {
    const names = mockFollowing(login, size)
    return { me, others: await Promise.all(names.map((n) => getDriver(n))) }
  }

  // The Grid is the expensive feature (up to ~4 queries), so it needs more headroom and a stricter limit.
  checkLimit(opts.client, 'grid')
  ensureQuota(1000)

  const list = await gql<{ user: { following: { nodes: { login: string }[] } } | null }>(
    `query($login: String!, $n: Int!) { user(login: $login) { following(first: $n) { nodes { ... on User { login } } } } }`,
    { login, n: size },
  )
  const logins = (list.data?.user?.following.nodes ?? []).map((n) => n.login).filter(Boolean)

  const others: Driver[] = []
  const missing: string[] = []
  for (const l of logins) {
    const hit = cache.get(l.toLowerCase())
    if (hit && Date.now() - hit.at < TTL_MS) others.push(hit.value)
    else missing.push(l)
  }

  // Batch uncached profiles into aliased queries (8 per request keeps payloads sane).
  const chunks: string[][] = []
  for (let i = 0; i < missing.length; i += 8) chunks.push(missing.slice(i, i + 8))
  await Promise.all(
    chunks.map(async (chunk) => {
      const vars = Object.fromEntries(chunk.map((l, i) => [`l${i}`, l]))
      const decl = chunk.map((_, i) => `$l${i}: String!`).join(', ')
      const body = chunk.map((_, i) => `u${i}: user(login: $l${i}) { ${USER_FIELDS} }`).join('\n')
      const { data } = await gql<Record<string, GqlUser | null>>(`query(${decl}) { ${body} }`, vars)
      chunk.forEach((_, i) => {
        const u = data?.[`u${i}`]
        if (!u) return
        const driver = buildDriver(fromGql(u))
        cache.set(driver.login.toLowerCase(), { at: Date.now(), value: driver })
        others.push(driver)
      })
    }),
  )

  const seen = new Set([me.login.toLowerCase()])
  return {
    me,
    others: others.filter((d) => !seen.has(d.login.toLowerCase()) && seen.add(d.login.toLowerCase())),
  }
}
