import axios from 'axios'
import type { NextApiRequest, NextApiResponse } from 'next'
import { GitHubUser, GitHubRepo, F1Stats, DriverCard } from '@/types/github'
import { mapGitHubToF1Stats, getTeamForUser, getRandomRacingNumber } from '@/utils/statMapping'

const GITHUB_API = 'https://api.github.com'
const GITHUB_TOKEN = process.env.GITHUB_TOKEN

const headers = {
  Authorization: GITHUB_TOKEN ? `token ${GITHUB_TOKEN}` : '',
  Accept: 'application/vnd.github.v3+json',
}

async function fetchGitHubUser(username: string): Promise<GitHubUser> {
  const response = await axios.get(`${GITHUB_API}/users/${username}`, { headers })
  return response.data
}

async function fetchUserRepos(username: string): Promise<GitHubRepo[]> {
  try {
    const response = await axios.get(
      `${GITHUB_API}/users/${username}/repos?sort=updated&per_page=100`,
      { headers }
    )
    return response.data
  } catch (error) {
    console.error('Error fetching repos:', error)
    return []
  }
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<DriverCard | { error: string }>
) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  const { username } = req.query

  if (!username || typeof username !== 'string') {
    res.status(400).json({ error: 'Username is required' })
    return
  }

  try {
    const user = await fetchGitHubUser(username)
    const repos = await fetchUserRepos(username)
    const stats = mapGitHubToF1Stats(user, repos)
    const team = getTeamForUser(username)
    const racingNumber = getRandomRacingNumber()

    const driverCard: DriverCard = {
      username: user.login,
      name: user.name || user.login,
      avatar: user.avatar_url,
      stats,
      racingNumber,
      team: team.name,
      teamColor: team.color,
      totalContributions: user.public_repos,
      followers: user.followers,
    }

    res.status(200).json(driverCard)
  } catch (error) {
    console.error('Error fetching GitHub data:', error)
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      res.status(404).json({ error: 'User not found' })
    } else {
      res.status(500).json({ error: 'Failed to fetch GitHub data' })
    }
  }
}
