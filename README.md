# 🏎️ GitHub Grand Prix

Your GitHub season, graded like a Grand Prix. Enter a username and get a collectible F1-style driver card — then race friends head-to-head, see where you qualify among the developers you follow, and drop an auto-updating banner into your profile README.

## What's in it

| | |
|---|---|
| **Driver card** (`/driver/[user]`) | Six ratings, a tier from Rookie to Legend, a team (your main language), a "plays like" F1 driver, trophies, a telemetry trace of your year, and the quickest ways to improve. |
| **Head to head** (`/vs/[a]/[b]`) | Six stat duels, a verdict, and a shareable result with its own preview image. |
| **The Grid** (`/grid/[user]`) | Everyone you follow, rated by the same rules, on a timing tower with gaps, form arrows and a constructors' championship. Needs `GITHUB_TOKEN`. |
| **README embed** | `/api/banner/[user].png` (1200×630) and `/api/card/[user].png` (720×1040), cached for an hour. |
| **Garage** | Recent lookups and "this is me", stored in `localStorage` only. |
| **Rulebook** (`/how-it-works`) | The exact benchmark tables behind every rating. |

## How scoring works

Ratings are **absolute**, not relative to other users: each stat maps a real metric onto 1–99 through a fixed, log-scaled benchmark table (`ANCHORS` in [`src/lib/scoring.ts`](src/lib/scoring.ts)). A typical working developer lands in the 60s–70s, strong contributors reach the 80s, and the 90s are rare. Private contributions count toward Pace and Consistency if the user has enabled them on their profile. Followers don't count.

| Stat | Source |
|---|---|
| Pace | Contributions in the last 12 months |
| Power | Stars + 2×forks on owned repos |
| Control | PR merge rate (smoothed) + merged PR count |
| Strategy | PRs to others' repos, reviews, outside repos, orgs |
| Consistency | Share of active weeks + longest streak |
| Versatility | Effective number of languages (Shannon entropy) |

To retune, edit the anchors/weights and run:

```bash
npm run calibrate   # prints the rating of a dozen realistic developer archetypes
```

## Running it

```bash
npm install
cp .env.example .env.local   # add GITHUB_TOKEN
npm run dev
```

No token handy? `GITHUB_MOCK=1 npm run dev` serves plausible fake profiles for any username.

Deploys as-is to Vercel. The card, banner and vs images run on the Edge runtime via `next/og`; fonts are served from `public/fonts` (Barlow, SIL OFL).

## Deploying publicly (and protecting your token)

The token never reaches the browser: it's read from `GITHUB_TOKEN` in server code only (never `NEXT_PUBLIC_*`), `.env` is git-ignored, and API responses contain ratings, not credentials. The thing to protect isn't the token's secrecy but its **hourly quota** — 5,000 GraphQL points/hour shared by every visitor (one profile ≈ 1 point; a Grid ≈ 3–5). Layers already in the code:

| Layer | What it does |
|---|---|
| **CDN caching** | Pages and images send `s-maxage` headers, so repeat views never reach your server or GitHub. |
| **In-memory cache + stale-if-error** | Profiles are cached for 1h; if GitHub errors or the quota is low, the last copy is served instead of an error. |
| **Quota guard** (`src/lib/guard.ts`) | Reads GitHub's `x-ratelimit-remaining` header and stops *new* lookups when under 150 points left (1,000 for the Grid), leaving headroom for cached traffic. |
| **Per-visitor limits** | Uncached lookups: 20 / 10 min per IP for pages, 4 for the Grid, 150 for images (GitHub's image proxy shares IPs). |
| **ISR for the home page** | The featured real cards are rebuilt once per day (~8 lookups/day regardless of traffic). |

Checklist:

1. Create a **fine-grained PAT with no permissions** (or a classic token with no scopes) — it can only read public data, so a leak costs you almost nothing. Use a dedicated account/token, not your main one, and rotate it if it's ever pasted anywhere.
2. Put it in your host's environment variables (Vercel → Project → Settings → Environment Variables), never in the repo. Also set `NEXT_PUBLIC_SITE_URL`.
3. Deploy to Vercel. Edge image routes and CDN caching work out of the box.
4. When you outgrow one token: back the limiter and cache with **Vercel KV / Upstash Redis** (the in-memory versions are per-instance on serverless), and/or switch to a **GitHub App** installation token (higher limits, and it's the sanctioned way to scale — don't rotate multiple personal tokens to dodge limits, which GitHub's terms discourage). A "Sign in with GitHub" option would let heavy users spend their own quota instead of yours.

`npm run test:guard` (with `NODE_ENV=production`) exercises the limiter and quota logic.

## Architecture

```
src/lib/
  github.ts     GraphQL (token) → REST fallback → mock; 1h in-memory cache; getGrid()
  scoring.ts    raw profile → ratings, tier, badges, telemetry, tips (pure, no I/O)
  teams.ts      language → constructor mapping
  personas.ts   tiers and "plays like" matching
  compare.ts    head-to-head, standings, constructors
  og.tsx        Satori layouts for banner / vs images
src/components/DriverCardArt.tsx   one card design, used by the page AND the PNG routes
src/pages/                         index, driver, vs, grid, how-it-works, api/*
```

> `API.md`, `ARCHITECTURE.md`, `DEPLOYMENT.md`, `QUICKSTART.md`, `CONTRIBUTING.md` and `specdoc.txt` describe the original MVP and are out of date.

---

Unofficial fan project. Not affiliated with Formula 1, the FIA, or any team.
