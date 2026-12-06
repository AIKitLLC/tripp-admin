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

`node scripts/typecheck-baseline.mjs` compares each diagnostic's file, TypeScript error code, and message against `ci/tsc-baseline.txt`. It fails for both new diagnostics and diagnostics that are no longer reported. When you fix an existing error, run `node scripts/typecheck-baseline.mjs --write`, review the diff, and commit the corresponding removal. The ratchet in CI rejects added baseline lines relative to the merge base, so fix any new diagnostics rather than adding them to the baseline.

## Where tests go

- `tests/int/**/*.int.spec.ts` — Vitest integration tests (use the `@/` path alias).
- `tests/e2e/` — Playwright end-to-end tests (run with `pnpm test:e2e`).

## Security

- Report vulnerabilities privately to the maintainers. Do not share sensitive details in public issues or pull requests.
- Never post secrets, tokens, real emails or passwords in issues, tests, fixtures or PR descriptions.

## Labels

- `good first issue` — small, well-scoped tasks for first-time contributors.
- `help wanted` — tasks the maintainers would like help with.

## Pull requests

- Keep changes focused; small PRs merge faster.
- Link the issue you fix (`Closes #N`) and say what you verified.
- CI runs lint, the baseline check and ratchet fixture, integration tests, the build, and the OpenNext bundle, among other checks.
