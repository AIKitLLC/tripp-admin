# Contributing

Thanks for helping build tripp-admin (Tripp Tarot & Chat Service — Cloudflare-native Payload CMS v3 admin portal, D1, R2). This guide covers setup, checks, and conventions.

## Setup

Requires Node.js >= 24.15 (see `engines` in `package.json`) and pnpm.

```bash
git clone https://github.com/AIKitLLC/tripp-admin.git
cd tripp-admin
pnpm install
cp .dev.vars.example .dev.vars   # local-only values; never commit real secrets, emails or passwords
```

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how the pieces fit together.

## Checks before a pull request

```bash
pnpm lint                                # eslint
node scripts/typecheck-baseline.mjs      # what CI runs (there is no `pnpm typecheck` script)
pnpm test:int                            # Vitest integration tests
pnpm test:e2e                            # Playwright (for UI changes)
```

### The typecheck baseline ratchet

`node scripts/typecheck-baseline.mjs` compares the current TypeScript error count against the committed baseline in `ci/tsc-baseline.txt`. CI fails if the number of errors grows. The ratchet can only shrink: fix an error, and the baseline is lowered accordingly. Never raise the baseline to make CI pass — fix the error instead. If you intentionally change the baseline, explain why in the PR description.

## Where tests go

- `tests/int/**/*.int.spec.ts` — Vitest integration tests (use the `@/` path alias).
- `tests/e2e/` — Playwright end-to-end tests (run with `pnpm test:e2e`).

## Security

- Report vulnerabilities privately (see the security policy in the README) — do not open public issues with exploit details.
- Never post secrets, tokens, real emails or passwords in issues, tests, fixtures or PR descriptions.

## Labels

- `good first issue` — small, well-scoped tasks for first-time contributors.
- `help wanted` — tasks the maintainers would like help with.

## Pull requests

- Keep changes focused; small PRs merge faster.
- Link the issue you fix (`Closes #N`) and say what you verified.
- CI runs lint, the typecheck baseline, and integration tests.
