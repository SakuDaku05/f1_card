import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { headToHead } from '@/lib/compare'
import { GitHubError, getDriver } from '@/lib/github'
import { ipFromHeaders } from '@/lib/guard'
import { CACHE_HEADERS, ErrorBanner, VsBanner, loadFonts } from '@/lib/og'

export const config = { runtime: 'edge' }

/** 1200×630 head-to-head banner: /api/vs?a=alice&b=bob */
export default async function handler(req: NextRequest) {
  const url = new URL(req.url)
  const fonts = await loadFonts(url.origin)
  try {
    const opts = { client: ipFromHeaders(req.headers), bucket: 'image' as const }
    const [a, b] = await Promise.all([
      getDriver(url.searchParams.get('a') ?? '', opts),
      getDriver(url.searchParams.get('b') ?? '', opts),
    ])
    return new ImageResponse(<VsBanner a={a} b={b} result={headToHead(a, b)} />, {
      width: 1200,
      height: 630,
      fonts,
      headers: CACHE_HEADERS,
    })
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500
    return new ImageResponse(<ErrorBanner message={e instanceof Error ? e.message : 'Something went wrong'} />, {
      width: 1200,
      height: 630,
      fonts,
      status,
    })
  }
}
