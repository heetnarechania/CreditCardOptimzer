# Credit Card Optimizer (Canada)

Website-first rewards decision-support platform.

## Current Status

- Feature 1 in progress: authentication foundation
- Auth modes: email/password, Google, Apple
- Supporting flows: email verification, resend verification, forgot/reset password
- Docs hub: `docs/MASTER_EXECUTION.md`

## Tech Stack

- Next.js 16 (App Router) + TypeScript
- Prisma ORM + PostgreSQL
- Auth.js (NextAuth v5)
- Resend for transactional emails

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp .env.example .env
```

3. Set values in `.env` for:
- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`
- `AUTH_APPLE_ID` and `AUTH_APPLE_SECRET`
- `RESEND_API_KEY`
- `EMAIL_FROM`

4. Generate Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init_auth
```

5. Start development server:

```bash
npm run dev
```

Open http://localhost:3000

## API Endpoints (Feature 1)

- `POST /api/auth/register`
- `POST /api/auth/verify-email`
- `POST /api/auth/resend-verification`
- `POST /api/auth/forgot-password`
- `POST /api/auth/reset-password`
- `GET|POST /api/auth/[...nextauth]`

## Multi-Agent Execution Docs

- Master tracker: `docs/MASTER_EXECUTION.md`
- Data freshness architecture: `docs/DATA_FRESHNESS_PLAN.md`

## Next Steps

1. Finalize Feature 1 test automation and hardening.
2. Implement Feature 2 onboarding and profile.
3. Implement Feature 3 card wallet with archive support.
