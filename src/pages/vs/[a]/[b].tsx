import type { GetServerSideProps } from 'next'
import Link from 'next/link'
import { useEffect } from 'react'
import ErrorState from '@/components/ErrorState'
import Flag from '@/components/f1/Flag'
import Layout from '@/components/Layout'
import { CopyButton, xShareUrl } from '@/components/ShareKit'
import TiltCard from '@/components/TiltCard'
import UsernameForm from '@/components/UsernameForm'
import { headToHead, type HeadToHead } from '@/lib/compare'
import { useGarage } from '@/lib/garage'
import { GitHubError, getDriver } from '@/lib/github'
import { ipFromNode } from '@/lib/guard'
import { originFromReq } from '@/lib/site'
import type { Driver } from '@/lib/types'

interface Props {
  a?: Driver
  b?: Driver
  result?: HeadToHead
  origin: string
  error?: { status: number; message: string }
}

export const getServerSideProps: GetServerSideProps<Props> = async ({ params, req, res }) => {
  const origin = originFromReq(req)
  try {
    const opts = { client: ipFromNode(req) }
    const [a, b] = await Promise.all([getDriver(String(params?.a), opts), getDriver(String(params?.b), opts)])
    res.setHeader('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=86400')
    return { props: { a, b, result: headToHead(a, b), origin } }
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500
    res.statusCode = status === 404 || status === 400 ? 404 : status === 429 ? 429 : 500
    return { props: { origin, error: { status, message: e instanceof Error ? e.message : 'Something went wrong' } } }
  }
}

export default function VsPage({ a, b, result, origin, error }: Props) {
  const { record, me } = useGarage()
  useEffect(() => {
    if (a) record(a)
    if (b) record(b)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.login, b?.login])

  if (!a || !b || !result) {
    return (
      <Layout title="Head to head">
        <ErrorState status={error?.status ?? 500} message={error?.message ?? 'Something went wrong'} />
      </Layout>
    )
  }

  const url = `${origin}/vs/${a.login}/${b.login}`
  const winner = result.winner === 'a' ? a : result.winner === 'b' ? b : null
  const tweet = winner
    ? `${a.name} ${result.aWins}–${result.bWins} ${b.name} on the GitHub Grand Prix. ${winner.name} wins by ${result.gap} overall. Think you can do better?`
    : `${a.name} vs ${b.name} on the GitHub Grand Prix ended in a dead heat.`

  return (
    <Layout
      title={`${a.name} vs ${b.name}`}
      description={`${a.name} (${a.overall}) vs ${b.name} (${b.overall}) — head-to-head on the GitHub Grand Prix. ${result.verdict}`}
      image={`${origin}/api/vs?a=${a.login}&b=${b.login}`}
    >
      <div className="mx-auto max-w-6xl px-4 pt-10">
        <div className="text-center">
          <p className="eyebrow">Head to head</p>
          <h1 className="display mt-2 text-4xl sm:text-6xl">
            {a.name} <span className="text-f1-red">vs</span> {b.name}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-white/70">{result.verdict}</p>
        </div>

        <section className="mt-10 grid items-start gap-8 lg:grid-cols-[auto_1fr_auto]">
          <div className={`mx-auto transition ${result.winner === 'b' ? 'opacity-70' : ''}`}>
            <TiltCard driver={a} scale={0.9} />
            <Podium driver={a} won={result.winner === 'a'} draw={result.winner === 'draw'} />
          </div>

          <div className="panel order-last p-5 lg:order-none">
            <div className="mb-4 text-center">
              <p className="display text-7xl tabular-nums leading-none sm:text-8xl">
                <span className={result.winner === 'a' ? 'text-white' : 'text-white/50'}>{result.aWins}</span>
                <span className="mx-2 text-white/30">–</span>
                <span className={result.winner === 'b' ? 'text-white' : 'text-white/50'}>{result.bWins}</span>
              </p>
              <p className="mt-1 text-xs uppercase tracking-[0.25em] text-white/40">
                stat duels won{result.draws ? ` · ${result.draws} tied` : ''}
              </p>
            </div>

            <ul className="space-y-3">
              {result.duels.map((d) => (
                <li key={d.key}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className={`display w-10 text-xl tabular-nums ${d.winner === 'a' ? 'text-white' : 'text-white/40'}`}>{d.a}</span>
                    <span className="display tracking-widest text-white/55">{d.label}</span>
                    <span className={`display w-10 text-right text-xl tabular-nums ${d.winner === 'b' ? 'text-white' : 'text-white/40'}`}>{d.b}</span>
                  </div>
                  <div className="flex h-2.5 gap-1">
                    <div className="relative flex-1 overflow-hidden rounded-l-full bg-white/10">
                      <div className="growx absolute inset-y-0 right-0" style={{ width: `${d.a}%`, background: a.team.color, opacity: d.winner === 'b' ? 0.4 : 1, transformOrigin: 'right' }} />
                    </div>
                    <div className="relative flex-1 overflow-hidden rounded-r-full bg-white/10">
                      <div className="growx absolute inset-y-0 left-0" style={{ width: `${d.b}%`, background: b.team.color, opacity: d.winner === 'a' ? 0.4 : 1 }} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-between rounded-lg bg-black/40 px-4 py-3">
              <span className="display text-3xl tabular-nums">{a.overall}</span>
              <span className="text-xs uppercase tracking-[0.25em] text-white/40">overall</span>
              <span className="display text-3xl tabular-nums">{b.overall}</span>
            </div>
          </div>

          <div className={`mx-auto transition ${result.winner === 'a' ? 'opacity-70' : ''}`}>
            <TiltCard driver={b} scale={0.9} />
            <Podium driver={b} won={result.winner === 'b'} draw={result.winner === 'draw'} />
          </div>
        </section>

        <section className="mt-10 flex flex-wrap items-center justify-center gap-3">
          <CopyButton text={url} label="Copy result link" className="btn-primary" />
          <a href={xShareUrl(tweet, url)} target="_blank" rel="noreferrer" className="btn-ghost">Share on X</a>
          <Link href={`/vs/${b.login}/${a.login}`} className="btn-ghost">⇄ Swap sides</Link>
        </section>

        <section className="panel mx-auto mt-10 max-w-xl p-5">
          <p className="display text-xl">Your turn</p>
          <p className="mb-3 text-sm text-white/50">
            {me ? `Race @${me} against someone new.` : 'Pick a new rival and see who takes the win.'}
          </p>
          <UsernameForm target={(l) => `/vs/${me ?? a.login}/${l}`} placeholder="Another username" cta="Race" />
        </section>
      </div>
    </Layout>
  )
}

function Podium({ driver, won, draw }: { driver: Driver; won: boolean; draw: boolean }) {
  return (
    <div className="mt-4 text-center">
      <span className="display mx-auto mb-1 block w-fit rounded bg-white/10 px-3 text-3xl tabular-nums" style={won ? { background: '#FFD12E', color: '#111' } : undefined}>
        {draw ? 'P1' : won ? 'P1' : 'P2'}
      </span>
      <Link href={`/driver/${driver.login}`} className="display text-xl hover:text-f1-red">
        {driver.name}
      </Link>
      <p className="text-sm text-white/50">
        {driver.tier.name} · {driver.team.name}
      </p>
      {won && (
        <p className="pill mt-2 !border-yellow-400/60 !text-yellow-300">
          <Flag kind="chequered" size={22} /> Winner
        </p>
      )}
    </div>
  )
}
