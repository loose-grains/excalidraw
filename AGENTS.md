# AGENTS.md

## Cursor Cloud specific instructions

Excalidraw is a Yarn (v1) **workspace monorepo**. See `CLAUDE.md` for project structure and the canonical dev commands; standard scripts live in the root `package.json`.

### Services
- **`excalidraw-app`** — the web app (excalidraw.com). This is the only long-running service needed for local development. The Vite dev server binds to **port 3001** (set via `VITE_APP_PORT` in `.env.development`), not Vite's default 5173.
- The `packages/*` (`@excalidraw/common`, `element`, `math`, `excalidraw`, etc.) are libraries consumed by the app via path aliases (see `vitest.config.mts`); they do not run as separate services for dev.

### Running / building / testing
- Run the app in dev mode: `yarn start` (root) — serves `http://localhost:3001/`. Uses Vite HMR plus `vite-plugin-checker` for inline ESLint/TypeScript. The checker prints an `ERROR` header even when it reports "Found 0 errors" — this is cosmetic; only treat it as a failure if the count is non-zero.
- Lint: `yarn test:code` (eslint, `--max-warnings=0`). Autofix with `yarn fix`.
- Typecheck: `yarn test:typecheck` (tsc).
- Tests: `yarn test:app --watch=false` runs the full Vitest suite (~100 files). Use `yarn test:update` to update snapshots before committing.

### Non-obvious notes
- Optional backends are **not required** for the core drawing experience. `.env.development` points collaboration (`VITE_APP_WS_SERVER_URL`), AI (`VITE_APP_AI_BACKEND`), and Excalidraw+ URLs at localhost services that are not part of this repo; the app loads and drawing/export work fine without them.
- Tests and some app code log `Error JSON parsing firebase config. Supplied value: undefined` when no Firebase config env is set. This is expected and harmless — Firebase only powers optional collaboration/storage.
- The pre-commit hook runs `lint-staged` (eslint --fix + prettier) via Husky; it is installed automatically by `yarn install` (the `prepare` script).
