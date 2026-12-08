# Tripp Tarot & Chat Service (Admin Portal)

**English** | [Tiếng Việt](README.md)

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/AIKitLLC/tripp-admin)

**Tripp Admin** is the administrative platform and AI Tarot reading service interface, built in Vietnamese, on a **Cloudflare Serverless Edge** architecture based on the [cloudflare-admin-template](https://github.com/AIKitLLC/cloudflare-admin-template).

The project combines **Payload CMS v3**, **Next.js (App Router)**, **Cloudflare D1 (SQLite)**, **Cloudflare R2**, and **Cloudflare Workers AI**.

---

## ✨ Key Features

### 1. Tarot Reading & Chat Service (`/` and `/api/tripp/*`)
- **Standard 78-card deck (Rider–Waite–Smith adaptation):** 22 Major Arcana and 56 Minor Arcana cards with full symbols, glyphs, upright and reversed meanings in Vietnamese / English.
- **6 diverse spread types:**
  - *Daily Message (1 card)*
  - *Three-Card Spread (3 cards: Past, Present, Next Step)*
  - *Love Tarot (3 cards)*
  - *Career & Money Tarot (3 cards)*
  - *Yes / No Question (1 card)*
  - *Yearly Spread (12 cards)*
- **Cryptographically secure shuffling:** Fisher–Yates algorithm with `crypto.getRandomValues()` eliminates modulo bias.
- **Reflective dialogue:** Multi-turn conversation tracking user psychology and resources rather than fortune-telling.

### 2. Full-Featured Admin Portal (`/admin`)
Modern Payload CMS v3 admin system running directly on Cloudflare D1:
- **`Cards` (78 Cards):** Edit meanings, symbols, R2 images for each card.
- **`Spreads` (Spread Types):** Manage position definitions, card counts, and spread descriptions.
- **`ContextFlows` (AI Configuration):** Manage prompt pipelines, tone (warm, concise, supportive), depth (brief, balanced, deep), and AI quality directives.
- **`ReadingSessions` (Session Logs):** Track user reading history, questions, drawn cards, token consumption, and AI model used.
- **`AuditLogs` (System Audit):** Log all admin actions (card edits, flow updates, etc.).
- **`Users` (Role Management):** Role separation: `owner`, `admin`, `editor`, `viewer`.

---

## ⚡ Tech Stack

- **Framework:** [Payload CMS v3](https://payloadcms.com) (Code-first, type-safe headless CMS & admin engine)
- **Frontend / SSR:** [Next.js](https://nextjs.org) (App Router, React 19)
- **Runtime:** [Cloudflare Workers](https://workers.cloudflare.com) via [@opennextjs/cloudflare](https://opennext.js.org/cloudflare)
- **Database:** [Cloudflare D1](https://developers.cloudflare.com/d1/) (Serverless distributed SQLite with `@payloadcms/db-d1-sqlite`)
- **Storage:** [Cloudflare R2](https://developers.cloudflare.com/r2/) (`@payloadcms/storage-r2`)
- **AI Inference:** [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/) (`@cf/qwen/qwen3-30b-a3b-fp8`)

---

## 🚀 Installation & Local Development Guide

### 1. Install Dependencies

```bash
git clone https://github.com/AIKitLLC/tripp-admin.git
cd tripp-admin
pnpm install
```

### 2. Environment Configuration

Local reads `PAYLOAD_SECRET` and `OWNER_EMAIL` from `.dev.vars` (Wrangler does not commit this file):

```bash
cp .dev.vars.example .dev.vars
```

Values in `.dev.vars.example` are for local use only. Production rejects missing secrets, placeholders, or secrets shorter than 32 characters.

`OWNER_EMAIL` is a pre-configured email, not committed. Public registration and first-user form are both closed. The `owner` account is created only once via a bootstrap command (see step 5). That email does not automatically become an owner if someone submits a registration form.

### 3. Run Development Server

Authenticate Wrangler (if not already):
```bash
pnpm wrangler login
```

Start local (Wrangler will emulate D1 and R2 locally):
```bash
pnpm dev
```

- **Tarot Interface:** [http://localhost:3000](http://localhost:3000)
- **Admin Portal:** [http://localhost:3000/admin](http://localhost:3000/admin)

### 4. Initialize Seed Data (Cards & Spreads)

The `owner` account is the user created by the bootstrap command with the exact `OWNER_EMAIL`. The owner creates `admin` accounts. Log in to Payload, then call the seed endpoint. The endpoint rejects unauthenticated requests (401) and `editor` / `viewer` roles (403). Re-running does not create duplicate records if Cards or Spreads already have data. Production keeps this route enabled: the initial load for an empty D1 uses the same path, after the owner has created an admin. No separate env flag is added.

```bash
curl -X POST http://localhost:3000/api/users/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"you@example.com","password":"your-password"}'

curl -X POST http://localhost:3000/api/tripp/seed \
  -H "Authorization: JWT <token>"
```

---

## 📡 API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/tripp/reading` | `POST` | Draw cards and receive initial spread analysis |
| `/api/tripp/chat` | `POST` | Send follow-up question in the reflective dialogue |
| `/api/tripp/cards` | `GET` | List all 78 Tarot cards |
| `/api/tripp/spreads` | `GET` | List all spread types |
| `/api/tripp/status` | `GET` | Service health status |
| `/api/tripp/seed` | `POST` | Seed Cards and Spreads if empty. Only `owner` or `admin`. |
| `/api/cards`, `/api/spreads`... | `GET/POST` | Auto-generated Payload CMS REST APIs |

---

## 🚢 Deploy to Cloudflare Workers

1. Create D1 database:
```bash
pnpm wrangler d1 create tripp-admin
```

2. Create R2 bucket:
```bash
pnpm wrangler r2 bucket create tripp-admin
```

3. Update `database_id` in `wrangler.jsonc`.

4. Set a **new** `PAYLOAD_SECRET` before deploying. The old value is in git history: treat as compromised, even if the repo is private, and rotate. Do not rewrite git history.

```bash
openssl rand -base64 48
pnpm wrangler secret put PAYLOAD_SECRET
```

Paste the new value when Wrangler prompts. Do not reuse the old value. Rotating the secret logs out all sessions. `wrangler secret put` creates a version and deploys the Worker immediately.

`pnpm run deploy:database` runs migrations with `NODE_ENV=production`, so that process also needs a valid `PAYLOAD_SECRET` in the environment (not committed). The Worker secret is not automatically available in the shell.

5. Set `OWNER_EMAIL`, then create the owner once from your local machine. Do not commit email or password. Public registration is closed. The command rejects if `OWNER_BOOTSTRAP` is not `1`, and closes permanently after successful creation (even if the owner row is deleted).

```bash
pnpm wrangler secret put OWNER_EMAIL
OWNER_BOOTSTRAP=1 OWNER_EMAIL=you@example.com OWNER_PASSWORD='set-a-password' pnpm bootstrap:owner
```

`OWNER_PASSWORD` exists only in that command. Do not write it to `.dev.vars` and do not set it on the Worker. Users created by admins afterward must verify email before logging in.

6. Run migrations and deploy:
```bash
pnpm payload migrate:create
pnpm run deploy
```

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, checks and the typecheck baseline ratchet.

## 📄 License

[MIT](./LICENSE) © [AIKit LLC](https://github.com/AIKitLLC)
