# Contributing to Tripp Admin

Thanks for helping build the Tripp Tarot admin portal! This document explains how to set up a development environment, what we expect in a pull request, and how to report problems.

## Prerequisites

- Node.js **24.15** or newer
- [pnpm](https://pnpm.io/) (CI uses pnpm 10)
- A Cloudflare account (or the local Miniflare emulation that Wrangler provides) for anything that touches D1 or R2

## Setup

```bash
git clone https://github.com/AIKitLLC/tripp-admin.git
cd tripp-admin
pnpm install
cp .dev.vars.example .dev.vars
```

`.dev.vars.example` contains local placeholders only. **Never commit real secrets, emails or passwords** — `.dev.vars` is git-ignored on purpose. Production secrets are set with `wrangler secret put` and never written to the repository.

To seed a fresh local environment, see the seeding steps in [README.md](README.md#-hướng-dẫn-cài-đặt--chạy-local) (`curl -X POST .../api/users/login`, then `POST /api/tripp/seed` with an owner or admin token).

## Checks before opening a pull request

CI runs the same steps on every pull request (see [`.github/workflows/ci.yml`](.github/workflows/ci.yml)):

1. **Typecheck baseline** — `node scripts/typecheck-baseline.mjs`. `ci/tsc-baseline.txt` lists the TypeScript errors that already exist on the base branch. CI fails if your PR *adds* an error; the baseline may only shrink. If you fix a baselined error, remove the matching line(s) from `ci/tsc-baseline.txt` in the same PR. **Never add new entries to the baseline.** The `typecheck baseline can only shrink` step enforces the same rule against the PR base branch.
2. **Lint** — `pnpm lint`
3. **Integration tests** — `pnpm test:int`. CI generates a throwaway `PAYLOAD_SECRET` for the run; do not reuse the one from `.dev.vars`.
4. **UI changes** — also run `pnpm test:e2e`.
5. **Build** — `pnpm run build` must succeed; CI also verifies the OpenNext bundle.

## Where the tests live

- `tests/int/*.int.spec.ts` — Vitest integration-style tests. Import application code via the `@/` alias (for example `@/lib/tripp/cards`).
- `tests/e2e/` — end-to-end browser tests.

Add tests next to the area you change instead of rewriting existing assertions.

## Pull requests

- One issue per pull request; link it with `Closes #NN`.
- Keep PRs small and focused. If a change is risky (migrations, auth, permissions, secrets handling), say so explicitly in the description.
- Do not commit generated output, local databases or real credentials.
- Review feedback is expected and welcome. Be kind; maintainers are volunteers.

## Security

Report vulnerabilities privately using GitHub's private vulnerability reporting (**Security → Report a vulnerability**) or by contacting a maintainer directly. **Do not** open a public issue or post tokens, passwords, or personal data of any user.

## Labels

- `good first issue` — small, well-scoped tasks suitable for first-time contributors.
- `help wanted` — larger items where maintainer guidance is available.

## Further reading

- [README.md](README.md) — architecture overview and local setup (Vietnamese)
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — system design, secrets locations and deployment notes
- [.github/workflows/ci.yml](.github/workflows/ci.yml) — exactly what runs on every pull request
