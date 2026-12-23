# CourseX

Course marketplace monorepo (Yarn 4 + Turborepo). The web app lives in [`apps/web`](./apps/web) (Next.js App Router). Architecture and slice progress: [`ARCHITECTURE.md`](./ARCHITECTURE.md), [`SLICES.md`](./SLICES.md).

**Requirements:** Node `>= 22`, Yarn `4.5.3` (via Corepack). Do not use npm, pnpm, bun, or npx.

## Local setup

```bash
corepack enable
git checkout dev
yarn install
cp .env.example .env.dev
```

Edit `.env.dev` (git-ignored). Minimum for a working local app:

| Variable | Notes |
| --- | --- |
| `DB_CONNECTION_URL` | Atlas **dev** DB (or local Mongo). Never point at production. |
| `BETTER_AUTH_URL` | Keep `http://localhost:3000` (not `127.0.0.1` — cookies/CSRF). |
| `BETTER_AUTH_SECRET` | `openssl rand -base64 32` |
| `NEXT_GOOGLE_CLIENT_ID` / `NEXT_GOOGLE_CLIENT_SECRET` | Optional for learner Google sign-in. OAuth redirect: `http://localhost:3000/api/auth/callback/google` |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Test-mode keys; public key must match `RAZORPAY_KEY_ID` |

Full variable list: [`.env.example`](./.env.example) and `ARCHITECTURE.md` §5.8.

### Seed the database

Idempotent demo admin, learner, and courses:

```bash
yarn db:seed
```

Everyone signs in at `/sign-in` with Google or email/password. Role comes from the account. After seed, `/sign-in` also has **Try as learner** and **Try as instructor**.

| Demo | Email | Password | Lands on |
| --- | --- | --- | --- |
| Learner | `learner@coursex.dev` | `LearnerDemo123!` | `/my-courses` |
| Instructor | `admin@coursex.dev` | `AdminDemo123!` | `/admin` |

Do not use the production DB for seed.

## Start the app

From the **repo root** (loads `.env.dev` automatically):

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

Equivalent: `yarn workspace web dev` (still prefer root `yarn dev` so env is loaded).

```bash
yarn build          # production build (all workspaces via Turbo)
yarn workspace web start   # after build; still needs env for runtime
```

## Test locally

| Command | What it runs |
| --- | --- |
| `yarn test:unit` | Vitest (root projects) |
| `yarn test:frontend` | Vitest `--project frontend` |
| `yarn test:backend` | Vitest `--project backend` |
| `yarn test:e2e` | Playwright characterisation suite |
| `yarn test` | Turbo package `test` scripts, then E2E |
| `yarn lint` | ESLint via Turbo |
| `yarn typecheck` | Typecheck via Turbo |

### Playwright (E2E)

First time (or after upgrading Playwright):

```bash
yarn playwright install chromium
```

Then:

```bash
yarn test:e2e
```

E2E does **not** use your Atlas DB. `e2e/start-dev-server.mjs` boots an in-memory MongoDB, seeds demo data, and starts Next on `localhost:3000`. It still reads `BETTER_AUTH_SECRET` (and related values) from `.env.dev`.

```bash
yarn test:e2e -- e2e/admin-auth.spec.ts   # one file
yarn playwright show-report               # last HTML report
```

## Common commands

```bash
yarn install
yarn dev
yarn db:seed
yarn lint && yarn typecheck
yarn test:unit
yarn test:e2e
yarn turbo run test --filter=web
```

## Workspace map (today)

| Path | Role |
| --- | --- |
| `apps/web` | Next.js 15 app (UI + API routes until Phase 3) |
| `packages/db` | Mongoose models + `yarn db:seed` |
| `packages/contracts` | Zod env/API types, query keys, API client, UI store |
| `packages/test-utils` | Fixtures, Mongo helpers, RTL render |
| `e2e/` | Playwright characterisation tests |

Work only on the `dev` branch. See `ARCHITECTURE.md` §12 for coding standards.
