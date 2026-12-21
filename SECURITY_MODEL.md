# Security Model

Last reviewed: 2026-12-22 · Applies to: this directory and below

## System and Scope

CourseX is a portfolio course marketplace (learners buy demo courses; admins manage catalog). Exposure: **internet-facing** web app on Vercel; API today lives in `apps/web` Next.js routes and will move to Cloudflare Workers (Phase 3). Assets: user accounts/passwords, sessions, carts, orders, enrollments, Razorpay test credentials, MongoDB data.

Covered: `apps/web`, `packages/db`, `packages/contracts`, auth and payment paths. Not covered yet as separate services: future `apps/api` Worker (add a child policy when extracted).

## Threat Model and Trust Boundaries

**Actors**

| Actor | Trust |
| --- | --- |
| Anonymous browser | Untrusted |
| Authenticated learner | Trusted only for own cart/orders/library |
| Authenticated admin | Trusted for own courses; not for other admins' data |
| Razorpay (test mode) | Trusted for payment events after HMAC verify |
| Google OAuth | Trusted for identity claims used at account link/create |
| Operator with `.env.dev` / cloud secrets | Fully trusted |

**Attacker-controlled inputs:** HTTP bodies/params/headers (including spoofable custom headers), OAuth redirects, Razorpay webhook payloads, image URLs, course form fields.

**Boundaries:** Browser → Vercel origin only; `/api/*` is same-origin today (later rewrite to Worker). MongoDB Atlas is trusted storage; network allowlisting is weak (`0.0.0.0/0` for Workers) → compensate with scoped DB user + strong password.

## Component Map

### Untrusted input / auth

| Path | Purpose | Invariants |
| --- | --- | --- |
| `apps/web/src/lib/auth.ts` | Better Auth config (email/password, Google, role) | INV-1, INV-2, INV-3, INV-4 |
| `apps/web/src/app/api/auth/` | Auth HTTP handler | INV-1, INV-2, INV-4 |
| `apps/web/src/app/sign-in/` | Sign-in/up UI | INV-1 (UX only) |
| `apps/web/src/pages/api/order/` | Create/verify payments | INV-5, INV-6 |
| `apps/web/src/pages/api/admin/` | Course CRUD | INV-6, INV-7 |
| `apps/web/src/pages/api/user/` | Cart / purchases | INV-6 |
| `apps/web/src/pages/api/common/all-courses.tsx` | Catalog | INV-8 |

### Secrets and config

| Path | Purpose | Invariants |
| --- | --- | --- |
| `.env.example` | Documents required vars | INV-9 |
| `packages/contracts/src/env.ts` | Env schema | INV-9 |

## Security Invariants

- **INV-1** Public registration creates only `role: "learner"`. No public path sets `admin`. Enforced by: `apps/web/src/lib/auth.ts` (`user.additionalFields.role.input: false`, default `learner`). Seed/scripts may create the demo admin.
- **INV-2** Passwords are stored only as salted hashes (Better Auth scrypt). Never logged, never returned in API responses, never compared as plaintext. Enforced by: Better Auth `emailAndPassword` + seed using `hashPassword`.
- **INV-3** Auth error messages do not reveal whether an email is registered (no account enumeration). Enforced by: Better Auth credential flows; `check-user` removed.
- **INV-4** Sessions are httpOnly cookies (Better Auth); no auth tokens in `localStorage`. Enforced by: Better Auth defaults.
- **INV-5** Payment amounts come from server-side cart/DB prices; enrollment only after HMAC signature verify. Enforced by: `apps/web/src/pages/api/order/route.ts`, `apps/web/src/pages/api/order/verify.ts`.
- **INV-6** Authorization is enforced on the server for every mutating/protected request (session + role). Client guards are UX only. Enforced by: API handlers via `getApiSession` / role checks.
- **INV-7** Admin course update/delete must be ownership-scoped (caller owns the course). Enforced on: Phase 3 (D7 still open until then). Monitored by: characterisation tests.
- **INV-8** Public catalog must not rely on spoofable headers to leak unpublished courses. Enforced on: Phase 3 (D8 still open). Current marquee header bypass is a known Phase 3 fix.
- **INV-9** Secrets never use `NEXT_PUBLIC_` prefix; live only in git-ignored env / host secret stores. Enforced by: convention + `.env.example` docs.

Retired: (none)

## Finding Classes

| Class | Invariant | Reportable | Severity context |
| --- | --- | --- | --- |
| Open admin self-registration | INV-1 | Yes | Critical |
| Plaintext / logged password | INV-2 | Yes | Critical |
| Account enumeration on auth | INV-3 | Yes | Medium |
| Session token in JS storage | INV-4 | Yes | High |
| Client-trusted payment amount / skip verify | INV-5 | Yes | Critical |
| Missing server authZ on protected API | INV-6 | Yes | High–critical |
| Admin IDOR on courses | INV-7 | Yes | High (open until Phase 3) |
| Unpublished course leak via header spoof | INV-8 | Yes | Medium (open until Phase 3) |
| Secret in client bundle | INV-9 | Yes | Critical |
| Self-XSS in course title display | — | No | Portfolio XSS without auth impact; prefer fix but not severity-critical |
| Atlas IP allow-all | — | Accepted risk | See below |

## Out of Scope, Exclusions, and Accepted Risk

- E2E / unit fixtures and `mongodb-memory-server` seeds — not production controls.
- Razorpay **test mode** in all environments (demo) — no live card data expected. Review by: 2027-06-01.
- Accepted risk: Atlas network access may be `0.0.0.0/0` (Workers lack static IPs) — compensate with unique DB user scoped to app DB + strong password. Review by: 2027-03-01.
- Phase 3 items D6/D7/D8/D10/D13 remain open defects tracked in `SLICES.md`; report if newly introduced, do not waive INV-7/INV-8.

## Known Limitations and Compensating Controls

- Auth runs in the Next.js app until Phase 3 moves Better Auth into the Worker; cookies stay first-party on the Vercel origin.
- Legacy Mongoose `User` / `Admin` collections still back cart/ownership until Phase 3 migration; Better Auth `user` is the auth source of truth. Bridging is by email on signup/seed.
- Rate limiting uses Better Auth built-ins in Phase 2; Cloudflare rate-limit binding arrives with the Worker.

## Overrides of Parent Policy

(none — root policy)
