# Repository Inventory

Stack: Next.js 16.5, React 19.2, TypeScript 5.9, Prisma 6.19, PostgreSQL 16, Supabase SSR, Tailwind 4, Vitest.

## Structure
- `app/` routes, server actions, API handlers
- `src/` components, lib, styles
- `prisma/` schema, migrations, seed
- `tests/` unit/e2e
- `public/`, `legacy-jekyll/`

## Findings
- Mixed legacy Jekyll assets retained.
- Uncommitted WIP on main (CI, upload, markdown, vitest config migration).
- `vitest.config.ts` deleted, replaced by `vitest.config.mts`.

## Fixes
- None in this audit pass beyond inventory.

## Modified files
- None (inventory only).

## Test results
- Not run.
