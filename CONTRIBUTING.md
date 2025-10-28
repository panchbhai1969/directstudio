# Contributing to Direct Studio Screen Recorder

Thank you for your interest in contributing to Direct Studio Screen Recorder! We welcome contributions from the community.

**By Panchbhai Technologies LLP**

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How to Contribute](#how-to-contribute)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)

## Code of Conduct

This project adheres to a Code of Conduct that all contributors are expected to follow. Please read [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git
- A GitHub account
- Basic knowledge of React, Next.js, and TypeScript

### Setting Up Development Environment

1. **Fork the repository** on GitHub

2. **Clone your fork**:
   ```bash
   git clone https://github.com/YOUR_USERNAME/timora.git
   cd timora
   ```

3. **Add upstream remote**:
   ```bash
   git remote add upstream <repository-url>
   ```

4. **Install dependencies**:
   ```bash
   npm install
   ```

5. **Set up environment variables**:
   ```bash
   cp .env.example .env
   # Edit .env with your credentials (see SELF_HOSTING.md for details)
   ```

6. **Start development server**:
   ```bash
   npm run dev
   ```

7. **Verify everything works** by visiting `http://localhost:3000`

## How to Contribute

### Types of Contributions We Welcome

- 🐛 Bug fixes
- ✨ New features (please discuss in an issue first)
- 📝 Documentation improvements
- 🎨 UI/UX enhancements
- ♿ Accessibility improvements
- 🌍 Translations/internationalization
- ⚡ Performance optimizations
- 🧪 Test coverage improvements

### Before You Start

1. **Check existing issues** to see if someone is already working on it
2. **Open an issue** to discuss major changes before starting work
3. **Comment on the issue** to let others know you're working on it

## Development Workflow

### 1. Create a Branch

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create a new feature branch
git checkout -b feature/your-feature-name
# or for bug fixes
git checkout -b fix/issue-number-description
```

### 2. Make Your Changes

- Write clean, readable code
- Follow existing code style and patterns
- Add comments for complex logic
- Update documentation if needed
- Write/update tests if applicable

### 3. Test Your Changes

```bash
# Run linting
npm run lint

# Build to check for errors
npm run build

# Test the production build
npm run start

# Manual testing in browser
```

### 4. Commit Your Changes

Follow our [commit guidelines](#commit-guidelines) (see below).

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Define proper types, avoid `any` when possible
- Use interfaces for object shapes
- Export types that other files might need

### React/Next.js

- Use functional components with hooks
- Keep components small and focused
- Use Server Components by default (App Router)
- Use Client Components only when needed (`'use client'`)
- Follow Next.js App Router conventions

### File Structure

```
/app              # Next.js App Router pages and API routes
/components       # React components (use PascalCase)
  /ui             # Reusable UI components
  ComponentName.tsx
/lib              # Utility functions and configurations
/hooks            # Custom React hooks (use camelCase, start with 'use')
/types            # Shared TypeScript types
```

### Naming Conventions

- **Components**: PascalCase (`VideoEditor.tsx`)
- **Utilities**: camelCase (`formatDuration.ts`)
- **Hooks**: camelCase starting with 'use' (`useVideoPlayer.ts`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_VIDEO_SIZE`)
- **CSS classes**: kebab-case or Tailwind utilities

### Code Style

- Use 2 spaces for indentation
- Use single quotes for strings
- Add semicolons
- Use trailing commas in multi-line objects/arrays
- Max line length: 100 characters (soft limit)
- Use arrow functions for callbacks

Example:
```typescript
import { useState } from 'react';

interface VideoProps {
  url: string;
  autoplay?: boolean;
}

export function VideoPlayer({ url, autoplay = false }: VideoProps) {
  const [isPlaying, setIsPlaying] = useState(autoplay);

  const handlePlay = () => {
    setIsPlaying(true);
  };

  return (
    <div className="video-player">
      {/* Component JSX */}
    </div>
  );
}
```

## Commit Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/) specification.

### Commit Message Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, no logic change)
- `refactor`: Code refactoring (no feature change or bug fix)
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks (dependencies, config, etc.)
- `ci`: CI/CD changes

### Examples

```bash
feat(editor): add keyboard shortcuts for timeline navigation

fix(upload): resolve S3 presigned URL expiration issue

docs(readme): update self-hosting instructions

refactor(components): extract timeline scrubber into separate component

perf(video): optimize WebGL shader for real-time effects
```

### Commit Message Rules

- Use present tense ("add feature" not "added feature")
- Use imperative mood ("move cursor to..." not "moves cursor to...")
- First line max 72 characters
- Reference issues/PRs in footer: `Closes #123` or `Fixes #456`

## Pull Request Process

### Before Submitting

- [ ] Code follows project style guidelines
- [ ] Self-review of your own code
- [ ] Commented complex/hard-to-understand areas
- [ ] Updated relevant documentation
- [ ] No console errors or warnings
- [ ] Tested on Chrome (primary supported browser)
- [ ] Branch is up-to-date with main

### PR Title

Use the same format as commit messages:
```
feat(editor): add keyboard shortcuts for timeline navigation
```

### PR Description Template

```markdown
## Description
Brief description of what this PR does

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues
Closes #123

## Changes Made
- Change 1
- Change 2
- Change 3

## Screenshots (if applicable)
[Add screenshots]

## Testing
How has this been tested?
- [ ] Manual testing in development
- [ ] Tested on production build
- [ ] Tested on different browsers (if UI change)

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-reviewed code
- [ ] Commented complex areas
- [ ] Updated documentation
- [ ] No new warnings
```

### Review Process

1. Maintainers will review your PR within 7 days
2. Address any requested changes
3. Once approved, a maintainer will merge your PR
4. Your contribution will be included in the next release!

## Reporting Bugs

### Before Submitting a Bug Report

1. **Search existing issues** to avoid duplicates
2. **Try the latest version** to see if it's already fixed
3. **Gather information**:
   - Browser version and OS
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots or screen recordings
   - Console errors (if any)

### Bug Report Template

```markdown
**Describe the bug**
A clear description of what the bug is.

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What you expected to happen.

**Screenshots**
If applicable, add screenshots.

**Environment:**
- OS: [e.g., macOS 13.0]
- Browser: [e.g., Chrome 120]
- Version: [e.g., v0.1.0]

**Additional context**
Any other context about the problem.
```

## Suggesting Features

### Before Suggesting

1. **Check if it's already suggested** in existing issues
2. **Determine if it fits** the project scope and vision
3. **Consider alternatives** and how it would work

### Feature Request Template

```markdown
**Is your feature request related to a problem?**
A clear description of the problem.

**Describe the solution you'd like**
A clear description of what you want to happen.

**Describe alternatives you've considered**
Other solutions or features you've considered.

**Additional context**
Any other context, mockups, or examples.

**Would you be willing to contribute?**
- [ ] Yes, I can work on this
- [ ] No, just suggesting
```

## Questions?

- 💬 Open a Discussion on the repository
- 📧 Email: support@directstudio.io
- 🌐 Website: [directstudio.io](https://directstudio.io)
- 📖 Read [SELF_HOSTING.md](SELF_HOSTING.md) for deployment help

## License

By contributing, you agree that your contributions will be licensed under the same [Functional Source License](LICENSE) as the project.

---

Thank you for contributing to Direct Studio Screen Recorder! 🎉

**Panchbhai Technologies LLP** • [directstudio.io](https://directstudio.io)
