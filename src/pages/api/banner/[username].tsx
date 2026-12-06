import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { GitHubError, getDriver } from '@/lib/github'
import { ipFromHeaders } from '@/lib/guard'
import { CACHE_HEADERS, DriverBanner, ErrorBanner, loadFonts } from '@/lib/og'

export const config = { runtime: 'edge' }

/** 1200×630 banner: used for link unfurls and as a README embed. */
export default async function handler(req: NextRequest) {
  const url = new URL(req.url)
  const login = decodeURIComponent(url.pathname.split('/').pop() ?? '').replace(/\.png$/i, '')
  const fonts = await loadFonts(url.origin)

  try {
    const driver = await getDriver(login, { client: ipFromHeaders(req.headers), bucket: 'image' })
    return new ImageResponse(<DriverBanner driver={driver} />, { width: 1200, height: 630, fonts, headers: CACHE_HEADERS })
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
