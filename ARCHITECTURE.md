# CourseX — Architecture & Engineering Standards

> **Single source of truth** for humans and AI coding agents (Cursor, Claude Code, Codex, Copilot, Windsurf…).
> Read this file and [`SLICES.md`](./SLICES.md) at the start of every session. When a decision here changes, update this file in the same slice.

| Item | Value |
| --- | --- |
| Repo | `git@github.com:GourabSanyal/CourseX.git` |
| Working branch | `dev` only (branched from `master` @ `9474139`). Do **not** create per-slice feature branches — all slice work lands on `dev`. |
| Package manager | **Yarn 4 (Berry) only** — `packageManager: yarn@4.5.3`, `nodeLinker: node-modules`. Never use npm/pnpm/bun/npx. Use `yarn dlx` for one-off binaries. |
| Node | `>= 22` |
| Monorepo tool | Turborepo (upgrade 1.x → 2.x in Slice 0.2) |
| Project type | Portfolio / CV project — **must stay on free tiers** |

---

## 0. How agents must work in this repo

1. **Read first:** this file → `SLICES.md` (find the current slice) → the skills listed for that slice (§13).
2. **Never commit without explicit user approval.** Work on the slice branch, stop at the end of each slice with: diff summary, test results, `cloc` delta. Commit only after the user says yes.
3. **Tests before migration.** Before touching a feature, write characterisation tests that pin its current behaviour (§7). The migration is done when those tests pass against the new code.
4. **Yarn only.** `yarn add`, `yarn workspace <pkg> add`, `yarn dlx`, `yarn turbo run …`.
5. **Halve the code.** Every slice reports its `cloc` delta in `SLICES.md`. Shrink by deleting duplication and dead code — not by compressing code into unreadable one-liners.
6. **Keep docs alive.** Tick sub-slices in `SLICES.md` as they complete; record decisions in §3; record new defects in §2.4.
7. **Repo skills override global skills.** If a skill with the same name exists in `~/.cursor/skills`, `~/.agents/skills`, `~/.claude/skills`, etc., the copy in `.agents/skills/` wins. Where a skill conflicts with this document, **this document wins** (see §13.3).

---

## 1. Product overview

CourseX is a course marketplace.

- **Learners** sign in with Google, browse published courses, add them to a cart, pay via Razorpay (test mode, see §5.6), and see purchased courses in their library.
- **Admins (instructors)** use the **same sign-up as everyone else** (portfolio app — no separate open admin registration). Default role is `learner`. A **seeded demo admin** is used to exercise admin UI; promote others only via seed/script, never via a public "sign up as admin" path (fixes D1).

### 1.1 Domain glossary

| Term | Meaning |
| --- | --- |
| **Course** | A sellable unit with title, description, price, thumbnail, published flag, owner (admin). |
| **Learner** | A user with role `learner` (today: `user`). Buys courses. |
| **Admin** | A user with role `admin`. Owns and manages courses. |
| **Cart** | A learner's set of course IDs pending purchase. Persisted server-side. |
| **Order** | A payment attempt for the cart contents; maps 1:1 to a Razorpay order. |
| **Enrollment** | Proof a learner owns a course; created only after a verified payment. Replaces `User.purchasedCourses`. |
| **Demo mode** | Production runs Razorpay test keys; real checkout flow, no real money. |

---

## 2. Current state (as-is, `master` @ `9474139`)

### 2.1 Stack

| Layer | Today |
| --- | --- |
| App | Single Next.js 14 app `apps/web`, **Pages Router**, React 18 |
| API | Next API routes inside the same app (`src/pages/api/**`) |
| Data | MongoDB via Mongoose 7 (`packages/db`), models `User`, `Admin`, `Course` |
| Auth | **Better Auth** (Phase 2 on `dev`): Mongo adapter, email/password + Google; `role: learner \| admin`; NextAuth removed |
| State | Recoil (`packages/store`) + `localStorage` cart persistence |
| UI | Mixed: MUI 5 + Emotion, Tailwind v4, partial shadcn (`components.json` in app and `packages/ui`), `framer-motion` **and** `motion` |
| Payments | Razorpay order creation only (`/api/order/route`) |
| Tests / CI | None |
| Size | **5,469** handwritten code lines across 85 files (`cloc`, see `SLICES.md`) |

### 2.2 Workspaces

```
apps/web                 Next.js app (pages + API routes)
packages/db                 Mongoose schemas
packages/store              Recoil atoms/selectors
packages/ui                 MUI + shadcn mixed components, modals, Signin/Signup
packages/shared-types       Course / ErrorObj / ResponseData types + zod dep
packages/tsconfig           shared tsconfig
packages/eslint-config-custom
```

### 2.3 Current routes

| Pages | API |
| --- | --- |
| `/` landing (hero + marquee) | `GET /api/common/all-courses` (auth, or bypass via `x-request-source: marquee`) |
| `/courses` catalog | `POST /api/user/addToCart` (toggle) · `POST /api/user/syncCart` · `GET /api/user/purchased-courses` · `POST /api/user/check-user` |
| `/user/home` learner home | `POST /api/order/route` (create Razorpay order) |
| `/admin/dashboard`, `/admin/addCourse`, `/admin/[courseId]` | `GET /api/admin/your-courses` · `GET /api/admin/[courseId]` · `POST /api/admin/createCourse` · `POST /api/admin/updateCourse` · `DELETE /api/admin/deleteCourse` |
| `/shared/unauthorize` | `/api/auth/[...nextauth]` |

### 2.4 Known defects (fix in the referenced slice; never silently "preserve" these)

| ID | Defect | Fixed in |
| --- | --- | --- |
| D1 | **Anyone can register as admin** — `admin-signup` credentials provider creates an admin for any email. | Phase 2 |
| D2 | Admin passwords stored and compared **in plaintext**; password logged to console. **Must use salted hashes** (Better Auth / scrypt — never roll our own). | Phase 2 |
| D3 | `newAdmin.save()` not awaited in signup. | Phase 2 |
| D4 | Payment amount trusted from client; payment never verified; **purchases never recorded** (`purchasedCourses` is never written). | 1.5 (flow) / Phase 3 (hardening) |
| D5 | Client checkout reads `process.env.RAZORPAY_KEY_ID` (undefined in browser) instead of `NEXT_PUBLIC_RAZORPAY_KEY_ID`; hard-coded prefill. | 1.5 |
| D6 | `GET /api/admin/[courseId]` keeps executing after sending 403; DB connect commented out. | Phase 3 |
| D7 | Create/update mass-assign `req.body`; update has no ownership check; delete checks that *some* admin owns the course, not the caller. | Phase 3 |
| D8 | `all-courses` auth bypass via spoofable `x-request-source` header; returns unpublished courses. | Phase 3 |
| D9 | `check-user` enables account enumeration ("Wrong password" vs "no user"). | Phase 2 |
| D10 | Errors returned as HTTP 200 with `statusCode` in body; inconsistent response shapes. | Phase 3 |
| D11 | `addToCart` uses `findOneAndUpdate` without an update as a find; crashes when user is null. | 1.1 / Phase 3 |
| D12 | `useCart` debounce broken — `setTimeout` id never stored in the ref. | 1.1 |
| D13 | `ensureDbConnected` sets the "connected" flag before `connect` resolves; failures never retried; missing URL only logged. | Phase 3 |
| D14 | Course/ErrorObj types re-declared in every route; `db`/`store` `types` fields point to `.js`. | 1.1 / Phase 3 |
| D15 | `next/image` allows **any** remote host (`hostname: "**"`). | 1.2 |
| D16 | Dead code: `jsonwebtoken`, `verifyTokenAndGetUser`, `Authorization: Bearer localStorage.token` headers, duplicate `AdminAppBar` (two copies), duplicate selectors `adminUserName.ts` / `adminUsername.tsx`. | 1.x (as each area is touched) |
| D17 | `.DS_Store` tracked in git; root README is the Turborepo template. | 0.2 / Phase 4 |

---

## 3. Decisions (ADR log)

| # | Decision | Status |
| --- | --- | --- |
| A1 | **Modular monolith, service-ready.** Feature packages with strict public APIs; one web app; one API service. No real micro-frontends/microservices (cost > benefit at this size, conflicts with halving the code). Extraction path documented in §4.3. | Accepted |
| A2 | Yarn 4 stays. Turbo upgraded to 2.x (`tasks` in `turbo.json`). | Accepted |
| A17 | Characterisation E2E boots **mongodb-memory-server** alongside Next (Atlas optional for local seed). | Accepted |
| A3 | Migrate to **App Router, latest stable Next.js + React 19**, page by page, during the UI phase (pages rewritten once, with new design). **Done in Phase 1:** Next.js `15.5.x`, React `19.x`, app at `apps/web`. | Accepted |
| A4 | **Better Auth** replaces NextAuth (Phase 2). Single user collection with `role`. Runs in the API Worker. | Accepted |
| A5 | **MongoDB + Mongoose stays** (Atlas M0 free tier). Upgrade to Mongoose 9 (required for Cloudflare Workers). No move to Postgres/D1. | Accepted |
| A6 | Frontend on **Vercel** (`*.vercel.app` domain). Backend on **Cloudflare Workers** (Hono). Web proxies `/api/*` to the Worker via Next.js rewrites so cookies stay first-party and no CORS is needed. | Accepted |
| A7 | **Recoil → TanStack Query (server state) + Zustand (UI state)**, done in Slice 1.1 before React 19. `packages/store` deleted. | Accepted |
| A8 | shadcn/ui is the only component system. MUI + Emotion removed. | Accepted |
| A9 | Visual direction: **bold dark premium** (Raycast/Framer-like), dark default + light toggle. | Accepted |
| A10 | Animation: `motion` only + React View Transitions. No GSAP, no 3D. | Accepted |
| A11 | Payments: Razorpay **test mode in all environments** ("demo mode"), real server-side order + signature verification, enrollment recorded, demo banner. Stripe work dropped. | Accepted |
| A12 | Tests: Vitest, React Testing Library + MSW, Supertest-style Hono `app.request()` tests + `mongodb-memory-server`, Playwright + axe. | Accepted |
| A13 | One canonical skills folder: `.agents/skills/{core,frontend,backend,deployment}`. | Accepted |
| A14 | Use Cloudflare `cf` CLI (not Wrangler) for the new API project. | Accepted |
| A15 | Mongo connection per request in Workers first; move to a Durable Object only if p95 latency is unacceptable. | Accepted |
| A16 | **Unified signup as normal users.** Everyone registers as `learner` via the same flow (email/password and/or Google). No public admin self-signup. One `/sign-in` for every role: Google and email are methods; role is read from the session. Portfolio demo: seed learner + admin; `/sign-in` offers **Try as learner** / **Try as instructor**. | Accepted |

**Open questions:** none remaining from the grill (O1/O2 resolved by A16).

---

## 4. High-level design (target)

### 4.1 System context

```mermaid
flowchart LR
  B[Browser] -->|HTTPS| W["apps/web<br/>Next.js App Router<br/>Vercel"]
  W -->|"rewrite /api/*"| A["apps/api<br/>Hono on Cloudflare Workers"]
  A -->|"Mongoose 9 / TCP+TLS"| M[("MongoDB Atlas M0")]
  A -->|Orders API, signature verify| R[Razorpay test mode]
  R -->|"webhook POST /api/webhooks/razorpay"| W
  B -->|Checkout.js| R
  A -->|OAuth| G[Google]
```

- The browser only talks to the Vercel origin. `apps/web` forwards `/api/:path*` to the Worker URL (`API_ORIGIN`).
- Better Auth runs inside `apps/api` and sets first-party cookies on the Vercel origin (because requests arrive via the rewrite).
- Server Components in `apps/web` call the API server-to-server with the incoming cookie forwarded.

### 4.2 Environments

| Env | Web | API | DB | Razorpay |
| --- | --- | --- | --- | --- |
| Local | `yarn dev` → `localhost:3000` | `cf dev` → `localhost:8787` | Local Mongo or Atlas **dev** DB | test keys |
| Preview | Vercel preview per PR | Worker preview | Atlas dev DB | test keys |
| Production | Vercel production | Worker production | Atlas prod DB | **test keys (demo mode)** |

### 4.3 Service-ready boundaries (extraction path)

Each backend module (`auth`, `catalog`, `cart`, `orders`, `admin`) owns its routes, schemas, and models and talks to others only through exported functions. To extract a module later: move it to its own Worker, replace the in-process call with a service binding, keep the contract in `packages/contracts`. No other code changes.

---

## 5. Low-level design (target)

### 5.1 Monorepo layout

```
apps/
  web/                    Next.js App Router shell: routes, layouts, providers, rewrites (renamed from apps/web)
  api/                    Hono app on Cloudflare Workers (Phase 3)
packages/
  features/
    catalog/              landing sections, course grid, filters
    course-detail/        course page
    cart/                 cart sheet, cart hooks (TanStack Query)
    checkout/             Razorpay checkout, payment-complete screen
    auth/                 sign-in/up forms, session hooks, guards (UI side)
    learner/              "My courses" library
    admin/                dashboard, course form
  ui/                     shadcn design system: components/ui/*, tokens, motion primitives, layout primitives
  contracts/              Zod schemas + inferred types + typed API client + env schema (replaces shared-types)
  db/                     Mongoose 9 models + connection helper (server only)
  config/                 tsconfig bases, eslint, tailwind/postcss preset, vitest preset (replaces tsconfig + eslint-config-custom)
  test-utils/             render helpers, MSW handlers, fixtures, Mongo memory server, Playwright helpers
.agents/skills/           canonical agent skills (§13)
AGENTS.md  CLAUDE.md  ARCHITECTURE.md  SLICES.md
```

### 5.2 Dependency rules (enforced by ESLint `no-restricted-imports` in Slice 0.2/1.x)

```
apps/web        → features/*, ui, contracts
apps/api        → db, contracts
features/*      → ui, contracts            (never another feature, never db)
ui              → (react, radix, motion, tailwind only)
contracts       → zod only
db              → mongoose, contracts
test-utils      → anything (dev only)
```

- Each package exposes **one** entry (`src/index.ts`). No deep imports (`@coursex/ui/src/...` is forbidden; `@coursex/ui` is fine).
- Package names are scoped: `@coursex/ui`, `@coursex/contracts`, `@coursex/feature-cart`, etc.

### 5.3 Feature package anatomy

```
packages/features/cart/
  src/
    index.ts              public API only
    components/           CartSheet.tsx, CartItem.tsx (+ .test.tsx next to each)
    hooks/                useCart.ts (TanStack Query) (+ .test.ts)
    api.ts                calls via @coursex/contracts client
  package.json            name, exports, scripts: test, lint, typecheck
```

### 5.4 Frontend (apps/web)

**Routes (App Router)** — old URLs get permanent redirects in `next.config` so nothing breaks.

| Route | Purpose | Rendering | Old URL |
| --- | --- | --- | --- |
| `/` | Landing: hero, course marquee, value props, CTA | RSC, static + revalidate | `/` |
| `/courses` | Catalog grid with search/filter | RSC + client filters | `/courses` |
| `/courses/[courseId]` | Course detail (new) | RSC | — |
| `/sign-in`, `/sign-up` | Auth pages; also opened as modal via intercepting route `@modal/(.)sign-in` | Client form | modal only |
| `/my-courses` | Learner library (purchased) | RSC, auth-guarded | `/user/home` |
| `/checkout/success/[orderId]` | "Payment complete" + demo notice | RSC | — |
| `/admin` | Admin dashboard (own courses) | RSC, admin-guarded | `/admin/dashboard` |
| `/admin/courses/new` | Create course | Client form | `/admin/addCourse` |
| `/admin/courses/[courseId]` | Edit course | Client form | `/admin/[courseId]` |
| `/unauthorized` | 403 | Static | `/shared/unauthorize` |
| `not-found.tsx` | 404 (new) | Static | — |

- Every data route has `loading.tsx` (skeletons) and `error.tsx`; every list has an empty state.
- Cart is a **Sheet** (drawer) opened from the navbar, not a page.

**Rendering & data rules**

- Default to Server Components. Mark `"use client"` only at interactive leaves.
- Server data on the client: **TanStack Query** (query keys in `@coursex/contracts`, e.g. `["cart"]`, `["courses", filters]`). Mutations invalidate keys; optimistic updates for cart toggle.
- UI-only state: **Zustand** (cart sheet open, sign-in modal intent). No server data in Zustand.
- Forms: `react-hook-form` + `zodResolver` with schemas from `@coursex/contracts`.
- Session: read on the server in layouts; client uses the auth client hook from `@coursex/feature-auth`.
- Route guards: in layouts/pages on the server (redirect), never only in client code. Middleware only for cheap cookie-presence checks.
- `next/image` with an explicit `remotePatterns` allow-list (fixes D15).

### 5.5 Backend (apps/api, Phase 3)

**Stack:** Hono on Cloudflare Workers, `@hono/zod-validator`, Mongoose 9, Better Auth, Razorpay via REST + Web Crypto HMAC (no Node-only SDK in the Worker).

```
apps/api/src/
  index.ts                Hono app, mounts modules, global middleware
  middleware/             requestId, logger, error handler, db connect, session, requireRole
  modules/
    auth/                 Better Auth handler mounted at /api/auth/*
    catalog/              routes.ts, service.ts, service.test.ts, routes.test.ts
    cart/
    orders/               create order, verify payment, webhook
    admin/
  lib/                    razorpay.ts (fetch + HMAC), env.ts (zod-validated bindings)
cloudflare.config.ts      (cf CLI)  ·  .dev.vars (local secrets, git-ignored)
```

**Middleware order:** `requestId → logger → errorHandler → dbConnect → session → (route) requireRole → zValidator → handler`.

**Response contract**

- Success: proper 2xx with the resource JSON (`200`, `201`, `204`).
- Error: proper 4xx/5xx with `{ "error": { "code": "COURSE_NOT_FOUND", "message": "…", "details"?: {...} } }`. Never 200-with-error (fixes D10).
- All request bodies, params and queries validated with Zod schemas from `@coursex/contracts`; responses typed from the same schemas (contract tests assert them).

**API contract (target) and mapping from today**

| Method & path | Auth | Replaces |
| --- | --- | --- |
| `GET /api/health` | public | — |
| `GET /api/courses?q=&page=` | public (published only) | `GET /api/common/all-courses` |
| `GET /api/courses/:id` | public (published) / owner | — |
| `GET /api/me/cart` | learner | cart part of `all-courses` |
| `PUT /api/me/cart` `{ courseIds }` | learner | `POST /api/user/syncCart` |
| `POST /api/me/cart/:courseId` · `DELETE /api/me/cart/:courseId` | learner | `POST /api/user/addToCart` (toggle) |
| `GET /api/me/enrollments` | learner | `GET /api/user/purchased-courses` |
| `POST /api/orders` (amount computed server-side from cart) | learner | `POST /api/order/route` |
| `POST /api/orders/:id/verify` | learner | — (new; fixes D4) |
| `POST /api/webhooks/razorpay` | Razorpay signature | — (new) |
| `GET /api/admin/courses` | admin | `GET /api/admin/your-courses` |
| `GET /api/admin/courses/:id` | admin + owner | `GET /api/admin/[courseId]` |
| `POST /api/admin/courses` | admin | `POST /api/admin/createCourse` |
| `PATCH /api/admin/courses/:id` | admin + owner | `POST /api/admin/updateCourse` |
| `DELETE /api/admin/courses/:id` | admin + owner | `DELETE /api/admin/deleteCourse` |
| `/api/auth/*` | Better Auth | `/api/auth/[...nextauth]`, `POST /api/user/check-user` (removed, D9) |

Until Phase 3, the Next API routes stay in place; Phase 1 changes only the UI that calls them (except the minimal verify step in Slice 1.5).

### 5.6 Payments — demo mode (Razorpay test keys everywhere)

```mermaid
sequenceDiagram
  participant U as Learner
  participant W as Web
  participant A as API
  participant R as Razorpay (test)
  U->>W: Checkout (cart)
  W->>A: POST /api/orders
  A->>A: load cart, sum course prices (paise) — never trust client amount
  A->>R: create order
  A-->>W: { orderId, razorpayOrderId, amount, currency, keyId }
  W->>R: open Checkout.js (test card)
  R-->>W: { payment_id, order_id, signature }
  W->>A: POST /api/orders/:id/verify
  A->>A: HMAC-SHA256(order_id|payment_id, KEY_SECRET) == signature
  A->>A: order.status=paid, create Enrollments, clear cart (idempotent)
  A-->>W: 200
  W-->>U: /checkout/success/:orderId → "Payment complete", course appears in My courses
  R--)A: webhook payment.captured (backup path, idempotent)
```

- A persistent **"Demo mode — no real money. Use Razorpay test card"** banner shows on checkout and success pages (`NEXT_PUBLIC_PAYMENTS_MODE=demo`).
- Going live later = swap to live keys + activated (KYC) Razorpay account + set mode to `live`. No code change.

### 5.7 Data model (target, Mongoose 9)

All schemas: `timestamps: true`, `strict: "throw"` on writes from user input, required fields explicit, enums for status/role.

| Collection | Fields | Indexes |
| --- | --- | --- |
| `user` (Better Auth) | Better Auth fields + `role: "learner" \| "admin"` (default `learner`) | unique `email` |
| `session`, `account`, `verification` | Managed by Better Auth | Better Auth defaults |
| `courses` | `title` (3–120), `slug` (unique), `description`, `priceInPaise` (int ≥ 0), `currency: "INR"`, `imageUrl`, `published` (default `false`), `ownerId` → user | `{ slug: 1 }` unique, `{ published: 1, createdAt: -1 }`, `{ ownerId: 1 }` |
| `carts` | `userId` (unique), `courseIds[]` | `{ userId: 1 }` unique |
| `orders` | `userId`, `courseIds[]`, `amountInPaise`, `currency`, `status: created \| paid \| failed`, `razorpayOrderId` (unique), `razorpayPaymentId`, `mode: test \| live` | `{ razorpayOrderId: 1 }` unique, `{ userId: 1, createdAt: -1 }` |
| `enrollments` | `userId`, `courseId`, `orderId` | `{ userId: 1, courseId: 1 }` unique |

**Migration (Phase 3, idempotent script `yarn workspace @coursex/db migrate`):** `users` + `admins` → Better Auth `user` (+ `account` for admins with **re-hashed passwords — admins must reset**, since plaintext is never carried over), `role: user → learner`; `User.cart` → `carts`; `User.purchasedCourses` → `enrollments`; `Course.price` (rupees) → `priceInPaise`; `Admin.createdCourses` → `Course.ownerId`; generate slugs. Dry-run flag, logs counts, re-runnable.

**Seed:** `yarn workspace @coursex/db seed` — 8–12 polished demo courses + demo admin; skips existing records. Dev DB only.

### 5.8 Configuration & environment variables

- `.env.example` (committed) documents every variable. `.env.dev` (git-ignored) holds local values. API local secrets live in `apps/api/.dev.vars` (git-ignored), production secrets via `cf` secrets.
- Variables are validated at startup with a Zod schema in `@coursex/contracts/env`; missing/invalid → fail fast with a clear message.

| Variable | Used by | Phase it changes |
| --- | --- | --- |
| `DB_CONNECTION_URL` | web (until Phase 3), api | — |
| `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET` | web | Renamed from `NEXTAUTH_*` in Phase 2 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | web (→ api in Phase 3) | `NEXT_GOOGLE_*` still accepted as fallback |
| `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` | server | move to api (Phase 3); add `RAZORPAY_WEBHOOK_SECRET` |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | browser | — |
| `NEXT_PUBLIC_PAYMENTS_MODE` | browser | added in 1.5 (`demo`) |
| `API_ORIGIN` | web rewrites | added in Phase 3 |
| `VERCEL_URL` | web | system-provided by Vercel |

---

## 6. Security standards

1. **Authorization on the server, every request.** Role (`requireRole`) **and** ownership (`ownerId === session.user.id`) checks for admin resources. Client-side guards are UX only.
2. **Validate every input** (body, params, query, headers, webhooks) with Zod. Whitelist fields — no `new Model(req.body)` / `findByIdAndUpdate(id, req.body)` (D7).
3. **Never trust client money.** Amounts are computed on the server from DB prices. Payments are verified by HMAC signature before granting anything (D4).
4. **Passwords**: **salted hashes only** via Better Auth (scrypt with per-password salt — D2). Never store or compare plaintext. Never log passwords. Never return them. No account enumeration in error messages (D9).
5. **Sessions**: httpOnly, `Secure`, `SameSite=Lax` cookies, first-party via the `/api` rewrite. No tokens in `localStorage`.
6. **Secrets**: only in Vercel/Cloudflare secret stores and git-ignored local files. Mark Vercel vars as *Sensitive*. Never prefix a secret with `NEXT_PUBLIC_`.
7. **Logging**: no PII, passwords, tokens, or full payment payloads. Log request IDs.
8. **Headers**: CSP (allow `checkout.razorpay.com`, `api.razorpay.com`, image hosts), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS (Vercel).
9. **Rate limiting** on auth and order endpoints (Better Auth built-in + Cloudflare rate-limit binding).
10. **Database**: Atlas network access is `0.0.0.0/0` (Workers have no fixed IPs) → compensate with a strong, unique DB user scoped to the app database. Separate dev and prod databases.
11. **Dependencies**: `yarn npm audit` in CI; Renovate/Dependabot optional.
12. **Threat model**: `SECURITY_MODEL.md` created at the start of Phase 2 using the `security-model` skill; every PR-sized slice from Phase 2 on gets a `security-review` pass.

---

## 7. Testing strategy

| Layer | Tool | Location | Command |
| --- | --- | --- | --- |
| Unit (pure logic, hooks) | Vitest | next to source, `*.test.ts(x)` | `yarn test:unit` |
| Frontend components | Vitest + React Testing Library + MSW | `packages/features/*`, `packages/ui` | `yarn test:frontend` |
| Backend: DB, API contract, authN/authZ, validation | Vitest + Hono `app.request()` + `mongodb-memory-server` | `apps/api/src/**` | `yarn test:backend` |
| Full stack E2E + a11y | Playwright + `@axe-core/playwright`, viewports 375/768/1280 | `e2e/` | `yarn test:e2e` |
| API smoke | `api-smoke-testing` skill against running dev servers | — | manual per slice |
| Everything | Turbo | — | `yarn test` |

Rules:

- **Characterisation first:** before migrating a feature, write Playwright tests that capture today's behaviour (what the user sees and can do). They must pass on `master` code first, then on the migrated code. Assertions target behaviour and accessible roles/text — not CSS or pixels.
- **Visual baselines** (Playwright screenshots) are captured only **after** the redesign (end of Slice 1.6).
- Backend tests are required for every endpoint: happy path, validation failure (400), unauthenticated (401), wrong role / not owner (403), not found (404).
- Tests run without network: MSW for HTTP, memory Mongo for DB, Razorpay mocked at the `lib/razorpay.ts` boundary.
- Each package exposes `test`, `lint`, `typecheck` scripts so Turbo can filter: `yarn turbo run test --filter=@coursex/feature-cart`.

---

## 8. CI/CD (Phase 4)

- **GitHub Actions**, triggered on PRs to `dev`/`master` and pushes to them.
- Jobs (parallel): `lint` · `typecheck` · `test:frontend` · `test:backend` · `build`; then `e2e` (Playwright against preview build) · `audit`.
- Turbo affected-only runs (`--filter=...[origin/dev]`) and `.turbo` cache via `actions/cache`.
- Yarn via Corepack: `corepack enable && yarn install --immutable`.
- **Web deploy:** Vercel Git integration (preview per PR, production on `master`). Root directory `apps/web`.
- **API deploy:** `cf deploy` from Actions with a scoped Cloudflare API token; preview on PR, production on `master`.
- Branch flow: `slice/*` → `dev` (PR, CI green, user approval) → `master` (release).

---

## 9. UI/UX standards

### 9.1 Direction

**Bold dark premium** — confident, cinematic, high-contrast. Dark by default, light mode supported via `next-themes`. Think Raycast / Framer / Linear-dark: near-black surfaces, crisp typography, one vivid accent gradient, subtle glow and grain, generous space. Avoid template-looking defaults (see `frontend-design` skill).

### 9.2 Design tokens (Tailwind v4 `@theme` in `packages/ui/src/styles/globals.css`)

Starting values — finalise and contrast-check (WCAG AA) in Slice 1.2, then update this table.

| Token | Dark (default) | Light |
| --- | --- | --- |
| `--background` | `oklch(0.145 0.012 265)` | `oklch(0.99 0.003 265)` |
| `--surface` / `--card` | `oklch(0.185 0.014 265)` | `oklch(1 0 0)` |
| `--border` | `oklch(1 0 0 / 8%)` | `oklch(0.2 0.02 265 / 10%)` |
| `--foreground` | `oklch(0.97 0.005 265)` | `oklch(0.18 0.02 265)` |
| `--muted-foreground` | `oklch(0.71 0.02 265)` | `oklch(0.45 0.02 265)` |
| `--primary` (accent, violet) | `oklch(0.66 0.21 285)` | `oklch(0.55 0.22 285)` |
| `--accent-2` (glow, cyan) | `oklch(0.80 0.13 210)` | `oklch(0.60 0.13 210)` |
| `--brand-gradient` | `linear-gradient(135deg, var(--primary), var(--accent-2))` | same |
| `--destructive` | `oklch(0.65 0.22 25)` | `oklch(0.55 0.22 25)` |
| `--radius` | `0.75rem` | same |

- Colours only via tokens (`bg-background`, `text-muted-foreground`, …). **No raw hex** in components.
- Elevation = border + subtle top highlight (`inset 0 1px 0 oklch(1 0 0 / 6%)`) + optional accent glow on hover (glow is a pseudo-element whose **opacity** animates).

### 9.3 Typography

- **Geist Sans** (UI + headings), **Geist Mono** (prices, badges, metadata, code). Loaded with `next/font`.
- Headings: weight 600–700, tracking `-0.02em` to `-0.04em`, `text-balance`. Body: 16px base, `leading-relaxed`, `text-pretty`, max ~70ch.
- Scale: Tailwind defaults; hero `text-5xl md:text-7xl`; section titles `text-3xl md:text-5xl`.

### 9.4 Layout & spacing

- 4px grid. Container `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8`. Section rhythm `py-16 md:py-24 lg:py-32`.
- Course thumbnails 16:9, `rounded-xl`, `object-cover`, always with explicit `sizes`.
- Cards `rounded-xl`, buttons/inputs `rounded-lg`.

### 9.5 Components

- shadcn/ui primitives only, generated into `packages/ui/src/components/ui/*` via `yarn dlx shadcn@latest add …` (generated files excluded from `cloc`).
- Compose, don't configure: compound components and `asChild` (see `composition-patterns`). No boolean-prop explosions.
- Icons: `lucide-react` only. Toasts: `sonner` only.
- Every async view: skeleton (loading), empty state (illustrated/iconic + CTA), error state (message + retry).

---

## 10. Animation standards

- **Library:** `motion` (import from `motion/react`) for component motion; **React View Transitions** (`<ViewTransition>`) for route changes. Remove `framer-motion`.
- **Durations:** 150 ms (micro: hover/press), 200 ms (default: enter/exit, route cross-fade), 250 ms max (larger panels: sheet/dialog). Tokens `--duration-fast|base|slow`.
- **Easing:** standard `cubic-bezier(0.2, 0, 0, 1)`; exit `cubic-bezier(0.4, 0, 1, 1)`.
- **Properties:** animate **only `transform` and `opacity`**. Never width/height/top/left/box-shadow/filter.
- **Patterns:** entrance = fade + `translateY(8px → 0)`; list stagger 40 ms, max 6 items; hover lift `translateY(-2px)`; press `scale(0.98)`.
- **Hero & marquee:** subtle entrance only. Marquee is a continuous CSS `transform` loop (exempt from the 250 ms rule), pauses on hover/focus.
- **Reduced motion:** `prefers-reduced-motion: reduce` → no translate/scale, no marquee movement, no view-transition animation; opacity-only or instant. Use `useReducedMotion()` / `MotionConfig reducedMotion="user"` globally.
- No GSAP, no WebGL/3D, no scroll-jacking, no parallax.

---

## 11. Responsiveness & accessibility

- **Mobile-first**, Tailwind default breakpoints (`sm 640`, `md 768`, `lg 1024`, `xl 1280`, `2xl 1536`). Supported widths 360–1920 px. E2E viewports: 375, 768, 1280.
- No horizontal scroll at any supported width. Navbar collapses to a sheet menu below `md`.
- **WCAG 2.2 AA:** contrast ≥ 4.5:1 (text) / 3:1 (UI), visible `focus-visible` rings, full keyboard support (dialogs trap focus, Esc closes), touch targets ≥ 24×24 px (aim 44), semantic landmarks, one `h1` per page, labelled form fields with inline errors, `alt` on all images.
- Axe checks run in Playwright for every page; zero serious/critical violations allowed.

---

## 12. Coding standards

- TypeScript `strict`, no `any` (use `unknown` + Zod). Types inferred from Zod schemas in `@coursex/contracts` — never re-declared (D14).
- Files: components `PascalCase.tsx`, hooks `useX.ts`, everything else `kebab-case.ts`. One component per file.
- Named exports only (except Next.js route files that require default exports).
- Errors: throw typed errors in services; one error-handler middleware maps them to HTTP. In React, use error boundaries (`error.tsx`), not swallowed `try/catch` + `console.log`.
- No `console.log` in committed code (use the logger in api; remove in web).
- Comments only for constraints the code can't express.
- Formatting: Prettier (root). Linting: shared ESLint config from `@coursex/config`.

### 12.1 Local development & testing

Human-oriented steps (env, seed, E2E): root [`README.md`](./README.md).

```bash
corepack enable && yarn install
cp .env.example .env.dev          # then fill DB + BETTER_AUTH_* (+ Google / Razorpay as needed)
yarn db:seed                      # Atlas/local Mongo from .env.dev (idempotent demo data)
yarn dev                          # apps/web on http://localhost:3000 (loads .env.dev)

yarn lint && yarn typecheck
yarn test:unit                    # Vitest
yarn test:frontend | yarn test:backend
yarn playwright install chromium  # once
yarn test:e2e                     # memory Mongo + seeded Next via e2e/start-dev-server.mjs
yarn test                         # turbo package tests, then E2E
yarn build
```

- Prefer root `yarn dev` / `yarn db:seed` / `yarn test:e2e` so `dotenv-cli` loads `.env.dev`.
- Use `localhost`, not `127.0.0.1`, for `BETTER_AUTH_URL` and browser URLs (cookie host).
- E2E ignores Atlas: it boots mongodb-memory-server; still needs `BETTER_AUTH_SECRET` in `.env.dev`.
- Demo accounts after seed: learner `learner@coursex.dev` / `LearnerDemo123!`; admin `admin@coursex.dev` / `AdminDemo123!` (see `@coursex/test-utils` fixtures). Sign in at `/sign-in` (Google or email); demo buttons use the same email login.

### 12.2 Common commands (Yarn 4)

```bash
yarn install
yarn workspace web dev
yarn workspace @coursex/ui dlx shadcn@latest add button
yarn turbo run test --filter=web
yarn lint && yarn typecheck && yarn build
```

---

## 13. Agent skills

All skills live in **one place**: [`.agents/skills/`](./.agents/skills). Each is a folder with a `SKILL.md` (plus references). Point any AI IDE at the relevant `SKILL.md` path below.

### 13.1 Skill index — what to use when

| Skill | Path | Use when | Source |
| --- | --- | --- | --- |
| **code-simplifier** | `core/code-simplifier` | Refactoring touched code for clarity; Phase 5 simplification; every slice's final pass | getsentry/skills |
| **find-bugs** | `core/find-bugs` | Before presenting a slice for approval — review the slice diff | getsentry/skills |
| **security-model** | `core/security-model` | Creating/updating `SECURITY_MODEL.md` (start of Phase 2, after Phase 3) | getsentry/skills |
| **security-review** | `core/security-review` | Any slice touching auth, payments, API, data access; Phase 5 audit | getsentry/skills |
| **improve-codebase-architecture** | `core/improve-codebase-architecture` | Planning module boundaries, Phase 5 deepening review | mattpocock/skills |
| codebase-design · domain-modeling · grilling | `core/…` | Dependencies of the architecture skill (vocabulary, glossary/ADRs, decision interviews) | mattpocock/skills |
| **writing-tests** | `core/writing-tests` | Writing unit/component/integration tests (all phases) | rafath/cursor-skills |
| **frontend-design** | `frontend/frontend-design` | Visual direction, typography, avoiding generic UI (Phase 1) | anthropics/skills |
| **shadcn** | `frontend/shadcn` | Adding/composing/theming shadcn components, `components.json` | shadcn-ui/ui (official) |
| **vercel-react-best-practices** | `frontend/react-best-practices` | Any React/Next.js code: RSC boundaries, data fetching, bundle size, re-renders | vercel-labs/agent-skills |
| **web-design-guidelines** | `frontend/web-design-guidelines` | UI review / a11y / UX audit at the end of each UI slice | vercel-labs/agent-skills |
| **vercel-react-view-transitions** | `frontend/react-view-transitions` | Route transitions, shared-element animations | vercel-labs/agent-skills |
| **vercel-composition-patterns** | `frontend/composition-patterns` | Designing component APIs (compound components, avoiding boolean props) | vercel-labs/agent-skills |
| **better-auth-best-practices** | `backend/better-auth-best-practices` | Better Auth server/client setup, adapters, sessions, plugins (Phase 2) | better-auth/skills (official) |
| **better-auth-email-password** | `backend/better-auth-email-password` | Admin email/password sign-in, password hashing, reset (Phase 2) | better-auth/skills (official) |
| **database-design** | `backend/database-design` | Schema review: constraints, indexes, naming, timestamps (Phase 3) | rafath/cursor-skills |
| **razorpay** | `backend/razorpay` | Order → checkout → signature verification workflow (Slice 1.5, Phase 3) | ankitjh4/indic-ai-skills |
| **api-smoke-testing** | `backend/api-smoke-testing` | Hitting every endpoint after backend changes | rafath/cursor-skills |
| **setting-up-ci** | `deployment/setting-up-ci` | GitHub Actions pipeline (Phase 4) | rafath/cursor-skills |
| **deploy-to-vercel** | `deployment/deploy-to-vercel` | Vercel deploys / previews for `apps/web` | vercel-labs/agent-skills |
| **cf-cli** | `deployment/cf-cli` | Creating, running, deploying the Cloudflare Worker (`apps/api`) | cloudflare/skills (official) |
| **workers-best-practices** | `deployment/workers-best-practices` | Writing/reviewing Worker code and config | cloudflare/skills (official) |

Pinned upstream commits (for updating): getsentry `c6bfe45`, mattpocock `6634aff`, rafath `16c6fa1`, anthropics `c82f95b`, vercel-labs `18e8440`, ankitjh4 `cc1e36c`, cloudflare `632f781`, shadcn-ui `b37b8de`, better-auth `20c9e88`.

### 13.2 Skills per phase

| Phase | Primary skills |
| --- | --- |
| 0 Groundwork | writing-tests, improve-codebase-architecture |
| 1 UI/UX | frontend-design, shadcn, vercel-react-best-practices, composition-patterns, react-view-transitions, web-design-guidelines, writing-tests, razorpay (1.5) |
| 2 Auth | better-auth-best-practices, better-auth-email-password, security-model, security-review |
| 3 Backend | workers-best-practices, cf-cli, database-design, razorpay, api-smoke-testing, writing-tests, security-review |
| 4 Delivery | setting-up-ci, deploy-to-vercel, cf-cli |
| 5 Simplify | code-simplifier, find-bugs, security-review, improve-codebase-architecture |
| Every slice end | find-bugs (diff), code-simplifier (touched files), web-design-guidelines (UI slices) |

### 13.3 Conflict resolutions (skills vs. this project)

| Conflict | Resolution |
| --- | --- |
| User-requested `adding-auth` skill is NextAuth/Auth.js-only | **Not installed.** Replaced by official Better Auth skills (decision A4). |
| `wrangler` skill vs Cloudflare's own recommendation | Use `cf-cli` (A14); Wrangler only if `cf` lacks a feature. |
| `vercel-react-best-practices` listed three times (incl. under deployment) | Installed once under `frontend/`; deployment uses `deploy-to-vercel`. |
| Third-party "shadcn-context" page | Installed the official `shadcn` skill it points to (shadcn-ui/ui). |
| Global `frontend-design` (user home) differs from Anthropic's | Repo copy wins. |
| `database-design` is SQL/Prisma/Drizzle-oriented | Apply its principles (constraints, uniques, indexes, timestamps, enums, naming) to Mongoose; ignore SQL/ORM snippets and 3NF/join advice. Model references vs embedding per §5.7. |
| `razorpay` skill ships Python CLI scripts | Use only its workflow (order → checkout → verify). Implementation is TypeScript (`fetch` + Web Crypto HMAC) in the API. Never run the Python scripts against production keys. |
| `code-simplifier` cites `CLAUDE.md` style rules (`function` keyword, explicit return types) | §12 of this file is the style authority. `CLAUDE.md` just imports `AGENTS.md`. |
| `code-simplifier` prefers explicit, longer code vs. "halve the codebase" | Halve by deleting duplication/dead code/libraries, not by compressing logic. Clarity wins ties. |
| `writing-tests`, `setting-up-ci` use npm, `main`, Node 20 | Use Yarn 4, branches `dev`/`master`, Node 22, Turbo filters. |
| `find-bugs` vs `security-review` overlap | `find-bugs` = every slice diff (broad). `security-review` = deep pass on auth/payments/API slices. |
| `improve-codebase-architecture` expects `GLOSSARY.md` + `docs/adr/` | Glossary = §1.1, ADRs = §3 of this file. Create separate files only if they outgrow this doc. |
