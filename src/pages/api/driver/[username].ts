import type { NextApiRequest, NextApiResponse } from 'next'
import { GitHubError, getDriver } from '@/lib/github'
import { ipFromNode } from '@/lib/guard'
import type { Driver } from '@/lib/types'

export default async function handler(req: NextApiRequest, res: NextApiResponse<Driver | { error: string }>) {
  const username = String(req.query.username ?? '')
  try {
    const driver = await getDriver(username, { client: ipFromNode(req) })
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400')
    res.status(200).json(driver)
  } catch (e) {
    const status = e instanceof GitHubError ? e.status : 500
    res.status(status).json({ error: e instanceof Error ? e.message : 'Unexpected error' })
  }
}
