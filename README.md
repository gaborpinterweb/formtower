# FormTower

One deployment. Unlimited client contact forms.

FormTower is an open-source, self-hosted contact form backend for freelancers and agencies.
It focuses on one workflow:

1. Build a client website
2. Create a FormTower project + form
3. Copy `POST /api/forms/{token}` endpoint
4. Receive submissions by email

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS + shadcn-style UI components
- Vercel Postgres + Drizzle ORM
- Mailgun (MVP provider)
- Argon2 password hashing

## Features in this MVP

- Single-user app with onboarding
  - Step 1: create administrator account
  - Step 2/3: configure Mailgun + test connection
- HTTP-only cookie sessions
- Encrypted provider credentials (`APP_ENCRYPTION_KEY`)
- Projects and forms management
- Domain allowlist + recipients per form
- Public form endpoint:
  - `POST /api/forms/{token}`
  - supports `application/json`, `application/x-www-form-urlencoded`, `multipart/form-data`
- Submission history persistence
- Dashboard metrics and recent submissions

## Environment variables

Copy `.env.example` to `.env.local` and update values:

```bash
cp .env.example .env.local
```

Required:

- `DATABASE_URL`
- `APP_ENCRYPTION_KEY` (32-byte key)

Recommended:

- `SESSION_SECRET`
- `NEXT_PUBLIC_APP_URL` / `APP_BASE_URL`

## Development

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Database

Schema is defined in `src/lib/db/schema.ts`.

Drizzle scripts:

```bash
npm run db:generate
npm run db:push
```

The app also performs runtime `CREATE TABLE IF NOT EXISTS` bootstrapping (`src/lib/db/bootstrap.ts`) to simplify first launch.

## Deploy to Vercel

1. Import repository into Vercel.
2. Add environment variables from `.env.example`.
3. Provision Vercel Postgres and set `DATABASE_URL`.
4. Deploy.
5. Open app and finish onboarding.
