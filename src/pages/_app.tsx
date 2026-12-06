import type { AppProps } from 'next/app'
import EasterEggs from '@/components/f1/EasterEggs'
import '@/styles/globals.css'

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      {/* Lives at the app root so key/click sequences survive page navigation. */}
      <EasterEggs />
      <Component {...pageProps} />
    </>
  )
}
