# CourseX — Slice Tracker

> Companion to [`ARCHITECTURE.md`](./ARCHITECTURE.md). Every change is planned and tracked here.
> **Current slice:** `1.1` — next up (Recoil → TanStack Query + Zustand).

## How a slice runs

1. Branch `slice/<id>-<name>` off `dev`.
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

## Phase 1 — UI/UX redesign + App Router (backend logic untouched except 1.5 verify)

### Slice 1.1 — State: Recoil → TanStack Query + Zustand (React 18) ⬜
- [ ] 1.1.1 Typed API client + query keys in `packages/contracts` (from `shared-types`; starts **D14** cleanup)
- [ ] 1.1.2 Courses/cart/purchases via TanStack Query (optimistic cart toggle)
- [ ] 1.1.3 Fix **D11** (client/API call path for cart toggle) and **D12** (`useCart` debounce stores timeout in ref)
- [ ] 1.1.4 UI state (cart sheet, login modal) in Zustand
- [ ] 1.1.5 Delete `packages/store`, `recoil`, `recoil-persist`, `localStorage` cart; remove dead JWT / `verifyTokenAndGetUser` / Bearer-from-localStorage (**D16** as this area is touched)
- **Done when:** characterisation tests green; no `recoil` import remains; D11/D12/D16 (store-related) closed.

### Slice 1.2 — Platform & design system ⬜
- [ ] 1.2.1 Upgrade to latest stable Next.js + React 19; rename `apps/client` → `apps/web`; record versions in ARCHITECTURE §3
- [ ] 1.2.2 App Router shell: root layout, fonts (Geist), `next-themes` (dark default), providers, `not-found.tsx`, redirects map
- [ ] 1.2.3 Fix **D15**: `next/image` `remotePatterns` allow-list (no `hostname: "**"`)
- [ ] 1.2.4 `packages/ui` rebuilt on shadcn: tokens (§9.2), base components, layout primitives (Container, Section), motion primitives (FadeIn, Stagger, ViewTransition wrapper)
- [ ] 1.2.5 Navbar (role-aware, mobile sheet) + footer; remove MUI, Emotion, `framer-motion`; dedupe duplicate `AdminAppBar` (**D16** UI leftovers)
- **Done when:** shell renders all old pages through redirects; contrast-checked tokens recorded; no `@mui` import remains; D15 closed.

### Slice 1.3 — Public pages ⬜
- [ ] 1.3.1 Landing: hero, course marquee, value props, CTA (subtle entrance motion)
- [ ] 1.3.2 `/courses` catalog with search/filter, skeleton/empty/error states
- [ ] 1.3.3 `/courses/[courseId]` detail page (new)
- [ ] 1.3.4 404 + `/unauthorized`
- [ ] 1.3.5 Feature tests (RTL + MSW) for `feature-catalog`, `feature-course-detail`

### Slice 1.4 — Auth UI (NextAuth underneath) ⬜
- [ ] 1.4.1 `/sign-in`, `/sign-up` pages + intercepting-route modal
- [ ] 1.4.2 Server-side route guards in layouts (learner/admin)
- [ ] 1.4.3 Feature tests for `feature-auth`

### Slice 1.5 — Cart, checkout, demo purchase, library ⬜
- [ ] 1.5.1 Cart sheet (optimistic add/remove, totals in Geist Mono)
- [ ] 1.5.2 Fix **D5**: browser uses `NEXT_PUBLIC_RAZORPAY_KEY_ID` only; remove hard-coded prefill junk
- [ ] 1.5.3 Checkout: **server-computed amount** from cart/DB prices (never trust client amount — part of **D4**)
- [ ] 1.5.4 Minimal verify route: HMAC signature check → record purchase/enrollment → clear cart (**D4** rest); demo-mode banner
- [ ] 1.5.5 `/checkout/success/[orderId]` "Payment complete" page → course appears in purchased list
- [ ] 1.5.6 `/my-courses` learner library
- [ ] 1.5.7 Tests: feature-cart, feature-checkout (Razorpay mocked), E2E purchase → appears in library
- **Done when:** demo checkout completes end-to-end with purchase recorded; D4/D5 closed (full webhook hardening may still refine in Phase 3).

### Slice 1.6 — Admin & cleanup ⬜
- [ ] 1.6.1 `/admin` dashboard (own courses, publish state, actions)
- [ ] 1.6.2 `/admin/courses/new`, `/admin/courses/[courseId]` (react-hook-form + Zod)
- [ ] 1.6.3 Delete `src/pages/**` UI pages (API routes stay until Phase 3)
- [ ] 1.6.4 Playwright screenshot baselines (375/768/1280, dark + light); axe clean on all pages
- [ ] 1.6.5 `web-design-guidelines` audit of every page

---

## Phase 2 — Auth (Better Auth) ⬜
- [ ] 2.1 `SECURITY_MODEL.md` via `security-model` skill
- [ ] 2.2 Apply **A16**: one signup for everyone as `learner`; remove open `admin-signup` (**D1**); seed demo admin for portfolio
- [ ] 2.3 Better Auth + MongoDB adapter: Google + email/password on the **same** user collection; `role` field; rate limits
- [ ] 2.4 Fix **D2**: **salted password hashes** via Better Auth (scrypt + per-password salt); never store/compare/log plaintext; migrate existing plaintext admin passwords by forcing reset / re-seed (do not copy plaintext)
- [ ] 2.5 Fix **D3**: await all auth DB writes; no fire-and-forget `save()`
- [ ] 2.6 Fix **D9**: remove `check-user` (or replace with generic "invalid credentials"); no account enumeration
- [ ] 2.7 Replace NextAuth on web; env rename `NEXTAUTH_*` → `BETTER_AUTH_*`
- [ ] 2.8 Auth/authorization tests (sign-up as learner only, sign-in, sign-out, role guards, owner checks, session expiry, password never returned)
- **Done when:** D1/D2/D3/D9 closed; no plaintext passwords in DB; no public path to become admin.

## Phase 3 — Backend (Hono on Cloudflare Workers) ⬜
- [ ] 3.1 `apps/api` scaffold with `cf` CLI, Hono, env bindings, middleware chain, error contract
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
- [ ] 4.4 Fix **D17** (rest): root README rewrite + CI badge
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
| D1 | 2.2 | open admin signup removed; unified learner signup (A16) |
| D2 | 2.4 | **salted hashes** (Better Auth scrypt); no plaintext |
| D3 | 2.5 | await auth DB writes |
| D4 | 1.5.3–1.5.4 (+ 3.11 webhook) | server amount + signature verify + record purchase |
| D5 | 1.5.2 | `NEXT_PUBLIC_RAZORPAY_KEY_ID` in browser |
| D6 | 3.5 | admin course GET after 403 / DB connect |
| D7 | 3.6 | mass-assign + ownership |
| D8 | 3.7 | marquee header bypass / unpublished leak |
| D9 | 2.6 | account enumeration / remove `check-user` |
| D10 | 3.8 | HTTP 200-with-error body |
| D11 | 1.1.3 | addToCart find/update crash |
| D12 | 1.1.3 | useCart debounce |
| D13 | 3.3 | ensureDbConnected race |
| D14 | 1.1.1 + 3.9 | duplicated types / wrong `types` field |
| D15 | 1.2.3 | next/image `**` host |
| D16 | 1.1.5 + 1.2.5 | dead JWT / duplicate app bars / selectors |
| D17 | 0.2.7 + 4.4 | `.DS_Store` + template README |

---

## Change log

| Date | Slice | Change |
| --- | --- | --- |
| 2026-12-21 | 0.1 | Created `dev`, skills, AGENTS/CLAUDE/ARCHITECTURE/SLICES, env files. Not committed — awaiting review. |
| 2026-12-21 | 0.1 | A16: admin signup = normal users + seeded demo admin. D1–D17 each have explicit slice checkboxes; D2 salted hashing spelled out in 2.4. |
| 2026-12-21 | 0.1 | Slice approved; tracker advances to 0.2. |
| 2026-12-21 | 0.2 | Turbo 2, @coursex/config/contracts/test-utils, Playwright characterisation (10 pass), stay on `dev`. Approved & committed. |
