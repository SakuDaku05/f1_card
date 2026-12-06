import Link from 'next/link'
import Layout from '@/components/Layout'
import { TIERS } from '@/lib/personas'
import { ANCHORS, MERGE_RATE_ANCHORS, STAT_META, WEEK_ANCHORS, WEIGHTS, type Anchor } from '@/lib/scoring'
import { STAT_KEYS, type StatKey } from '@/lib/types'

const fmt = (n: number) => n.toLocaleString('en-US')

interface Table {
  title: string
  unit: string
  anchors: readonly Anchor[]
  format?: (v: number) => string
}

const TABLES: Record<StatKey, { inputs: string; tables: Table[]; combine?: string }> = {
  pace: {
    inputs: 'Contributions over the last 12 months — commits, PRs, issues and reviews. Private work counts if you’ve enabled “Include private contributions” on your profile.',
    tables: [{ title: 'Contributions / year', unit: 'contributions', anchors: ANCHORS.pace }],
  },
  power: {
    inputs: 'Stars plus two points per fork across your own public, non-fork repos.',
    tables: [{ title: 'Stars + 2×forks', unit: 'points', anchors: ANCHORS.power }],
  },
  control: {
    inputs: 'Your lifetime PR merge rate (smoothed so one early PR can’t swing it) and your total merged PRs.',
    tables: [
      { title: 'Merge rate', unit: 'merged', anchors: MERGE_RATE_ANCHORS, format: (v) => `${Math.round(v * 100)}%` },
      { title: 'Merged PRs', unit: 'PRs', anchors: ANCHORS.controlVolume },
    ],
    combine: 'Average of the two.',
  },
  strategy: {
    inputs: 'PRs opened on other people’s repos, 0.4 points per code review, 2 per outside repo you contribute to, and 3 per organisation.',
    tables: [{ title: 'Strategy points', unit: 'points', anchors: ANCHORS.strategy }],
  },
  consistency: {
    inputs: 'The share of weeks in the past year with any activity, and your longest unbroken daily streak.',
    tables: [
      { title: 'Active weeks', unit: 'of weeks', anchors: WEEK_ANCHORS, format: (v) => `${Math.round(v * 100)}%` },
      { title: 'Longest streak', unit: 'days', anchors: ANCHORS.streak },
    ],
    combine: '70% weeks, 30% streak — steady beats bursty.',
  },
  versatility: {
    inputs: 'The effective number of languages across your repos (the exponential of Shannon entropy), so five repos in five languages beats one real language plus four hello-worlds.',
    tables: [{ title: 'Effective languages', unit: 'languages', anchors: ANCHORS.versatility }],
  },
}

export default function HowItWorks() {
  return (
    <Layout title="Rulebook" description="Exactly how GitHub Grand Prix rates developers: fixed benchmarks, log-scaled curves, and no popularity contest.">
      <div className="mx-auto max-w-4xl px-4 pt-12">
        <p className="eyebrow">The rulebook</p>
        <h1 className="display mt-2 text-5xl sm:text-7xl">How you’re rated</h1>
        <p className="mt-5 text-lg text-white/70">
          Ratings don’t depend on who else uses the site, and they don’t reward fame alone. Each stat maps a real number from your GitHub account onto 1–99 using the fixed benchmark tables below.
        </p>

        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          <Principle title="Absolute, not relative" body="Your card never changes because someone else signed up. A 75 Pace is the same bar for everyone, forever." />
          <Principle title="Logarithmic curves" body="The first 10 stars matter more than going from 1,000 to 1,010. Early progress is visible and the top end stays hard." />
          <Principle title="Work counts, not just fame" body="Pace, Consistency, Control and Strategy come from activity — including private work. Followers don’t count at all." />
          <Principle title="Harder to game" body="Weeks of activity and merge rates are weighted over raw volume, and contribution counts are logarithmic — a thousand empty commits barely moves the needle." />
        </section>

        <section className="mt-14">
          <h2 className="stripe-title mb-5">Overall rating</h2>
          <p className="mb-4 text-white/65">A weighted average of the six stats, rounded.</p>
          <div className="panel grid grid-cols-2 gap-px overflow-hidden bg-white/10 sm:grid-cols-3">
            {STAT_KEYS.map((k) => (
              <div key={k} className="bg-f1-carbon p-4">
                <p className="display text-xl">{STAT_META[k].label}</p>
                <p className="display text-4xl text-f1-red tabular-nums">{Math.round(WEIGHTS[k] * 100)}%</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="stripe-title mb-5">Stat by stat</h2>
          <div className="space-y-6">
            {STAT_KEYS.map((k) => (
              <article key={k} className="panel p-6">
                <h3 className="display text-3xl">
                  <span className="mr-2 text-f1-red">{STAT_META[k].short}</span>
                  {STAT_META[k].label}
                </h3>
                <p className="mt-2 text-sm text-white/65">{TABLES[k].inputs}</p>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  {TABLES[k].tables.map((t) => (
                    <AnchorTable key={t.title} table={t} />
                  ))}
                </div>
                {TABLES[k].combine && <p className="mt-3 text-xs text-white/45">{TABLES[k].combine}</p>}
                <p className="mt-2 text-xs text-white/40">Between benchmarks, ratings are interpolated smoothly. Below the first row you get the floor; above the last you get that cap.</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-14">
          <h2 className="stripe-title mb-5">Tiers</h2>
          <ol className="space-y-2">
            {TIERS.map((t) => (
              <li key={t.id} className="panel flex items-center gap-4 p-4" style={{ borderLeft: `5px solid ${t.color}` }}>
                <span className="display w-16 text-3xl tabular-nums" style={{ color: t.color }}>{t.min === 0 ? '<52' : `${t.min}+`}</span>
                <span>
                  <span className="display block text-xl">{t.name}</span>
                  <span className="text-sm text-white/55">{t.blurb}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14">
          <h2 className="stripe-title mb-5">Teams, drivers & trophies</h2>
          <div className="space-y-4 text-white/70">
            <p><strong className="text-white">Team</strong> is your main language, weighted by how much your repos are loved. Ferrari for systems, McLaren for data, Mercedes for TypeScript — see the full list on the <Link className="underline hover:text-white" href="/">home page</Link>.</p>
            <p><strong className="text-white">“Plays like”</strong> matches the <em>shape</em> of your six ratings to a real F1 driver’s style. High volume and consistency but little outreach? You’re a Verstappen. Reviews and teamwork? Russell. How good you are sets your tier; how you’re good picks your driver.</p>
            <p><strong className="text-white">Form</strong> compares your last 90 days to the earlier part of the year: hot, steady or cold.</p>
          </div>
        </section>

        <section className="mt-14">
          <h2 className="stripe-title mb-5">FAQ</h2>
          <dl className="space-y-5">
            <Faq q="My Pace looks too low.">
              GitHub only shares private contributions if you turn on <em>Settings → Public profile → Include private contributions on my profile</em>. Without it, work at your day job is invisible to everyone, including us.
            </Faq>
            <Faq q="How fresh is my card?">Data is cached for about an hour, so your card and README banner catch up with your latest activity within the hour.</Faq>
            <Faq q="What do you store?">Nothing on a server. We read public profile data on request. Your “garage” (recent lookups and who you are) lives only in your browser’s local storage.</Faq>
            <Faq q="Why isn’t there a global leaderboard?">
              Global rankings reward whoever has been around longest and push everyone else toward quitting. Your grid — the people you actually know — is where gaps feel motivating, so that’s what we built.
            </Faq>
          </dl>
        </section>
      </div>
    </Layout>
  )
}

function Principle({ title, body }: { title: string; body: string }) {
  return (
    <div className="panel p-5">
      <p className="display text-2xl">{title}</p>
      <p className="mt-1 text-sm text-white/60">{body}</p>
    </div>
  )
}

function AnchorTable({ table }: { table: Table }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <p className="bg-white/5 px-3 py-2 text-[11px] font-bold uppercase tracking-[0.2em] text-white/50">{table.title}</p>
      <table className="w-full text-sm tabular-nums">
        <tbody>
          {table.anchors.map(([v, r]) => (
            <tr key={v} className="border-t border-white/5">
              <td className="px-3 py-1.5 text-white/70">{table.format ? table.format(v) : fmt(v)}{table.format ? '' : ` ${table.unit}`}</td>
              <td className="px-3 py-1.5 text-right font-display text-lg font-bold">{r}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function Faq({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="display text-xl">{q}</dt>
      <dd className="mt-1 text-white/65">{children}</dd>
    </div>
  )
}
