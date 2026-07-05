# 🏎️ F1 GitHub Card Generator

Transform your GitHub statistics into a stunning Formula 1–styled driver card with racing visuals and shareable images.

## Features

✨ **GitHub Profile Analysis**
- Analyzes your GitHub profile, repositories, and contributions
- Calculates 6 F1-style performance ratings

🏁 **F1 Card Generation**
- Beautiful Canvas-rendered driver cards
- Team-based color schemes (Ferrari, Mercedes, McLaren, Red Bull, Alpine, Aston Martin)
- Dynamic racing numbers

📥 **Download & Share**
- Export cards as PNG/JPEG images
- Share directly to social media
- Responsive design for all devices

## Tech Stack

- **Frontend**: Next.js 14 + React 18 + TypeScript
- **Styling**: TailwindCSS
- **Rendering**: HTML5 Canvas API
- **Backend**: Vercel Serverless Functions
- **API**: GitHub REST API
- **Hosting**: Vercel (free tier)

## Project Structure

```
f1-github-cards/
├── public/
├── src/
│   ├── components/
│   │   └── F1Card.tsx           # Card rendering component
│   ├── pages/
│   │   ├── api/
│   │   │   └── github-stats.ts  # GitHub API endpoint
│   │   ├── _app.tsx
│   │   ├── _document.tsx
│   │   └── index.tsx             # Main page
│   ├── styles/
│   │   └── globals.css
│   ├── types/
│   │   └── github.ts             # TypeScript definitions
│   └── utils/
│       └── statMapping.ts        # Stat calculation logic
├── .env.example
├── .gitignore
├── next.config.js
├── package.json
├── postcss.config.js
├── tailwind.config.js
└── tsconfig.json
```

## Data Mapping

Your GitHub metrics are converted to F1 attributes (0–99 scale):

| GitHub Metric | F1 Attribute | Description |
|---|---|---|
| Commit frequency | **SPEED** | Lap pace, coding velocity |
| Stars earned | **POWER** | Horsepower, recognition |
| Issues closed / PR merged | **CONTROL** | Precision, handling |
| Followers | **STRATEGY** | Team play, racecraft |
| Repository languages | **VERSATILITY** | Adaptability across tracks |
| Account consistency | **CONSISTENCY** | Reliability across seasons |

## Setup Instructions

### Prerequisites

- Node.js 16+ and npm/yarn
- A GitHub account
- GitHub personal access token (optional, for higher API rate limits)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/f1-github-cards.git
   cd f1-github-cards
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env.local
   ```

4. **Add your GitHub token (optional)**
   - Get a token from [GitHub Settings](https://github.com/settings/tokens)
   - Add it to `.env.local`:
     ```
     GITHUB_TOKEN=your_token_here
     ```

5. **Run locally**
   ```bash
   npm run dev
   ```
   Visit `http://localhost:3000`

## Deployment

### Deploy to Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Add environment variables (GITHUB_TOKEN)
   - Deploy!

3. **Live at**
   ```
   https://your-project.vercel.app
   ```

## Usage

1. Enter a GitHub username in the input field
2. Click "Generate Card"
3. View your F1 driver card with stats
4. Download as PNG or share with friends

## API Endpoint

**GET** `/api/github-stats?username=<username>`

**Response:**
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

## Customization

### Add Custom Teams
Edit `src/utils/statMapping.ts`:
```typescript
const F1_TEAMS = [
  { name: 'Ferrari', color: '#E8001F' },
  { name: 'Mercedes', color: '#00D4FF' },
  // Add more teams...
]
```

### Adjust Stat Calculations
Modify calculation functions in `src/utils/statMapping.ts`:
- `calculateCommitFrequency()` - SPEED formula
- `calculateStars()` - POWER formula
- `calculateControl()` - CONTROL formula
- `calculateVersatility()` - VERSATILITY formula

### Customize Card Design
Edit the canvas rendering in `src/components/F1Card.tsx`:
- Change colors, fonts, spacing
- Add sponsor logos or badges
- Adjust stat bar styling

## Roadmap

- ✅ Phase 1: MVP – Single card generator
- 🚀 Phase 2: Team branding & advanced visuals
- 📊 Phase 3: Season tracking & history
- 🎮 Phase 4: Gamification & achievements
- 👥 Phase 5: Leaderboards (optional)

## Known Limitations

- **API Rate Limits**: GitHub allows 60 requests/hour without auth, 5000/hour with token
- **Canvas Rendering**: Canvas output may vary slightly across browsers
- **Performance**: Large repositories (1000+) may take longer to process

## Troubleshooting

### "User not found" error
- Check the GitHub username spelling
- Ensure the account is public

### Low stat ratings
- Stats are normalized against typical GitHub usage
- Active contributors will have higher ratings

### Image download not working
- Check browser compatibility (all modern browsers supported)
- Try a different browser
- Clear cache if needed

## Contributing

Contributions welcome! Please:
1. Fork the repo
2. Create a feature branch
3. Commit changes
4. Push and create a PR

## License

MIT License - see LICENSE file for details

## Support

- 📧 Email: support@example.com
- 🐛 Issues: [GitHub Issues](https://github.com/yourusername/f1-github-cards/issues)
- 💬 Discussions: [GitHub Discussions](https://github.com/yourusername/f1-github-cards/discussions)

## Acknowledgments

- Formula 1 for inspiring the design
- GitHub API for the data
- Next.js community for the amazing framework

---

**Made with ❤️ for developers who love racing and code**
