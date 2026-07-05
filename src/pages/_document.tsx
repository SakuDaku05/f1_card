import { Html, Head, Main, NextScript } from 'next/document'

export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <meta name="description" content="Transform your GitHub stats into a Formula 1 driver card" />
        <meta property="og:title" content="F1 GitHub Card Generator" />
        <meta property="og:description" content="Transform your GitHub stats into a Formula 1 driver card" />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="F1 GitHub Card Generator" />
        <meta name="twitter:description" content="Transform your GitHub stats into a Formula 1 driver card" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  )
}
