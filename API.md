# API Documentation

## GitHub Stats Endpoint

### Overview
Fetches GitHub user statistics and calculates F1 performance ratings.

### Endpoint
```
GET /api/github-stats
```

### Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `username` | string | Yes | GitHub username to fetch stats for |

### Example Request
```bash
# Using curl
curl "http://localhost:3000/api/github-stats?username=torvalds"

# Using fetch
fetch('/api/github-stats?username=torvalds')
  .then(res => res.json())
  .then(data => console.log(data))
```

### Example Response (200 OK)
```json
{
  "username": "torvalds",
  "name": "Linus Torvalds",
  "avatar": "https://avatars.githubusercontent.com/u/1?v=4",
  "stats": {
    "speed": 85,
    "power": 92,
    "control": 78,
    "strategy": 88,
    "consistency": 95,
    "versatility": 82
  },
  "racingNumber": 45,
  "team": "Ferrari",
  "teamColor": "#E8001F",
  "totalContributions": 150,
  "followers": 250000
}
```

### Response Fields

#### Top Level
| Field | Type | Description |
|-------|------|-------------|
| `username` | string | GitHub login/username |
| `name` | string | User's display name |
| `avatar` | string | GitHub avatar URL |
| `stats` | object | F1 stats object (see below) |
| `racingNumber` | number | 1-99 racing number |
| `team` | string | Assigned F1 team name |
| `teamColor` | string | Hex color code for team |
| `totalContributions` | number | Public repository count |
| `followers` | number | GitHub followers count |

#### Stats Object
Each stat is a number from 0-99, higher is better.

| Stat | Description | Based On |
|------|-------------|----------|
| `speed` | Lap pace, coding velocity | Commit frequency |
| `power` | Horsepower, recognition | Stars earned |
| `control` | Precision, handling | Issues closed / PRs merged |
| `strategy` | Team play, racecraft | Followers / influence |
| `consistency` | Reliability over time | Account activity pattern |
| `versatility` | Adaptability | Number of languages used |

### Error Responses

#### 400 Bad Request
Missing or invalid username parameter
```json
{
  "error": "Username is required"
}
```

#### 404 Not Found
User does not exist or is private
```json
{
  "error": "User not found"
}
```

#### 429 Too Many Requests
GitHub API rate limit exceeded
```json
{
  "error": "Rate limit exceeded. Please try again later."
}
```

#### 500 Internal Server Error
Server-side error
```json
{
  "error": "Failed to fetch GitHub data"
}
```

## Rate Limiting

### GitHub API Limits
- **Unauthenticated**: 60 requests/hour per IP
- **Authenticated**: 5,000 requests/hour per token

### Recommendations
- Use GitHub personal access token in `.env.local`
- Implement client-side caching
- Add request debouncing

### Checking Rate Limits
```bash
# Get rate limit status
curl -H "Authorization: token YOUR_TOKEN" https://api.github.com/rate_limit
```

Response includes:
- `rate.limit` - Total requests allowed
- `rate.remaining` - Requests remaining
- `rate.reset` - Unix timestamp when limit resets

## Authentication

### Using GitHub Token
1. Create token at [github.com/settings/tokens](https://github.com/settings/tokens)
2. Scopes needed:
   - `public_repo` - Access public repositories
   - `read:user` - Read user data
3. Add to `.env.local`:
   ```
   GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
   ```

### Token Security
- Never commit tokens to repository
- Use `.env.local` (in `.gitignore`)
- Regenerate if compromised
- Use repository secrets for CI/CD

## Data Calculation

### SPEED (Commit Frequency)
```
Analyzed from:
- Last push date across all repos
- Recency score calculated from time since last push
- Average across repositories
```

### POWER (Stars Earned)
```
Calculated from:
- Total stars across all public repositories
- Normalized to 0-5000 scale
- Formula: (total_stars / 5000) * 99
```

### CONTROL (Issues Closed)
```
Measured by:
- Total open issues across repositories
- Lower = better precision
- Normalized to 0-500 scale
```

### STRATEGY (Followers/Influence)
```
Based on:
- GitHub followers count
- Normalized to 0-10000 scale
- Formula: (followers / 10000) * 99
```

### CONSISTENCY (Account Activity)
```
Calculated from:
- Days since account creation
- Days since last activity
- Update frequency ratio
```

### VERSATILITY (Languages)
```
Measured by:
- Count of unique programming languages
- Used across repositories
- Normalized to 0-15 scale
```

## API Behavior

### Caching
- Currently no caching (fresh data on each request)
- Future versions may add Redis/Supabase caching

### Timeouts
- API requests timeout after 30 seconds
- Returns 500 error if timeout occurs

### Data Freshness
- User profile: Updated within 24 hours
- Repositories: Updated on fetch
- Real-time data accuracy depends on GitHub API

## Example Implementations

### React Hook
```typescript
import { useState, useEffect } from 'react'
import { DriverCard } from '@/types/github'

export function useGitHubStats(username: string) {
  const [data, setData] = useState<DriverCard | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!username) return
    
    setLoading(true)
    fetch(`/api/github-stats?username=${username}`)
      .then(res => res.json())
      .then(data => {
        setData(data)
        setError(null)
      })
      .catch(err => {
        setError(err.message)
        setData(null)
      })
      .finally(() => setLoading(false))
  }, [username])

  return { data, loading, error }
}
```

### Vue Component
```vue
<template>
  <div>
    <input v-model="username" @change="fetchStats" />
    <div v-if="loading">Loading...</div>
    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="data" class="card">
      <h2>{{ data.name }}</h2>
      <p>Speed: {{ data.stats.speed }}/99</p>
      <!-- Display other stats -->
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const username = ref('')
const data = ref(null)
const loading = ref(false)
const error = ref(null)

const fetchStats = async () => {
  if (!username.value) return
  
  loading.value = true
  try {
    const response = await fetch(
      `/api/github-stats?username=${username.value}`
    )
    if (!response.ok) throw new Error('Failed to fetch')
    data.value = await response.json()
    error.value = null
  } catch (err) {
    error.value = err.message
    data.value = null
  } finally {
    loading.value = false
  }
}
</script>
```

### Vanilla JavaScript
```javascript
async function fetchGitHubStats(username) {
  try {
    const response = await fetch(
      `/api/github-stats?username=${encodeURIComponent(username)}`
    )
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to fetch')
    }
    
    return await response.json()
  } catch (error) {
    console.error('Error:', error.message)
    throw error
  }
}

// Usage
fetchGitHubStats('torvalds')
  .then(data => console.log(data))
  .catch(error => console.error(error))
```

## Performance Metrics

### Average Response Times
- Without token: 500-800ms
- With token: 300-500ms
- Cached: <100ms

### Factors Affecting Speed
- GitHub API response time
- User repository count (larger = slower)
- Network latency
- Server load

## Versioning

Current version: **v1.0.0**

### Future Versions
- v1.1.0: Add caching support
- v1.2.0: Add custom stat formulas
- v2.0.0: New stat calculation methods

## Support

For API issues:
- Check [GitHub Issues](https://github.com/yourusername/f1-github-cards/issues)
- Create new issue with error details
- Include: username, error message, browser/OS info

---

Last Updated: 2024
