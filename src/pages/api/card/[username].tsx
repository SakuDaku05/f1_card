import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import DriverCardArt, { CARD_H, CARD_W } from '@/components/DriverCardArt'
import { GitHubError, getDriver } from '@/lib/github'
import { ipFromHeaders } from '@/lib/guard'
import { CACHE_HEADERS, ErrorBanner, loadFonts } from '@/lib/og'

export const config = { runtime: 'edge' }

/** Portrait card PNG (720×1040, transparent corners). `?download=1` forces a file download. */
export default async function handler(req: NextRequest) {
  const url = new URL(req.url)
  const login = decodeURIComponent(url.pathname.split('/').pop() ?? '').replace(/\.png$/i, '')
  const fonts = await loadFonts(url.origin)

  try {
    const driver = await getDriver(login, { client: ipFromHeaders(req.headers), bucket: 'image' })
    const headers: Record<string, string> = { ...CACHE_HEADERS }
    if (url.searchParams.has('download')) headers['Content-Disposition'] = `attachment; filename="f1-card-${driver.login}.png"`
    return new ImageResponse(
      (
        <div style={{ display: 'flex', width: CARD_W * 2, height: CARD_H * 2 }}>
          <div style={{ display: 'flex', transform: 'scale(2)', transformOrigin: 'top left' }}>
            <DriverCardArt driver={driver} />
          </div>
        </div>
      ),
      { width: CARD_W * 2, height: CARD_H * 2, fonts, headers },
    )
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
