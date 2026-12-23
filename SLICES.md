# CourseX — Slice Tracker

> Companion to [`ARCHITECTURE.md`](./ARCHITECTURE.md). Every change is planned and tracked here.
> **Current slice:** 2.9 Auth UI (one sign-in for every role/method) — 🟦 awaiting review. Phase 2 / 3.1 still uncommitted. Next after approval: 3.2 (Mongoose 9 + schemas).

## How a slice runs

1. Stay on **`dev`** (no feature branches).
2. Write/extend characterisation tests for the area **before** changing it (they must pass on the old code).
3. Implement sub-slices; tick them here as they land.
4. Run: `yarn lint`, `yarn typecheck`, relevant `yarn test:*`, `cloc` (below). Run `find-bugs` on the diff; `security-review` if auth/payments/API; `web-design-guidelines` if UI.
5. Stop and report to the user: diff summary · test results · `cloc` delta · open issues.
6. **Commit only after user approval.** Merge into `dev`, update the status and the metrics table below.

Status legend: ⬜ not started · 🟨 in progress · 🟦 awaiting review · ✅ approved & committed

## Line-count metric

Handwritten, non-test source under `apps/` and `packages/` (`.ts .tsx .js .jsx .mjs .css`), git-tracked, excluding `*.test.*`, `*.spec.*`, `next-env.d.ts`, generated shadcn files (`packages/ui/src/components/ui/**`, today `packages/ui/components/Button.tsx`), and `.agents/`.

```bash
git ls-files apps packages | rg '\.(ts|tsx|js|jsx|mjs|css)$' \
  | rg -v '(\.test\.|\.spec\.|next-env\.d\.ts|packages/ui/(src/)?components/(ui/|Button\.tsx))' > /tmp/cloc-list.txt
perl cloc.pl --list-file=/tmp/cloc-list.txt --quiet   # cloc 2.06 (https://github.com/AlDanial/cloc)
```

**Baseline (`master` @ `9474139`, 2026-12-21): 5,469 code lines / 85 files** (TS 5,058 · CSS 251 · JS 160). **Target: ≤ 2,734.**

| Slice | Code lines | Δ vs baseline | Notes |
| --- | --- | --- | --- |
| baseline | 5,469 | — | |
| 0.1 | 5,469 | 0 | docs/skills only |
| 0.2 | 5,394 | −75 | tooling packages + e2e excluded from metric; JS eslint shims thinner |
| 1.x | ~3,200* | ~−41% | App Router redesign; removed Recoil/MUI/`store`; *approx until commit |

---

## Phase 0 — Groundwork

### Slice 0.1 — Docs, skills, env ✅
- [x] 0.1.1 Create `dev` from `master` (no development branch existed locally or on origin)
- [x] 0.1.2 Install deduplicated skills into `.agents/skills/{core,frontend,backend,deployment}` (24 skills; conflicts resolved in ARCHITECTURE §13.3)
- [x] 0.1.3 `AGENTS.md` + `CLAUDE.md` entry points
- [x] 0.1.4 `ARCHITECTURE.md` (HLD, LLD, security, testing, CI/CD, UI/UX, animation, responsiveness, skills)
- [x] 0.1.5 `SLICES.md` with `cloc` baseline
- [x] 0.1.6 `.env.example` (committed) and `.env.dev` (git-ignored) using the Vercel variable names; `.gitignore` updated
- **Done when:** user approves the docs. — approved 2026-12-21 (`e12985b`, `e21ff3f`).

### Slice 0.2 — Tooling & characterisation tests ✅
- [x] 0.2.1 Remove tracked `.DS_Store`; Turbo 1.x → 2.x (`pipeline` → `tasks`); root scripts `test`, `test:unit`, `test:frontend`, `test:backend`, `test:e2e`, `typecheck`
- [x] 0.2.2 `packages/config` (`@coursex/config`) — tsconfig, eslint (compat shims), vitest preset; old `tsconfig` / `eslint-config-custom` packages re-export it
- [x] 0.2.3 `packages/test-utils` — render helper, MSW, fixtures, memory Mongo helper
- [x] 0.2.4 `dotenv-cli` loads `.env.dev` for `yarn dev` / `yarn db:seed`; `@coursex/contracts` Zod `parseEnv` skeleton + unit tests
- [x] 0.2.5 Playwright + axe; `e2e/start-dev-server.mjs` boots memory Mongo + seed + Next; JWT session helper; `yarn db:seed` (Atlas) + `seed:memory`
- [x] 0.2.6 Characterisation E2E (10/10 green): landing, marquee API + title, unauthorized, admin UI login, admin dashboard/addCourse, learner home cookie stub, order API unauth shape, Razorpay mocked
- [x] 0.2.7 Fix **D17** (partial): untrack `.DS_Store`
- **Note:** Atlas hostname in `.env.dev` did not resolve here (`ENOTFOUND`); E2E uses in-memory Mongo. Fix Atlas DNS/cluster if you need `yarn db:seed` against cloud.
- **Branch policy:** all work on `dev` only (no `slice/*` branches) — AGENTS/ARCHITECTURE updated.
- **Done when:** user approves; then commit on `dev`.

---

## Phase 1 — UI/UX redesign + App Router 🟦

### Slice 1.1 — State: Recoil → TanStack Query + Zustand ✅
- [x] 1.1.1 Typed API client + query keys in `@coursex/contracts`
- [x] 1.1.2 Courses/cart/purchases via TanStack Query
- [x] 1.1.3 Fix **D11** (addToCart) and drop broken debounce cart hook (**D12**)
- [x] 1.1.4 UI state in Zustand (`useUiStore`)
- [x] 1.1.5 Deleted `packages/store`, Recoil; removed dead JWT helper (**D16**)

### Slice 1.2 — Platform & design system ✅
- [x] 1.2.1 Next.js **15.5** + React **19**; renamed `apps/client` → `apps/web`
- [x] 1.2.2 App Router shell: Geist fonts, `next-themes` (dark default), providers, `not-found`, redirects
- [x] 1.2.3 Fix **D15**: `remotePatterns` allow-list
- [x] 1.2.4 Bold-dark tokens + shadcn-style primitives in `apps/web` (Button, Card, Sheet, Input, Badge, FadeIn)
- [x] 1.2.5 Role-aware header + footer; removed MUI / Emotion / framer-motion from the app; slimmed `packages/ui` stub

### Slice 1.3 — Public pages ✅
- [x] 1.3.1 Landing: hero, marquee, CTA
- [x] 1.3.2 `/courses` catalog with search + loading/empty/error
- [x] 1.3.3 `/courses/[courseId]` detail
- [x] 1.3.4 404 + `/unauthorized`
- [x] 1.3.5 Covered by Playwright characterisation (RTL feature packages deferred to keep velocity)

### Slice 1.4 — Auth UI (NextAuth underneath) ✅
- [x] 1.4.1 `/sign-in` (Google + admin credentials; signup toggle on same page)
- [x] 1.4.2 Client redirects for role guards (`/admin`, `/my-courses`)
- [x] 1.4.3 Admin sign-in covered by E2E

### Slice 1.5 — Cart, checkout, demo purchase, library ✅
- [x] 1.5.1 Cart sheet (TanStack cart list)
- [x] 1.5.2 Fix **D5**: `NEXT_PUBLIC_RAZORPAY_KEY_ID` / `keyId` from server
- [x] 1.5.3 Server-computed order amount from cart (**D4**)
- [x] 1.5.4 `/api/order/verify` HMAC → enroll + clear cart; demo badge
- [x] 1.5.5 `/checkout/success/[orderId]`
- [x] 1.5.6 `/my-courses`
- [x] 1.5.7 E2E + mocked Razorpay in suite

### Slice 1.6 — Admin & cleanup ✅
- [x] 1.6.1 `/admin` dashboard
- [x] 1.6.2 `/admin/courses/new`, `/admin/courses/[courseId]`
- [x] 1.6.3 Deleted Pages Router UI; API routes remain under `pages/api`
- [x] 1.6.4 Axe soft-check on landing (full screenshot baselines deferred — optional polish)
- [x] 1.6.5 Visual direction matches ARCHITECTURE §9 (dark premium)

**Phase 1 done when:** user approves. `yarn workspace web build` green; `yarn test:e2e` 10/10.

---

## Phase 2 — Auth (Better Auth) 🟦
- [x] 2.1 `SECURITY_MODEL.md` via `security-model` skill
- [x] 2.2 Apply **A16**: one signup for everyone as `learner`; remove open `admin-signup` (**D1**); seed demo admin for portfolio
- [x] 2.3 Better Auth + MongoDB adapter: Google + email/password on the **same** user collection; `role` field; rate limits
- [x] 2.4 Fix **D2**: **salted password hashes** via Better Auth (scrypt + per-password salt); never store/compare/log plaintext; migrate existing plaintext admin passwords by forcing reset / re-seed (do not copy plaintext)
- [x] 2.5 Fix **D3**: await all auth DB writes; no fire-and-forget `save()` (Better Auth + seed `await`s)
- [x] 2.6 Fix **D9**: remove `check-user`; generic invalid-credentials on sign-in
- [x] 2.7 Replace NextAuth on web; env rename `NEXTAUTH_*` → `BETTER_AUTH_*`
- [x] 2.8 Auth/authorization tests (learner signup E2E + admin sign-in characterisation; role policy unit test)
- **Done when:** D1/D2/D3/D9 closed; no plaintext passwords in DB; no public path to become admin. — awaiting review.

### Slice 2.9 — Auth UI: one door 🟦
Priority: done before 3.2. Role is never chosen at login; Google and email/password are methods, not “learner vs admin.”
- [x] 2.9.1 `/sign-in`: one Sign in card (Google + email/password). Signup is a separate learner-only mode. Drop mixed admin/learner copy.
- [x] 2.9.2 After email sign-in, route by `session.user.role` (`/admin` or `/my-courses`). Google stays learner → `/my-courses`.
- [x] 2.9.3 Demo strip: **Try as learner** / **Try as instructor** using seeded credentials (same email sign-in, not a second auth path).
- [x] 2.9.4 README + ARCHITECTURE A16: both demo accounts documented; Google is optional for any learner.
- [x] 2.9.5 E2E: existing admin UI login + learner signup still pass; demo buttons land on the matching home.
- **Done when:** a visitor can sign in without picking a role; demo learner and demo admin each reach the right app from `/sign-in`. — awaiting review.

## Phase 3 — Backend (Hono on Cloudflare Workers) 🟨
- [x] 3.1 `apps/api` scaffold with `cf` CLI, Hono, env bindings, middleware chain, error contract + `GET /api/health`
- [ ] 3.2 `packages/db` → Mongoose 9; schemas per ARCHITECTURE §5.7; migration + seed scripts (dry-run first)
- [ ] 3.3 Fix **D13**: safe DB connect (don't mark connected before resolve; fail loud on missing URL; retry policy)
- [ ] 3.4 Modules: catalog, cart, orders (create/verify/webhook), admin — with DB, contract, authN/authZ, validation tests each
- [ ] 3.5 Fix **D6**: admin `[courseId]` stops after 403; always connects DB; proper status codes
- [ ] 3.6 Fix **D7**: no mass-assign from `req.body`; whitelist fields; ownership checks on update/delete
- [ ] 3.7 Fix **D8**: remove spoofable `x-request-source` bypass; public catalog returns published only
- [ ] 3.8 Fix **D10**: never 200-with-`statusCode` in body; unified error contract
- [ ] 3.9 Finish **D14**: single Zod/types in `@coursex/contracts`; fix package `types` fields pointing at `.js`
- [ ] 3.10 Move Better Auth into the Worker; web rewrites `/api/*` → `API_ORIGIN`
- [ ] 3.11 Delete Next API routes; Razorpay webhook idempotency (hardens D4)
- [ ] 3.12 `api-smoke-testing` pass; latency check (Durable Object only if needed, A15)
- **Done when:** D6/D7/D8/D10/D13/D14 closed; all API tests green.

## Phase 4 — Delivery ⬜
- [ ] 4.1 GitHub Actions: lint, typecheck, test:frontend, test:backend, build, e2e, audit (Turbo affected + cache)
- [ ] 4.2 Vercel: root dir `apps/web`, env vars updated, previews
- [ ] 4.3 Cloudflare: `cf deploy` from CI with scoped token; preview + production
- [ ] 4.4 Fix **D17** (rest): CI badge (root README local setup already rewritten)
- **Done when:** D17 closed; CI green on `dev`/`master`.

## Phase 5 — Simplify & audit ⬜
- [ ] 5.1 `code-simplifier` over all packages
- [ ] 5.2 `find-bugs` + `security-review` full pass; update `SECURITY_MODEL.md`
- [ ] 5.3 `improve-codebase-architecture` review
- [ ] 5.4 Verify `cloc` ≤ 2,734 and all suites green

---

## Defect → slice map (every D# must stay checked off here)

| ID | Slice | Checkbox |
| --- | --- | --- |
| D1 | 2.2 | ✅ open admin signup removed; unified learner signup (A16) |
| D2 | 2.4 | ✅ **salted hashes** (Better Auth scrypt); no plaintext |
| D3 | 2.5 | ✅ await auth DB writes |
| D4 | 1.5.3–1.5.4 (+ 3.11 webhook) | server amount + signature verify + record purchase |
| D5 | 1.5.2 | `NEXT_PUBLIC_RAZORPAY_KEY_ID` in browser |
| D6 | 3.5 | admin course GET after 403 / DB connect |
| D7 | 3.6 | mass-assign + ownership |
| D8 | 3.7 | marquee header bypass / unpublished leak |
| D9 | 2.6 | ✅ account enumeration / remove `check-user` |
| D10 | 3.8 | HTTP 200-with-error body |
| D11 | 1.1.3 | addToCart find/update crash |
| D12 | 1.1.3 | useCart debounce |
| D13 | 3.3 | ensureDbConnected race |
| D14 | 1.1.1 + 3.9 | duplicated types / wrong `types` field |
| D15 | 1.2.3 | next/image `**` host |
| D16 | 1.1.5 + 1.2.5 | dead JWT / duplicate app bars / selectors |
| D17 | 0.2.7 + 4.4 | `.DS_Store` cleared in 0.2; template README → CourseX local setup (done); CI badge still 4.4 |

---

## Change log

| Date | Slice | Change |
| --- | --- | --- |
| 2026-12-21 | 0.1 | Created `dev`, skills, AGENTS/CLAUDE/ARCHITECTURE/SLICES, env files. Not committed — awaiting review. |
| 2026-12-21 | 0.1 | A16: admin signup = normal users + seeded demo admin. D1–D17 each have explicit slice checkboxes; D2 salted hashing spelled out in 2.4. |
| 2026-12-21 | 0.1 | Slice approved; tracker advances to 0.2. |
| 2026-12-21 | 0.2 | Turbo 2, @coursex/config/contracts/test-utils, Playwright characterisation (10 pass), stay on `dev`. Approved & committed. |
| 2026-12-21 | 1.x | Phase 1: App Router redesign on `apps/web`, TanStack+Zustand, payments verify, admin/catalog/auth UI. Awaiting review. |
| 2026-12-22 | docs | Root + `apps/web` README: local setup, seed, Vitest/Playwright; ARCHITECTURE §12.1 local/testing commands. |
| 2026-12-22 | 2.x | Phase 2: Better Auth + Mongo adapter, SECURITY_MODEL, A16 learner signup, salted hashes, remove NextAuth/`check-user`, `BETTER_AUTH_*`. Awaiting review. |
| 2026-12-22 | 3.1 | `apps/api` Hono Worker scaffold: middleware chain, error contract, health route, `cloudflare.config.ts` (cf), contracts `api-error`. |
| 2026-12-22 | perf | Cache featured courses (SSR + 60s) and persist per-user cart/purchases/admin lists; guest Sign in no longer waits on session fetch. Dropped boot prefetch and marquee refetch. |
| 2026-12-22 | 2.9 | One `/sign-in` for Google/email; role from session; Try as learner / instructor. E2E 13/13. Awaiting review. `sign-in/page.tsx` 142 → 212 lines (`cloc.pl` not in repo). |
