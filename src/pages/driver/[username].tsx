import type { GetServerSideProps } from 'next'
import Link from 'next/link'
import { useEffect } from 'react'
import Layout from '@/components/Layout'
import { CopyButton, EmbedSnippet, xShareUrl } from '@/components/ShareKit'
import StatBars from '@/components/StatBars'
import Telemetry from '@/components/Telemetry'
import TiltCard from '@/components/TiltCard'
import UsernameForm from '@/components/UsernameForm'
import ErrorState from '@/components/ErrorState'
import ContributionGrid from '@/components/ContributionGrid'
import Circuit from '@/components/f1/Circuit'
import Flag from '@/components/f1/Flag'
import Helmet from '@/components/f1/Helmet'
import RaceCar from '@/components/f1/RaceCar'
import TeamRadio from '@/components/f1/TeamRadio'
import Tyre, { COMPOUNDS } from '@/components/f1/Tyre'
import { GitHubError, getDriver } from '@/lib/github'
import { useGarage } from '@/lib/garage'
import { ipFromNode } from '@/lib/guard'
import { originFromReq } from '@/lib/site'
import type { Driver } from '@/lib/types'

interface Props {
  driver?: Driver
  origin: string
  error?: { status: number; message: string }
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, req, res }) => {
  const origin = originFromReq(req)
  const login = String(params?.username ?? '')
  try {
    const driver = await getDriver(login, { client: ipFromNode(req) })
    if (driver.login !== login) return { redirect: { destination: `/driver/${driver.login}`, permanent: false } }
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400')
    return { props: { driver, origin } }
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500
    res.statusCode = status === 404 || status === 400 ? 404 : status === 429 ? 429 : 500
    return { props: { origin, error: { status, message: e instanceof Error ? e.message : 'Something went wrong' } } }
  }
}

export default function DriverPage({ driver, origin, error }: Props) {
  const { me, setMe, record } = useGarage()

  useEffect(() => {
    if (driver) record(driver)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driver?.login])

  if (!driver) {
    return (
      <Layout title="Driver not found">
        <ErrorState status={error?.status ?? 500} message={error?.message ?? 'Something went wrong'} />
      </Layout>
    )
  }

  const url = `${origin}/driver/${driver.login}`
  const isMe = me?.toLowerCase() === driver.login.toLowerCase()
  const tweet = `I’m a ${driver.tier.name} on the GitHub Grand Prix — ${driver.overall} OVR, driving for ${driver.team.name}. Think you can beat me?`

  return (
    <Layout
      title={`${driver.name} — ${driver.overall} OVR ${driver.tier.name}`}
      description={`${driver.name} (@${driver.login}) races for ${driver.team.name} with a ${driver.overall} overall rating. Plays like ${driver.persona.name}. Can you beat them?`}
      image={`${origin}/api/banner/${driver.login}.png`}
    >
      <div className="mx-auto max-w-6xl px-4 pt-10">
        {/* ------------------------------ hero ------------------------------ */}
        <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[auto_1fr]">
          <div className="rise mx-auto flex justify-center">
            <TiltCard driver={driver} scale={1.08} />
          </div>

          <div className="rise" style={{ animationDelay: '80ms' }}>
            <p className="eyebrow">Season {driver.season} · Driver profile</p>
            <div className="mt-2 flex items-center gap-4">
              <div className="hidden shrink-0 sm:block">
                <Helmet color={driver.team.color} stripe={driver.tier.color} number={driver.number} size={92} />
              </div>
              <h1 className="display text-5xl leading-[0.95] sm:text-7xl">{driver.name}</h1>
            </div>
            <a href={`https://github.com/${driver.login}`} target="_blank" rel="noreferrer" className="mt-2 inline-block text-white/55 hover:text-white">
              @{driver.login} ↗
            </a>

            <div className="mt-4 flex flex-wrap gap-2">
              <span className="pill" style={{ borderColor: driver.tier.color, color: driver.tier.color }}>{driver.tier.name}</span>
              <span className="pill" style={{ borderColor: driver.team.color, color: driver.team.color }}>
                <i className="h-2 w-2 rounded-full" style={{ background: driver.team.color }} />
                {driver.team.name}
              </span>
              <span className="pill">#{driver.number}</span>
              <span className="pill" title={COMPOUNDS[driver.telemetry.form].blurb}>
                <Tyre form={driver.telemetry.form} size={20} />
                {COMPOUNDS[driver.telemetry.form].name}
              </span>
            </div>

            <p className="mt-5 max-w-xl text-lg text-white/80">
              Plays like <strong className="text-white">{driver.persona.name}</strong> — {driver.persona.tagline}
            </p>
            <p className="mt-1 max-w-xl text-sm text-white/50">
              {driver.tier.blurb} Drives for <span style={{ color: driver.team.color }}>{driver.team.name}</span> — {driver.team.tagline.toLowerCase()}.
            </p>

            {driver.approximate && (
              <p className="mt-4 flex max-w-xl items-start gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-sm text-yellow-200">
                <span className="mt-0.5 shrink-0"><Flag kind="yellow" size={22} /></span>
                <span>Yellow flag — estimated rating: this server has no GitHub token, so activity is extrapolated from recent public events. Add a
                <code className="mx-1">GITHUB_TOKEN</code>for exact numbers, including private contributions.</span>
              </p>
            )}

            <div className="mt-6 max-w-xl">
              <TeamRadio driver={driver} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href={`/api/card/${driver.login}?download=1`} className="btn-primary" download>
                Download card
              </a>
              <CopyButton text={url} label="Copy link" />
              <a href={xShareUrl(tweet, url)} target="_blank" rel="noreferrer" className="btn-ghost">
                Share on X
              </a>
              {isMe ? (
                <span className="btn-ghost cursor-default !border-green-500/40 text-green-300">✓ This is you</span>
              ) : (
                <button type="button" className="btn-ghost" onClick={() => setMe(driver.login)}>
                  This is me
                </button>
              )}
            </div>

            <div className="panel mt-7 max-w-xl p-4">
              <p className="display text-lg">⚔ Challenge a rival</p>
              <p className="mb-3 text-sm text-white/50">Settle it head-to-head. The result gets its own shareable link.</p>
              <UsernameForm target={(rival) => `/vs/${driver.login}/${rival}`} placeholder="Rival’s username" cta="Race" />
              {me && !isMe && (
                <Link href={`/vs/${me}/${driver.login}`} className="mt-3 inline-block text-sm text-f1-red hover:underline">
                  or race @{me} against {driver.login} →
                </Link>
              )}
            </div>
          </div>
        </section>

        {/* --------------------------- breakdown etc. --------------------------- */}
        <div className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <section className="panel p-6 lg:col-span-3">
            <h2 className="stripe-title mb-6">Rating breakdown</h2>
            <StatBars driver={driver} />
            <p className="mt-6 text-xs text-white/40">
              Every rating is curved on a log scale — early progress counts the most. <Link href="/how-it-works" className="underline hover:text-white">Read the rulebook</Link>.
            </p>
          </section>

          <div className="flex flex-col gap-6 lg:col-span-2">
            <section className="panel p-6">
              <h2 className="stripe-title mb-5">Fastest way up</h2>
              {driver.tips.length ? (
                <ol className="space-y-3">
                  {driver.tips.map((t, i) => (
                    <li key={i} className="flex gap-3 text-sm text-white/80">
                      <span className="display flex h-7 w-7 shrink-0 items-center justify-center rounded bg-f1-red text-base">{i + 1}</span>
                      <span>{t.text}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-sm text-white/60">You’re maxed out in everything we can measure. Go win some races.</p>
              )}
            </section>

            <section className="panel p-6">
              <h2 className="stripe-title mb-5">Trophy cabinet</h2>
              {driver.badges.length ? (
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {driver.badges.map((b) => (
                    <li key={b.id} className="rounded-lg border border-white/10 bg-black/30 px-3 py-2">
                      <p className="display text-lg leading-tight">🏆 {b.name}</p>
                      <p className="text-xs text-white/50">{b.description}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-white/60">No trophies yet. Land some PRs, review some code, and keep a streak going.</p>
              )}
            </section>
          </div>
        </div>

        <section className="panel mt-6 p-6">
          <h2 className="stripe-title mb-1">Season calendar</h2>
          <p className="mb-5 text-sm text-white/55">Your GitHub contribution graph, as a race season — every square is a lap.</p>
          <ContributionGrid driver={driver} />
        </section>

        <section className="panel relative mt-6 overflow-hidden p-6">
          <Circuit variant={driver.number % 3} color={driver.team.color} className="pointer-events-none absolute -right-6 -top-8 hidden w-[260px] opacity-70 md:block" dur={7 + (driver.number % 5)} />
          <h2 className="stripe-title mb-5">Telemetry · last 12 months</h2>
          <Telemetry driver={driver} />
        </section>

        {/* ------------------------------ network ------------------------------ */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="panel relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -bottom-2 -right-10 opacity-90">
              <RaceCar color={driver.team.color} accent={driver.tier.color} number={driver.number} width={300} />
            </div>
            <h2 className="stripe-title mb-2">Your grid</h2>
            <p className="mb-5 text-sm text-white/60">
              See where you’d qualify among the {driver.following.toLocaleString()} developers you follow — with live gaps, intervals and a constructors’ championship.
            </p>
            <Link href={`/grid/${driver.login}`} className="btn-primary relative z-10">
              Open the grid
            </Link>
            <div className="h-16" />
          </section>

          <section className="panel p-6">
            <h2 className="stripe-title mb-5">Put it on your profile</h2>
            <EmbedSnippet origin={origin} login={driver.login} />
          </section>
        </div>
      </div>
    </Layout>
  )
}
