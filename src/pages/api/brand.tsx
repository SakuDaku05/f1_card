import { ImageResponse } from 'next/og'
import type { NextRequest } from 'next/server'
import { BrandBanner, CACHE_HEADERS, loadFonts } from '@/lib/og'

export const config = { runtime: 'edge' }

/** 1200×630 generic social preview. No GitHub calls, so it costs nothing to serve. */
export default async function handler(req: NextRequest) {
  const fonts = await loadFonts(new URL(req.url).origin)
  return new ImageResponse(<BrandBanner />, { width: 1200, height: 630, fonts, headers: CACHE_HEADERS })
}
