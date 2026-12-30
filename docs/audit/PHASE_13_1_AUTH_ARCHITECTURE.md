# Phase 13.1 — Authentication Architecture

**Date:** 2026-12-30
**Repository:** hasib.live
**Scope:** Login/logout, server-side sessions, authorization, TOTP, rate limiting/IP handling, and the upload route's Origin/CSRF controls.
**Evidence basis:** HEAD `91c1d79` ("feat: add totpLastUsedStep field to Admin model") plus uncommitted working-tree hardening changes in `app/actions/auth.ts`, `app/admin/security/actions.ts`, `app/api/upload/route.ts`, `src/lib/rate-limit.ts`, `src/lib/totp.ts`, and two new test files. The migration `prisma/migrations/20261228320000_add_totp_last_used_step/migration.sql` is committed.
**Verification:** 63/63 tests pass, `tsc --noEmit` exits 0, the production build exits 0, and Prisma validate/generate pass. Full commands and results are in `PHASE_13_1_SECURITY_HARDENING.md`. The host has no `node`/`npm`/`npx` on `PATH`; verification ran in a `node:22-bookworm-slim` container.
**Secret handling:** This document contains no secret values.

## 1. Login flow (`app/actions/auth.ts`)

`loginAction` is a Next.js Server Action. The ordered flow is:

1. **Schema validation** — lines 23-30. `loginSchema.safeParse` (`src/lib/validation.ts:13-16`) requires an email that is trimmed, lowercased, and valid, plus a password of at least 8 characters. Failure returns a generic form error; no user lookup occurs.
2. **Client IP + login rate limit** — lines 32-51. The action reads `x-real-ip`/`x-forwarded-for` through `headers()`, passes them to `getTrustedClientIp`, then calls `rateLimit("login:ip:<ip>", { limit: RATE_LIMIT_LOGIN_MAX (default 5), windowSeconds: RATE_LIMIT_LOGIN_WINDOW (default 900) })`. If denied, it returns "Too many login attempts. Try again later." A Server Action cannot return HTTP 429, so the UI receives a form error.
3. **Admin lookup** — lines 53-55. `prisma.admin.findUnique({ where: { email: parsed.data.email } })`. A missing admin returns "Invalid email or password." (no separate user-not-found path).
4. **Lockout/deactivation** — lines 61-68. If `lockedUntil` is in the future, the action returns the remaining minutes. If `!isActive`, it returns a deactivated-account error.
5. **Password verification** — lines 70-78. `verifyPassword` uses bcryptjs compare at cost 12 (`src/lib/password.ts:7-9`). On failure it increments `failedAttempts`; when the new count is `>= 5` it sets `lockedUntil` to now + 15 minutes, then persists both fields. It always returns the generic invalid-credentials message.
6. **TOTP verification and replay protection** — lines 81-112, only when `totpEnabled && totpSecret`:
   - Whitespace is stripped from `totpCode`; an empty code is rejected.
   - A per-IP TOTP limit is checked: `totp:ip:<ip>`, `RATE_LIMIT_TOTP_MAX` (default 5) / `RATE_LIMIT_TOTP_WINDOW` (default 300 seconds).
   - `verifyTOTPStep(admin.totpSecret, totpCode)` is called with the defaults: window ±1 step, 30-second time step, 6 digits. It returns the matched HOTP counter step or `null`.
   - An atomic conditional update runs: `prisma.admin.updateMany` where `id = admin.id` AND (`totpLastUsedStep IS NULL` OR `totpLastUsedStep < step`), setting `totpLastUsedStep = step`. If `updated.count === 0`, the code was already used at or after the current step and the action returns "This authentication code has already been used."
   - Note: TOTP failures do **not** increment `failedAttempts` or trigger account lockout; only password failures do. TOTP brute force is bounded by the per-IP limit.
7. **Reset + session creation** — lines 116-121. The action resets `failedAttempts = 0`, `lockedUntil = null`, sets `lastLogin = now`, and calls `createSession({ id: admin.id, email: admin.email }, { userAgent, ip })`.
8. **Audit** — lines 123-129. `auditLog({ action: "LOGIN", entity: "Admin", entityId: admin.id, actorId: admin.id, metadata: { email: admin.email, totpUsed: admin.totpEnabled } })`. `auditLog` swallows write errors (`src/lib/audit.ts:21-23`), so audit failure does not block login.
9. **Redirect** — line 131: `redirect("/admin")`.

**Logout** (`logoutAction`, lines 134-147): calls `requireAdmin()`, then `destroySession()` (deletes the database row and clears the cookie), audits `LOGOUT` with the admin ID as actor/entity, and redirects to `/admin/login`.

## 2. Session layer (`src/lib/session.ts`)

- **Secret:** `getSecret()` requires `SESSION_SECRET` and at least 16 characters; otherwise it throws (`src/lib/session.ts:11-19`).
- **Creation** (`createSession`, lines 21-53):
  - Signs a JWT with jose using HS256, payload `{ id, email }`, `iat`, and `exp` 7d (`:25-29`).
  - Computes `expiresAt` as now + 7 days and inserts a `Session` row with `adminId`, `token`, `userAgent`, `ip`, and `expiresAt` (`:31-42`).
  - Sets the `session` cookie with `httpOnly: true`, `sameSite: "lax"`, `secure: NODE_ENV === "production"`, `path: "/"`, and `maxAge: 60 * 60 * 24 * 7` (`:44-50`).
- **Validation** (`getSession`, lines 55-81): reads the cookie; runs `jwtVerify` (signature + expiry); requires string `id`/`email` claims; looks up the `Session` row by token; rejects missing or expired rows; returns `{ id, email, sessionId: dbSession.id }`. Any error returns `null`. The JWT alone is not sufficient: the database row must exist and be unexpired.
- **Deletion/revocation:**
  - `destroySession` (lines 83-95): `deleteMany` by token, then deletes the cookie; database errors are swallowed.
  - `revokeSession(sessionId)` (lines 97-99): `prisma.session.delete({ where: { id } })` — deletes by ID with no owner scoping inside the library.
  - `revokeAllSessionsExcept(adminId, currentSessionId)` (lines 101-108): deletes all rows for `adminId` except the current ID.
- **Cookie note:** the auth cookie is `session`. `middleware.ts:6` sets a separate analytics cookie `hs_session` (httpOnly, lax, 30 days) for page-view tracking; it is not an authentication credential.

## 3. Authorization (`src/lib/auth.ts`, `src/lib/roles.ts`)

- `requireAdmin()` (lines 5-22): calls `getSession()`; redirects to `/admin/login` if null; loads the `Admin` by ID including `role`; redirects if the admin is missing or `!isActive`; returns `{ ...session, role, isActive }`. It does not require a non-null role.
- `requirePermission(permission)` (lines 24-38): calls `requireAdmin`; reads `role.permissions` (must be an array, otherwise empty); allows if it includes `"*"` or the exact permission; otherwise redirects to `/admin`.
- Default roles (`src/lib/roles.ts:22-27`):

  | Role | Permissions |
  | --- | --- |
  | super_admin | `*` |
  | editor | posts/projects read/write/delete, messages:read |
  | author | posts:read, posts:write |
  | viewer | posts:read, projects:read, analytics:read |

- `hasPermission` (`roles.ts:43-48`) implements the same wildcard/exact logic.
- Authorization note: an admin with `roleId = null` passes `requireAdmin` but fails `requirePermission` (empty permissions). Pages that call only `requireAdmin` remain accessible to such an admin; role assignment should be treated as required for least privilege.

## 4. TOTP (`src/lib/totp.ts`)

- **Secret:** 20 cryptographically random bytes, base32-encoded (`generateTOTPSecret`, `:48-51`); `generateTOTPURI` emits an `otpauth://totp/...` URI with SHA1, 6 digits, and a 30-second period (`:53-57`).
- **HOTP:** HMAC-SHA1 over the 8-byte big-endian counter, dynamic truncation, modulo 10^6 (`generateTOTP`, `:59-79`).
- **Verification** (`verifyTOTPStep`, `:81-114`): defaults are window ±1 step, timeStep 30, digits 6. It returns the matched counter step or `null`. `verifyTOTP` (`:116-124`) is a boolean wrapper.
- **Replay enforcement is at the call sites**, not inside the TOTP function:
  - Login: `app/actions/auth.ts:96-111` (conditional `updateMany` on `totpLastUsedStep`).
  - Disable 2FA: `app/admin/security/actions.ts:57-72` (same conditional update).
- **Schema/migration:** `Admin.totpLastUsedStep Int?` is added by `prisma/migrations/20261228320000_add_totp_last_used_step/migration.sql` (`ALTER TABLE "Admin" ADD COLUMN "totpLastUsedStep" INTEGER;`), and declared at `prisma/schema.prisma:23`.
- **Window behavior:** `window = 1` accepts the current step plus adjacent 30-second steps (up to roughly 90 seconds). The monotonic `totpLastUsedStep` prevents reuse of a code whose step is less than or equal to the last accepted step, including the same step. It does not make the acceptance window zero.

## 5. Rate limiting and IP handling (`src/lib/rate-limit.ts`)

- `RateLimitAdapter` is an interface (`:17-21`) with `consume(key, limit, windowSeconds)`.
- The default `InMemoryRateLimitAdapter` (`:71-103`) stores per-key `{ count, resetAt }` in a `globalThis` map (survives HMR), lazily deletes expired entries, increments per process, and returns `allowed`/`remaining`/`retryAfterSeconds`. It is single-process only.
- Environment limits (`:123-126`): `RATE_LIMIT_LOGIN_MAX=5`, `RATE_LIMIT_LOGIN_WINDOW=900`, `RATE_LIMIT_TOTP_MAX=5`, `RATE_LIMIT_TOTP_WINDOW=300`. `rateLimit()` (`:133-143`) defaults to login limits and accepts an adapter override.
- IP extraction (`getTrustedClientIp`, `:202-217`): prefers a syntactically valid `x-real-ip`; otherwise the first entry of `x-forwarded-for`; otherwise `"unknown"`. Malformed values are rejected rather than used. `TRUSTED_PROXIES` (`:160-176`) is parsed from the environment but **not used** for range/CIDR matching; any syntactically valid forwarded IP is trusted. This is a trust-boundary gap (F-08).
- Coverage: login and TOTP use per-IP keys in `app/actions/auth.ts`. Other endpoints do not use this limiter (for example, the public newsletter POST).

## 6. Upload route Origin/CSRF controls (`app/api/upload/route.ts`)

`POST /api/upload` (lines 50-124):

1. Rejects `sec-fetch-site: cross-site` with 403 (`:52-55`).
2. Requires an `Origin` header, parses it, and rejects missing/invalid values with 403 (`:57-67`).
3. Allows only the request's own origin or an origin listed in `TRUSTED_ORIGINS` (`:12-19`, `:68-70`); otherwise 403.
4. Calls `requireAdmin()` before any file handling; failures return 401 (`:72-76`).
5. Enforces a 5 MB limit, a MIME allowlist (JPEG/PNG/GIF/WebP), magic-byte detection, declared/detected type equality, filename sanitization, and writes under `public/uploads` with a timestamp prefix (`:78-119`).

The updated `app/api/__tests__/upload.test.ts` supplies `origin: http://localhost`, but it does not include negative cases for missing/forbidden/cross-site origins. The route code enforces them; test coverage for those cases is absent.

## 7. Findings and classifications

Classification values: **Fixed / Partially fixed / Not fixed / Not applicable**.

| ID | Finding | Evidence | Classification | Notes |
| --- | --- | --- | --- | --- |
| F-01 | No IP-based rate limiting (only per-account lockout) | `app/actions/auth.ts:32-51,87-94`; `src/lib/rate-limit.ts:71-143` | **Fixed** (single-instance) | Per-IP login and TOTP limits were added. The in-memory store does not share limits across instances or invocations. Header trust limitations apply (F-08). |
| F-02 | No TOTP replay protection | `app/actions/auth.ts:96-111`; `app/admin/security/actions.ts:57-72`; `src/lib/totp.ts:81-114`; migration 320000 | **Fixed** | A monotonic `totpLastUsedStep` with an atomic conditional update rejects same/lower steps. The ±1 window remains. The action-level flow is not unit-tested; only `verifyTOTPStep` is. |
| F-03 | `adminAllowedIPs` defined but unenforced | `middleware.ts:26-55`; `app/admin/(dashboard)/settings/actions.ts:22,62`; `src/lib/settings.ts:14` | **Partially fixed** | Enforced for `/admin` page requests when the setting is non-empty (403). Not centralized; it uses the first XFF entry without proxy validation; it fails open on DB error (`:52-54`); login has no separate check. |
| F-04 | `Session.ip` recorded but never validated | `src/lib/session.ts:38-42` (write), `:68-77` (read) | **Not fixed** | The IP is stored for audit/visibility but never compared or enforced; there is no binding, notification, or re-authentication on IP change. |
| F-05 | Upload Route Handler had no Origin/CSRF check | `app/api/upload/route.ts:52-70` | **Fixed** | `sec-fetch-site`, required/validated Origin, same-origin or `TRUSTED_ORIGINS`, then `requireAdmin`. Negative origin tests are absent (see F-06/test gap). |
| F-06 | No per-endpoint Origin validation | `app/api/notifications/route.ts:23-52`; `app/api/newsletter/route.ts:4-22`; `app/api/audit/export/route.ts:5-27`; `app/api/settings/route.ts:19-29` | **Partially fixed** | Upload is covered. Other state-changing routes rely on `requireAdmin` plus `SameSite=Lax`; the public newsletter POST is low-impact CSRF but unauthenticated. These endpoints have no explicit Origin check. |
| F-07 | Session revocation action does not verify ownership (additional finding) | `app/admin/sessions/actions.ts:9-19` vs `src/lib/session.ts:97-99` | **Not fixed** | Any authenticated admin can pass another admin's session ID and revoke it; only the current session is excluded. `revokeAllOtherSessionsAction` is correctly scoped (`:21-36`). Low severity (requires admin rights). |
| F-08 | `TRUSTED_PROXIES` parsed but not enforced; forwarded headers trusted unconditionally | `src/lib/rate-limit.ts:160-176,202-217` | **Not fixed** (strict proxy trust) | Any syntactically valid XFF/X-Real-IP is accepted; direct exposure or a misconfigured proxy that appends allows rate-limit key spoofing. Malformed values fall back to `"unknown"` (a shared bucket), not rejection. |
| F-09 | Deployment env templates omit `TRUSTED_PROXIES`, `TRUSTED_ORIGINS`, and `RATE_LIMIT_*` | `.env.example` and `.env.local.example` (only `SESSION_SECRET` is present) | **Not fixed** (documentation/deployment) | Code reads these variables with defaults; operators must add and configure them manually. |
| F-10 | Docker Compose ships insecure default secrets | `docker-compose.yml:38-39` (`change-me-now`, `dev-secret-change-me`) | **Not fixed** (operational) | Must be overridden with strong unique values before any shared/production deployment. This is not a runtime code vulnerability. |

### Additional observations (outside the six requested gaps)

- TOTP re-enable/disable does not reset `totpLastUsedStep` (`app/admin/security/actions.ts:24-27,74-77`). Re-enabling immediately after a recent code use could cause the first new code to be rejected as a replay until the step advances. Low severity / false-rejection risk.
- `auditLog` swallows all write failures (`src/lib/audit.ts:21-23`); a login can succeed without an audit row. Low/operational.
- `requireAdmin` permits a null role; only `requirePermission` enforces permissions (`src/lib/auth.ts:12-21`). Ensure role assignment is required for sensitive areas.
- The public `/api/newsletter` POST has no rate limiting; it is an upsert with low impact but can be abused for load/spam. Low.

## 8. Verification and limitations

- 63/63 tests pass across 12 files; `tsc --noEmit` exits 0; `npm run build` exits 0; `prisma validate` reports the schema valid; `prisma generate` exits 0. Full detail is in `PHASE_13_1_SECURITY_HARDENING.md`.
- Not executed/verified: Playwright E2E, real-database login/logout/revocation integration, middleware allowlist behavior behind a real proxy, negative upload-origin cases, and action-level TOTP replay rejection.
- No secret values are included.
