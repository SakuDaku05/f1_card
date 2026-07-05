# Quick Start Guide

Get up and running in 5 minutes! 🚀

## Installation & Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup Environment
```bash
cp .env.example .env.local
```

### 3. (Optional) Add GitHub Token for Better Rate Limits
```bash
# Create token at: https://github.com/settings/tokens
# Scopes needed: public_repo, read:user
# Add to .env.local:
GITHUB_TOKEN=your_token_here
```

### 4. Start Development Server
```bash
npm run dev
```

### 5. Open in Browser
Visit `http://localhost:3000`

## Using the App

1. **Enter GitHub Username**
   - Type any public GitHub username (e.g., `torvalds`, `gvanrossum`)

2. **Generate Card**
   - Click "Generate Card" button
   - Wait for stats to load

3. **View Your F1 Card**
   - See your performance ratings
   - Check your assigned team and racing number

4. **Download or Share**
   - Click "📥 Download PNG" to save the card
   - Click "🔗 Share Card" to share on social media

## File Structure (Key Files)

```
src/
├── pages/
│   ├── index.tsx           ← Main page (input form)
│   └── api/
│       └── github-stats.ts ← Backend API
├── components/
│   └── F1Card.tsx          ← Card rendering
└── utils/
    └── statMapping.ts      ← Stat calculations
```

## The 6 F1 Stats

| Stat | Based On | What It Means |
|------|----------|---------------|
| **SPEED** | Commit frequency | How actively you code |
| **POWER** | Stars received | Your project popularity |
| **CONTROL** | Issues closed | Your precision & attention to detail |
| **STRATEGY** | Followers | Your influence in the community |
| **VERSATILITY** | Languages used | Your adaptability across tech stacks |
| **CONSISTENCY** | Account activity | Your reliability over time |

Each stat is rated 0-99, with higher being better.

## Example: Testing with Popular Developers

Try these usernames to see how the card looks:

```
torvalds       - Linus Torvalds (Linux creator)
gvanrossum     - Guido van Rossum (Python creator)
octocat        - GitHub's Octocat mascot
```

## Development Tips

### See Console Logs
- Open browser DevTools (F12)
- Check "Console" tab for any errors
- Check "Network" tab to see API calls

### Test the API Directly
```bash
# Open browser or use curl
curl "http://localhost:3000/api/github-stats?username=torvalds"
```

### Modify Card Styling
Edit `src/components/F1Card.tsx` to change:
- Colors (teamColor)
- Fonts
- Layout
- Stats display

### Customize Stat Formulas
Edit `src/utils/statMapping.ts` to change:
- How stats are calculated
- Min/max ranges
- Weighting factors

## Build for Production

### Local Build
```bash
npm run build
npm start
```

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel --prod
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for full instructions.

## Troubleshooting

### "User not found"
- Check spelling of username
- Make sure account is public

### Stats seem low/high
- Stats are normalized against typical GitHub activity
- Very active developers get higher scores
- New developers start with moderate scores

### Image download broken
- Use a modern browser (Chrome, Firefox, Safari, Edge)
- Check browser permissions
- Try clearing cache

### API errors
- Check GitHub token is valid (if using one)
- Check internet connection
- GitHub might be rate limiting (wait a few minutes)

## Next Steps

1. **Customize**
   - Change colors in `tailwind.config.js`
   - Edit card design in `F1Card.tsx`
   - Adjust stat formulas in `statMapping.ts`

2. **Deploy**
   - Follow [DEPLOYMENT.md](./DEPLOYMENT.md)
   - Get your own live URL
   - Share with friends!

3. **Enhance** (Future Ideas)
   - Add team selection
   - Add season tracking
   - Add leaderboards
   - Add badges/achievements

## Learn More

- [Next.js Docs](https://nextjs.org/docs)
- [GitHub API Docs](https://docs.github.com/en/rest)
- [TailwindCSS Docs](https://tailwindcss.com/docs)
- [Canvas API Docs](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API)

## Questions?

- Check existing issues: `github.com/yourusername/f1-github-cards/issues`
- Create a new issue with details
- Feel free to fork and experiment!

---

**Happy coding! 🏎️💨**
