# Build & Runtime Audit

## Findings
- Build script: prisma generate && NODE_OPTIONS=--experimental-require-module next build.
- Uncommitted changes touch markdown, sitemap, rss, upload, settings.

## Fixes
- Markdown rendering expanded (src/lib/markdown.ts +58 lines).
- Upload route hardened (+57 lines).

## Modified files
- src/lib/markdown.ts, app/api/upload/route.ts, app/sitemap.ts, app/rss/route.ts

## Test results
- Build not executed in this pass (unverified).
