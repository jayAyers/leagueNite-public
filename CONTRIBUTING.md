# Contributing to LeagueNite

Thank you for your interest in contributing to LeagueNite! We welcome contributions from the community.

## 🚀 Getting Started

### Prerequisites
- .NET 9.0 SDK
- Node.js 18+
- PostgreSQL 15+
- Git

### Setup Development Environment
1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/leagueNite-public.git`
3. Follow the setup instructions in [DEVELOPMENT.md](DEVELOPMENT.md)

## 🤝 How to Contribute

### Reporting Bugs
- Check if the bug has already been reported in [Issues](https://github.com/jayAyers/leagueNite-public/issues)
- If not, create a new issue with:
  - Clear description of the bug
  - Steps to reproduce
  - Expected vs actual behavior
  - Screenshots if applicable
  - Environment details (OS, .NET version, browser)

### Suggesting Features
- Open an issue with the `enhancement` label
- Describe the feature and its use case
- Explain how it benefits users

### Submitting Code

#### 1. Create a Branch
```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/your-bug-fix
```

#### 2. Make Your Changes
- Write clean, readable code
- Follow existing code style
- Add tests for new features
- Update documentation as needed

#### 3. Test Your Changes
```bash
# Backend tests
cd LeagueNiteAPI.Tests
dotnet test

# Frontend
cd LOVABLE/app
npm test
```

#### 4. Commit Your Changes
```bash
git add .
git commit -m "feat: add feature description"
# or
git commit -m "fix: fix bug description"
```

**Commit Message Format:**
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation only
- `style:` - Code style/formatting
- `refactor:` - Code refactoring
- `test:` - Adding tests
- `chore:` - Maintenance tasks

#### 5. Push and Create Pull Request
```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub with:
- Clear title and description
- Link to related issue (if applicable)
- Screenshots/demos for UI changes
- Testing instructions

## 📝 Code Style Guidelines

### C# (.NET)
- Follow [Microsoft C# Coding Conventions](https://learn.microsoft.com/en-us/dotnet/csharp/fundamentals/coding-style/coding-conventions)
- Use PascalCase for public members
- Use camelCase for private fields
- Add XML documentation for public APIs

### TypeScript/React
- Use functional components with hooks
- Follow [Airbnb React Style Guide](https://github.com/airbnb/javascript/tree/master/react)
- Use TypeScript for type safety
- Use descriptive variable names

### General
- Keep functions small and focused
- Write self-documenting code
- Add comments for complex logic
- No console.log statements in production code

## 🧪 Testing Requirements

### Required Tests
- Unit tests for business logic
- Integration tests for API endpoints
- Component tests for React components
- E2E tests for critical user flows (where applicable)

### Test Coverage
- Aim for 80%+ code coverage
- All new features must include tests
- Bug fixes should include regression tests

## 📚 Documentation

### Code Documentation
- Add XML documentation for public C# classes/methods
- Use JSDoc for TypeScript functions
- Update README if adding major features
- Document API changes in DEVELOPMENT.md

### User Documentation
- Update user-facing docs for new features
- Include screenshots/examples where helpful
- Keep documentation concise and clear

## 🔍 Pull Request Review Process

### What We Look For
- ✅ Code follows style guidelines
- ✅ Tests pass and coverage is maintained
- ✅ Documentation is updated
- ✅ No breaking changes (or clearly documented)
- ✅ Commit messages are clear
- ✅ PR description explains changes

### Review Timeline
- Initial review within 2-3 days
- Feedback provided for improvements
- Merged once approved by maintainer

## 🎯 Good First Issues

Look for issues labeled `good first issue` - these are great for newcomers!

## 💬 Questions?

- Open a [Discussion](https://github.com/jayAyers/leagueNite-public/discussions)
- Check existing issues
- Review [DEVELOPMENT.md](DEVELOPMENT.md)

## 📜 Code of Conduct

Please read our [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) before contributing.

## 🙏 Thank You!

Every contribution, no matter how small, helps make LeagueNite better. We appreciate your time and effort!

---

**Happy Coding!** 🎳
