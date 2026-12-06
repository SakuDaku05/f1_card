import Link from 'next/link'
import Layout from '@/components/Layout'
import UsernameForm from '@/components/UsernameForm'

export default function GridLanding() {
  return (
    <Layout title="The Grid" description="Line up against the developers you follow. Live gaps, intervals and a constructors’ championship.">
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="eyebrow">The Grid</p>
        <h1 className="display mt-2 text-5xl sm:text-6xl">Where do you <span className="text-f1-red">qualify?</span></h1>
        <p className="mt-4 text-lg text-white/65">
          We rate everyone you follow with the same rules as you and line you all up on a timing tower — complete with gaps to the car ahead and a team championship.
        </p>
        <div className="mx-auto mt-8 max-w-md">
          <UsernameForm target={(l) => `/grid/${l}`} cta="Line up" size="lg" autoFocus />
        </div>
        <p className="mt-6 text-sm text-white/40">
          Just want a card? <Link href="/" className="underline hover:text-white">Get your driver card</Link>.
        </p>
      </div>
    </Layout>
  )
}
