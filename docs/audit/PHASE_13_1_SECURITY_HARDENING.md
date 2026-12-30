# Phase 13.1 — Security Hardening Final Report

**Date:** 2026-12-30
**Repository:** hasib.live
**Scope:** Authentication/session hardening, TOTP replay protection, login rate limiting, upload Origin/CSRF enforcement, the supporting database migration, tests, verification, deployment requirements, residual risks, and rollback.
**Evidence basis:** HEAD `91c1d79` plus uncommitted working-tree changes in `app/actions/auth.ts`, `app/admin/security/actions.ts`, `app/api/upload/route.ts`, `src/lib/rate-limit.ts`, and `src/lib/totp.ts`, with new tests `src/lib/__tests__/rate-limit.test.ts` and `src/lib/__tests__/totp-replay.test.ts`. The hardening changes are present in the working tree and were not committed during this phase.
**Related document:** `PHASE_13_1_AUTH_ARCHITECTURE.md` contains the detailed current-state architecture and the full finding inventory.
**Secret handling:** This report contains no secret values.

## 1. Executive summary

The authentication path now uses per-IP rate limiting for login and TOTP, per-account lockout after five password failures for 15 minutes, bcrypt cost-12 password verification, TOTP with a monotonic single-use step counter, DB-backed 7-day sessions, and audit logging for login/logout. The upload route now enforces a cross-site `sec-fetch-site` rejection, a required and validated `Origin` (same-origin or `TRUSTED_ORIGINS`), administrator authentication, MIME/signature/size/filename checks, and safe file naming. The `totpLastUsedStep` column and migration support replay rejection in both login and 2FA disable.

Verification results: **63/63 tests pass across 12 files**, `tsc --noEmit` exits **0**, `npm run build` exits **0**, and Prisma validate/generate pass. The phase's headline fixes are implemented.

Residual risks are material for some deployment models: the rate limiter is in-memory and single-instance; forwarded headers are trusted without enforcing `TRUSTED_PROXIES`; `Session.ip` is never validated; the admin IP allowlist is only partially enforced and fails open on database errors; a session-revocation action lacks ownership scoping; and deployment templates/compose defaults do not securely configure several secrets. Playwright and real-database end-to-end tests were not executed.

**Overall assessment:** substantially hardened for a **single-instance deployment behind a trusted proxy that overwrites forwarding headers, with strong secrets and `TRUSTED_ORIGINS` configured for cross-origin uploads**. It is **not fully production-hardened for multi-instance deployments or for direct/unauthenticated exposure** without the remaining Medium/Low remediation items. No critical unresolved code issue was identified in the inspected authentication/upload paths; several Medium/Low residual risks remain. The headline fixes are implemented but are not covered by negative/action-level tests, so they should be treated as implemented-but-not-exhaustively-tested.

## 2. Existing security architecture

| Control | Implementation | Status |
| --- | --- | --- |
| Password storage/verification | bcryptjs hash cost 12; `verifyPassword` via `bcrypt.compare` (`src/lib/password.ts:7-9`) | Existing |
| Account lockout | `failedAttempts`/`lockedUntil`; 5 failures → 15 minutes (`app/actions/auth.ts:70-78`) | Existing |
| TOTP | Base32 secret, HOTP-SHA1, 6 digits, 30-second period, ±1 window (`src/lib/totp.ts`) | Existing + replay fix |
| Sessions | HS256 JWT (7d) plus DB `Session` row; cookie `session`, httpOnly, SameSite=Lax, secure in production, 7-day maxAge (`src/lib/session.ts`) | Existing |
| Authorization | `requireAdmin` DB lookup; `requirePermission` role permissions with `*` wildcard (`src/lib/auth.ts`, `src/lib/roles.ts`) | Existing |
| Audit | `auditLog` writes LOGIN/LOGOUT and admin mutations; write failures are swallowed (`src/lib/audit.ts`) | Existing |
| Rate limiting | In-memory per-IP login/TOTP counters with env-configurable limits (`src/lib/rate-limit.ts`, `app/actions/auth.ts`) | Fixed (single-instance) |
| Upload validation | Admin auth, 5 MB limit, MIME allowlist, magic-byte/declared-type match, sanitized filename (`app/api/upload/route.ts`) | Existing |
| Upload CSRF | `sec-fetch-site`, required/validated Origin, same-origin or `TRUSTED_ORIGINS` (`app/api/upload/route.ts:52-70`) | Fixed |
| Settings exposure | Public allowlist excludes `adminAllowedIPs`/secret keys (`app/api/settings/route.ts:6-17`) | Existing |

Detailed flow references and the remaining architecture notes are in `PHASE_13_1_AUTH_ARCHITECTURE.md`.

## 3. Findings and evidence

Classification values are exactly **Fixed / Partially fixed / Not fixed / Not applicable**. Severity is qualitative.

| ID | Finding | Severity | Evidence | Classification |
| --- | --- | --- | --- | --- |
| F-01 | No IP-based rate limiting; only per-account lockout | Medium (before fix) | `app/actions/auth.ts:32-51,87-94`; `src/lib/rate-limit.ts:71-143` | **Fixed** (single-instance) |
| F-02 | No TOTP replay protection | Medium (before fix) | `app/actions/auth.ts:96-111`; `app/admin/security/actions.ts:57-72`; `src/lib/totp.ts:81-114`; migration `20261228320000_add_totp_last_used_step` | **Fixed** |
| F-03 | `adminAllowedIPs` defined but unenforced | Medium | `middleware.ts:26-55`; `app/admin/(dashboard)/settings/actions.ts:22,62`; `src/lib/settings.ts:14` | **Partially fixed** |
| F-04 | `Session.ip` recorded but never validated | Low | `src/lib/session.ts:38-42` (write), `:68-77` (read) | **Not fixed** |
| F-05 | Upload Route Handler had no Origin/CSRF check | Medium (before fix) | `app/api/upload/route.ts:52-70` | **Fixed** |
| F-06 | No per-endpoint Origin validation | Low | `app/api/notifications/route.ts:23-52`; `app/api/newsletter/route.ts:4-22`; `app/api/audit/export/route.ts:5-27`; `app/api/settings/route.ts:19-29` | **Partially fixed** |
| F-07 | Session revocation action does not verify ownership | Low | `app/admin/sessions/actions.ts:9-19` vs `src/lib/session.ts:97-99`; scoped counterpart `:21-36` | **Not fixed** |
| F-08 | `TRUSTED_PROXIES` parsed but not enforced; forwarded headers trusted unconditionally | Medium | `src/lib/rate-limit.ts:160-176,202-217` | **Not fixed** (strict proxy trust) |
| F-09 | Deployment env templates omit `TRUSTED_PROXIES`, `TRUSTED_ORIGINS`, and `RATE_LIMIT_*` | Low | `.env.example`, `.env.local.example` (only `SESSION_SECRET` present) | **Not fixed** (documentation/deployment) |
| F-10 | Docker Compose ships insecure default secrets | High if defaults are used | `docker-compose.yml:38-39` (`change-me-now`, `dev-secret-change-me`) | **Not fixed** (operational) |
| F-11 | TOTP re-enable/disable does not reset `totpLastUsedStep` | Low | `app/admin/security/actions.ts:24-27,74-77` | **Not fixed** |
| F-12 | Audit write failures are swallowed; login can succeed without an audit row | Low/Info | `src/lib/audit.ts:21-23` | **Not fixed** (accepted best-effort behavior) |
| F-13 | Server Actions cannot emit HTTP 429 | Info | `app/actions/auth.ts:47-51,92-94` returns form errors; API routes can return 429 | **Not applicable** (design constraint; mitigated with UI messaging) |
| F-14 | Public `/api/newsletter` POST has no rate limiting | Low | `app/api/newsletter/route.ts:4-22` | **Not fixed** (out of scope; low impact) |

**Classification summary:** Fixed 3 (F-01, F-02, F-05); Partially fixed 2 (F-03, F-06); Not fixed 8 (F-04, F-07, F-08, F-09, F-10, F-11, F-12, F-14); Not applicable 1 (F-13). Total 14.

## 4. Implemented fixes

### 4.1 Rate limiting

- Added `src/lib/rate-limit.ts` capabilities: a `RateLimitAdapter` interface, an in-memory `InMemoryRateLimitAdapter`, a `globalThis` singleton to survive HMR, lazy expired-entry cleanup, and `rateLimit()` with env-configurable defaults (`RATE_LIMIT_LOGIN_MAX=5`/`RATE_LIMIT_LOGIN_WINDOW=900`, `RATE_LIMIT_TOTP_MAX=5`/`RATE_LIMIT_TOTP_WINDOW=300`).
- `app/actions/auth.ts` now applies a per-IP login limit before lookup/authentication and a per-IP TOTP limit after password verification but before code verification. Denials return a user-safe form error. Server Actions cannot return HTTP 429; API routes can return 429 directly.
- New tests: `src/lib/__tests__/rate-limit.test.ts` (8 cases) covering allowance, limit rejection, independent keys, `x-real-ip` precedence, first XFF entry, malformed fallback, and `unknown`.
- **Scope limitation:** the default adapter is per-process memory. It is correct for a single instance but does not share counters across replicas, serverless invocations, or horizontal scaling. F-08's header-trust issue can also let a client choose a rate-limit key if it can set forwarded headers directly.

### 4.2 TOTP replay protection

- `src/lib/totp.ts` now exposes `verifyTOTPStep`, which returns the matched HOTP counter step (or `null`); `verifyTOTP` remains a boolean wrapper. The implementation still uses Base32, HMAC-SHA1, 6 digits, 30-second period, and window ±1.
- Login (`app/actions/auth.ts:96-111`) and 2FA disable (`app/admin/security/actions.ts:57-72`) call `verifyTOTPStep`, then perform an atomic conditional `prisma.admin.updateMany` requiring `totpLastUsedStep` to be null or less than the returned step. A zero-row update rejects the code as already used. This makes the check and the step advancement atomic relative to concurrent requests.
- Migration `prisma/migrations/20261228320000_add_totp_last_used_step/migration.sql` adds the nullable integer column; `prisma/schema.prisma:23` declares it. Existing rows have `NULL`, which the code treats as "no previous code."
- New tests: `src/lib/__tests__/totp-replay.test.ts` (3 cases) covering a valid step, an invalid token, and deterministic step return. The action-level conditional update/rejection flow is not unit-tested; that is a test gap, not evidence that the flow fails.
- **Remaining window behavior:** ±1 step means a code from the current or adjacent 30-second interval is accepted once. The monotonic step prevents reuse of the same or an older step, but the acceptance window is not zero.

### 4.3 Upload Origin/CSRF enforcement

- `app/api/upload/route.ts` now:
  1. Rejects `sec-fetch-site: cross-site` with 403.
  2. Requires an `Origin` header and rejects missing/invalid values with 403.
  3. Allows only the request's own origin or an exact origin in `TRUSTED_ORIGINS`; otherwise 403.
  4. Calls `requireAdmin()` before any file handling and returns 401 on failure.
  5. Keeps the existing 5 MB limit, MIME allowlist, magic-byte detection, declared/detected type equality, filename sanitization, and timestamp-prefixed writes.
- `app/api/__tests__/upload.test.ts` was updated to send a valid `Origin: http://localhost`, so the route's origin logic is exercised in the happy path. **Negative cases (missing Origin, forbidden Origin, cross-site `sec-fetch-site`) are not covered.** The code implements them; test coverage does not.
- `TRUSTED_ORIGINS` is read at module load and must contain exact origins (scheme, host, port; no path). Same-origin requests are allowed via the request URL origin.

### 4.4 Test and verification additions

- New rate-limit and TOTP-step tests; updated upload test to supply an origin. No production code behavior was changed beyond the fixes above.

## 5. Database changes

- **Migration:** `prisma/migrations/20261228320000_add_totp_last_used_step/migration.sql`
- **SQL:**
  ```sql
  -- AlterTable
  ALTER TABLE "Admin" ADD COLUMN "totpLastUsedStep" INTEGER;
  ```
- **Schema:** `Admin.totpLastUsedStep Int?` in `prisma/schema.prisma:23`.
- **Properties:** nullable, no default, no backfill, additive only. It does not alter existing columns, constraints, or data. In PostgreSQL, adding a nullable column without a default is a metadata-only operation in current versions; still apply it through the normal migration/backup process.
- **Applied state:** per the phase record, this migration has **not been applied to production**. Applied state was not queried against a live production database; verify with `prisma migrate status` against the target before deployment.
- **Deploy order:** apply the migration before deploying code that reads the column. The code tolerates `NULL`, but Prisma queries for the field will fail if the column is absent while the generated client includes it.
- **Rollback:** `ALTER TABLE "Admin" DROP COLUMN "totpLastUsedStep";` removes the column and any last-step data. Revert code that queries it first or simultaneously; dropping the column while the code queries it causes runtime errors.

## 6. Test coverage

All 63 tests pass across 12 files.

| Test file | Cases | Notes |
| --- | ---: | --- |
| `src/lib/__tests__/rate-limit.test.ts` | 8 | New; adapter limits, independent keys, IP precedence/malformed fallback |
| `src/lib/__tests__/totp-replay.test.ts` | 3 | New; valid step, invalid token, deterministic step |
| `src/lib/__tests__/totp.test.ts` | 5 | Existing TOTP generation/verification |
| `src/lib/__tests__/roles.test.ts` | 5 | Existing role/permission behavior |
| `src/lib/__tests__/validation.test.ts` | 9 | Existing schema validation |
| `src/lib/__tests__/slug.test.ts` | 6 | Existing slug behavior |
| `src/lib/__tests__/form-state.test.ts` | 2 | Existing form-state behavior |
| `src/lib/__tests__/markdown.test.ts` | 11 | Existing sanitization tests |
| `src/components/__tests__/password-strength-meter.test.ts` | 5 | Existing UI test |
| `src/app/__tests__/smoke.test.ts` | 1 | Existing smoke test |
| `app/api/__tests__/upload.test.ts` | 7 | Updated to send a valid Origin; no negative origin cases |
| `app/api/__tests__/settings.test.ts` | 1 | Existing allowlist test |
| **Total** | **63** | 12 files |

Coverage gaps: action-level TOTP replay rejection, negative upload Origin/CSRF cases, middleware IP-allowlist behavior, and full browser/database E2E are not covered by these unit tests.

## 7. Verification commands and results

The host has no `node`, `npm`, or `npx` on `PATH`. Verification was run in a `node:22-bookworm-slim` Docker container with the repository copied in (the Docker daemon could not bind-mount the `/run/media` path).

| Command | Result | Notes |
| --- | --- | --- |
| `npm test` | **63/63 pass, 12/12 files, 0 errors** | Final clean run after installing `openssl`/`libssl-dev` and regenerating Prisma. |
| `./node_modules/.bin/tsc --noEmit` | **Exit 0** | No type errors. |
| `npm run build` | **Exit 0** | Compiled successfully, TypeScript passed, all routes generated. |
| `DATABASE_URL=... DIRECT_URL=... ./node_modules/.bin/prisma validate` | **Schema valid** | The schema requires both env vars; the first attempt without them failed with P1012 missing `DIRECT_URL`, not a schema error. Dummy local URLs were used for validation only. |
| `./node_modules/.bin/prisma generate` | **Exit 0** | Prisma Client generated. |

Additional notes:

- An initial test run produced one unhandled Prisma `PrismaClientInitializationError` because the container's OpenSSL/engine detection selected an incompatible engine target. Installing `openssl`/`libssl-dev` and re-running `prisma generate` cleared it; the final suite run is clean.
- The build emitted a Next.js 16 middleware-to-proxy deprecation notice, but the build exited 0.
- `prisma validate` requires `DATABASE_URL`/`DIRECT_URL`; it does not prove migration application status. Use `prisma migrate status` for that.

## 8. Deployment requirements

| Variable | Required | Default/enforcement | Notes |
| --- | --- | --- | --- |
| `SESSION_SECRET` | Yes | `getSecret()` throws if unset or shorter than 16 (`src/lib/session.ts:11-19`) | Generate a long random value. Do not use the Compose default `dev-secret-change-me`. Rotating it invalidates all sessions. |
| `TRUSTED_PROXIES` | Recommended for proxied deployments | Parsed in `src/lib/rate-limit.ts:160-176` but **not enforced** | The current code accepts any syntactically valid XFF/X-Real-IP. Implement CIDR/range trust or ensure the edge overwrites/rewrote forwarded headers. Without this, F-08 remains. |
| `TRUSTED_ORIGINS` | Recommended for cross-origin uploads | Read by `app/api/upload/route.ts:12-19`; exact origins only | Same-origin uploads are allowed automatically. Include scheme/host/port; no paths or trailing slashes. |
| `RATE_LIMIT_LOGIN_MAX`, `RATE_LIMIT_LOGIN_WINDOW` | Optional | Defaults 5 / 900 seconds (`src/lib/rate-limit.ts:123-126`) | Read at module load; per-IP login limiting. |
| `RATE_LIMIT_TOTP_MAX`, `RATE_LIMIT_TOTP_WINDOW` | Optional | Defaults 5 / 300 seconds (`src/lib/rate-limit.ts:123-126`) | Read at module load; per-IP TOTP limiting. |
| `DATABASE_URL`, `DIRECT_URL` | Yes for Prisma | Schema env vars; `prisma validate` needs both | Not secret values in this table, but protect credentials and use the transaction/session poolers appropriately. |

**Rate-limiter adapter:** the default is `InMemoryRateLimitAdapter`, documented as single-instance. For multiple instances/serverless scaling, deploy a shared adapter implementing `RateLimitAdapter` (for example Redis or a database-backed counter) and make it the default/default-wired adapter. The interface exists (`src/lib/rate-limit.ts:17-21`), but no shared adapter is implemented and the current call sites do not pass one. Until then, per-IP limits are not globally consistent.

**Deployment template gaps:** `.env.example` and `.env.local.example` list only `SESSION_SECRET` among these variables; they do not document `TRUSTED_PROXIES`, `TRUSTED_ORIGINS`, or `RATE_LIMIT_*`. Add them. Docker Compose also defaults `ADMIN_PASSWORD` to `change-me-now` and `SESSION_SECRET` to `dev-secret-change-me` (`docker-compose.yml:38-39`); these must be overridden with strong unique values before any shared/production deployment. Do not deploy the defaults.

## 9. Remaining risks

| Risk | Impact | Mitigation/status |
| --- | --- | --- |
| No shared rate-limit backend for multi-instance | Limits are per-process; an attacker can distribute requests across replicas or invoke separately, reducing effective protection | Implement a shared `RateLimitAdapter` (Redis/DB) and wire it as the default. Not fixed. |
| Fail-open/trust behavior of `getTrustedClientIp` | Valid but spoofed XFF/X-Real-IP values are accepted without proxy verification; malformed values fall back to a shared `"unknown"` bucket. This can allow rate-limit key spoofing or collateral lockouts. | Enforce trusted proxy CIDRs, ensure the edge overwrites forwarded headers, and reject requests without a verifiable direct IP. Not fixed. |
| Server Actions cannot emit HTTP 429 | Clients see a generic form error rather than a proper 429/Retry-After; API routes can return 429. | Keep UI messaging consistent; consider dedicated API/JSON endpoints or client-side handling. Not applicable as a vulnerability; design constraint. |
| Playwright not executed | Browser flows (login, 2FA, logout, session revocation, upload) were not verified end-to-end. | Run the Playwright suite in CI against a test database and trusted proxy configuration. Not executed. |
| No real-database integration for login/logout/revocation | Tests use mocks/unit boundaries; Prisma constraints and transaction behavior were not exercised against Postgres. | Add integration tests against a disposable Postgres, including the conditional TOTP update and session revocation scoping. Not executed. |
| Negative upload Origin/CSRF tests absent | The route code enforces checks, but regressions in missing/forbidden/cross-origin handling would not be caught by the current suite. | Add tests for missing Origin, forbidden Origin, and `sec-fetch-site: cross-site`. Not covered. |
| Action-level TOTP replay not unit-tested | The conditional `updateMany`/rejection path is not directly tested; only `verifyTOTPStep` is. | Add unit/integration tests for login and disable actions with mocked Prisma, including concurrent same-step requests. Not covered. |
| `adminAllowedIPs` partial enforcement, spoofable IP source, and fail-open DB errors | The allowlist may be bypassed via spoofed XFF or when the middleware DB lookup fails; it is not centralized across all entry points. | Centralize enforcement in an auth layer, use a verified client IP, and fail closed for admin routes when the allowlist is configured. Partially fixed only. |
| `Session.ip` recorded but never validated | A stolen/replayed session works from another IP; no binding, notification, or step-up. | Decide whether IP binding is required; if so, validate on request and handle mobile/network changes. Not fixed. |
| Session revocation IDOR | Any authenticated admin can revoke another admin's session by ID. | Scope the delete to the current admin (e.g., `deleteMany({ where: { id, adminId: session.id } })`). Not fixed. |
| TOTP ±1 acceptance window | Codes remain valid for roughly 90 seconds across adjacent steps. | Accept for UX, or reduce window/step-up controls if strict near-real-time validation is required. Accepted residual. |
| Audit write failures swallowed | A login/logout or mutation may succeed without an audit row; failures are invisible. | Log/monitor audit failures and consider failing closed for high-value actions where appropriate. Not fixed (accepted best-effort). |
| Public `/api/newsletter` has no rate limiting | Spam/load/abuse of a low-impact upsert endpoint. | Add rate limiting/CAPTCHA/abuse controls. Not fixed (out of scope). |
| Insecure Compose defaults and incomplete env templates | Deployers may use weak/default secrets or omit required proxy/origin configuration. | Override secrets, add the variables to templates, and include deployment checks. Not fixed (operational). |

## 10. Rollback considerations

- **Migration:** it is additive and, per the phase record, not applied to production. If it was applied and must be rolled back, use `ALTER TABLE "Admin" DROP COLUMN "totpLastUsedStep";`. This discards last-step data; export it first if it matters. Code that queries the column must be reverted/simultaneously adjusted, or queries will fail. If rolling back code first, the column can remain unused; dropping it later is safe once no code reads it.
- **Rate limiting:** removing the rate-limit import/calls restores the previous no-IP-limit behavior and removes brute-force throttling. There is no feature flag or limit-to-disable switch; `RATE_LIMIT_*` changes take effect on the next process/module load, and in-memory counters reset on deploy. Prefer lowering/raising env limits over removing the controls. Reverting also removes the new tests' subject behavior but does not affect the schema.
- **Upload Origin checks:** reverting `app/api/upload/route.ts` to the previous version restores the pre-hardening CSRF exposure while keeping admin authentication and file-type/size checks. This is the highest-availability but lowest-security rollback option; keep the Origin checks if cross-origin uploads are not required by a legitimate client.
- **Session secret:** rotating `SESSION_SECRET` invalidates all sessions (global logout). It is not a rollback mechanism for code, but it is the recovery action if the secret is compromised.
- **`TRUSTED_ORIGINS`:** removing it breaks cross-origin uploads (same-origin still works) and may cause legitimate browser uploads to fail with 403.
- **`TRUSTED_PROXIES`:** it is not enforced today, so removing/changing it has no current runtime effect; implementing it would change IP trust behavior and must be tested.
- **`RATE_LIMIT_*`:** changing values applies per process; in-memory counters reset on deploy/restart. There is no shared state to drain.
- **Uncommitted changes:** the hardening changes are in the working tree, not committed. Rollback would use `git revert`/`git restore` or a deployment revision pin; ensure the database migration state matches the code revision before and after rollback. No feature flags are present, so rollback is code/config revision based.
- **Testing after rollback:** re-run `tsc`, the test suite, and a build; verify login/logout, 2FA enable/disable, upload success/failure, and session revocation after any code or config rollback.

## 11. Classification summary

| Classification | Findings | Count |
| --- | --- | ---: |
| Fixed | F-01, F-02, F-05 | 3 |
| Partially fixed | F-03, F-06 | 2 |
| Not fixed | F-04, F-07, F-08, F-09, F-10, F-11, F-12, F-14 | 8 |
| Not applicable | F-13 | 1 |
| **Total** | | **14** |

## 12. Final security assessment

The authentication and upload paths are substantially hardened for the intended single-instance, trusted-proxy deployment model. Credentials are hashed with bcrypt cost 12; account lockout is per-account; login and TOTP have per-IP limits; TOTP codes are single-use by monotonic step; sessions are signed, DB-backed, expiry-checked, and revoked on logout; authorization is DB-backed with wildcard role permissions; and uploads require administrator authentication plus Origin/CSRF, type/signature/size, and filename validation. The migration for `totpLastUsedStep` is additive and safe, and all 63 tests pass with a clean typecheck, build, and Prisma generation.

The assessment is conditional, not a blanket pass. The rate limiter is in-memory and single-instance; forwarded headers are trusted without enforcing `TRUSTED_PROXIES`; `Session.ip` is never validated; the admin IP allowlist is only partially enforced and can fail open; a session-revocation action lacks ownership scoping; and deployment defaults/templates leave insecure secret and configuration risks. Several headline fixes are not covered by negative or action-level tests, and Playwright/real-database E2E were not run. Therefore the correct conclusion is: **conditionally hardened for a constrained single-instance deployment; not fully production-hardened for multi-instance or untrusted/direct exposure until the Medium/Low items are remediated and E2E/integration tests pass.** No critical unresolved code issue was identified in the inspected authentication/upload paths.

The hardening changes are present in the working tree and were not committed. Commit, review, run E2E/integration checks, and apply the migration in the correct order before production deployment. This report contains no secrets.
