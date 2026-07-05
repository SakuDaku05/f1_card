# Deployment Guide

## Local Development

### Prerequisites
- Node.js 16+
- npm or yarn
- GitHub account

### Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Create `.env.local`**
   ```bash
   cp .env.example .env.local
   ```

3. **Add GitHub Token (Optional)**
   - Visit [GitHub Settings → Developer Settings → Personal Access Tokens](https://github.com/settings/tokens)
   - Create a token with `public_repo` and `user:email` scopes
   - Add to `.env.local`:
     ```
     GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
     ```

4. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000)

### Development Commands

```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Format code
npm run format
```

## Vercel Deployment (Recommended)

### Option 1: Automatic Deployment from GitHub

1. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/yourusername/f1-github-cards.git
   git push -u origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Select "Import Git Repository"
   - Choose your f1-github-cards repo
   - Click "Import"

3. **Configure Environment**
   - In Vercel project settings, go to "Environment Variables"
   - Add `GITHUB_TOKEN` with your GitHub personal access token
   - Click "Save"

4. **Deploy**
   - Vercel automatically deploys from the main branch
   - Your app is live at `https://f1-cards-YOUR-NAME.vercel.app`

### Option 2: Manual Deployment with Vercel CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Deploy to production
vercel --prod
```

## Netlify Deployment

### Setup

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Connect to Netlify**
   - Go to [netlify.com](https://netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Connect your GitHub account
   - Select your repository
   - Set build command: `npm run build`
   - Set publish directory: `.next`

3. **Configure Environment**
   - In Netlify site settings, add environment variables
   - Add `GITHUB_TOKEN`

4. **Deploy**
   - Click "Deploy site"
   - Your app is live at `https://YOUR-SITE.netlify.app`

## Environment Variables

### Required (for Backend)
- `GITHUB_TOKEN` - GitHub Personal Access Token (optional, but recommended for higher rate limits)

### Frontend Env Vars
- `NEXT_PUBLIC_GITHUB_API_URL` - GitHub API URL (default: `https://api.github.com`)

## GitHub Token Scopes

When creating your GitHub token, select these scopes:
- `public_repo` - Access public repositories
- `user:email` - Access user email (optional)
- `read:user` - Read user profile data

## Performance Optimization

### Build Optimization
```bash
# Analyze bundle size
npm run build -- --analyze
```

### Runtime Optimization
- Card rendering uses Canvas API for fast rendering
- GitHub API results are not cached (fresh data on each request)
- Consider adding Redis cache for frequent requests later

## Troubleshooting Deployment

### Build Fails
- Check Node.js version: `node --version` (16+ required)
- Clear cache: `rm -rf .next node_modules && npm install`
- Check environment variables are set

### API 404 Errors
- Verify GitHub username exists and is public
- Check GitHub token has correct scopes
- Check rate limits: `curl -H "Authorization: token YOUR_TOKEN" https://api.github.com/rate_limit`

### Image Export Issues
- Ensure canvas is fully rendered before download
- Check browser console for errors
- Try different browser (Chrome, Firefox, Safari)

### Slow Performance
- Check function execution time in Vercel logs
- Profile with DevTools
- Consider caching GitHub API responses

## Monitoring

### Vercel Analytics
- Go to Vercel dashboard
- Check "Analytics" tab for:
  - Function execution time
  - API response times
  - Edge function logs

### Error Tracking
- Enable Sentry for error tracking (optional)
- Monitor API rate limit usage

## Scaling Considerations

### Rate Limiting
- Free tier: 60 requests/hour without token
- Authenticated: 5000 requests/hour
- Add cache layer if needed

### Database (Future)
- Current MVP uses no database
- For caching, consider:
  - Supabase
  - Redis
  - MongoDB Atlas

## SSL/HTTPS

- Vercel provides free SSL certificate
- Netlify provides free SSL certificate
- All deployments are HTTPS by default

## Custom Domain

### Vercel
1. Go to project Settings
2. Click "Domains"
3. Add your custom domain
4. Update DNS records at your domain provider
5. Wait for verification (up to 48 hours)

### Netlify
1. Go to Site Settings
2. Click "Domain Management"
3. Add custom domain
4. Update DNS records
5. Netlify auto-renews SSL certificate

## Rollback

### Vercel
- Go to Deployments
- Click the deployment you want to rollback to
- Click "Promote to Production"

### Netlify
- Go to Deploys
- Select the deployment to rollback to
- Click "Restore"

## Continuous Integration

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm install
      - run: npm run lint
      - run: npm run build
      - uses: vercel/action@main
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
```

## Security Checklist

- [ ] GitHub token never committed to repo
- [ ] Environment variables set in deployment platform
- [ ] `.env.local` in `.gitignore`
- [ ] HTTPS enabled
- [ ] No sensitive data in logs
- [ ] API rate limiting in place

## Maintenance

### Regular Tasks
- Monitor API rate limits
- Check error logs weekly
- Update dependencies monthly
- Review and optimize slow endpoints

### Dependency Updates
```bash
# Check for updates
npm outdated

# Update all packages
npm update

# Update specific package
npm install package@latest
```

## Support

- Vercel Docs: [vercel.com/docs](https://vercel.com/docs)
- Netlify Docs: [docs.netlify.com](https://docs.netlify.com)
- Next.js Docs: [nextjs.org/docs](https://nextjs.org/docs)
- GitHub API: [docs.github.com/en/rest](https://docs.github.com/en/rest)
