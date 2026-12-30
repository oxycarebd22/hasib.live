# Architecture Audit

## Findings
- App Router with server actions + API routes; admin shell client component.
- Path aliases configured; markdown rendering centralized in src/lib/markdown.ts.
- Sanitize-html typing via src/lib/sanitize-html.d.ts (untracked).

## Fixes
- Migrated vitest config to .mts for ESM compatibility.
- Type safety added to admin dashboard tables/dialogs (commit 9e0470c).

## Modified files
- vitest.config.mts, vitest.config.ts (deleted)
- src/components/admin-shell.tsx

## Test results
- Vitest config migration unverified pending run.
