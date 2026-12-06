import type { GetStaticProps } from 'next'
import Link from 'next/link'
import Layout from '@/components/Layout'
import TiltCard from '@/components/TiltCard'
import UsernameForm from '@/components/UsernameForm'
import Circuit from '@/components/f1/Circuit'
import RaceCar from '@/components/f1/RaceCar'
import StartLights from '@/components/f1/StartLights'
import Ticker from '@/components/f1/Ticker'
import { useGarage } from '@/lib/garage'
import { TIERS } from '@/lib/personas'
import { getFeatured } from '@/lib/featured'
import { sampleDrivers } from '@/lib/samples'
import { STAT_META } from '@/lib/scoring'
import { TEAMS } from '@/lib/teams'
import { STAT_KEYS, type Driver } from '@/lib/types'

interface HomeProps {
  /** Real developers, rated live. Empty when the server has no token. */
  featured: Driver[]
  /** Illustrative fallback cards. */
  samples: Driver[]
}

export const getStaticProps: GetStaticProps<HomeProps> = async () => {
  // Re-generated at most once a day, so the featured row costs a handful of GitHub lookups per day
  // no matter how much traffic the home page gets.
  const featured = await getFeatured().catch(() => [])
  return { props: { featured, samples: sampleDrivers() }, revalidate: 86400 }
}

const TRY_CHIPS = ['torvalds', 'sindresorhus', 'gaearon']

function CardLink({ driver, real, children }: { driver: Driver; real: boolean; children: React.ReactNode }) {
  return real ? (
    <Link href={`/driver/${driver.login}`} aria-label={`Open ${driver.name}'s card`} className="block">
      {children}
    </Link>
  ) : (
    <>{children}</>
  )
}

export default function Home({ featured, samples }: HomeProps) {
  const { seen, me, forget } = useGarage()
  const real = featured.length >= 3
  // Hero fan: the best card in the centre, the next two flanking it.
  const pool = real ? featured : samples
  const top = [...pool].sort((a, b) => b.overall - a.overall)
  const [champion, podium, rookie] = [top[0], top[1], top[2]]

  return (
    <Layout>
      <Ticker />
      {/* ------------------------------ hero ------------------------------ */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-10 pt-10 lg:grid-cols-[1.05fr_1fr] lg:pt-14 short:gap-6 short:pb-6 short:pt-4 short:lg:pt-5 shorter:pt-2 shorter:lg:pt-2">
          <div className="rise">
            <div className="mb-7 short:mb-3 shorter:mb-2">
              <StartLights />
            </div>
            <p className="eyebrow">Season {new Date().getFullYear()} · Round 1</p>
            <h1 className="display mt-3 text-6xl leading-[0.9] sm:text-8xl short:mt-2 short:text-5xl short:sm:text-7xl shorter:sm:text-6xl">
              Your GitHub,
              <br />
              graded like a
              <br />
              <span className="text-f1-red">Grand Prix.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-white/70 short:mt-3 short:text-base shorter:mt-2">
              Get a collectible driver card built from your real activity — including private work. Race a friend head-to-head, see where you qualify among the developers you follow, and put your card on your profile.
            </p>
            <div className="mt-8 max-w-xl short:mt-4 shorter:mt-3">
              <UsernameForm target={(l) => `/driver/${l}`} cta="Get my card" size="lg" autoFocus />
              <p className="mt-3 text-sm text-white/45">
                Try{' '}
                {TRY_CHIPS.map((l, i) => (
                  <span key={l}>
                    <Link href={`/driver/${l}`} className="inline-block py-1.5 font-semibold text-white/75 underline-offset-2 hover:text-white hover:underline sm:py-0">
                      {l}
                    </Link>
                    {i < TRY_CHIPS.length - 1 ? ' · ' : ' '}
                  </span>
                ))}
                · or your own. No login needed, public data only.
              </p>
            </div>
          </div>

          <div className="relative mx-auto hidden h-[560px] w-full max-w-[560px] sm:block" aria-label={real ? 'Featured drivers' : 'Example cards'}>
            <div className="absolute left-0 top-16 -rotate-6 opacity-90">
              <CardLink driver={rookie} real={real}><TiltCard driver={rookie} scale={0.78} /></CardLink>
            </div>
            <div className="absolute right-0 top-20 rotate-6 opacity-90">
              <CardLink driver={podium} real={real}><TiltCard driver={podium} scale={0.78} /></CardLink>
            </div>
            <div className="absolute left-1/2 top-0 -translate-x-1/2">
              <CardLink driver={champion} real={real}><TiltCard driver={champion} scale={0.95} /></CardLink>
            </div>
            <p className="absolute -bottom-2 left-0 right-0 text-center text-xs uppercase tracking-[0.25em] text-white/35">
              {real ? `Real cards · @${champion.login}, @${podium.login}, @${rookie.login}` : 'Example cards · not real accounts'}
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------ the straight ------------------------------ */}
      <div className="relative mb-14 overflow-hidden" aria-hidden>
        <div className="relative mx-auto h-[120px] max-w-6xl px-4 sm:h-[150px]">
          {[18, 44, 70, 92].map((top, i) => (
            <i key={top} className="streak" style={{ top: `${top}%`, animationDelay: `${i * 0.7}s`, animationDuration: `${2.6 + i * 0.5}s`, opacity: 0.5 }} />
          ))}
          <div className="car-in absolute bottom-3 left-1/2 -translate-x-1/2 drop-shadow-[0_18px_24px_rgba(225,6,0,0.35)]">
            <RaceCar color="#E10600" accent="#ffffff" number={1} width={460} className="max-w-[88vw]" />
          </div>
        </div>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/40 to-transparent" />
        <div className="kerb" />
      </div>

      {/* ------------------------------ featured (real) ------------------------------ */}
      {real && (
        <section className="mx-auto max-w-6xl px-4 pb-16">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 className="stripe-title">On the grid right now</h2>
            <span className="text-sm text-white/40">Real developers · rated live from public data · tap a card to open it</span>
          </div>
          <ul className="-mx-4 mt-6 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-4 px-4 pb-4 pt-2 sm:snap-none">
            {featured.map((d) => (
              <li key={d.login} className="shrink-0 snap-start">
                <CardLink driver={d} real>
                  <TiltCard driver={d} scale={0.72} />
                </CardLink>
                <p className="mt-2 text-center text-sm text-white/55">
                  @{d.login} · <span style={{ color: d.tier.color }}>{d.tier.short}</span>
                </p>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-white/35">Featured developers are well-known open-source maintainers. Want your card here, or off the list? Open an issue.</p>
        </section>
      )}

      {/* ------------------------------ garage ------------------------------ */}
      {seen.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-14">
          <div className="flex items-baseline justify-between">
            <h2 className="stripe-title">Your garage</h2>
            <span className="text-sm text-white/40">{me ? `You: @${me}` : 'Open a profile and tap “This is me”'}</span>
          </div>
          <ul className="-mx-4 mt-5 flex snap-x gap-3 overflow-x-auto scroll-px-4 px-4 pb-2">
            {seen.map((e) => (
              <li key={e.login} className="group relative shrink-0 snap-start">
                <Link
                  href={`/driver/${e.login}`}
                  className="panel flex w-44 items-center gap-3 p-3 transition hover:border-white/30"
                  style={{ borderLeft: `4px solid ${e.teamColor}` }}
                >
                  <span className="display text-3xl tabular-nums">{e.overall}</span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{e.name}</span>
                    <span className="block truncate text-xs uppercase tracking-wider text-white/45">{e.tier}</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => forget(e.login)}
                  className="absolute -right-1 -top-1 hidden h-5 w-5 rounded-full bg-black text-xs text-white/60 group-hover:block hover:text-white"
                  aria-label={`Remove ${e.name} from garage`}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ------------------------------ network features ------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="stripe-title mb-8">It’s better with a grid</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Feature
            n="01"
            title="Head to head"
            body="Challenge anyone. Six stat duels decide the winner, and every result is a link with its own preview image you can drop in a chat."
            cta="Start a duel"
            href="/vs"
          />
          <Feature
            n="02"
            title="The Grid"
            body="We rate everyone you follow with identical rules and line you up on a timing tower: gaps, intervals, form arrows and a constructors’ championship."
            cta="See where you qualify"
            href="/grid"
          />
          <Feature
            n="03"
            title="Wear it on your profile"
            body="Every card has an auto-refreshing banner for your profile README. Your card updates as you ship — and links your visitors to theirs."
            note="Generate your card, then copy the snippet from your profile page."
          />
        </div>
      </section>

      {/* ------------------------------ how it rates ------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="stripe-title">Six stats. Real data.</h2>
          <Link href="/how-it-works" className="text-sm text-white/55 underline hover:text-white">Read the full rulebook →</Link>
        </div>
        <p className="mt-4 max-w-2xl text-white/65">
          Ratings are curved on a log scale against fixed benchmarks — not against how famous you are. Your first 10 stars move the needle more than stars 1,000 to 1,010, and private work at your day job counts toward Pace and Consistency.
        </p>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {STAT_KEYS.map((k) => (
            <div key={k} className="panel p-5">
              <p className="display text-3xl">
                <span className="mr-2 text-f1-red">{STAT_META[k].short}</span>
                {STAT_META[k].label}
              </p>
              <p className="mt-2 text-sm text-white/60">{STAT_META[k].description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------ tiers ------------------------------ */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <h2 className="stripe-title mb-3">From Rookie to Legend</h2>
        <p className="mb-8 max-w-2xl text-white/65">Your overall rating sets your tier, and your tier sets the finish on your card. Everyone starts as a rookie; the top tier is genuinely rare.</p>
        <ol className="grid gap-2 sm:grid-cols-2">
          {[...TIERS].reverse().map((t) => (
            <li key={t.id} className="panel flex items-center gap-4 p-4" style={{ borderLeft: `5px solid ${t.color}` }}>
              <span className="display w-16 text-3xl tabular-nums" style={{ color: t.color }}>{t.min === 0 ? '<52' : `${t.min}+`}</span>
              <span>
                <span className="display block text-xl">{t.name}</span>
                <span className="block text-sm text-white/55">{t.blurb}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* ------------------------------ teams ------------------------------ */}
      <div className="kerb mb-14" aria-hidden />
      <section className="relative mx-auto max-w-6xl px-4">
        <Circuit variant={1} className="pointer-events-none absolute -top-4 right-0 hidden w-[300px] opacity-80 lg:block" />
        <h2 className="stripe-title mb-3">Which team do you drive for?</h2>
        <p className="mb-8 max-w-2xl text-white/65">
          Your constructor is decided by the language you actually ship. Find your tribe — then find out who’s beating you in it.
        </p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {TEAMS.map((t) => (
            <div key={t.id} className="panel relative overflow-hidden p-5" style={{ borderTop: `4px solid ${t.color}` }}>
              <div className="pointer-events-none absolute -bottom-1 -right-6 opacity-90">
                <RaceCar color={t.color} accent="#ffffff" width={170} />
              </div>
              <p className="display text-2xl" style={{ color: t.color }}>{t.name}</p>
              <p className="text-sm text-white/55">{t.tagline}</p>
              <p className="mt-3 max-w-[60%] pb-12 text-sm text-white/80">{t.languages.slice(0, 5).join(' · ')}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  )
}

function Feature({ n, title, body, cta, href, note }: { n: string; title: string; body: string; cta?: string; href?: string; note?: string }) {
  return (
    <div className="panel flex flex-col p-6">
      <span className="display text-5xl text-white/15">{n}</span>
      <h3 className="display mt-2 text-3xl">{title}</h3>
      <p className="mt-2 flex-1 text-sm text-white/65">{body}</p>
      {href && cta ? (
        <Link href={href} className="mt-4 inline-flex items-center self-start py-2 font-display text-lg font-bold uppercase tracking-wider text-f1-red hover:underline">
          {cta} →
        </Link>
      ) : (
        <p className="mt-5 text-sm text-white/45">{note}</p>
      )}
    </div>
  )
}
