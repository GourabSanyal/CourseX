# AGENTS.md

Instructions for any AI coding agent working in this repo.

1. Read [`ARCHITECTURE.md`](./ARCHITECTURE.md) (architecture, standards, skills index) and [`SLICES.md`](./SLICES.md) (current slice and progress) before doing anything.
2. Skills live only in [`.agents/skills/`](./.agents/skills) — see ARCHITECTURE §13 for which skill to use when. Repo skills override global ones; ARCHITECTURE.md overrides skills.
3. Package manager is **Yarn 4** — never npm, pnpm, bun, or npx (use `yarn dlx`).
4. Work only on the `dev` branch (do **not** create `slice/*` or other feature branches). Write characterisation tests before migrating a feature.
5. **Never commit or push without explicit user approval.** Stop at the end of each slice and report diff, tests, and `cloc` delta.
6. Update `SLICES.md` (and ARCHITECTURE.md if a decision changes) in the same slice as the code.
