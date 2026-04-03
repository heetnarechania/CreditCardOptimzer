# Master Execution Document

Project: Canada Credit Card Rewards Platform
Date: 2026-04-03
Scope mode: One feature at a time
Current feature: Feature 1 - Authentication Foundation

## Program Manager Summary
- Language: English only (approved)
- Archived cards: included in scope (approved)
- Feature 6 loyalty management: included in MVP (approved)
- Authentication: email/password + Google + Apple + sign up + resend verification (in progress)
- Data freshness requirement: API-first + scraping fallback service (designed, implementation queued)
- Execution model: multi-agent parallel tracks with PM-controlled integration

## Database Decision
- Chosen: PostgreSQL + Prisma ORM
- Why: strong relational integrity for users/auth/audit + easy future scaling and analytics

## Multi-Agent Team and Communication Matrix
| Agent ID | Specialty | Current Deliverable | Status | Inputs Consumed | Outputs Produced | Handoff Target |
|---|---|---|---|---|---|---|
| A1 | Auth Architecture | Feature 1 auth blueprint | done | product scope | security/auth flow design | A3, A4, PM |
| A2 | Prisma/Data | auth-first schema | done | A1 requirements | schema draft + indexing | A3 |
| A3 | NextAuth Implementer | concrete app integration | done | A1, A2 | file-level implementation plan | Dev |
| A4 | Security | threat model and controls | done | A1, A3 | security checklist + abuse controls | Dev, QA |
| A5 | Email Deliverability | verify/reset email flow | done | A1 | email templates and resend policy | Dev |
| A6 | UX | mobile-first auth UX | done | A1 | sign in/sign up/forgot/reset UX | Dev, QA |
| A7 | QA | auth test matrix | done | A1, A3, A4, A6 | unit/integration/e2e/accessibility matrix | QA |
| A8 | Data Ingestion | freshness pipeline for card benefits | done | product scope | API-first + scraper fallback architecture | Data Team |
| A9 | PM Coordinator | governance template | done | all tracks | reporting framework | PM |

Communication rule: agents do not directly chat; PM broker synchronizes outputs through this master doc and explicit handoff sections.

## Feature 1 Delivery Board
### Plan
- Implement credentials auth with secure password hashing
- Add Google and Apple login via OAuth
- Add email verification and resend endpoint
- Add forgot/reset password flow with one-time tokens
- Add consent capture event at registration

### Development Status
- Next.js web app scaffolded in web
- Dependencies installed: next-auth, prisma, @prisma/client, @auth/prisma-adapter, bcryptjs, zod, resend
- Prisma auth schema added
- Auth routes implemented:
  - POST /api/auth/register
  - POST /api/auth/verify-email
  - POST /api/auth/resend-verification
  - POST /api/auth/forgot-password
  - POST /api/auth/reset-password
  - NextAuth handler at /api/auth/[...nextauth]
- Auth UI implemented for sign in/sign up/forgot and social login buttons
- Verify and reset pages implemented

### UI/UX Status
- Mobile-first auth shell completed
- Basic accessibility baseline included: labels, proper input types, button states
- Messaging supports resend verification and reset feedback

### QA Status
- Test strategy drafted (unit/integration/e2e/accessibility/security)
- Automation scaffolding pending in next iteration

## Decisions and Constraints
- Credentials login requires verified email
- Social login users are considered verified upon successful provider authentication
- In-memory rate limit is temporary for MVP local dev; will move to Redis in hardening phase
- Resend email provider integrated with safe fallback logging if key missing

## Blockers
- OAuth credentials for Google and Apple not yet configured in environment
- DATABASE_URL required before Prisma migrate/generate can be fully validated
- Resend API key and verified sender domain required for production email delivery

## Next Implementation Queue (strict one feature at a time)
1. Finish Feature 1 validation and tests
2. Feature 2 onboarding and user profile shell
3. Feature 3 card management with archive support
4. Feature 4 card detail and rewards interpretation
5. Feature 5 recommendation engine and history
6. Feature 6 loyalty balances and valuation

## PM Review Checklist
- Planning: linked to acceptance criteria and scope decisions
- Development: code merged for each sub-capability
- UI/UX: reviewed against accessibility and mobile requirements
- Test: required cases documented and executed
- Security: abuse controls and sensitive-flow checks completed
- Release readiness: env config, migration, and smoke tests pass
