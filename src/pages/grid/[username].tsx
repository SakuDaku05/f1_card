import type { GetServerSideProps } from 'next'
import Link from 'next/link'
import ErrorState from '@/components/ErrorState'
import Layout from '@/components/Layout'
import { Constructors, TimingTower } from '@/components/TimingTower'
import { buildConstructors, buildStandings, type ConstructorStanding, type Standing } from '@/lib/compare'
import { GitHubError, getGrid } from '@/lib/github'
import { ipFromNode } from '@/lib/guard'
import { originFromReq } from '@/lib/site'
import type { Driver } from '@/lib/types'

interface Props {
  me?: Driver
  standings?: Standing[]
  constructors?: ConstructorStanding[]
  origin: string
  error?: { status: number; message: string }
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, req, res }) => {
  const origin = originFromReq(req)
  try {
    const { me, others } = await getGrid(String(params?.username), 24, { client: ipFromNode(req) })
    const all = [me, ...others]
    res.setHeader('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=86400')
    return { props: { me, standings: buildStandings(all), constructors: buildConstructors(all), origin } }
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500
    res.statusCode = status === 404 || status === 400 ? 404 : status === 501 ? 501 : status === 429 ? 429 : 500
    return { props: { origin, error: { status, message: e instanceof Error ? e.message : 'Something went wrong' } } }
  }
}

export default function GridPage({ me, standings, constructors, origin, error }: Props) {
  if (!me || !standings || !constructors) {
    return (
      <Layout title="The Grid">
        <ErrorState status={error?.status ?? 500} message={error?.message ?? 'Something went wrong'} />
      </Layout>
    )
  }

  const idx = standings.findIndex((s) => s.driver.login.toLowerCase() === me.login.toLowerCase())
  const mine = standings[idx]
  const ahead = idx > 0 ? standings[idx - 1] : null
  const behind = idx < standings.length - 1 ? standings[idx + 1] : null
  const alone = standings.length < 2

  return (
    <Layout
      title={`${me.name}’s grid`}
      description={`${me.name} qualifies P${mine.position} of ${standings.length} on their GitHub grid. See where you’d line up.`}
      image={`${origin}/api/banner/${me.login}.png`}
    >
      <div className="mx-auto max-w-6xl px-4 pt-10">
        <p className="eyebrow">The Grid · Season {me.season}</p>
        <h1 className="display mt-2 text-5xl sm:text-6xl">
          {me.name}’s <span className="text-f1-red">grid</span>
        </h1>
        <p className="mt-3 max-w-2xl text-white/65">
          Everyone @{me.login} follows, rated by the exact same rules. Intervals show the rating gap to the car ahead — close the gap by{' '}
          <Link href={`/driver/${me.login}`} className="underline hover:text-white">shipping more</Link>.
        </p>

        {alone ? (
          <div className="panel mt-10 p-10 text-center">
            <p className="display text-3xl">An empty grid</p>
            <p className="mt-2 text-white/60">@{me.login} doesn’t follow anyone yet. Follow some developers on GitHub and come back to see where you qualify.</p>
          </div>
        ) : (
          <>
            <section className="mt-8 grid gap-4 sm:grid-cols-3">
              <Summary label="You qualify" value={`P${mine.position}`} sub={`of ${standings.length} drivers`} accent />
              <Summary
                label="Car ahead"
                value={ahead ? `+${ahead.driver.overall - me.overall}` : '—'}
                sub={ahead ? `${ahead.driver.name}` : 'You’re on pole!'}
                href={ahead ? `/vs/${me.login}/${ahead.driver.login}` : undefined}
              />
              <Summary
                label="Car behind"
                value={behind ? `-${me.overall - behind.driver.overall}` : '—'}
                sub={behind ? `${behind.driver.name}` : 'Nobody to catch you'}
                href={behind ? `/vs/${me.login}/${behind.driver.login}` : undefined}
              />
            </section>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
              <section>
                <h2 className="stripe-title mb-4">Timing tower</h2>
                <TimingTower standings={standings} meLogin={me.login} />
                <p className="mt-3 text-xs text-white/40">Showing up to 24 followed accounts. Tyres show form: S soft (hot) · M medium (steady) · H hard (cold).</p>
              </section>
              <section>
                <h2 className="stripe-title mb-4">Constructors’</h2>
                <Constructors standings={constructors} />
                <p className="mt-3 text-xs text-white/40">Team points are the sum of its two best drivers — just like the real championship. Your team is set by your main language.</p>
              </section>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}

function Summary({ label, value, sub, accent, href }: { label: string; value: string; sub: string; accent?: boolean; href?: string }) {
  const body = (
    <div className={`panel h-full p-5 transition ${href ? 'hover:border-white/30' : ''} ${accent ? '!border-f1-red/50 !bg-f1-red/10' : ''}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/40">{label}</p>
      <p className="display mt-1 text-5xl tabular-nums">{value}</p>
      <p className="mt-1 truncate text-sm text-white/55">{sub}{href ? ' · race →' : ''}</p>
    </div>
  )
  return href ? <Link href={href}>{body}</Link> : body
}
