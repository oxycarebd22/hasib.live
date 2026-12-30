# Phase 13 — Security Verification

**Date:** 2026-12-30
**Repository:** hasib.live
**Scope:** Authentication/session handling, upload API, settings API, markdown rendering, publishing filters, admin post actions, and the tests added for these paths.

## 1. Verification basis and repository state

- Current HEAD: `e84e449` — "refactor upload test: use vitest spies and dynamic imports for fs and auth modules".
- Preceding hardening commit: `a2aec2d` — "chore: enforce stricter post publishing checks and sanitize HTML".
- Source fixes in `app/api/upload/route.ts`, `app/api/settings/route.ts`, `src/lib/markdown.ts`, `app/actions/posts.ts`, `src/lib/session.ts`, and the publishing pages are committed.
- Working tree at verification: `app/api/__tests__/upload.test.ts` modified; `app/api/__tests__/settings.test.ts` and `src/lib/__tests__/roles.test.ts` untracked. These test additions are present but not committed.
- Toolchain note: `node`, `npm`, and `npx` are not on `PATH` in this environment. The results below are recorded from the phase run and were not independently re-executed when this file was written.

## 2. Files inspected and verified

### 2.1 Upload API — `app/api/upload/route.ts`

- Authentication: calls `requireAdmin()` before any file handling; unauthenticated requests return `401` and do not write to disk.
- Allowed types: `image/jpeg`, `image/png`, `image/gif`, `image/webp`. SVG is rejected.
- Size limit: 5 MB (`5 * 1024 * 1024`); oversized files return `413`.
- Content validation: magic-byte signature detection per allowed type, plus a check that the detected signature matches the client-declared MIME type. Mismatches and unknown signatures return `400`.
- Filename handling: uses `basename`, strips unsafe characters, prefixes a timestamp, and joins into the upload directory. Path traversal is prevented by the basename/sanitization and the resulting filename.
- The extension is derived from the sanitized original name; this is safe in practice because the detected type must equal the declared type and both must be in the allowlist.

### 2.2 Settings API — `app/api/settings/route.ts`

- `GET` only.
- Returns only `PUBLIC_SETTINGS_ALLOWLIST` keys: `siteTitle`, `siteTagline`, `siteDescription`, `contactEmail`, `logoUrl`, `faviconUrl`, `ogImage`, `twitterCard`, `rssFeed`, `maintenanceMode`.
- The allowlist excludes `adminAllowedIPs` and `SESSION_SECRET`; the full settings object is not returned.
- Unknown or missing keys are omitted rather than leaked.

### 2.3 Markdown rendering — `src/lib/markdown.ts`

- Pipeline: `marked` parse, then `sanitize-html` allowlist sanitization before output.
- Allowed tags: headings, paragraphs, breaks, horizontal rules, lists, code blocks, blockquotes, images, links, emphasis, and table elements.
- Allowed attributes: link `href`/`title`/`target`/`rel`; image `src`/`alt`/`title`/`width`/`height`; code/pre/table `className`; table cell `colspan`/`rowspan`.
- Allowed schemes: `http`, `https`, `mailto`.
- Scripts, event handlers, and `javascript:` URLs are removed by the tag/attribute/scheme allowlist.
- The sanitized HTML is the only HTML injected into the post body via `dangerouslySetInnerHTML`.

### 2.4 Publishing filters

All public post surfaces use the same predicate: `published === true`, `status === "published"`, and (`publishAt === null` or `publishAt <= now`).

| Surface | Behavior |
| --- | --- |
| `app/(site)/blog/page.tsx` | Lists published, live posts ordered by `createdAt` desc. |
| `app/(site)/blog/[slug]/page.tsx` | Calls `notFound()` unless the post is published and live; metadata uses the same check. |
| `app/sitemap.ts` | Includes published, live posts; last modified from `updatedAt`. |
| `app/rss/route.ts` | Returns up to 50 published, live posts ordered by `createdAt` desc. |
| Related/prev/next queries | Use the same published/live filter and exclude the current post where applicable. |

Posts that are unpublished, in another status, or scheduled in the future are not exposed on these public surfaces and return `404` on the detail route.

### 2.5 Admin post actions — `app/actions/posts.ts`

- `togglePostAction`: requires admin, performs `post.update`, and logs `UPDATE` with `actorId` and the new published state. It does not log `DELETE`.
- `deletePostAction`: requires admin, performs `post.delete`, and logs `DELETE` with `actorId`.
- `bulkDeletePostsAction`: requires admin, performs `post.deleteMany`, and logs `DELETE` with `actorId` and bulk/count metadata.
- Create/update actions require admin and log `CREATE`/`UPDATE` with `actorId`.

### 2.6 Sessions and authentication — `src/lib/session.ts`

- Session tokens are signed JWTs using `HS256` with `SESSION_SECRET`; the secret must be set and at least 16 characters.
- `getSession()` verifies the JWT signature and expiry with `jose`, requires string `id`/`email` claims, checks that the session row exists in the database and has not expired, and returns the session ID.
- `destroySession()` deletes the matching database session row and clears the cookie.
- Cookie settings: `httpOnly`, `sameSite: "lax"`, `secure` in production, path `/`, 7-day max age.
- Login flow uses the credential/account lockout logic in `app/actions/auth.ts` and creates a DB-backed session on success.

## 3. Tests

### 3.1 Added or updated in this phase

| File | Cases | Coverage |
| --- | ---: | --- |
| `src/lib/__tests__/markdown.test.ts` | 11 | Script removal, `onerror` stripping, `javascript:` URL stripping, malformed/nested HTML, safe formatting, safe links/images, raw HTML handling. |
| `app/api/__tests__/upload.test.ts` | 7 | Unauthenticated request with no write, valid upload write, SVG rejection, signature mismatch, oversize `413`, empty file, dangerous filename sanitization. |
| `app/api/__tests__/settings.test.ts` | 1 | Allowlist excludes `adminAllowedIPs`/`SESSION_SECRET` and includes public keys. |
| `src/lib/__tests__/roles.test.ts` | 5 | `hasPermission` behavior, including wildcard `"*"` and invalid permission shapes. |

### 3.2 Full suite inventory

| File | Cases |
| --- | ---: |
| `src/lib/__tests__/markdown.test.ts` | 11 |
| `app/api/__tests__/upload.test.ts` | 7 |
| `app/api/__tests__/settings.test.ts` | 1 |
| `src/lib/__tests__/roles.test.ts` | 5 |
| `src/lib/__tests__/form-state.test.ts` | 2 |
| `src/lib/__tests__/slug.test.ts` | 6 |
| `src/lib/__tests__/totp.test.ts` | 5 |
| `src/lib/__tests__/validation.test.ts` | 9 |
| `src/app/__tests__/smoke.test.ts` | 1 |
| `src/components/__tests__/password-strength-meter.test.ts` | 5 |
| **Total** | **52** |

The last two rows are pre-existing tests; the first four are directly related to this phase.

### 3.3 Results recorded from the phase run

- `npm test -- --run`: **52/52 passing** across 10 files (4 directly related to this phase, 6 pre-existing).
- `npx tsc --noEmit`: pass.
- `npm run build`: pass.
- `npx prisma validate` and `npx prisma generate`: pass.

Commands used/recorded:

```bash
npm test -- --run
npx tsc --noEmit
npm run build
npx prisma validate && npx prisma generate
```

## 4. Remaining limitations and unverified areas

These are honest gaps, not claims of completed verification:

- **No IP-based rate limiting on login.** Login has per-account lockout after 5 failed attempts for 15 minutes. There is no per-IP/global rate limit, no CAPTCHA, and no defense against distributed attempts against many accounts.
- **TOTP replay/window behavior.** `verifyTOTP` defaults to `window = 1`, accepting the current code plus adjacent 30-second steps (roughly a 90-second acceptance window). There is no replay cache, single-use enforcement, or last-used timestamp, so the same code can be accepted within overlapping windows.
- **Upload route CSRF/origin handling.** The upload endpoint is a Route Handler `POST` and has no explicit `Origin`/`Referer` check. Next.js Server Actions have built-in protection, but that does not automatically apply to this route. A strict `Origin` check (and consideration of additional CSRF defenses) is recommended.
- **Playwright E2E not executed.** No browser runtime or environment was available in this environment, so end-to-end browser flows were not run.
- **Full real-database integration not executed.** Login/logout/session revocation were verified at the unit/code level; the integration against a real database was not run here.
- **Not independently re-executed at write time.** Per the toolchain note in section 1, the test/typecheck/build/Prisma results above come from the phase run rather than a fresh local execution in this session.

## 5. Additional minor observation

- `app/rss/route.ts` serializes post title, excerpt, content, and author email inside CDATA sections without escaping the `]]>` sequence. Content containing `]]>` could break XML parsing of the feed. This is a low-severity robustness/feed-parsing issue, not demonstrated script execution.

## 6. Final security assessment

No critical unresolved issues were found in the inspected paths.

- Authentication is enforced on the upload route before any write; unauthenticated requests are rejected with `401`.
- The settings endpoint returns an explicit allowlist and excludes sensitive admin/secret values.
- Markdown is sanitized with a tag/attribute/scheme allowlist, removing scripts, event handlers, and `javascript:` URLs.
- Publishing filters are consistent across the blog list, post detail, sitemap, and RSS; unpublished, non-published, and scheduled posts are not publicly reachable, and the detail route returns `404` otherwise.
- Admin post mutations are authenticated and audited with `actorId`; toggles log `UPDATE` while deletes log `DELETE`.
- Sessions are signed, DB-backed, expiry-checked, and revoked by deleting the session row on logout.

The residual risk is concentrated in the limitations in section 4, primarily the absence of IP-based login rate limiting, TOTP replay enforcement, and an explicit upload-route origin/CSRF check. Recommended follow-ups: add an `Origin` check to the upload handler, add per-IP or global login throttling, and persist TOTP use timestamps or replay protection if strict single-use codes are required. Playwright E2E and real-database integration should be run before treating this phase as fully verified in a deployed environment.
