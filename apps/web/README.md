# `apps/web`

Next.js App Router app for CourseX (package name `web`).

**Do not run package managers from this folder for install.** From the monorepo root:

```bash
yarn install
cp .env.example .env.dev   # once; edit secrets
yarn db:seed               # Atlas / local Mongo from .env.dev
yarn dev                   # http://localhost:3000
```

Local setup, env vars, seed credentials, and testing (`yarn test:e2e`, Vitest, lint): see the [root README](../../README.md).

Architecture: [ARCHITECTURE.md](../../ARCHITECTURE.md). Slice tracker: [SLICES.md](../../SLICES.md).
