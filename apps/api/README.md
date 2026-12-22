# `@coursex` API (`apps/api`)

Hono app on Cloudflare Workers (Phase 3). Auth and domain routes move here from Next `pages/api` across slices 3.2–3.11.

## Commands (Yarn 4)

```bash
# from repo root
yarn install
yarn workspace api test        # Hono app.request() unit tests
yarn workspace api typecheck

# local Worker (requires cf CLI — A14)
yarn workspace api add -D cf   # already a dep
yarn workspace api dev         # cf dev → http://localhost:8787
```

Copy `.dev.vars.example` → `.dev.vars` and fill secrets before `cf dev`.

## Current routes (Slice 3.1)

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Liveness; returns `{ ok, service, requestId }` |

Error shape: `{ error: { code, message, details? } }` with real HTTP status (D10).
