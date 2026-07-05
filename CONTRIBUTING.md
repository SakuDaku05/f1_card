# Contributing to F1 GitHub Card Generator

Thank you for your interest in contributing! We welcome all kinds of contributions.

## Code of Conduct

Be respectful and inclusive. We're building this together.

## How to Contribute

### 1. Report Bugs

Found a bug? Let us know!

- **Check existing issues** first to avoid duplicates
- **Create a new issue** with:
  - Clear title describing the bug
  - Step-by-step reproduction steps
  - Expected vs actual behavior
  - Screenshots if applicable
  - Your environment (OS, browser, Node version)

### 2. Suggest Enhancements

Have an idea? We'd love to hear it!

- **Check existing issues** to see if it's already discussed
- **Create a new issue** with:
  - Clear title
  - Detailed description of the feature
  - Use cases and benefits
  - Any relevant examples or mockups

### 3. Submit Code Changes

Ready to code? Here's how:

#### Setup
```bash
# Fork the repository on GitHub
# Clone your fork
git clone https://github.com/YOUR-USERNAME/f1-github-cards.git
cd f1-github-cards

# Add upstream
git remote add upstream https://github.com/ORIGINAL-OWNER/f1-github-cards.git

# Install dependencies
npm install
```

#### Create a Branch
```bash
# Update main
git fetch upstream
git checkout main
git merge upstream/main

# Create feature branch
git checkout -b feature/your-feature-name
# or for bug fixes
git checkout -b fix/bug-description
```

#### Make Changes
- Write clean, readable code
- Follow the existing code style
- Add comments for complex logic
- Update TypeScript types
- Test your changes locally

#### Code Style
- **Formatting**: Use Prettier (run `npm run format`)
- **Linting**: Follow ESLint rules (run `npm run lint`)
- **Naming**: Use camelCase for variables/functions, PascalCase for components/classes
- **Types**: Always use TypeScript types, avoid `any`

#### Testing
```bash
# Run development server
npm run dev

# Test your changes
# - Manual testing in browser
# - Check Console for errors
# - Test different usernames
# - Test mobile responsive design

# Check linting
npm run lint

# Build production
npm run build
```

#### Commit Messages
```bash
# Good commit messages
git commit -m "Add feature: export card as JPEG"
git commit -m "Fix: resolve card rendering on Safari"
git commit -m "Docs: update deployment guide for Netlify"
git commit -m "Refactor: simplify stat calculation logic"

# Avoid vague messages
# ❌ git commit -m "Update"
# ❌ git commit -m "Fix bugs"
# ❌ git commit -m "Changes"
```

#### Push and Create Pull Request
```bash
# Push to your fork
git push origin feature/your-feature-name

# Go to GitHub and create a Pull Request
# - Clear title
# - Description of changes
# - Link any related issues (#123)
# - Screenshots if UI changes
```

## Pull Request Guidelines

### Before Submitting
- [ ] Code follows project style
- [ ] All tests pass (`npm run lint` and `npm run build`)
- [ ] No new warnings introduced
- [ ] Changes are well-documented
- [ ] Commit messages are clear
- [ ] No unrelated changes included

### PR Description Template
```markdown
## Description
Brief description of what this PR does.

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation update
- [ ] Performance improvement
- [ ] Code refactoring

## Related Issues
Fixes #123
Related to #456

## Changes Made
- Change 1
- Change 2
- Change 3

## Testing
How to test these changes:
1. Step 1
2. Step 2
3. Step 3

## Screenshots
(if UI changes)

## Additional Notes
Any other context or information.
```

## Development Guidelines

### Project Structure
```
src/
├── pages/          # Next.js pages & API routes
├── components/     # React components
├── types/          # TypeScript definitions
├── utils/          # Utility functions
├── config/         # Configuration
└── styles/         # Global styles
```

### Adding Features

**New Component:**
```typescript
// src/components/MyComponent.tsx
interface MyComponentProps {
  // props
}

export default function MyComponent({ /* props */ }: MyComponentProps) {
  return (
    // JSX
  )
}
```

**New API Route:**
```typescript
// src/pages/api/my-endpoint.ts
import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Handler logic
}
```

**New Utility:**
```typescript
// src/utils/myUtils.ts
export function myFunction(param: string): number {
  // Function logic
}
```

### Type Safety
- Always define interfaces/types
- Avoid using `any`
- Use `unknown` if type is truly unknown
- Export types from dedicated files

### Comments
- Only comment the WHY, not the WHAT
- Self-documenting code is preferred
- Update comments if logic changes

## Performance

When making changes:
- Check bundle size impact
- Avoid unnecessary re-renders
- Optimize Canvas rendering
- Use efficient algorithms

## Documentation

- Update relevant `.md` files
- Keep README.md current
- Document API changes
- Add examples for new features

## Areas to Contribute

### Easy (Good for first-timers)
- [ ] Fix typos in documentation
- [ ] Improve README
- [ ] Add code comments
- [ ] Create GitHub issues
- [ ] Test on different browsers

### Medium (Core features)
- [ ] Add new F1 stat calculations
- [ ] Improve card design
- [ ] Add card customization
- [ ] Optimize performance
- [ ] Improve error handling

### Hard (Advanced)
- [ ] Add database integration
- [ ] Implement caching
- [ ] Add advanced features
- [ ] Optimize API calls
- [ ] Security improvements

## Review Process

1. **Automated Checks**
   - ESLint passes
   - Build succeeds
   - No breaking changes

2. **Code Review**
   - Maintainers review code
   - May request changes
   - Can be back-and-forth

3. **Approval**
   - Changes approved
   - Ready to merge

## Merging

- Squash and merge for clean history
- Update CHANGELOG if needed
- Delete feature branch

## After Merge

- Your contribution is live! 🎉
- Share with others
- Get credited in docs/releases

## Questions?

- 💬 Start a Discussion on GitHub
- 📧 Email: support@example.com
- 🐛 Create an issue for problems

## Recognition

Contributors will be recognized in:
- README.md
- Release notes
- GitHub insights

---

**Thank you for contributing! You're awesome! 🚀**
