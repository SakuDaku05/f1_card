import Head from 'next/head'
import Link from 'next/link'
import { useRouter } from 'next/router'
import type { ReactNode } from 'react'
import { useGarage } from '@/lib/garage'
import { LOGO_EVENT } from '@/components/f1/EasterEggs'
import LogoMark from '@/components/f1/Logo'
import { SITE_NAME } from '@/lib/site'

interface LayoutProps {
  title?: string
  description?: string
  /** Absolute URL of the social preview image. */
  image?: string
  children: ReactNode
}

const DEFAULT_DESC = 'Your GitHub season, graded like a Grand Prix. Get a collectible F1 driver card, challenge rivals head-to-head, and see where you qualify on your own grid.'

export default function Layout({ title, description = DEFAULT_DESC, image: imageProp, children }: LayoutProps) {
  // Pages without their own preview get the brand card, so link unfurls never grab a random avatar.
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  const image = imageProp ?? (site ? `${site}/api/brand` : undefined)
  const router = useRouter()
  const { me } = useGarage()
  const fullTitle = title ? `${title} · ${SITE_NAME}` : `${SITE_NAME} — your GitHub as an F1 driver card`

  const links = [
    { href: '/', label: 'Drivers', active: router.pathname === '/' || router.pathname.startsWith('/driver') },
    { href: me ? `/grid/${me}` : '/grid', label: 'The Grid', active: router.pathname.startsWith('/grid') },
    { href: '/how-it-works', label: 'Rulebook', active: router.pathname === '/how-it-works' },
  ]

  return (
    <>
      <Head>
        <title>{fullTitle}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={description} />
        <meta property="og:site_name" content={SITE_NAME} />
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={fullTitle} />
        <meta name="twitter:description" content={description} />
        {image && <meta property="og:image" content={image} />}
        {image && <meta property="og:image:width" content="1200" />}
        {image && <meta property="og:image:height" content="630" />}
        {image && <meta name="twitter:image" content={image} />}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
      </Head>

      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-40 border-b border-white/10 bg-f1-carbon/85 backdrop-blur">
          <div className="checker h-1.5 w-full opacity-80" aria-hidden />
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 narrow:px-3">
            <Link href="/" className="group flex items-center gap-3" onClick={() => window.dispatchEvent(new Event(LOGO_EVENT))}>
              <LogoMark height={38} className="shrink-0 transition group-hover:scale-105 narrow:h-7 narrow:w-[37px]" />
              <span className="hidden flex-col leading-none sm:flex">
                <span className="display text-[11px] tracking-[0.5em] text-white/55">GitHub</span>
                <span className="display -skew-x-6 text-[26px] tracking-wide">
                  Grand <span className="text-f1-red">Prix</span>
                </span>
              </span>
            </Link>
            <nav className="flex items-center gap-1 sm:gap-2" aria-label="Main">
              {links.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  className={`whitespace-nowrap rounded-md px-3 py-2 font-display text-base font-bold uppercase tracking-widest transition narrow:px-1 narrow:text-sm narrow:tracking-wide ${
                    l.active ? 'bg-white/10 text-white' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {l.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="mt-20 border-t border-white/10 py-8 text-sm text-white/45">
          <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:justify-between">
            <p>
              Unofficial fan project. Not affiliated with, endorsed by, or connected to Formula 1, the FIA, or any team. Team
              names are used as playful labels for programming languages.
            </p>
            <p className="shrink-0" title="The paddock has secrets. Try an old arcade code.">
              Ratings use public GitHub data. Refreshed hourly.
            </p>
          </div>
        </footer>
      </div>
    </>
  )
}
