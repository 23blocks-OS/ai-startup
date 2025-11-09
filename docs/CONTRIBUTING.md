# Contributing to AI Startup

Thank you for your interest in contributing to AI Startup! This document provides guidelines and instructions for contributing.

## Code of Conduct

Please be respectful and constructive in all interactions. We are committed to providing a welcoming and inclusive environment for all contributors.

## Getting Started

1. Fork the repository
2. Clone your fork: `git clone https://github.com/yourusername/ai-startup.git`
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Commit with clear messages
6. Push to your fork
7. Open a Pull Request

## Development Setup

Follow the [Getting Started Guide](./GETTING_STARTED.md) to set up your development environment.

## Code Style

### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Use meaningful variable and function names
- Add comments for complex logic

### Formatting

```bash
# Format your code before committing
cd backend && npm run format
cd frontend && npm run format
```

### Linting

```bash
# Run linters
cd backend && npm run lint
cd frontend && npm run lint
```

## Commit Messages

Follow conventional commit format:

```
type(scope): subject

body (optional)

footer (optional)
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

Examples:
```
feat(auth): add password reset functionality

fix(api): resolve database connection timeout

docs(readme): update installation instructions
```

## Pull Request Process

1. **Update Documentation**: If you add features, update the relevant docs
2. **Add Tests**: Include tests for new functionality
3. **Run Tests**: Ensure all tests pass
4. **Update Changelog**: Add entry to CHANGELOG.md (if applicable)
5. **Request Review**: Tag relevant maintainers

### PR Checklist

- [ ] Code follows project style guidelines
- [ ] Tests pass locally
- [ ] Documentation updated
- [ ] Commits follow conventional format
- [ ] No merge conflicts
- [ ] PR description clearly explains changes

## Testing

### Backend Tests

```bash
cd backend
npm test
```

### Frontend Tests

```bash
cd frontend
npm test
```

### E2E Tests

```bash
# Run end-to-end tests
npm run test:e2e
```

## Database Changes

When making database schema changes:

1. Update the Prisma schema: `backend/prisma/schema.prisma`
2. Create migration: `npx prisma migrate dev --name descriptive_name`
3. Update seed data if needed
4. Test migration on clean database

## API Changes

When modifying the API:

1. Update TypeScript types
2. Update API documentation
3. Maintain backward compatibility when possible
4. Version breaking changes appropriately

## Feature Requests

1. Check existing issues for duplicates
2. Open a new issue with:
   - Clear description
   - Use cases
   - Expected behavior
   - Potential implementation approach

## Bug Reports

Include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots (if applicable)
- Error messages/logs

## Security Issues

**Do not** open public issues for security vulnerabilities. Instead:
- Email security concerns to: security@ai-startup.com
- Include detailed description and reproduction steps
- Allow time for patch before public disclosure

## Review Process

1. Maintainers review PRs within 48-72 hours
2. Address review feedback promptly
3. Once approved, maintainer will merge
4. Delete your feature branch after merge

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Mentioned in release notes
- Credited in documentation

## Questions?

- Open a discussion in GitHub Discussions
- Check existing documentation
- Ask in community channels

Thank you for contributing to AI Startup!
