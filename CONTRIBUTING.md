# Contributing to FinancialAI

Thank you for your interest in contributing!

## Getting Started

1. Fork the repository
2. Clone your fork and set up the project locally — follow the **Local Development** section in [README.md](README.md)
3. Create a branch: `git checkout -b feature/your-feature-name`

## Branch Naming

| Type | Pattern | Example |
|---|---|---|
| Feature | `feature/short-description` | `feature/add-expense-chart` |
| Bug fix | `fix/short-description` | `fix/pdf-parse-crash` |
| Chore | `chore/short-description` | `chore/upgrade-spring-boot` |

## Making Changes

- Keep PRs focused — one logical change per PR
- Run the backend tests before submitting: `mvn test`
- Run the frontend type-check: `npm run build`
- Do not commit `.env.local`, `application.properties`, or any file containing real credentials

## Pull Request Checklist

- [ ] Tests pass (`mvn test` / `npm run build`)
- [ ] No sensitive data (API keys, credentials, real IPs) in the diff
- [ ] PR description explains *what* changed and *why*

## Reporting Bugs

Open a GitHub Issue with:
- Steps to reproduce
- Expected vs actual behavior
- Backend/frontend version (or commit SHA)

## Security Issues

Please **do not** open a public issue for security vulnerabilities. See [SECURITY.md](SECURITY.md).
