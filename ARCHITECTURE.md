# Architecture & Design Documentation

## System Overview

The F1 GitHub Card Generator is a lightweight web application that transforms GitHub statistics into Formula 1-styled driver cards. The system follows a modern, serverless architecture optimized for quick deployment and scalability.

```
┌─────────────────┐
│   User Browser  │
│   (Next.js App) │
└────────┬────────┘
         │ HTTP Requests
         ▼
┌─────────────────────────┐
│   Vercel Edge Network   │
│  (Frontend Delivery)    │
└────────┬────────────────┘
         │
         ├─────────────────────┐
         │                     │
         ▼                     ▼
┌──────────────────┐  ┌──────────────────┐
│  Next.js Pages   │  │ API Routes       │
│  (SSR/Static)    │  │ (Serverless)     │
└──────────────────┘  └────────┬─────────┘
                               │
                               ▼
                     ┌─────────────────────┐
                     │  GitHub REST API    │
                     │  (User & Repos)     │
                     └─────────────────────┘
```

## Architecture Layers

### 1. Frontend Layer

**Technology**: Next.js 14 + React 18 + TypeScript

**Components**:
- **Pages** (`src/pages/`)
  - `index.tsx` - Main entry point with input form
  - `_app.tsx` - App wrapper
  - `_document.tsx` - Document shell
  - `404.tsx` - Not found page
  - `500.tsx` - Error page

- **Components** (`src/components/`)
  - `F1Card.tsx` - Canvas-based card renderer
  - `LoadingSkeleton.tsx` - Loading state UI

**Styling**:
- TailwindCSS for utility-first styling
- Custom global styles in `src/styles/globals.css`
- Responsive design (mobile-first)

**State Management**:
- React hooks (useState, useEffect)
- No external state management needed for MVP
- Could add Redux/Zustand if needed later

### 2. API Layer

**Technology**: Vercel Serverless Functions (Node.js)

**Endpoints**:
```
GET /api/github-stats?username=<username>
```

**Responsibilities**:
- Authenticate with GitHub API
- Fetch user profile data
- Fetch user repositories
- Calculate F1 stats
- Return structured response

**Error Handling**:
- 400: Invalid/missing parameters
- 404: User not found
- 429: Rate limit exceeded
- 500: Internal server error

### 3. Data Processing Layer

**Utilities** (`src/utils/`):
- `statMapping.ts` - Stat calculation logic
- `formatting.ts` - Data formatting utilities

**Type Definitions** (`src/types/`):
- `github.ts` - TypeScript interfaces

**Stat Calculation**:
Each stat (0-99 scale):
1. Fetch raw data from GitHub
2. Normalize to 0-1 range
3. Scale to 0-99 range
4. Round to nearest integer

### 4. External Data Layer

**GitHub REST API**:
- User profile endpoint
- User repositories endpoint
- Rate limits: 60/hr (unauthenticated), 5000/hr (authenticated)

## Data Flow

### Card Generation Flow

```
User Input (username)
    ↓
Validate Input
    ↓
API Request → /api/github-stats?username=...
    ↓
GitHub API Calls
├─ GET /users/{username}
└─ GET /users/{username}/repos
    ↓
Map GitHub Data to F1 Stats
├─ Calculate SPEED (commits)
├─ Calculate POWER (stars)
├─ Calculate CONTROL (issues)
├─ Calculate STRATEGY (followers)
├─ Calculate CONSISTENCY (activity)
└─ Calculate VERSATILITY (languages)
    ↓
Assign Team & Racing Number
    ↓
Return DriverCard JSON
    ↓
Frontend Renders Canvas
    ↓
Display F1 Card
    ↓
User Can Download/Share
```

## Stat Calculation Details

### SPEED (Commit Frequency)
```typescript
function calculateCommitFrequency(repos: GitHubRepo[]): number {
  - Get last push date for each repo
  - Calculate days since last push
  - Create recency score (100 - daysSinceLastPush)
  - Average across all repos
  - Normalize to 0-99
}
```

### POWER (Stars)
```typescript
function calculateStars(repos: GitHubRepo[]): number {
  - Sum all stars across repos
  - Normalize against max (5000)
  - Scale to 0-99
}
```

### CONTROL (Issues/PRs)
```typescript
function calculateControl(repos: GitHubRepo[]): number {
  - Sum all open issues
  - Normalize against max (500)
  - Scale to 0-99
}
```

### STRATEGY (Followers)
```typescript
function calculateStrategy(followers: number): number {
  - Normalize followers against max (10000)
  - Scale to 0-99
}
```

### CONSISTENCY (Activity)
```typescript
function calculateConsistency(user: GitHubUser): number {
  - Calculate days since account creation
  - Calculate days since last update
  - Create update frequency ratio
  - Normalize to 0-99
}
```

### VERSATILITY (Languages)
```typescript
function calculateVersatility(repos: GitHubRepo[]): number {
  - Extract unique languages
  - Count unique languages
  - Normalize against max (15)
  - Scale to 0-99
}
```

## Team Assignment Algorithm

```typescript
function getTeamForUser(username: string) {
  - Convert username to character codes
  - Sum all character codes
  - Modulo by team count
  - Assign team from list
}
```

**Teams**:
1. Ferrari (Red) - #E8001F
2. Mercedes (Silver/Cyan) - #00D4FF
3. McLaren (Orange) - #FF8700
4. Red Bull (Blue) - #0600EF
5. Alpine (Light Blue) - #0082FA
6. Aston Martin (Green) - #006C43

**Result**: Deterministic but appears random

## Canvas Rendering

### Card Layout
```
┌─────────────────────────────┐
│     Racing Number (Large)   │  (100px)
├─────────────────────────────┤
│       Driver Name           │  (200px)
├─────────────────────────────┤
│      @username              │  (240px)
├─────────────────────────────┤
│         Team Name           │  (320px)
├─────────────────────────────┤
│  SPEED      [████████]  85  │
│  POWER      [██████████] 92 │  (Stats)
│  CONTROL    [███████]  78   │
│  STRATEGY   [████████]  88  │
│  CONSISTENCY[█████████] 95   │
│  VERSATILITY[████████]  82   │
├─────────────────────────────┤
│ 250K followers • 150 repos   │
├─────────────────────────────┤
│  Generated by F1 Card Gen    │
└─────────────────────────────┘
     (800px × 1000px)
```

### Rendering Process
1. Create Canvas (800×1000)
2. Draw background gradient
3. Add carbon fiber texture
4. Draw racing number
5. Draw driver name
6. Draw username
7. Draw team name
8. Draw stat bars with values
9. Draw footer

### Colors
- Background: Dark gray gradient (#15151E to #1a1a24)
- Team Color: Dynamic from F1 teams
- Text: White (#FFFFFF)
- Accents: Team colors

## Error Handling Strategy

### Client-Side
```typescript
try {
  const response = await axios.get('/api/github-stats', { params })
  setCardData(response.data)
} catch (error) {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 404) {
      setError('User not found')
    } else {
      setError('Failed to fetch GitHub data')
    }
  }
}
```

### Server-Side
```typescript
try {
  const user = await fetchGitHubUser(username)
  const repos = await fetchUserRepos(username)
  // Process and return
} catch (error) {
  if (error.response?.status === 404) {
    return res.status(404).json({ error: 'User not found' })
  }
  return res.status(500).json({ error: 'Internal server error' })
}
```

## Performance Considerations

### Optimization Strategies

**Frontend**:
- Code splitting (Next.js automatic)
- Image optimization (GitHub avatars from CDN)
- CSS minification (TailwindCSS production)
- Bundle analysis for dependencies

**Backend**:
- GitHub API calls batched when possible
- No database queries (stateless)
- Response caching (future enhancement)
- Function timeouts: 30 seconds

**Canvas Rendering**:
- Hardware-accelerated when available
- Efficient path drawing
- Minimal state updates
- Lazy rendering on demand

### Load Testing

**Estimated Capacity**:
- 100 requests/second per Vercel instance
- Auto-scaling handles load spikes
- Rate limits protected by GitHub API

## Deployment Architecture

### Vercel Deployment

```
┌─────────────────────────────┐
│   GitHub Repository         │
│   (Source Code)             │
└─────────────┬───────────────┘
              │ Push
              ▼
┌─────────────────────────────┐
│   Vercel Build System       │
│   - Install dependencies    │
│   - Run build               │
│   - Type check              │
│   - Generate static files   │
└─────────────┬───────────────┘
              │
              ▼
┌─────────────────────────────┐
│   Vercel Edge Network       │
│   - Global CDN              │
│   - Serverless Functions    │
│   - Automatic HTTPS         │
│   - Automatic Scaling       │
└─────────────────────────────┘
```

## Security Architecture

### API Security
- No sensitive data in frontend
- GitHub token only on server
- Environment variables for secrets
- Rate limiting by GitHub

### Frontend Security
- CSP headers
- XSS protection (React escaping)
- No localStorage of tokens
- HTTPS only

### Data Protection
- No database = no data retention
- User data fetched fresh each time
- No cookies or tracking
- GDPR compliant (no data stored)

## Scalability

### Horizontal Scaling
- Vercel auto-scales on demand
- No state to synchronize
- Stateless architecture

### Vertical Scaling
- Currently using minimum resources
- Can upgrade instance size if needed
- No database bottlenecks

### Caching (Future)
- Redis for GitHub API results
- 5-minute TTL
- Key: `github:{username}:stats`
- Reduces API calls significantly

## Future Architecture Enhancements

### Phase 2: Team Branding
- Database to store team info
- Dynamic team logos
- Advanced card templates
- User team selection

### Phase 3: Season Tracking
- Historical data storage
- Stat trends over time
- Season comparisons
- Charts and graphs

### Phase 4: Gamification
- Badge system
- Leaderboards
- Achievement tracking
- Points/ranking system

### Phase 5: Advanced Features
- Custom card designs
- Team collaboration cards
- Real-time stat updates
- WebSocket notifications

## Development Workflow

```
Development
    ↓
Local Testing (npm run dev)
    ↓
Code Review
    ↓
Merge to Main
    ↓
Vercel Auto-Build
    ↓
Run Tests/Linting
    ↓
Deploy to Production
    ↓
Monitor Metrics
    ↓
Rollback if needed
```

## Monitoring & Observability

### Metrics to Track
- API response times
- GitHub API rate limit usage
- Error rates
- User engagement

### Tools
- Vercel Analytics
- GitHub Actions for CI/CD
- Error tracking (Sentry - optional)
- Performance monitoring

## Technology Decisions

### Why Next.js?
- ✅ Built-in API routes
- ✅ Automatic code splitting
- ✅ TypeScript support
- ✅ Serverless deployment ready
- ✅ SEO friendly

### Why Vercel?
- ✅ Creator of Next.js
- ✅ Free tier with generous limits
- ✅ Auto-scaling
- ✅ GitHub integration
- ✅ Environment variables support

### Why Canvas API?
- ✅ Client-side rendering
- ✅ No server resources needed
- ✅ Fast rendering
- ✅ Easy export to PNG
- ✅ Hardware acceleration

### Why TypeScript?
- ✅ Type safety
- ✅ Better IDE support
- ✅ Easier refactoring
- ✅ Self-documenting code

## Testing Strategy

### Unit Tests (Future)
- Stat calculation functions
- Formatting utilities
- Type validation

### Integration Tests (Future)
- API endpoint tests
- GitHub API mocking
- Error handling

### E2E Tests (Future)
- User flows
- Card generation
- Export functionality

## Maintenance

### Regular Tasks
- Dependency updates
- Security patches
- Performance optimization
- Documentation updates

### Monitoring
- Check error logs weekly
- Review metrics monthly
- Update dependencies quarterly

---

**Last Updated**: July 2024
**Version**: 1.0.0 (MVP)
