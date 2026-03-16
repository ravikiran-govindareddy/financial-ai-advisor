# Security Policy

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub Issues.

Instead, open a [GitHub Security Advisory](../../security/advisories/new) (private) or send an email describing the issue. Include:

- A description of the vulnerability
- Steps to reproduce
- Potential impact
- Any suggested fix (optional)

You can expect an acknowledgement within **48 hours** and a resolution or mitigation plan within **7 days** for confirmed issues.

## Scope

This policy covers the code in this repository. It does not cover third-party services (OpenAI, MongoDB Atlas, Google OAuth, Azure) — report those to their respective security teams.

## Supported Versions

Only the latest commit on the `main` branch is actively maintained.

## Security Design Notes

- **No passwords stored** — authentication is Google OAuth 2.0 only
- **Stateless JWTs** — no server-side session storage
- **User data isolation** — all queries are scoped by `userId`; the RAG pipeline injects `userId` filters to prevent cross-user data leakage
- **Secrets never in code** — all credentials are injected via environment variables or Kubernetes Secrets; see `.gitignore` and `application.properties.example`
